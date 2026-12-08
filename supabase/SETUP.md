# FootballIQquiz accounts: Supabase setup

Players can sign in with an email magic link. Signing in is optional: every game still works without it.
When signed in, saved progress syncs across devices, finished games feed streaks and stats, and players appear on leaderboards.

## 1. Create the tables (once)
Supabase dashboard → **SQL Editor** → paste `supabase/fiq_schema.sql` → **Run**. It is safe to re-run.

## 2. Allow the sign-in link to return to the site
Supabase dashboard → **Authentication → URL Configuration**
- **Site URL**: your live domain, e.g. `https://footballiqquiz.com`
- **Redirect URLs**: add `https://footballiqquiz.com/**` (and `https://*-<your-team>.vercel.app/**` if you want sign-in on preview deployments)

Email sign-in is on by default (**Authentication → Providers → Email**). The built-in email sender is heavily rate-limited, so before launch add your own SMTP provider under **Authentication → SMTP Settings**.

## 3. Environment variables
The Vercel ↔ Supabase integration already adds `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. `api/config.js` reads those (or `SUPABASE_URL` / `SUPABASE_ANON_KEY`) and hands them to the browser. The anon key is meant to be public; the service-role key is never used or exposed. Redeploy after the variables are in place. Until they are, the site simply hides sign-in.

## Sharing the database with other apps
- Every FootballIQquiz object is prefixed `fiq_`: tables `fiq_profiles`, `fiq_saves`, `fiq_results`; policies `fiq_*`; function `fiq_leaderboard`. Nothing is created in other apps' tables, and no triggers are added to `auth.users`.
- Supabase Auth users are shared across apps by design: one account can sign in to any of them. FootballIQquiz only stores its own data against the user id, and profiles are created on a player's first visit, not on every sign-up.
- The browser keeps its session under its own key (`fiq-auth`), so it cannot clash with another app's session.
- Row-level security is on for all three tables: players can only read and write their own rows. The leaderboard function exposes only usernames and totals.
- Other apps should avoid the `fiq_` prefix.

## Good to know
- Results are recorded by the player's browser, so a determined player could submit made-up scores. That's fine for a friendly leaderboard; if it matters later, have the answer APIs record results server-side.
- Daily points (0 to 100): fewer hints, checks and wrong guesses score higher; a miss scores 0.
