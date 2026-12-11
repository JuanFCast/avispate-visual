"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { DECK_OPTIONS, formatMs } from "@/lib/game";
import { useActiveWallet } from "@/lib/wallet";
import { useProfile } from "@/lib/profile-context";
import {
  fmtUsdt,
  roundCopy,
  useDeckPot,
  useLeaderboard,
  useLiveDraw,
  useRoundClock,
  type DrawHolder,
  type LeaderboardEntry as Entry,
} from "@/lib/round";
import {
  isDrawRound,
  MAX_TICKETS_PER_GAME,
  TICKET_BONUS_MS,
} from "@/lib/draw-rules";
import { useI18n } from "@/lib/i18n/client";
import { useLocalCloseTime } from "@/lib/local-close";
import type { Lang } from "@/lib/i18n";

interface Props {
  /** Mazo con el que abre; el usuario puede cambiar de pestaña. */
  initialDeck?: number;
}

const MEDALS = ["🥇", "🥈", "🥉"];

const DrawExplainer = dynamic(() => import("./DrawExplainer"), { ssr: false });

/** 7000 → "7.0" (en) o "7,0" (es). */
function fmtSeconds(ms: number, lang: Lang): string {
  const v = (ms / 1000).toFixed(1);
  return lang === "es" ? v.replace(".", ",") : v;
}

export default function GlobalLeaderboard({ initialDeck = 10 }: Props) {
  const { t, lang } = useI18n();
  const closeTime = useLocalCloseTime(lang);
  const [drawHowOpen, setDrawHowOpen] = useState(false);
  const [deck, setDeck] = useState(initialDeck);
  useEffect(() => {
    setDeck(initialDeck);
  }, [initialDeck]);

  const { alias } = useProfile();
  const { address } = useActiveWallet();
  const me = (address || "").toLowerCase();
  const clock = useRoundClock(deck);
  const clockCopy = roundCopy(clock, t);

  const { data: entries = [], status } = useLeaderboard(deck);
  const { potUnits, potEnabled } = useDeckPot(deck);
  const drawActive = clock.roundId ? isDrawRound(clock.roundId) : false;
  const { data: draw } = useLiveDraw(deck);
  const holders = drawActive && draw ? draw.holders : [];

  /** Boletos de una fila del ranking (por billetera; el alias de respaldo). */
  function ticketsOf(entry: Entry): number {
    const h = holders.find(
      (x) =>
        (entry.walletAddress &&
          x.walletAddress &&
          x.walletAddress.toLowerCase() === entry.walletAddress.toLowerCase()) ||
        (!entry.walletAddress && x.alias === entry.alias)
    );
    return h?.tickets ?? 0;
  }

  function holderIsMe(h: DrawHolder): boolean {
    if (me && h.walletAddress && h.walletAddress.toLowerCase() === me) return true;
    return Boolean(alias && h.alias === alias);
  }

  function isMe(entry: Entry): boolean {
    if (me && entry.walletAddress && entry.walletAddress.toLowerCase() === me)
      return true;
    return Boolean(alias && entry.alias === alias);
  }

  return (
    <div className="panel">
      <div
        className="rounds-options lb-tabs"
        role="tablist"
        aria-label={t("lb.tabs_aria")}
      >
        {DECK_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={option === deck}
            className={option === deck ? "selected" : ""}
            onClick={() => setDeck(option)}
          >
            {t("lb.cards", { n: option })}
          </button>
        ))}
      </div>

      {potEnabled && (
        <div className="pot-banner">
          <span className="pot-label">
            {drawActive
              ? t("lb.pot_label.draw", { time: closeTime })
              : t("lb.pot_label")}
          </span>
          <span className="pot-amount">{fmtUsdt(potUnits as bigint | undefined)} USDT</span>
          <span className="pot-timer">⏳ {clockCopy.primary}</span>
          {drawActive && draw && (
            <span className="pot-tickets">
              {t("lb.draw.total", { total: draw.total })}
            </span>
          )}
          {clockCopy.retry && (
            <button
              type="button"
              className="pot-retry"
              onClick={clock.refetch}
            >
              {clockCopy.secondary}
            </button>
          )}
        </div>
      )}

      <h2 className="lb-title">{t("lb.title", { deck })}</h2>
      {status === "pending" && (
        <p className="empty-note">{t("lb.loading")}</p>
      )}
      {status === "error" && <p className="empty-note">{t("lb.error")}</p>}
      {status === "success" && entries.length === 0 && (
        <p className="empty-note">{t("lb.empty")}</p>
      )}
      {status === "success" && entries.length > 0 && (
        <ol className="lb-list">
          {entries.map((entry, i) => {
            const classes = ["lb-row"];
            if (i < 3) classes.push(`top-${i + 1}`);
            if (isMe(entry)) classes.push("me");
            return (
              <li key={`${entry.alias}-${i}`} className={classes.join(" ")}>
                <span className="lb-rank">{MEDALS[i] ?? i + 1}</span>
                <span className="lb-name">
                  <span>
                    {entry.alias}
                    {isMe(entry) && (
                      <span className="lb-you">{t("top3.you")}</span>
                    )}
                    {/* Sin insignia en cero: la ausencia ya lo dice. */}
                    {ticketsOf(entry) > 0 && (
                      <span
                        className="lb-tickets"
                        aria-label={t("lb.tickets_aria", { n: ticketsOf(entry) })}
                      >
                        🎟️{ticketsOf(entry)}
                      </span>
                    )}
                  </span>
                  {/* Sin dirección, ni recortada: MiniPay prohíbe mostrarla
                      en cualquier parte. La dirección solo sirve para `isMe`. */}
                  <small>
                    {entry.errors} {t("lb.err")}
                  </small>
                </span>
                <span className="lb-time">
                  {formatMs(entry.averageMs)}
                  <small>
                    {formatMs(entry.totalMs)} {t("lb.total")}
                  </small>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {/* Quién entra al sorteo de hoy. El ranking de arriba es por tiempo y
          solo da gloria; esta lista es la que decide el pozo, y por eso se
          muestra entera, también a quien pagó pero fue lento. */}
      {drawActive && draw && (
        <section className="draw-holders" aria-label={t("lb.draw.title")}>
          <h3 className="lb-title">{t("lb.draw.title")}</h3>
          <button
            type="button"
            className="draw-how-link"
            data-draw-trigger
            onClick={() => setDrawHowOpen(true)}
          >
            {t("draw.how.open")}
          </button>
          <p className="draw-rule">
            {t("lb.draw.rule", {
              max: MAX_TICKETS_PER_GAME,
              a: fmtSeconds(TICKET_BONUS_MS[0], lang),
              b: fmtSeconds(TICKET_BONUS_MS[1], lang),
            })}
          </p>
          {draw.holders.length === 0 ? (
            <p className="empty-note">{t("lb.draw.empty")}</p>
          ) : (
            <ul className="draw-list">
              {draw.holders.map((h, i) => (
                <li
                  key={`${h.alias}-${i}`}
                  className={`draw-row${holderIsMe(h) ? " me" : ""}`}
                >
                  <span className="draw-name">
                    {h.alias}
                    {holderIsMe(h) && (
                      <span className="lb-you">{t("top3.you")}</span>
                    )}
                  </span>
                  <span className="draw-count">
                    🎟️ {h.tickets}
                    <small>
                      {t("lb.draw.chance", {
                        pct: ((h.tickets / draw.total) * 100).toFixed(
                          h.tickets / draw.total < 0.1 ? 1 : 0
                        ),
                      })}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {drawHowOpen && <DrawExplainer onClose={() => setDrawHowOpen(false)} />}
    </div>
  );
}
