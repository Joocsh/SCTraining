/* ══════════════════════════════════════════════════════════
   CASE SIMULATOR: Transaction Coordinator, Virginia
   Real case file: 4232 Maplehurst Road, Virginia Beach, VA 23462, listing
   side (assets/js/tc-va-case.js). The descriptor of the case (its
   CASE_EXPORT) and install(), which makes the case's state fresh each time
   the case starts, as the plain file's install() did.

   The case lives on E.va (V): the parts of the plain file's closure are
     side.js   the step frame, the left panel and its handlers, the documents
     mail.js   the email registry, the center slots, the Mail app, dock, toasts
     flow.js   decisions, forms, pickers, compose tasks, the sub-step decks
     steps-a.js / steps-b.js   the eight steps (generated, verbatim strings)
     view.jsx / layers.jsx / html.jsx   what is drawn
   ══════════════════════════════════════════════════════════ */
import { createElement, useLayoutEffect, useState } from 'react';
import { VA_STATE_COUNT } from './data.js';
import { STEP_HINTS, TASK_HINTS } from './hints.js';
import { sidePart } from './side.js';
import { mailPart } from './mail.js';
import { flowPart } from './flow.js';
import { stepsA } from './steps-a.js';
import { stepsB } from './steps-b.js';
import { makeNode } from './html.jsx';
import { Node, StepView } from './view.jsx';
import { VaLayer, VaTaskHint } from './layers.jsx';
import { ensureStyles } from './styles.js';

const byId = (id) => document.getElementById(id);
const newBuild = () => ({ nodes: [], slots: [], tasks: [], decs: {}, forms: {}, picks: {}, whens: [], deck: null, sidebar: null, desc: null, ctx: null });

/* the slot emails on screen are delivered a moment after the step changes
   (tcMailSync, run by a MutationObserver on the step; the newest install wins) */
function observe(V) {
  if (V.observer) return;
  const root = byId('sim-workflow');
  if (!root || !window.MutationObserver) return;
  const { E } = V;
  let timer = null;
  const schedule = () => {
    if (E.g.__tcCaseToken !== V.token) return;
    clearTimeout(timer);
    timer = setTimeout(V.tcMailSync, 150);
  };
  const isBody = (x) => x && x.id === 'wf-body';
  V.observer = new MutationObserver((muts) => {
    for (let i = 0; i < muts.length; i++) {
      const m = muts[i], t = m.target;
      const inBody = !!(t.closest && t.closest('#wf-body'));
      const swap = t === root && m.type === 'childList' && (Array.from(m.addedNodes).some(isBody) || Array.from(m.removedNodes).some(isBody));
      if (!inBody && !swap) continue;
      if (!(t.closest && t.closest('#tc-sidebar-left'))) { schedule(); return; }
    }
  });
  V.observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
}

/* a step: built once when it is drawn (the plain file built its HTML in wfRender) */
const makeStep = (n) => function VaStep({ E }) {
  const V = E.va;
  const [B] = useState(() => V.buildStep(n));
  useLayoutEffect(() => {
    V.screen = B;
    observe(V);
    return () => { if (V.screen === B) V.screen = null; };
  }, [V, B]);
  return createElement(StepView, { V, B });
};
const STEP_COMPONENTS = [0, 1, 2, 3, 4, 5, 6, 7].map(makeStep);

const afterRender = (n) => (E, A) => {
  A.wfSetHints(STEP_HINTS[n]);
  if (n === 7 && byId('wf-eval-container')) A.wfRenderFinalScore('wf-eval-container', 'tc', 'va', VA_STATE_COUNT);
};

const DESC = {
  key: 'va', type: 'workflow', usePipeline: true,
  tag: 'Virginia · Seller Side · Real File',
  title: '4232 Maplehurst Road: Listing Side to Settlement',
  headerProp: '4232 Maplehurst Rd · Seller Side',
  headerTitle: 'Virginia TC Simulator',
  guarantee: 'Authentic client emails, REIN contract work &amp; settlement audit trail',
  subtitle: 'Virginia Beach, VA 23462 &middot; Townhome &middot; Seller Side',
  desc: 'A real Virginia Beach townhome sale on the listing side, from ratification on Feb 22 to settlement on Mar 30, 2026: deadlines, a deposit change, the HOA resale certificate, an as is counter with a price increase and seller credit, FHA paperwork, a closing date extension and the final numbers.',
  stepCount: 8,
  specs: [
    { label: 'Sale Price', value: '$290,000' },
    { label: 'Seller', value: 'Jemal O Tamem' },
    { label: 'Buyers', value: 'Sergio & Jasmin Malonzo (FHA)' },
    { label: 'Key TC Scope', value: 'Deadlines, EMD, HOA, PICRA, ALTA' }
  ],
  wfLabels: ['Ratified Contract', 'Seller & Parties', 'Escrow & Deposit', 'HOA & Disclosures', 'Inspections', 'Repairs', 'Pre-Closing', 'Closing'],
  wfSteps: STEP_COMPONENTS,
  wfAfterRender: { 0: afterRender(0), 1: afterRender(1), 2: afterRender(2), 3: afterRender(3), 4: afterRender(4), 5: afterRender(5), 6: afterRender(6), 7: afterRender(7) },

  install(E, A) {
    ensureStyles();
    const V = { E, A, DESC, B: newBuild(), screen: null, observer: null, token: {} };
    V.node = (o) => makeNode(V.B, o);
    sidePart(V);
    flowPart(V);
    mailPart(V);
    const steps = stepsA(V).concat(stepsB(V));
    V.buildStep = (n) => {
      const keep = V.B;
      const B = newBuild();
      B.ctx = { nodes: B.nodes, node: (node, key) => createElement(Node, { key, V, node }), fn: (name) => A[name] || V[name] };
      V.B = B;
      try { B.desc = steps[n](); } finally { V.B = keep; }
      return B;
    };
    E.va = V;
    E.g.caNewResetCase = V.caNewResetCase;
    E.g.WF_HINT_MENTOR = { initials: 'SP', name: 'Shannon Paschall', role: 'Listing Agent &middot; Mentor', fab: 'Ask Shannon' };
    E.g.__tcCaseToken = V.token;
    observe(V);
  },
  onReset(E) {
    if (typeof E.g.caNewResetCase === 'function') E.g.caNewResetCase();
  },
  getState(E) {
    const V = E.va;
    V.tcMailSaveDraft();
    document.querySelectorAll('[data-tc-store]').forEach((field) => { V.run()[field.dataset.tcStore + field.id] = field.value; });
    const slides = [];
    for (let i = 0; i <= 8; i++) slides[i] = E.g['_caNewSlide' + i];
    return { slides, decisions: V.DEC_LAST };
  },
  restoreState(E, A, state) {
    for (let i = 0; i <= 8; i++) {
      const slide = state.slides && state.slides[i];
      E.g['_caNewSlide' + i] = typeof slide === 'number' && slide >= 0 ? slide : 0;
    }
    E.va.DEC_LAST = state.decisions || {};
  },
  /* the wrapper of wfToggleHintPanel: the hints of the first task of this case on screen */
  taskHint(E, A) {
    const keys = Object.keys(TASK_HINTS);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      /* compose bodies, pickers and decisions use the key as their id; forms use key-0 */
      const target = byId('wf-' + k + '-body') || byId(k) || byId(k + '-0');
      if (target && target.offsetParent !== null) {
        A.wfCustomHint(VaTaskHint, { taskId: k });
        A.wfOpenHintPanel();
        return true;
      }
    }
    return false;
  },
  Layer: VaLayer
};

export default DESC;
