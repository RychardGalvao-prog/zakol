-- Zakol, migracao 0001: base, perfis e guarda de update antigo (SDD secao 12).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Guarda de atualizacao antiga.
-- O cliente SEMPRE envia updated_at (a hora em que ele fez a mudanca), para que
-- este gatilho consiga comparar com o que ja esta gravado. Se vier mais antigo,
-- o update e descartado em silencio (retorna NULL, a linha fica como esta).
-- ---------------------------------------------------------------------------
create or replace function public.ignora_antigo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.updated_at is not null and new.updated_at < old.updated_at then
    return null;
  end if;
  return new;
end;
$$;

-- Carimbo de updated_at. No insert, preenche se vier vazio. No update, se o
-- cliente nao mudou updated_at, o banco carimba agora; se mudou (e passou na
-- guarda acima), mantem o valor do cliente.
create or replace function public.toca_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.updated_at is null then
      new.updated_at := pg_catalog.now();
    end if;
  elsif new.updated_at is not distinct from old.updated_at then
    new.updated_at := pg_catalog.now();
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- perfis (privado, uma linha por usuario; a chave e o proprio auth.uid())
-- ---------------------------------------------------------------------------
create table if not exists public.perfis (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  nome text not null check (char_length(nome) between 1 and 60),
  tema text not null default 'sistema' check (tema in ('sistema', 'claro', 'escuro')),
  salario_referencia_centavos bigint check (salario_referencia_centavos >= 0),
  horas_trabalho_mes integer check (horas_trabalho_mes > 0 and horas_trabalho_mes <= 744),
  modulos jsonb not null default '[]'::jsonb,
  cor text check (cor ~ '^#[0-9a-fA-F]{6}$'),
  regra_divisao jsonb
);

-- Gatilhos BEFORE do mesmo evento rodam em ordem alfabetica pelo nome. O prefixo
-- "a_" garante que a guarda rode antes do carimbo: se ela descartar a linha, o
-- carimbo nem executa.
drop trigger if exists a_perfis_ignora_antigo on public.perfis;
create trigger a_perfis_ignora_antigo
  before update on public.perfis
  for each row execute function public.ignora_antigo();

drop trigger if exists b_perfis_toca_updated_at on public.perfis;
create trigger b_perfis_toca_updated_at
  before insert or update on public.perfis
  for each row execute function public.toca_updated_at();

-- ---------------------------------------------------------------------------
-- RLS: so o dono enxerga e altera. Sem policy de delete (nada de delete fisico).
-- ---------------------------------------------------------------------------
alter table public.perfis enable row level security;

revoke all on public.perfis from anon;
revoke delete on public.perfis from authenticated;
grant select, insert, update on public.perfis to authenticated;

drop policy if exists perfis_select on public.perfis;
create policy perfis_select on public.perfis
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists perfis_insert on public.perfis;
create policy perfis_insert on public.perfis
  for insert to authenticated
  with check (id = (select auth.uid()));

drop policy if exists perfis_update on public.perfis;
create policy perfis_update on public.perfis
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
