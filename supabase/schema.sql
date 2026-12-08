-- FootballIQquiz — Supabase schema (dedicated project)
-- Run once in the Supabase SQL editor. Safe to re-run.

-- ---------- tables ----------
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));

-- Cross-device copy of each player's saved game state (the browser's localStorage entries).
create table if not exists public.saves (
  user_id    uuid not null references auth.users(id) on delete cascade,
  key        text not null check (key ~ '^amiDrogba[A-Za-z]+:[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  value      text not null check (length(value) < 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- One row per player, game and day once the game is finished (feeds streaks, stats, leaderboards).
create table if not exists public.results (
  user_id    uuid not null references auth.users(id) on delete cascade,
  game       text not null check (game in ('drogba','crossbar','corner','trail','anorak')),
  day        date not null,
  won        boolean not null,
  points     integer not null check (points between 0 and 100),
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, game, day)
);
create index if not exists results_day_idx on public.results (day, game);

-- ---------- profile created automatically for every new account ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare name text;
begin
  loop
    name := 'fan' || substr(md5(random()::text || clock_timestamp()::text), 1, 6);
    exit when not exists (select 1 from public.profiles where lower(username) = name);
  end loop;
  insert into public.profiles (user_id, username) values (new.id, name) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- accounts that already exist
insert into public.profiles (user_id, username)
select u.id, 'fan' || substr(md5(u.id::text), 1, 6) from auth.users u
on conflict do nothing;

-- ---------- row level security: players only touch their own rows ----------
alter table public.profiles enable row level security;
alter table public.saves    enable row level security;
alter table public.results  enable row level security;

drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_update on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (auth.uid() = user_id);
create policy profiles_update on public.profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists saves_all on public.saves;
create policy saves_all on public.saves for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists results_select on public.results;
drop policy if exists results_insert on public.results;
drop policy if exists results_update on public.results;
create policy results_select on public.results for select to authenticated using (auth.uid() = user_id);
-- results can't be dated in the future (UK time, which is when the puzzles roll over)
create policy results_insert on public.results for insert to authenticated
  with check (auth.uid() = user_id and day <= (now() at time zone 'Europe/London')::date);
create policy results_update on public.results for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id and day <= (now() at time zone 'Europe/London')::date);

-- ---------- leaderboard (public read of usernames + totals only) ----------
create or replace function public.leaderboard(p_game text default null, p_period text default 'week')
returns table (rank bigint, username text, points bigint, played bigint, wins bigint)
language sql stable security definer set search_path = public
as $$
  select row_number() over (order by sum(r.points) desc, count(*) filter (where r.won) desc, p.username),
         p.username,
         sum(r.points)::bigint,
         count(*)::bigint,
         (count(*) filter (where r.won))::bigint
  from public.results r
  join public.profiles p on p.user_id = r.user_id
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
revoke all on function public.leaderboard(text, text) from public;
grant execute on function public.leaderboard(text, text) to anon, authenticated;
