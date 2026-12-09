// The Daily Rondo early script (loaded in <head>, before the games run).
// Sends the player's session token with requests for earlier days, so the server can check archive access,
// and shows the paywall if the server says the day is locked. auth.js (loaded later) fills in the rest.
(() => {
  const FIQ = window.FIQ = window.FIQ || { token: null };
  const DAY_IN = /(?:[?&]day=|"day":")(\d{4}-\d{2}-\d{2})/;
  const ukToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  const realFetch = window.fetch.bind(window);
  let settle; const settled = new Promise(r => { settle = r; });
  window.__fiqSettle = () => settle();
  setTimeout(settle, 5000);                                   // never hold the games up for long
  window.fetch = async (input, init) => {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      if (/^(\/api\/|https?:\/\/[^/]+\/api\/)/.test(url) && !/\/api\/config/.test(url)) {
        const m = DAY_IN.exec(url) || DAY_IN.exec(init && typeof init.body === 'string' ? init.body : '');
        if (m && m[1] < ukToday()) {
          await settled;
          if (FIQ.token) {
            const h = init && init.headers instanceof Headers ? Object.fromEntries(init.headers) : ((init && init.headers) || {});
            init = { ...(init || {}), headers: { ...h, Authorization: 'Bearer ' + FIQ.token } };
          }
          const res = await realFetch(input, init);
          if (res.status === 402) res.clone().json().then(j => FIQ.showPaywall && FIQ.showPaywall(j && j.reason)).catch(() => FIQ.showPaywall && FIQ.showPaywall());
          return res;
        }
      }
    } catch (e) { /* fall through to a normal request */ }
    return realFetch(input, init);
  };
})();

// Installable app + offline: register the service worker once the page has loaded.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(reg => {
      // Refresh today's cached puzzles whenever the app is opened online.
      const sw = reg.active || reg.waiting || reg.installing;
      if (sw && navigator.onLine) sw.postMessage('refresh');
    }).catch(() => {});
  });
}
