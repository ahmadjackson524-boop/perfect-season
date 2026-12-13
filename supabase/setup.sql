-- Perfect Season Sim: database setup
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.

-- ---------- Players ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  pro boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles for select using (true);

drop policy if exists "make own profile" on public.profiles;
create policy "make own profile" on public.profiles for insert
  with check (auth.uid() = id and pro = false);

drop policy if exists "edit own profile" on public.profiles;
create policy "edit own profile" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- Players can change their username, but never their own Pro status.
revoke update on public.profiles from anon, authenticated;
grant update (username) on public.profiles to authenticated;

-- ---------- Season results (leaderboard) ----------
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  sport text not null check (sport in ('nba','nfl','mlb','nhl')),
  mode text not null default 'classic' check (mode in ('classic','hard','team')),
  wins int not null check (wins >= 0),
  losses int not null check (losses >= 0),
  champion boolean not null default false,
  roster jsonb not null default '[]',
  created_at timestamptz not null default now()
);
alter table public.scores enable row level security;

drop policy if exists "scores are public" on public.scores;
create policy "scores are public" on public.scores for select using (true);

drop policy if exists "post own score" on public.scores;
create policy "post own score" on public.scores for insert
  with check (auth.uid() = user_id);

create index if not exists scores_board on public.scores (sport, mode, wins desc, created_at);

-- Best season per player, per sport and mode
create or replace view public.leaderboard
with (security_invoker = true) as
select distinct on (s.sport, s.mode, s.user_id)
  s.sport, s.mode, p.username, s.wins, s.losses, s.champion, s.roster, s.created_at
from public.scores s
join public.profiles p on p.id = s.user_id
order by s.sport, s.mode, s.user_id, s.wins desc, s.champion desc, s.created_at;

-- ---------- Online head-to-head rooms ----------
create table if not exists public.rooms (
  code text primary key check (code ~ '^[A-Z0-9]{5}$'),
  sport text not null check (sport in ('nba','nfl','mlb','nhl')),
  host uuid not null references public.profiles(id) on delete cascade,
  guest uuid references public.profiles(id) on delete cascade,
  state jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.rooms enable row level security;

drop policy if exists "signed-in players see rooms" on public.rooms;
create policy "signed-in players see rooms" on public.rooms for select
  to authenticated using (true);

drop policy if exists "host makes room" on public.rooms;
create policy "host makes room" on public.rooms for insert
  to authenticated with check (auth.uid() = host and guest is null);

drop policy if exists "players in room update it" on public.rooms;
create policy "players in room update it" on public.rooms for update
  to authenticated
  using (auth.uid() = host or auth.uid() = guest or guest is null)
  with check (auth.uid() = host or auth.uid() = guest);

drop policy if exists "host deletes room" on public.rooms;
create policy "host deletes room" on public.rooms for delete
  to authenticated using (auth.uid() = host);

-- Live updates for online play
do $$ begin
  alter publication supabase_realtime add table public.rooms;
exception when duplicate_object then null; end $$;
