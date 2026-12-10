-- ============================================================================
-- Avíspate · Sorteo diario del pozo
-- ----------------------------------------------------------------------------
-- Ejecutar en Supabase → SQL Editor → Run. Idempotente.
--
-- Desde la ronda DRAW_START_ROUND (`lib/draw-rules.ts`) el pozo de cada mazo ya
-- no es del #1: se sortea entre los boletos de las partidas PAGADAS. La regla y
-- el porqué están en `lib/draw-rules.ts` y `lib/draw.ts`.
--
-- 1. ROUND_DRAWS. El sorteo de cada (ronda, mazo), escrito ANTES de pagar. Es
--    la decisión: si el cierre corre dos veces (disparador + respaldo), la
--    segunda lee esta fila y paga al MISMO ganador en vez de volver a sortear.
--    Guarda todo lo necesario para que cualquiera lo recompute: bloque, hash,
--    semilla, total de boletos, boleto ganador y la lista de rangos.
--
-- 2. DRAW_BANS. Billeteras excluidas del sorteo A MANO, por fraude confirmado.
--    Nada automático escribe aquí: con el tope de boletos por partida, una
--    billetera sospechosa que paga tiene las mismas chances que un buen humano,
--    y sacarla por una heurística solo castiga a humanos rápidos (lo aprendió
--    nerdos.fun). Excluir aquí NO devuelve lo que esa billetera pagó.
-- ============================================================================

create table if not exists public.round_draws (
  round_date        date     not null,
  deck_size         smallint not null check (deck_size in (10, 15, 20)),
  -- 'block'    semilla = keccak256(hash del primer bloque >= cierre ‖ mazo)
  -- 'fallback' la red no dejó leer el bloque: semilla de la lista de boletos
  -- 'none'     sin boletos: no hay sorteo y el pozo se acumula
  seed_source       text     not null check (seed_source in ('block', 'fallback', 'none')),
  block_number      bigint,
  block_hash        text,
  seed              text,
  total_tickets     integer  not null check (total_tickets >= 0),
  winning_ticket    integer,
  winner_profile_id uuid     references public.profiles(id) on delete set null,
  winner_wallet     text,
  -- La partida pagada dueña del boleto ganador.
  winner_tx_hash    text,
  -- [{ "tx": "0x…", "profile": "uuid", "wallet": "0x…", "tickets": 2, "from": 0, "to": 2 }, …]
  tickets           jsonb    not null default '[]'::jsonb,
  created_at        timestamptz not null default now(),
  primary key (round_date, deck_size),
  constraint round_draws_winner_iff_tickets
    check ((total_tickets = 0) = (winning_ticket is null))
);

-- Solo el service role. La auditoría pública sale por `/api/draw`, que no
-- devuelve direcciones (MiniPay prohíbe mostrarlas).
alter table public.round_draws enable row level security;
grant all on public.round_draws to service_role;

create table if not exists public.draw_bans (
  wallet_address text primary key
    check (wallet_address = lower(wallet_address)),
  reason         text not null,
  created_at     timestamptz not null default now()
);

alter table public.draw_bans enable row level security;
grant all on public.draw_bans to service_role;
