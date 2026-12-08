'use strict';
// Archive paywall. Today's puzzle is always free; any earlier day needs an active free trial
// (7 days from account creation) or a subscription. The check is made on the server so it can't be bypassed
// by editing the page: the browser sends the player's Supabase session token and we ask the database
// (function my_access) what that player is entitled to.
// If Supabase isn't configured (no URL/key), or ARCHIVE_PAYWALL=off, the archive stays free.
const { todayInTZ } = require('./engine');

const cache = new Map();           // token -> { at, value } (60s)
const TTL = 60 * 1000;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function config() {
  const e = process.env;
  return {
    url: (e.SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, ''),
    anon: e.SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    off: String(e.ARCHIVE_PAYWALL || '').toLowerCase() === 'off',
  };
}

async function accessFor(token) {
  const { url, anon } = config();
  const hit = cache.get(token);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const r = await fetch(url + '/rest/v1/rpc/my_access', {
    method: 'POST',
    headers: { apikey: anon, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (r.status === 401 || r.status === 403) return { status: 'anon' };       // bad or expired token
  if (!r.ok) throw new Error('access lookup failed: ' + r.status);
  const value = await r.json();
  cache.set(token, { at: Date.now(), value });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return value;
}

function dayOf(req) {
  const q = req.query && req.query.day;
  if (q) return String(q);
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b && typeof b === 'object' && b.day ? String(b.day) : '';
}

// Wrap an endpoint handler so requests for an earlier day are checked first.
function gate(handler) {
  return async (req, res) => {
    try {
      const { url, anon, off } = config();
      const day = dayOf(req);
      if (!off && url && anon && day && DAY_RE.test(day) && day < todayInTZ() && !(req.query && req.query.list)) {
        const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
        const a = m ? await accessFor(m[1]) : { status: 'anon' };
        if (a.status !== 'trial' && a.status !== 'subscribed') {
          res.setHeader('Cache-Control', 'no-store');
          return res.status(402).json({ error: 'locked', reason: a.status === 'expired' ? 'expired' : 'signin' });
        }
      }
    } catch (e) {
      console.error('[access]', e && e.message);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(503).json({ error: 'access check unavailable' });
    }
    return handler(req, res);
  };
}
module.exports = { gate };
