"use client";

import { PLAY_STAGE_KEY, type PlayStage } from "@/lib/pay";
import { useT } from "@/lib/i18n/client";

interface Props {
  /** Texto en reposo; mientras se procesa manda el paso. */
  label: string;
  /**
   * Precio de la jugada ("0.10 USDT"), en su propia ficha junto al texto. Sin
   * él la jugada es gratis o el botón no juega (acceso, reintento…).
   */
  price?: string | null;
  /** Paso del flujo de jugada, o `null` si no hay nada en curso. */
  stage: PlayStage | null;
  disabled?: boolean;
  className?: string;
  onClick: () => void;
}

/**
 * Botón de jugar: el mismo del lobby y de los resultados. Mientras la jugada
 * se procesa no se cambia de pantalla — el botón se desactiva, gira un
 * spinner y el texto va contando el paso (cadena, firma, allowance, registro).
 */
export default function PlayButton({
  label,
  price,
  stage,
  disabled,
  className,
  onClick,
}: Props) {
  const t = useT();
  const busy = stage !== null;
  return (
    <button
      type="button"
      className={`btn-primary${className ? ` ${className}` : ""}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      aria-live="polite"
      onClick={onClick}
    >
      {busy && <span className="btn-spinner" aria-hidden="true" />}
      {busy ? t(PLAY_STAGE_KEY[stage]) : label}
      {/* El separador solo existe para el lector de pantalla: sin él lee
          "Jugar0.10 USDT", porque la ficha va pegada al texto. */}
      {!busy && price && (
        <>
          <span className="sr-only">, </span>
          <span className="price-chip">{price}</span>
        </>
      )}
    </button>
  );
}
