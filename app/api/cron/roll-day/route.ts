import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { readPot, settleDecks } from "@/lib/settle";
import { seedAfterSettle } from "@/lib/seed-floor";
import { seedDeps } from "@/lib/seed-deps";
import { isDrawRound } from "@/lib/draw-rules";
import { decideDraw } from "@/lib/draw-round";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DECKS = [10, 15, 20];
const DAY_MS = 86_400_000;

/**
 * Hasta qué punto del presupuesto de 60 s se puede seguir sembrando. El cierre
 * ya gastó lo suyo esperando el corte y pagando; a partir de aquí no se empieza
 * un mazo nuevo y lo que quede se lo lleva el cron. Cortar limpio es gratis;
 * que Vercel mate la función a mitad deja un cerrojo tomado hasta que vence.
 */
const SEED_BUDGET_MS = 48_000;

/**
 * Colchón tras el cierre (00:00 UTC = 7:00 p. m. Colombia) antes de leer el
 * ranking. Una partida que termina a las 6:59:59 p. m. todavía tiene que
 * verificarse on-chain antes de guardarse; sin esta pausa el robot podría leer
 * el ranking un instante antes de que esa última jugada aterrice y dejar por
 * fuera al ganador. Bajarlo paga más rápido; subirlo es más justo.
 */
const GRACE_MS = Math.max(0, Number(process.env.SETTLE_GRACE_SECONDS ?? 8)) * 1000;
/** Nunca esperar más que esto (protege el presupuesto de 60 s de la función). */
const MAX_WAIT_MS = 20_000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Se para justo del lado correcto del cierre. Los disparadores apuntan a las
 * 00:00 UTC en punto, así que al entrar aquí faltan segundos para el cierre o
 * acaba de pasar: en ambos casos se espera hasta cierre + GRACE_MS.
 */
async function waitForRoundClose(): Promise<number> {
  const intoDay = Date.now() % DAY_MS; // el epoch está alineado a medianoche UTC
  // Justo ANTES de medianoche (disparo adelantado o reloj corrido).
  if (intoDay > DAY_MS - 60_000) {
    const wait = Math.min(DAY_MS - intoDay + GRACE_MS, MAX_WAIT_MS);
    await sleep(wait);
    return wait;
  }
  // Justo DESPUÉS de medianoche: completar el colchón.
  if (intoDay < GRACE_MS) {
    const wait = Math.min(GRACE_MS - intoDay, MAX_WAIT_MS);
    await sleep(wait);
    return wait;
  }
  return 0;
}

/** Fecha de la ronda a liquidar por defecto: la que acaba de cerrar (UTC). */
function defaultRound(): string {
  return new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
}

interface WinnerRow {
  profile_id: string;
  profiles: { wallet_address: string | null } | null;
}

interface DeckPlan {
  deck: number;
  pot: bigint;
  winner: string | null;
  winnerProfileId: string | null;
  queryFailed: boolean;
}

/**
 * Ganador de un mazo según la regla con la que se jugó esa ronda:
 *
 *   - desde DRAW_START_ROUND, el SORTEO entre los boletos de las partidas
 *     pagadas (`lib/draw-round.ts`). Se decide una vez y queda escrito antes de
 *     pagar, así que un segundo disparador paga al mismo ganador.
 *   - antes, el #1 del ranking (menor promedio), que es la regla con la que se
 *     jugaron esas rondas.
 *
 * Un fallo de lectura o escritura devuelve `failed`: ese mazo no se paga ni se
 * registra, y el siguiente disparador lo reintenta.
 */
async function winnerOfRound(
  db: SupabaseClient,
  deck: number,
  round: string
): Promise<{ wallet: string | null; profileId: string | null; failed: boolean }> {
  if (!isDrawRound(round)) {
    const top = await topOfRound(db, deck, round);
    return {
      wallet: top.row?.profiles?.wallet_address ?? null,
      profileId: top.row?.profile_id ?? null,
      failed: top.failed,
    };
  }
  try {
    const draw = await decideDraw(db, deck, round);
    console.log(
      `[roll-day/draw] ${round} mazo ${deck}: ${draw.total_tickets} boletos, ` +
        `fuente ${draw.seed_source}, boleto ${draw.winning_ticket ?? "—"}`
    );
    return {
      wallet: draw.winner_wallet,
      profileId: draw.winner_profile_id,
      failed: false,
    };
  } catch (e) {
    console.error(`[roll-day/draw] ${round} mazo ${deck}: sorteo fallido`, e);
    return { wallet: null, profileId: null, failed: true };
  }
}

