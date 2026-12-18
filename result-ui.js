// Shared "your result" popup for every game: a shareable summary, a link to the leaderboard and a way back into the finished game.
// FIQ.showResult({ game: 'anorak', name: 'Are You an Anorak?', text: '<share text>', onReview: fn, reviewLabel?: 'Review the game' })
(() => {
  const FIQ = window.FIQ = window.FIQ || {};
  let root = null, lastFocus = null;
  const css = `
.rs-back{position:fixed;inset:0;z-index:300;background:rgba(18,18,18,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Libre Franklin',system-ui,sans-serif}
.rs-back[hidden]{display:none}
.rs-box{position:relative;background:#fff;color:#121212;width:100%;max-width:480px;border-radius:22px;padding:22px 18px 20px;max-height:calc(100dvh - 32px);overflow:auto}
.rs-x{position:absolute;top:10px;right:12px;width:40px;height:40px;border:0;background:transparent;font-size:28px;line-height:1;cursor:pointer;color:#121212;border-radius:50%}
.rs-x:hover{background:#f4f4f1}
.rs-k{margin:0 0 2px;font-weight:700;font-size:13px;color:#6b6b66}
.rs-h{font-family:'Fraunces',Georgia,serif;font-weight:800;font-size:26px;line-height:1.1;margin:0 40px 14px 0;letter-spacing:-.01em}
.rs-card{background:#b7e4a0;border-radius:14px;padding:16px;margin:0 0 14px;white-space:pre-wrap;word-break:break-word;font-size:17px;line-height:1.45;font-weight:600}
.rs-row{display:flex;flex-direction:column;gap:10px}
.rs-b{min-height:52px;border-radius:999px;border:2px solid #121212;background:#fff;color:#121212;font:inherit;font-weight:800;font-size:16px;cursor:pointer;padding:0 18px;display:flex;align-items:center;justify-content:center;text-decoration:none}
.rs-b:hover{background:#f4f4f1}.rs-b.solid{background:#121212;color:#fff}.rs-b.solid:hover{background:#333}
.rs-b:focus-visible,.rs-x:focus-visible{outline:3px solid #121212;outline-offset:2px}
.rs-lb{margin-top:2px}`;
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'rs-back'; root.hidden = true;
    root.innerHTML = '<div class="rs-box" role="dialog" aria-modal="true" aria-labelledby="rsH"><button class="rs-x" type="button" aria-label="Close">×</button><p class="rs-k">Your result</p><h2 class="rs-h" id="rsH"></h2><div class="rs-card" id="rsCard"></div><div class="rs-row"><button class="rs-b solid" id="rsCopy" type="button">Copy result</button><button class="rs-b" id="rsShare" type="button" hidden>Share</button><a class="rs-b" id="rsLb" href="/stats.html">View leaderboard</a><button class="rs-b" id="rsReview" type="button">Review the game</button></div></div>';
    document.body.appendChild(root);
    root.addEventListener('click', e => { if (e.target === root || e.target.closest('.rs-x')) close(); });
    document.addEventListener('keydown', e => { if (!root.hidden && e.key === 'Escape') close(); });
  }
  // Browsers (iOS especially) only let audio start after a tap, so unlock it on the first touch, click or key press of any game.
  const unlock = () => { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = FIQ._ac || (FIQ._ac = new AC()); if (c.state === 'suspended') c.resume(); } catch (e) {} };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  // A short stadium fanfare for a win, synthesised in the browser (no audio files). Stays silent if audio is blocked or the player set localStorage fiqMute=1.
  FIQ.winSound = () => {
    try {
      try { if (localStorage.getItem('fiqMute') === '1') return; } catch (e) {}
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = FIQ._ac || (FIQ._ac = new AC()); if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + 0.02, out = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 3200; out.gain.value = 0.09; out.connect(lp); lp.connect(ctx.destination);
      // Fanfare: three short blasts on G4, then a held C major chord.
      [[392, 0, 0.12], [392, 0.14, 0.12], [392, 0.28, 0.12], [523.25, 0.42, 0.5], [659.25, 0.42, 0.5], [783.99, 0.42, 0.5]].forEach(([f, dt, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + dt;
        o.type = 'square'; o.frequency.value = f; o.connect(g); g.connect(out);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.start(t); o.stop(t + d + 0.03);
      });
    } catch (e) {}
  };
  // A short burst of confetti for a win. Skipped for people who prefer reduced motion.
  FIQ.confetti = () => {
    FIQ.winSound();
    try {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!document.getElementById('fiqConfCss')) {
        const s = document.createElement('style'); s.id = 'fiqConfCss';
        s.textContent = '.fiq-conf{position:fixed;inset:0;z-index:500;pointer-events:none;overflow:hidden}.fiq-conf i{position:absolute;top:-16px;width:9px;height:14px;border-radius:2px;opacity:.95;animation:fiqConf var(--d) cubic-bezier(.2,.6,.4,1) forwards}@keyframes fiqConf{to{transform:translate3d(var(--x),105vh,0) rotate(var(--r));opacity:.9}}';
        document.head.appendChild(s);
      }
      const box = document.createElement('div'); box.className = 'fiq-conf'; box.setAttribute('aria-hidden', 'true');
      const cols = ['#f6c667', '#3f9b5a', '#b7e4a0', '#d4513f', '#fffefa', '#1f4d33'];
      for (let n = 0; n < 90; n++) {
        const e = document.createElement('i');
        e.style.cssText = 'left:' + (Math.random() * 100) + '%;background:' + cols[n % cols.length] + ';--x:' + ((Math.random() - .5) * 240) + 'px;--r:' + (360 + Math.random() * 720) + 'deg;--d:' + (1.8 + Math.random() * 1.6) + 's;animation-delay:' + (Math.random() * .5) + 's';
        box.appendChild(e);
      }
      document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
    } catch (e) {}
  };
  function close() { if (!root) return; root.hidden = true; document.body.style.overflow = ''; try { lastFocus && lastFocus.focus(); } catch (e) {} }
  FIQ.showResult = o => {
    if (!root) build();
    const url = /^https?:$/.test(location.protocol) ? location.href.split('?')[0].split('#')[0] : '';
    const text = o.text + (url ? '\n' + url : '');
    lastFocus = document.activeElement;
    root.querySelector('#rsH').textContent = o.name;
    root.querySelector('#rsCard').textContent = o.text;
    const track = m => { try { window.FIQ.trackShare && window.FIQ.trackShare(o.game, m); } catch (e) {} };
    const copy = root.querySelector('#rsCopy'), share = root.querySelector('#rsShare'), lb = root.querySelector('#rsLb'), rev = root.querySelector('#rsReview');
    copy.textContent = 'Copy result';
    copy.onclick = async () => { try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied ✓'; track('copy'); } catch (e) { copy.textContent = 'Copy not available'; } };
    share.hidden = !navigator.share;
    share.onclick = () => { try { navigator.share({ text }).then(() => track('share'), () => {}); } catch (e) {} };
    lb.dataset.lb = '/stats.html?game=' + encodeURIComponent(o.game || ''); lb.setAttribute('href', lb.dataset.lb); lb.textContent = lb.dataset.lbText || lb.textContent; lb.removeAttribute('data-signin'); lb.hidden = false;
    if (FIQ.syncLb) FIQ.syncLb();
    rev.textContent = o.reviewLabel || 'Review the game';
    rev.hidden = !o.onReview;
    rev.onclick = () => { close(); o.onReview && o.onReview(); };
    root.hidden = false; document.body.style.overflow = 'hidden';
    if (o.win) FIQ.confetti();
    root.querySelector('.rs-x').focus();
  };
})();
