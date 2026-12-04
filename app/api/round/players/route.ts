import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { roundIdAt } from "@/lib/round-time";

export const dynamic = "force-dynamic";

const DECK_SIZES = [10, 15, 20];

interface CountRow {
  deck_size: number;
  players: number | string;
}

/**
 * GET /api/round/players — cuántos jugadores distintos tiene cada mazo en la
 * ronda abierta: `{ roundId, players: { "10": n, "15": n, "20": n } }`.
 *
 * El conteo lo hace la base (`round_player_counts`, migración
 * 20261203000000): aquí solo llegan tres números.
 *
 * Si la función todavía no existe en la base, o falla, responde
 * `players: null` con 200: el lobby simplemente no enseña el dato. Así este
 * código se puede desplegar antes de correr la migración sin romper nada.
 *
 * Caché de CDN de un minuto: el número es orientativo, y sin ella cada
 * visita al lobby sería una consulta.
 */
export async function GET() {
  const roundId = roundIdAt(Date.now());

  try {
    const db = getSupabaseAdmin();
    const { data, error } = await db.rpc("round_player_counts", {
      p_round: roundId,
    });
    if (error) throw error;

    const players: Record<string, number> = Object.fromEntries(
      DECK_SIZES.map((deck) => [String(deck), 0])
    );
    for (const row of (data ?? []) as CountRow[]) {
      const deck = Number(row.deck_size);
      if (DECK_SIZES.includes(deck)) players[String(deck)] = Number(row.players);
    }

    return NextResponse.json(
      { roundId, players },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { roundId, players: null },
      { headers: { "Cache-Control": "public, s-maxage=60" } }
    );
  }
}
