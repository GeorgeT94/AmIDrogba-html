// Shared "your result" popup for every game: a shareable summary, a link to the leaderboard and a way back into the finished game.
// FIQ.showResult({ game: 'anorak', name: 'Are You an Anorak?', text: '<share text>', onReview: fn, reviewLabel?: 'Review the game' })
(() => {
  const FIQ = window.FIQ = window.FIQ || {};
  let root = null, lastFocus = null;
  const css = `
.rs-back{position:fixed;inset:0;z-index:300;background:rgba(18,18,18,.55);display:flex;align-items:flex-end;justify-content:center;padding:0;font-family:'Libre Franklin',system-ui,sans-serif}
.rs-back[hidden]{display:none}
.rs-box{position:relative;background:#fff;color:#121212;width:100%;max-width:480px;border-radius:22px 22px 0 0;padding:22px 18px calc(20px + env(safe-area-inset-bottom));max-height:92dvh;overflow:auto}
@media(min-width:560px){.rs-back{align-items:center;padding:16px}.rs-box{border-radius:22px}}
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
  function close() { if (!root) return; root.hidden = true; document.body.style.overflow = ''; try { lastFocus && lastFocus.focus(); } catch (e) {} }
  FIQ.showResult = o => {
    if (!root) build();
    const url = /^https?:$/.test(location.protocol) ? location.href.split('?')[0].split('#')[0] : '';
    const text = o.text + (url ? '\n' + url : '');
    lastFocus = document.activeElement;
    root.querySelector('#rsH').textContent = o.name;
    root.querySelector('#rsCard').textContent = o.text;
    const copy = root.querySelector('#rsCopy'), share = root.querySelector('#rsShare'), lb = root.querySelector('#rsLb'), rev = root.querySelector('#rsReview');
    copy.textContent = 'Copy result';
    copy.onclick = async () => { try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied ✓'; } catch (e) { copy.textContent = 'Copy not available'; } };
    share.hidden = !navigator.share;
    share.onclick = () => { try { navigator.share({ text }); } catch (e) {} };
    lb.href = '/stats.html?game=' + encodeURIComponent(o.game || '');
    rev.textContent = o.reviewLabel || 'Review the game';
    rev.hidden = !o.onReview;
    rev.onclick = () => { close(); o.onReview && o.onReview(); };
    root.hidden = false; document.body.style.overflow = 'hidden';
    root.querySelector('.rs-x').focus();
  };
})();
