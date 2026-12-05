/* ══════════════════════════════════════════════════════════
   Scripted interactions (development only). A flow runs the same steps
   on the plain page and on its React version and saves a snapshot after
   each one ("<prefix>:<n>"), so compare.diffEach can show where they part.
   ══════════════════════════════════════════════════════════ */
import { save, flush } from '../compare.js';

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const $ = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

/* type into a field the way a person does, so both plain listeners and React see it */
export function type(el, v) {
  if (typeof el === 'string') el = $(el);
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}
export function tick(el, on) {
  if (typeof el === 'string') el = $(el);
  if (el.checked !== on) el.click();
}
export function click(el) { if (typeof el === 'string') el = $(el); el.click(); }
export function byText(sel, text, root) { return $$(sel, root).find((x) => x.textContent.trim().indexOf(text) === 0); }
export function submit(form) { if (typeof form === 'string') form = $(form); form.requestSubmit(); }

/* the same every time: temporary passwords, confirm() answers, no printing */
export function steady() {
  crypto.getRandomValues = (a) => { for (let i = 0; i < a.length; i++) a[i] = i * 7 + 3; return a; };
  window.confirm = () => true;
  window.print = () => {};
  /* animations land at their end at once (a hidden browser pane runs them in jumps) */
  const st = document.createElement('style');
  st.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' +
    /* the guides fade sections in as they scroll by: shown at once, so a snapshot does not depend on the frame rate */
    '.gd-reveal{opacity:1!important;transform:none!important}' +
    'html,body{scroll-behavior:auto!important}';
  document.head.appendChild(st);
  /* smooth scrolling lands wherever the frame rate lets it: jump straight there instead */
  const inst = (o) => (o && typeof o === 'object' ? Object.assign({}, o, { behavior: 'instant' }) : o);
  const sTo = window.scrollTo.bind(window), sBy = window.scrollBy.bind(window);
  window.scrollTo = (a, b) => (b === undefined ? sTo(inst(a)) : sTo(a, b));
  window.scrollBy = (a, b) => (b === undefined ? sBy(inst(a)) : sBy(a, b));
  const eTo = Element.prototype.scrollTo, eInto = Element.prototype.scrollIntoView;
  Element.prototype.scrollTo = function (a, b) { return b === undefined ? eTo.call(this, inst(a)) : eTo.call(this, a, b); };
  Element.prototype.scrollIntoView = function (a) { return eInto.call(this, inst(a)); };
  /* a browser pane that is not on screen paints no frames, so "scroll" events and animation frames
     never come: frames become a short timer, and settle() sends the scroll event itself */
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
}

/* the next frame (a short timer during a flow, see steady) */
export const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

/* after a scroll: tell the page's scroll listeners, then let them draw */
export async function settle() {
  window.dispatchEvent(new Event('scroll'));
  await frame(); await frame(); await wait(50);
}

/* where a guide's rail stands: the section lit and the progress line, in whole percent */
export function railState() {
  const p = $('.gd-progress'), on = $$('.gd-jump').findIndex((b) => b.classList.contains('active'));
  return p ? 'active ' + on + ' at ' + Math.round(parseFloat(p.style.width) || 0) + '%' : '';
}

/* a snapshot per step */
export function stepper(prefix) {
  let n = 0;
  const names = [], times = [];
  const snap = async (name, ms = 900) => {
    await wait(Math.max(ms, 800));   /* past the site's enter animations (the save bar, switches) */
    /* and until the pictures on screen have loaded (lazy ones load when they show) */
    /* on screen, shown, even with no size yet (an image takes its size when it loads) */
    const onScreen = (i) => { const r = i.getBoundingClientRect(); return i.getClientRects().length > 0 && r.bottom >= 0 && r.top <= window.innerHeight; };
    for (let t = 0; t < 30 && [...document.images].some((i) => onScreen(i) && !i.complete); t++) await wait(100);
    window.scrollTo({ top: 0, behavior: 'instant' });
    /* let the page's scroll listeners catch up with the top (a guide's rail follows on the next frame) */
    await settle();
    save(prefix + ':' + n); await flush(); names.push(n + ' ' + name); times.push(Math.round(performance.now())); n++;
  };
  snap.names = names;
  snap.times = times;
  snap.count = () => n;
  return snap;
}
