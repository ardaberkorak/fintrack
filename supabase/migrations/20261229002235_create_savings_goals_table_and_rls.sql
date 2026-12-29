-- FinTrack savings goals table and strict per-user RLS

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null constraint savings_goals_title_check check (char_length(btrim(title)) >= 1),
  target_amount numeric not null constraint savings_goals_target_amount_check check (target_amount > 0),
  current_amount numeric not null default 0 constraint savings_goals_current_amount_check check (current_amount >= 0),
  deadline date,
  color text not null default '#10b981'::text,
  icon text not null default 'sparkles'::text,
  created_at timestamptz not null default now()
);

create index if not exists savings_goals_user_id_idx
  on public.savings_goals using btree (user_id);

alter table public.savings_goals enable row level security;
revoke all on table public.savings_goals from anon;

drop policy if exists "Users can view own savings goals" on public.savings_goals;
create policy "Users can view own savings goals"
  on public.savings_goals for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own savings goals" on public.savings_goals;
create policy "Users can insert own savings goals"
  on public.savings_goals for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own savings goals" on public.savings_goals;
create policy "Users can update own savings goals"
  on public.savings_goals for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own savings goals" on public.savings_goals;
create policy "Users can delete own savings goals"
  on public.savings_goals for delete
  to authenticated
  using ((select auth.uid()) = user_id);
