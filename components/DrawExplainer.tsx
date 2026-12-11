"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import type { Lang } from "@/lib/i18n";
import { FEE_AMOUNT, USDT_DECIMALS } from "@/lib/contracts";
import { useLocalCloseTime } from "@/lib/local-close";
import {
  MAX_TICKETS_PER_GAME,
  TICKET_BONUS_MS,
} from "@/lib/draw-rules";
import { markDrawExplainerSeen } from "@/lib/draw-explainer";
import BeeLogo from "./BeeLogo";

const STEPS = 3;
/** Del ejemplo del paso 3: 30 boletos, 3 tuyos = 10 %. */
const EXAMPLE_TOTAL = 30;
const EXAMPLE_MINE = 3;
const EXAMPLE_YOURS = new Set([4, 17, 25]);

/** 7000 → "7.0" (en) o "7,0" (es). */
function seconds(ms: number, lang: Lang): string {
  const v = (ms / 1000).toFixed(1);
  return lang === "es" ? v.replace(".", ",") : v;
}

function fee(): string {
  return (Number(FEE_AMOUNT) / 10 ** USDT_DECIMALS).toFixed(2);
}

/**
 * "¿Cómo funciona el sorteo?" — tres pasos cortos, con la misma piel que el
 * tutorial de "Cómo se juega" (`.howto-*`). Lo abren el lobby y el ranking, y
 * se abre solo una vez a quien ya jugaba antes del cambio de regla.
 */
export default function DrawExplainer({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n();
  const closeTime = useLocalCloseTime(lang);
  const [index, setIndex] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  function close() {
    markDrawExplainerSeen();
    onClose();
  }
  const closeRefFn = useRef(close);
  closeRefFn.current = close;

  // Foco dentro al abrir; al cerrar vuelve al botón que la abrió.
  useEffect(() => {
    closeRef.current?.focus();
    return () => {
      document.querySelector<HTMLElement>("[data-draw-trigger]")?.focus();
    };
  }, []);

  // Sin scroll del fondo mientras esté abierta.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Escape cierra, Tab no se escapa del diálogo y las flechas pasan de paso.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRefFn.current();
        return;
      }
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, STEPS - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
      if (e.key !== "Tab") return;
      const focusables = Array.from(
        overlayRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? []
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const tiers = [
    { n: 1, label: t("draw.how.s1.t1") },
    { n: 2, label: t("draw.how.s1.t2", { s: seconds(TICKET_BONUS_MS[0], lang) }) },
    { n: 3, label: t("draw.how.s1.t3", { s: seconds(TICKET_BONUS_MS[1], lang) }) },
  ].slice(0, MAX_TICKETS_PER_GAME);

  return (
    <div
      ref={overlayRef}
      className="howto-overlay draw-how"
      role="dialog"
      aria-modal="true"
      aria-label={t("draw.how.aria")}
    >
      <div className="howto-inner">
        <header className="howto-top">
          <BeeLogo className="howto-logo" />
          <div
            className="howto-progress"
            aria-label={t("draw.how.progress", { n: index + 1 })}
          >
            {Array.from({ length: STEPS }, (_, i) => (
              <span key={i} className={`howto-pill${i === index ? " active" : ""}`} />
            ))}
          </div>
          <button ref={closeRef} type="button" className="howto-skip" onClick={close}>
            {t("draw.how.close")}
          </button>
        </header>

        <div className="howto-body">
          {index === 0 && (
            <section className="howto-step" key="tickets">
              <span className="howto-kicker">{t("draw.how.kicker", { n: 1 })}</span>
              <h2 className="howto-title">{t("draw.how.s1.title")}</h2>
              <p className="howto-text">{t("draw.how.s1.text")}</p>
              <ul className="draw-how-tiers">
                {tiers.map((tier) => (
                  <li key={tier.n} className="draw-how-tier">
                    <span className="draw-how-stubs" aria-hidden="true">
                      {"🎟️".repeat(tier.n)}
                    </span>
                    <span className="draw-how-tier-text">
                      <strong>
                        {tier.n === 1
                          ? t("draw.how.one_ticket")
                          : t("draw.how.n_tickets", { n: tier.n })}
                      </strong>
                      <small>{tier.label}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="howto-note">
                {t("draw.how.s1.note", { max: MAX_TICKETS_PER_GAME })}
              </p>
            </section>
          )}

          {index === 1 && (
            <section className="howto-step" key="free">
              <span className="howto-kicker">{t("draw.how.kicker", { n: 2 })}</span>
              <h2 className="howto-title">{t("draw.how.s2.title")}</h2>
              <p className="howto-text">{t("draw.how.s2.text")}</p>
              <div className="draw-how-compare">
                <div className="draw-how-box">
                  <span className="draw-how-box-title">{t("draw.how.s2.free")}</span>
                  <span className="draw-how-box-gets">{t("draw.how.s2.free_gets")}</span>
                </div>
                <div className="draw-how-box paid">
                  <span className="draw-how-box-title">
                    {t("draw.how.s2.paid", { fee: fee() })}
                  </span>
                  <span className="draw-how-box-gets">{t("draw.how.s2.paid_gets")}</span>
                </div>
              </div>
            </section>
          )}

          {index === 2 && (
            <section className="howto-step" key="win">
              <span className="howto-kicker">{t("draw.how.kicker", { n: 3 })}</span>
              <h2 className="howto-title">{t("draw.how.s3.title")}</h2>
              <p className="howto-text">{t("draw.how.s3.text", { time: closeTime })}</p>
              <div
                className="draw-how-pool"
                role="img"
                aria-label={t("draw.how.s3.example", {
                  total: EXAMPLE_TOTAL,
                  mine: EXAMPLE_MINE,
                  pct: Math.round((EXAMPLE_MINE / EXAMPLE_TOTAL) * 100),
                })}
              >
                {Array.from({ length: EXAMPLE_TOTAL }, (_, i) => (
                  <span
                    key={i}
                    className={`draw-how-ticket${EXAMPLE_YOURS.has(i) ? " mine" : ""}`}
                  />
                ))}
              </div>
              <p className="draw-how-example">
                {t("draw.how.s3.example", {
                  total: EXAMPLE_TOTAL,
                  mine: EXAMPLE_MINE,
                  pct: Math.round((EXAMPLE_MINE / EXAMPLE_TOTAL) * 100),
                })}
              </p>
              <p className="howto-note">{t("draw.how.s3.note")}</p>
            </section>
          )}
        </div>

        <div className="howto-cta">
          {index < STEPS - 1 ? (
            <button
              type="button"
              className="btn-primary howto-btn"
              onClick={() => setIndex((i) => i + 1)}
            >
              {t("common.next")}
            </button>
          ) : (
            <button type="button" className="btn-primary howto-btn" onClick={close}>
              {t("draw.how.done")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
