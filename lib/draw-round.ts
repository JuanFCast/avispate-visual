/**
 * Pegamento del sorteo con Supabase y con Celo. La aritmética está en
 * `draw.ts` (pura) y la regla en `draw-rules.ts`; aquí solo se juntan los
 * ingredientes, se decide UNA vez y se guarda.
 *
 * Lo usan el cierre diario (`/api/cron/roll-day`), que decide y paga, y
 * `/api/draw`, que muestra los boletos de hoy y la prueba de cada sorteo.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicClient, type Hex } from "viem";
import { celo } from "viem/chains";
import { CELO_TRANSPORT } from "./chain";
import {
  buildTicketBook,
  drawSeed,
  fallbackSeed,
  findBoundaryBlock,
  pickTicket,
  rangeOfTicket,
  type BlockLite,
  type DrawGame,
  type GetBlock,
} from "./draw";
import { ticketsForAverage } from "./draw-rules";
import { roundOpensAt, DAY_MS } from "./round-time";

/** Rango de boletos tal como se guarda en `round_draws.tickets`. */
export interface StoredRange {
  tx: string;
  profile: string;
  wallet: string;
  tickets: number;
  from: number;
  to: number;
}

/** Fila de `round_draws`. */
export interface DrawRow {
  round_date: string;
  deck_size: number;
  seed_source: "block" | "fallback" | "none";
  block_number: number | string | null;
  block_hash: string | null;
  seed: string | null;
  total_tickets: number;
  winning_ticket: number | null;
  winner_profile_id: string | null;
  winner_wallet: string | null;
  winner_tx_hash: string | null;
  tickets: StoredRange[];
  created_at?: string;
}

const PAGE = 1000;

interface PaidScoreRow {
  tx_hash: string | null;
  profile_id: string;
  average_ms: number;
  profiles: { wallet_address: string | null } | null;
}

/**
 * Partidas PAGADAS de una ronda y mazo, de cualquier tamaño. Pagina porque
 * PostgREST corta en 1000 filas y el mazo de 10 ya pasó de 270 un solo día.
 */
