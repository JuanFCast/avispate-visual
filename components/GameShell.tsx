"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useQueryClient } from "@tanstack/react-query";
import {
  computeAccuracy,
  generateFirstCard,
  generateNextCard,
  ERROR_PENALTY_MS,
  type ChainCard,
  type GameResult,
} from "@/lib/game";
import { dailyCardRnd, type RawMove } from "@/lib/score-verify";
import { loadLeaderboard, saveResult } from "@/lib/leaderboard";
import { isMuted, setMuted, sound, unlockAudio } from "@/lib/sound";
import { useProfile } from "@/lib/profile-context";
import {
  InsufficientFundsError,
  WalletChangedError,
  usePayToPlay,
  type PlayStage,
} from "@/lib/pay";
import {
  fmtUsdt,
  refreshLeaderboard,
  refreshLiveDraw,
  useFreePlays,
} from "@/lib/round";
import { FEE_AMOUNT } from "@/lib/contracts";
import { BLOCKING_LIMITS, type SendOutcome } from "@/lib/submit";
import {
  BLOCKING_DELAYS,
  deliver,
  enqueue,
  pending,
  drop,
  pendingPlay,
  repairPendingPlayer,
  subscribeOutbox,
} from "@/lib/outbox";
import {
  decidePendingFate,
  verdictFromError,
  type PendingAction,
} from "@/lib/pending-fate";
import {
  decidePendingBlockRelease,
  decidePlayStart,
  type PayDecision,
  type PendingPlay,
} from "@/lib/pay-guard";
import { probeWallet } from "@/lib/wallet-access";
import { useIsMiniPay } from "@/lib/minipay";
import { useActiveWallet, useCanonicalWallet } from "@/lib/wallet";
import { checkAliasBeforePaying } from "@/lib/alias-claim";
import { classifyTxError } from "@/lib/tx-errors";
import { useWalletAlias } from "@/lib/wallet-alias";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";
import { HowToPlay, useHowToPlay } from "./HowToPlay";
import HomeLobby from "./lobby/HomeLobby";
import ProfileBottomNav from "./profile/ProfileBottomNav";
import CardView from "./CardView";
import GameHUD from "./GameHUD";
import ResultsPanel from "./ResultsPanel";

/**
 * Los dos únicos puntos de la portada que arrastran RainbowKit, cargados bajo
 * demanda para que ese peso no viaje en la carga inicial de nadie:
 *
 * - `StartAccessModal` solo existe una vez que alguien toca el CTA de acceso
 *   (`accessOpen`) — nunca antes.
 * - `ConnectModalBridge` es el único lugar que llama a `useConnectModal`; se
 *   monta solo fuera de MiniPay (ver más abajo), donde ese botón no existe.
 *
 * Ninguno de los dos cambia CÓMO se decide identidad o pago — `pay-guard.ts`,
 * `wallet-identity.ts` y `resolveFeeCurrency` siguen intactos. Solo cambia
 * CUÁNDO se pide el código de RainbowKit.
 */
const StartAccessModal = dynamic(() => import("./lobby/StartAccessModal"), {
  ssr: false,
});
const ConnectModalBridge = dynamic(
  () => import("./wallet/ConnectModalBridge"),
  { ssr: false }
);

/**
 * No hay fase de "pagando": la jugada se procesa sobre la pantalla en la que
 * empezó (lobby o resultados), que sigue montada mientras `payStage` cuenta
 * el avance en el botón. Sin pantalla intermedia y sin perder el contexto.
 */
type Phase = "setup" | "countdown" | "playing" | "results";
type Role = "base" | "incoming" | "exiting";

interface VisualCard {
  card: ChainCard;
  role: Role;
  /** Recién repartida: entra con animación de mazo. */
  fresh: boolean;
}

interface Feedback {
  cardId: number;
  symbolId: string;
  type: "good" | "bad";
}

const EXIT_ANIMATION_MS = 600;
const FINAL_CARD_DELAY_MS = 650;
/**
 * Transición entre la transacción confirmada y el 3, 2, 1. Lo justo para leer
 * "Preparando partida…" en el botón; la cuenta regresiva arranca sola.
 */
const HANDOFF_MS = 450;

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

/**
 * Clasifica un error del flujo de jugada. Devuelve la CLAVE del mensaje, no la
 * frase: el idioma se resuelve al pintar, y así el lobby puede reconocer el
 * caso de saldo insuficiente para ofrecer la recarga.
 *
 * La entrada (USDT) y la tarifa de red (el gas) se cuentan por separado. Antes
 * no: cualquier error que dijera "insufficient" se traducía como "te falta
 * USDT", y a un jugador con USDT de sobra le decía que no tenía cuando lo que
 * le faltaba era CELO para el gas.
 */
function describePayError(err: unknown): MessageKey {
  if (err instanceof InsufficientFundsError) {
    // Aquí el saldo se leyó antes de firmar: si no alcanza para la tarifa es
    // porque tampoco hay USDT (con CELO se habría pagado con CELO).
    // `gas_celo` es la carencia que no se arregla teniendo USDT: la wallet no
    // sabe pagar el gas con él, así que lo que falta es CELO.
    if (err.missing === "gas_celo") return "pay.error.fee_celo";
    return err.missing === "gas"
      ? "pay.error.fee_usdt"
      : "pay.error.insufficient";
  }
  // Lo que dice la wallet o la red se lee por su CÓDIGO, nunca por el texto:
  // es regla de MiniPay, y el texto cambia con el idioma de la wallet.
  switch (classifyTxError(err)) {
    case "rejected":
      return "pay.error.rejected";
    case "fee_native":
      return "pay.error.fee_celo";
    case "insufficient":
      return "pay.error.insufficient";
  }
  // Errores nuestros (`pay.ts`): su mensaje ES su código.
  const msg = err instanceof Error ? err.message : "";
  if (msg === "pot_not_configured") return "pay.error.not_configured";
  if (msg === "no_wallet") return "pay.error.no_wallet";
  return "pay.error.generic";
}