/** #1 de la ronda para un mazo: menor promedio; a igualdad, menos errores. */
async function topOfRound(
  db: SupabaseClient,
  deck: number,
  round: string
): Promise<{ row?: WinnerRow; failed: boolean }> {
  const { data, error } = await db
    .from("scores")
    .select("profile_id, profiles!inner(wallet_address)")
    .eq("deck_size", deck)
    .eq("round_date", round)
    .order("average_ms", { ascending: true })
    .order("errors", { ascending: true })
    .limit(1);
  if (error) return { failed: true };
  return { row: (data ?? [])[0] as unknown as WinnerRow | undefined, failed: false };
}

/**
 * GET /api/cron/roll-day — liquida la ronda: por cada mazo, paga el pozo al
 * ganador (sorteo desde DRAW_START_ROUND, el #1 antes) y lo reinicia. Protegido por CRON_SECRET (los disparadores lo mandan como
 * Bearer). Idempotente por (round_date, deck) vía round_settlements.
 *
 * Está escrito para pagar en segundos, no en minutos: los tres mazos se
 * consultan y se liquidan EN PARALELO, y la fila de round_settlements se
 * escribe apenas confirma el pago, para cerrar cuanto antes la ventana en la
 * que un segundo disparador podría pagar dos veces.
 *
 * Tras pagar, ENCADENA la siembra (paso 5) para que el pozo vuelva a su suelo
 * en segundos y la ronda nueva no abra en 0,00 justo a las 7 p. m. Es el mismo
 * trabajo idempotente que corre solo cada hora, con el mismo cerrojo; llamarlo
 * aquí solo adelanta la primera pasada. Si falla, el cierre sigue siendo un
 * éxito y lo recogen el respaldo de las 00:07 y el horario de las :35.
 */
