/* Associates, as an admin (Paula Admin) and as a coach (Carlos Coach), on a
   fresh practice database. Once on /__legacy/associates.html, once on
   /associates.html:
     const f = await import('/dev/flows/associates.js'); await f.admin('L');   // then 'R'
*/
import { wait, $, $$, type, click, byText, stepper, steady } from './kit.js';

const tab = (t) => click('.st-tabs button[data-t="' + t + '"]');

async function overview(snap) {
  await snap('overview', 1500);
  type('#asQ', 'ana'); await snap('search ana', 300);
  type('#asQ', 'zzz'); await snap('nobody matches', 300);
  type('#asQ', '');
  for (const s of ['Active', 'Idle', 'Inactive']) { click(byText('#asSt button', s)); await snap('status ' + s, 300); }
  click(byText('#asSt button', 'All')); await snap('all again', 300);
}

async function board(snap, admin) {
  tab('board'); await snap('leaderboard', 1500);
  for (const k of ['trainings', 'first', 'misses', 'overall']) { click('#lbBy button[data-k="' + k + '"]'); await snap('by ' + k, 300); }
  const sel = $('#lbScope');
  for (let i = 1; i < sel.options.length; i++) { type(sel, sel.options[i].value); await snap('in ' + sel.options[i].textContent, 300); }
  type(sel, ''); await snap('all trainings', 300);
  click('#lbPrint'); await snap('printed', 300);
  if (admin) click('#lbCsv');
}

async function insights(snap) {
  tab('insights'); await snap('insights', 1500);
  const sel = $('#qiCourse');
  if (sel) {
    for (let i = 1; i < sel.options.length; i++) { type(sel, sel.options[i].value); await snap('course ' + i, 300); }
    type(sel, '');
    type('#qiQ', 'the'); await snap('search', 300);
    type('#qiQ', 'zzz'); await snap('nothing matches', 300);
  }
}

async function emails(snap) {
  click('a.as-row-mail'); await snap('emails from the attention list', 1500);
  click(byText('#tabEmails .st-seg button', 'Graded')); await snap('graded', 1500);
  click(byText('#tabEmails .st-seg button', 'To grade')); await snap('to grade', 1500);
  click('.st-card[data-id] .st-star[data-n="3"]'); await snap('three stars', 300);
  click('.st-card[data-id] .st-btn'); await snap('no feedback', 300);
  type('.st-card[data-id] textarea', 'Clear and polite. Add the closing date next time.'); await snap('feedback typed', 300);
  click('.st-card[data-id] .st-btn'); await snap('graded it', 1800);
  click(byText('#tabEmails .st-seg button', 'Graded')); await snap('in graded', 1500);
}

export async function admin(prefix) {
  steady();
  /* CSV files are kept here instead of downloaded */
  const files = [];
  const blobs = new Map();
  URL.createObjectURL = (b) => { const u = 'about:blank#csv' + blobs.size; blobs.set(u, b); return u; };
  URL.revokeObjectURL = () => {};
  const realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return realClick.call(this);
    const b = blobs.get(this.getAttribute('href'));
    files.push(b.text().then((t) => this.download.replace(/\d{4}-\d\d-\d\d/, 'DAY') + '\n' + t));
  };
  const snap = stepper(prefix);
  await overview(snap);
  await emails(snap);
  await board(snap, true);
  await insights(snap);
  click('#qiCsv');
  tab('team'); await snap('overview again', 1500);
  window.location.hash = 'nothing'; await wait(600); await snap('unknown tab', 600);
  window.location.hash = 'board'; await wait(600); await snap('board by hash', 1500);
  return { steps: snap.count(), names: snap.names, csv: await Promise.all(files) };
}

export async function coach(prefix) {
  steady();
  const snap = stepper(prefix);
  await overview(snap);
  await emails(snap);
  await board(snap, false);
  await insights(snap);
  return { steps: snap.count(), names: snap.names, csvButtons: $$('#lbCsv,#qiCsv').length };
}
