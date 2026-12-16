-- Mancha Negra, Supabase schema (007_next_match.sql)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor, New query,
-- cole este arquivo inteiro e clique em Run. Sem aplicar esta migração,
-- o site continua funcionando, mas mostra "Próximo jogo a definir" e não
-- consegue salvar o próximo jogo cadastrado pelo ADMIN.
--
-- O QUE MUDA
-- - Nova tabela public.next_match: o próximo jogo da equipe, com
--   adversário, data, hora, local, tipo (amistoso ou torneio) e
--   observação opcional. O site mantém um único registro vigente:
--   cadastrar de novo atualiza o mesmo registro.
-- - Leitura pública (SELECT) para qualquer pessoa, logada ou não
--   (roles anon e authenticated), igual às migrações 005 e 006.
-- - Escrita (criar/editar/apagar) só para ADMIN aprovado, mesmo padrão
--   das outras tabelas (players, matches, match_stats, opponents).
-- - Depende da função public.is_admin() criada na migração 001.

create extension if not exists pgcrypto;

-- ------------------------------------------------------------- next_match
create table if not exists public.next_match (
  id uuid primary key default gen_random_uuid(),
  opponent text not null,
  match_date date not null,
  match_time time,
  location text not null default '',
  type text not null default 'amistoso' check (type in ('amistoso', 'torneio')),
  notes text not null default '',
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------------- RLS
alter table public.next_match enable row level security;

-- Leitura pública: visitante sem login também vê o próximo jogo.
drop policy if exists "next_match_select_public" on public.next_match;
create policy "next_match_select_public" on public.next_match
  for select to anon, authenticated
  using (true);

-- Escrita só para ADMIN aprovado.
drop policy if exists "next_match_write_admin" on public.next_match;
create policy "next_match_write_admin" on public.next_match
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Fim. Após aplicar, o ADMIN pode cadastrar o próximo jogo na página
-- inicial e ele passa a aparecer em destaque para todo mundo.