/**
 * La jugada se pagó pero el servidor no la confirmó. Lo importante que hay que
 * decirle al jugador es que NO vuelva a pagar: su jugada quedó guardada en el
 * teléfono y se registra sola en cuanto haya conexión.
 */
function describeRegisterError(result: "rejected" | "retry"): MessageKey {
  return result === "retry" ? "pay.register.retry" : "pay.register.rejected";
}

/**
 * Por qué el cobro está parado. Ninguno de estos casos se arregla reintentando
 * solo: los cuatro primeros necesitan que la persona haga algo, y el último es
 * una jugada YA PAGADA esperando a que el servidor la acepte.
 */
export type PayBlock =
  /** La wallet no confirmó su cuenta (bloqueada, sin permiso, sin responder). */
  | { kind: "reconnect" }
  /** La wallet expone otra cuenta distinta a la que la app tenía validada. */
  | { kind: "account_changed"; actual: string }
  /**
   * La wallet que iba a firmar no es la del perfil. Se nombra la que manda para
   * que no haya duda de cuál conectar: es la que tiene el historial y cobra.
   */
  | { kind: "wrong_wallet"; canonical: string; connected: string }
  /** Aún no se sabe de quién es la cuenta. Se espera; no se cobra. */
  | { kind: "checking" }
  /** Hace falta un nombre para poder guardar el puntaje. */
  | { kind: "needs_name" }
  /** El nombre ya está vinculado a otra dirección (casi siempre, suya). */
  | { kind: "name_taken"; owner: string | null }
  /** Jugada pagada sin registrar: se termina esa, JAMÁS se cobra otra. */
  | { kind: "resume_pending"; pending: PendingPlay }
  /** La cadena dice que pagó otra dirección. Ni se pierde ni se atribuye sola. */
  | { kind: "payer_mismatch"; txHash: string; payer?: string }
  /**
   * La red conoce la transacción y todavía no la mina. Se espera —sin spinner,
   * porque puede tardar— y NO se puede volver a cobrar: existe de verdad.
   */
  | { kind: "pending_waiting" }
  /**
   * Varios nodos coinciden en que ese hash no existe, y ya pasó la gracia de
   * propagación. Es el único caso con salida manual: se le enseña el hecho y
   * decide la persona. La app nunca descarta una jugada por su cuenta.
   */
  | { kind: "pending_unknown"; txHash: string };

