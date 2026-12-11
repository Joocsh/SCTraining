/* ══════════════════════════════════════════════════════════
   CFO & Bookkeeper (was roles/cfo-bookkeeper.html): the start screen, the
   shell with its sections, the Case Simulator (a month-end reconciliation
   in seven steps), Prompt Practice, the Deadline Quiz and the resources.
   The shared mechanics are in engine.jsx and hub.jsx. Opens once the
   Introduction is finished and the simulation is assigned (App.jsx SIMS).
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';
import { useRolePage, actions, useRoleMount, resumeHooks, shellSections, cx, RoleShell, SimPanel, PromptPanel, QuizPanel, WfLayers, WfNav, WfField, WfDecision, WfFinalScore, EmailStep } from './engine.jsx';
import { RoleHub, HUBS } from './hub.jsx';
import { QUIZ, PROMPTS } from './cfo-data.js';

const PAGE_CSS = `
  .rd-modes-grid{align-items:stretch}
  .rd-mode-card{
    opacity:0;transform:translateY(10px);animation:rdxIn .45s ease forwards;
    transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;
  }
  .rd-mode-card:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(10,38,71,.1);border-color:rgba(23,195,212,.4)}
  .rd-mode-card:nth-child(1){animation-delay:.04s}
  .rd-mode-card:nth-child(2){animation-delay:.1s}
  .rd-mode-card:nth-child(3){animation-delay:.16s}
  .rd-mode-card:nth-child(4){animation-delay:.22s}
  @keyframes rdxIn{to{opacity:1;transform:none}}
  @media (prefers-reduced-motion: reduce){.rd-mode-card{animation:none;opacity:1;transform:none}}

  .rd-mode-card.rdx-featured{grid-column:1 / -1;border-color:rgba(23,195,212,.35);background:linear-gradient(180deg,#fff, #f8fdfe)}
  .rdx-ordinal{font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--v-cyan-d,#0fa6b6)}

  .rdx-ledger{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:14px}
  .rdx-ledger-item{font-size:12.5px;color:var(--muted);display:flex;align-items:center;gap:6px}
  .rdx-ledger-item b{color:var(--navy,#0a2647);font-variant-numeric:tabular-nums}
`;

const ROLE = 'cfo';
const MODES = [{ id: 'sim', total: 1 }, { id: 'prompt', total: 8 }, { id: 'quiz', total: 6 }];
const LEAD = { fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' };

/* ── the case, step by step ── */
function Step0({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Commission Log</div>
      <p style={LEAD}>Month-end close is due. Review this month&#39;s commission log before reconciling it against the bank deposits.</p>
      <div className="wf-form-section">
        <h4>March Commission Log</h4>
        <WfField id="wf-cfo-a1" label="Agent A. Reyes, Closing #4412" val="$4,850.00" ro />
        <WfField id="wf-cfo-a2" label="Agent A. Reyes, Closing #4438" val="$4,850.00" ro />
        <WfField id="wf-cfo-a3" label="Agent T. Nolan, Closing #4419" val="$6,120.00" ro />
        <WfField id="wf-cfo-a4" label="Agent M. Ibarra, Closing #4427" val="$3,975.00" ro />
        <WfField id="wf-cfo-total" label="Log Total" val="$19,795.00" ro />
      </div>
      <div className="lc-callout-warn">Look closely, closings #4412 and #4438 are both billed to A. Reyes for the same $4,850.00 amount. Confirm whether that&#39;s two real closings or a duplicate entry before moving on.</div>
      <WfNav A={A} />
    </div>
  );
}
function Step1({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Bank Reconciliation</div>
      <p style={LEAD}>Compare the commission log against the actual bank deposits for the month.</p>
      <div className="wf-form-section">
        <h4>Bank Deposits (Commission Income)</h4>
        <WfField id="wf-cfo-bank1" label="Deposit, A. Reyes #4412" val="$4,850.00" ro />
        <WfField id="wf-cfo-bank2" label="Deposit, T. Nolan #4419" val="$6,120.00" ro />
        <WfField id="wf-cfo-bank3" label="Deposit, M. Ibarra #4427" val="$3,975.00" ro />
        <WfField id="wf-cfo-banktotal" label="Bank Total" val="$14,945.00" ro />
      </div>
      <div className="lc-callout-warn">The commission log shows $19,795.00 but the bank only shows $14,945.00 in actual deposits, a $4,850.00 gap. That matches the suspected duplicate entry from Step 1.</div>
      <WfNav A={A} prev />
    </div>
  );
}
function Step2({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Discrepancy Decision</div>
      <p style={LEAD}>You&#39;ve confirmed closing #4438 was entered by mistake, it&#39;s the same closing as #4412 with a typo&#39;d closing number. Make the right call.</p>
      <WfDecision E={E} id="wf-discrepancy-decision"
        q="You're confident #4438 is a duplicate of #4412. What's the correct way to handle it?"
        choices={[
          { t: "Correct the log with a documented adjusting entry noting the duplicate and the reason, so there's a clear audit trail.", ok: true },
          { t: 'Just delete the duplicate row silently so the totals match.', ok: false },
          { t: 'Leave both entries in and adjust the bank total instead to make the numbers agree.', ok: false }
        ]}
        fb="Every correction to a financial record needs a documented trail explaining what was wrong and why it was changed. Silently deleting an entry or adjusting the wrong side of the reconciliation to force a match erases the evidence of what actually happened, which is exactly what an audit or a future discrepancy would need." />
      <WfNav A={A} prev />
    </div>
  );
}
function Step3({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Corrected Summary</div>
      <p style={LEAD}>Finalize the corrected commission summary with the adjustment documented.</p>
      <div className="wf-form-section">
        <h4>Corrected Commission Summary</h4>
        <WfField id="wf-cfo-corrected-total" label="Corrected Total" val="$14,945.00" ro />
        <WfField id="wf-cfo-adjustment" label="Adjustment Note" val="Removed duplicate entry #4438 (data entry error, same closing as #4412)" />
      </div>
      <div className="wf-signed-banner">&#10003; Corrected commission log now matches bank deposits exactly: $14,945.00</div>
      <WfNav A={A} prev />
    </div>
  );
}
function Compose({ to, subjId, subj, children }) {
  return (
    <div className="wf-compose">
      <div className="wf-compose-header">
        <div className="wf-compose-field">
          <span className="wf-compose-lbl">To:</span>{' '}
          <input type="text" defaultValue={to} readOnly />
        </div>
        <div className="wf-compose-field">
          <span className="wf-compose-lbl">Subject:</span>{' '}
          <input type="text" id={subjId} defaultValue={subj} />
        </div>
      </div>
      <div className="wf-compose-body">{children}</div>
    </div>
  );
}
function Step4({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: P&amp;L Narrative</div>
      <p style={LEAD}>Draft the month-end P&amp;L narrative using the corrected figures.</p>
      <Compose to="Leadership Team" subjId="wf-cfo-pl-subj" subj="March P&L Narrative">
        <EmailStep id="wf-cfo-pl-body" role="cfo" scenario="cfo-pl-summary" prompt="P&L summary to leadership, March commission income"
          placeholder="Summarize March commission income ($14,945.00 corrected), note the data entry correction, and flag anything unusual for leadership review." />
      </Compose>
      <WfNav A={A} prev />
    </div>
  );
}
function Step5({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Vendor Email</div>
      <p style={LEAD}>A vendor invoice is 45 days overdue. Address it before closing the books for the month.</p>
      <Compose to="Accounts Payable, Summit Office Supply" subjId="wf-cfo-vendor-subj" subj="Invoice #8823, Payment Confirmation">
        <EmailStep id="wf-cfo-vendor-body" role="cfo" scenario="cfo-vendor-payment" prompt="Vendor payment/apology email, $3,200 overdue invoice"
          placeholder="Acknowledge the oversight on the $3,200 invoice from 45 days ago, confirm the details, and provide a payment date within 10 business days. Professional, apologetic tone." />
      </Compose>
      <WfNav A={A} prev />
    </div>
  );
}
const ROWS = ['Reviewed the commission log for discrepancies', 'Reconciled the log against actual bank deposits', 'Handled the duplicate entry with a documented correction',
  'Finalized the corrected commission summary', 'Drafted the P&L narrative', 'Addressed the overdue vendor invoice'];
