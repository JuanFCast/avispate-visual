"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  fmtUsdt,
  myTickets,
  roundCopy,
  useDeckPot,
  useLiveDraw,
  useRoundClock,
} from "@/lib/round";
import { useIsMiniPay } from "@/lib/minipay";
import { useProfile } from "@/lib/profile-context";
import { useActiveWallet } from "@/lib/wallet";
import { DRAW_START_ROUND, isDrawRound, MAX_TICKETS_PER_GAME } from "@/lib/draw-rules";
import { fmtRoundDate } from "@/lib/i18n/date";
import { FEE_AMOUNT } from "@/lib/contracts";
import type { PlayStage } from "@/lib/pay";
import { useI18n, useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";
import { shortAddress } from "@/lib/wallet";
import type { PayBlock } from "../GameShell";
import PlayButton from "../PlayButton";
import DeckSelector from "./DeckSelector";
import { shouldAutoOpenDrawExplainer } from "@/lib/draw-explainer";

// Se pide solo al abrirse: casi nadie la mira dos veces.
const DrawExplainer = dynamic(() => import("../DrawExplainer"), { ssr: false });

/** Deeplink oficial de MiniPay para recargar USDT sin salir de la app. */
const MINIPAY_ADD_CASH = "https://link.minipay.xyz/add_cash?tokens=USDT";

/** Errores que se arreglan recargando: los únicos que ofrecen el enlace. */
const FUNDS_ERRORS: MessageKey[] = [
  "pay.error.insufficient",
  "pay.error.fee_usdt",
  "pay.error.fee_celo",
];

/** Estado calculado del CTA según la matriz de elegibilidad del lobby. */
export interface CtaState {
  /** Mensaje de apoyo sobre la entrada (gratis, pagada o comprobando). */
  support: string;
  label: string;
  disabled: boolean;
  /**
   * "start" arranca el flujo actual, "access" abre el modal contextual,
   * "connect" abre el conector de wallets y "retry" vuelve a intentar crear o
   * conectar la wallet embebida.
   */
  // "reload" vuelve a pedir el perfil cuando su carga falló — que NO es lo
  // mismo que un jugador sin alias, aunque antes se vieran igual.
  action: "start" | "access" | "connect" | "retry" | "resume" | "reload";
}

interface Props {
  deckSize: number;
  onDeckChange: (deck: number) => void;
  freeByDeck: Record<number, boolean>;
  cta: CtaState;
  /** Jugada en curso: el lobby sigue visible y solo el CTA cambia. */
  payStage: PlayStage | null;
  payError: MessageKey | null;
  /** Cobro PARADO a la espera de que la persona resuelva algo. */
  payBlock: PayBlock | null;
  onPress: () => void;
  /** Reconectar la billetera reutilizando el conector de siempre. */
  onReconnect: () => void;
  /** Elegir otro nombre para la billetera que va a firmar. */
  onPickAnotherName: () => void;
  /** Reintentar el registro de una jugada YA pagada. Nunca cobra. */
  onResumePending: () => void;
  /** Descartar una jugada que la red nunca vio. Solo la ofrece `pending_unknown`. */
  onDiscardPending: () => void;
  onShowHowTo: () => void;
  /** Vista previa del ranking: columna derecha en escritorio. */
  children: ReactNode;
}

/**
 * Tarjeta "Reto de hoy": premio, cierre, selector, entrada, CTA y tutorial en
 * una sola unidad. En >=860 px se abre en dos columnas (acción | top 3) sin
 * convertirse en dos tarjetas distintas.
 */
export default function DailyChallengeCard({
  deckSize,
  onDeckChange,
  freeByDeck,
  cta,
  payStage,
  payError,
  payBlock,
  onPress,
  onReconnect,
  onPickAnotherName,
  onResumePending,
  onDiscardPending,
  onShowHowTo,
  children,
}: Props) {
  const t = useT();
  const { potUnits, potEnabled } = useDeckPot(deckSize);
  const clock = useRoundClock(deckSize);
  const clockCopy = roundCopy(clock, t);
  const inMiniPay = useIsMiniPay();
  const { lang } = useI18n();
  const { alias } = useProfile();
  const { address } = useActiveWallet();
  const drawActive = clock.roundId ? isDrawRound(clock.roundId) : false;
  const { data: draw, status: drawStatus } = useLiveDraw(deckSize);
  const [drawHowOpen, setDrawHowOpen] = useState(false);

  // Quien ya jugaba antes del sorteo la ve una vez, sola. Se decide con lo
  // que había en el teléfono AL ENTRAR: si el tutorial de un jugador nuevo se
  // cierra mientras tanto, no se le abre otra ventana encima.
  const autoOpen = useRef<boolean | null>(null);
  useEffect(() => {
    if (autoOpen.current === null) autoOpen.current = shouldAutoOpenDrawExplainer();
  }, []);
  useEffect(() => {
    if (drawActive && autoOpen.current) {
      autoOpen.current = false;
      setDrawHowOpen(true);
    }
  }, [drawActive]);

  /**
   * La línea de boletos bajo el premio. Antes del primer sorteo anuncia el
   * cambio (con el id de esa ronda, igual que el historial); después
   * dice cuántos boletos hay en juego y cuántos son tuyos.
   */
  // Sin ronda todavía (el reloj carga) no se sabe qué regla rige: línea vacía,
  // no el anuncio del cambio, que ya puede haber pasado.
  const ticketsLine = !clock.roundId
    ? " "
    : !drawActive
    ? t("lobby.draw.soon", {
        date: fmtRoundDate(DRAW_START_ROUND, lang),
      })
    : drawStatus !== "success" || !draw
      ? " "
      : draw.total === 0
        ? t("lobby.draw.none")
        : (() => {
            const mine = myTickets(draw.holders, address || "", alias);
            return mine > 0
              ? t("lobby.draw.total_mine", { total: draw.total, mine })
              : t("lobby.draw.total", { total: draw.total });
          })();

  /**
   * El texto del bloqueo, con la dirección abreviada cuando ayuda a reconocerla.
   *
   * Dentro de MiniPay, nunca: su reglamento prohíbe mostrar una dirección en
   * cualquier parte, ni recortada. Ahí salen las versiones sin dirección (y
   * cambiar de cuenta no existe: MiniPay tiene una sola wallet).
   */
  function blockText(block: PayBlock): string {
    switch (block.kind) {
      case "reconnect":
        return t("pay.block.reconnect");
      case "account_changed":
        if (inMiniPay) return t("pay.block.checking");
        return t("pay.block.account_changed", {
          address: shortAddress(block.actual),
        });
      case "wrong_wallet":
        if (inMiniPay) return t("pay.block.wrong_wallet_plain");
        return t("pay.block.wrong_wallet", {
          canonical: shortAddress(block.canonical),
          connected: shortAddress(block.connected),
        });
      case "checking":
        return t("pay.block.checking");
      case "needs_name":
        return t("pay.block.needs_name");
      case "name_taken":
        return block.owner && !inMiniPay
          ? t("pay.block.name_taken", { address: shortAddress(block.owner) })
          : t("pay.block.name_taken_unknown");
      case "resume_pending":
        return t("pay.block.resume");
      case "payer_mismatch":
        if (inMiniPay) return t("pay.block.payer_mismatch_plain");
        return block.payer
          ? t("pay.block.payer_mismatch", {
              address: shortAddress(block.payer),
            })
          : t("pay.block.resume");
      case "pending_waiting":
        return t("pay.block.pending_waiting");
      case "pending_unknown":
        return t("pay.block.pending_unknown");
    }
  }

  return (
    <section className="lobby-card" aria-label={t("lobby.aria")}>
      <div className="lobby-action">
        <span className="lobby-tag">{t("lobby.tag")}</span>
        <h2 className="lobby-title">{t("lobby.title")}</h2>
        <p className="lobby-support">
          {t(drawActive ? "lobby.support.draw" : "lobby.support", {
            max: MAX_TICKETS_PER_GAME,
          })}
        </p>

        {/* Altura reservada: el monto llega async y no debe saltar el layout. */}
        <div className="lobby-prize">
          {potEnabled ? (
            <>
              <span className="lobby-prize-label">{t("lobby.prize.label")}</span>
              <span className="lobby-prize-amount">
                {fmtUsdt(potUnits)} USDT
              </span>
              {/* El principal cambia cada segundo: sin aria-live para no
                  convertir el lector de pantalla en un metrónomo. */}
              <span className="lobby-prize-close">{clockCopy.primary}</span>
              {clockCopy.retry && (
                <button
                  type="button"
                  className="lobby-prize-retry"
                  onClick={clock.refetch}
                >
                  {clockCopy.secondary}
                </button>
              )}
              {/* Siempre una línea (aunque cargue) para que el bloque no salte. */}
              <span className="lobby-prize-tickets">{ticketsLine}</span>
              {drawActive && (
                <button
                  type="button"
                  className="lobby-prize-how"
                  data-draw-trigger
                  onClick={() => setDrawHowOpen(true)}
                >
                  {t("draw.how.open")}
                </button>
              )}
            </>
          ) : (
            <span className="lobby-prize-label">
              {t("lobby.prize.preparing")}
            </span>
          )}
        </div>

        <DeckSelector
          value={deckSize}
          onChange={onDeckChange}
          freeByDeck={freeByDeck}
          /* Con la firma en curso el mazo ya está decidido. */
          disabled={payStage !== null}
        />

        <p className="lobby-entry" aria-live="polite">
          {cta.support}
        </p>

        <PlayButton
          className="lobby-cta"
          label={cta.label}
          stage={payStage}
          disabled={cta.disabled}
          onClick={onPress}
        />

        {/**
         * Cobro parado. Va ANTES del error normal porque no es un fallo que se
         * reintente solo: es algo que la persona tiene que resolver, y cada
         * caso trae sus propias salidas. Todos los textos dicen si hubo cobro,
         * que es lo primero que quiere saber quien los lee.
         *
         * Dentro de MiniPay la salida NUNCA es "conectar billetera" —su
         * reglamento lo prohíbe y además la wallet ya está puesta—, así que ahí
         * se ofrece reintentar la misma comprobación.
         */}
        {payBlock && (
          <div className="lobby-block" role="alert">
            <p className="alias-error">{blockText(payBlock)}</p>
            <div className="lobby-block-actions">
              {payBlock.kind === "resume_pending" ||
              payBlock.kind === "payer_mismatch" ||
              payBlock.kind === "pending_waiting" ||
              payBlock.kind === "pending_unknown" ? (
                <button
                  type="button"
                  className="access-btn access-btn-primary"
                  onClick={onResumePending}
                >
                  {t("pay.action.resume")}
                </button>
              ) : null}
              {/**
                * La salida manual, y SOLO aquí: varios nodos coinciden en que
                * ese hash no existe y ya pasó la gracia de propagación. Es la
                * persona quien descarta la jugada; la app nunca lo hace sola.
                */}
              {payBlock.kind === "pending_unknown" && (
                <button
                  type="button"
                  className="access-btn access-btn-secondary"
                  onClick={onDiscardPending}
                >
                  {t("pay.action.discard")}
                </button>
              )}
              {payBlock.kind !== "resume_pending" &&
                payBlock.kind !== "pending_waiting" &&
                payBlock.kind !== "pending_unknown" && (
                <button
                  type="button"
                  className="access-btn access-btn-primary"
                  onClick={onReconnect}
                >
                  {t(inMiniPay ? "pay.action.retry" : "pay.action.connect")}
                </button>
              )}
              {(payBlock.kind === "name_taken" ||
                payBlock.kind === "needs_name") && (
                <button
                  type="button"
                  className="access-btn access-btn-secondary"
                  onClick={onPickAnotherName}
                >
                  {t("pay.action.another_name")}
                </button>
              )}
            </div>
          </div>
        )}

        {payError && !payBlock && (
          <p className="alias-error" aria-live="polite">
            {t(payError, { fee: fmtUsdt(FEE_AMOUNT) })}
            {/* Faltó plata: el camino de recarga va pegado al aviso. Dentro de
                MiniPay es su pantalla nativa; fuera, la cartera del perfil,
                que es donde están el CELO y el USDT con sus enlaces. */}
            {FUNDS_ERRORS.includes(payError) && (
              <>
                {" "}
                {inMiniPay ? (
                  <a className="lobby-addcash" href={MINIPAY_ADD_CASH}>
                    {t("lobby.addcash")}
                  </a>
                ) : (
                  <Link className="lobby-addcash" href="/perfil">
                    {t("lobby.addfunds")}
                  </Link>
                )}
              </>
            )}
          </p>
        )}

        <button
          type="button"
          className="lobby-howto"
          data-howto-trigger
          onClick={onShowHowTo}
        >
          {t("lobby.howto")}
        </button>
      </div>

      <aside className="lobby-side">{children}</aside>

      {drawHowOpen && <DrawExplainer onClose={() => setDrawHowOpen(false)} />}
    </section>
  );
}
