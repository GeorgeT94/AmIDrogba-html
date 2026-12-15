// Shared menu for The Daily Rondo: a sidebar on wide screens, a burger + slide-out drawer on phones.
// Each game is its own page with its own puzzles, archive and saved progress.
(() => {
  const GAMES = [
    { href: '/', name: 'All games', tag: 'Home', on: p => p === '/' || p === '/index.html' },
    { href: '/drogba.html', name: 'Am I … Drogba?', tag: 'Guess the player', on: p => p.startsWith('/drogba') },
    { href: '/longshots.html', name: 'Longshots', tag: 'Obscure players', on: p => p.startsWith('/longshots') },
    { href: '/corner.html', name: 'Cryptic Corner', tag: 'Cryptic clue', on: p => p.startsWith('/corner') },
    { href: '/trail.html', name: 'Football Heritage', tag: 'Career path', on: p => p.startsWith('/trail') },
    { href: '/anorak.html', name: 'Are You an Anorak?', tag: 'Hard trivia', on: p => p.startsWith('/anorak') },
    { href: '/higher.html', name: 'Highs and Lows', tag: 'Football stats', on: p => p.startsWith('/higher') },
    { href: '/stats.html', name: 'Leaderboard', tag: 'Scores & streaks', on: p => p.startsWith('/stats') }
  ];
  if (!document.querySelector('link[href*="Fraunces"]') && !document.getElementById('fiqFonts')) {
    const l = document.createElement('link'); l.id = 'fiqFonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Libre+Franklin:wght@500;600;700;800&display=swap';
    document.head.appendChild(l);
  }
  const css = `
  .fiq-bar,.fiq-side,.fiq-scrim{font-family:'Libre Franklin',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
  .fiq-bar{position:sticky;top:0;z-index:40;height:52px;display:flex;align-items:center;gap:12px;padding:0 12px;background:#fff;border-bottom:1px solid #dcdcdc}
  .fiq-burger{width:40px;height:40px;border:1.5px solid #121212;border-radius:10px;background:#fff;display:grid;place-content:center;gap:4px;padding:0;cursor:pointer}
  .fiq-burger i{display:block;width:18px;height:2px;background:#121212;border-radius:2px}
  .fiq-burger:focus-visible,.fiq-close:focus-visible,.fiq-tab:focus-visible{outline:3px solid #121212;outline-offset:2px}
  .fiq-brand{font-family:'Fraunces',Georgia,'Times New Roman',serif;font-weight:800;font-size:21px;letter-spacing:-.01em;color:#121212;text-decoration:none;line-height:1}
  .fiq-brand{display:inline-flex;align-items:center;gap:8px}.fiq-brand .fiq-mark{flex:none;display:block}
  .fiq-brand{white-space:nowrap;flex:none}.fiq-brand span{white-space:nowrap}
  @media(max-width:520px){.fiq-here{display:none}}
  .fiq-brand em{font-style:normal;background:#b7e4a0;padding:1px 7px;border-radius:6px;margin:0 1px}
  .fiq-here{margin-left:auto;font-size:12px;font-weight:700;color:#4a4a45;max-width:38%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .fiq-scrim{position:fixed;inset:0;z-index:58;background:rgba(18,18,18,.5);opacity:0;pointer-events:none;transition:opacity .2s}
  .fiq-open .fiq-scrim{opacity:1;pointer-events:auto}
  .fiq-side{position:fixed;top:0;left:0;bottom:0;z-index:60;width:min(300px,84vw);background:#fff;border-right:1px solid #dcdcdc;display:flex;flex-direction:column;gap:18px;padding:18px 16px;transform:translateX(-102%);transition:transform .22s ease;visibility:hidden;overflow-y:auto}
  .fiq-open .fiq-side{transform:none;visibility:visible;box-shadow:0 0 40px rgba(0,0,0,.25)}
  .fiq-sidehead{display:flex;align-items:center;justify-content:space-between}
  .fiq-close{display:none!important;width:36px;height:36px;border:0;background:transparent;font-size:26px;line-height:1;cursor:pointer;color:#121212;border-radius:8px}
  .fiq-tabs{display:flex;flex-direction:column;gap:8px}
  .fiq-tab{display:flex;flex-direction:column;gap:2px;padding:11px 14px;border:1.5px solid #121212;border-radius:12px;color:#121212;text-decoration:none;background:#fff}
  .fiq-tab b{font-weight:800;font-size:15px;line-height:1.15}
  .fiq-tab small{font-size:12px;font-weight:600;color:#6b6b66;line-height:1.15}
  .fiq-tab:hover{background:#f4f4f1}
  .fiq-tab.on{background:#121212;color:#fff}.fiq-tab.on small{color:#b7e4a0}
  .fiq-foot{margin-top:auto;font-size:12px;color:#6b6b66;line-height:1.4}
  .fiq-collapse{display:none;width:36px;height:36px;border:1.5px solid #121212;background:#fff;border-radius:10px;font-size:18px;line-height:1;cursor:pointer;color:#121212}
  .fiq-collapse:focus-visible{outline:3px solid #121212;outline-offset:2px}
  @media (min-width:900px){
    body.fiq-has{padding-left:260px}
    .fiq-bar,.fiq-scrim,.fiq-close{display:none}
    .fiq-collapse{display:block}
    .fiq-side{width:260px;transform:none;visibility:visible;z-index:30;box-shadow:none}
    body.fiq-has.fiq-collapsed{padding-left:0}
    .fiq-collapsed .fiq-bar{display:flex}
    .fiq-collapsed .fiq-side{transform:translateX(-102%);visibility:hidden;z-index:60}
    .fiq-collapsed.fiq-open .fiq-side{transform:none;visibility:visible;box-shadow:0 0 40px rgba(0,0,0,.25)}
    .fiq-collapsed .fiq-scrim{display:block}
    .fiq-collapsed.fiq-open .fiq-close{display:block}
    .fiq-collapsed .fiq-collapse{display:none}
    .fiq-collapsed.fiq-open .fiq-collapse{display:block}
  }
  @media (prefers-reduced-motion:reduce){.fiq-side,.fiq-scrim{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const path = location.pathname, cur = GAMES.find(g => g.on(path));
  const bar = document.createElement('header'); bar.className = 'fiq-bar';
  bar.innerHTML = `<button class="fiq-burger" id="fiqBurger" aria-label="Open games menu" aria-expanded="false" aria-controls="fiqSide"><i></i><i></i><i></i></button><a class="fiq-brand" href="/" aria-label="The Daily Rondo home"><svg class="fiq-mark" viewBox="0 0 64 64" width="26" height="26" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="21" fill="none" stroke="#121212" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/><g fill="#fffefa" stroke="#121212" stroke-width="3"><circle cx="32" cy="11" r="5.5"/><circle cx="52" cy="25.5" r="5.5"/><circle cx="44.4" cy="49" r="5.5"/><circle cx="19.6" cy="49" r="5.5"/><circle cx="12" cy="25.5" r="5.5"/></g><circle cx="32" cy="32" r="8.5" fill="#f6c667" stroke="#121212" stroke-width="3"/></svg><span>Daily <em>Rondo</em></span></a>${cur ? `<span class="fiq-here">${cur.name}</span>` : ''}`;
  const scrim = document.createElement('div'); scrim.className = 'fiq-scrim';
  const side = document.createElement('aside'); side.className = 'fiq-side'; side.id = 'fiqSide'; side.setAttribute('aria-label', 'Games');
  side.innerHTML = `<div class="fiq-sidehead"><a class="fiq-brand" href="/" aria-label="The Daily Rondo home"><svg class="fiq-mark" viewBox="0 0 64 64" width="26" height="26" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="21" fill="none" stroke="#121212" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/><g fill="#fffefa" stroke="#121212" stroke-width="3"><circle cx="32" cy="11" r="5.5"/><circle cx="52" cy="25.5" r="5.5"/><circle cx="44.4" cy="49" r="5.5"/><circle cx="19.6" cy="49" r="5.5"/><circle cx="12" cy="25.5" r="5.5"/></g><circle cx="32" cy="32" r="8.5" fill="#f6c667" stroke="#121212" stroke-width="3"/></svg><span>Daily <em>Rondo</em></span></a><button class="fiq-close" id="fiqClose" aria-label="Close menu">×</button><button class="fiq-collapse" id="fiqCollapse" aria-label="Collapse menu" aria-expanded="true" title="Collapse menu">‹</button></div><nav class="fiq-tabs">${
    GAMES.map(g => `<a class="fiq-tab${g.on(path) ? ' on' : ''}" href="${g.href}"${g.on(path) ? ' aria-current="page"' : ''}><b>${g.name}</b><small>${g.tag}</small></a>`).join('')}</nav><p class="fiq-foot">A new puzzle in every game each day. Each game keeps its own archive.</p>`;
  document.body.classList.add('fiq-has');
  try { if (localStorage.getItem('fiqCollapsed') === '1') document.body.classList.add('fiq-collapsed'); } catch (e) {}
  document.body.insertBefore(side, document.body.firstChild);
  document.body.insertBefore(scrim, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  const set = o => { document.body.classList.toggle('fiq-open', o); const b = document.getElementById('fiqBurger'); b.setAttribute('aria-expanded', String(o)); if (o) document.getElementById('fiqClose').focus(); else if (document.activeElement && side.contains(document.activeElement)) b.focus(); };
  const col = document.getElementById('fiqCollapse');
  const label = () => { const c = document.body.classList.contains('fiq-collapsed'); col.textContent = c ? '›' : '‹'; col.title = col.ariaLabel = c ? 'Keep menu open' : 'Collapse menu'; col.setAttribute('aria-expanded', String(!c)); };
  label();
  col.onclick = () => {
    const c = !document.body.classList.contains('fiq-collapsed');
    document.body.classList.toggle('fiq-collapsed', c);
    if (!c) document.body.classList.remove('fiq-open');
    try { localStorage.setItem('fiqCollapsed', c ? '1' : '0'); } catch (e) {}
    label(); if (c) document.getElementById('fiqBurger').focus();
  };
  document.getElementById('fiqBurger').onclick = () => set(true);
  document.getElementById('fiqClose').onclick = () => set(false);
  scrim.onclick = () => set(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('fiq-open')) set(false); });
})();
