-- The Daily Rondo — Supabase schema (dedicated project)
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
  game       text not null check (game in ('drogba','crossbar','corner','trail','anorak','higher','deep')),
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

-- ====================== friends leaderboards (shareable invite link) ======================
create table if not exists public.groups (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 30),
  code       text not null unique,
  owner_id   uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id  uuid not null references public.groups(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists group_members_user_idx on public.group_members (user_id);
-- No direct table access from the browser: everything goes through the functions below.
alter table public.groups enable row level security;
alter table public.group_members enable row level security;

-- Preview of an invite (works before signing in): name and size only.
create or replace function public.group_preview(p_code text)
returns table (name text, members bigint)
language sql stable security definer set search_path = public
as $$
  select g.name, (select count(*) from public.group_members m where m.group_id = g.id)
  from public.groups g where g.code = lower(trim(p_code))
$$;

create or replace function public.my_groups()
returns table (code text, name text, members bigint, is_owner boolean)
language sql stable security definer set search_path = public
as $$
  select g.code, g.name, (select count(*) from public.group_members x where x.group_id = g.id), g.owner_id = auth.uid()
  from public.groups g join public.group_members m on m.group_id = g.id
  where m.user_id = auth.uid()
  order by m.joined_at
$$;

create or replace function public.create_group(p_name text)
returns table (code text, name text)
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); c text; gid uuid; n text := trim(p_name);
begin
  if uid is null then raise exception 'not signed in'; end if;
  if char_length(n) < 2 or char_length(n) > 30 then raise exception 'name must be 2-30 characters'; end if;
  if (select count(*) from public.groups where owner_id = uid) >= 10 then raise exception 'group limit reached'; end if;
  loop
    c := substr(md5(random()::text || clock_timestamp()::text), 1, 8);
    exit when not exists (select 1 from public.groups where groups.code = c);
  end loop;
  insert into public.groups (name, code, owner_id) values (n, c, uid) returning id into gid;
  insert into public.group_members (group_id, user_id) values (gid, uid);
  return query select c, n;
end $$;

create or replace function public.join_group(p_code text)
returns table (code text, name text)
language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid(); g public.groups;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into g from public.groups where groups.code = lower(trim(p_code));
  if not found then raise exception 'invite not found'; end if;
  if (select count(*) from public.group_members where group_id = g.id) >= 100
     and not exists (select 1 from public.group_members where group_id = g.id and user_id = uid) then
    raise exception 'group is full';
  end if;
  insert into public.group_members (group_id, user_id) values (g.id, uid) on conflict do nothing;
  return query select g.code, g.name;
end $$;

create or replace function public.leave_group(p_code text)
returns void
language sql security definer set search_path = public
as $$
  delete from public.group_members m using public.groups g
  where m.group_id = g.id and g.code = lower(trim(p_code)) and m.user_id = auth.uid()
$$;

-- Same ranking as the public board, limited to the members of a group you belong to.
create or replace function public.group_leaderboard(p_code text, p_game text default null, p_period text default 'week')
returns table (rank bigint, username text, points bigint, played bigint, wins bigint)
language plpgsql stable security definer set search_path = public
as $$
declare gid uuid;
begin
  select g.id into gid from public.groups g join public.group_members m on m.group_id = g.id
  where g.code = lower(trim(p_code)) and m.user_id = auth.uid();
  if gid is null then raise exception 'not a member'; end if;
  return query
    select (row_number() over (order by coalesce(sum(r.points),0) desc, count(r.*) filter (where r.won) desc, p.username))::bigint,
           p.username,
           coalesce(sum(r.points),0)::bigint,
           count(r.*)::bigint,
           (count(r.*) filter (where r.won))::bigint
    from public.group_members gm
    join public.profiles p on p.user_id = gm.user_id
    left join public.results r on r.user_id = gm.user_id
      and (p_game is null or r.game = p_game)
      and r.day >= case p_period
            when 'today' then (now() at time zone 'Europe/London')::date
            when 'week'  then (now() at time zone 'Europe/London')::date - 6
            when 'month' then (now() at time zone 'Europe/London')::date - 29
            else date '2000-01-01' end
    where gm.group_id = gid
    group by p.user_id, p.username
    order by 1;
