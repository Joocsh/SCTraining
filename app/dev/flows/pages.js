/* ══════════════════════════════════════════════════════════
   The plain pages with their own interactions: the AI Lab guides (rail,
   copy, long prompts, the reference library), the study guide, MLS Entry
   Basics and the Practice Sandbox. Run on /__legacy/<page> and on <page>
   with the same practice person and fresh data, then diffEach.
     const f = await import('/dev/flows/pages.js');
     f.run('L');   // the flow for this page; the result lands in localStorage __flow_out
   ══════════════════════════════════════════════════════════ */
import { wait, $, $$, type, click, steady, stepper, settle, railState } from './kit.js';

/* a guide: each section from the rail, the copy buttons, long prompts, the library */
async function guide(snap) {
  /* a rail jump (made instant by steady): the rail where the page lands is part of the step name,
     since each snapshot is taken back at the top */
  for (let i = 0; i < $$('.gd-jump').length; i++) {
    click($$('.gd-jump')[i]); await wait(300); await settle();
    await snap('rail ' + i + ' ' + railState());
  }
  /* the clipboard is refused in a page without focus: the copy falls back as it does then */
  /* the second click waits until the first button is back (1.6 s), so no snapshot lands on that edge */
  for (let i = 0; i < Math.min(2, $$('.gd-copy').length); i++) {
    if (i) await new Promise((r) => setTimeout(r, 1000));
    click($$('.gd-copy')[i]); await snap('copied ' + i, 300);
  }
  await snap('copy done', 1800);
  if ($('.gd-expand')) { click('.gd-expand'); await snap('prompt open'); click('.gd-expand'); await snap('prompt clamped'); }
  if ($('.gd-toggle')) {
    click($$('.gd-toggle')[0]); await snap('entry 1 closed');
    click($$('.gd-toggle')[1]); await snap('entry 2 open');
    click('.gd-toolbar button'); await snap('expand all');
    click('.gd-toolbar button'); await snap('collapse all');
  }
}

async function studyGuide(snap) {
  for (let i = 0; i < $$('.sg-tab').length; i++) { click($$('.sg-tab')[i]); await snap('role ' + i); }
}

async function mls(snap) {
  const btn = (t) => $$('#ms-form button').find((b) => b.textContent.indexOf(t) === 0);
  click(btn('Validate')); await snap('validate empty');
  type('#f-price', '359,900'); type('#f-remarks', 'Nice home.'); click(btn('Validate')); await snap('warnings');
  click(btn('Reveal')); await snap('sample');
  click(btn('Auto-fill')); await snap('filled');
  for (let i = 0; i < $$('#ms-tabs .tab').length; i++) { click($$('#ms-tabs .tab')[i]); await snap('state ' + i); }
  click(btn('Auto-fill')); await snap('filled again');
}

async function simulator(snap) {
  const tabs = () => $$('.tab[data-mode]');
  /* scenarios: a deal, a wrong call then the right one at each step, results, replay, back */
  async function play(card, name) {
    click(card); await snap(name + ' open');
    for (let s = 0; s < 12 && $('#sc-body .choice'); s++) {
      const ch = $$('#sc-body .choice');
      click(ch[s % ch.length]); await snap(name + ' pick ' + s, 300);
      const next = $('#sc-next button'); if (!next) break;
      click(next); await snap(name + ' next ' + s, 300);
    }
  }
  await play($$('#sc-cards .card')[0], 'deal');
  click($$('#sc-body .btn')[0]); await snap('replay');
  click($$('#sc-play .scorebar .btn')[0]); await snap('back');
  click($$('.cat[data-cat]')[1]); await snap('roles list');
  await play($$('#sc-cards .card')[2], 'scenario');
  click($$('#sc-body .btn.outline')[0]); await snap('back from results');
  click($$('.cat[data-cat]')[0]); await snap('deals list');
  /* prompt practice */
  click(tabs()[1]); await snap('sandbox');
  type('#sb-input', 'You are a TC...'); click($('#sb-body .btn')); await snap('revealed');
  click($('#sb-reveal .btn.gold')); await snap('rated +1');
  /* React draws the reveal a moment after the click: wait before using it */
  click($('#sb-body .btn')); await new Promise((r) => setTimeout(r, 50));
  click($('#sb-reveal .btn.outline')); await snap('rated 0');
  click($$('#sandbox > div:last-child .btn')[0]); await snap('previous');
  /* the timed quiz: the clock text is left out of the comparison by waiting the same */
  click(tabs()[2]); await snap('quiz intro');
  click($('#qz-intro .btn')); await snap('quiz started', 300);
  for (let q = 0; q < 60 && $('#qz-done').style.display !== 'block'; q++) {
    click($$('#qz-body .choice')[q % 3]);
    if (q < 2) await snap('quiz pick ' + q, 300); else await new Promise((r) => setTimeout(r, 30));
    click('#qz-next button');
    await new Promise((r) => setTimeout(r, 30));
  }
  await snap('quiz done', 300);
  /* deadline drills */
  click(tabs()[3]); await snap('drills');
  click($$('#dr-body .btn')[0]); await snap('checked empty');
  click($$('#dr-body .btn')[1]); await snap('answers shown');
  click($$('#dr-body .btn')[0]); await snap('checked right');
  for (let i = 1; i < $$('#dr-pick .cat').length; i++) { click($$('#dr-pick .cat')[i]); await snap('drill state ' + i); }
  type($$('#dr-body input[type=date]')[0], '2026-01-05'); click($$('#dr-body .btn')[0]); await snap('one wrong');
  click(tabs()[0]); await snap('back to scenarios');
}

const FLOWS = { 'study-guide.html': studyGuide, 'mls.html': mls, 'simulator.html': simulator };

export async function flow(prefix) {
  steady();
  const snap = stepper(prefix);
  await snap('start', 1500);
  const page = window.location.pathname.replace(/^\/(__legacy\/)?/, '');
  await (FLOWS[page] || guide)(snap);
  return { steps: snap.count(), names: snap.names, times: snap.times };
}

export function run(prefix) {
  localStorage.removeItem('__flow_out');
  flow(prefix).then((r) => localStorage.setItem('__flow_out', JSON.stringify(r)))
    .catch((e) => localStorage.setItem('__flow_out', JSON.stringify({ error: String(e && e.stack || e) })));
  return 'running';
}
