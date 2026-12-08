-- FootballIQquiz — Supabase schema
-- Run once in the Supabase SQL editor. Safe to re-run.
--
-- NAMESPACING: this database is shared with other apps, so everything FootballIQquiz
-- creates is prefixed `fiq_` (tables, policies, indexes, functions). Nothing here
-- touches auth.users, a `profiles` table, or any triggers on auth, so other apps'
-- sign-ups are unaffected. Users are shared (one Supabase Auth account works in every
-- app); FootballIQquiz data lives only in the fiq_* tables below, keyed by auth user id.

-- ---------- tables ----------
create table if not exists public.fiq_profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);
create unique index if not exists fiq_profiles_username_lower_idx on public.fiq_profiles (lower(username));

-- Cross-device copy of each player's saved game state (the browser's localStorage entries).
create table if not exists public.fiq_saves (
  user_id    uuid not null references auth.users(id) on delete cascade,
  key        text not null check (key ~ '^amiDrogba[A-Za-z]+:[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  value      text not null check (length(value) < 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- One row per player, game and day once the game is finished (feeds streaks, stats, leaderboards).
create table if not exists public.fiq_results (
  user_id    uuid not null references auth.users(id) on delete cascade,
  game       text not null check (game in ('drogba','crossbar','corner','trail','anorak')),
  day        date not null,
  won        boolean not null,
  points     integer not null check (points between 0 and 100),
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, game, day)
);
create index if not exists fiq_results_day_idx on public.fiq_results (day, game);

-- ---------- row level security ----------
alter table public.fiq_profiles enable row level security;
alter table public.fiq_saves    enable row level security;
alter table public.fiq_results  enable row level security;

drop policy if exists fiq_profiles_own_select on public.fiq_profiles;
drop policy if exists fiq_profiles_own_insert on public.fiq_profiles;
drop policy if exists fiq_profiles_own_update on public.fiq_profiles;
create policy fiq_profiles_own_select on public.fiq_profiles for select to authenticated using (auth.uid() = user_id);
create policy fiq_profiles_own_insert on public.fiq_profiles for insert to authenticated with check (auth.uid() = user_id);
create policy fiq_profiles_own_update on public.fiq_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists fiq_saves_own_all on public.fiq_saves;
create policy fiq_saves_own_all on public.fiq_saves for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists fiq_results_own_select on public.fiq_results;
drop policy if exists fiq_results_own_insert on public.fiq_results;
drop policy if exists fiq_results_own_update on public.fiq_results;
create policy fiq_results_own_select on public.fiq_results for select to authenticated using (auth.uid() = user_id);
-- results can't be dated in the future (UK time, which is when the puzzles roll over)
create policy fiq_results_own_insert on public.fiq_results for insert to authenticated
  with check (auth.uid() = user_id and day <= (now() at time zone 'Europe/London')::date);
create policy fiq_results_own_update on public.fiq_results for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id and day <= (now() at time zone 'Europe/London')::date);

-- ---------- leaderboard ----------
-- Public read of usernames + totals only; everything else stays behind RLS.
create or replace function public.fiq_leaderboard(p_game text default null, p_period text default 'week')
returns table (rank bigint, username text, points bigint, played bigint, wins bigint)
language sql stable security definer set search_path = public
as $$
  select row_number() over (order by sum(r.points) desc, count(*) filter (where r.won) desc, p.username),
         p.username,
         sum(r.points)::bigint,
         count(*)::bigint,
         (count(*) filter (where r.won))::bigint
  from public.fiq_results r
  join public.fiq_profiles p on p.user_id = r.user_id
  where (p_game is null or r.game = p_game)
    and r.day >= case p_period
          when 'today' then (now() at time zone 'Europe/London')::date
          when 'week'  then (now() at time zone 'Europe/London')::date - 6
          when 'month' then (now() at time zone 'Europe/London')::date - 29
          else date '2000-01-01' end
  group by p.user_id, p.username
  order by 1
  limit 50
$$;
revoke all on function public.fiq_leaderboard(text, text) from public;
grant execute on function public.fiq_leaderboard(text, text) to anon, authenticated;
