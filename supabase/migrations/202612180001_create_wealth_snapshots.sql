-- One private JSON snapshot per authenticated user.
create table if not exists public.wealth_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint wealth_snapshots_snapshot_is_object check (jsonb_typeof(snapshot) = 'object')
);

alter table public.wealth_snapshots enable row level security;

-- No public/anonymous access. A signed-in user can only read and write their own row.
drop policy if exists "Users can read their own wealth snapshot" on public.wealth_snapshots;
create policy "Users can read their own wealth snapshot"
  on public.wealth_snapshots for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own wealth snapshot" on public.wealth_snapshots;
create policy "Users can create their own wealth snapshot"
  on public.wealth_snapshots for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own wealth snapshot" on public.wealth_snapshots;
create policy "Users can update their own wealth snapshot"
  on public.wealth_snapshots for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.wealth_snapshots from anon;
grant select, insert, update on public.wealth_snapshots to authenticated;
