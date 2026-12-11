-- One-off: clear everyone's saved Am I Drogba result for 11 Dec 2026, so signed-in players can replay the new puzzle.
-- Run it in Supabase -> SQL Editor right after the deploy goes live. (Players who aren't signed in are reset automatically
-- by the site itself, because the puzzle carries reset: 'r1'.)
delete from public.saves   where key in ('amiDrogbaResult:2026-12-11', 'amiDrogbaPlayed:2026-12-11', 'amiDrogbaProgress:2026-12-11');
delete from public.results where game = 'drogba' and day = '2026-12-11';