export default function GameShell() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [playerName, setPlayerName] = useState("");
  const [deckSize, setDeckSize] = useState(10);
  const [cards, setCards] = useState<VisualCard[]>([]);
  const [countdown, setCountdown] = useState(3);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [cardsLeft, setCardsLeft] = useState(0);
  const [errors, setErrors] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [shakeCardId, setShakeCardId] = useState<number | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestAverageMs, setBestAverageMs] = useState(0);
  const [muted, setMutedState] = useState(false);
  const [payError, setPayError] = useState<MessageKey | null>(null);
  // Paso de la jugada en curso (null = no hay ninguna). Vive aquí porque lo
  // pintan tanto el lobby como los resultados.
  const [payStage, setPayStage] = useState<PlayStage | null>(null);
  // Modal contextual de acceso (correo/wallet/alias) del lobby.
  const [accessOpen, setAccessOpen] = useState(false);
  /**
   * Por qué está parado el cobro. Es distinto de `payError`: aquí no hay un
   * fallo que reintentar, hay una situación que la persona tiene que resolver
   * —reconectar, cambiar de wallet, elegir otro nombre o terminar de registrar
   * una jugada que YA pagó—. Mientras esto no sea `null`, no se cobra nada.
   */
  const [payBlock, setPayBlock] = useState<PayBlock | null>(null);

  const t = useT();
  const profile = useProfile();
  const activeWallet = useActiveWallet();
  // La wallet del perfil en sus tres estados. `loading` frena el cobro en vez
  // de dejarlo pasar, que es lo que hacía cuando esto era `string | null`.
  const canonical = useCanonicalWallet();
  const inMiniPay = useIsMiniPay();
  /**
   * Antes venía directo de `useConnectModal()`. Ahora la entrega
   * `ConnectModalBridge`, montado más abajo solo fuera de MiniPay — así el
   * botón se comporta exactamente igual (empieza en `null`, pasa a la función
   * real en cuanto RainbowKit está listo) sin que su código viaje aquí.
   */
  const [openConnectModal, setOpenConnectModal] = useState<(() => void) | null>(
    null
  );
  const onConnectModalReady = useCallback((open: () => void) => {
    setOpenConnectModal(() => open);
  }, []);
  const queryClient = useQueryClient();
  const { playForDeck, canPlay } = usePayToPlay();

  // Jugadas gratis del día según el CONTRATO (una por mazo por wallet).
  const {
    freeByDeck,
    ready: entitlementReady,
    refetch: refetchFreePlays,
  } = useFreePlays(activeWallet.address);

  // Alias local de jugadores solo-wallet (compartido con el perfil vía hook).
  const {
    walletAlias,
    ready: walletAliasReady,
    setWalletAlias,
  } = useWalletAlias();

  // Tutorial "Cómo se juega": aparece solo la primera visita y puede
  // reabrirse desde el botón del inicio. Solo vive en la fase de setup.
  const howTo = useHowToPlay();

  // Y desde el menú del Perfil (`/?como-jugar`): MiniPay exige que "How to
  // Use" esté en el menú, no solo en el inicio. Se quita el parámetro para que
  // recargar no lo vuelva a abrir.
  const { replay: replayHowTo } = howTo;
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("como-jugar")) return;
    url.searchParams.delete("como-jugar");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    replayHowTo();
  }, [replayHowTo]);

  /**
   * Alias efectivo del jugador. Manda el de la WALLET, no el de la sesión: el
   * puntaje se guarda contra la wallet que firma, y es su nombre el que sale en
   * el ranking. Cuando ambas identidades son la misma persona con una sola
   * dirección —el caso normal— los dos valores coinciden y el orden da igual;
   * importa cuando no: sesión de correo con una wallet externa distinta.
   *
   * ── Sobre el `?? ""`, que TIENE la forma del bug pero no lo es ────────────
   *
   * Mientras las dos fuentes cargan esto es cadena vacía, o sea el patrón de
   * "no lo sé disfrazado de no hay" que se persiguió por toda la app. Se revisó
   * hasta el final y aquí no hace daño, por tres cosas que hay que conservar
   * juntas — si alguna se toca, sí lo haría:
   *
   *   1. Sus DOS consumidores lo absorben: `handleStart` hace
   *      `currentAlias || playerName` y la bandeja `currentAlias || undefined`.
   *      La cadena vacía nunca se persiste ni viaja: se convierte en el nombre
   *      tecleado o en "no mando alias".
   *   2. Quien decide no es esta cadena. `checkAliasBeforePaying` pregunta
   *      PRIMERO al servidor por la dirección (`/api/wallet-alias`) y, si esa
   *      wallet ya tiene nombre, devuelve `ok` sin llegar a mirar el alias que
   *      se le pasó. Un jugador con nombre nunca recibe `needs_name` por esto.
   *   3. Y cuando sí se mira —wallet estrenando, sin nombre en el servidor—
   *      `needs_name` es la respuesta correcta: esa wallet necesita uno.
   *
   * El camino que lo hacía sospechoso es real: "jugar otra vez" en la pantalla
   * de resultados llama a `handleStart` sin pasar por el CTA del lobby, que es
   * quien exige alias antes de ofrecer jugar. Pero por (2) el veredicto sigue
   * saliendo del servidor y de la wallet, no de este valor.
   */
  const currentAlias = walletAlias ?? profile.alias ?? "";

  // Info on-chain de la partida en curso: toda jugada tiene su transacción.
  // Refs porque se leen dentro de timeouts.
  const txHashRef = useRef("");
  /** La jugada en curso consumió la gratis del día (no da boletos). */
  const wasFreeRef = useRef<boolean | null>(null);
  const playerRef = useRef("");

  // Estado vivo de la partida: se lee dentro de timeouts/intervalos sin
  // preocuparse por closures viejos.
  const baseRef = useRef<ChainCard | null>(null);
  const incomingRef = useRef<ChainCard | null>(null);
  const targetRef = useRef("");
  const nextIdRef = useRef(3);
  const spentRef = useRef(0);
  const errorsRef = useRef(0);
  const startAtRef = useRef(0);
  const finishedRef = useRef(false);
  /**
   * Semilla que mandó `/api/plays` al confirmar la jugada, y el registro de
   * cada toque (símbolo + milisegundo). El servidor rejuega la partida con
   * esta misma semilla y este mismo log para comprobar que el resultado es
   * real — ver `lib/score-verify.ts`. Sin semilla no hay mazo determinista que
   * rejugar, así que sin ella no se puede empezar a jugar.
   */
  const seedRef = useRef("");
  const movesRef = useRef<RawMove[]>([]);

  useEffect(() => {
    setMutedState(isMuted());
    /**
     * Si quedó una jugada pagada sin registrar (se cerró el navegador, se cayó
     * la red), se anuncia al abrir en vez de esperar a que la persona pulse
     * jugar. Es dinero suyo esperando, y además así el botón nace con el
     * candado puesto.
     */
    const left = pendingPlay();
    if (left) setPayBlock({ kind: "resume_pending", pending: left });
  }, []);

  /**
   * ...y se retira solo cuando su motivo desaparece.
   *
   * El candado lo pone el efecto de arriba al abrir; quien vacía la bandeja es
   * OTRO componente, `OutboxBridge`, que vive en los providers y reenvía lo
   * pendiente en cuanto carga la app. Los efectos del hijo corren antes que los
   * del padre, así que el candado ganaba siempre la carrera y nadie lo apagaba:
   * el botón ofrecía terminar de registrar una jugada que el servidor ya había
   * aceptado un segundo antes. No se cobraba de más —tocarlo no encontraba nada
   * y lo limpiaba— pero el botón mentía, y en MiniPay, sin cerrar sesión, no
   * había otra forma de salir del aviso.
   *
   * Aquí solo se escucha. La regla —qué avisos se retiran y con qué condición—
   * es pura y vive en `decidePendingBlockRelease`, y NUNCA retira nada mientras
   * quede una jugada pagada sin registrar: eso es lo que impide el segundo
   * cobro.
   */
  useEffect(() => {
    const revisar = () =>
      setPayBlock((actual) =>
        decidePendingBlockRelease({
          blockKind: actual?.kind ?? null,
          pending: pendingPlay(),
          paying: payStage !== null,
        })
          ? null
          : actual
      );
    revisar();
    return subscribeOutbox(revisar);
  }, [payStage]);

  /**
   * "Seguimos intentando registrar tu jugada" deja de ser cierto en el mismo
   * instante en que la bandeja queda vacía. Es el otro rastro del mismo fallo:
   * el aviso se retiraba pero el texto de al lado seguía diciendo que algo
   * había quedado a medias.
   *
   * Solo se borra ESE mensaje. `pay.register.rejected` (rechazo definitivo) se
   * queda: también vacía la bandeja, pero es una noticia que la persona tiene
   * que leer, no un residuo.
   */
  useEffect(() => {
    if (payError !== "pay.register.retry") return;
    const revisar = () => {
      if (!pendingPlay()) setPayError(null);
    };
    revisar();
    return subscribeOutbox(revisar);
  }, [payError]);

  function toggleMuted() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) unlockAudio();
  }

  // Cuenta regresiva 3, 2, 1 → jugar.
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown === 0) {
      sound.go();
      startAtRef.current = performance.now();
      setElapsedMs(0);
      setPhase("playing");
      return;
    }
    sound.tick();
    const t = setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // Cronómetro hacia arriba: tiempo real + 1s de penalización por error.
  useEffect(() => {
    if (phase !== "playing") return;
    const interval = setInterval(() => {
      if (finishedRef.current) return;
      setElapsedMs(
        performance.now() -
          startAtRef.current +
          errorsRef.current * ERROR_PENALTY_MS
      );
    }, 100);
    return () => clearInterval(interval);
  }, [phase]);

  /**
   * Punto de entrada al iniciar: TODA jugada (gratis o paga) firma `play(deck)`
   * on-chain. El contrato decide si consume la gratis del día o cobra 0.10
   * USDT; con la transacción confirmada arranca la partida.
   *
   * La pantalla no cambia mientras tanto: quien llamó (lobby o resultados)
   * sigue visible y `payStage` va contando el paso en su propio botón.
   */
  async function handleStart(deck: number) {
    if (payStage) return;
    setPayError(null);
    // Cada intento vuelve a validar TODO desde cero. Un bloqueo transitorio de
    // un intento anterior no debe seguir pintado cuando la cuenta ya cargó;
    // si la causa persiste, el guardián lo vuelve a establecer unas líneas
    // más abajo. La jugada pendiente sigue protegida por `pendingPlay()`.
    setPayBlock(null);
    const alias = currentAlias || playerName;

    if (!canPlay) {
      setPayError("pay.error.unavailable");
      return;
    }

    /**
     * El orden de aquí abajo es la regla entera, y no se puede reordenar:
     *
     *   wallet accesible → dirección confirmada → identidad validada →
     *   saldo → transacción
     *
     * Cada paso se apoya en el anterior. Validar el nombre contra una dirección
     * que no se ha confirmado, o cobrar con una dirección que no se validó, es
     * exactamente cómo se pierde el dinero de alguien.
     */
    setPayStage("checking");

    // 1 y 2. Wallet accesible y dirección confirmada. Falla CERRADO: si la
    //        wallet no contesta, no se cobra. Y si ya hay una jugada pagada sin
    //        registrar, esto devuelve `resume_pending` y NUNCA se cobra otra.
    // `canonical` es el paso 2b: no basta con que la wallet conteste y sea la
    // de hace un segundo, tiene que ser la DEL PERFIL. Una embebida creada por
    // accidente contesta igual de bien y no es quien cobra (`wallet-identity.ts`).
    const decision = decidePlayStart({
      expected: activeWallet.address,
      probe: await probeWallet(activeWallet.connector),
      pending: pendingPlay(),
      canonical,
    });
    if (decision.kind !== "proceed") {
      setPayStage(null);
      applyBlockedDecision(decision);
      return;
    }
    const confirmed = decision.address;

    // 3. Identidad, contra la dirección CONFIRMADA. Si el puntaje no va a poder
    //    guardarse, el jugador se entera aquí —con la plata todavía suya— y no
    //    al terminar la partida.
    const verdict = await checkAliasBeforePaying(alias, confirmed);
    if (verdict.kind !== "ok") {
      setPayStage(null);
      setPayBlock(
        verdict.kind === "needs_name"
          ? { kind: "needs_name" }
          : { kind: "name_taken", owner: verdict.owner }
      );
      return;
    }

    setDeckSize(deck);
    setPayStage("confirm");
    try {
      // 4 y 5. Saldo y firma, siempre con la dirección confirmada. `playForDeck`
      //        vuelve a comprobarla pegado a cada firma.
      /**
       * El cobro ya ocurrió y no se deshace. Lo PRIMERO es dejar el txHash
       * escrito en el dispositivo, de forma síncrona: si el navegador se cierra
       * en el instante siguiente, el registro sale solo al volver a abrir.
       *
       * Por eso se guarda desde `onHash`, que corre DENTRO de `playForDeck` en
       * cuanto la wallet transmite — y no aquí abajo, que es donde estaba y
       * llegaba hasta 20 segundos tarde (ver
       * `scripts/verify-play-receipt-window.ts`). Aquí solo se recoge lo que ya
       * quedó guardado: `enqueue` devuelve el envío existente cuando el `id` se
       * repite, así que llamarlo dos veces con el mismo hash no duplica nada.
       */
      const guardar = (hash: string, payer: string) =>
        enqueue(`play:${hash}`, "/api/plays", {
          txHash: hash,
          player: payer,
          deckSize: deck,
          alias: alias || undefined,
        });

      const { txHash, player, presence, wasFree } = await playForDeck(
        deck,
        setPayStage,
        confirmed,
        guardar
      );
      txHashRef.current = txHash;
      playerRef.current = player;
      // Para la pantalla de resultados: la gratis no da boletos del sorteo.
      wasFreeRef.current = wasFree;

      const receipt = guardar(txHash, player);

      /**
       * Antes de anunciar que se está registrando, que la red la haya VISTO.
       *
       * Este es el freno que faltaba el 2026-08-26: la wallet devolvía un hash,
       * la espera del recibo se agotaba en silencio y la pantalla pasaba igual
       * a "Registrando jugada…" sobre una transacción que la cadena nunca
       * recibió. El envío se quedaba 48 h reintentándose contra la nada.
       *
       * `unknown` es el único caso que corta, y exige que VARIOS nodos
       * coincidan (`lib/tx-presence.ts`): un nodo lento no puede parar una
       * jugada. El envío NO se borra —eso sería decidir por la persona— y el
       * candado del segundo cobro sigue puesto; lo que cambia es que ahora se
       * dice lo que pasa en vez de girar un spinner.
       */
      if (presence === "unknown") {
        setPayStage(null);
        applyRegisterOutcome({ result: "retry", error: "payment_unknown" }, receipt);
        return;
      }

      // Y no se reparten cartas hasta que el servidor confirme que la jugada
      // quedó registrada. Se borra de la bandeja al confirmarse, dentro de
      // `deliver`.
      setPayStage("registering");
      const sent = await deliver(receipt, BLOCKING_DELAYS, BLOCKING_LIMITS);
      if (sent.result !== "ok") {
        setPayStage(null);
        /**
         * A partir de aquí el dinero YA salió. Nada de lo que pase puede
         * terminar en otro cobro: el envío sigue en la bandeja, así que el
         * botón de jugar pasa a ser "terminar de registrar" (lo decide
         * `pendingPlay()` en el siguiente intento).
         */
        if (sent.error === "payer_mismatch") {
          setPayBlock({ kind: "payer_mismatch", txHash, payer: sent.payer });
        } else {
          applyRegisterOutcome(sent, receipt);
        }
        return;
      }

      // La jugada gratis de este mazo acaba de gastarse (o ya estaba gastada y
      // esta se cobró). Se vuelve a preguntar YA, no al terminar la partida:
      // así el botón de los resultados sabe decir cuánto cuesta la revancha.
      refetchFreePlays();

      /**
       * La semilla del mazo viene en la respuesta de `/api/plays` — sin ella
       * no hay partida que jugar, porque el servidor no podría comprobar
       * ningún resultado. No debería faltar nunca (el servidor la genera
       * siempre que acepta el envío), así que si falta es un fallo de
       * servidor, no algo que la persona pueda arreglar reintentando aquí:
       * el pago ya quedó registrado y a salvo.
       */
      const seed = typeof sent.data?.seed === "string" ? sent.data.seed : "";
      if (!seed) {
        setPayStage(null);
        setPayError("pay.error.generic");
        return;
      }

      setPayStage("starting");
      setTimeout(() => {
        setPayStage(null);
        startGame(alias, deck, seed);
      }, HANDOFF_MS);
    } catch (err) {
      setPayStage(null);
      // La wallet dejó de ser la validada a mitad del cobro. No es un error de
      // pago: es el guardián haciendo su trabajo, y se cuenta como tal.
      if (err instanceof WalletChangedError) {
        applyBlockedDecision(err.decision);
        return;
      }
      setPayError(describePayError(err));
    }
  }

  /**
   * Volver a conectar, reutilizando el conector de siempre — no hay un flujo
   * paralelo. Abrir el modal es lo que le da a la extensión la ocasión de pedir
   * la contraseña; al volver, nada se da por bueno: la persona pulsa jugar y
   * TODO se revalida desde el primer paso.
   *
   * Dentro de MiniPay no se ofrece conectar (su reglamento lo prohíbe y la
   * wallet ya está puesta): ahí "reintentar" es limpiar el bloqueo y volver a
   * preguntarle a la wallet.
   */
  function reconnectWallet() {
    setPayBlock(null);
    setPayError(null);
    if (!inMiniPay) openConnectModal?.();
  }

  /** Traduce la decisión del guardián a lo que hay que enseñar en pantalla. */
  function applyBlockedDecision(decision: PayDecision) {
    setPayError(null);
    switch (decision.kind) {
      case "resume_pending":
        setPayBlock({ kind: "resume_pending", pending: decision.pending });
        return;
      case "reconnect":
        setPayBlock({ kind: "reconnect" });
        return;
      case "account_changed":
        setPayBlock({ kind: "account_changed", actual: decision.actual });
        return;
      case "wrong_wallet":
        setPayBlock({
          kind: "wrong_wallet",
          canonical: decision.canonical,
          connected: decision.connected,
        });
        return;
      case "checking":
        // Todavía no se sabe de quién es la cuenta. No es un rechazo y no deja
        // rastro: el perfil llega en un instante y el jugador vuelve a tocar.
        // Lo que NO puede pasar es que se cobre mientras tanto.
        setPayBlock({ kind: "checking" });
        return;
    }
  }

  /**
   * `checking` es una foto de un instante, no una decisión permanente.
   *
   * Era posible tocar "Jugar otra vez" justo cuando MiniPay acababa de crear
   * la sesión y el perfil empezaba a cargarse. El guardián frenaba bien el
   * cobro, pero el aviso quedaba guardado incluso después de recibir el perfil,
   * haciendo parecer que la cuenta seguía atascada. Al terminar la carga (con
   * éxito o con el botón de reintento) se retira solo; nunca autoriza un pago,
   * porque el siguiente toque vuelve a pasar por `decidePlayStart` completo.
   *
   * ── Y se retira por la MISMA razón por la que se puso ─────────────────────
   *
   * Esto miraba `profile.loading`, que no es la condición que frenó la jugada:
   * el guardián para cuando `canonical.status === "loading"`, y eso también
   * incluye "el perfil no está listo" y "el perfil falló"
   * (`canonicalFromProfile`). Las dos condiciones no coincidían, así que había
   * estados en los que el cobro seguía bloqueado y el aviso desaparecía en el
   * mismo instante: la persona pulsaba Jugar y no pasaba absolutamente nada,
   * sin mensaje y sin jugada. Mirando la causa real, el aviso dura exactamente
   * lo que dura el motivo.
   *
   * Lo que este efecto sigue SIN hacer, y no por descuido: reanudar la jugada.
   * Que ya se sepa de quién es la cuenta no es permiso para cobrar — el permiso
   * lo da el dedo de la persona, y el siguiente toque vuelve a pasar por
   * `decidePlayStart` entero. Aquí solo se decide si el aviso se sigue viendo.
   */
  useEffect(() => {
    if (payBlock?.kind !== "checking") return;
    if (canonical.status === "loading") return;
    setPayBlock(null);
  }, [payBlock?.kind, canonical.status]);

  /**
   * Reconciliación del pagador, y la hace la PERSONA, no la app.
   *
   * Cuando la cadena dice que pagó una dirección distinta, el envío se queda
   * pendiente y en pantalla sale cuál fue. Si acto seguido conecta esa misma
   * wallet, eso es su confirmación de que es suya: recién ahí se corrige el
   * envío y se reintenta. Sin ese gesto no se toca nada — corregirlo solos
   * sería inventarle dueño a una jugada.
   */
  useEffect(() => {
    if (payBlock?.kind !== "payer_mismatch") return;
    const payer = payBlock.payer?.toLowerCase();
    if (!payer || !activeWallet.address) return;
    if (activeWallet.address !== payer) return;
    repairPendingPlayer(payBlock.txHash, payer);
    void resumePendingPlay();
    // `resumePendingPlay` se redefine en cada render; se llama por su efecto,
    // no se observa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payBlock, activeWallet.address]);

  /**
   * Qué enseñar cuando un registro no sale, según lo que diga la CADENA.
   *
   * Antes todo esto era una sola frase ("no pudimos registrar, reintenta") y un
   * envío que se quedaba en la bandeja 48 h. Ahora el servidor distingue en qué
   * estado está el pago (`lib/onchain.ts`) y la regla de qué hacer con cada
   * estado es pura (`lib/pending-fate.ts`); aquí solo se pinta.
   *
   * Lo que NO cambia: salvo que la cadena confirme que la transacción revirtió
   * —y revertir significa que no cobró nada—, el envío se conserva y el botón
   * no vuelve a ofrecer jugar.
   */
  function applyRegisterOutcome(
    outcome: SendOutcome,
    item: { createdAt: number; body: unknown }
  ): PendingAction {
    const txHash =
      (item.body as { txHash?: string } | null)?.txHash ?? "";
    const fate = decidePendingFate({
      verdict: verdictFromError(outcome.error),
      ageMs: Date.now() - item.createdAt,
    });
    switch (fate.action) {
      case "drop_and_allow":
        // `deliver` ya lo sacó de la bandeja (rechazo definitivo). Se limpia el
        // aviso y se dice qué pasó: la transacción falló y no se cobró nada.
        setPayBlock(null);
        setPayError("pay.error.reverted");
        break;
      case "keep_waiting":
        setPayError(null);
        setPayBlock({ kind: "pending_waiting" });
        break;
      case "offer_discard":
        setPayError(null);
        setPayBlock({ kind: "pending_unknown", txHash });
        break;
      case "keep_retrying":
        // Aquí nunca llega un "ok" —esto solo corre con un envío que falló—
        // pero se estrecha explícitamente en vez de forzar el tipo.
        setPayError(
          describeRegisterError(
            outcome.result === "rejected" ? "rejected" : "retry"
          )
        );
        break;
      case "start":
        break;
    }
    return fate.action;
  }

  /**
   * Descartar una jugada que la red nunca vio. Lo pide la PERSONA y solo se le
   * ofrece cuando varios nodos coinciden en que ese hash no existe y ya pasó la
   * gracia de propagación — nunca porque un nodo no lo encuentre.
   */
  function discardUnknownPending() {
    const txHash = payBlock?.kind === "pending_unknown" ? payBlock.txHash : "";
    if (txHash) drop(`play:${txHash}`);
    setPayBlock(null);
    setPayError(null);
    refetchFreePlays();
  }

  /** Reintenta el registro de una jugada ya pagada. NUNCA vuelve a cobrar. */
  async function resumePendingPlay() {
    const items = pending().filter((it) => it.id.startsWith("play:"));
    if (items.length === 0) {
      setPayBlock(null);
      return;
    }
    setPayStage("registering");
    for (const item of items) {
      const outcome = await deliver(item, BLOCKING_DELAYS, BLOCKING_LIMITS);
      if (outcome.result === "ok") continue;
      if (outcome.error === "payer_mismatch") {
        const body = item.body as { txHash?: string };
        setPayStage(null);
        setPayBlock({
          kind: "payer_mismatch",
          txHash: body?.txHash ?? "",
          payer: outcome.payer,
        });
        return;
      }
      // Revirtió: ese envío ya salió de la bandeja y los demás siguen su turno,
      // así que el spinner tampoco se apaga todavía.
      if (applyRegisterOutcome(outcome, item) === "drop_and_allow") continue;
      setPayStage(null);
      return;
    }
    setPayStage(null);
    setPayBlock(null);
    refetchFreePlays();
  }

  function startGame(name: string, deck: number, seed: string) {
    unlockAudio();
    seedRef.current = seed;
    movesRef.current = [];
    const base = generateFirstCard(dailyCardRnd(seed, 1));
    const gen = generateNextCard(base, 2, dailyCardRnd(seed, 2));
    baseRef.current = base;
    incomingRef.current = gen.card;
    targetRef.current = gen.targetSymbolId;
    nextIdRef.current = 3;
    spentRef.current = 0;
    errorsRef.current = 0;
    finishedRef.current = false;

    setPlayerName(name);
    setDeckSize(deck);
    setCardsLeft(deck);
    setCards([
      { card: base, role: "base", fresh: true },
      { card: gen.card, role: "incoming", fresh: true },
    ]);
    setElapsedMs(0);
    setErrors(0);
    setFeedback(null);
    setShakeCardId(null);
    setResult(null);
    setIsNewRecord(false);
    setCountdown(3);
    setPhase("countdown");
  }

  /**
   * Guarda la marca en la bandeja de salida y la envía al ranking de la ronda.
   * La identidad de TODA jugada es la wallet probada por el txHash de
   * `play(deck)`; el servidor lee del evento si fue gratis o paga.
   *
   * El guardado es lo primero y es síncrono: si el jugador cierra la app al
   * ver su tiempo, la marca sale sola en la siguiente apertura. `clientGameId`
   * se genera UNA vez y viaja con el envío guardado, así que reintentar (hoy o
   * mañana) siempre es la misma partida para el servidor y nunca se duplica.
   */
  function queueScore(): (() => Promise<void>) | null {
    if (!txHashRef.current || !playerRef.current) return null;
    const clientGameId = crypto.randomUUID();
    /**
     * El servidor ya no lee `totalMs`/`averageMs`/`errors`/`accuracy`: los
     * recalcula rejugando `moves` contra la semilla real (`lib/score-verify.ts`).
     * Se manda una COPIA del log — `movesRef.current` es el mismo array que
     * `handleTap` sigue mutando (o vuelve a vaciar si la persona ya arrancó
     * otra partida) mientras este envío espera turno en la bandeja.
     */
    const item = enqueue(`score:${clientGameId}`, "/api/scores", {
      clientGameId,
      deckSize,
      moves: [...movesRef.current],
      txHash: txHashRef.current,
      player: playerRef.current,
      alias: currentAlias || undefined,
    });

    return async () => {
      const sent = await deliver(item, BLOCKING_DELAYS, BLOCKING_LIMITS);
      if (sent.result !== "ok") return;
      // La marca ya está guardada: recarga el ranking de este mazo ANTES de
      // que el jugador vuelva al lobby. Invalidar no basta — el top no está
      // montado durante los resultados, así que quedaría marcado como viejo
      // y el jugador volvería sin verse.
      await Promise.all([
        refreshLeaderboard(queryClient, deckSize),
        refreshLiveDraw(queryClient, deckSize),
      ]);
      refetchFreePlays();
    };
  }

  function finishGame(totalMs: number) {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const previousBest = loadLeaderboard()[0]?.averageMs ?? Infinity;
    const averageMs = Math.round(totalMs / deckSize);
    const gameResult: GameResult = {
      playerName,
      totalMs: Math.round(totalMs),
      averageMs,
      cards: deckSize,
      errors: errorsRef.current,
      accuracy: computeAccuracy(deckSize, errorsRef.current),
      createdAt: new Date().toISOString(),
    };
    // Persiste para el récord personal de este dispositivo (no es un ranking).
    saveResult(gameResult);
    // La marca queda escrita en la bandeja ANTES de pintar nada; el envío se
    // dispara después y ya puede tardar lo que quiera.
    const sendScore = queueScore();
    setResult(gameResult);
    setBestAverageMs(Math.min(previousBest, averageMs));
    setIsNewRecord(averageMs < previousBest);
    if (averageMs < previousBest) {
      sound.record();
    } else {
      sound.finish();
    }
    setPhase("results");
    void sendScore?.();
  }

  /** Rota roles: la base vieja sale y tu carta pasa a ser la nueva base. */
  function promoteCards(newIncoming: ChainCard | null) {
    const exiting = baseRef.current!;
    const newBase = incomingRef.current!;
    baseRef.current = newBase;
    incomingRef.current = newIncoming;

    setCards((prev) => {
      const rotated = prev.map((c) =>
        c.card.id === exiting.id
          ? { ...c, role: "exiting" as Role }
          : c.card.id === newBase.id
            ? { ...c, role: "base" as Role }
            : c
      );
      return newIncoming
        ? rotated.concat({ card: newIncoming, role: "incoming", fresh: true })
        : rotated;
    });
    setTimeout(() => {
      setCards((prev) => prev.filter((c) => c.card.id !== exiting.id));
    }, EXIT_ANIMATION_MS);
  }

  function handleTap(cardId: number, symbolId: string) {
    if (phase !== "playing" || finishedRef.current) return;
    // Solo se juega con tu carta: la base es de referencia y no responde.
    if (cardId !== incomingRef.current?.id) return;

    // Mismo reloj que ya usaba `totalMs`. Cada toque —acierto o error— queda
    // en el log que el servidor va a rejugar; sin esto no hay con qué probar
    // que el resultado corresponde a una partida real.
    const tMs = Math.round(performance.now() - startAtRef.current);
    movesRef.current.push({ symbolId, tMs });

    if (symbolId === targetRef.current) {
      spentRef.current += 1;
      const remaining = deckSize - spentRef.current;
      setCardsLeft(remaining);
      setFeedback({ cardId, symbolId, type: "good" });
      vibrate(25);
      sound.correct();
      if (remaining > 0) sound.deal(0.2);

      if (remaining === 0) {
        // Última carta gastada: el reloj se detiene aquí, la animación cierra.
        const totalMs =
          performance.now() -
          startAtRef.current +
          errorsRef.current * ERROR_PENALTY_MS;
        setElapsedMs(totalMs);
        promoteCards(null);
        setTimeout(() => finishGame(totalMs), FINAL_CARD_DELAY_MS);
      } else {
        const id = nextIdRef.current++;
        const gen = generateNextCard(
          incomingRef.current,
          id,
          dailyCardRnd(seedRef.current, id)
        );
        targetRef.current = gen.targetSymbolId;
        promoteCards(gen.card);
      }
      setTimeout(() => {
        setFeedback((f) =>
          f && f.cardId === cardId && f.type === "good" ? null : f
        );
      }, 250);
    } else {
      errorsRef.current += 1;
      setErrors(errorsRef.current);
      setFeedback({ cardId, symbolId, type: "bad" });
      setShakeCardId(cardId);
      vibrate([60, 40, 60]);
      sound.error();
      setTimeout(() => {
        setFeedback(null);
        setShakeCardId(null);
      }, 300);
    }
  }

  /**
   * Qué símbolo destella en cada carta: al acertar, el símbolo común brilla
   * tanto en tu carta como en la base para confirmar el match; al fallar,
   * solo el símbolo tocado.
   */
  function flashSymbolFor(vc: VisualCard): string | null {
    if (!feedback) return null;
    if (feedback.type === "bad") {
      return feedback.cardId === vc.card.id ? feedback.symbolId : null;
    }
    return vc.role !== "incoming" || feedback.cardId === vc.card.id
      ? feedback.symbolId
      : null;
  }

  const withNav = phase === "setup" || phase === "results";

  return (
    <main
      className={`shell${phase === "playing" ? " playing" : ""}${
        phase === "setup" ? " lobby" : ""
      }${withNav ? " with-nav" : ""}`}
    >
      {/* La marca vive en menús y resultados; durante la partida el HUD es
          mínimo y la barra superior desaparece. En el setup, la topbar espera
          a saber si toca tutorial o lobby para no parpadear. */}
      {phase !== "playing" && (phase !== "setup" || howTo.resolved) && (
        <header className="topbar">
          {/* Hueco simétrico al botón de sonido: el perfil vive en la barra
              inferior, no aquí. */}
          <span className="topbar-side" aria-hidden="true" />
          <h1 className="title">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-avispate.webp" alt="" className="brand-icon" />
            Avíspate
          </h1>
          <button
            type="button"
            className="mute-btn"
            onClick={toggleMuted}
            aria-label={muted ? t("sound.unmute") : t("sound.mute")}
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </header>
      )}

      {/* Primera pintura: hasta resolver localStorage solo se ve el fondo de
          marca. Sin "Cargando…", sin acceso y sin lobby intermedio. */}
      {phase === "setup" && !howTo.resolved && (
        <div className="lobby-boot" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-avispate.webp" alt="" className="lobby-boot-logo" />
        </div>
      )}

      {phase === "setup" && howTo.resolved && howTo.open && (
        <HowToPlay onClose={howTo.close} />
      )}

      {/* Fuera de MiniPay solamente: es el único lugar que pide el modal de
          RainbowKit. Dentro de MiniPay ni se monta ni se descarga. */}
      {!inMiniPay && <ConnectModalBridge onReady={onConnectModalReady} />}

      {phase === "setup" && howTo.resolved && (
        <>
          <HomeLobby
            openConnectModal={openConnectModal}
            payBlock={payBlock}
            onReconnect={reconnectWallet}
            onPickAnotherName={() => {
              setPayBlock(null);
              setAccessOpen(true);
            }}
            onResumePending={resumePendingPlay}
            onDiscardPending={discardUnknownPending}
            deckSize={deckSize}
            onDeckChange={setDeckSize}
            freeByDeck={freeByDeck}
            entitlementReady={entitlementReady}
            walletAlias={walletAlias}
            walletAliasReady={walletAliasReady}
            payStage={payStage}
            payError={payError}
            onStart={handleStart}
            onRequestAccess={() => setAccessOpen(true)}
            onShowHowTo={howTo.replay}
          />
          {accessOpen && (
            <StartAccessModal
              walletAlias={walletAlias}
              walletAliasReady={walletAliasReady}
              onSetWalletAlias={setWalletAlias}
              onClose={() => setAccessOpen(false)}
            />
          )}
          <ProfileBottomNav active="inicio" />
        </>
      )}

      {phase === "countdown" && (
        <div className="countdown">
          <div className="countdown-badge" key={countdown}>
            {countdown}
          </div>
        </div>
      )}

      {phase === "playing" && (
        <>
          <GameHUD
            deckSize={deckSize}
            cardsLeft={cardsLeft}
            muted={muted}
            onToggleMute={toggleMuted}
          />
          <div className="play-board">
            <aside className="side-stats">
              <div className="stat-pill">
                <span className="sp-emoji">⏱️</span>
                <span className="sp-value">
                  {(elapsedMs / 1000).toFixed(1)}s
                </span>
                <span className="sp-label">{t("game.stat.time")}</span>
              </div>
            </aside>
            <div className="chain-area">
              <span className="slot-tag slot-tag-base">{t("game.slot.base")}</span>
              <span className="slot-tag slot-tag-mine">{t("game.slot.mine")}</span>
              {cardsLeft > 1 && <div className="deck-stack" />}
              {errors > 0 && (
                <span key={errors} className="penalty-float">
                  +1s
                </span>
              )}
              {cards.map((vc) => (
                <div
                  key={vc.card.id}
                  className={`chain-card slot-${vc.role}${vc.fresh ? " fresh" : ""}`}
                >
                  <CardView
                    symbols={vc.card.symbols}
                    flashSymbolId={flashSymbolFor(vc)}
                    flashType={feedback?.type ?? null}
                    shake={shakeCardId === vc.card.id}
                    disabled={vc.role !== "incoming"}
                    onTap={(symbolId) => handleTap(vc.card.id, symbolId)}
                  />
                </div>
              ))}
            </div>
            <aside className="side-stats">
              <div className="stat-pill">
                <span className="sp-emoji">🃏</span>
                <span className="sp-value">{cardsLeft}</span>
                <span className="sp-label">{t("game.stat.cards")}</span>
              </div>
              <div className="stat-pill">
                <span className="sp-emoji">💥</span>
                <span className="sp-value">{errors}</span>
                <span className="sp-label">{t("game.stat.errors")}</span>
              </div>
            </aside>
          </div>
        </>
      )}

      {phase === "results" && result && (
        <>
          <ResultsPanel
            result={result}
            bestAverageMs={bestAverageMs}
            isNewRecord={isNewRecord}
            payStage={payStage}
            nextFree={entitlementReady && freeByDeck[deckSize]}
            wasFree={wasFreeRef.current}
            onPlayAgain={() => handleStart(deckSize)}
            onChangePlayer={() => setPhase("setup")}
          />
          {payError && (
            <p className="alias-error">
              {t(payError, { fee: fmtUsdt(FEE_AMOUNT) })}
            </p>
          )}
          <ProfileBottomNav active="inicio" />
        </>
      )}
    </main>
  );
}
