/**
 * Nieve del modo navidad. CSS puro: copos que solo animan transform, sin
 * JavaScript por cuadro y sin estado. El componente se pinta siempre (es de
 * servidor y no pesa nada en el cliente) y el CSS lo muestra solo con
 * `<html data-season="navidad">`.
 *
 * Va DELANTE del contenido para que se note, pero no recibe toques, queda por
 * debajo de la barra inferior y de las ventanas, y se esconde del todo durante
 * las partidas y con "reducir movimiento" (ver globals.css). Uno de cada tres
 * copos es un ❄ (puesto por CSS, no es texto de la página); el resto, bolitas.
 *
 * Posiciones deterministas por índice: el HTML del servidor y el del cliente
 * coinciden.
 */

import type { CSSProperties } from "react";

const FLAKES = 26;

export default function Snow() {
  return (
    <div aria-hidden="true" className="snow">
      {Array.from({ length: FLAKES }, (_, i) => {
        const glyph = i % 3 === 0;
        return (
          <span
            key={i}
            className={glyph ? "flake glyph" : "flake"}
            style={
              {
                left: `${(i * 37 + 7) % 100}%`,
                "--s": `${4 + (i % 4) * 1.5}px`,
                "--dur": `${11 + ((i * 7) % 10)}s`,
                "--delay": `-${(i * 13) % 19}s`,
                "--drift": `${((i % 5) - 2) * 22}px`,
                opacity: glyph ? 0.8 : 0.55 + (i % 3) * 0.15,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
