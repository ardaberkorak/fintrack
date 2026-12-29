-- FinTrack core schema: transactions, subscriptions, budgets
-- Includes constraints, indexes, and strict per-user Row Level Security (RLS)

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null constraint transactions_title_check check (char_length(btrim(title)) >= 1),
  amount numeric not null constraint transactions_amount_check check (amount > 0),
  type text not null constraint transactions_type_check check (type = any (array['income'::text, 'expense'::text])),
  category text not null,
  date date not null,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_id_date_idx
  on public.transactions using btree (user_id, date desc);

alter table public.transactions enable row level security;
revoke all on table public.transactions from anon;

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own transactions" on public.transactions;
create policy "Users can insert own transactions"
  on public.transactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own transactions" on public.transactions;
create policy "Users can update own transactions"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own transactions" on public.transactions;
create policy "Users can delete own transactions"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null constraint subscriptions_name_check check (char_length(btrim(name)) >= 1),
  amount numeric not null constraint subscriptions_amount_check check (amount > 0),
  cycle text not null constraint subscriptions_cycle_check check (cycle = any (array['monthly'::text, 'yearly'::text])),
  billing_day smallint not null constraint subscriptions_billing_day_check check (billing_day >= 1 and billing_day <= 31),
  category text not null default 'Dijital Servis'::text,
  color text not null default '#10b981'::text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx
  on public.subscriptions using btree (user_id);

alter table public.subscriptions enable row level security;
revoke all on table public.subscriptions from anon;

drop policy if exists "Users can view own subscriptions" on public.subscriptions;
create policy "Users can view own subscriptions"
  on public.subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own subscriptions" on public.subscriptions;
create policy "Users can insert own subscriptions"
  on public.subscriptions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own subscriptions" on public.subscriptions;
create policy "Users can update own subscriptions"
  on public.subscriptions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own subscriptions" on public.subscriptions;
create policy "Users can delete own subscriptions"
  on public.subscriptions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null constraint budgets_category_check check (
    category = any (array['Yemek'::text, 'Ulaşım'::text, 'Abonelik'::text, 'Eğitim'::text, 'Eğlence'::text, 'Diğer'::text])
  ),
  monthly_limit numeric not null constraint budgets_monthly_limit_check check (monthly_limit > 0),
  updated_at timestamptz not null default now(),
  constraint budgets_user_id_category_key unique (user_id, category)
);

alter table public.budgets enable row level security;
revoke all on table public.budgets from anon;

drop policy if exists "Users can view own budgets" on public.budgets;
create policy "Users can view own budgets"
  on public.budgets for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own budgets" on public.budgets;
create policy "Users can insert own budgets"
  on public.budgets for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own budgets" on public.budgets;
create policy "Users can update own budgets"
  on public.budgets for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own budgets" on public.budgets;
create policy "Users can delete own budgets"
  on public.budgets for delete
  to authenticated
  using ((select auth.uid()) = user_id);
