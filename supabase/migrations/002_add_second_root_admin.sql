-- Mancha Negra — migração 002: segundo ADMIN raiz (Nicolas)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra, abra
-- SQL Editor > New query, cole este arquivo inteiro e clique em Run.
-- A migração 001 já foi aplicada no banco; esta atualiza as funções e
-- a policy para reconhecer os dois ADMINs raiz e promove o Nicolas
-- caso ele já tenha um perfil (ex.: entrou antes como pendente).
--
-- ADMINs raiz: Iury e Nicolas — nascem ADMIN/APROVADO e são protegidos
-- contra bloqueio, remoção e rebaixamento.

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

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check (
    id = auth.uid() and (
      (role = 'user' and status = 'pending')
      or (lower(email) in ('iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com') and role = 'admin' and status = 'approved')
    )
  );

-- Promove o Nicolas se ele já tiver perfil (ex.: pendente de antes).
update public.profiles
set role = 'admin', status = 'approved', updated_at = now()
where lower(email) = 'nicolasmonteiro.nam@gmail.com'
  and (role <> 'admin' or status <> 'approved');

-- Garante o Iury como ADMIN aprovado também.
update public.profiles
set role = 'admin', status = 'approved', updated_at = now()
where lower(email) = 'iurytanker2012@gmail.com'
  and (role <> 'admin' or status <> 'approved');
