"use client";

import Link from "next/link";
import { formatMs, type GameResult } from "@/lib/game";
import type { PlayStage } from "@/lib/pay";
import type { MessageKey } from "@/lib/i18n";
import { FEE_AMOUNT } from "@/lib/contracts";
import { fmtUsdt, useRoundClock } from "@/lib/round";
import {
  isDrawRound,
  ticketsForAverage,
  MAX_TICKETS_PER_GAME,
  TICKET_BONUS_MS,
} from "@/lib/draw-rules";
import { useI18n } from "@/lib/i18n/client";
import PlayButton from "./PlayButton";
import PrizeTicket from "./lobby/PrizeTicket";
import PayErrorLine from "./lobby/PayErrorLine";
import TicketIcon from "./lobby/TicketIcon";
import { fmtSeconds } from "./lobby/TicketLadder";

interface Props {
  result: GameResult;
  bestAverageMs: number;
  isNewRecord: boolean;
  /** Revancha en curso: los resultados siguen a la vista. */
  payStage: PlayStage | null;
  /** Error de la revancha: se pinta en la boleta, pegado al botón. */
  payError: MessageKey | null;
  /** A la revancha de este mazo le queda la jugada gratis del día. */
  nextFree: boolean;
  /**
   * La partida que acaba de terminar consumió la gratis del día. `null` si no
   * se sabe (no se pinta nada sobre boletos).
   */
  wasFree: boolean | null;
  onPlayAgain: () => void;
  onChangePlayer: () => void;
}

/**
 * Pantalla de resultado, diseño "B · Panal" (2026-12-19).
 *
 * Arriba el logro, corto: el promedio por carta en una celda de miel y al lado
 * tiempo total, errores y récord. Debajo la MISMA boleta del inicio
 * (`PrizeTicket`) con el pozo y los boletos en juego, y en su talón lo que
 * hizo —o habría hecho— esta partida por el sorteo y "Jugar otra": mismo mazo,
 * mismo botón y mismo cobro que el inicio (`onPlayAgain` → `handleStart`).
 *
 * Por qué así: con TypeRush, que mandaba de vuelta al inicio y no hablaba del
 * premio, solo el 7,7 % pagaba tras la gratis; Avíspate estaba en 8,1 % (11–18
 * dic). nerdos.fun, con la revancha de un toque y el premio a la vista, 57 %.
 *
 * Debe caber en 360×640 con cabecera y barra: "Jugar otra" por encima de la
 * barra. Los dos enlaces de abajo pueden quedar bajo ella (se llega con scroll).
 */
export default function ResultsPanel({
  result,
  bestAverageMs,
  isNewRecord,
  payStage,
  payError,
  nextFree,
  wasFree,
  onPlayAgain,
  onChangePlayer,
}: Props) {
  const { t, lang } = useI18n();
  const clock = useRoundClock(result.cards);
  const drawActive = clock.roundId ? isDrawRound(clock.roundId) : false;
  const fee = fmtUsdt(FEE_AMOUNT);

  /**
   * Boletos de esta partida: los que ganó (pagada) o los que habría ganado
   * pagando (gratis). Mismo cálculo que el servidor (`ticketsForAverage`); el
   * promedio que cuenta es el que recalcula el servidor, que coincide con este
   * salvo redondeos en el borde de un umbral. Sin saber si fue gratis, nada.
   */
  const showTickets = drawActive && wasFree !== null;
  const n = ticketsForAverage(result.averageMs);
  const avg = formatMs(result.averageMs);
  // El siguiente umbral que no alcanzó, para decir cuánto le falta al 3.
  const nextLimit = TICKET_BONUS_MS[n - 1];

  let earnText = "";
  if (showTickets) {
    if (wasFree) {
      earnText = t(n === 1 ? "result.earn.free_one" : "result.earn.free", {
        avg,
        n,
      });
    } else {
      earnText = t(n === 1 ? "result.earn.paid_one" : "result.earn.paid", { n });
      if (n < MAX_TICKETS_PER_GAME && nextLimit !== undefined) {
        earnText += ` ${t("result.earn.next", {
          s: fmtSeconds(nextLimit, lang),
          n: n + 1,
        })}`;
      }
    }
  }

  return (
    <div className="result">
      <div className="result-head">
        <div className="result-medal" aria-label={t("result.medal.aria", { avg })}>
          <div className="result-medal-cell">
            <b>{avg}</b>
            <span>{t("result.per_card")}</span>
          </div>
        </div>
        <div className="result-facts">
          <h2 className="result-title">
            {t(isNewRecord ? "result.title.record" : "result.title")}
          </h2>
          <dl>
            <div>
              <dt>{t("results.total_time")}</dt>
              <dd>{formatMs(result.totalMs)}</dd>
            </div>
            <div>
              <dt>{t("results.errors")}</dt>
              <dd>{result.errors}</dd>
            </div>
            <div>
              <dt>{t("result.best")}</dt>
              <dd>{formatMs(bestAverageMs)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <PrizeTicket deck={result.cards} compact>
        {showTickets && (
          <>
            <div className="ticket-cells" aria-hidden="true">
              {Array.from({ length: MAX_TICKETS_PER_GAME }, (_, i) => (
                <span
                  key={i}
                  className={`ticket-cell${i < n ? " is-on" : ""}`}
                  style={{ animationDelay: `${0.25 + i * 0.18}s` }}
                >
                  <TicketIcon ghost={i >= n} />
                </span>
              ))}
            </div>
            <p className="ticket-earn">{earnText}</p>
          </>
        )}

        {/* El precio va EN el botón. La partida gratis del día se gasta al
            jugarla, así que la revancha casi siempre se cobra — y enterarse
            después de firmar no es enterarse. */}
        <PlayButton
          className="ticket-cta"
          label={nextFree ? t("result.again_free") : t("result.again")}
          price={nextFree ? null : `${fee} USDT`}
          stage={payStage}
          onClick={onPlayAgain}
        />

        {payError && <PayErrorLine error={payError} />}

        {!nextFree && (
          <p className="ticket-foot-note">{t("result.pot_share")}</p>
        )}
      </PrizeTicket>

      <nav className="result-links" aria-label={t("result.links.aria")}>
        <button
          type="button"
          disabled={payStage !== null}
          onClick={onChangePlayer}
        >
          {t("result.change_deck")}
        </button>
        <Link href="/ranking">{t("result.ranking")}</Link>
      </nav>
    </div>
  );
}
