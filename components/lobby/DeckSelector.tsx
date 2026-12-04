"use client";

import { DECK_OPTIONS } from "@/lib/game";
import { useI18n } from "@/lib/i18n/client";
import { useDeckPlayers } from "@/lib/round";

interface Props {
  value: number;
  onChange: (deck: number) => void;
  /** Qué mazos aún tienen la jugada gratis de hoy. */
  freeByDeck: Record<number, boolean>;
  /** Bloqueado mientras se procesa una jugada de este mazo. */
  disabled?: boolean;
}

/**
 * Selector único de mazo. Es controlado: GameShell posee el deckSize y todo el
 * lobby (premio, elegibilidad, top 3) cambia junto con esta única elección.
 *
 * Debajo del precio, cuántas personas juegan ese mazo hoy. Es la única pista
 * de cuánta competencia hay: el primer día en MiniPay el mazo de 10 tuvo seis
 * veces más jugadores que el de 20, y desde el lobby no había forma de verlo.
 */
export default function DeckSelector({
  value,
  onChange,
  freeByDeck,
  disabled,
}: Props) {
  const { t, locale } = useI18n();
  const players = useDeckPlayers();

  return (
    <div className="field">
      <label id="deck-selector-label">{t("deck.label")}</label>
      <div
        className="rounds-options"
        role="radiogroup"
        aria-labelledby="deck-selector-label"
      >
        {DECK_OPTIONS.map((option) => {
          const count = players?.[option];
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === value}
              className={option === value ? "selected" : ""}
              disabled={disabled}
              onClick={() => onChange(option)}
            >
              {option}
              <small className="deck-price">
                {freeByDeck[option] ? t("common.free") : "0.10 USDT"}
              </small>
              {/* Ícono + número: "1.512 jugadores" no cabe en el botón
                  redondo a 360 px. La frase completa queda para el lector de
                  pantalla y para el tooltip. */}
              {count !== undefined && (
                <small
                  className="deck-players"
                  title={t(
                    count === 1 ? "deck.players.one" : "deck.players.other",
                    { n: count.toLocaleString(locale) }
                  )}
                >
                  <span aria-hidden="true">👤 {count.toLocaleString(locale)}</span>
                  <span className="sr-only">
                    {t(count === 1 ? "deck.players.one" : "deck.players.other", {
                      n: count.toLocaleString(locale),
                    })}
                  </span>
                </small>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
