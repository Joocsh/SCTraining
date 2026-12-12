/* ══════════════════════════════════════════════════════════
   The Case Simulator panel of the Transaction Coordinator page: its
   header (back, brand, the case's name, the pipeline stepper, Reset Case),
   the state picker, the case cards of a state and the workflow area where
   the case's step is drawn (workflow.js simInit, simGoToCity,
   simRenderCards, wfRenderPipeline, wfRender; syncSimHeader).
   ══════════════════════════════════════════════════════════ */
import { useLayoutEffect, useRef } from 'react';
import { cx, H } from '../engine.jsx';
import { SIM_STATES } from './actions.js';

const disp = (d) => (d === undefined ? undefined : { display: d });

function Header({ E, A }) {
  const T = E.tc, h = T.head;
  return (
    <div className="lc-panel-header tc-sim-header" id="tc-sim-header">
      <div className="tc-header-left">
        <button className="lc-panel-back tc-header-back-btn" onClick={A.simPanelBack} title="Back to menu">
          <svg className="tc-back-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          {' '}<span>Back</span>{' '}
        </button>
        {' '}<div className="tc-header-divider"></div>
        {' '}<a href="../index.html" className="tc-header-brand" title="SkillCloud Academy">
          {' '}<img src="../assets/img/skillcloud-navlogo.png" alt="SkillCloud" className="tc-header-logo" />{' '}
        </a>
        {' '}<div className="tc-header-title-wrap" id="tc-header-case-name">
          {h.synced
            ? <><span className="tc-title-main">{h.title}</span>{' '}<span className="tc-title-dot">&middot;</span>{' '}<span className="tc-title-prop">{h.prop}</span></>
            : <><span className="tc-title-main">California TC Simulator</span>
              {' '}<span className="tc-title-dot">&middot;</span>
              {' '}<span className="tc-title-prop">Seller &amp; Buyer Cases</span></>}
        </div>
      </div>
      {' '}<div className="tc-header-pipeline-wrap" id="tc-header-pipeline-wrap" style={disp(T.pipe.wrap)}>
        <Pipeline E={E} A={A} />
      </div>
      {' '}<div className="tc-header-right">
        <button type="button" className="tc-header-reset-btn" onClick={A.wfRestartCase} title="Reset case to beginning" style={h.synced ? { display: h.wf ? 'inline-flex' : 'none' } : undefined}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10"></polyline>
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
          </svg>
          {' '}<span>Reset Case</span>{' '}
        </button>
      </div>
    </div>
  );
}

/* wfRenderPipeline: drawn again on each wfRender of a pipeline case */
function Pipeline({ E, A }) {
  const P = E.tc.pipe, snap = P.snap;
  const ref = useRef(null);
  useLayoutEffect(() => {
    const pipeEl = ref.current;
    if (!pipeEl || !snap) return;
    const active = pipeEl.querySelector('.wf-pipe-step.active');
    const scroller = [pipeEl, pipeEl.parentElement].find((el) => el && el.scrollWidth > el.clientWidth + 1);
    if (active && scroller) {
      const box = scroller.getBoundingClientRect();
      const node = active.getBoundingClientRect();
      scroller.scrollLeft += (node.left + node.width / 2) - (box.left + box.width / 2);
    }
  }, [P.v]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div id="wf-pipeline" className="wf-pipeline" style={disp(P.el)} ref={ref}>
      {snap ? (
        <div className="wf-pipeline-track" key={P.v}>
          {snap.labels.map((lbl, i) => {
            const state = i < snap.step ? 'done' : (i === snap.step ? 'active' : 'upcoming');
            const click = i <= snap.max;
            const label = (
              <>
                <div className="wf-pipe-node">
                  <span className="wf-pipe-num">{String(i + 1)}</span>
                  <span className="wf-pipe-check"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
                </div>
                {i < snap.total - 1 ? <div className="wf-pipe-connector"></div> : null}
                <div className="wf-pipe-label">{lbl}</div>
              </>
            );
            return click
              ? <div key={i} className={'wf-pipe-step ' + state} onClick={() => A.wfGoToStep(i)} title={'Step ' + (i + 1) + ': ' + unesc(lbl)}>{label}</div>
              : <div key={i} className={'wf-pipe-step ' + state} style={{ cursor: 'not-allowed' }} title={'Step ' + (i + 1) + ': ' + unesc(lbl)}>{label}</div>;
          })}
        </div>
      ) : null}
    </div>
  );
}
/* (the labels were written escaped, so an entity in a label shows as written: as text here) */
const unesc = (s) => String(s == null ? '' : s);

