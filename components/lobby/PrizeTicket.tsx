"use client";

import type { ReactNode } from "react";
import {
  fmtUsdt,
  myTickets,
  useDeckPot,
  useLiveDraw,
  useRoundClock,
} from "@/lib/round";
import { isDrawRound } from "@/lib/draw-rules";
import { useProfile } from "@/lib/profile-context";
import { useActiveWallet } from "@/lib/wallet";
import { useT } from "@/lib/i18n/client";
import TicketIcon from "./TicketIcon";

interface Props {
  deck: number;
  /** Abre "¿Cómo funciona el sorteo?". Sin él, el enlace no se pinta. */
  onShowHow?: () => void;
  /** Versión baja para la pantalla de resultado: la celda de miel encoge. */
  compact?: boolean;
  /** El talón, debajo de la perforación: lo que se puede hacer con el premio. */
  children: ReactNode;
}

/**
 * La boleta del premio: la MISMA pieza en el inicio y en el resultado
 * (diseño "B · Panal", elegido por Juan el 2026-12-19).
 *
 * Arriba lo que hay en juego —el pozo de hoy dentro de una celda de miel, el
 * reloj del cierre a un lado y los boletos del sorteo al otro—; una línea
 * perforada; y abajo el talón (`children`), que en el inicio lleva el mazo y
 * el botón de jugar y en el resultado los boletos de la partida y "Jugar otra".
 *
 * Solo presenta: lee lo mismo que ya leía el lobby (`useDeckPot`,
 * `useRoundClock`, `useLiveDraw`) y no decide nada del cobro. Regla de datos:
 * lo que no se leyó no se muestra — mientras carga sale "…", nunca una cifra.
 */
export default function PrizeTicket({ deck, onShowHow, compact, children }: Props) {
  const t = useT();
  const { potUnits, potEnabled } = useDeckPot(deck);
  const clock = useRoundClock(deck);
  const drawActive = clock.roundId ? isDrawRound(clock.roundId) : false;
  const { data: draw, status: drawStatus } = useLiveDraw(deck);
  const { alias } = useProfile();
  const { address } = useActiveWallet();

  // El contador solo es verdad con la ronda leída y sin haber pasado el corte
  // (en ese segundo el servidor todavía no entrega la ronda nueva).
  const clockReady = clock.status === "open" && !clock.reachedCut;

  const ticketsRead = drawActive && drawStatus === "success" && Boolean(draw);
  const total = ticketsRead && draw ? draw.total : null;
  const mine =
    ticketsRead && draw ? myTickets(draw.holders, address || "", alias) : 0;

  return (
    <section
      className={`prize-ticket${compact ? " is-compact" : ""}`}
      aria-label={t("ticket.aria", { deck })}
    >
      <div className="pt-top">
        <p className="pt-label">{t("ticket.label", { deck })}</p>

        <div className="pt-trio">
          <div className="pt-side">
            <svg className="pt-clock" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="11" r="7.2" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M10 7v4.4l2.8 1.8M7.6 1.8h4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {clock.status === "error" ? (
              <button type="button" className="pt-retry" onClick={clock.refetch}>
                {t("common.retry")}
              </button>
            ) : (
              <b className="pt-num">{clockReady ? clock.remaining : "…"}</b>
            )}
            <span className="pt-caption">{t("ticket.clock.caption")}</span>
          </div>

          <div className="pt-hex-wrap">
            <div className="pt-hex">
              {potEnabled ? (
                <>
                  <b className="pt-pot">{fmtUsdt(potUnits)}</b>
                  <span className="pt-unit">USDT</span>
                </>
              ) : (
                <span className="pt-unit pt-preparing">
                  {t("lobby.prize.preparing")}
                </span>
              )}
            </div>
          </div>

          <div className="pt-side">
            {drawActive ? (
              <>
                <TicketIcon className="pt-ticket-icon" />
                <b className="pt-num">{total ?? "…"}</b>
                <span className="pt-caption">
                  {mine > 0
                    ? t("ticket.tickets.caption_mine", { mine })
                    : t("ticket.tickets.caption")}
                </span>
              </>
            ) : null}
          </div>
        </div>

        {onShowHow && drawActive && (
          <button
            type="button"
            className="pt-how"
            data-draw-trigger
            onClick={onShowHow}
          >
            {t("draw.how.open")}
          </button>
        )}
      </div>

      <div className="pt-perf" aria-hidden="true" />

      <div className="pt-stub">{children}</div>
    </section>
  );
}
