/* Settings, as an admin (practice database: Paula Admin), and as a coach
   (Carlos Coach) and an associate (Ana). Run on a fresh practice database,
   once on /__legacy/settings.html and once on /settings.html:
     const f = await import('/dev/flows/settings.js'); await f.admin('L');   // then 'R'
*/
import { wait, $, $$, type, tick, click, byText, submit, steady, stepper } from './kit.js';

const ANA = 'a0000000-0000-4000-8000-000000000003';
const BEN = 'a0000000-0000-4000-8000-000000000004';
const CARA = 'a0000000-0000-4000-8000-000000000005';
const DAN = 'a0000000-0000-4000-8000-000000000006';
const row = (id) => $('tr[data-id="' + id + '"]');
const optionValue = (sel, text) => [...sel.options].find((o) => o.textContent.trim() === text).value;
async function section(name) { window.location.hash = name; await wait(1200); }

export async function admin(prefix) {
  steady();
  const snap = stepper(prefix);

  /* Users */
  await section('users');
  await snap('users');
  type('#upQ', 'ana'); await snap('search ana', 300);
  type('#upQ', ''); click(byText('#upF button', 'Coaches')); await snap('filter coaches', 300);
  click(byText('#upF button', 'All'));
  type($('[data-k=role]', row(ANA)), 'coach'); await snap('role changed', 300);
  click('[data-discard]'); await snap('discarded', 300);
  const sim = $('[data-k=sim]', row(BEN));
  type(sim, optionValue(sim, 'Transaction Coordinator')); await snap('sim changed', 300);
  click('[data-save]'); await snap('sim saved', 1400);
  click($('[data-ban]', row(BEN))); await snap('deactivated', 1400);
  click($('[data-pw]', row(CARA))); await snap('password form', 400);
  type('.cu-overlay input[name=password]', 'abc'); submit('.cu-overlay form'); await snap('password too short', 300);
  type('.cu-overlay input[name=password]', 'Practice-9999'); submit('.cu-overlay form'); await snap('password set', 1400);
  click('.cu-overlay [data-close]'); await snap('password closed', 400);
  click('[data-add]'); await snap('add form', 1000);
  submit('.cu-overlay form'); await snap('add empty', 300);
  const f = $('.cu-overlay form');
  type(f.full_name, 'Eva Newhire'); type(f.email, 'eva@practice.test');
  type(f.app_role, 'coach'); await snap('add as coach', 300);
  type(f.app_role, 'associate'); type(f.coach_id, optionValue(f.coach_id, 'Carlos Coach'));
  submit(f); await snap('account created', 1600);
  click('.cu-overlay [data-assign]'); await snap('assign opened for her', 1600);

  /* Assign */
  const eva = $$('.st-person').find((p) => /Eva Newhire/.test(p.textContent));
  tick($$('[data-course]', eva)[0], true); tick($$('[data-sim]', eva)[0], true); await snap('ticked', 300);
  click('[data-save]'); await snap('assignments saved', 1600);
  const ana = $$('.st-person').find((p) => /Ana Practice/.test(p.textContent));
  click($('.st-ph', ana)); await snap('ana opened', 300);
  const had = $$('[data-course]', ana).find((x) => x.checked);
  tick(had, false); await snap('unticked', 300);
  click('[data-discard]'); await snap('discarded', 300);

  /* Coach teams */
  await section('teams'); await snap('teams');
  click('.tm-kpi[data-pick="none"]'); await snap('without a coach', 300);
  const pend = $('[data-assign="' + DAN + '"]');
  if (pend) { type(pend, optionValue(pend, 'Carlos Coach')); await snap('coach picked', 300); click('[data-save]'); await snap('coach saved', 1600); }
  click($$('.tm-nav .tm-item')[0]); await snap('carlos', 400);
  click($('[data-rm="' + BEN + '"]')); await snap('removed', 1400);
  click('#stToast button'); await snap('undone', 1400);
  click('[data-act="add"]'); await snap('adding', 400);
  type('#tmAddQ', 'zzz'); await snap('nobody matches', 300);
  type('#tmAddQ', ''); tick('#tmFree', true); await snap('only without a coach', 300);
  click('[data-act="close"]'); await snap('closed', 300);
  click('.tm-roles summary'); await snap('roles table', 300);

  /* Simulations */
  await section('sims'); await snap('sims');
  click($$('.st-switch')[0]); await snap('switched', 300);
  click('[data-save]'); await snap('sims saved', 1600);

  /* Announcements */
  await section('announce'); await snap('announce');
  click('#stSend'); await snap('empty message', 300);
  type('#stMsg', 'New Asana training is live. Check your Paths.'); type('#stTo', 'all');
  click('#stSend'); await snap('sent', 1400);

  /* the old sections send staff to Associates */
  return { steps: snap.count(), names: snap.names };
}

/* a coach: Members, Assign; a section that is not theirs falls back to Account */
export async function coach(prefix) {
  steady();
  const snap = stepper(prefix);
  await snap('account');
  await section('users'); await snap('members');
  click($('[data-pw]', row(ANA))); await snap('password form', 400);
  click('.cu-overlay [data-close]');
  click('[data-add]'); await snap('add form', 800);
  const f = $('.cu-overlay form');
  type(f.full_name, 'Finn Teammate'); type(f.email, 'finn@practice.test');
  submit(f); await snap('account created', 1600);
  click('.cu-overlay [data-assign]'); await snap('assign opened for him', 1600);
  await section('teams'); await snap('teams is not for coaches', 600);
  await section('password'); await snap('password');
  return { steps: snap.count(), names: snap.names };
}

/* an associate: Account and Password only; name and password changes */
export async function associate(prefix) {
  steady();
  const snap = stepper(prefix);
  await snap('account');
  type('#setName', 'Ana Practice'); await snap('same name', 200);
  type('#setName', 'Ana P. Practice'); await snap('new name', 200);
  submit('#nameForm'); await snap('name saved', 1600);
  await section('users'); await snap('users is not for associates', 600);
  await section('password'); await snap('password');
  submit('#passForm'); await snap('too short', 300);
  type('#newPass', 'Practice-5678'); type('#newPass2', 'Practice-0000'); submit('#passForm'); await snap('do not match', 300);
  type('#newPass2', 'Practice-5678'); submit('#passForm'); await snap('changed', 1400);
  return { steps: snap.count(), names: snap.names };
}
