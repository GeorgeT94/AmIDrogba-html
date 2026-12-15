// The Daily Rondo service worker: makes the site installable and lets it open offline.
// - Pages and scripts: network first (so updates arrive straight away), cached copy when offline.
// - Today's puzzles (public GET /api/... without a day): cached so they can be opened offline.
//   Answers are still checked on the server, so checking/hints need a connection.
// - Never cached: anything with ?day= (archive, may be paywalled), POSTs, /api/runway, /api/config for other origins.
const VERSION = 'fiq-v7';
const SHELL = ['/', '/drogba.html', '/longshots.html', '/corner.html', '/trail.html', '/anorak.html', '/higher.html', '/result-ui.js', '/stickers.js', '/album.html', '/stats.html',
  '/nav.js', '/auth.js', '/fiq-early.js', '/track.js', '/favicon.svg', '/manifest.webmanifest', '/icon-192.png'];
const TODAY = ['/api/puzzle', '/api/deep', '/api/cryptic', '/api/trail', '/api/anorak', '/api/higher', '/api/trail?names=1', '/api/deep?names=1'];

const warm = async () => {
  const c = await caches.open(VERSION);
  await Promise.all([...SHELL, ...TODAY].map(async u => { try { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) await c.put(u, r); } catch (e) {} }));
};
self.addEventListener('install', e => { e.waitUntil(warm().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(warm()); });

const cacheable = url => {
  if (url.pathname.startsWith('/_vercel/')) return false;
  if (url.origin === location.origin) {
    if (/^\/api\//.test(url.pathname)) return /^\/api\/(puzzle|deep|cryptic|trail|anorak|higher)$/.test(url.pathname) && !url.searchParams.has('day') && !url.searchParams.has('list');
    return true;
  }
  return /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!cacheable(url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const key = url.origin === location.origin ? url.pathname + url.search : req;
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(key) || (req.mode === 'navigate' ? await cache.match(url.pathname) : null);
      if (hit) return hit;
      if (req.mode === 'navigate') return (await cache.match('/')) || Response.error();
      return Response.error();
    }
  })());
});
