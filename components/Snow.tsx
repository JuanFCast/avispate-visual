/**
 * Nieve del modo navidad. CSS puro: copos que solo animan transform y
 * opacity, sin JavaScript por cuadro y sin estado. El componente se pinta
 * siempre (es de servidor y no pesa nada en el cliente) y el CSS lo muestra
 * solo con `<html data-season="navidad">`.
 *
 * Va DETRÁS del contenido (z-index -1 sobre el fondo de la página), así que
 * nunca tapa una carta ni un botón, y se esconde del todo mientras se juega
 * una partida y con "reducir movimiento" (ver globals.css).
 *
 * Posiciones deterministas por índice: el HTML del servidor y el del cliente
 * coinciden.
 */

import type { CSSProperties } from "react";

const FLAKES = 20;

export default function Snow() {
  return (
    <div aria-hidden="true" className="snow">
      {Array.from({ length: FLAKES }, (_, i) => (
        <span
          key={i}
          className="flake"
          style={
            {
              left: `${(i * 47) % 100}%`,
              "--s": `${4 + (i % 4) * 1.5}px`,
              "--dur": `${10 + ((i * 7) % 9)}s`,
              "--delay": `-${(i * 13) % 17}s`,
              "--drift": `${((i % 5) - 2) * 18}px`,
              opacity: 0.45 + (i % 3) * 0.18,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
