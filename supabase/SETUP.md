# The Daily Rondo accounts: Supabase setup

Players can sign in with an email magic link. Signing in is optional: every game still works without it.
When signed in, saved progress syncs across devices, finished games feed streaks and stats, and players appear on leaderboards.

## 1. Create the tables (once)
Supabase dashboard → **SQL Editor** → paste `supabase/schema.sql` → **Run**. It is safe to re-run.

## 2. Allow the sign-in link to return to the site
Supabase dashboard → **Authentication → URL Configuration**
- **Site URL**: your live domain, e.g. `https://thedailyrondo.com`
- **Redirect URLs**: add `https://thedailyrondo.com/**` (and `https://*-<your-team>.vercel.app/**` if you want sign-in on preview deployments)

Email sign-in is on by default (**Authentication → Providers → Email**). The built-in email sender is heavily rate-limited, so before launch add your own SMTP provider under **Authentication → SMTP Settings**.

## 3. Environment variables
The Vercel ↔ Supabase integration already adds `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. `api/config.js` reads those (or `SUPABASE_URL` / `SUPABASE_ANON_KEY`) and hands them to the browser. The anon key is meant to be public; the service-role key is never used or exposed. Redeploy after the variables are in place. Until they are, the site simply hides sign-in.

## Friends leaderboards
Players can make a group on the stats page (Friends tab) and share an invite link like `https://thedailyrondo.com/stats.html?join=1a2b3c4d`. Anyone who opens it sees the group name, signs in, and joins automatically. The schema for this is at the bottom of `schema.sql`: tables `groups` and `group_members`, plus functions `create_group`, `join_group`, `leave_group`, `my_groups`, `group_preview` and `group_leaderboard`. If you ran an earlier version of `schema.sql`, run the whole file again (it is safe to re-run).

## How it's put together
- Tables: `profiles` (username, created automatically by a trigger when an account is created), `saves` (cross-device progress) and `results` (one row per finished game). Function: `leaderboard`.
- Row-level security is on for all three tables: players can only read and write their own rows. The leaderboard function exposes only usernames and totals.

## Good to know
- Results are recorded by the player's browser, so a determined player could submit made-up scores. That's fine for a friendly leaderboard; if it matters later, have the answer APIs record results server-side.
- Daily points (0 to 100): fewer hints, checks and wrong guesses score higher; a miss scores 0.


## Google sign-in

1. Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.
2. Add this under *Authorised redirect URIs*: `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. Copy the Client ID and Client secret.
4. Supabase → Authentication → Providers → Google → enable, paste both, save.
5. Supabase → Authentication → URL Configuration: make sure your site URL (e.g. `https://thedailyrondo.com`) is the Site URL and is listed under Redirect URLs.

Also set the OAuth consent screen to *External* and publish it, otherwise only test users can sign in. Users who sign in with Google and later use the same email for a magic link end up on the same account.

## Contact form

The form lives at `/contact.html` and posts to `/api/contact`. Each message is saved to the `contact_messages` table (re-run `schema.sql` to create it) and emailed to you.

- **Read messages:** Supabase → Table Editor → `contact_messages`. Tick the `handled` column as you reply. Visitors can add messages but can't read any, because the table has no read policy.
- **Get them by email:** in Vercel → Settings → Environment Variables, set `RESEND_API_KEY` and `CONTACT_EMAIL` (your inbox; if unset it falls back to `ALERT_EMAIL`), and optionally `ALERT_FROM` (a sender on a domain verified in Resend). Reply straight from your inbox; the visitor's address is set as Reply-To.
- Spam is limited by a hidden honeypot field and 5 messages per hour per visitor.

## Sign-in links that point at your own domain

The emails link to `https://thedailyrondo.com/?token_hash=…` instead of a long supabase.co address, and the site completes the sign-in itself.

1. Supabase → Authentication → Email Templates. Paste `email-magic-link.html` into **both** the *Magic Link* and the *Confirm signup* templates (new users get the second one).
2. Make sure Authentication → URL Configuration → *Site URL* is `https://thedailyrondo.com` (no trailing slash).
3. Request a fresh link to test; old emails keep their old links.

Google sign-in still passes through supabase.co for a moment, and Google's consent screen shows that address. Only Supabase's paid *Custom Domain* add-on (e.g. `auth.thedailyrondo.com`) changes that.

## Activity log (visitors and players)

`track.js` records three things per browser per day, signed in or not: **view** (opened a page), **start** (first move in a puzzle) and **finish** (completed it, with won/lost). It sends them to `/api/ping`, which saves them to the `activity` table. Each browser gets a random id, there are no cookies, and no IP address is stored. A signed-in player's account id is attached automatically.

1. Re-run `supabase/schema.sql` (it creates `activity` and two views).
2. Read it in Supabase → SQL Editor:
   - `select * from activity_daily;` gives visitors, players, and the anonymous / signed-in split for each day.
   - `select * from activity_by_game;` gives players, finishers and winners per game per day.
3. The public can add rows but can't read any, and the views are hidden from the site's own keys.

One browser counts as one person, so someone playing on both a phone and a laptop counts twice, and clearing site data starts a new count. Vercel Web Analytics (Vercel → Analytics) still gives page views and countries.
