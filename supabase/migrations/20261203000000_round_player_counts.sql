-- ============================================================================
-- Avíspate · Cuántas personas juegan cada mazo en la ronda de hoy
-- ----------------------------------------------------------------------------
-- Ejecutar en Supabase → SQL Editor → Run. Idempotente.
--
-- El lobby enseña, debajo de cada mazo, cuántos jugadores distintos tiene la
-- ronda abierta. Con MiniPay el mazo de 10 se llevó el 85 % de las partidas
-- mientras el de 20 tenía seis veces menos competencia, y nadie lo sabía.
--
-- Se cuenta en la base y no en el servidor de la app a propósito: traer los
-- `profile_id` de todos los puntajes del día para contarlos allí costaba
-- cientos de MB al día de transferencia de Supabase (es lo que más aprieta en
-- el plan gratis). Así la respuesta son tres números.
--
-- Cuenta jugadores, no partidas: quien juega cinco veces el mismo mazo es una
-- persona más compitiendo, no cinco. Las partidas gratis cuentan igual que las
-- pagadas, porque también compiten por el pozo.
-- ============================================================================

create or replace function public.round_player_counts(p_round date)
returns table (deck_size smallint, players bigint)
language sql
stable
set search_path = public
as $$
  select s.deck_size, count(distinct s.profile_id)
  from public.scores s
  where s.round_date = p_round
  group by s.deck_size;
$$;

-- Solo el servidor (service_role) la llama; el navegador lee el resultado ya
-- cacheado desde /api/round/players.
revoke execute on function public.round_player_counts(date) from public, anon, authenticated;
grant execute on function public.round_player_counts(date) to service_role;

-- La ronda primero: el índice del ranking empieza por el mazo y no sirve para
-- "todos los mazos de un día".
create index if not exists scores_round_players_idx
  on public.scores (round_date, deck_size, profile_id);
