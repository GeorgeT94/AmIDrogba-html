// Shared archive popup: every game shows its archive the same way (title, close button, bordered rows).
(function(){
  const css = `
  html body section.archive#archive{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;margin:0;border:0;border-radius:0;overflow:visible;max-width:none;width:auto;background:rgba(18,18,18,.5)}
  html body section.archive#archive[hidden]{display:none}
  html body .arch-card{position:relative;width:100%;max-width:440px;max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:#fffefa;border-radius:24px;padding:22px 20px 20px;box-shadow:0 18px 50px rgba(0,0,0,.25);text-align:left}
  html body .arch-card h2{font-family:'Fraunces',Georgia,serif;font-size:30px;font-weight:800;letter-spacing:-.01em;margin:0;padding:0;color:#121212}
  html body .arch-card .arch-lede{margin:6px 0 14px;color:#6b6b66;font-size:15px}
  html body .arch-x{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:0;background:#eef2e4;color:#121212;font-size:22px;line-height:1;cursor:pointer}
  html body .arch-card ul{list-style:none;margin:0;padding:0;max-height:none;overflow:auto;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:6px}
  html body .arch-card li a{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:1.5px solid #121212;border-radius:14px;color:#121212;text-decoration:none;font-size:16px;background:#fff}
  html body .arch-card li a:hover{background:#f4f8ea}
  html body .arch-card li a.cur{background:#b7e4a0}
  html body .arch-card li a b,html body .arch-card li a .ttl{display:block;font-weight:800}
  html body .arch-card .dt{display:block;font-size:13px;color:#6b6b66;margin-top:1px;font-weight:400}
  html body .arch-card .st{font-size:13px;font-weight:700;color:#6b6b66;margin-left:auto}
  html body .arch-card .st.good{color:#1f7a3f}html body .arch-card .st.prog{color:#a56a00}
  html body .arch-close{margin-top:16px;align-self:flex-start;min-height:50px;padding:0 28px;border:0;border-radius:999px;background:#121212;color:#fff;font:700 16px 'Libre Franklin',system-ui,sans-serif;cursor:pointer}
  html body .arch-card .dr-note{padding:12px;color:#6b6b66;text-align:center}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const init = () => {
  const sec = document.getElementById('archive');
  if (!sec || sec.querySelector('.arch-card')) return;
  const card = document.createElement('div'); card.className = 'arch-card'; card.setAttribute('role','dialog'); card.setAttribute('aria-modal','true'); card.setAttribute('aria-label','Archive');
  const h = sec.querySelector('h2') || Object.assign(document.createElement('h2'), {textContent:'Archive'});
  const lede = Object.assign(document.createElement('p'), {className:'arch-lede', textContent:'Replay any earlier game.'});
  const ul = sec.querySelector('ul');
  const x = Object.assign(document.createElement('button'), {className:'arch-x', type:'button', innerHTML:'&times;'}); x.setAttribute('aria-label','Close archive');
  const c = Object.assign(document.createElement('button'), {className:'arch-close', type:'button', textContent:'Close'});
  card.append(x, h, lede, ul, c); sec.textContent = ''; sec.appendChild(card);
  const close = () => { sec.hidden = true; const b = document.getElementById('archBtn'); if (b) b.setAttribute('aria-expanded','false'); };
  x.onclick = c.onclick = close;
  sec.addEventListener('click', e => { if (e.target === sec) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sec.hidden) close(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
