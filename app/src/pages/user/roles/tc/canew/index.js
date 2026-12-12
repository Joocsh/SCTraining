/* ══════════════════════════════════════════════════════════
   CASE SIMULATOR: Transaction Coordinator, California buyer side
   Real case file: 1634 Benedict Canyon Dr, Beverly Hills, CA 90210
   (assets/js/tc-ca-new-case.js). The descriptor of the case (its
   CASE_EXPORT) and install(), which makes the case's state fresh each time
   the case starts, as the plain file's install() did.

   The case lives on E.cn (X, made by makeCase): the parts of the plain
   file's closure are
     core.js   the case object, the email registry, the Mail app's logic
     flow.js   forms, pickers, compose tasks, the sub-step decks, the reset
     side.js   the step frame, the left panel and its handlers
     apps.js   zipForm, SkySlope and the county parcel search
     steps.js  the eight steps (their parts come from data.js / forms.js)
     data.js, forms.js, mails1.jsx, mails2.jsx   the case's data and emails
     view.jsx / appview.jsx / layers.jsx         what is drawn
   ══════════════════════════════════════════════════════════ */
import { createElement, useLayoutEffect, useState } from 'react';
import { DEC_CSS, STEP_HINTS } from './data.js';
import { makeCase } from './core.js';
import { StepView } from './view.jsx';
import { CnLayer } from './layers.jsx';

const byId = (id) => document.getElementById(id);

/* inject the decision-modal styles (ensureStyles: the first case loaded keeps its own) */
function ensureStyles() {
  if (byId('wf-dec-css')) return;
  const s = document.createElement('style');
  s.id = 'wf-dec-css';
  s.textContent = DEC_CSS;
  document.head.appendChild(s);
}

/* a step: built once when it is drawn (the plain file built its HTML in wfRender) */
const makeStep = (n) => function CaNewStep({ E }) {
  const X = E.cn;
  const [B] = useState(() => X.build(n + 1));
  useLayoutEffect(() => {
    X.screen = B;
    X.watchInit();
    return () => { if (X.screen === B) X.screen = null; };
  }, [X, B]);
  return createElement(StepView, { X, B });
};
const STEP_COMPONENTS = [0, 1, 2, 3, 4, 5, 6, 7].map(makeStep);

const afterRender = (n) => (E, A) => {
  A.wfSetHints(STEP_HINTS[n]);
  /* caNewS8EvalRender */
  if (n === 7 && byId('wf-eval-container')) A.wfRenderFinalScore('wf-eval-container', 'tc', 'ca-new', 8);
};

const DESC = {
  key: 'canew', type: 'workflow', usePipeline: true,
  tag: 'California · Buyer Side · Real File',
  cover: '../assets/img/cases/ca-benedict.jpg',
  title: '1634 Benedict Canyon Dr: Buyer Transaction',
  headerProp: '1634 Benedict Canyon Dr · Buyer Side',
  subtitle: 'Beverly Hills, CA 90210 &middot; Single-Family &middot; Buyer Side',
  desc: 'A real buyer-side file from The Agency: from the buyer representation agreement to recording. Offer on a trust-owned home, escrow and deposit, seller disclosures, inspections, a $165,700 repair request, contingency removal, fire-zone insurance, wire fraud and the closing reconciliation.',
  stepCount: 8,
  specs: [
    { label: 'Purchase Price', value: '$3,695,000' },
    { label: 'Buyers', value: 'Melony &amp; Senaka Mahaarachchi' },
    { label: 'Seller', value: 'Michael Cheringal, Trustee' },
    { label: 'Key TC Scope', value: 'Trust Sale, RR, Fire Zone, Wire Fraud' }
  ],
  wfLabels: ['Buyer Intake', 'Writing the Offer', 'Escrow & Deposit', 'Seller Disclosures', 'Inspections', 'Repair & Removal', 'Pre-Closing', 'Closing'],
  wfSteps: STEP_COMPONENTS,
  wfAfterRender: { 0: afterRender(0), 1: afterRender(1), 2: afterRender(2), 3: afterRender(3), 4: afterRender(4), 5: afterRender(5), 6: afterRender(6), 7: afterRender(7) },

  install(E, A) {
    ensureStyles();
    const X = makeCase(E, A, DESC);
    E.cn = X;
    E.g.caNewResetCase = X.caNewResetCase;
    E.g.WF_HINT_MENTOR = { initials: 'BB', name: 'Ben Belack', role: "Buyer's Agent &middot; Mentor", fab: 'Ask Ben' };
    X.watch();
  },
  onReset(E) {
    if (typeof E.g.caNewResetCase === 'function') E.g.caNewResetCase();
  },
  getState(E) {
    const X = E.cn;
    X.tcMailSaveDraft();
    /* text fields normally commit on blur; also retain the field being typed */
    document.querySelectorAll('[data-tc-store]').forEach((field) => { X.run()[field.dataset.tcStore + field.id] = field.value; });
    const slides = [];
    for (let i = 0; i <= 8; i++) slides[i] = E.g['_caNewSlide' + i];
    return { slides, ss: X.SS_STATE, ssStage: E.g._caNewSsStage, decisions: X.DEC_LAST };
  },
  restoreState(E, A, state) {
    const X = E.cn;
    for (let i = 0; i <= 8; i++) {
      const slide = state.slides && state.slides[i];
      E.g['_caNewSlide' + i] = typeof slide === 'number' && slide >= 0 ? slide : 0;
    }
    X.SS_STATE = state.ss || {};
    E.g.SS_STATE = E.g.caNewSsState = X.SS_STATE;
    E.g._caNewSsStage = typeof state.ssStage === 'number' ? state.ssStage : null;
    X.DEC_LAST = state.decisions || {};
  },
  Layer: CnLayer
};

export default DESC;
