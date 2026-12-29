-- Mancha Negra, Supabase schema (008_player_cards.sql)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor, New query,
-- cole este arquivo inteiro e clique em Run.
--
-- O QUE MUDA
-- - Nova tabela public.player_cards: as cartinhas estilo FIFA do elenco,
--   com nome exibido, posição da cartinha (GK, ZAG, MEI ou ATA) e os
--   6 atributos. O OVR não é guardado: o site calcula sempre a partir
--   dos atributos e da posição, com pesos por posição, então editar um
--   atributo recalcula o OVR e o nível automaticamente.
-- - Leitura pública (SELECT) para qualquer pessoa, logada ou não.
-- - Escrita (criar, editar, apagar) só para ADMIN aprovado, mesmo
--   padrão das outras tabelas. Depende de public.is_admin() da 001.
-- - Cadastra Kalil (Goleiro) e Eraldo (Atacante) no Elenco, se ainda
--   não existirem, sem número, foto ou histórico.
-- - Semeia as 54 cartinhas da planilha uma única vez: rodar de novo
--   não duplica nem sobrescreve edições feitas depois no site.

create extension if not exists pgcrypto;

-- ------------------------------------------------------------ player_cards
create table if not exists public.player_cards (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references public.players(id) on delete set null,
  display_name text not null,
  position text not null check (position in ('GK', 'ZAG', 'MEI', 'ATA')),
  attr1 smallint not null check (attr1 between 0 and 99),
  attr2 smallint not null check (attr2 between 0 and 99),
  attr3 smallint not null check (attr3 between 0 and 99),
  attr4 smallint not null check (attr4 between 0 and 99),
  attr5 smallint not null check (attr5 between 0 and 99),
  attr6 smallint not null check (attr6 between 0 and 99),
  photo text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Uma cartinha por jogador do Elenco (cartinhas sem jogador são livres).
create unique index if not exists player_cards_player_unique
  on public.player_cards (player_id) where player_id is not null;

-- --------------------------------------------------------------------- RLS
alter table public.player_cards enable row level security;

drop policy if exists "player_cards_select_public" on public.player_cards;
create policy "player_cards_select_public" on public.player_cards
  for select to anon, authenticated
  using (true);

drop policy if exists "player_cards_write_admin" on public.player_cards;
create policy "player_cards_write_admin" on public.player_cards
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------- Kalil e Eraldo entram no Elenco
insert into public.players (name, position, number, photo)
select 'Kalil', 'Goleiro', '', ''
where not exists (select 1 from public.players where name = 'Kalil');

insert into public.players (name, position, number, photo)
select 'Eraldo', 'Atacante', '', ''
where not exists (select 1 from public.players where name = 'Eraldo');

-- ------------------------------------------------- semente: 54 cartinhas
-- Colunas: nome no Elenco, nome exibido na carta, posição, 6 atributos.
insert into public.player_cards
  (player_id, display_name, position, attr1, attr2, attr3, attr4, attr5, attr6)
select p.id, v.display_name, v.position, v.attr1, v.attr2, v.attr3, v.attr4, v.attr5, v.attr6
from (values
  ('Guga', 'Guga', 'GK', 70, 70, 65, 72, 67, 68),
  ('Augusto', 'Augusto', 'GK', 77, 72, 60, 80, 78, 77),
  ('Hiarley', 'Hiarley', 'GK', 76, 73, 65, 80, 78, 78),
  ('Will', 'Will', 'GK', 70, 60, 60, 77, 70, 67),
  ('Kalil', 'Kalil', 'GK', 72, 71, 65, 75, 76, 75),
  ('Gustavo', 'Gustavo', 'ATA', 72, 70, 70, 70, 57, 70),
  ('Rennan', 'Rennan', 'ZAG', 60, 65, 60, 55, 70, 72),
  ('Leandro', 'Leandro', 'ZAG', 79, 77, 70, 82, 82, 82),
  ('Igor Base', 'Igor Base', 'MEI', 71, 71, 70, 65, 50, 69),
  ('Biel', 'Biel', 'ATA', 71, 69, 65, 74, 50, 70),
  ('João V.', 'João V.', 'ZAG', 72, 57, 66, 60, 79, 80),
  ('Lázaro', 'Lázaro', 'MEI', 78, 79, 78, 79, 66, 77),
  ('Fabinho', 'Fabinho', 'ATA', 68, 80, 75, 70, 60, 65),
  ('Luan', 'Luan', 'ATA', 77, 84, 72, 80, 58, 75),
  ('Douglas Vinicius', 'Douglas Vinicius', 'ZAG', 65, 60, 65, 60, 72, 70),
  ('Eraldo', 'Eraldo', 'ATA', 70, 70, 65, 65, 40, 70),
  ('Victor Carvalho', 'Victor Carvalho', 'MEI', 77, 80, 75, 80, 42, 77),
  ('Victinho', 'Victinho', 'ZAG', 70, 70, 70, 65, 76, 78),
  ('Joy', 'Joy', 'ZAG', 60, 55, 60, 58, 73, 70),
  ('Pedro', 'Pedro', 'ZAG', 60, 40, 55, 50, 73, 70),
  ('Peam', 'Peam', 'ATA', 63, 67, 67, 65, 30, 77),
  ('Jeová', 'Jeová', 'MEI', 75, 70, 67, 65, 60, 77),
  ('Max', 'Max', 'MEI', 68, 72, 70, 75, 55, 70),
  ('Walmir', 'Walmir', 'MEI', 69, 70, 65, 72, 40, 69),
  ('Keven', 'Keven', 'ZAG', 60, 62, 65, 60, 69, 70),
  ('Nicolas', 'Nicolas', 'GK', 79, 76, 68, 80, 72, 75),
  ('Iury Zhirkov', 'Iury Zhirkov', 'ATA', 87, 86, 80, 85, 43, 78),
  ('Maykon', 'Maykon', 'ATA', 80, 79, 81, 80, 55, 77),
  ('Armando', 'Armando', 'MEI', 73, 74, 83, 78, 68, 78),
  ('Caio Bruno', 'Caio Bruno', 'ZAG', 63, 60, 60, 60, 70, 70),
  ('Murilo', 'Murilo', 'MEI', 84, 88, 80, 86, 43, 78),
  ('Ninho', 'Ninho', 'ZAG', 82, 70, 80, 84, 80, 78),
  ('Jam', 'João Victor', 'MEI', 82, 80, 81, 83, 60, 80),
  ('Gleidson', 'Gleidson', 'ATA', 80, 85, 80, 82, 76, 84),
  ('Léo Felix', 'Léo Felix', 'ATA', 82, 80, 83, 85, 60, 79),
  ('Kaio Passos', 'Kaio Passos', 'MEI', 81, 77, 84, 82, 65, 70),
  ('Douglas Robert', 'Douglas Robert', 'ZAG', 72, 65, 74, 70, 81, 80),
  ('Gabriel', 'Gabriel', 'ATA', 68, 67, 66, 69, 55, 75),
  ('Clayton', 'Clayton', 'ZAG', 75, 80, 80, 80, 81, 80),
  ('Dudu', 'Dudu', 'ZAG', 77, 80, 76, 78, 83, 79),
  ('Leal', 'Leal', 'ZAG', 77, 72, 75, 75, 80, 81),
  ('Fernandinho', 'Fernandinho', 'MEI', 77, 74, 77, 77, 65, 77),
  ('Wilves', 'Wilves', 'MEI', 80, 79, 76, 80, 65, 76),
  ('David', 'David', 'MEI', 80, 79, 76, 80, 65, 76),
  ('Vieira', 'Vieira', 'MEI', 78, 82, 77, 79, 67, 78),
  ('Marlon', 'Marlon', 'MEI', 80, 82, 80, 80, 69, 75),
  ('Lucas', 'Lucas', 'ZAG', 60, 60, 67, 70, 75, 70),
  ('Vinicius', 'Vinicius', 'ATA', 70, 80, 67, 70, 42, 70),
  ('Haryel', 'Haryel', 'ATA', 75, 70, 65, 65, 42, 60),
  ('Ian', 'Ian', 'MEI', 69, 61, 70, 70, 42, 60),
  ('Igor', 'Igor', 'ATA', 64, 62, 61, 68, 43, 70),
  ('Denisson', 'Denisson', 'ATA', 70, 60, 61, 63, 40, 50),
  ('Kauã', 'Kauã', 'MEI', 70, 72, 71, 65, 60, 75),
  ('Netinho', 'Netinho', 'MEI', 73, 70, 70, 69, 65, 70)
) as v(elenco_name, display_name, position, attr1, attr2, attr3, attr4, attr5, attr6)
join public.players p on p.name = v.elenco_name
on conflict (player_id) where player_id is not null do nothing;

-- Fim. Após aplicar, a aba Cartinhas mostra as 54 cartas para todo
-- mundo e o ADMIN pode criar, editar e excluir cartinhas no site.
