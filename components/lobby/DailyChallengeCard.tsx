"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useRoundClock } from "@/lib/round";
import { useIsMiniPay } from "@/lib/minipay";
import { isDrawRound } from "@/lib/draw-rules";
import type { PlayStage } from "@/lib/pay";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";
import type { PayBlock } from "../GameShell";
import PlayButton from "../PlayButton";
import ModeSwitch from "../ModeSwitch";
import DeckSelector from "./DeckSelector";
import PrizeTicket from "./PrizeTicket";
import PayErrorLine from "./PayErrorLine";
import TicketLadder from "./TicketLadder";
import { shouldAutoOpenDrawExplainer } from "@/lib/draw-explainer";

// Se pide solo al abrirse: casi nadie la mira dos veces.
const DrawExplainer = dynamic(() => import("../DrawExplainer"), { ssr: false });

/** Estado calculado del CTA según la matriz de elegibilidad del lobby. */
export interface CtaState {
  /** Mensaje de apoyo sobre la entrada (gratis, pagada o comprobando). */
  support: string;
  label: string;
  /** Precio en su ficha dentro del botón; `null` si la jugada no se cobra. */
  price: string | null;
  /**
   * Qué enseña la boleta debajo del botón: la escala de boletos (pagada), la
   * nota de la gratis, o la frase de apoyo de cualquier otro estado.
   */
  kind: "free" | "paid" | "other";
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
 * "Reto diario": arriba el selector de modos (Reto diario | Arena) con el "?"
 * del tutorial y, debajo, la boleta del premio (`PrizeTicket`) con el talón de
 * jugar — mazo, botón y lo que da la partida. En >=860 px el top 3 se pone al
 * lado.
 *
 * Diseño "B · Panal" (2026-12-19). La regla que lo manda: en 360×640, con la
 * cabecera y la barra de abajo puestas, el botón de jugar se ve sin hacer
 * scroll, también para un jugador nuevo. Antes empezaba en el px 648 de 570
 * visibles. Si se agrega algo ARRIBA del botón, volver a medirlo.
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
  const clock = useRoundClock(deckSize);
  const inMiniPay = useIsMiniPay();
  const drawActive = clock.roundId ? isDrawRound(clock.roundId) : false;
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
   * El texto del bloqueo. NUNCA con la dirección de la wallet, ni recortada:
   * en MiniPay está prohibido por su reglamento y desde 2026-12-19 tampoco se
   * enseña fuera (regla de Juan). Cada caso tiene su versión sin dirección.
   */
  function blockText(block: PayBlock): string {
    switch (block.kind) {
      case "reconnect":
        return t("pay.block.reconnect");
      case "account_changed":
        return inMiniPay
          ? t("pay.block.checking")
          : t("pay.block.account_changed_plain");
      case "wrong_wallet":
        return t("pay.block.wrong_wallet_plain");
      case "checking":
        return t("pay.block.checking");
      case "needs_name":
        return t("pay.block.needs_name");
      case "name_taken":
        return t("pay.block.name_taken_unknown");
      case "resume_pending":
        return t("pay.block.resume");
      case "payer_mismatch":
        return block.payer
          ? t("pay.block.payer_mismatch_plain")
          : t("pay.block.resume");
      case "pending_waiting":
        return t("pay.block.pending_waiting");
      case "pending_unknown":
        return t("pay.block.pending_unknown");
    }
  }

  return (
    <section className="daily" aria-label={t("lobby.aria")}>
      <div className="daily-main">
        {/* Los dos modos arriba, siempre a la vista: la Arena se perdía
            debajo del ranking. El "?" del tutorial va a su lado. */}
        <ModeSwitch active="daily">
          <button
            type="button"
            className="help-btn"
            data-howto-trigger
            aria-label={t("lobby.howto")}
            onClick={onShowHowTo}
          >
            ?
          </button>
        </ModeSwitch>

        <PrizeTicket deck={deckSize} onShowHow={() => setDrawHowOpen(true)}>
          <DeckSelector
            value={deckSize}
            onChange={onDeckChange}
            freeByDeck={freeByDeck}
            /* Con la firma en curso el mazo ya está decidido. */
            disabled={payStage !== null}
          />

          <PlayButton
            className="ticket-cta"
            label={cta.label}
            price={cta.price}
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
              <p className="ticket-error">{blockText(payBlock)}</p>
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

          {payError && !payBlock && <PayErrorLine error={payError} />}

          {/* Una sola línea bajo el botón, con alto reservado: la escala de
              boletos si la partida se paga, la nota de la gratis, o la frase
              del estado (entrar, elegir nombre, comprobando, firmando…). */}
          <div className="ticket-foot" aria-live="polite">
            {cta.kind === "paid" && drawActive ? (
              <TicketLadder />
            ) : cta.kind === "free" && drawActive ? (
              <p>{t("ticket.free_note")}</p>
            ) : (
              <p>{cta.support}</p>
            )}
          </div>
        </PrizeTicket>
      </div>

      <aside className="daily-side">{children}</aside>

      {drawHowOpen && <DrawExplainer onClose={() => setDrawHowOpen(false)} />}
    </section>
  );
}