/* the cards of the chosen state (simRenderCards) */
function SimCard({ sc, st, A }) {
  const hasCover = !!sc.cover;
  const isCA = st === 'ca';
  const specs = sc.specs || [
    { label: 'Workflow', value: (sc.stepCount || 8) + ' Steps End-to-End' },
    { label: 'Role', value: 'Transaction Coordinator' },
    { label: 'Milestone', value: 'Executed Contract &rarr; Close' },
    { label: 'Scope', value: 'Real Client Emails &amp; Forms' }
  ];
  const topbar = (
    <div className="wf-card-topbar">{' '}
      <span className="lc-sc-tag">{sc.tag}</span>{' '}
      <span className="wf-card-steps-pill">{(sc.stepCount || 10) + ' Progressive Phases'}</span>{' '}
    </div>
  );
  return (
    <div className={'lc-sc-card lc-sc-card-wf st-' + st + (hasCover ? ' has-cover' : '')}>
      {hasCover ? <div className="wf-card-photo" style={{ backgroundImage: "url('" + sc.cover + "')" }}>{topbar}</div> : topbar}{' '}
      <div className="wf-card-main-content">{' '}
        <div className="wf-card-property-header">{' '}
          <h3 className="wf-card-title">{sc.title}</h3>{' '}
          <div className="wf-card-subtitle" dangerouslySetInnerHTML={H(sc.subtitle || (isCA ? 'California &middot; Real Client File' : 'Real-World Client File &middot; Active Escrow'))} />{' '}
        </div>{' '}
        <p className="wf-card-desc">{sc.desc}</p>{' '}
        <div className="wf-card-specs-grid">{' '}
          {specs.map((s, i) => (
            <div key={i} className="wf-card-spec-item">{' '}
              <span className="wf-spec-label">{s.label}</span>{' '}
              <span className="wf-spec-value" dangerouslySetInnerHTML={H(s.value)} />{' '}
            </div>
          ))}{' '}
        </div>{' '}
        <div className="wf-card-footer">{' '}
          <button type="button" className="wf-card-cta-btn" onClick={() => A.simStart(sc)}>{' '}
            <span>Start the simulation</span>{' '}
            <span className="wf-cta-arr">&rarr;</span>{' '}
          </button>{' '}
          <div className="wf-card-guarantee">{' '}
            <span className="wf-guarantee-icon">&#10004;</span>{' '}
            <span dangerouslySetInnerHTML={H(sc.guarantee || 'Authentic client emails, Zipforms drafting &amp; escrow audit trail')} />{' '}
          </div>{' '}
        </div>{' '}
      </div>{' '}
    </div>
  );
}

