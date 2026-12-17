-- Visitor counter for Perfect Season. Paste into Supabase > SQL Editor > Run.
create table if not exists public.visits (
  id bigint generated always as identity primary key,
  day date not null default ((now() at time zone 'America/New_York')::date),
  kind text not null check (kind in ('open','nba','nfl','mlb','nhl','online')),
  source text not null default 'direct' check (source in ('direct','youtube','google','other','app'))
);
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;
grant insert (kind, source) on public.visits to anon, authenticated;
drop policy if exists "anyone can count a visit" on public.visits;
create policy "anyone can count a visit" on public.visits for insert to anon, authenticated with check (true);

-- Totals by day (only counts, nothing personal)
create or replace function public.visit_stats(days int default 14)
returns table(day date, opens bigint, basketball bigint, football bigint, baseball bigint, hockey bigint, online bigint, from_youtube bigint, from_google bigint)
language sql security definer set search_path = public stable as $$
  select day,
    count(*) filter (where kind='open'),
    count(*) filter (where kind='nba'), count(*) filter (where kind='nfl'),
    count(*) filter (where kind='mlb'), count(*) filter (where kind='nhl'),
    count(*) filter (where kind='online'),
    count(*) filter (where kind='open' and source='youtube'),
    count(*) filter (where kind='open' and source='google')
  from public.visits
  where day > (now() at time zone 'America/New_York')::date - least(greatest(days,1),365)
  group by day order by day desc
$$;
grant execute on function public.visit_stats(int) to anon, authenticated;
