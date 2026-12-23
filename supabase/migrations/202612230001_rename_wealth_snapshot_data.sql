-- Align databases created from the original migration with the app's snapshot column.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'wealth_snapshots'
      and column_name = 'data'
  ) and not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'wealth_snapshots'
      and column_name = 'snapshot'
  ) then
    alter table public.wealth_snapshots rename column data to snapshot;
  elsif not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'wealth_snapshots'
      and column_name = 'snapshot'
  ) then
    alter table public.wealth_snapshots
      add column snapshot jsonb not null default '{}'::jsonb;
  end if;
end
$$;
