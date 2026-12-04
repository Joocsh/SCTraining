/* ══════════════════════════════════════════════════════════
   A course page, start to finish (any page on the course player): the
   locked toast, each lesson read then answered (a wrong answer first,
   then the right one), polls, written practice, the outline, the arrow
   keys and the certificate. Run it on /__legacy/<page> and on <page>
   with the same practice person and fresh data, then diffEach.
     const f = await import('/dev/flows/course.js');
     f.run('L');   // runs in the background; the result lands in localStorage __flow_out
   ══════════════════════════════════════════════════════════ */
import { wait, $, $$, type, click, steady, stepper } from './kit.js';

const on = () => $('.lesson.on');
const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

async function answer(snap, gate, gi) {
  const t = gate.dataset.type;
  const g = () => $$('.gate', on())[gi];
  if (t === 'choice') {
    const right = (gate.dataset.answer || '').split(',');
    const bad = $$('.choice', gate).find((c) => right.indexOf(c.dataset.choice) === -1);
    if (bad) { click(bad); await snap('choice wrong ' + gi); }
    click($$('.choice', g()).find((c) => c.dataset.choice === right[0])); await snap('choice right ' + gi);
  } else if (t === 'match') {
    $$('.match-row select', g()).forEach((s) => type(s, s.options[1].value)); await wait(50);
    click($('[data-check]', g())); await snap('match wrong ' + gi);
    $$('.match-row', g()).forEach((r) => type($('select', r), r.dataset.answer)); await wait(50);
    click($('[data-check]', g())); await snap('match right ' + gi);
  } else if (t === 'sort') {
    click($('[data-check]', g())); await snap('sort check ' + gi);
    for (let pass = 0; pass < 12; pass++) {
      const items = $$('li', $('.sort', g()));
      const i = items.findIndex((x, j) => j < items.length - 1 && +x.dataset.order > +items[j + 1].dataset.order);
      if (i < 0) break;
      click($('[data-dir="1"]', items[i])); await wait(80);
    }
    await snap('sort moved ' + gi);
    click($('[data-check]', g())); await snap('sort right ' + gi);
  } else if (t === 'quiz' && $('#qzNext', gate)) {
    /* SOP Foundations' final check: the first option everywhere (3 of 5), back once, retry, then the right ones */
    const go = async (pick) => {
      for (let q = 0; q < 12 && $('#qzNext', g()); q++) {
        click($$('.opt', g())[0]); await wait(60);
        if (pick) { click($$('.opt', g()).find((o) => o.dataset.v === pick[q])); await wait(60); }
        if (q === 1 && !pick) { click('#qzBack'); await wait(60); click('#qzNext'); await wait(60); }
        click('#qzNext'); await wait(60);
      }
    };
    await go(null); await snap('quiz scored ' + gi);
    if ($('#qzRetry')) { click('#qzRetry'); await snap('quiz retry ' + gi); await go(QUIZ); await snap('quiz passed ' + gi); }
  }
}
const QUIZ = ['b', 'a', 'b', 'a', 'a'];
const fire = (el, type, init) => el.dispatchEvent(new (type === 'keydown' ? KeyboardEvent : MouseEvent)(type, { bubbles: true, ...init }));

/* the parts some pages draw themselves, tried in their lesson (opened from the outline when it is open) */
const EXTRAS = [
  ['.flip', async (snap) => { for (let i = 0; i < $$('.flip').length; i++) click($$('.flip')[i]); await snap('flips on'); click($$('.flip')[0]); await snap('flip off'); }],
  ['#wheel', async (snap) => {
    for (let i = 1; i < 6; i++) { fire($('#wheel .seg[data-i="' + i + '"] path'), 'click'); await snap('wheel ' + i, 200); }
    fire($('#wheel .seg[data-i="0"]'), 'keydown', { key: 'Enter' }); await snap('wheel key');
  }],
  ['#doc', async (snap) => { for (let i = 1; i < $$('#doc button').length; i++) { click($$('#doc button')[i]); await snap('doc ' + i, 200); } }],
  /* Marketing: the deck viewer, the prompt library, accordions, colors */
  ['[data-slides*=","]', async (snap) => {
    click($('.lesson.on [data-slides*=","]') || $('[data-slides*=","]')); await snap('slides open');
    click('#lbNx'); await snap('slide next');
    bodyKey('ArrowLeft'); await snap('slide key back');
    bodyKey('ArrowRight'); await snap('slide key next');
    bodyKey('Escape'); await snap('slides closed by key');
  }],
  ['[data-slides]:not([data-slides*=","])', async (snap) => {
    click($('.lesson.on [data-slides]:not([data-slides*=","])') || $('[data-slides]:not([data-slides*=","])')); await snap('one slide');
    click('#lb'); await snap('closed by backdrop');
  }],
  ['.ptab', async (snap) => { for (let i = 0; i < $$('.ptab').length; i++) { click($$('.ptab')[i]); await snap('tab ' + i, 200); } click($$('.ptab')[0]); }],
  ['.pc-h', async (snap) => {
    click($$('.pc-h')[0]); await snap('card open'); click($$('.pc-h')[1]); click($$('.pc-h')[0]); await snap('cards switched');
    click($('.pcopy')); await snap('prompt copied');
  }],
  ['.acc-h', async (snap) => { click($$('.acc-h')[0]); click($$('.acc-h')[1]); await snap('accordions'); }],
  ['.sw', async (snap) => { click($$('.sw')[0]); await snap('hex copied'); }],
  ['button.tool', async (snap) => { click($$('button.tool')[0]); await snap('tool jump'); }]
];
const bodyKey = (k) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