async function loadPaidGames(
  db: SupabaseClient,
  deck: number,
  round: string
): Promise<DrawGame[]> {
  const out: DrawGame[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from("scores")
      .select("tx_hash, profile_id, average_ms, profiles!inner(wallet_address)")
      .eq("deck_size", deck)
      .eq("round_date", round)
      .eq("is_paid", true)
      .order("tx_hash", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    const rows = (data ?? []) as unknown as PaidScoreRow[];
    for (const r of rows) {
      const wallet = r.profiles?.wallet_address;
      if (!r.tx_hash || !wallet) continue;
      out.push({
        txHash: r.tx_hash,
        profileId: r.profile_id,
        wallet,
        averageMs: r.average_ms,
      });
    }
    if (rows.length < PAGE) break;
  }
  return out;
}

/** Billeteras excluidas a mano (fraude confirmado). */
async function loadBans(db: SupabaseClient): Promise<Set<string>> {
  const { data, error } = await db.from("draw_bans").select("wallet_address");
  if (error) throw error;
  return new Set(
    (data ?? []).map((r) => String(r.wallet_address).toLowerCase())
  );
}

/** Lector de bloques de Celo para `findBoundaryBlock`. */
function celoGetBlock(): GetBlock {
  const client = createPublicClient({ chain: celo, transport: CELO_TRANSPORT });
  return async (blockNumber?: bigint): Promise<BlockLite> => {
    const b = blockNumber === undefined
      ? await client.getBlock()
      : await client.getBlock({ blockNumber });
    if (b.number === null || b.hash === null) {
      throw new Error("bloque pendiente sin número ni hash");
    }
    return { number: b.number, timestamp: b.timestamp, hash: b.hash };
  };
}

async function readDraw(
  db: SupabaseClient,
  deck: number,
  round: string
): Promise<DrawRow | null> {
  const { data, error } = await db
    .from("round_draws")
    .select("*")
    .eq("round_date", round)
    .eq("deck_size", deck)
    .maybeSingle();
  if (error) throw error;
  return (data as DrawRow | null) ?? null;
}

/**
 * Sorteo de una ronda y mazo: lo decide si aún no existe, y SIEMPRE devuelve
 * el que quedó guardado.
 *
 * Decide una sola vez. Si dos cierres corren a la vez, los dos calculan, el
 * primero en insertar gana (`ignoreDuplicates`) y los dos devuelven la fila
 * guardada — así nunca se paga a dos ganadores distintos de la misma ronda.
 *
 * Lanza si no puede leer o escribir la base: el cierre lo trata como consulta
 * fallida, no paga ese mazo y el siguiente disparador lo reintenta.
 */
export async function decideDraw(
  db: SupabaseClient,
  deck: number,
  round: string,
  getBlock: GetBlock = celoGetBlock()
): Promise<DrawRow> {
  const existing = await readDraw(db, deck, round);
  if (existing) return existing;

  const [games, bans] = await Promise.all([
    loadPaidGames(db, deck, round),
    loadBans(db),
  ]);
  const book = buildTicketBook(games.filter((g) => !bans.has(g.wallet.toLowerCase())));
  const tickets: StoredRange[] = book.ranges.map((r) => ({
    tx: r.txHash,
    profile: r.profileId,
    wallet: r.wallet,
    tickets: r.tickets,
    from: r.from,
    to: r.to,
  }));

  let row: DrawRow;
  if (book.total === 0) {
    row = {
      round_date: round,
      deck_size: deck,
      seed_source: "none",
      block_number: null,
      block_hash: null,
      seed: null,
      total_tickets: 0,
      winning_ticket: null,
      winner_profile_id: null,
      winner_wallet: null,
      winner_tx_hash: null,
      tickets,
    };
  } else {
    const closeSec = BigInt((roundOpensAt(round) + DAY_MS) / 1000);
    let source: "block" | "fallback" = "block";
    let block: BlockLite | null = null;
    let seed: Hex;
    try {
      block = await findBoundaryBlock(getBlock, closeSec);
      seed = drawSeed(block.hash, deck);
    } catch (e) {
      // Sin bloque no se deja la ronda varada: hay respaldo determinista y
      // queda escrito cuál se usó.
      console.error("[draw] bloque de cierre ilegible, semilla de respaldo", {
        round,
        deck,
        error: e instanceof Error ? e.message : String(e),
      });
      source = "fallback";
      seed = fallbackSeed(round, deck, book);
    }
    const ticket = pickTicket(seed, book.total);
    const winner = rangeOfTicket(book, ticket);
    row = {
      round_date: round,
      deck_size: deck,
      seed_source: source,
      block_number: block ? block.number.toString() : null,
      block_hash: block ? block.hash : null,
      seed,
      total_tickets: book.total,
      winning_ticket: ticket,
      winner_profile_id: winner.profileId,
      winner_wallet: winner.wallet,
      winner_tx_hash: winner.txHash,
      tickets,
    };
  }

  const { error } = await db
    .from("round_draws")
    .upsert(row, { onConflict: "round_date,deck_size", ignoreDuplicates: true });
  if (error) throw error;

  const stored = await readDraw(db, deck, round);
  if (!stored) throw new Error("round_draws: la fila no quedó guardada");
  return stored;
}

/* ------------------------- Boletos de la ronda abierta -------------------- */

export interface LiveHolder {
  alias: string;
  /** Solo para que la pantalla reconozca "tú". Nunca se muestra. */
  walletAddress: string | null;
  tickets: number;
  games: number;
}

export interface LiveTickets {
  total: number;
  holders: LiveHolder[];
}

interface LiveScoreRow {
  tx_hash: string | null;
  profile_id: string;
  average_ms: number;
  profiles: { alias: string | null; wallet_address: string | null } | null;
}

/**
 * Boletos de la ronda en curso, agrupados por jugador, de más a menos. Mismo
 * cálculo que el sorteo (mismas partidas, misma regla, mismas exclusiones),
 * así que lo que se ve en el lobby es lo que entra al sorteo.
 */
export async function liveTickets(
  db: SupabaseClient,
  deck: number,
  round: string
): Promise<LiveTickets> {
  const rows: LiveScoreRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from("scores")
      .select("tx_hash, profile_id, average_ms, profiles!inner(alias, wallet_address)")
      .eq("deck_size", deck)
      .eq("round_date", round)
      .eq("is_paid", true)
      .order("tx_hash", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    const page = (data ?? []) as unknown as LiveScoreRow[];
    rows.push(...page);
    if (page.length < PAGE) break;
  }
  // La lista viva es informativa: si las exclusiones no se pueden leer, se
  // muestra sin ellas antes que dejar el lobby sin boletos. El SORTEO no hace
  // esto — `decideDraw` falla cerrado y no paga.
  const bans = await loadBans(db).catch(() => new Set<string>());

  const byProfile = new Map<string, LiveHolder>();
  const seenTx = new Set<string>();
  let total = 0;
  for (const r of rows) {
    const wallet = r.profiles?.wallet_address ?? null;
    if (!r.tx_hash || !wallet || bans.has(wallet.toLowerCase())) continue;
    const tx = r.tx_hash.toLowerCase();
    if (seenTx.has(tx)) continue;
    seenTx.add(tx);
    const t = ticketsForAverage(r.average_ms);
    total += t;
    const h = byProfile.get(r.profile_id) ?? {
      alias: r.profiles?.alias ?? "—",
      walletAddress: wallet,
      tickets: 0,
      games: 0,
    };
    h.tickets += t;
    h.games += 1;
    byProfile.set(r.profile_id, h);
  }
  const holders = [...byProfile.values()].sort(
    (a, b) => b.tickets - a.tickets || a.alias.localeCompare(b.alias)
  );
  return { total, holders };
}
