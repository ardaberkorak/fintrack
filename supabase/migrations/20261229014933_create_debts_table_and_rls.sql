-- FinTrack debts/receivables table and strict per-user RLS

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  person_name text not null constraint debts_person_name_check check (char_length(btrim(person_name)) >= 1),
  description text not null constraint debts_description_check check (char_length(btrim(description)) >= 1),
  amount numeric not null constraint debts_amount_check check (amount > 0),
  direction text not null constraint debts_direction_check check (direction = any (array['owed_to_me'::text, 'i_owe'::text])),
  due_date date,
  settled boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists debts_user_id_idx
  on public.debts using btree (user_id, settled);

alter table public.debts enable row level security;
revoke all on table public.debts from anon;

drop policy if exists "Users can view own debts" on public.debts;
create policy "Users can view own debts"
  on public.debts for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own debts" on public.debts;
create policy "Users can insert own debts"
  on public.debts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own debts" on public.debts;
create policy "Users can update own debts"
  on public.debts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own debts" on public.debts;
create policy "Users can delete own debts"
  on public.debts for delete
  to authenticated
  using ((select auth.uid()) = user_id);
