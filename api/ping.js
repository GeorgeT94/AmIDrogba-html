'use strict';
// Activity log: one row per visit / start / finish, saved to the Supabase table `activity` (insert-only for the public).
// No IP address or user agent is stored. A signed-in player's account id is attached by the database from their session token.
const GAMES = new Set(['home', 'drogba', 'crossbar', 'corner', 'trail', 'anorak', 'higher', 'deep', 'album', 'stats', 'contact']);
const EVENTS = new Set(['view', 'start', 'finish', 'share']);
const METHODS = new Set(['copy', 'share', 'whatsapp']);
const hits = new Map(); // ip -> [timestamps]; best-effort limit (resets on cold start)
const LIMIT = 120, WINDOW = 60 * 60 * 1000;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  if (/bot|crawl|spider|headless|curl|python|node-fetch/i.test(req.headers['user-agent'] || '')) return res.status(204).end();
  const b = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
  const visitor = String(b.v || ''), game = String(b.g || ''), event = String(b.e || '');
  if (!/^[A-Za-z0-9]{8,40}$/.test(visitor) || !GAMES.has(game) || !EVENTS.has(event)) return res.status(400).end();
  const day = /^\d{4}-\d{2}-\d{2}$/.test(b.d || '') ? b.d : null;
  const method = event === 'share' && METHODS.has(String(b.m || '')) ? String(b.m) : null;
  if (event === 'share' && !method) return res.status(400).end();
  const won = event === 'finish' && typeof b.w === 'boolean' ? b.w : null;

  const ip = String((req.headers['x-forwarded-for'] || '').split(',')[0] || 'x').trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  if (recent.length >= LIMIT) return res.status(429).end();
  recent.push(now); hits.set(ip, recent);

  const e = process.env;
  const url = (e.SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const anon = e.SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  if (!url || !anon) return res.status(204).end();
  const row = { visitor, game, event, puzzle_day: day, won }; if (method) row.method = method;   // `method` only exists once the share migration has been run, so it is only sent with share events
  try {
    const token = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];
    const r = await fetch(url + '/rest/v1/activity', {
      method: 'POST',
      headers: { apikey: anon, Authorization: 'Bearer ' + (token || anon), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
    if (!r.ok && token) { // an expired token shouldn't lose the count: log it as anonymous
      await fetch(url + '/rest/v1/activity', { method: 'POST', headers: { apikey: anon, Authorization: 'Bearer ' + anon, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
    } else if (!r.ok) console.error('[ping] insert failed', r.status, await r.text());
  } catch (err) { console.error('[ping] error', err); }
  res.status(204).end();
};
