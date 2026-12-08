-- Mancha Negra — Supabase schema (004_add_profile_fields.sql)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor > New query,
-- cole este arquivo inteiro e clique em Run. Sem aplicar esta migração,
-- os campos Nome/Telefone da aba "Meu Perfil" não salvam (as colunas
-- não existem) e o site avisa isso na tela.
--
-- O QUE MUDA
-- - profiles ganha as colunas name e phone (aba "Meu Perfil").
-- - Nome de quem já entrou com Google é preenchido a partir do nome
--   da conta Google (user_metadata full_name/name).
-- - Cadastro por e-mail e senha passa a preencher o nome no perfil.
-- - Qualquer usuário logado pode atualizar o PRÓPRIO nome/telefone;
--   papel (role) e status continuam só para o ADMIN (trigger impede
--   que alguém troque o próprio papel/status).
--
-- PRÉ-REQUISITO NO PAINEL: Authentication > Providers > Email precisa
-- estar ENABLED (o login com e-mail e senha usa o provedor Email do
-- Supabase Auth). Verificado em 2026-12-08: external.email = true nas
-- configurações públicas de Auth. A confirmação de e-mail continua
-- ligada (mailer_autoconfirm = false): quem cria conta por e-mail
-- precisa clicar no link de confirmação enviado para o e-mail antes
-- de conseguir entrar.

-- ------------------------------------------------------- novas colunas
alter table public.profiles
  add column if not exists name text not null default '',
  add column if not exists phone text not null default '';

-- Preenche o nome de quem já tem perfil (conta Google) a partir do
-- nome guardado na conta do Supabase Auth.
update public.profiles p
set name = coalesce(
  nullif(u.raw_user_meta_data ->> 'full_name', ''),
  nullif(u.raw_user_meta_data ->> 'name', ''),
  p.name
)
from auth.users u
where u.id = p.id
  and (p.name is null or p.name = '');

-- ------------------------------------------- handle_new_user com nome
-- Reescreve a função do 001_init.sql para gravar o nome no perfil:
-- - Google: nome da conta Google (full_name/name).
-- - E-mail e senha: nome enviado no cadastro (options.data full_name).
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, email, role, status, name)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    case when lower(coalesce(new.email, '')) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') then 'admin' else 'user' end,
    case when lower(coalesce(new.email, '')) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') then 'approved' else 'pending' end,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      ''
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- --------------------------------- só o ADMIN mexe em papel e status
-- Um usuário comum pode atualizar o próprio nome/telefone, mas nunca
-- o próprio papel ou status (isso seria virar ADMIN sozinho).
create or replace function public.protect_profile_role_status()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role or new.status is distinct from old.status then
      raise exception 'Somente o ADMIN pode alterar papel ou status.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role_status on public.profiles;
create trigger protect_profile_role_status
  before update on public.profiles
  for each row execute function public.protect_profile_role_status();

-- --------------------------------------------------------------------- RLS
-- Cada usuário logado pode atualizar o PRÓPRIO perfil (nome/telefone).
-- O trigger acima bloqueia qualquer tentativa de mudar role/status.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());
