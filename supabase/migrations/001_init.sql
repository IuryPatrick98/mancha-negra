-- Mancha Negra — Supabase schema (001_init.sql)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor > New query,
-- cole este arquivo inteiro e clique em Run. Não é preciso nenhuma chave
-- além do acesso ao dashboard. Não crie as tabelas à mão: este SQL já cria
-- tabelas, funções, triggers e as políticas RLS.
--
-- REGRAS IMPLEMENTADAS
-- - Login é só via Google (Supabase Auth, provedor Google já ENABLED).
--   Não há senha nem e-mail digitado no site.
-- - Todo usuário Google novo ganha um perfil PENDENTE e não lê nem edita
--   nada até o ADMIN aprovar.
-- - ADMINs raiz (Iury e Nicolas): nascem ADMIN/APROVADO e são
--   protegidos contra bloqueio, remoção e rebaixamento (trigger).
-- - USER aprovado só visualiza. Só ADMIN cria/edita/exclui jogadores,
--   partidas e estatísticas. Tudo é imposto no banco (RLS), não só no UI.
-- - Base começa vazia: nenhum jogador, partida ou perfil é semeado aqui.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'user' check (role in ('admin','user')),
  status text not null default 'pending' check (status in ('pending','approved','blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists profiles_status_idx on public.profiles (status);

-- ---------------------------------------------------------------- players
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text not null default 'Outro',
  number text not null default '',
  photo text not null default '', -- data:image JPEG redimensionado (<=256px), '' = silhueta
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- matches
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  type text not null check (type in ('amistoso','torneio')),
  opponent text not null,
  tournament text not null default '',
  gf integer not null default 0 check (gf >= 0),
  ga integer not null default 0 check (ga >= 0),
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- match_stats
create table if not exists public.match_stats (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  goals integer not null default 0 check (goals >= 0),
  assists integer not null default 0 check (assists >= 0),
  unique (match_id, player_id)
);

create index if not exists match_stats_match_idx on public.match_stats (match_id);
create index if not exists match_stats_player_idx on public.match_stats (player_id);

-- ------------------------------------------------------- helper functions
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'approved'
  );
$$;

create or replace function public.is_approved()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;

-- Novo usuário Google: cria o perfil. ADMIN raiz nasce admin/aprovado;
-- qualquer outro e-mail nasce user/pendente.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, email, role, status)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    case when lower(coalesce(new.email, '')) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') then 'admin' else 'user' end,
    case when lower(coalesce(new.email, '')) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') then 'approved' else 'pending' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Proteção do ADMIN raiz: nunca pode ser bloqueado, rebaixado ou removido.
create or replace function public.protect_root_admin()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if lower(old.email) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') then
    if tg_op = 'DELETE' then
      raise exception 'O ADMIN raiz não pode ser removido.';
    end if;
    if new.role <> 'admin' or new.status <> 'approved' then
      raise exception 'O ADMIN raiz não pode ser bloqueado nem rebaixado.';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists protect_root_admin on public.profiles;
create trigger protect_root_admin
  before update or delete on public.profiles
  for each row execute function public.protect_root_admin();

-- Mantém updated_at atualizado.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- --------------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.match_stats enable row level security;

-- profiles: cada um vê o próprio perfil; ADMIN vê todos.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- profiles: o site cria o perfil do próprio login (user/pendente),
-- ou admin/aprovado quando o e-mail é o do ADMIN raiz. O trigger
-- handle_new_user já faz isso no cadastro; esta policy cobre o caso
-- de o perfil ainda não existir na primeira leitura.
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check (
    id = auth.uid() and (
      (role = 'user' and status = 'pending')
      or (lower(email) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') and role = 'admin' and status = 'approved')
    )
  );

-- profiles: só ADMIN altera/remova outros perfis (o trigger protege a raiz).
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- players / matches / match_stats: leitura só para usuário aprovado.
drop policy if exists "players_select_approved" on public.players;
create policy "players_select_approved" on public.players
  for select to authenticated using (public.is_approved());

drop policy if exists "matches_select_approved" on public.matches;
create policy "matches_select_approved" on public.matches
  for select to authenticated using (public.is_approved());

drop policy if exists "match_stats_select_approved" on public.match_stats;
create policy "match_stats_select_approved" on public.match_stats
  for select to authenticated using (public.is_approved());

-- players / matches / match_stats: escrita só para ADMIN aprovado.
drop policy if exists "players_write_admin" on public.players;
create policy "players_write_admin" on public.players
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "matches_write_admin" on public.matches;
create policy "matches_write_admin" on public.matches
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "match_stats_write_admin" on public.match_stats;
create policy "match_stats_write_admin" on public.match_stats
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Fim. Após aplicar, teste: entre com Google como
-- um dos ADMINs raiz (ADMIN aprovado) e com outra conta Google
-- (deve ficar PENDENTE, sem ver dados, até ser aprovada na aba Acesso).
