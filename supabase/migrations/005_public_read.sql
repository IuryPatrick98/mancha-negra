-- Mancha Negra — Supabase schema (005_public_read.sql)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor > New query,
-- cole este arquivo inteiro e clique em Run. Sem aplicar esta migração,
-- o site público aparece vazio para quem não está logado (o RLS atual
-- só deixa usuário aprovado ler os dados).
--
-- O QUE MUDA
-- - Leitura pública (SELECT) de players, matches e match_stats para
--   qualquer pessoa, logada ou não (roles anon e authenticated).
-- - A escrita NÃO muda: criar/editar/apagar continua só para ADMIN
--   aprovado (policies *_write_admin existentes).
-- - profiles NÃO é liberado: e-mails, papéis e status continuam
--   restritos (só o próprio perfil ou o ADMIN, como antes).
-- - As policies antigas de leitura para aprovado continuam existindo;
--   policies permissivas no Postgres são somadas (OR), então a nova
--   policy pública passa a valer junto com elas.

-- ------------------------------------------------- leitura pública
-- players
drop policy if exists "players_select_public" on public.players;
create policy "players_select_public" on public.players
  for select to anon, authenticated
  using (true);

-- matches
drop policy if exists "matches_select_public" on public.matches;
create policy "matches_select_public" on public.matches
  for select to anon, authenticated
  using (true);

-- match_stats
drop policy if exists "match_stats_select_public" on public.match_stats;
create policy "match_stats_select_public" on public.match_stats
  for select to anon, authenticated
  using (true);
