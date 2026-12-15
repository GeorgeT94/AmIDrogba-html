// The Daily Rondo activity log. Counts visitors and players, signed in or not, with no cookies and no personal data.
// Each browser gets a random id (kept in localStorage) so we can count distinct people per day; it isn't linked to a name or email
// unless the person is signed in, in which case the server attaches their account id.
// Events: view (opened a page), start (first move in a puzzle), finish (completed it, won or not).
(() => {
  if (navigator.webdriver || /bot|crawl|spider|headless/i.test(navigator.userAgent)) return;
  const KEY_RE = /^amiDrogba([A-Za-z]+):(\d{4}-\d{2}-\d{2})$/;
  const GAME = { Result: 'drogba', Progress: 'drogba', Played: 'drogba', CW: 'crossbar', Cryptic: 'corner', Trail: 'trail', Anorak: 'anorak', Higher: 'higher', Deep: 'deep' };
  const PAGE = { '': 'home', index: 'home', drogba: 'drogba', crossbar: 'crossbar', corner: 'corner', trail: 'trail', anorak: 'anorak', higher: 'higher', deep: 'deep', album: 'album', stats: 'stats', contact: 'contact' };
  const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const rawSet = Storage.prototype.setItem;
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: k => { try { sessionStorage.setItem(k, '1'); } catch (e) {} } };

  let vid = null;
  try { vid = localStorage.getItem('fiqVid'); if (!vid) { vid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, '').slice(0, 24); rawSet.call(localStorage, 'fiqVid', vid); } } catch (e) {}
  if (!vid) vid = 'tmp' + Math.random().toString(36).slice(2, 12);

  function send(game, event, extra) {
    const once = 'fiqT:' + game + ':' + event + ':' + ((extra && extra.d) || '') + ((extra && extra.m) ? ':' + extra.m : '');
    if (ss.get(once)) return; ss.set(once);
    const body = JSON.stringify({ v: vid, g: game, e: event, ...(extra || {}) });
    const headers = { 'Content-Type': 'application/json' };
    const tok = window.FIQ && window.FIQ.token; if (tok) headers.Authorization = 'Bearer ' + tok;
    try { fetch('/api/ping', { method: 'POST', headers, body, keepalive: true }).catch(() => {}); } catch (e) {}
  }

  // Someone shared (or copied) their result: who is known when they are signed in (the server attaches the account id), otherwise just the browser id.
  const ukToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  window.FIQ = window.FIQ || {};
  window.FIQ.trackShare = (game, method) => { try {
    const d = new URLSearchParams(location.search).get('day'); send(game, 'share', { d: /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : ukToday(), m: method });
  } catch (e) {} };

  const page = PAGE[(location.pathname.replace(/^\/|\.html$/g, '').split('/')[0]) || ''];
  // the Copy / WhatsApp buttons that sit on the game pages themselves (the shared popup reports its own)
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#copyBtn, #whatsappBtn'); if (b && page && page !== 'home') window.FIQ.trackShare(page, b.id === 'whatsappBtn' ? 'whatsapp' : 'copy'); }, true);
  if (page) {
    // wait briefly so a signed-in player's session token is ready and the visit is tied to their account
    const go = () => send(page, 'view');
    const run = () => { const f = window.FIQ && window.FIQ.ready; if (f && f.then) Promise.race([f, new Promise(r => setTimeout(r, 2500))]).then(go, go); else setTimeout(go, 800); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  }

  // finished, and won?
  function outcome(kind, val) {
    if (kind === 'Played' || kind === 'Result') { const d = J(val); return { done: true, won: kind === 'Result' ? !!(d && d.won) : null }; }
    const d = J(val); if (!d) return { done: false };
    if (kind === 'Progress') return { done: false };
    if (kind === 'Deep') { const ok = Array.isArray(d.res) && d.res.length >= 3; return { done: ok, won: ok ? d.res.reduce((a, r) => a + (+r.pts || 0), 0) >= 180 : null }; }
    if (kind === 'Higher') { const ok = Array.isArray(d.res) && d.res.length >= 5; return { done: ok, won: ok ? d.res.filter(r => r && r.correct).length >= 3 : null }; }
    if (kind === 'Anorak') { const ok = Array.isArray(d.res) && d.res.length >= 3; return { done: ok, won: ok ? d.res.filter(r => r && r.correct).length >= 2 : null }; }
    if (!d.done) return { done: false };
    if (kind === 'CW') return { done: true, won: !d.wasRevealed };
    if (kind === 'Cryptic') return { done: true, won: !d.revealed };
    if (kind === 'Trail') return { done: true, won: d.result === 'solved' };
    return { done: true, won: null };
  }

  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    try {
      if (this !== localStorage) return;
      const m = KEY_RE.exec(k), game = m && GAME[m[1]]; if (!game) return;
      const o = outcome(m[1], v);
      send(game, 'start', { d: m[2] });
      if (o.done) send(game, 'finish', { d: m[2], w: o.won });
    } catch (e) {}
  };
})();
