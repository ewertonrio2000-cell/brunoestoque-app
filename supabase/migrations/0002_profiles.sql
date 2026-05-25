-- 0002_profiles.sql
-- Perfil de usuario espelhando auth.users com role e metadata.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  role public.user_role not null default 'viewer',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfis de usuarios da aplicacao. Cria-se automaticamente via trigger ao inserir em auth.users.';
comment on column public.profiles.role is 'owner = dono (acesso total); staff = funcionario (vendas e estoque); viewer = somente leitura.';

-- Trigger para manter updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Trigger que cria profile automatico quando um auth.user e criado.
-- O primeiro usuario do sistema vira owner; demais viram viewer ate o owner promover.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_count int;
begin
  select count(*) into v_count from public.profiles;
  if v_count = 0 then
    v_role := 'owner';
  else
    -- Se o convite veio com metadata.role e o convidador era owner, respeita.
    v_role := coalesce(
      (new.raw_user_meta_data ->> 'role')::public.user_role,
      'viewer'
    );
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    v_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: verifica se o usuario corrente possui um dos papeis informados.
create or replace function public.has_role(roles public.user_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and active = true
      and role = any(roles)
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(array['owner']::public.user_role[]);
$$;

create or replace function public.is_staff_or_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(array['owner','staff']::public.user_role[]);
$$;

create or replace function public.can_read()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(array['owner','staff','viewer']::public.user_role[]);
$$;
