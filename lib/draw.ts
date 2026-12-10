/**
 * El sorteo diario del pozo: boletos, semilla y ganador. Puro — ni base de
 * datos ni red; lo que habla con Supabase y con Celo está en `draw-round.ts`.
 * La regla (cuántos boletos da una partida) vive en `draw-rules.ts`.
 *
 * Verificable por cualquiera con datos públicos:
 *
 *   1. Boletos. Cada partida pagada de la ronda y el mazo aporta
 *      `ticketsForAverage(promedio)` boletos. Las partidas se ordenan por su
 *      txHash (público, en la cadena) y los boletos se numeran seguidos: la
 *      partida A tiene [0, 3), la B [3, 4), etc.
 *   2. Semilla. keccak256(hash del bloque ‖ mazo), donde el bloque es el
 *      PRIMERO de Celo con marca de tiempo >= el cierre de la ronda (00:00
 *      UTC). Ese hash no existe hasta que la ronda ya cerró, así que nadie —
 *      ni Avíspate— puede saberlo mientras todavía se aceptan jugadas.
 *   3. Ganador. Boleto número `semilla mod total`.
 *
 * Si la red no deja leer el bloque, hay una semilla de respaldo determinista
 * (`fallbackSeed`) que sale de la ronda, el mazo y la lista exacta de boletos.
 * Se guarda cuál de las dos se usó.
 */

import { encodePacked, keccak256, stringToHex, type Hex } from "viem";
import { ticketsForAverage } from "./draw-rules.ts";

/** Una partida PAGADA de la ronda, tal como entra al sorteo. */
export interface DrawGame {
  txHash: string;
  profileId: string;
  wallet: string;
  averageMs: number;
}

/** Los boletos de una partida: [from, to). */
export interface TicketRange {
  txHash: string;
  profileId: string;
  wallet: string;
  tickets: number;
  from: number;
  to: number;
}

export interface TicketBook {
  ranges: TicketRange[];
  total: number;
}

/**
 * Numera los boletos. Orden por txHash en minúsculas: es público y no depende
 * de cuándo llegó cada envío al servidor, así que cualquiera reconstruye la
 * misma lista. Un txHash repetido cuenta una sola vez (no debería pasar: es
 * único en `scores`, pero el sorteo no se fía).
 */
export function buildTicketBook(games: DrawGame[]): TicketBook {
  const unique = new Map<string, DrawGame>();
  for (const g of games) {
    const tx = g.txHash.toLowerCase();
    if (!unique.has(tx)) unique.set(tx, { ...g, txHash: tx });
  }
  const sorted = [...unique.values()].sort((a, b) =>
    a.txHash < b.txHash ? -1 : a.txHash > b.txHash ? 1 : 0
  );
  const ranges: TicketRange[] = [];
  let next = 0;
  for (const g of sorted) {
    const tickets = ticketsForAverage(g.averageMs);
    ranges.push({
      txHash: g.txHash,
      profileId: g.profileId,
      wallet: g.wallet.toLowerCase(),
      tickets,
      from: next,
      to: next + tickets,
    });
    next += tickets;
  }
  return { ranges, total: next };
}

/** Semilla del sorteo de un mazo a partir del hash del bloque de cierre. */
export function drawSeed(blockHash: Hex, deck: number): Hex {
  return keccak256(encodePacked(["bytes32", "uint8"], [blockHash, deck]));
}

/**
 * Semilla de respaldo cuando no se puede leer el bloque. Es determinista y
 * reproducible, pero —a diferencia de la del bloque— se conoce en cuanto se
 * conoce la lista de boletos. Por eso es el respaldo y no la regla.
 */
export function fallbackSeed(round: string, deck: number, book: TicketBook): Hex {
  const list = book.ranges.map((r) => `${r.txHash}:${r.tickets}`).join(",");
  return keccak256(stringToHex(`avispate-draw:${round}:${deck}:${list}`));
}

/** Boleto ganador: semilla mod total. `total` tiene que ser > 0. */
export function pickTicket(seed: Hex, total: number): number {
  if (!Number.isInteger(total) || total <= 0) {
    throw new Error("pickTicket: total de boletos inválido");
  }
  return Number(BigInt(seed) % BigInt(total));
}

/** La partida dueña de ese boleto. */
export function rangeOfTicket(book: TicketBook, ticket: number): TicketRange {
  const found = book.ranges.find((r) => ticket >= r.from && ticket < r.to);
  if (!found) throw new Error(`rangeOfTicket: boleto ${ticket} fuera de rango`);
  return found;
}

/* --------------------------- Bloque de cierre ---------------------------- */

/** Lo mínimo de un bloque que necesita la búsqueda. */
export interface BlockLite {
  number: bigint;
  timestamp: bigint;
  hash: Hex;
}

export type GetBlock = (blockNumber?: bigint) => Promise<BlockLite>;

/**
 * Primer bloque con marca de tiempo >= `boundarySec`. Búsqueda binaria entre
 * una estimación lineal (Celo produce ~1 bloque por segundo) y la cabeza de la
 * cadena: unas 20–30 lecturas, dentro del presupuesto del cierre.
 *
 * Falla si la cabeza todavía no llegó al cierre: el bloque que decide aún no
 * existe y el sorteo no puede correr.
 */
export async function findBoundaryBlock(
  getBlock: GetBlock,
  boundarySec: bigint
): Promise<BlockLite> {
  const head = await getBlock();
  if (head.timestamp < boundarySec) {
    throw new Error("findBoundaryBlock: la cadena aún no llegó al cierre");
  }

  // Estimación: a ~1 s por bloque, el bloque del cierre está unos
  // (cabeza − cierre) bloques atrás. Se abre un margen hacia los dos lados y se
  // corrige si la estimación se quedó corta.
  const behind = head.timestamp - boundarySec;
  let lo = head.number - behind - 120n;
  if (lo < 0n) lo = 0n;
  let loBlock = await getBlock(lo);
  // Invariante buscado: bloque(lo).ts < cierre <= bloque(hi).ts
  let step = 600n;
  while (loBlock.timestamp >= boundarySec && lo > 0n) {
    lo = lo > step ? lo - step : 0n;
    step *= 2n;
    loBlock = await getBlock(lo);
  }
  if (loBlock.timestamp >= boundarySec) return loBlock; // el génesis ya pasa

  let hi = head.number;
  let hiBlock = head;
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    const b = await getBlock(mid);
    if (b.timestamp >= boundarySec) {
      hi = mid;
      hiBlock = b;
    } else {
      lo = mid;
    }
  }
  return hiBlock;
}
