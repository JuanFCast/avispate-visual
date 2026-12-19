"use client";

import { DECK_OPTIONS } from "@/lib/game";
import { FEE_AMOUNT } from "@/lib/contracts";
import { fmtUsdt } from "@/lib/round";
import { useT } from "@/lib/i18n/client";

interface Props {
  value: number;
  onChange: (deck: number) => void;
  /** Qué mazos aún tienen la jugada gratis de hoy. */
  freeByDeck: Record<number, boolean>;
  /** Bloqueado mientras se procesa una jugada de este mazo. */
  disabled?: boolean;
}

/**
 * Selector único de mazo, en celdas de panal dentro del talón de la boleta.
 * Es controlado: GameShell posee el deckSize y todo el lobby (premio,
 * elegibilidad, top 3) cambia junto con esta única elección.
 *
 * Bajo cada celda va lo que cuesta ese mazo HOY para esta wallet (gratis o la
 * entrada del contrato), así la diferencia se ve antes de tocar.
 */
export default function DeckSelector({
  value,
  onChange,
  freeByDeck,
  disabled,
}: Props) {
  const t = useT();
  const fee = `${fmtUsdt(FEE_AMOUNT)} USDT`;

  return (
    <div className="hex-decks" role="radiogroup" aria-label={t("deck.label")}>
      {DECK_OPTIONS.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={t("deck.option", {
              n: option,
              price: freeByDeck[option] ? t("common.free") : fee,
            })}
            className={`hex-deck${selected ? " is-selected" : ""}`}
            disabled={disabled}
            onClick={() => onChange(option)}
          >
            <span className="hex-deck-cell">{option}</span>
            <span className="hex-deck-price">
              {freeByDeck[option] ? t("common.free") : fee}
            </span>
          </button>
        );
      })}
    </div>
  );
}