end $$;

revoke all on function public.group_preview(text), public.my_groups(), public.create_group(text), public.join_group(text),
  public.leave_group(text), public.group_leaderboard(text, text, text) from public;
grant execute on function public.group_preview(text) to anon, authenticated;
grant execute on function public.my_groups(), public.create_group(text), public.join_group(text),
  public.leave_group(text), public.group_leaderboard(text, text, text) to authenticated;

-- ====================== archive access: 7-day free trial + subscriptions ======================
-- Today's puzzle is free for everyone. Earlier days need an active trial or subscription.
-- The trial starts when the account is created. Subscriptions are filled in later by the payment provider.
create table if not exists public.subscriptions (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  status             text not null check (status in ('active','trialing','past_due','canceled')),
  current_period_end timestamptz,
  provider           text,
  provider_ref       text,
  updated_at         timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists subscriptions_select on public.subscriptions;
create policy subscriptions_select on public.subscriptions for select to authenticated using (auth.uid() = user_id);

create or replace function public.my_access()
returns json
language plpgsql stable security definer set search_path = public
as $$
declare uid uuid := auth.uid(); created timestamptz; trial_end timestamptz; sub public.subscriptions;
begin
  if uid is null then return json_build_object('status', 'anon'); end if;
  select u.created_at into created from auth.users u where u.id = uid;
  trial_end := created + interval '7 days';
  select * into sub from public.subscriptions s where s.user_id = uid;
  if found and sub.status in ('active','trialing') and (sub.current_period_end is null or sub.current_period_end > now()) then
    return json_build_object('status', 'subscribed', 'renews', sub.current_period_end);
  end if;
  if now() < trial_end then
    return json_build_object('status', 'trial', 'trial_ends', trial_end);
  end if;
  return json_build_object('status', 'expired', 'trial_ends', trial_end);
end $$;
revoke all on function public.my_access() from public;
grant execute on function public.my_access() to authenticated;


-- ============================================================
-- Contact form messages
-- Anyone can submit a message; nobody can read them through the API.
-- Read them in Supabase: Table Editor -> contact_messages (the dashboard bypasses row-level security).
-- ============================================================
create table if not exists public.contact_messages (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null default '' check (char_length(name) <= 80),
  email      text not null check (char_length(email) between 5 and 200),
  message    text not null check (char_length(message) between 5 and 4000),
  page       text not null default '' check (char_length(page) <= 200),
  handled    boolean not null default false
);
alter table public.contact_messages enable row level security;
drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message" on public.contact_messages for insert to anon, authenticated with check (true);
grant insert on public.contact_messages to anon, authenticated;


-- ============================================================
-- Activity log: counts visitors and players, signed in or not.
-- Written by /api/ping. Visitors can only add rows; you read them in the Supabase dashboard
-- (Table Editor, or SQL Editor: select * from activity_daily;). No IP address is stored.
-- ============================================================
create table if not exists public.activity (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor    text not null check (visitor ~ '^[A-Za-z0-9]{8,40}$'),            -- random id kept in the browser
  user_id    uuid default auth.uid(),                                           -- set only when the player is signed in
  game       text not null check (game in ('home','drogba','crossbar','corner','trail','anorak','higher','deep','album','stats','contact')),
  event      text not null check (event in ('view','start','finish','share')),
  method     text check (method in ('copy','share','whatsapp')),                -- how a result was shared (share events only)
  puzzle_day date,
  won        boolean
);
create index if not exists activity_created_idx on public.activity (created_at);
alter table public.activity enable row level security;
drop policy if exists "anyone can log activity" on public.activity;
create policy "anyone can log activity" on public.activity for insert to anon, authenticated with check (user_id is null or user_id = auth.uid());
grant insert on public.activity to anon, authenticated;

-- One row per UK day: people who visited, and people who actually played, split signed in / not signed in.
create or replace view public.activity_daily as
with p as (
  select (created_at at time zone 'Europe/London')::date as day, visitor,
         bool_or(user_id is not null) as signed_in,
         bool_or(event in ('start','finish')) as played
  from public.activity group by 1, 2)
select day,
       count(*)                                          as visitors,
       count(*) filter (where played)                    as players,
       count(*) filter (where not signed_in)             as anonymous_visitors,
       count(*) filter (where signed_in)                 as signed_in_visitors,
       count(*) filter (where played and not signed_in)  as anonymous_players,
       count(*) filter (where played and signed_in)      as signed_in_players
from p group by day order by day desc;

-- One row per UK day and game: who started, who finished, who won.
create or replace view public.activity_by_game as
with p as (
  select (created_at at time zone 'Europe/London')::date as day, game, visitor,
         bool_or(user_id is not null) as signed_in,
         bool_or(event = 'start') as started, bool_or(event = 'finish') as finished, bool_or(won is true) as won
  from public.activity where game in ('drogba','crossbar','corner','trail','anorak','higher','deep') group by 1, 2, 3)
select day, game,
       count(*) filter (where started or finished)                       as players,
       count(*) filter (where (started or finished) and not signed_in)   as anonymous_players,
       count(*) filter (where finished)                                  as finished,
       count(*) filter (where won)                                       as won
from p group by day, game order by day desc, game;

revoke all on public.activity_daily, public.activity_by_game from anon, authenticated;

-- Adding Highs and Lows / Deep Cuts to a database created before it existed: widen the game checks (safe to re-run).
alter table public.results  drop constraint if exists results_game_check;
alter table public.results  add  constraint results_game_check  check (game in ('drogba','crossbar','corner','trail','anorak','higher','deep'));
alter table public.activity drop constraint if exists activity_game_check;
alter table public.activity add  constraint activity_game_check check (game in ('home','drogba','crossbar','corner','trail','anorak','higher','deep','album','stats','contact'));


-- ============================================================
-- Shares: who shared which result, and how. Re-runnable.
-- ============================================================
alter table public.activity add column if not exists method text;
alter table public.activity drop constraint if exists activity_method_check;
alter table public.activity add  constraint activity_method_check check (method is null or method in ('copy','share','whatsapp'));
alter table public.activity drop constraint if exists activity_event_check;
alter table public.activity add  constraint activity_event_check  check (event in ('view','start','finish','share'));

-- One row per share, newest first. username is filled in when the sharer was signed in; otherwise only the browser id is known.
create or replace view public.shares_log as
select a.created_at, a.game, a.puzzle_day, a.method, p.username, a.user_id, a.visitor
from public.activity a left join public.profiles p on p.user_id = a.user_id
where a.event = 'share' order by a.created_at desc;

-- Per UK day and game: how many shares, by how many different people, and how.
create or replace view public.shares_daily as
select (created_at at time zone 'Europe/London')::date as day, game,
       count(*)                          as shares,
       count(distinct visitor)           as people,
       count(*) filter (where method = 'copy')     as copies,
       count(*) filter (where method = 'share')    as shares_sheet,
       count(*) filter (where method = 'whatsapp') as whatsapp,
       count(*) filter (where user_id is not null) as signed_in_shares
from public.activity where event = 'share' group by 1, 2 order by 1 desc, 2;

revoke all on public.shares_log, public.shares_daily from anon, authenticated;

-- ============================================================
-- activity_log: every activity row with a readable "player" name.
-- Signed-in players show their username. Anonymous visitors show "Anon 1", "Anon 2" ... numbered by when their browser id was
-- first seen, so the same anonymous browser keeps the same number (and different browsers get different numbers).
-- Read it in the Supabase SQL editor:  select * from activity_log order by created_at desc limit 200;
-- ============================================================
create or replace view public.activity_log as
with anon_visitors as (
  select visitor, row_number() over (order by min(id)) as n
  from public.activity where user_id is null group by visitor
)
select a.created_at,
       (a.created_at at time zone 'Europe/London')::date as day,
       coalesce(p.username, 'Anon ' || av.n) as player,
       (a.user_id is not null)               as signed_in,
       a.game, a.event, a.method, a.puzzle_day, a.won, a.visitor
from public.activity a
left join public.profiles p on p.user_id = a.user_id
left join anon_visitors av on a.user_id is null and av.visitor = a.visitor
order by a.created_at desc;
revoke all on public.activity_log from anon, authenticated;

-- ============================================================
-- Leaderboards show how many scored days used hints (or crossword checks). Re-runnable.
-- ============================================================
drop function if exists public.leaderboard(text, text);
create or replace function public.leaderboard(p_game text default null, p_period text default 'week')
returns table (rank bigint, username text, points bigint, played bigint, wins bigint, hinted bigint, avg_guesses numeric)
language sql stable security definer set search_path = public
as $$
  select row_number() over (order by sum(r.points) desc, count(*) filter (where r.won) desc, p.username),
         p.username,
         sum(r.points)::bigint,
         count(*)::bigint,
         (count(*) filter (where r.won))::bigint,
         (count(*) filter (where coalesce((r.detail->>'hints')::int, 0) + coalesce((r.detail->>'checks')::int, 0) > 0))::bigint,
         round(avg(coalesce((r.detail->>'guesses')::numeric, case when r.game = 'trail' then (r.detail->>'wrong')::numeric + (case when r.won then 1 else 0 end) end)),1)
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

drop function if exists public.group_leaderboard(text, text, text);
create or replace function public.group_leaderboard(p_code text, p_game text default null, p_period text default 'week')
returns table (rank bigint, username text, points bigint, played bigint, wins bigint, hinted bigint, avg_guesses numeric)
language plpgsql stable security definer set search_path = public
as $$
declare gid uuid;
begin
  select g.id into gid from public.groups g join public.group_members m on m.group_id = g.id
  where g.code = lower(trim(p_code)) and m.user_id = auth.uid();
  if gid is null then raise exception 'not a member'; end if;
  return query
    select (row_number() over (order by coalesce(sum(r.points),0) desc, count(r.*) filter (where r.won) desc, p.username))::bigint,
           p.username,
           coalesce(sum(r.points),0)::bigint,
           count(r.*)::bigint,
           (count(r.*) filter (where r.won))::bigint,
           (count(r.*) filter (where coalesce((r.detail->>'hints')::int, 0) + coalesce((r.detail->>'checks')::int, 0) > 0))::bigint,
           round(avg(coalesce((r.detail->>'guesses')::numeric, case when r.game = 'trail' then (r.detail->>'wrong')::numeric + (case when r.won then 1 else 0 end) end)),1)
    from public.group_members gm
    join public.profiles p on p.user_id = gm.user_id
    left join public.results r on r.user_id = gm.user_id
      and (p_game is null or r.game = p_game)
      and r.day >= case p_period
            when 'today' then (now() at time zone 'Europe/London')::date
            when 'week'  then (now() at time zone 'Europe/London')::date - 6
            when 'month' then (now() at time zone 'Europe/London')::date - 29
            else date '2000-01-01' end
    where gm.group_id = gid
    group by p.user_id, p.username
    order by 1;
end $$;
revoke all on function public.leaderboard(text, text), public.group_leaderboard(text, text, text) from public;
grant execute on function public.leaderboard(text, text), public.group_leaderboard(text, text, text) to anon, authenticated;
