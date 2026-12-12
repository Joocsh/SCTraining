/* ══════════════════════════════════════════════════════════
   Transaction Coordinator (was roles/transaction-coordinator.html): the
   dashboard, and the panels that open over it: the Case Simulator (four
   markets; Virginia and the two California cases are full case files with
   their own mail app, zipForm, SkySlope and decks), MLS Practice, Tax
   Records, Prompt Practice and the Deadline Quiz. There is no section rail:
   the start screen opens the panels. Everything specific to this page is in
   ./tc/ (actions.js is what workflow.js did here). Progress is kept under
   "tc".
   ══════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect } from 'react';
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';
import { useRolePage, PromptPanel, QuizPanel } from './engine.jsx';
import { RoleHub, HUBS } from './hub.jsx';
import { Hero } from './dash.jsx';
import { TC_CSS } from './tc/tc-css.js';
import { QUIZ, PROMPTS } from './tc/data.js';
import { tcStore, tcActions } from './tc/actions.js';
import { SIM_DATA, LOAD_ORDER } from './tc/cases.js';
import { TcSimPanel } from './tc/SimPanel.jsx';
import { TcLayers } from './tc/Layers.jsx';
import { Stats, Modes, Resources } from './tc/Dash.jsx';
import { TaxPanel, taxActions } from './tc/Tax.jsx';
import * as MLS from './tc/mls/index.jsx';

const ROLE = 'tc';
const CFG = { role: ROLE, hub: true, prompts: PROMPTS, quiz: QUIZ };
/* workflow.js saved the open case after anything changed inside these */
const SAVE_SEL = '#sim-workflow, #tc-mail-app, #tc-mail-dock, .zf-modal-overlay, #wf-dec-modal';
const anyOpen = () => !!document.querySelector('.lc-panel.open, .rd-resources-panel.open, iframe.rs-frame.open');

/* what sim-resume.js asked of the page */
function tcResumeHooks(E, A) {
  const decode = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
  return {
    active: () => E.wf.active,
    save: A.save,
    atLastStep: () => !!E.wf.steps && E.wf.step >= E.wf.steps.length - 1,
    simOpen: () => !!document.querySelector('#panel-sim.open'),
    restore: () => A.wfRestoreSession(),
    describe: (st) => {
      const data = SIM_DATA[st.city];
      const sc = data && data[st.caseIdx];
      const total = sc ? (sc.stepCount || (sc.wfSteps || []).length || (sc.wfLabels || []).length) : 0;
      const label = sc && sc.wfLabels ? decode(sc.wfLabels[st.step || 0]) : '';
      return { title: sc && sc.title ? decode(sc.title) : 'Your case', step: 'Step ' + ((st.step || 0) + 1) + (total ? ' of ' + total : '') + (label ? ': ' + label : '') };
    }
  };
}

export default function TransactionCoordinator() {
  useSite();
  const E = useRolePage(CFG);
  tcStore(E);
  if (E.notes.v === undefined) E.notes.v = 0;
  /* the page's functions are made once (their timers and flags live with them) */
  if (!E.A) {
    E.A = tcActions(E, { simData: SIM_DATA });
    MLS.mlsActions(E, E.A);
    taxActions(E, E.A);
  }
  const A = E.A;
  E.resume = useSimResume(ROLE, tcResumeHooks(E, A));

  /* the listeners the page's scripts added as they loaded, in their order:
     rein-va-features.js, then workflow.js (date picker, money fields, save) */
  useLayoutEffect(() => {
    const off = [];
    if (MLS.mlsListen) off.push(MLS.mlsListen(E, A));
    off.push(E.cal.listen());
    const save = (event) => {
      const t = event.target;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.some((n) => n.matches && n.matches(SAVE_SEL)) || (t && t.closest && t.closest(SAVE_SEL))) A.save();
    };
    const types = ['input', 'change', 'click', 'drop'];
    types.forEach((t) => document.addEventListener(t, save));
    const vis = () => { if (document.visibilityState === 'hidden') A.save(); };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', A.save);
    /* instructor mode: ?instructor=1 */
    if (/[?&]instructor=1/.test(location.search)) document.body.classList.add('tc-instructor');
    /* keyboard parity for the launch cards */
    const cards = Array.from(document.querySelectorAll('.rd-mode-card[role="button"]'));
    const key = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); e.currentTarget.click(); }
    };
    cards.forEach((c) => c.addEventListener('keydown', key));
    return () => {
      off.forEach((f) => { if (typeof f === 'function') f(); });
      types.forEach((t) => document.removeEventListener(t, save));
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', A.save);
      cards.forEach((c) => c.removeEventListener('keydown', key));
      ['tc-instructor', 'hub-on', 'hub-away', 'tc-mail-is-open', 'tc-mail-docked', 'wf-modal-open'].forEach((c) => document.body.classList.remove(c));
      document.documentElement.classList.remove('hub-on');
      document.body.style.overflow = '';
      clearInterval(E.quiz.timer);
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* then the case files installed themselves (VA, CA buyer, CA seller), the
     page's last script drew the progress and restored a case after a
     reload, and role-hub.js started a moment later */
  useEffect(() => {
    LOAD_ORDER.forEach((sc) => A.installCase(sc, true));
    E.draw();
    A.loadProgress();
    A.wfRestoreSession();
    let t2 = null;
    const t1 = setTimeout(() => {
      E.hub.started = true;
      E.draw();
      t2 = setTimeout(() => { if (anyOpen()) return; A.hubOn(); }, 60);
    }, 0);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Page title="Transaction Coordinator · SkillCloud Academy"
      description="Practice real transaction coordination cases, MLS entries, deadline quizzes and prompt practice across Texas, California, Virginia, and New York."
      css={['/assets/css/styles.css?v=20261022', '/assets/css/role-dash.css', '/assets/css/workflow.css?v=20260928c', '/assets/css/tc-case.css?v=20261001c', '/assets/css/role-hub.css?v=20260925k']}>
      <style>{TC_CSS}</style>
      <Nav up="../" {...ROLE_NAV} />
      <RoleNudge />
      <Hero title="Transaction Coordinator" desc="Practice contract to close scenarios, managing EMD, contingency periods, disclosures, and the 3-day Closing Disclosure across 4 markets." />
      <Stats E={E} A={A} />
      <Modes E={E} A={A} />
      <Resources E={E} A={A} />
      <PromptPanel E={E} A={A} title="Prompt Practice — Transaction Coordinator"
        info="Select a transaction coordinator task from the sidebar, customize its parameters, and watch the prompt update live. Copy the final prompt straight into Claude." />
      <MLS.MlsPanel E={E} A={A} />
      <TaxPanel E={E} A={A} />
      <QuizPanel E={E} A={A} title="Deadline Quiz — Transaction Coordinator" heading="Multi-State Deadline Quiz"
        text="Test your knowledge of EMD deadlines, contingency periods, and closing-disclosure rules across Texas, California, Virginia, and New York. The clock runs while you answer."
        study="../study-guide.html#tc" />
      <TcSimPanel E={E} A={A} data={SIM_DATA} />
      <RoleFooter />
      <RoleHub E={E} A={A} C={HUBS.tc} card={E.resume.card} />
      <TcLayers E={E} A={A} />
    </Page>
  );
}