function Step6({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Wrap-Up</div>
      <p style={LEAD}>Review the workflow validation below.</p>
      <WfFinalScore E={E} id="wf-eval-container" role="cfo" stateKey="general" total={1} />
      <div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation: March Month-End Close</div>
        {ROWS.map((r) => <div key={r} className="wf-score-row"><div className="wf-score-dot done"></div><span>{r}</span></div>)}
      </div>
      <div className="lc-result" style={{ marginTop: '16px' }}>
        <div className="lc-result-pct" style={{ fontSize: '36px' }}>&#10003;</div>
        <p><strong>Full Bookkeeping Workflow Complete.</strong></p>
        <p style={{ fontSize: '13.5px', color: 'var(--v-muted)' }}>You reconciled a real seeded discrepancy with zero errors, and handled the correction the right way.</p>
        <div className="lc-result-actions">{' '}
          <button className="lc-result-btn primary" onClick={A.wfRestart}>Restart Workflow</button>{' '}
          <button className="lc-result-btn outline" onClick={A.wfReset}>Back to Scenarios</button>{' '}
        </div>
      </div>
    </div>
  );
}

const SIM = [
  { type: 'workflow', tag: 'CFO/Bookkeeper · Full Case', title: 'Month-End Reconciliation: Full Bookkeeping Workflow',
    desc: 'A commission log reconciliation with a real seeded discrepancy, a P&L narrative, and vendor communication.',
    stepCount: 7,
    wfLabels: ['Commission Log', 'Bank Reconciliation', 'Discrepancy Decision', 'Corrected Summary', 'P&amp;L Narrative', 'Vendor Email', 'Wrap-Up'],
    wfSteps: [Step0, Step1, Step2, Step3, Step4, Step5, Step6] }
];

