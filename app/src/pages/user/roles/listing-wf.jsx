/* ══════════════════════════════════════════════════════════
   Listing Coordinator: the Case Simulator (cities, the case of each city
   and its eight-step workflow) as roles/listing-coordinator.html drew it,
   with its own copy of the workflow (the page never loaded workflow.js).
   Its store is E.lc.sim; the case steps are in listing-case-*.jsx.
   ══════════════════════════════════════════════════════════ */
import { memo, useLayoutEffect, useReducer } from 'react';
import { cx, scMarkSimDone } from './engine.jsx';
import { SIM_STATES, WF_LABELS } from './listing-data.js';
import { CA_STEPS } from './listing-case-ca.jsx';
import { TX_STEPS } from './listing-case-tx.jsx';
import { VA_STEPS } from './listing-case-va.jsx';
import { NY_STEPS } from './listing-case-ny.jsx';

const WF_STEP_LABELS = ['Client Email', 'Listing Data Form', 'Email to Agent', 'Signed Document', 'MLS Entry', 'Buyer Offer', 'Net Sheet', 'Send to Seller'];
/* SIM_DATA: one workflow case per city (California names no steps of its own: WF_LABELS and caStep0-7) */
const wfCase = (key, desc, labels, steps) => ({ key, type: 'workflow', title: 'Full Listing Workflow', tag: 'Live Simulation', desc, stepCount: 8, wfLabels: labels, wfSteps: steps });
export const SIM_DATA = {
  tx: [wfCase('tx', '2931 McDonough Way · Katy, TX · Complete end-to-end scenario: first contact through buyer offer and net sheet delivery.', WF_STEP_LABELS, TX_STEPS)],
  ca: [wfCase('ca', '139 S Edinburgh Ave · Beverly Grove, CA · Complete end-to-end scenario: first contact through buyer offer and net sheet delivery.', null, null)],
  va: [wfCase('va', '4232 Maplehurst Road · Virginia Beach, VA · Complete end-to-end scenario: first contact through buyer offer and net sheet delivery.', WF_STEP_LABELS, VA_STEPS)],
  ny: [wfCase('ny', '15 Braintree Crescent · Penfield, NY · Complete end-to-end scenario: first contact through buyer offer and net sheet delivery.', WF_STEP_LABELS, NY_STEPS)]
};

export const newSim = () => ({ cities: undefined, pick: 'none', center: undefined, wf: 'none', barV: 0, state: 'tx', cardsV: 0,
  step: 0, active: null, labels: null, steps: null, wfV: 0, dec: { v: -1, answered: false, pick: null, draw: null } });