/* Operations Manager's "My work" panel, after the course: both tabs, the download, Escape */
async function myWork(snap, out) {
  if (!$('#mwOpen')) return;
  const made = [];
  URL.createObjectURL = (b) => { made.push(b); return 'blob:flow'; };
  const realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) return; realClick.call(this); };
  click('#mwOpen'); await snap('my work open');
  click('.mw-tabs button[data-tab="work"]'); await snap('my work tab');
  click('#mwDownload'); await wait(100);
  if (made[0]) out.download = await made[0].text();
  click('.mw-tabs button[data-tab="progress"]'); await snap('my progress tab');
  bodyKey('Escape'); await snap('my work closed');
  click('#mwOpen'); await snap('my work again'); click('#mwScrim'); await snap('closed by scrim');
  HTMLAnchorElement.prototype.click = realClick;
}
async function extras(snap) {
  const lessons = $$('.lesson');
  let went = false;
  for (const [sel, fn] of EXTRAS) {
    const el = $(sel);
    if (!el) continue;
    const n = lessons.indexOf(el.closest('.lesson'));
    const item = $$('#cNav .c-item:not(.c-sub)').find((x) => +x.dataset.i === n);
    if (!item || item.classList.contains('locked')) continue;
    click(item); await snap('open ' + n); went = true;
    await fn(snap);
  }
  /* back to the first lesson not done */
  if (went) { click($$('#cNav .c-item:not(.c-sub):not(.locked)').pop()); await snap('back to frontier'); }
}

export async function flow(prefix) {
  steady();
  const snap = stepper(prefix);
  const toasts = [];
  const tEl = $('#cToast');
  const mo = tEl && new MutationObserver(() => toasts.push(snap.count() + ' ' + Math.round(performance.now()) + ' ' + tEl.className + ' ' + $('#cToastT').textContent));
  if (mo) mo.observe(tEl, { attributes: true, attributeFilter: ['class'] });
  await snap('start', 1500);
  /* the last lesson is locked: the toast says so */
  const items = $$('#cNav .c-item');
  click(items[items.length - 1]); await snap('locked toast');
  await wait(3400); await snap('toast gone');
  click('#cOutlineBtn'); await snap('outline open');
  click('#cScrim'); await snap('outline closed');
  await extras(snap);
  const out = {};
  await myWork(snap, out); out.downloadStart = out.download;
  const lessons = $$('.lesson'), L = lessons.length;
  let keyed = false;
  for (let guard = 0; guard < L; guard++) {
    const l = on();
    if (!l) break;
    const n = lessons.indexOf(l);
    if (l.classList.contains('split')) {
      const keys = !keyed; keyed = true;   /* the arrow keys, on the first lesson in two steps */
      if (keys) { key('ArrowRight'); } else click($('[data-phase="quiz"]', l));
      await snap('quiz ' + n);
      if (keys) { key('ArrowLeft'); await snap('back to read'); click($('[data-phase="quiz"]', on())); await snap('quiz again'); }
    }
    const gates = $$('.gate', on());
    for (let gi = 0; gi < gates.length; gi++) await answer(snap, gates[gi], gi);
    const polls = $$('.task[data-type="poll"]', on());
    for (let p = 0; p < polls.length; p++) { click($$('.choice', $$('.task[data-type="poll"]', on())[p])[0]); await snap('poll ' + p); }
    const drafts = $$('textarea[data-draft]', on());
    for (let d = 0; d < drafts.length; d++) { type($$('textarea[data-draft]', on())[d], 'Practice answer ' + d); await wait(600); await snap('draft ' + d); }
    if (n === L - 1) {
      click('#cNext'); await snap('finished', 1500);
      key('Escape'); await snap('cert closed');
      break;
    }
    const adv = l.classList.contains('split') ? $('[data-advance]', on()) : null;
    if (adv && n % 2) click(adv); else click('#cNext');
    await snap('next ' + n);
  }
  /* back through the outline: a checkpoint row, then the first lesson */
  await myWork(snap, out);
  /* the page's own parts again, now that every lesson is open */
  await extras(snap);
  click('#cOutlineBtn'); await snap('outline at end');
  const sub = $$('#cNav .c-sub')[0];
  if (sub) { click(sub); await snap('outline checkpoint'); }
  click($$('#cNav .c-item')[0]); await snap('outline first');
  const cert = $('[data-cert]');
  if (cert) { click(cert); await snap('cert again'); key('Escape'); }
  if (mo) mo.disconnect();
  return { steps: snap.count(), names: snap.names, times: snap.times, toasts, ...out };
}

export function run(prefix) {
  localStorage.removeItem('__flow_out');
  flow(prefix).then((r) => localStorage.setItem('__flow_out', JSON.stringify(r)))
    .catch((e) => localStorage.setItem('__flow_out', JSON.stringify({ error: String(e && e.stack || e) })));
  return 'running';
}
