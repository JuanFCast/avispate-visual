/**
 * Cuándo se abre sola la explicación del sorteo. Vive aparte del componente
 * (`components/DrawExplainer.tsx`) para que el lobby pueda decidirlo sin
 * cargar la ventana, que se pide con `dynamic()` solo cuando hace falta.
 */

const SEEN_KEY = "avispate:draw-explainer:v1";
/** La misma clave que usa el tutorial de "Cómo se juega". */
const HOWTO_KEY = "avispate:how-to-play:v1";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * ¿Abrirla sola? Solo a quien ya había visto el tutorial ANTES de esta visita
 * (o sea, jugaba con la regla vieja) y todavía no la ha visto. Al jugador nuevo
 * no se le encadenan dos ventanas seguidas: tiene el enlace. Con localStorage
 * bloqueado, nunca: mejor nada que una ventana en cada visita.
 */
export function shouldAutoOpenDrawExplainer(): boolean {
  return read(HOWTO_KEY) === "1" && read(SEEN_KEY) === null;
}

export function markDrawExplainerSeen(): void {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Sin persistencia, se cierra igual en esta sesión.
  }
}
