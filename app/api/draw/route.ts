import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { liveTickets, type DrawRow } from "@/lib/draw-round";
import { isDrawRound } from "@/lib/draw-rules";
import { roundIdAt } from "@/lib/round-time";

export const dynamic = "force-dynamic";

const DECK_SIZES = [10, 15, 20];
const ROUND_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * GET /api/draw — el sorteo del pozo, a la vista de cualquiera. Sin sesión.
 *
 *   ?deck=10                  boletos de la ronda ABIERTA, por jugador
 *   ?deck=10&round=YYYY-MM-DD la prueba del sorteo de una ronda ya cerrada:
 *                             bloque, semilla, boleto ganador y quién tenía
 *                             cada rango de boletos
 *
 * Sin direcciones en la prueba (MiniPay prohíbe mostrarlas): cada rango lleva
 * el alias y el txHash de la partida, que basta para recomputarlo todo desde la
 * cadena. La lista viva sí trae `walletAddress`, igual que `/api/leaderboard`,
 * solo para que la pantalla marque "tú"; nunca se pinta.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const deck = Number(params.get("deck") ?? 10);
  if (!DECK_SIZES.includes(deck)) {
    return NextResponse.json({ error: "invalid_deck_size" }, { status: 400 });
  }
  const round = params.get("round");
  if (round !== null && !ROUND_RE.test(round)) {
    return NextResponse.json({ error: "invalid_round" }, { status: 400 });
  }

  try {
    const db = getSupabaseAdmin();

    if (round === null) {
      const open = roundIdAt(Date.now());
      const live = await liveTickets(db, deck, open);
      return NextResponse.json(
        {
          round: open,
          deck,
          drawActive: isDrawRound(open),
          total: live.total,
          holders: live.holders,
        },
        {
          // Misma ventana que el ranking: quien acaba de pagar tiene que verse.
          headers: {
            "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
          },
        }
      );
    }

    const { data, error } = await db
      .from("round_draws")
      .select("*")
      .eq("round_date", round)
      .eq("deck_size", deck)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: "not_drawn" }, { status: 404 });
    }
    const draw = data as DrawRow;

    const profileIds = [...new Set(draw.tickets.map((r) => r.profile))];
    const alias = new Map<string, string | null>();
    for (let i = 0; i < profileIds.length; i += 150) {
      const { data: profs, error: pErr } = await db
        .from("profiles")
        .select("id, alias")
        .in("id", profileIds.slice(i, i + 150));
      if (pErr) throw pErr;
      for (const p of profs ?? []) alias.set(p.id as string, (p.alias as string) ?? null);
    }

    return NextResponse.json(
      {
        round: draw.round_date,
        deck: draw.deck_size,
        seedSource: draw.seed_source,
        blockNumber: draw.block_number === null ? null : String(draw.block_number),
        blockHash: draw.block_hash,
        seed: draw.seed,
        totalTickets: draw.total_tickets,
        winningTicket: draw.winning_ticket,
        winnerAlias: draw.winner_profile_id
          ? (alias.get(draw.winner_profile_id) ?? null)
          : null,
        winnerTxHash: draw.winner_tx_hash,
        ranges: draw.tickets.map((r) => ({
          alias: alias.get(r.profile) ?? null,
          txHash: r.tx,
          tickets: r.tickets,
          from: r.from,
          to: r.to,
        })),
      },
      {
        // Un sorteo guardado no cambia nunca.
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
