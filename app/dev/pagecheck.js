/* ══════════════════════════════════════════════════════════
   First-load check of many pages at once (development only).
   Each page opens in a frame the size of the window, first the plain page
   (/__legacy/<page>) then its React version; the frame scrolls through the
   page (so reveal-on-scroll runs), then a snapshot of each is compared.
     const p = await import('/dev/pagecheck.js');
     await p.check(['ai-lab.html', 'guides/blog-post-with-claude.html']);
   ══════════════════════════════════════════════════════════ */
import { snapshot } from './compare.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(url, { settle = 1500 } = {}) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;left:0;top:0;border:0;z-index:2147483647;background:#fff;width:' + window.innerWidth + 'px;height:' + window.innerHeight + 'px';
  await new Promise((res) => { f.onload = res; f.src = url; document.body.appendChild(f); });
  await wait(settle);
  const w = f.contentWindow, d = f.contentDocument;
  /* no animations, so both land at their end state */
  const st = d.createElement('style');
  st.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';
  d.head.appendChild(st);
  for (let y = 0; y < d.documentElement.scrollHeight; y += 400) { w.scrollTo({ top: y, behavior: 'instant' }); await wait(60); }
  w.scrollTo({ top: d.documentElement.scrollHeight, behavior: 'instant' }); await wait(400);
  w.scrollTo({ top: 0, behavior: 'instant' }); await wait(1200);
  return f;
}

export async function shot(url, opts) {
  const f = await open(url, opts);
  const s = snapshot(f.contentDocument.body);
  const href = f.contentWindow.location.pathname + f.contentWindow.location.search + f.contentWindow.location.hash;
  f.remove();
  return { s, href };
}

export async function check(pages, { max = 4, settle } = {}) {
  const out = {};
  for (const p of pages) {
    const L = await shot('/__legacy/' + p, { settle });
    const R = await shot('/' + p, { settle });
    const diffs = [];
    for (let i = 0; i < Math.max(L.s.length, R.s.length) && diffs.length < max; i++) if (L.s[i] !== R.s[i]) diffs.push({ i, L: L.s[i], R: R.s[i] });
    out[p] = diffs.length ? { n: [L.s.length, R.s.length], at: [L.href, R.href], diffs } : 'same (' + L.s.length + ')';
  }
  return out;
}