const CFG = {
  role: ROLE, roleName: 'CFO & Bookkeeper',
  roleDesc: 'Practice month-end bookkeeping and reporting, drafting variance memos, AR explanations, and vendor emails, with Claude as your financial writing partner.',
  sections: [
    { id: 'sim', name: 'Case Simulator', desc: 'A full real bookkeeping workflow end to end: a commission log reconciliation with a seeded discrepancy, a P&L narrative, and vendor communication.' },
    { id: 'prompt', name: 'Prompt Practice', desc: 'Draft variance memos, explain financial concepts, create bookkeeping checklists, write vendor communications, and produce investor update narratives using Claude. Customize real parameters and copy the finished prompt.' },
    { id: 'quiz', name: 'Deadline Quiz', desc: 'Test your bookkeeping knowledge: month-end close timelines, AR aging action windows, reconciliation checkpoints, and reporting cycles.' },
    { id: 'resources', name: 'Resources', desc: 'Prompt library and role playbooks. Study before practicing or keep open during your sessions.' }
  ],
  sim: SIM, quiz: QUIZ, prompts: PROMPTS, hub: HUBS.cfo
};

/* the page's own progress block (loadProgress / resetProgress) */
function readProgress() {
  let sum = 0, max = 0;
  const vals = {};
  MODES.forEach((m) => { const v = parseInt(localStorage.getItem('sc_' + ROLE + '_' + m.id) || '0', 10); vals[m.id] = v; sum += v; max += m.total; });
  return { pct: max > 0 ? Math.round(sum / max * 100) : 0, vals };
}
function Stats() {
  const [p, setP] = useState(readProgress);
  const [bar, setBar] = useState(null);
  const t = useRef(null);
  const load = () => { const r = readProgress(); setP(r); clearTimeout(t.current); t.current = setTimeout(() => setBar(r.pct), 200); };
  useEffect(() => { t.current = setTimeout(() => setBar(p.pct), 200); return () => clearTimeout(t.current); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const reset = () => {
    if (!window.confirm('Reset all progress for this role?')) return;
    MODES.forEach((m) => localStorage.removeItem('sc_' + ROLE + '_' + m.id));
    load();
  };
  return (
    <section className="rd-stats-section">
      <div className="rd-stats-inner">
        <div className="rd-stats-overall">
          <div className="rd-stats-meta">
            <span className="rd-stats-label">Your overall progress</span>
            <span className="rd-stats-pct" id="overall-pct-num">{p.pct}% Completed</span>
          </div>
          <div className="rd-stats-track">
            <div className="rd-stats-fill" id="overall-bar-fill" style={bar === null ? undefined : { width: bar + '%' }}></div>
          </div>
          <div className="rdx-ledger">
            <span className="rdx-ledger-item">Case Simulator <b id="rdx-sim">{p.vals.sim}/1</b></span>
            <span className="rdx-ledger-item">Prompt Practice <b id="rdx-prompt">{p.vals.prompt}/8</b></span>
            <span className="rdx-ledger-item">Deadline Quiz <b id="rdx-quiz">{p.vals.quiz}/6</b></span>
          </div>
          <div className="rd-stats-footer">
            <button className="rd-reset-btn" onClick={reset}>Reset progress</button>
          </div>
        </div>
      </div>
    </section>
  );
}

const ModeIcon = ({ children }) => <div className="rd-mode-icon-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</svg></div>;
function Mode({ A, n, icon, name, desc, count, cta, panel, featured }) {
  return (
    <div className={cx('rd-mode-card', featured && 'rdx-featured')}>
      <div className="rd-mode-top">
        <ModeIcon>{icon}</ModeIcon>
        <span className="rdx-ordinal">Module 0{n}</span>
      </div>
      <div className="rd-mode-name">{name}</div>
      <p className="rd-mode-desc">{desc}</p>
      <div className="rd-mode-footer">
        <span className="rd-mode-count">{count}</span>
        <a className="rd-mode-cta" href="#" onClick={(e) => { e.preventDefault(); A.openPanel(panel); }}>{cta} &rarr;</a>
      </div>
    </div>
  );
}

function Resources({ A }) {
  return (
    <div className={cx('rd-resources-panel', A.isOpen('resources') && 'open')} id="resources-panel">
      <div className="rd-materials-inner">
        <div className="rd-warn">
          <h4>Important reminder</h4>
          <p>Claude is not a licensed accountant, CPA, or financial advisor. A qualified professional should review all financial outputs before official use. Never enter banking credentials, tax ID numbers, or proprietary financial data into Claude.</p>
        </div>
        <div className="rd-glance">
          <h4>Your role at a glance</h4>
          <p>Manage month-end bookkeeping and reconciliation · Draft financial memos and narratives · Communicate with vendors and investors · Build financial templates and checklists · Explain financial concepts to stakeholders.</p>
        </div>
        <details className="mod" open><summary><span className="num">1</span>Financial document drafting</summary><div className="body">
          <div className="prompt"><span className="lbl">VARIANCE MEMO</span>Draft a Q1 budget variance memo. Budgeted $45,000 revenue, achieved $52,000 (15.6% above). OpEx $38,000 vs $35,000 budget (8.6% over). 200-word executive summary.</div>
        </div></details>
        <details className="mod"><summary><span className="num">2</span>Explaining financial concepts</summary><div className="body">
          <div className="prompt"><span className="lbl">EXPLAIN</span>Explain accounts receivable aging in plain English for a new bookkeeper. Include what it is, why it matters in real estate, and what action to take at 30, 60, and 90+ days overdue.</div>
        </div></details>
        <details className="mod"><summary><span className="num">3</span>Creating financial templates</summary><div className="body">
          <div className="prompt"><span className="lbl">MONTHLY CHECKLIST</span>Create a monthly bookkeeping task checklist. Week 1: reconcile bank accounts, review AP. Week 2: payroll, expense categorization. Week 3: AR follow-ups, vendor invoices. Week 4: month-end close, statement review.</div>
        </div></details>
        <details className="mod"><summary><span className="num">4</span>Vendor &amp; client communication</summary><div className="body">
          <div className="prompt"><span className="lbl">PAYMENT EMAIL</span>Write a professional email to a vendor with an outstanding invoice of $3,200 from 45 days ago. Acknowledge the oversight, confirm details, provide a payment date within 10 business days. Professional, apologetic tone.</div>
        </div></details>
        <details className="mod"><summary><span className="num">5</span>Financial report narratives</summary><div className="body">
          <div className="prompt"><span className="lbl">INVESTOR UPDATE</span>Write a brief investor update: NOI this quarter $128,000, up from $112,000. Occupancy 96%. One property had a $8,500 HVAC repair. Expect Q3 NOI between $130,000 to 135,000.</div>
        </div></details>
      </div>
    </div>
  );
}

export default function CfoBookkeeper() {
  useSite();
  const E = useRolePage(CFG);
  E.secs = shellSections(CFG.sections);
  const A = actions(E);
  E.resume = useSimResume('cfo', resumeHooks(E, A));
  useRoleMount(E, A);
  return (
    <Page title="CFO & Bookkeeper · SkillCloud Academy"
      description="Practice CFO and bookkeeping tasks: variance memos, financial templates, vendor communications, and investor reporting using Claude."
      css={['/assets/css/styles.css?v=20261022', '/assets/css/role-dash.css', '/assets/css/workflow.css', '/assets/css/role-shell.css', '/assets/css/role-hub.css?v=20260925f']}>
      <style>{PAGE_CSS}</style>
      <RoleShell E={E} A={A}>
        <SimPanel E={E} A={A} title="Case Simulator — CFO & Bookkeeper"
          intro="Run the full month-end reconciliation workflow end to end, with an embedded decision point and a real evaluation score." />
        <PromptPanel E={E} A={A} title="Prompt Practice — CFO & Bookkeeper"
          info="Select a financial task from the sidebar, customize its parameters, and watch the prompt update live. Copy the final prompt straight into Claude." />
        <QuizPanel E={E} A={A} title="Deadline Quiz — CFO & Bookkeeper" heading="Bookkeeping Knowledge Quiz"
          text="Test your knowledge of reconciliation practices, AR aging, and month-end close cadence. The clock runs while you answer." study="../study-guide.html#cfo" />
        <Resources A={A} />
      </RoleShell>
      <Nav up="../" {...ROLE_NAV} />
      <RoleNudge />

      <section className="rd-hero">
        <div className="orb orb-1" aria-hidden="true"></div>
        <div className="orb orb-2" aria-hidden="true"></div>
        <div className="orb orb-3" aria-hidden="true"></div>
        <div className="orb orb-4" aria-hidden="true"></div>
        <div className="orb orb-5" aria-hidden="true"></div>
        <div className="rd-hero-inner">
          <a className="rd-back" href="../index.html#simulations">All Roles</a>
          <h1>CFO &amp; Bookkeeper</h1>
          <p className="rd-hero-desc">Practice month-end bookkeeping and reporting, drafting variance memos, AR explanations, and vendor emails, with Claude as your financial writing partner.</p>
        </div>
      </section>

      <Stats />

      <section className="rd-modes-section" id="practice">
        <div className="rd-modes-inner">
          <div className="rd-section-header">
            <p className="rd-eyebrow">Practice Modes</p>
            <h2 className="rd-section-title">Choose your training</h2>
            <p className="rd-section-sub">Start with the Case Simulator, then come back to the others.</p>
          </div>
          <div className="rd-modes-grid">
            <Mode A={A} n={1} featured panel="sim" name="Case Simulator" cta="Launch"
              icon={<><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><line x1="12" y1="7.5" x2="12" y2="12.5" /><line x1="10.5" y1="13.8" x2="6" y2="16.7" /><line x1="13.5" y1="13.8" x2="18" y2="16.7" /></>}
              desc="A full real bookkeeping workflow end to end: a commission log reconciliation with a seeded discrepancy, a P&L narrative, and vendor communication."
              count={<><strong>1</strong> full case, reconciliation to report</>} />
            <Mode A={A} n={2} panel="prompt" name="Prompt Practice" cta="Practice"
              icon={<><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" /></>}
              desc="Draft variance memos, explain financial concepts, create bookkeeping checklists, write vendor communications, and produce investor update narratives using Claude. Customize real parameters and copy the finished prompt."
              count={<><strong>8</strong> interactive prompts</>} />
            <Mode A={A} n={3} panel="quiz" name="Deadline Quiz" cta="Start"
              icon={<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>}
              desc="Test your bookkeeping knowledge: month-end close timelines, AR aging action windows, reconciliation checkpoints, and reporting cycles."
              count={<><strong>6</strong> questions</>} />
            <div className={cx('rd-mode-card rd-mode-resources', A.isOpen('resources') && 'open')} onClick={A.toggleResources} role="button" tabIndex="0">
              <ModeIcon><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></ModeIcon>
              <div className="rd-res-body">
                <div className="rd-mode-name">Resources</div>
                <p className="rd-mode-desc">Prompt library and role playbooks. Study before practicing or keep open during your sessions.</p>
              </div>
              <span className="rd-mode-cta">View Prompts <svg className="res-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6" /></svg></span>
            </div>
          </div>
        </div>
      </section>

      <RoleFooter />
      <RoleHub E={E} A={A} C={HUBS.cfo} card={E.resume.card} />
      <WfLayers E={E} A={A} />
    </Page>
  );
}
