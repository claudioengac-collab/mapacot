-- Central Lotofácil: tabela própria de sincronização. Não altera nenhuma tabela existente.
create table if not exists public.lotofacil (
  id            text primary key,
  dados         jsonb not null,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create or replace function public.lotofacil_carimbar()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := clock_timestamp();
  if tg_op = 'UPDATE' then new.criado_em := old.criado_em; end if;
  return new;
end $$;
create or replace trigger lotofacil_carimbo before insert or update on public.lotofacil
  for each row execute function public.lotofacil_carimbar();
alter table public.lotofacil enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='lotofacil' and policyname='lotofacil_acesso') then
    create policy lotofacil_acesso on public.lotofacil for all to anon, authenticated using (true) with check (true);
  end if;
end $$;
grant select, insert, update, delete on public.lotofacil to anon, authenticated;
notify pgrst, 'reload schema';
