/* ══════════════════════════════════════════════════════════
   The first pages: Home (carousel, the welcome for a first visit), sign in
   (every mode and message that needs no real password), Paths (each tab)
   and Profile (each tab, the folding cards, a certificate, the printed
   report), plus the top bar every signed-in page shares (the bell and its
   "Mark all as read", the account menu, the phone menu).
     const f = await import('/dev/flows/basic.js');
     await f.flow('L');   // the flow for this page
   ══════════════════════════════════════════════════════════ */
import { wait, $, $$, type, click, submit, steady, stepper } from './kit.js';

const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
const shown = (el) => el && el.getClientRects().length > 0;

/* the top bar: the phone menu (when the button shows), the bell, the account menu */
async function bar(snap) {
  const hamb = $('.hamb');
  if (shown(hamb)) { click(hamb); await snap('phone menu open', 300); click(hamb); await snap('phone menu closed', 300); }
  const bell = $('#scBell > button');
  if (bell) {
    click(bell); await snap('bell open', 1200);
    click('#scBell .hd button'); await snap('all read', 1200);
    click(bell); await snap('bell closed', 300);
  }
  const chip = $('.user-chip');
  if (chip && /profile/.test(chip.getAttribute('href'))) {   /* a visitor's chip is the link to sign in */
    click(chip); await snap('account menu', 300);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await snap('menu closed', 300);
  }
}

async function home(snap) {
  const ob = $('#ob');
  if (ob && ob.classList.contains('open')) {
    const btn = (i) => $$('#ob .ob-actions button')[i];
    for (let i = 0; i < 6 && btn(1) && !/Introduction/.test(btn(1).textContent); i++) { click(btn(1)); await snap('welcome next ' + i, 300); }
    click(btn(0)); await snap('welcome back', 300);   /* on the last slide "Back" is "Look around first": it closes */
  }
  const car = $('#simCarousel');
  if (car) {
    for (let i = 0; i < 3; i++) { click('.car-arrow.next'); await snap('carousel next ' + i, 300); }
    click('.car-arrow.prev'); await snap('carousel prev', 300);
    key(car, 'ArrowRight'); await snap('carousel key right', 300);
    key(car, 'ArrowLeft'); await snap('carousel key left', 300);
  }
  await bar(snap);
}

async function login(snap) {
  const say = () => snap('message', 300);
  if ($('#pass2Field') && !$('#pass2Field').hidden) {
    /* a password to choose first: too short, then two that differ, then another account */
    submit('#authForm'); await say();
    type('#password', 'Practice-5678'); type('#password2', 'Practice-0000'); submit('#authForm'); await snap('do not match', 300);
    return;
  }
  submit('#authForm'); await snap('no email', 300);
  type('#email', 'ana@practice.test'); submit('#authForm'); await snap('no password', 300);
  click('#forgotBtn'); await snap('reset mode', 300);
  type('#email', ''); submit('#authForm'); await snap('reset without email', 300);
  click('#forgotBtn'); await snap('back to sign in', 300);
}

async function paths(snap) {
  for (let i = 0; i < $$('.pa-tab').length; i++) { click($$('.pa-tab')[i]); await snap('tab ' + $$('.pa-tab')[i].dataset.f, 300); }
  await bar(snap);
}

async function profile(snap) {
  const tabs = () => $$('.pf-tabs button[data-t]');
  for (let i = 0; i < tabs().length; i++) {
    const t = tabs()[i].dataset.t;
    click(tabs()[i]); await snap('tab ' + t, 600);
    /* every folding card on the tab, closed then open again */
    const folds = $$('.pf-fold > button').filter(shown);
    for (let j = 0; j < Math.min(3, folds.length); j++) { click($$('.pf-fold > button').filter(shown)[j]); await snap(t + ' fold ' + j, 300); click($$('.pf-fold > button').filter(shown)[j]); }
    const cert = $$('[data-cert]').find(shown);
    if (cert) { click(cert); await snap(t + ' certificate', 600); click('#pfCertPrint'); click('#pfCertClose'); await snap(t + ' certificate closed', 300); }
  }
  click(tabs()[0]);
  const go = $$('[data-go]').find(shown);
  if (go) { click(go); await snap('link to ' + go.dataset.go, 600); }
  if ($('#pfPrintBtn')) { click('#pfPrintBtn'); await snap('printed report', 1200); }
  await bar(snap);
}

const FLOWS = { 'index.html': home, '': home, 'login.html': login, 'paths.html': paths, 'profile.html': profile };

export async function flow(prefix) {
  steady();
  const snap = stepper(prefix);
  const page = window.location.pathname.replace(/^\/(__legacy\/)?/, '');
  /* Home: the plain page draws the signed-in part (and the first-visit welcome) once the
     account's data is in, which can take a moment longer; start once it is there */
  if (FLOWS[page] === home && /profile/.test(($('.user-chip') || { getAttribute: () => '' }).getAttribute('href') || '')) {
    for (let t = 0; t < 60 && !($('#my-learning') && !$('#my-learning').hidden && $('#my-learning').children.length); t++) await wait(100);
    await wait(400);
  }
  await snap('start', 1500);
  await (FLOWS[page] || bar)(snap);
  await wait(0);
  return { steps: snap.count(), names: snap.names };
}
