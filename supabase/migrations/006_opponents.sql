-- Mancha Negra — Supabase schema (006_opponents.sql)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor > New query,
-- cole este arquivo inteiro e clique em Run. Sem aplicar esta migração,
-- o site continua funcionando, mas não consegue salvar escudos novos de
-- adversários (mostra o escudo genérico cinza no lugar).
--
-- O QUE MUDA
-- - Nova tabela public.opponents: um registro por adversário, com o nome
--   e o escudo (imagem em data URI, redimensionada no site para no
--   máximo 256px). O escudo vale para todas as partidas contra aquele
--   adversário, passadas e futuras.
-- - Leitura pública (SELECT) para qualquer pessoa, logada ou não
--   (roles anon e authenticated), igual à migração 005.
-- - Escrita (criar/editar/apagar) só para ADMIN aprovado, mesmo padrão
--   das outras tabelas (players, matches, match_stats).
-- - Depende da função public.is_admin() criada na migração 001.

create extension if not exists pgcrypto;

-- -------------------------------------------------------------- opponents
create table if not exists public.opponents (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  crest text not null default '', -- data:image PNG redimensionado (<=256px), '' = escudo genérico
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------------------- RLS
alter table public.opponents enable row level security;

-- Leitura pública: visitante sem login também vê os escudos.
drop policy if exists "opponents_select_public" on public.opponents;
create policy "opponents_select_public" on public.opponents
  for select to anon, authenticated
  using (true);

-- Escrita só para ADMIN aprovado.
drop policy if exists "opponents_write_admin" on public.opponents;
create policy "opponents_write_admin" on public.opponents
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Fim. Após aplicar, o ADMIN pode adicionar o escudo do adversário no
-- formulário de partida; ele passa a aparecer em todas as partidas
-- contra aquele adversário.