export function simActions(E, A, h) {
  const S = E.lc.sim;
  const draw = () => E.draw();
  h.simInit = () => { S.cities = 'block'; S.pick = 'none'; S.barV++; draw(); };
  h.simGoToCity = (key) => { S.state = key; S.cities = 'none'; S.pick = 'block'; S.cardsV++; draw(); };
  h.simBackToCities = () => { S.pick = 'none'; S.cities = 'block'; draw(); };
  /* the header "Back": one level at a time (case -> case list -> cities -> exit) */
  h.simPanelBack = () => {
    if (S.wf !== 'none') { h.wfReset(); return; }
    if (S.pick !== 'none') { h.simBackToCities(); return; }
    A.closePanel('sim');
  };
  h.simStart = (sc) => { h.wfStart(sc); };
  h.wfStart = (sc) => {
    S.step = 0;
    S.active = sc || null;
    S.labels = (sc && sc.wfLabels) || WF_LABELS;
    S.steps = (sc && sc.wfSteps) || CA_STEPS;
    if (S.active) S.active._decisions = [];
    S.center = 'none'; S.pick = 'none'; S.wf = 'block';
    h.wfRender();
  };
  h.wfRestart = () => h.wfStart(S.active);
  h.wfReset = () => {
    const end = !!S.steps && S.step >= S.steps.length - 1;   /* sim-resume.js asked before the call */
    S.wf = 'none'; S.center = 'flex'; S.pick = 'block'; S.cardsV++;
    draw();
    if (E.resume) E.resume.reset(end);
  };
  h.wfNext = () => { if (S.step < S.labels.length - 1) { S.step++; h.wfRender(); } };
  h.wfPrev = () => { if (S.step > 0) { S.step--; h.wfRender(); } };
  h.wfRender = () => { S.wfV++; draw(); };
  h.wfActive = () => S.active;
  h.decision = () => S.dec;
  /* simReset: the decision-scenario screen (#sim-play), which no city of this page has */
  h.simReset = () => { S.center = 'flex'; S.pick = 'block'; S.cardsV++; draw(); };
  h.wfDecisionPick = (i, choices) => {
    const d = S.dec;
    if (d.answered) return;
    d.answered = true; d.pick = i;
    if (S.active) { S.active._decisions = S.active._decisions || []; S.active._decisions.push({ correct: choices[i].ok }); }
    if (d.draw) d.draw();
  };
  /* wfGoMLS / wfGoMLSVA: from the case to its listing in MLS Practice */
  const goMls = (state, then) => {
    A.closePanel('sim');
    A.openPanel('mls');
    setTimeout(() => { h.mlsSelectState(state); setTimeout(then, 100); }, 150);
  };
  h.wfGoMLS = () => goMls('ca', () => h.mlsShowPropDetail('edinburgh'));
  h.wfGoMLSVA = () => goMls('va', () => h.mlsSelectProp('maplehurst'));
  /* the document viewer, appended to the page the first time it opens */
  h.wfOpenDoc = (url, title) => {
    const D = E.lc.doc;
    D.made = true; D.title = title; D.url = url; D.open = true;
    draw();
    document.getElementById('wf-doc-modal-frame').src = url;
    document.body.style.overflow = 'hidden';
  };
  h.wfCloseDoc = () => {
    const D = E.lc.doc;
    if (!D.made) return;
    D.open = false;
    draw();
    document.body.style.overflow = '';
    document.getElementById('wf-doc-modal-frame').src = '';
  };
  return h;
}

