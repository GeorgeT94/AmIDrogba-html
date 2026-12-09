'use strict';
// Contact form. Every message is (1) saved to the Supabase table contact_messages and (2) emailed to you via Resend.
// Either is enough for the form to report success; if neither is configured it says so.
// Env: CONTACT_EMAIL (falls back to ALERT_EMAIL), RESEND_API_KEY, ALERT_FROM (optional), plus the Supabase URL/anon key.
const hits = new Map(); // ip -> [timestamps]; best-effort limit (resets on cold start)
const LIMIT = 5, WINDOW = 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);

module.exports = async (req, res) => {
  const send = (c, o) => { res.setHeader('Cache-Control', 'no-store'); res.status(c).json(o); };
  if (req.method !== 'POST') return send(405, { error: 'POST only' });
  const b = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
  if (b.website) return send(200, { ok: true });                     // honeypot: bots fill this in, people don't see it
  const name = clean(b.name, 80), email = clean(b.email, 200), message = clean(b.message, 4000), page = clean(b.page, 200);
  if (!EMAIL_RE.test(email)) return send(400, { error: 'Enter a valid email address so we can reply.' });
  if (message.length < 5) return send(400, { error: 'Write a short message first.' });

  const ip = String((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'x').trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  if (recent.length >= LIMIT) return send(429, { error: 'Too many messages. Please try again later.' });
  recent.push(now); hits.set(ip, recent);

  const e = process.env;
  const url = (e.SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const anon = e.SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const to = e.CONTACT_EMAIL || e.ALERT_EMAIL;
  let saved = false, mailed = false;

  if (url && anon) {
    try {
      const token = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];
      const r = await fetch(url + '/rest/v1/contact_messages', {
        method: 'POST',
        headers: { apikey: anon, Authorization: 'Bearer ' + (token || anon), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ name, email, message, page }),
      });
      saved = r.ok; if (!r.ok) console.error('[contact] save failed', r.status, await r.text());
    } catch (err) { console.error('[contact] save error', err); }
  }
  if (e.RESEND_API_KEY && to) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + e.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: e.ALERT_FROM || 'The Daily Rondo <onboarding@resend.dev>', to: [to], reply_to: email, subject: `Contact form: ${name || email}`, text: `From: ${name || '(no name)'} <${email}>\nPage: ${page || '-'}\n\n${message}` }),
      });
      mailed = r.ok; if (!r.ok) console.error('[contact] email failed', r.status, await r.text());
    } catch (err) { console.error('[contact] email error', err); }
  }
  if (!saved && !mailed) return send(503, { error: 'Messages can’t be received right now. Please try again later.' });
  send(200, { ok: true });
};
