-- Adds soccer (sport code 'soc'). Paste into Supabase > SQL Editor > Run.
alter table public.scores drop constraint if exists scores_sport_check;
alter table public.scores add constraint scores_sport_check check (sport in ('nba','nfl','mlb','nhl','soc'));
alter table public.rooms drop constraint if exists rooms_sport_check;
alter table public.rooms add constraint rooms_sport_check check (sport in ('nba','nfl','mlb','nhl','soc'));
alter table public.visits drop constraint if exists visits_kind_check;
alter table public.visits add constraint visits_kind_check check (kind in ('open','nba','nfl','mlb','nhl','soc','online'));
drop function if exists public.visit_stats(int);
create function public.visit_stats(days int default 14)
returns table(day date, opens bigint, basketball bigint, football bigint, baseball bigint, hockey bigint, soccer bigint, online bigint, from_youtube bigint, from_google bigint)
language sql security definer set search_path = public stable as $$
  select day,
    count(*) filter (where kind='open'),
    count(*) filter (where kind='nba'), count(*) filter (where kind='nfl'),
    count(*) filter (where kind='mlb'), count(*) filter (where kind='nhl'),
    count(*) filter (where kind='soc'),
    count(*) filter (where kind='online'),
    count(*) filter (where kind='open' and source='youtube'),
    count(*) filter (where kind='open' and source='google')
  from public.visits
  where day > (now() at time zone 'America/New_York')::date - least(greatest(days,1),365)
  group by day order by day desc
$$;
grant execute on function public.visit_stats(int) to anon, authenticated;