export function TcSimPanel({ E, A, data }) {
  const T = E.tc, S = T.sim, W = E.wf;
  const Step = W.active ? W.cur : null;
  /* the plain page only hid #sim-workflow on wfReset, and wrote #wf-body again only in
     wfRender: until then the last step stays there (also while the next case starts, which
     measures the page with it). The same element object is given back, so React leaves it */
  let body = W.kept;
  if (Step || !body) body = W.kept = <div id="wf-body" key={W.v}>{Step ? <Step E={E} A={A} /> : null}</div>;
  const cards = S.cardsV ? (data[S.cardsState] || []) : [];
  return (
    <div className={cx('lc-panel', A.isOpen('sim') && 'open')} id="panel-sim">
      <Header E={E} A={A} />
      {' '}<div className="lc-panel-body tc-sim-panel-body">
        <div className="sim-pick-center" style={disp(S.centerDisp)}>
          <div id="sim-view-cities" style={S.citiesDisp ? { width: '100%', display: S.citiesDisp } : { width: '100%' }}>
            <p style={{ fontSize: '15px', color: 'var(--v-muted)', margin: '0 0 24px', textAlign: 'center' }}>Choose a city to open its case.</p>
            {' '}<div className="lc-state-bar" id="sim-state-bar" key={S.barV}>
              {S.barV ? SIM_STATES.map((s) => (
                <button key={s.key} className={'mls-state-card st-' + s.key} onClick={() => A.simGoToCity(s.key)}>
                  <span className="mls-state-abbr">{s.key.toUpperCase()}</span><span className="mls-state-name">{s.label}</span>
                </button>
              )) : null}
            </div>
          </div>
          {' '}<div id="sim-pick" style={disp(S.pickDisp)} className="sim-pick-screen">
            <div className="sim-pick-top-bar">
              <button type="button" className="sim-back-nav-btn" onClick={A.simBackToCities}>
                {' '}<span className="sim-back-nav-arr">&larr;</span>
                {' '}<span>Choose another state</span>{' '}
              </button>
              {' '}<div className="sim-active-location-chip" id="sim-location-chip">
                <span className="sim-loc-dot"></span>
                {' '}<span id="sim-location-chip-text">{S.chip === null ? <>California Market &middot; Seller &amp; Buyer Cases</> : S.chip}</span>
              </div>
            </div>
            {' '}<div className="sim-pick-hero">
              <div className="sim-hero-eyebrow">Real-World Case Simulation</div>
              {' '}<h2 className="sim-hero-title" id="sim-hero-title">{S.hero === null ? 'California Real Estate Case File' : S.hero}</h2>
              {' '}<p className="sim-hero-lead">Each case is a real, closed SkillCloud transaction: review authentic client emails, prepare the disclosures each state requires, and coordinate critical contract milestones.</p>
            </div>
            {' '}<div className="lc-sc-grid" id="sim-cards" key={S.cardsV}>
              {cards.map((sc, i) => <SimCard key={i} sc={sc} st={S.cardsState} A={A} />)}
            </div>
          </div>
        </div>
        {' '}<div id="sim-play" style={disp(S.playDisp)}>
          <div id="sim-head"></div>
          {' '}<div className="lc-progress-track"><div className="lc-progress-fill" id="sim-prog"></div></div>
          {' '}<div className="lc-scorebar">
            <span className="lc-chip" id="sim-step-chip"></span>
            {' '}<span className="lc-chip" id="sim-score-chip"></span>
            {' '}<button className="lc-chip-btn" onClick={A.simReset}>&larr; Scenarios</button>
          </div>
          {' '}<div className="lc-scenario-box" id="sim-body"></div>
        </div>
        {' '}<div id="sim-workflow" style={{ display: S.wfDisp }}>
          <div id="wf-scorebar-fallback" className="lc-scorebar" style={disp(T.pipe.fb)}>
            <div className="lc-progress-track"><div className="lc-progress-fill" id="wf-prog" style={T.fb.width ? { width: T.fb.width } : undefined}></div></div>
            {' '}<span className="lc-chip" id="wf-step-chip">{T.fb.chip === null ? 'Step 1 of 8' : T.fb.chip}</span>
            {' '}<span className="lc-chip wf-label-chip" id="wf-label-chip">{T.fb.label === null ? 'Client Email' : T.fb.label}</span>
            {' '}<button className="lc-chip-btn" onClick={A.wfRestartCase} title="Reset case to beginning">&#8635; Reset Case</button>
            {' '}<button className="lc-chip-btn" onClick={A.wfReset}>&larr; Scenarios</button>
          </div>
          {' '}<div id="wf-score-float" className="wf-score-float" style={{ display: 'none' }}></div>
          {' '}{body}
        </div>
      </div>
    </div>
  );
}
