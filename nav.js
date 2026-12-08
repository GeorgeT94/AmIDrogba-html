// Shared menu bar for FootballIQquiz. Each game is its own page with its own puzzles, archive and saved progress.
(() => {
  const GAMES = [
    { href: '/', name: 'Am I … Drogba?', tag: 'Guess the player', on: p => p === '/' || p === '/index.html' },
    { href: '/crossbar.html', name: 'Crossbar', tag: 'Mini crossword', on: p => p.startsWith('/crossbar') },
    { href: '/riddle.html', name: 'Gaffer’s Riddle', tag: 'Cryptic clue', on: p => p.startsWith('/riddle') }
  ];
  if (!document.querySelector('link[href*="Fraunces"]') && !document.getElementById('fiqFonts')) {
    const l = document.createElement('link'); l.id = 'fiqFonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Libre+Franklin:wght@500;600;700;800&display=swap';
    document.head.appendChild(l);
  }
  const css = `
  .fiq-nav{position:sticky;top:0;z-index:40;background:#fff;border-bottom:1px solid #dcdcdc;font-family:'Libre Franklin',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
  .fiq-in{max-width:560px;margin:0 auto;padding:10px 16px 10px;display:flex;flex-direction:column;gap:10px}
  .fiq-brand{font-family:'Fraunces',Georgia,'Times New Roman',serif;font-weight:800;font-size:21px;letter-spacing:-.01em;color:#121212;text-decoration:none;line-height:1}
  .fiq-brand em{font-style:normal;background:#b7e4a0;padding:1px 7px;border-radius:6px;margin:0 1px}
  .fiq-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 2px}
  .fiq-tabs::-webkit-scrollbar{display:none}
  .fiq-tab{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1px;padding:7px 8px;border:1.5px solid #121212;border-radius:12px;color:#121212;text-decoration:none;background:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .fiq-tab b{font-weight:800;font-size:13px;line-height:1.15}
  .fiq-tab small{font-size:10.5px;font-weight:600;color:#6b6b66;line-height:1.15}
  .fiq-tab:hover{background:#f4f4f1}
  .fiq-tab.on{background:#121212;color:#fff}.fiq-tab.on small{color:#b7e4a0}
  .fiq-tab:focus-visible{outline:3px solid #121212;outline-offset:2px}
  @media (min-width:720px){.fiq-in{max-width:760px;flex-direction:row;align-items:center;justify-content:space-between}.fiq-tabs{margin:0;padding:0}.fiq-tab{flex:0 0 auto;padding:7px 12px}.fiq-tab b{font-size:14px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const path = location.pathname;
  const nav = document.createElement('header'); nav.className = 'fiq-nav';
  nav.innerHTML = `<div class="fiq-in"><a class="fiq-brand" href="/" aria-label="FootballIQquiz home">Football<em>IQ</em>quiz</a><nav class="fiq-tabs" aria-label="Games">${
    GAMES.map(g => `<a class="fiq-tab${g.on(path) ? ' on' : ''}" href="${g.href}"${g.on(path) ? ' aria-current="page"' : ''}><b>${g.name}</b><small>${g.tag}</small></a>`).join('')}</nav></div>`;
  document.body.insertBefore(nav, document.body.firstChild);
})();
