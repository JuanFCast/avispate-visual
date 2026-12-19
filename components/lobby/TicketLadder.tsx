"use client";

import { MAX_TICKETS_PER_GAME, TICKET_BONUS_MS } from "@/lib/draw-rules";
import { useI18n } from "@/lib/i18n/client";
import TicketIcon from "./TicketIcon";

/** "7" y "4,5" (o "4.5" en inglés): los segundos de cada umbral. */
export function fmtSeconds(ms: number, lang: string): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(
    ms / 1000
  );
}

/**
 * Lo que da una partida pagada, en una línea bajo el botón:
 * 1 boleto por pagarla, 2 con el primer umbral y 3 con el segundo.
 * Sale de las MISMAS constantes que usa el robot del sorteo
 * (`lib/draw-rules.ts`): si cambian allí, cambia aquí.
 */
export default function TicketLadder() {
  const { t, lang } = useI18n();
  const secs = TICKET_BONUS_MS.map((ms) => fmtSeconds(ms, lang));
  // El primer umbral dice "por carta"; los siguientes, solo la cifra, para
  // que la línea quepa en 360 px.
  const steps = [
    t("ticket.ladder.paid"),
    ...secs.map((s, i) =>
      i === 0 ? t("ticket.ladder.a", { a: s }) : t("ticket.ladder.b", { b: s })
    ),
  ].slice(0, MAX_TICKETS_PER_GAME);
  return (
    <p
      className="ticket-ladder"
      aria-label={t("ticket.ladder.aria", {
        a: secs[0] ?? "",
        b: secs[1] ?? "",
        max: MAX_TICKETS_PER_GAME,
      })}
    >
      <TicketIcon className="ticket-ladder-icon" />
      {steps.map((label, i) => (
        <span key={i} aria-hidden="true">
          <em>{i + 1}</em>
          {label}
        </span>
      ))}
    </p>
  );
}