export async function GET(req: Request) {
  // Fail-closed: sin CRON_SECRET configurado, o con Bearer incorrecto, se bloquea
  // SIEMPRE. Así nadie puede disparar liquidaciones desde afuera.
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Sondeo de salud: confirma que la URL responde y que el secreto coincide,
  // sin liquidar, sin pagar y sin escribir una sola fila. Existe porque la
  // alternativa —probar con ?date= de una fecha cualquiera— NO es inocua: una
  // ronda sin partidas no tiene ganador, pero el endpoint igual registra la
  // transición, así que cada prueba dejaba tres filas basura en
  // round_settlements. El robot de Supabase usa esto para verificarse.
  const params = new URL(req.url).searchParams;
  if (params.get("probe") === "1") {
    return NextResponse.json({ ok: true, probe: true, now: new Date().toISOString() });
  }

  const started = Date.now();
  const explicitDate = params.get("date");
  // Con ?date= explícito (rescate manual) no hay nada que esperar.
  const waitedMs = explicitDate ? 0 : await waitForRoundClose();
  const round = explicitDate ?? defaultRound();

  const db = getSupabaseAdmin();

  // 1. Descartar lo ya liquidado (idempotencia entre disparadores).
  const { data: done, error: doneError } = await db
    .from("round_settlements")
    .select("deck_size")
    .eq("round_date", round);
  if (doneError) {
    return NextResponse.json({ error: "settlements_query_failed" }, { status: 500 });
  }
  const settled = new Set((done ?? []).map((r) => r.deck_size as number));
  const decks = DECKS.filter((d) => !settled.has(d));
  if (decks.length === 0) {
    // Ya pagó otro disparador. Pero SÍ se siembra igual, y esto no es un detalle:
    // por esta salida temprana es por donde se perdió la siembra del 2026-08-16.
    // El disparador de las 00:00 pagó, su resiembra no salió, y el respaldo de
    // las 00:05 llegó hasta aquí, dijo "already_settled" y se fue sin mirar los
    // pozos — que estaban en cero. Un reintento que no comprueba lo único que
    // podía haber quedado a medias no es un reintento.
    const late = await seedAfterSettle(seedDeps(), DECKS, {
      deadlineMs: started + SEED_BUDGET_MS,
    });
    for (const line of late.lines) console.log(`[roll-day/seed] ${line}`);
    if (late.alarm) {
      console.error(`[roll-day/seed] ALARMA · ${late.lines.join(" | ")}`);
    }
    return NextResponse.json({
      round,
      waitedMs,
      results: [],
      note: "already_settled",
      seed: { alarm: late.alarm, decks: late.decks },
    });
  }

  // 2. Pozo y ganador de cada mazo, todo a la vez.
  const plans: DeckPlan[] = await Promise.all(
    decks.map(async (deck): Promise<DeckPlan> => {
      const [pot, top] = await Promise.all([readPot(deck), winnerOfRound(db, deck, round)]);
      return {
        deck,
        pot,
        winner: top.wallet,
        winnerProfileId: top.profileId,
        queryFailed: top.failed,
      };
    })
  );

  // 3. Pagar los que tienen pozo y un ganador con wallet, en una sola tanda.
  //    (pot > 0 sin ganador con wallet: el pozo rueda al día siguiente.)
  const payable = plans.filter((p) => !p.queryFailed && p.pot > 0n && p.winner);
  const settles = await settleDecks(
    payable.map((p) => ({ deck: p.deck, winner: p.winner as string }))
  );
  const txByDeck = new Map(
    settles.filter((s) => s.ok).map((s) => [s.deck, s.txHash as string])
  );
  const errByDeck = new Map(
    settles.filter((s) => !s.ok).map((s) => [s.deck, s.error ?? "settle_failed"])
  );

  // 4. Registrar la transición. Se saltan los mazos cuya consulta falló o cuyo
  //    pago falló: sin fila, el próximo disparador los reintenta.
  const recorded = plans.filter(
    (p) => !p.queryFailed && !errByDeck.has(p.deck)
  );
  if (recorded.length > 0) {
    await db.from("round_settlements").insert(
      recorded.map((p) => ({
        round_date: round,
        deck_size: p.deck,
        winner_profile_id: txByDeck.has(p.deck) ? p.winnerProfileId : null,
        winner_wallet: txByDeck.has(p.deck) ? p.winner : null,
        tx_hash: txByDeck.get(p.deck) ?? null,
        amount_units: txByDeck.has(p.deck) ? p.pot.toString() : null,
      }))
    );
  }

  // 5. Rellenar los pozos YA, sin que el cierre dependa de ello.
  //
  //    Esto NO es la vieja `seedPots([...txByDeck.keys()])` —"resiembro los
  //    mazos que acabo de pagar"—, que es la línea que dejó los tres pozos en
  //    0,00 la madrugada del 2026-08-16: al no salir, el respaldo de las 00:05
  //    devolvía `already_settled` sin llegar hasta aquí, y desde el día
  //    siguiente un pozo en cero ya ni entraba a liquidarse (el filtro
  //    `pot > 0n` de arriba). Cero era un estado del que no se salía.
  //
  //    Lo que se llama aquí es el MISMO trabajo idempotente que corre solo cada
  //    hora, con su mismo cerrojo: completa hasta el suelo, nunca suma. Llamarlo
  //    desde aquí solo adelanta la primera pasada para que el premio reaparezca
  //    en segundos en vez de a las 00:07 — a las 7 p. m. de Colombia, que es
  //    cuando más gente está mirando. Si se pisara con el cron, uno de los dos
  //    se va de vacío por el cerrojo.
  //
  //    Va DESPUÉS de escribir round_settlements a propósito: la guarda
  //    `cierre-pendiente` lee esa tabla, así que sembrar antes se saltaría solo.
  //
  //    Y `seedAfterSettle` no lanza nunca. El cierre ya pagó premios cuando esto
  //    corre; su resultado no puede cambiar porque la siembra falle. Si falla,
  //    quedan el respaldo de las 00:07 y el horario de las :35.
  const seed = await seedAfterSettle(seedDeps(), DECKS, {
    deadlineMs: started + SEED_BUDGET_MS,
  });
  for (const line of seed.lines) console.log(`[roll-day/seed] ${line}`);
  if (seed.alarm) {
    console.error(`[roll-day/seed] ALARMA · ${seed.lines.join(" | ")}`);
  }

  const results = plans.map((p) => ({
    deck: p.deck,
    winner: txByDeck.has(p.deck) ? p.winner : null,
    settleTx: txByDeck.get(p.deck) ?? null,
    error: p.queryFailed ? "query_failed" : errByDeck.get(p.deck),
  }));

  return NextResponse.json({
    round,
    waitedMs,
    elapsedMs: Date.now() - started,
    results,
    // Informativo. El estado de la respuesta NO lo mira: si la siembra falló,
    // el cierre siguió siendo un éxito y el premio ya está pagado.
    seed: { alarm: seed.alarm, decks: seed.decks },
  });
}
