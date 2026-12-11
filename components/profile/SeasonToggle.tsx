"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";
import {
  inChristmasWindow,
  isChristmas,
  setChristmas,
  SEASON_EVENT,
} from "@/lib/season";

/**
 * Encender o apagar el modo navidad (gorro de la abejita y nieve). Solo se
 * muestra en temporada, o si el jugador lo dejó encendido a mano: fuera de
 * fecha no hay nada que apagar.
 */
export default function SeasonToggle() {
  const t = useT();
  // null hasta montar: en el servidor no se sabe la fecha del teléfono.
  const [on, setOn] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const read = () => {
      setOn(isChristmas());
      setVisible(inChristmasWindow() || isChristmas());
    };
    read();
    window.addEventListener(SEASON_EVENT, read);
    return () => window.removeEventListener(SEASON_EVENT, read);
  }, []);

  if (on === null || !visible) return null;

  return (
    <div
      className="rounds-options lang-toggle season-toggle"
      role="radiogroup"
      aria-label={t("season.aria")}
    >
      <button
        type="button"
        role="radio"
        aria-checked={on}
        className={on ? "selected" : ""}
        onClick={() => setChristmas(true)}
      >
        {t("season.on")}
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={!on}
        className={!on ? "selected" : ""}
        onClick={() => setChristmas(false)}
      >
        {t("season.off")}
      </button>
    </div>
  );
}
