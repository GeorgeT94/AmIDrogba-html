// The Daily Rondo accounts (Supabase). Loaded on every page after nav.js.
// - Email magic-link sign-in. Playing without an account still works exactly as before.
// - When signed in: saved game state syncs across devices (public.saves) and finished games are
//   recorded (public.results) for streaks, stats and leaderboards.
// Tables: profiles, saves, results (see supabase/schema.sql).
(() => {
  const SB_SRC = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  const GAME = { Result: 'drogba', CW: 'crossbar', Cryptic: 'corner', Trail: 'trail', Anorak: 'anorak', Higher: 'higher', Deep: 'deep' };
  const GAME_NAMES = { drogba: 'Am I … Drogba?', crossbar: 'Crossbar Challenge', corner: 'Cryptic Corner', trail: 'Football Heritage', anorak: 'Are You an Anorak?', higher: 'Highs and Lows', deep: 'Longshots' };
  const AUTO_NAME = /^fan[0-9a-f]{6}$/;   // placeholder given by the database trigger until the player chooses
  const KEY_RE = /^amiDrogba([A-Za-z]+):(\d{4}-\d{2}-\d{2})$/;
  const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, Math.round(n)));
  const cnt = v => Array.isArray(v) ? v.length : (+v || 0);
  const rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem;

  const FIQ = window.FIQ = Object.assign(window.FIQ || {}, { sb: null, user: null, profile: null, token: null, access: null, entitled() { if (!this.sb || !this.access) return true; return this.access.status === 'trial' || this.access.status === 'subscribed'; }, GAME_NAMES, listeners: [], onChange(fn) { this.listeners.push(fn); } });
  const settleAuth0 = window.__fiqSettle || (() => {});
  // Until the saved session has been checked we don't know whether the player is signed in, so the account box shows a quiet placeholder instead of guessing "signed out".
  let authKnown = false;
  const settleAuth = () => { authKnown = true; try { renderAcct(); } catch (e) {} settleAuth0(); };
  const maybeSignedIn = () => { try { return !!localStorage.getItem('fiq-auth') || /[?&]token_hash=/.test(location.search); } catch (e) { return false; } };
  let resolveReady; FIQ.ready = new Promise(r => { resolveReady = r; });

  const emit = () => FIQ.listeners.forEach(fn => { try { fn(FIQ); } catch (e) {} });

  // ---- what counts as finished, and how many points (0-100) a finished game earns ----
  function isDone(kind, val) {
    if (kind === 'Played' || kind === 'Result') return true;
    if (kind === 'Progress') return false;
    const d = J(val); if (!d) return false;
    if (kind === 'Anorak') return Array.isArray(d.res) && d.res.length >= 3;
    if (kind === 'Higher') return Array.isArray(d.res) && d.res.length >= 5;
    if (kind === 'Deep') return Array.isArray(d.res) && d.res.length >= 3;
    return !!d.done;
  }
  function toResult(kind, val) {
    const game = GAME[kind]; if (!game) return null;
    const d = J(val); if (!d || !isDone(kind, val)) return null;
    if (kind === 'Result') { const won = !!d.won; return { game, won, points: won ? clamp((+d.score || 100) - 30, 20, 100) : 0, detail: { score: d.score, questions: d.questions, guesses: d.acc } }; }
    if (kind === 'CW') { const won = !d.wasRevealed; return { game, won, points: won ? clamp(100 - 5 * (d.checks || 0) - Math.floor((d.elapsed || 0) / 30), 40, 100) : 0, detail: { seconds: d.elapsed, checks: d.checks } }; }
    if (kind === 'Cryptic') { const won = !d.revealed; return { game, won, points: won ? clamp(100 - 10 * (cnt(d.hints) + cnt(d.parts)) - 5 * Math.max(0, cnt(d.tries) - 1), 40, 100) : 0, detail: { hints: cnt(d.hints) + cnt(d.parts), tries: cnt(d.tries) } }; }
    if (kind === 'Trail') { const won = d.result === 'solved'; return { game, won, points: won ? clamp(100 - 10 * cnt(d.hints) - 10 * cnt(d.wrong), 30, 100) : 0, detail: { hints: cnt(d.hints), wrong: cnt(d.wrong) } }; }
    if (kind === 'Anorak') { const c = d.res.filter(r => r && r.correct).length; return { game, won: c >= 2, points: Math.round(c * 100 / 3), detail: { correct: c } }; }
    if (kind === 'Deep') { const t = d.res.reduce((a, r) => a + (+r.pts || 0), 0); return { game, won: t >= 180, points: clamp(Math.round(t / 3), 0, 100), detail: { total: t } }; }
    if (kind === 'Higher') { const c = d.res.filter(r => r && r.correct).length; return { game, won: c >= 3, points: c * 20, detail: { correct: c } }; }
    return null;
  }

  // ---- Supabase plumbing ----
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const localKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (KEY_RE.test(k)) out.push(k); } } catch (e) {} return out; };
  let queue = new Set(), timer = null;
  function queueKey(k) { if (!FIQ.user) return; queue.add(k); clearTimeout(timer); timer = setTimeout(flush, 1800); }
  async function flush() {
    if (!FIQ.user || !queue.size) return;
    const keys = [...queue]; queue = new Set();
    const uid = FIQ.user.id, up = [], del = [], res = [];
    for (const k of keys) {
      const v = localStorage.getItem(k);
      if (v == null) { del.push(k); continue; }
      up.push({ user_id: uid, key: k, value: v, updated_at: new Date().toISOString() });
      const m = KEY_RE.exec(k), r = m && toResult(m[1], v);
      if (r) res.push({ user_id: uid, day: m[2], ...r });
    }
    try {
      if (up.length) await FIQ.sb.from('saves').upsert(up, { onConflict: 'user_id,key' });
      if (del.length) await FIQ.sb.from('saves').delete().eq('user_id', uid).in('key', del);
      if (res.length) await FIQ.sb.from('results').upsert(res, { onConflict: 'user_id,game,day' });
    } catch (e) { keys.forEach(k => queue.add(k)); }
  }
  // watch game saves made by the pages
  Storage.prototype.setItem = function (k, v) { rawSet.call(this, k, v); if (this === localStorage && KEY_RE.test(k)) queueKey(k); };
  Storage.prototype.removeItem = function (k) { rawRemove.call(this, k); if (this === localStorage && KEY_RE.test(k)) queueKey(k); };

  async function pull() {
    const { data, error } = await FIQ.sb.from('saves').select('key,value');
    if (error) return;
    const remote = new Map((data || []).map(r => [r.key, r.value]));
    let changed = false;
    for (const [k, rv] of remote) {
      const kind = KEY_RE.exec(k)[1], lv = localStorage.getItem(k);
      if (lv == null) { rawSet.call(localStorage, k, rv); changed = true; }
      else if (lv !== rv) {
        if (isDone(kind, rv) && !isDone(kind, lv)) { rawSet.call(localStorage, k, rv); changed = true; }
        else queue.add(k);
      }
    }
    localKeys().forEach(k => { if (!remote.has(k)) queue.add(k); });   // device-only progress goes up (also records results)
    await flush();
    let did = false; try { did = sessionStorage.getItem('fiqSynced') === '1'; } catch (e) {}
    if (changed && !did) { try { sessionStorage.setItem('fiqSynced', '1'); } catch (e) {} location.reload(); }
  }
  async function loadAccess() {
    try { const { data } = await FIQ.sb.rpc('my_access'); FIQ.access = data || { status: 'anon' }; } catch (e) { FIQ.access = null; }
  }
  async function loadProfile() {   // the row is created by a database trigger when the account is created
    for (let i = 0; i < 4 && !FIQ.profile; i++) {
      const { data } = await FIQ.sb.from('profiles').select('username').eq('user_id', FIQ.user.id).maybeSingle();
      if (data) FIQ.profile = data; else await new Promise(r => setTimeout(r, 500));
    }
  }
  FIQ.setUsername = async name => {
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return 'Use 3–20 letters, numbers or underscores.';
    if (AUTO_NAME.test(name)) return 'Please pick a different name.';
    const { error } = await FIQ.sb.from('profiles').update({ username: name }).eq('user_id', FIQ.user.id);
    if (error) return error.code === '23505' ? 'That username is taken.' : 'Couldn’t save that. Try again.';
    FIQ.profile = { username: name }; renderAcct(); emit(); return '';
  };
  FIQ.signOut = async () => { try { sessionStorage.removeItem('fiqSynced'); } catch (e) {} await flush(); await FIQ.sb.auth.signOut(); };

  // ---- UI ----
  const css = `
  .fiq-acct{display:flex;flex-direction:column;gap:8px;padding:12px;border:1.5px solid #121212;border-radius:14px;background:#e9f5c9;font-family:'Libre Franklin',system-ui,sans-serif}
  .fiq-acct b{font-size:14px;font-weight:800;line-height:1.2;word-break:break-word}.fiq-acct small{font-size:12px;color:#4a4a45;line-height:1.35}
  .fiq-acct .row{display:flex;gap:8px;flex-wrap:wrap}
  .fiq-acct .sk{display:block;border-radius:8px;background:rgba(18,18,18,.1)}.fiq-acct .sk.w1{height:15px;width:55%}.fiq-acct .sk.w2{height:11px;width:90%;margin-top:2px}.fiq-acct .sk.btn{height:34px;width:84px;border-radius:999px}
  .fiq-alb{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border:1.5px solid #121212;border-radius:14px;background:#fff;color:#121212;text-decoration:none;font-family:'Libre Franklin',system-ui,sans-serif;font-weight:800;font-size:14px}.fiq-alb:hover{background:#f4f4f1}.fiq-alb small{display:block;font-weight:600;font-size:12px;color:#4a4a45}.fiq-alb .e{font-size:22px}.fiq-alb:focus-visible{outline:3px solid #121212;outline-offset:2px}
  .fiq-btn{font:700 14px 'Libre Franklin',system-ui,sans-serif;min-height:40px;padding:0 16px;border-radius:999px;border:1.5px solid #121212;background:#fff;color:#121212;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .fiq-btn.solid{background:#121212;color:#fff}
  .fiq-btn:focus-visible,.fiq-in:focus-visible{outline:3px solid #121212;outline-offset:2px}
  .fiq-modal{position:fixed;inset:0;z-index:400;background:rgba(18,18,18,.5);display:none;align-items:center;justify-content:center;padding:16px}
  .fiq-modal.open{display:flex}
  .fiq-card{background:#fff;border-radius:24px;padding:26px 22px 22px;width:100%;max-width:380px;font-family:'Libre Franklin',system-ui,sans-serif;position:relative}
  .fiq-card h2{font-family:'Fraunces',Georgia,serif;font-weight:800;font-size:28px;line-height:1.1;margin:0 0 8px}
  .fiq-card p{margin:0 0 16px;color:#6b6b66;font-size:15px;line-height:1.45}
  .fiq-in{width:100%;min-height:52px;border:1.5px solid #121212;border-radius:14px;padding:0 16px;font:500 17px 'Libre Franklin',system-ui,sans-serif;margin-bottom:12px}
  .fiq-card .fiq-btn{width:100%;min-height:52px;font-size:17px}
  .fiq-gbtn{width:100%;min-height:52px;display:flex;align-items:center;justify-content:center;gap:12px;border:1px solid #747775;border-radius:999px;background:#fff;color:#1f1f1f;font:500 16px/1 'Roboto','Libre Franklin',system-ui,sans-serif;cursor:pointer;margin-bottom:14px;transition:background .15s,box-shadow .15s}
  .fiq-gbtn:hover{background:#f6f8fa;box-shadow:0 1px 3px rgba(60,64,67,.3)}.fiq-gbtn:focus-visible{outline:3px solid #121212;outline-offset:2px}.fiq-gbtn[disabled]{opacity:.6;cursor:default}
  .fiq-or{display:flex;align-items:center;gap:12px;color:#6b6b66;font-size:13px;margin:0 0 14px}.fiq-or:before,.fiq-or:after{content:'';flex:1;height:1px;background:#d9d9d2}
  .fiq-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;background:transparent;font-size:26px;cursor:pointer}
  a.fiq-locked{opacity:.8}.fiq-lock{flex:none;display:inline-flex;align-items:center;margin-left:8px;color:#121212}.fiq-lock svg{width:16px;height:16px}
  .fiq-msg{min-height:20px;font-size:14px;margin:10px 0 0;color:#6b6b66}.fiq-msg.bad{color:#b3261e}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const modal = document.createElement('div'); modal.className = 'fiq-modal'; modal.id = 'fiqModal';
  modal.innerHTML = `<div class="fiq-card" role="dialog" aria-modal="true" aria-labelledby="fiqMT"><button class="fiq-x" type="button" aria-label="Close" id="fiqMX">×</button><h2 id="fiqMT">Sign in</h2><p id="fiqMP">Save your progress and streaks, and pick up on any device. No password needed.</p><div id="fiqAlt"><button class="fiq-gbtn" type="button" id="fiqGoogle"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.28-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 0 0 0 24c0 3.87.92 7.52 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Continue with Google</span></button><div class="fiq-or"><span>or use email</span></div></div><form id="fiqForm"><input class="fiq-in" id="fiqEmail" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" required aria-label="Email address"><button class="fiq-btn solid" type="submit" id="fiqSend">Email me a link</button></form><div class="fiq-msg" id="fiqMsg" role="status" aria-live="polite"></div></div>`;
  document.body.appendChild(modal);
  const nm = document.createElement('div'); nm.className = 'fiq-modal'; nm.id = 'fiqName';
  nm.innerHTML = `<div class="fiq-card" role="dialog" aria-modal="true" aria-labelledby="fiqNT"><h2 id="fiqNT">Choose a username</h2><p>This is the name other players will see on the leaderboards.</p><form id="fiqNameForm"><input class="fiq-in" id="fiqNameIn" type="text" maxlength="20" autocomplete="nickname" spellcheck="false" autocapitalize="off" placeholder="e.g. Gaffer_9" required aria-label="Username"><button class="fiq-btn solid" type="submit" id="fiqNameBtn">Save and play</button></form><div class="fiq-msg" id="fiqNameMsg" role="status" aria-live="polite">3–20 letters, numbers or underscores.</div><button class="fiq-btn" type="button" id="fiqNameOut" style="margin-top:10px;min-height:40px;font-size:14px;border-color:transparent;color:#6b6b66">Sign out</button></div>`;
  document.body.appendChild(nm);
  const pw = document.createElement('div'); pw.className = 'fiq-modal'; pw.id = 'fiqPaywall';
  pw.innerHTML = `<div class="fiq-card" role="dialog" aria-modal="true" aria-labelledby="fiqPT"><button class="fiq-x" type="button" aria-label="Close" id="fiqPX">×</button><h2 id="fiqPT"></h2><p id="fiqPP"></p><button class="fiq-btn solid" type="button" id="fiqPA"></button><button class="fiq-btn" type="button" id="fiqPB" style="margin-top:10px;min-height:44px;font-size:15px;border-color:transparent;color:#6b6b66"></button></div>`;
  document.body.appendChild(pw);
  const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-label="Locked"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  const onArchiveDay = () => /[?&]day=/.test(location.search);
  const closePaywall = () => { pw.classList.remove('open'); if (onArchiveDay() && !FIQ.entitled()) location.href = location.pathname; };
  FIQ.showPaywall = reason => {
    const T = pw.querySelector('#fiqPT'), P = pw.querySelector('#fiqPP'), A = pw.querySelector('#fiqPA'), B = pw.querySelector('#fiqPB');
    if (!FIQ.user || reason === 'signin') {
      T.textContent = 'Unlock the archive'; P.textContent = 'Play every past puzzle in every game with Daily Rondo Plus. Create a free account to start your 7-day free trial.';
      A.textContent = 'Start free trial'; A.onclick = () => { pw.classList.remove('open'); openModal(); }; B.textContent = 'Not now'; B.hidden = false;
    } else {
      T.textContent = 'Your free trial has ended'; P.textContent = 'The archive is part of Daily Rondo Plus. Subscriptions are launching soon, and you’ll be able to subscribe right here.';
      A.textContent = 'Got it'; A.onclick = closePaywall; B.hidden = true;
    }
    B.onclick = closePaywall; document.body.classList.remove('fiq-open'); pw.classList.add('open'); A.focus();
  };
  pw.querySelector('#fiqPX').onclick = closePaywall; pw.addEventListener('click', e => { if (e.target === pw) closePaywall(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pw.classList.contains('open')) closePaywall(); });
  function refreshLocks() {
    if (!FIQ.sb) return;
    const ok = FIQ.entitled();
    document.querySelectorAll('.archive a[href*="day="], .archive-modal a[href*="day="]').forEach(a => {
      a.classList.toggle('fiq-locked', !ok);
      let b = a.querySelector('.fiq-lock');
      if (!ok && !b) { b = document.createElement('span'); b.className = 'fiq-lock'; b.innerHTML = LOCK; a.appendChild(b); }
      if (ok && b) b.remove();
    });
  }
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a.fiq-locked'); if (a) { e.preventDefault(); e.stopPropagation(); FIQ.showPaywall(FIQ.user ? 'expired' : 'signin'); } }, true);
  let lockTimer; new MutationObserver(() => { clearTimeout(lockTimer); lockTimer = setTimeout(refreshLocks, 30); }).observe(document.documentElement, { childList: true, subtree: true });
  const $ = id => document.getElementById(id);
  const openModal = () => { document.body.classList.remove('fiq-open'); modal.classList.add('open'); $('fiqEmail').focus(); };
  const closeModal = () => modal.classList.remove('open');
  $('fiqMX').onclick = closeModal; modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
  $('fiqGoogle').onclick = async () => {
    const btn = $('fiqGoogle'), msg = $('fiqMsg'); btn.disabled = true; msg.className = 'fiq-msg'; msg.textContent = '';
    const { error } = await FIQ.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
    if (error) { btn.disabled = false; msg.className = 'fiq-msg bad'; msg.textContent = 'Couldn’t start Google sign-in. Try the email link instead.'; }
  };
  $('fiqForm').onsubmit = async e => {
    e.preventDefault(); const email = $('fiqEmail').value.trim(), msg = $('fiqMsg'), btn = $('fiqSend');
    btn.disabled = true; msg.className = 'fiq-msg'; msg.textContent = 'Sending…';
    const { error } = await FIQ.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split('#')[0] } });
    btn.disabled = false;
    if (error) { msg.className = 'fiq-msg bad'; msg.textContent = /rate|seconds/i.test(error.message) ? 'Please wait a minute before asking for another link.' : 'Couldn’t send the link. Check the address and try again.'; return; }
    $('fiqMT').textContent = 'Check your email'; $('fiqMP').textContent = `We sent a sign-in link to ${email}. Open it on this device to finish.`; $('fiqForm').hidden = true; $('fiqAlt').hidden = true; msg.textContent = '';
  };

  $('fiqNameForm').onsubmit = async e => {
    e.preventDefault(); const msg = $('fiqNameMsg'), btn = $('fiqNameBtn');
    btn.disabled = true; msg.className = 'fiq-msg'; msg.textContent = 'Saving…';
    const err = await FIQ.setUsername($('fiqNameIn').value.trim());
    btn.disabled = false;
    if (err) { msg.className = 'fiq-msg bad'; msg.textContent = err; return; }
    nm.classList.remove('open');
  };
  $('fiqNameOut').onclick = () => { nm.classList.remove('open'); FIQ.signOut(); };
  const needName = () => { if (FIQ.profile && AUTO_NAME.test(FIQ.profile.username)) { document.body.classList.remove('fiq-open'); nm.classList.add('open'); $('fiqNameIn').focus(); } };

  let acct = null;
  function renderAcct() {
    if (!acct) return;
    if (!authKnown && maybeSignedIn()) { acct.innerHTML = '<span class="sk w1"></span><span class="sk w2"></span><div class="row"><span class="sk btn"></span><span class="sk btn"></span></div>'; return; }
    const u = FIQ.user, a = FIQ.access;
    const left = a && a.trial_ends ? Math.max(0, Math.ceil((Date.parse(a.trial_ends) - Date.now()) / 86400000)) : 0;
    const plan = !a ? 'Signed in · progress syncs across devices' : a.status === 'subscribed' ? 'Daily Rondo Plus · archive unlocked' : a.status === 'trial' ? `Free trial: ${left} day${left === 1 ? '' : 's'} left · archive unlocked` : 'Free trial ended · archive locked';
    acct.innerHTML = u
      ? `<b>${esc(FIQ.profile ? FIQ.profile.username : u.email)}</b><small>${plan}</small><div class="row"><a class="fiq-btn solid" href="/stats.html">Leaderboard</a><button class="fiq-btn" type="button" id="fiqOut">Sign out</button></div>`
      : `<b>Save your progress</b><small>Create an account for a 7-day free trial of the archive, plus streaks and leaderboards.</small><div class="row"><button class="fiq-btn solid" type="button" id="fiqIn">Sign in</button><a class="fiq-btn" href="/stats.html">Leaderboards</a></div>`;
    syncLb();
    const i = $('fiqIn'), o = $('fiqOut');
    if (i) i.onclick = openModal;
    if (o) o.onclick = () => FIQ.signOut();
  }
  // Leaderboard links are for signed-in players. Signed-out players get "Sign in to view the leaderboard", and
  // signing in uploads the scores saved on this device (including today's), so they appear straight away.
  function syncLb() {
    document.querySelectorAll('.lblink, #lbBtn, #rsLb').forEach(el => {
      if (!el.dataset.lb) { const h = el.getAttribute('href'); if (h && h !== '#') el.dataset.lb = h; }
      if (!el.dataset.lbText) el.dataset.lbText = el.textContent;
      const modalLink = el.id === 'lbBtn' || el.id === 'rsLb';
      if (!authKnown && maybeSignedIn()) { el.style.visibility = 'hidden'; return; }
      el.style.visibility = '';
      if (authKnown && !FIQ.sb) { if (modalLink) el.hidden = true; return; }   // accounts not switched on
      if (modalLink && FIQ.sb) el.hidden = false;
      if (FIQ.user) { el.textContent = el.dataset.lbText; el.setAttribute('href', el.dataset.lb || '/stats.html'); el.removeAttribute('data-signin'); }
      else { el.textContent = 'Sign in to view the leaderboard'; el.setAttribute('href', '#'); el.setAttribute('data-signin', '1'); }
    });
  }
  FIQ.syncLb = syncLb;
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-signin]'); if (a) { e.preventDefault(); openModal(); } });
  function mountAcct() {
    const foot = document.querySelector('#fiqSide .fiq-foot'); if (!foot || acct) return;
    acct = document.createElement('div'); acct.className = 'fiq-acct'; foot.parentNode.insertBefore(acct, document.querySelector('#fiqSide .fiq-alb') || foot); renderAcct();

  }
  // the sticker album link sits under the player info and does not depend on accounts being switched on
  function mountAlb() {
    const foot = document.querySelector('#fiqSide .fiq-foot'); if (!foot || document.querySelector('#fiqSide .fiq-alb')) return;
    const alb = document.createElement('a'); alb.className = 'fiq-alb'; alb.href = '/album.html'; alb.innerHTML = '<span>Sticker album<small></small></span>';
    foot.parentNode.insertBefore(alb, foot);
    const upd = () => { try { alb.querySelector('small').textContent = FIQ.stickers.count() + ' of ' + FIQ.stickers.catalog.length + ' collected'; } catch (e) {} };
    setTimeout(upd, 0); window.addEventListener('pageshow', upd); window.addEventListener('storage', upd);
  }
  mountAlb();
  mountAcct();
  FIQ.openSignIn = openModal;

  // ---- start ----
  (async () => {
    try {
      const cfg = await (await fetch('/api/config', { cache: 'no-store' })).json();
      if (!cfg.url || !cfg.anonKey) { if (acct) { acct.remove(); acct = null; } settleAuth(); return resolveReady(FIQ); }          // not configured: stay silent
      await loadScript(SB_SRC);
      FIQ.sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storageKey: 'fiq-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      mountAcct();
      document.querySelectorAll('.lblink').forEach(l => { l.hidden = false; });
      const onUser = async user => {
        if (user && FIQ.user && FIQ.user.id === user.id && FIQ.profile) return;   // token refresh / tab refocus
        FIQ.user = user || null; FIQ.profile = null;
        FIQ.access = user ? null : { status: 'anon' };
        if (user) { try { await loadProfile(); await loadAccess(); await pull(); } catch (e) {} }
        renderAcct(); emit(); refreshLocks(); settleAuth(); if (user) needName();
      };
      FIQ.sb.auth.onAuthStateChange((ev, session) => { FIQ.token = session ? session.access_token : null; if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT' || ev === 'INITIAL_SESSION') { if (ev === 'SIGNED_IN' && modal.classList.contains('open')) closeModal(); setTimeout(() => onUser(session && session.user), 0); } });
      // Sign-in links in our emails point at this site (?token_hash=…&type=email) instead of the Supabase address.
      // Swap that one-time code for a session here, then tidy the URL.
      try {
        const q = new URLSearchParams(location.search), th = q.get('token_hash');
        if (th) {
          const type = q.get('type') || 'email';
          const { error } = await FIQ.sb.auth.verifyOtp({ token_hash: th, type });
          q.delete('token_hash'); q.delete('type');
          history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
          if (error) setTimeout(() => { openModal(); $('fiqMT').textContent = 'That link has expired'; $('fiqMP').textContent = 'Sign-in links work once and expire quickly. Request a new one below.'; }, 300);
        }
      } catch (e) { /* fall through: the games keep working signed out */ }
      const { data } = await FIQ.sb.auth.getSession();
      FIQ.token = data.session ? data.session.access_token : null;
      if (!data.session) { FIQ.access = { status: 'anon' }; renderAcct(); emit(); refreshLocks(); settleAuth(); }
    } catch (e) { settleAuth(); /* offline or blocked: the games keep working locally */ }
    resolveReady(FIQ);
  })();
  addEventListener('pagehide', () => { if (FIQ.user && queue.size) flush(); });
})();
