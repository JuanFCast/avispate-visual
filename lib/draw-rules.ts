/**
 * Regla del sorteo diario del pozo — constantes y aritmética SIN dependencias.
 *
 * Vive aparte de `draw.ts` (que trae el hash de viem) porque la pantalla
 * también la usa: el lobby dice cuántos boletos da una partida y la pantalla
 * de resultados cuántos acabas de ganar. Meter viem en el paquete del cliente
 * por tres números sería peso muerto.
 *
 * Por qué hay sorteo (2026-12-08): con "gana el #1", un grupo de cinco
 * billeteras coordinadas se llevó el 73 % de los pozos desde el lanzamiento en
 * MiniPay, casi todo con la partida GRATIS. Cada billetera tiene una gratis por
 * mazo al día, así que N billeteras = N intentos sin pagar, y un tiempo
 * imposible para un humano decidía el pozo entero. nerdos.fun vivió lo mismo
 * (43 % de sus premios a bots, 87–97 % de victorias con partidas gratis) y lo
 * cerró así; esto copia su regla.
 *
 *   - La partida GRATIS no da boletos. Cuenta para el ranking, no para el pozo.
 *   - Cada partida PAGADA da 1 boleto, +1 si el promedio por carta fue de
 *     TICKET_BONUS_MS[0] o menos y +1 más si fue de TICKET_BONUS_MS[1] o menos.
 *     Tope: MAX_TICKETS_PER_GAME por partida. Sin tope de partidas por día.
 *   - El tope por PARTIDA es la pieza que sostiene todo: una partida perfecta
 *     (de bot o de humano) vale lo mismo que una buena partida humana, así que
 *     la única forma de comprar más chances es pagar más partidas — y eso es
 *     pozo para todos. El tiempo multiplica chances; nunca decide el pozo solo.
 *
 * Umbrales calibrados con las partidas PAGADAS reales del 3 al 8 de diciembre
 * de 2026 (grupo sospechoso excluido): la mitad de quienes pagan hace 7,0 s o
 * menos por carta y el 10 % más rápido 4,2 s o menos. Alcanzable con esfuerzo,
 * no reservado a la élite.
 *
 * Sin imports a propósito: lo cargan el cliente, las rutas `/api` y los
 * verificadores de `scripts/` con Node pelado.
 */

/**
 * Primera ronda que se liquida por sorteo. Las anteriores se jugaron con la
 * regla "gana el #1" y se liquidan con ella aunque el cierre corra tarde: a
 * nadie se le cambia la regla de una ronda que ya estaba jugando.
 *
 * Ojo con el id: la ronda "2026-12-11" ABRE el 10 de diciembre a las 7:00 p. m.
 * de Colombia (00:00 UTC del 11) y cierra el 11 a la misma hora. Tiene que
 * estar desplegado ANTES de que abra.
 */
export const DRAW_START_ROUND = "2026-12-11";

/** Boletos máximos que puede dar UNA partida pagada. No subir a la ligera. */
export const MAX_TICKETS_PER_GAME = 3;

/**
 * Cada umbral alcanzado suma un boleto. Promedio por carta en ms, menor es
 * mejor (igual que el ranking). De más fácil a más difícil.
 */
export const TICKET_BONUS_MS: readonly number[] = [7000, 4500];

/** ¿Esta ronda se liquida por sorteo? Comparación de texto YYYY-MM-DD. */
export function isDrawRound(roundId: string): boolean {
  return roundId >= DRAW_START_ROUND;
}

/**
 * Boletos que da una partida PAGADA con ese promedio por carta. Una partida
 * gratis no llama aquí: no da boletos.
 */
export function ticketsForAverage(averageMs: number): number {
  if (!Number.isFinite(averageMs) || averageMs < 0) return 1;
  let tickets = 1;
  for (const limit of TICKET_BONUS_MS) {
    if (averageMs <= limit) tickets++;
  }
  return Math.min(tickets, MAX_TICKETS_PER_GAME);
}
