// Sticker album: every sticker is earned from the results already saved in this browser (and synced with the player's account), so nothing extra is stored
// except which stickers have been announced / looked at. window.FIQ.stickers = { catalog, compute(), count(), toast }.
(() => {
  const FIQ = window.FIQ = window.FIQ || {};
  const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const cnt = v => Array.isArray(v) ? v.length : (+v || 0);
  const KEY_RE = /^amiDrogba(Result|Played|CW|Cryptic|Trail|Anorak|Higher|Deep):(\d{4}-\d{2}-\d{2})$/;
  const GAMES = ['Result', 'CW', 'Cryptic', 'Trail', 'Anorak', 'Higher', 'Deep'];

  // -> null (not finished), 'done' or 'perfect', plus a few details used by special stickers
  function judge(kind, raw) {
    if (kind === 'Played') return { s: 'done' };
    const d = J(raw); if (!d) return null;
    if (kind === 'Result') { const pts = Math.max(20, Math.min(100, Math.round((+d.score || 100) - 30))); return { s: d.won && pts >= 100 ? 'perfect' : 'done' }; }
    if (kind === 'Anorak') return !Array.isArray(d.res) || d.res.length < 3 ? null : { s: d.res.filter(r => r && r.correct).length === 3 ? 'perfect' : 'done' };
    if (kind === 'Deep') return !Array.isArray(d.res) || d.res.length < 3 ? null : { s: d.res.reduce((a, r) => a + (+r.pts || 0), 0) >= 240 ? 'perfect' : 'done' };
    if (kind === 'Higher') return !Array.isArray(d.res) || d.res.length < 5 ? null : { s: d.res.filter(r => r && r.correct).length === 5 ? 'perfect' : 'done' };
    if (!d.done) return null;
    if (kind === 'CW') { const clean = !d.wasRevealed && !cnt(d.checks); return { s: clean ? 'perfect' : 'done', fast: clean && (+d.elapsed || 9999) <= 120 }; }
    if (kind === 'Cryptic') return { s: !d.revealed && !cnt(d.hints) && !cnt(d.parts) && cnt(d.tries) <= 1 ? 'perfect' : 'done' };
    if (kind === 'Trail') return { s: d.result === 'solved' && !cnt(d.hints) && !cnt(d.wrong) ? 'perfect' : 'done', first: d.result === 'solved' && !cnt(d.wrong) };
    return { s: 'done' };
  }

  const FROM = '2026-12-14';   // stickers are earned from this day onwards; earlier saved games don't count
  const dayNum = d => Math.round(Date.parse(d + 'T00:00:00Z') / 86400000);
  const md = d => d.slice(5);
  // Each sticker: id, name, icon, tier (bronze|silver|gold|special), group, hint (how to earn it), test(stats) on the running totals
  const S = [];
  const add = (group, id, name, icon, tier, hint, test) => S.push({ id, name, icon, tier, group, hint, test });
  add('Debuts', 'first', 'First Whistle', '⚽', 'bronze', 'Finish any game', t => t.total >= 1);
  add('Debuts', 'd-drogba', 'Mystery Man', '🕵️', 'bronze', 'Finish Am I … Drogba?', t => t.kinds.Result >= 1);
  add('Debuts', 'd-cw', 'Word Wizard', '🧩', 'bronze', 'Finish a Crossbar crossword', t => t.kinds.CW >= 1);
  add('Debuts', 'd-cryptic', 'Code Breaker', '🗝️', 'bronze', 'Finish Cryptic Corner', t => t.kinds.Cryptic >= 1);
  add('Debuts', 'd-trail', 'Globetrotter', '🌍', 'bronze', 'Finish Football Heritage', t => t.kinds.Trail >= 1);
  add('Debuts', 'd-anorak', 'Notebook Out', '📓', 'bronze', 'Finish Are You an Anorak?', t => t.kinds.Anorak >= 1);
  add('Debuts', 'd-deep', 'Deep Cut', '🔎', 'bronze', 'Finish Longshots', t => t.kinds.Deep >= 1);
  add('Debuts', 'd-higher', 'Gut Feeling', '🎲', 'bronze', 'Finish Highs and Lows', t => t.kinds.Higher >= 1);
  add('Debuts', 'all-kinds', 'Completionist', '🌟', 'silver', 'Finish every kind of game at least once', t => GAMES.every(k => t.kinds[k] >= 1));
  add('Full marks', 'p-drogba', 'Golden Boot', '🥾', 'gold', 'Full marks in Am I … Drogba?', t => t.perf.Result >= 1);
  add('Full marks', 'p-cw', 'Perfect Grid', '🏁', 'gold', 'Solve a crossword with no checks and no reveal', t => t.perf.CW >= 1);
  add('Full marks', 'p-cryptic', 'Cryptic Master', '🧠', 'gold', 'Solve a cryptic first try with no hints', t => t.perf.Cryptic >= 1);
  add('Full marks', 'p-trail', 'Heritage Hunter', '🧭', 'gold', 'Solve Football Heritage with no hints or wrong guesses', t => t.perf.Trail >= 1);
  add('Full marks', 'p-anorak', 'Certified Anorak', '🧥', 'gold', 'Get 3 out of 3 in Are You an Anorak?', t => t.perf.Anorak >= 1);
  add('Full marks', 'p-deep', 'Obscurity Legend', '🕵️', 'gold', 'Score 240 or more in Longshots', t => t.perf.Deep >= 1);
  add('Full marks', 'p-higher', 'Stats Genius', '📈', 'gold', 'Get 5 out of 5 in Highs and Lows', t => t.perf.Higher >= 1);
  add('Full marks', 'perf3', 'Trophy Shelf', '🏆', 'silver', 'Earn 3 full-marks trophies', t => t.perfTotal >= 3);
  add('Full marks', 'perf10', 'Trophy Cabinet', '🏆', 'gold', 'Earn 10 full-marks trophies', t => t.perfTotal >= 10);
  add('Full marks', 'perf25', 'Invincible', '👑', 'gold', 'Earn 25 full-marks trophies', t => t.perfTotal >= 25);
  add('Streaks', 's3', 'Hat-trick', '🎩', 'bronze', 'Play 3 days in a row', t => t.best >= 3);
  add('Streaks', 's7', 'Full Week', '📅', 'silver', 'Play 7 days in a row', t => t.best >= 7);
  add('Streaks', 's14', 'Two-week Run', '🔥', 'silver', 'Play 14 days in a row', t => t.best >= 14);
  add('Streaks', 's30', 'Ever-present', '🛡️', 'gold', 'Play 30 days in a row', t => t.best >= 30);
  add('Milestones', 'n10', 'Ten Up', '🔟', 'bronze', 'Finish 10 games', t => t.total >= 10);
  add('Milestones', 'n25', 'Quarter Century', '2️⃣', 'silver', 'Finish 25 games', t => t.total >= 25);
  add('Milestones', 'n50', 'Half Century', '5️⃣', 'silver', 'Finish 50 games', t => t.total >= 50);
  add('Milestones', 'n100', 'Centurion', '💯', 'gold', 'Finish 100 games', t => t.total >= 100);
  add('Milestones', 'fh1', 'Full House', '🏠', 'silver', 'Finish all six games in one day', t => t.fullHouse >= 1);
  add('Milestones', 'fh3', 'Treble Full House', '🏘️', 'gold', 'Finish all six games on 3 different days', t => t.fullHouse >= 3);
  add('Specials', 'fast', 'Speed Demon', '⚡', 'special', 'Solve a crossword clean in under 2 minutes', t => t.fast >= 1);
  add('Specials', 'oneclub', 'One-club Wonder', '🎯', 'special', 'Name the Football Heritage player after one club only', t => t.first >= 1);
  add('Specials', 'xmas', 'Christmas Number One', '🎄', 'special', 'Finish a game on 25 December', t => t.days.some(d => md(d) === '12-25'));
  add('Specials', 'boxing', 'Boxing Day Fixture', '🥊', 'special', 'Finish a game on 26 December', t => t.days.some(d => md(d) === '12-26'));
  add('Specials', 'newyear', 'New Year Kick-off', '🎆', 'special', 'Finish a game on 1 January', t => t.days.some(d => md(d) === '01-01'));
  add('Specials', 'weekend', 'Weekend Warrior', '🏟️', 'special', 'Play on both a Saturday and the Sunday after', t => t.weekend >= 1);
  add('Specials', 'back', 'Welcome Back', '👋', 'special', 'Return after a week away', t => t.comeback >= 1);

  // Walk the saved days in order, keeping running totals, and note the first day each sticker's test passes.
  function compute() {
    const byDay = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), m = KEY_RE.exec(k); if (!m || m[2] < FROM) continue; const j = judge(m[1], localStorage.getItem(k)); if (j) (byDay[m[2]] = byDay[m[2]] || []).push({ kind: m[1], ...j }); } } catch (e) {}
    const days = Object.keys(byDay).sort();
    const t = { total: 0, kinds: {}, perf: {}, perfTotal: 0, best: 0, fullHouse: 0, fast: 0, first: 0, weekend: 0, comeback: 0, days: [] };
    GAMES.forEach(k => { t.kinds[k] = 0; t.perf[k] = 0; });
    const earned = {}; let run = 0, prev = null;
    for (const day of days) {
      const list = byDay[day].slice().sort((a, b) => (a.kind === 'Played') - (b.kind === 'Played'));
      // "Played" (a finished Drogba game without a saved score) counts as Drogba
      const kindsToday = new Set();
      for (const g of list) { const kind = g.kind === 'Played' ? 'Result' : g.kind; if (kindsToday.has(kind)) continue; kindsToday.add(kind); t.total++; t.kinds[kind]++; if (g.s === 'perfect') { t.perf[kind]++; t.perfTotal++; } if (g.fast) t.fast++; if (g.first) t.first++; }
      if (prev !== null) { const gap = dayNum(day) - dayNum(prev); run = gap === 1 ? run + 1 : 1; if (gap >= 8) t.comeback++; if (gap === 1 && new Date(day + 'T12:00:00Z').getUTCDay() === 0 && new Date(prev + 'T12:00:00Z').getUTCDay() === 6) t.weekend++; } else run = 1;
      t.best = Math.max(t.best, run);
      if (GAMES.every(k => kindsToday.has(k))) t.fullHouse++;
      t.days.push(day); prev = day;
      for (const s of S) if (!earned[s.id] && s.test(t)) earned[s.id] = day;
    }
    return S.map((s, i) => ({ no: i + 1, id: s.id, name: s.name, icon: s.icon, tier: s.tier, group: s.group, hint: s.hint, day: earned[s.id] || '' }));
  }

  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const count = () => compute().filter(s => s.day).length;
  function markSeen() { const ids = compute().filter(s => s.day).map(s => s.id); lsSet('fiqAlbumSeen', ids); lsSet('fiqAlbumToasted', ids); }

  // announce stickers earned since the last check (silently adopts whatever was already earned the first time this runs)
  let toastEl = null, toastT = null;
  function toast(list) {
    if (!list.length) return;
    if (!toastEl) {
      const st = document.createElement('style');
      st.textContent = '.stk-toast{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:250;max-width:420px;margin:0 auto;background:#121212;color:#fff;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:12px;font:600 15px/1.3 "Libre Franklin",system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)}.stk-toast[hidden]{display:none}.stk-toast .e{font-size:28px}.stk-toast b{display:block;font-weight:800}.stk-toast a{color:#f6c667;font-weight:800;margin-left:auto;white-space:nowrap}.stk-toast button{border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer;padding:0 4px}';
      document.head.appendChild(st);
      toastEl = document.createElement('div'); toastEl.className = 'stk-toast'; toastEl.setAttribute('role', 'status'); toastEl.hidden = true; document.body.appendChild(toastEl);
    }
    const first = list[0], more = list.length - 1;
    toastEl.innerHTML = '<span class="e" aria-hidden="true"></span><span><b></b><span class="n"></span></span><a href="/album.html">View album</a><button type="button" aria-label="Dismiss">×</button>';
    toastEl.querySelector('.e').textContent = first.icon; toastEl.querySelector('b').textContent = 'New sticker: ' + first.name;
    toastEl.querySelector('.n').textContent = more > 0 ? '+ ' + more + ' more in your album' : first.hint;
    toastEl.querySelector('button').onclick = () => { toastEl.hidden = true; };
    toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 6000);
  }
  function check() {
    const have = compute().filter(s => s.day), ids = have.map(s => s.id), told = lsGet('fiqAlbumToasted');
    if (!Array.isArray(told)) { lsSet('fiqAlbumToasted', ids); return; }
    const fresh = have.filter(s => !told.includes(s.id));
    if (fresh.length) { lsSet('fiqAlbumToasted', ids); toast(fresh); }
  }
  FIQ.stickers = { catalog: S, compute, count, markSeen, check, toast };

  if (!/\/album(\.html)?$/.test(location.pathname)) {
    // re-check shortly after any game result is saved, and once on load
    const raw = Storage.prototype.setItem;
    let t = null;
    Storage.prototype.setItem = function (k, v) { raw.apply(this, arguments); try { if (this === localStorage && KEY_RE.test(k)) { clearTimeout(t); t = setTimeout(check, 1800); } } catch (e) {} };
    const go = () => setTimeout(check, 600);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
