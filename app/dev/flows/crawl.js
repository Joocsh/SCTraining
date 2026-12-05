/* ══════════════════════════════════════════════════════════
   A walk through any page: at step i it clicks the i-th visible control
   (buttons, tabs, menu items, anything with a click handler written in the
   markup, links to a #place), in document order, and saves a snapshot.
   Leaving the page is stopped and written into the step's name (so where
   a click goes is compared too), and forms do not leave the page.
   Used for the hosted pages (test drives, role simulations), whose code is
   the same file on both sides: the walk shows the page is built and
   behaves the same inside the React app.
     const f = await import('/dev/flows/crawl.js');
     await f.flow('L');
   ══════════════════════════════════════════════════════════ */
import { wait, $$, steady, stepper } from './kit.js';

const MAX = 60;
function controls() {
  return $$('button, [role=tab], [role=button], [role=menuitem], [onclick], a[href], summary, label[for], .tab')
    .filter((el) => {
      if (el.disabled) return false;
      if (/print\(|logout|signOut/i.test(el.getAttribute('onclick') || '')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
}

export async function flow(prefix, max = MAX) {
  steady();
  window.alert = () => {};
  window.prompt = () => null;
  window.open = () => null;
  /* a form stays on the page whatever its handler did */
  window.addEventListener('submit', (e) => e.preventDefault());
  /* a click that would load another page is stopped; where it was going is kept for the step's name */
  let left = '';
  const nav = window.navigation;
  if (nav) {
    nav.addEventListener('navigate', (e) => {
      if (e.destination.sameDocument) return;   /* a #place on this page */
      const to = new URL(e.destination.url);
      if (e.cancelable) e.preventDefault();
      left = e.navigationType === 'reload' ? ' → reload' : ' → ' + to.pathname.replace('/__legacy', '') + to.search + to.hash;
    });
  }
  const snap = stepper(prefix);
  await snap('start', 1500);
  for (let i = 0; i < max; i++) {
    const list = controls();
    if (i >= list.length) break;
    const el = list[i];
    const name = (el.getAttribute('aria-label') || el.textContent || el.id || el.className || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
    left = '';
    el.click();
    await wait(400);
    await snap(i + ' ' + name + left, 400);
  }
  return { steps: snap.count(), names: snap.names };
}
