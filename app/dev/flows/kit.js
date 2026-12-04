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
  st.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';
  document.head.appendChild(st);
}

/* a snapshot per step */
export function stepper(prefix) {
  let n = 0;
  const names = [], times = [];
  const snap = async (name, ms = 900) => {
    await wait(Math.max(ms, 800));   /* past the site's enter animations (the save bar, switches) */
    /* and until the pictures on screen have loaded (lazy ones load when they show) */
    for (let t = 0; t < 30 && [...document.images].some((i) => i.getClientRects().length && !i.complete); t++) await wait(100);
    window.scrollTo({ top: 0, behavior: 'instant' });
    save(prefix + ':' + n); await flush(); names.push(n + ' ' + name); times.push(Math.round(performance.now())); n++;
  };
  snap.names = names;
  snap.times = times;
  snap.count = () => n;
  return snap;
}
