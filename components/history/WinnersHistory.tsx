"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { USDT_DECIMALS } from "@/lib/contracts";
import { formatMs } from "@/lib/game";
import { useI18n } from "@/lib/i18n/client";
import { fmtRoundDate } from "@/lib/i18n/date";
import type { MessageKey } from "@/lib/i18n";
import DrawProof from "./DrawProof";

const PAGE_SIZE = 15;

export interface HistoryRound {
  roundDate: string;
  deck: number;
  prizeUnits: string | null;
  winnerAlias: string | null;
  /** Ya viene abreviada del servidor. */
  /** Hubo ganador aunque no tenga alias (entonces se muestra un genérico). */
  hasWinner: boolean;
  averageMs: number | null;
  errors: number | null;
  txHash: string | null;
  payout: "paid" | "pending" | "rollover";
  /** Cómo se decidió: sorteo de boletos o el #1 (regla anterior). */
  rule: "draw" | "top";
  totalTickets: number | null;
  winningTicket: number | null;
}

interface Page {
  history: HistoryRound[];
  hasMore: boolean;
}

function fmtPrize(units: string | null): string {
  if (units === null) return "—";
  return `${(Number(units) / 10 ** USDT_DECIMALS).toFixed(2)} USDT`;
}

const PAYOUT_KEY: Record<HistoryRound["payout"], MessageKey> = {
  paid: "hist.payout.paid",
  pending: "hist.payout.pending",
  rollover: "hist.payout.rollover",
};

async function fetchPage(offset: number): Promise<Page> {
  const res = await fetch(`/api/history?limit=${PAGE_SIZE}&offset=${offset}`);
  if (!res.ok) throw new Error("history_fetch_failed");
  return (await res.json()) as Page;
}

/**
 * Historial público de ganadores: una tarjeta por ronda cerrada y mazo, con
 * premio, ganador, marca y estado del pago. Los datos salen de la liquidación
 * persistida (`round_settlements`), nunca del ranking en vivo ni del
 * dispositivo, así que recargar o cambiar de aparato no cambia nada.
 */
export default function WinnersHistory() {
  const { t, lang } = useI18n();
  const {
    data,
    status,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["history"],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchPage(pageParam as number),
    getNextPageParam: (last, pages) =>
      last.hasMore ? pages.length * PAGE_SIZE : undefined,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });

  if (status === "pending") {
    return (
      <ul className="hist-list" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="hist-item hist-item-skeleton">
            <span className="skeleton hist-skeleton" />
          </li>
        ))}
      </ul>
    );
  }

  if (status === "error") {
    return (
      <div className="hist-state">
        <p className="empty-note">{t("hist.error")}</p>
        <button type="button" className="btn-ghost" onClick={() => refetch()}>
          {t("common.retry")}
        </button>
      </div>
    );
  }

  const rounds = data?.pages.flatMap((p) => p.history) ?? [];

  if (rounds.length === 0) {
    return (
      <div className="hist-state">
        <p className="empty-note">{t("hist.empty")}</p>
      </div>
    );
  }

  return (
    <>
      <ul className="hist-list">
        {rounds.map((round) => {
          const name =
            round.winnerAlias || (round.hasWinner ? t("hist.unnamed") : null);
          return (
            <li
              key={`${round.roundDate}-${round.deck}`}
              className={`hist-item${name ? "" : " hist-item-empty"}`}
            >
              <div className="hist-head">
                <span className="hist-date">
                  {fmtRoundDate(round.roundDate, lang)}
                </span>
                <span className="hist-deck">
                  {t("hist.deck", { deck: round.deck })}
                </span>
                <span className={`hist-badge hist-badge-${round.payout}`}>
                  {t(PAYOUT_KEY[round.payout])}
                </span>
              </div>

              <div className="hist-body">
                <span className="hist-prize">{fmtPrize(round.prizeUnits)}</span>
                <span className="hist-winner">
                  <small className="hist-winner-label">
                    {name ? t("hist.winner") : t("hist.no_winner")}
                  </small>
                  <strong className="hist-winner-name">
                    {name ??
                      t(round.rule === "draw" ? "hist.nobody_draw" : "hist.nobody")}
                  </strong>
                  {round.rule === "draw" &&
                    round.winningTicket !== null &&
                    round.totalTickets !== null && (
                      <small className="hist-result">
                        {t("hist.draw.ticket", {
                          n: round.winningTicket,
                          total: round.totalTickets,
                        })}
                      </small>
                    )}
                  {round.averageMs !== null && (
                    <small className="hist-result">
                      {t("hist.time", { time: formatMs(round.averageMs) })}
                      {round.errors !== null &&
                        ` · ${round.errors} ${t("hist.err")}`}
                    </small>
                  )}
                </span>
              </div>

              {round.rule === "draw" && round.totalTickets !== null && (
                <DrawProof round={round.roundDate} deck={round.deck} />
              )}

              {round.txHash && (
                <a
                  className="hist-tx"
                  href={`https://celoscan.io/tx/${round.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("hist.tx")}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      {hasNextPage && (
        <button
          type="button"
          className="btn-ghost hist-more"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? t("hist.loading") : t("hist.more")}
        </button>
      )}
    </>
  );
}
