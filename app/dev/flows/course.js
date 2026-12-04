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
  }
}

export async function flow(prefix) {
  steady();
  const snap = stepper(prefix);
  await snap('start', 1500);
  /* the last lesson is locked: the toast says so */
  const items = $$('#cNav .c-item');
  click(items[items.length - 1]); await snap('locked toast');
  await wait(3400); await snap('toast gone');
  click('#cOutlineBtn'); await snap('outline open');
  click('#cScrim'); await snap('outline closed');
  const L = $$('.lesson').length;
  for (let n = 0; n < L; n++) {
    const l = on();
    if (!l) break;
    if (l.classList.contains('split')) {
      if (n === 1) { key('ArrowRight'); } else click($('[data-phase="quiz"]', l));
      await snap('quiz ' + n);
      if (n === 1) { key('ArrowLeft'); await snap('back to read'); click($('[data-phase="quiz"]', on())); await snap('quiz again'); }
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
  click('#cOutlineBtn'); await snap('outline at end');
  const sub = $$('#cNav .c-sub')[0];
  if (sub) { click(sub); await snap('outline checkpoint'); }
  click($$('#cNav .c-item')[0]); await snap('outline first');
  const cert = $('[data-cert]');
  if (cert) { click(cert); await snap('cert again'); key('Escape'); }
  return { steps: snap.count(), names: snap.names };
}

export function run(prefix) {
  localStorage.removeItem('__flow_out');
  flow(prefix).then((r) => localStorage.setItem('__flow_out', JSON.stringify(r)))
    .catch((e) => localStorage.setItem('__flow_out', JSON.stringify({ error: String(e && e.stack || e) })));
  return 'running';
}
