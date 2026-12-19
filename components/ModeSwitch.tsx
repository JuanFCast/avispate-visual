"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useT } from "@/lib/i18n/client";

type Mode = "daily" | "arena";

/** Reloj: el reto diario es contra el reloj. */
function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="11" r="7.2" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M10 7v4.4l2.8 1.8M7.6 1.8h4.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Dos personas: la Arena es contra otros, en vivo. */
function PeopleIcon() {
  return (
    <svg viewBox="0 0 22 20" aria-hidden="true" focusable="false">
      <circle cx="7.5" cy="6" r="3.4" fill="currentColor" />
      <circle cx="15" cy="6" r="3.4" fill="currentColor" opacity="0.55" />
      <path d="M1.5 18c0-3.6 2.7-6.2 6-6.2s6 2.6 6 6.2z" fill="currentColor" />
      <path d="M12.2 12.2c.9-.3 1.8-.4 2.8-.4 3.3 0 5.6 2.6 5.6 6.2h-5.2" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

/**
 * Las dos formas de jugar, siempre a la vista arriba del inicio (y de la
 * Arena). Antes la Arena vivía en una tarjeta debajo del ranking: en el iPhone
 * de Juan, dentro de MiniPay, quedaba casi dos pantallas abajo y "se perdía"
 * (grabación del 2026-12-19).
 *
 * Los dos modos son contra otras personas; lo que cambia es el CUÁNDO:
 *   · Reto diario — el mismo mazo para todos, cada uno a su hora: todos
 *     contra el reloj, y el pozo del día se sortea entre las pagadas.
 *   · Arena — en vivo, en la misma mesa y al mismo tiempo.
 *
 * El modo actual no es un enlace (no hay a dónde ir); el otro sí. `children`
 * va a la derecha del selector: en el inicio, el "?" del tutorial.
 */
export default function ModeSwitch({
  active,
  children,
}: {
  active: Mode;
  children?: ReactNode;
}) {
  const t = useT();
  const tabs: { mode: Mode; href: string; icon: ReactNode }[] = [
    { mode: "daily", href: "/", icon: <ClockIcon /> },
    { mode: "arena", href: "/arena", icon: <PeopleIcon /> },
  ];

  return (
    <div className="mode-row">
      <nav className="mode-switch" aria-label={t("modes.aria")}>
        {tabs.map(({ mode, href, icon }) => {
          const body = (
            <>
              <span className="mode-name">
                {icon}
                {t(mode === "daily" ? "modes.daily" : "modes.arena")}
              </span>
              <small className="mode-sub">
                {t(mode === "daily" ? "modes.daily.sub" : "modes.arena.sub")}
              </small>
            </>
          );
          return mode === active ? (
            <span
              key={mode}
              className={`mode-tab is-active mode-${mode}`}
              aria-current="page"
            >
              {body}
            </span>
          ) : (
            <Link key={mode} className={`mode-tab mode-${mode}`} href={href}>
              {body}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}
