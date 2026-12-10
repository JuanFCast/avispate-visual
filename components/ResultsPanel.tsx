"use client";

import { formatMs, type GameResult } from "@/lib/game";
import type { PlayStage } from "@/lib/pay";
import { FEE_AMOUNT } from "@/lib/contracts";
import { fmtUsdt, useRoundClock } from "@/lib/round";
import { isDrawRound, ticketsForAverage, MAX_TICKETS_PER_GAME } from "@/lib/draw-rules";
import { useT } from "@/lib/i18n/client";
import PlayButton from "./PlayButton";

interface Props {
  result: GameResult;
  bestAverageMs: number;
  isNewRecord: boolean;
  /** Revancha en curso: los resultados siguen a la vista. */
  payStage: PlayStage | null;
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

export default function ResultsPanel({
  result,
  bestAverageMs,
  isNewRecord,
  payStage,
  nextFree,
  wasFree,
  onPlayAgain,
  onChangePlayer,
}: Props) {
  const t = useT();
  const clock = useRoundClock(result.cards);
  const drawActive = clock.roundId ? isDrawRound(clock.roundId) : false;

  /**
   * Qué hizo esta partida por el sorteo. Mismo cálculo que el servidor
   * (`ticketsForAverage`); el promedio que cuenta es el que recalcula el
   * servidor, que coincide con este salvo redondeos en el borde de un umbral.
   */
  const drawNote =
    !drawActive || wasFree === null
      ? null
      : wasFree
        ? t("results.draw.free", {
            fee: fmtUsdt(FEE_AMOUNT),
            max: MAX_TICKETS_PER_GAME,
          })
        : t(
            ticketsForAverage(result.averageMs) === 1
              ? "results.draw.paid_one"
              : "results.draw.paid",
            { n: ticketsForAverage(result.averageMs) }
          );

  return (
    <div className="panel">
      {isNewRecord && (
        <p className="rank-note">
          {t("results.record", { name: result.playerName })}
        </p>
      )}

      <div className="stats-grid">
        <div className="stat highlight">
          <span className="stat-label">{t("results.total_time")}</span>
          <span className="stat-value">{formatMs(result.totalMs)}</span>
        </div>
        <div className="stat highlight">
          <span className="stat-label">{t("results.avg_card")}</span>
          <span className="stat-value">{formatMs(result.averageMs)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t("results.cards")}</span>
          <span className="stat-value">{result.cards}</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t("results.errors")}</span>
          <span className="stat-value">{result.errors}</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t("results.accuracy")}</span>
          <span className="stat-value">{result.accuracy}%</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t("results.best_avg")}</span>
          <span className="stat-value">{formatMs(bestAverageMs)}</span>
        </div>
      </div>

      {drawNote && <p className="rank-note results-draw">{drawNote}</p>}

      {/* El precio va EN el botón. La partida gratis del día se gasta al
          jugarla, así que la revancha casi siempre se cobra — y enterarse
          después de firmar no es enterarse. */}
      <PlayButton
        label={
          nextFree
            ? t("results.play_again_free")
            : t("results.play_again_paid", { fee: fmtUsdt(FEE_AMOUNT) })
        }
        stage={payStage}
        onClick={onPlayAgain}
      />
      <button
        type="button"
        className="btn-secondary"
        disabled={payStage !== null}
        onClick={onChangePlayer}
      >
        {t("results.back")}
      </button>
    </div>
  );
}