/* ── the step helpers (wfNav, wfField, wfSelect, wfTextarea, wfDocBtn) ── */
export function wfNav(h, showPrev) {
  return (
    <div className="wf-nav">
      {showPrev ? <><button className="wf-nav-btn outline" onClick={() => h.wfPrev()}>← Previous</button>{' '}</> : null}
      <button className="wf-nav-btn primary" onClick={() => h.wfNext()}>Continue →</button>
    </div>
  );
}
export function wfField(h, id, label, type, placeholder, val, readonly) {
  if (type === 'select') return null;
  return (
    <div className="wf-field"><label htmlFor={id}>{label}</label>{' '}
      <input type={type || 'text'} id={id} placeholder={placeholder || ''} defaultValue={val ? val : undefined} readOnly={readonly ? true : undefined} /></div>
  );
}
export function wfSelect(h, id, label, opts) {
  return (
    <div className="wf-field"><label htmlFor={id}>{label}</label>{' '}
      <select id={id}><option value="">-- Select --</option>{opts.map((o, i) => <option key={i}>{o}</option>)}</select></div>
  );
}
export function wfTextarea(h, id, label, placeholder, rows) {
  return (
    <div className="wf-field wf-form-row cols1"><label htmlFor={id}>{label}</label>{' '}
      <textarea id={id} rows={String(rows || 3)} placeholder={placeholder || ''}></textarea></div>
  );
}
export function wfDocBtn(h, url, label) {
  return (
    <button type="button" className="wf-doc-btn" onClick={() => h.wfOpenDoc(url, label)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
      {' ' + label + ' '}
    </button>
  );
}

/* wfRenderFinalScore: the score of the case's decisions, and the case counted as done */
export function FinalScore({ h }) {
  const sc = h.wfActive();
  const decisions = (sc && sc._decisions) || [];
  const total = decisions.length;
  const correct = decisions.filter((d) => d.correct).length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 100;
  useLayoutEffect(() => { scMarkSimDone('listing', sc.key, 4); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const band = total === 0 ? 'No graded decision points in this run.'
    : pct >= 80 ? 'Excellent decision-making on this file.'
      : pct >= 50 ? 'Solid work. Review the feedback on any decisions you missed.'
        : 'Worth revisiting the decision points before your next file.';
  return (
    <div id="wf-eval-container">
      {total > 0
        ? <div className="wf-eval-badge"><div className="wf-eval-pct">{pct + '%'}</div><div className="wf-eval-detail"><strong>{correct + ' of ' + total}</strong>{' decision points correct'}<br />{band}</div></div>
        : <div className="wf-eval-badge wf-eval-badge-neutral"><div className="wf-eval-detail">{band}</div></div>}
    </div>
  );
}

/* valPriceDecision (wfDecision): one pick, every choice locked after it */
const PRICE_Q = "Before you build the seller's net sheet, open the actual ratified contract above. The buyer's agent email says $285,000. Does the signed contract agree?";
const PRICE_CHOICES = [
  { t: 'No. Both the purchase price and the FHA financing clause were struck through and hand-corrected to $290,000 at ratification, with the down payment and loan amounts corrected to $14,500 and $275,500. The net sheet has to be built on $290,000.', ok: true },
  { t: "Yes, $285,000 is correct, the agent's email is the fastest way to confirm the offer price.", ok: false },
  { t: "It doesn't matter, the seller will see the real number at closing anyway.", ok: false }
];
const PRICE_FB = "A hand-corrected, initialed figure on a signed contract overrides whatever a summary email says. Building the seller's net sheet on the wrong price would misstate their proceeds before they've even reviewed the offer, exactly the kind of error a listing coordinator is responsible for catching.";
export function ValPriceDecision({ h }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const d = h.decision();
  d.draw = bump;
  const id = 'wf-val-price-decision';
  const ok = d.answered ? PRICE_CHOICES[d.pick].ok : null;
  return (
    <div id={id} data-choices={JSON.stringify(PRICE_CHOICES)} data-fb={PRICE_FB} data-answered={d.answered ? '1' : undefined}>
      <div className="lc-scenario-box"><h3>{PRICE_Q}</h3>
        {PRICE_CHOICES.map((ch, j) => (
          <button key={j} className={cx('lc-choice', d.answered && ch.ok && 'correct', d.answered && j === d.pick && !ch.ok && 'wrong')} disabled={d.answered}
            onClick={() => h.wfDecisionPick(j, PRICE_CHOICES)}>{ch.t}</button>
        ))}
        <div className={d.answered ? 'lc-fb show ' + (ok ? 'good' : 'bad') : 'lc-fb'} id={id + '-fb'}>
          {d.answered ? <><strong>{ok ? 'Right call.' : 'Worth reconsidering.'}</strong>{' ' + PRICE_FB}</> : null}
        </div>
      </div>
    </div>
  );
}

/* the step on screen: written again by each wfRender */
const WfBody = memo(function WfBody({ h, Step }) {
  return <div id="wf-body">{Step ? <Step h={h} /> : null}</div>;
}, () => true);

export function SimPanel({ E, A, h }) {
  const S = E.lc.sim;
  if (S.dec.v !== S.wfV) S.dec = { v: S.wfV, answered: false, pick: null, draw: null };
  const total = S.labels ? S.labels.length : 8;
  return (
    <div className={cx('lc-panel', A.isOpen('sim') && 'open')} id="panel-sim">
      <div className="lc-panel-header"><button className="lc-panel-back" onClick={() => h.simPanelBack()}>Back</button>{' '}<span className="lc-panel-title">Case Simulator — Listing Coordinator</span></div>
      <div className="lc-panel-body" style={{ maxWidth: '1120px', margin: '0 auto', padding: '36px 24px 80px' }}>
        <div className="sim-pick-center" style={S.center ? { display: S.center } : undefined}>
          <div id="sim-view-cities" style={{ width: '100%', display: S.cities }}>
            <p style={{ fontSize: '15px', color: 'var(--v-muted)', margin: '0 0 24px', textAlign: 'center' }}>Choose a city to open its case.</p>
            <div className="lc-state-bar" id="sim-state-bar" key={S.barV}>
              {S.barV ? SIM_STATES.map((s) => (
                <button key={s.key} className={'mls-state-card st-' + s.key} onClick={() => h.simGoToCity(s.key)}><span className="mls-state-abbr">{s.key.toUpperCase()}</span><span className="mls-state-name">{s.label}</span></button>
              )) : null}
            </div>
          </div>
          <div id="sim-pick" style={{ display: S.pick }}><button className="lc-panel-back" onClick={() => h.simBackToCities()} style={{ marginBottom: '20px' }}>Back to cities</button>{' '}<p style={{ fontSize: '15px', color: 'var(--v-muted)', margin: '0 0 24px', textAlign: 'center' }}>Select the case to run the full real listing workflow end to end, with embedded decision points and a real evaluation score.</p>
            <div className="lc-sc-grid" id="sim-cards" key={S.cardsV}>
              {S.cardsV ? (SIM_DATA[S.state] || []).map((sc, i) => (
                <div key={i} className={'lc-sc-card lc-sc-card-wf st-' + S.state} onClick={() => h.simStart(sc)}>
                  <div className="lc-sc-tag">{sc.tag}</div>
                  <h4>{sc.title}</h4>
                  <p>{sc.desc}</p>{' '}
                  <span className="lc-sc-steps-badge wf-badge">{sc.stepCount + ' steps → end-to-end'}</span>{' '}
                  <span className="wf-cta">Start the simulation →</span>
                </div>
              )) : null}
            </div>
          </div>
        </div>
        <div id="sim-play" style={{ display: 'none' }}>
          <div id="sim-head"></div>
          <div className="lc-progress-track">
            <div className="lc-progress-fill" id="sim-prog"></div>
          </div>
          <div className="lc-scorebar"><span className="lc-chip" id="sim-step-chip"></span>{' '}<span className="lc-chip" id="sim-score-chip"></span>{' '}<button className="lc-chip-btn" onClick={() => h.simReset()}>← Scenarios</button></div>
          <div className="lc-scenario-box" id="sim-body"></div>
        </div>
        <div id="sim-workflow" style={{ display: S.wf }}>
          <div className="lc-progress-track">
            <div className="lc-progress-fill" id="wf-prog" style={S.wfV ? { width: ((S.step + 1) / total * 100) + '%' } : undefined}></div>
          </div>
          <div className="lc-scorebar"><span className="lc-chip" id="wf-step-chip">{'Step ' + (S.step + 1) + ' of ' + total}</span>{' '}<span className="lc-chip wf-label-chip" id="wf-label-chip">{S.labels ? S.labels[S.step] : 'Client Email'}</span>{' '}<button className="lc-chip-btn" onClick={() => h.wfReset()}>← Scenarios</button></div>
          <WfBody key={S.wfV} h={h} Step={S.wfV && S.steps ? S.steps[S.step] : null} />
        </div>
      </div>
    </div>
  );
}

/* the document viewer (wfEnsureDocModal) */
export function DocModal({ E, h }) {
  const D = E.lc.doc;
  if (!D.made) return null;
  return (
    <div id="wf-doc-modal" className={cx('wf-doc-modal', D.open && 'open')}>
      <div className="wf-doc-modal-inner">
        <div className="wf-doc-modal-header">
          <div className="wf-doc-modal-title" id="wf-doc-modal-title">{D.title}</div>
          <div className="wf-doc-modal-actions">
            <a className="wf-doc-dl-btn" id="wf-doc-modal-dl" download href={D.url}>Download</a>{' '}
            <button className="wf-doc-modal-close" onClick={() => h.wfCloseDoc()}>×</button>
          </div>
        </div>
        <iframe className="wf-doc-modal-frame" id="wf-doc-modal-frame"></iframe>
      </div>
    </div>
  );
}
