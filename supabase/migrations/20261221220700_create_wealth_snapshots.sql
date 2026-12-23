create table public.wealth_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  net_worth numeric,
  total_assets numeric,
  total_liabilities numeric,
  notes text,
  snapshot_date date default current_date,
  created_at timestamptz default now()
);

alter table public.wealth_snapshots enable row level security;

grant select, insert, update, delete on public.wealth_snapshots to authenticated;

create policy "Users can view their own snapshots"
  on public.wealth_snapshots
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own snapshots"
  on public.wealth_snapshots
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own snapshots"
  on public.wealth_snapshots
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own snapshots"
  on public.wealth_snapshots
  for delete
  using (auth.uid() = user_id);
