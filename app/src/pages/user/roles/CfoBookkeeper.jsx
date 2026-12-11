/* ══════════════════════════════════════════════════════════
   CFO & Bookkeeper (was roles/cfo-bookkeeper.html): the start screen, the
   shell with its sections, the Case Simulator (a month-end reconciliation
   in seven steps), Prompt Practice, the Deadline Quiz and the resources.
   The shared mechanics are in engine.jsx and hub.jsx. Opens once the
   Introduction is finished and the simulation is assigned (App.jsx SIMS).
   ══════════════════════════════════════════════════════════ */
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';
import { useRolePage, actions, useRoleMount, resumeHooks, shellSections, cx, RoleShell, SimPanel, PromptPanel, QuizPanel, WfLayers, WfNav, WfField, WfDecision, WfFinalScore, EmailStep } from './engine.jsx';
import { RoleHub, HUBS } from './hub.jsx';
import { DASH_CSS, Hero, Stats, Mode, MODE_ICONS, ResourcesCard, ModesSection, Compose } from './dash.jsx';
import { QUIZ, PROMPTS } from './cfo-data.js';

const ROLE = 'cfo';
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
      <style>{DASH_CSS}</style>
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

      <Hero title="CFO & Bookkeeper" desc="Practice month-end bookkeeping and reporting, drafting variance memos, AR explanations, and vendor emails, with Claude as your financial writing partner." />

      <Stats role={ROLE} />

      <ModesSection sub="Start with the Case Simulator, then come back to the others.">
        <Mode A={A} n={1} featured panel="sim" name="Case Simulator" cta="Launch"
          icon={MODE_ICONS.sim}
          desc="A full real bookkeeping workflow end to end: a commission log reconciliation with a seeded discrepancy, a P&L narrative, and vendor communication."
          count={<><strong>1</strong> full case, reconciliation to report</>} />
        <Mode A={A} n={2} panel="prompt" name="Prompt Practice" cta="Practice"
          icon={MODE_ICONS.prompt}
          desc="Draft variance memos, explain financial concepts, create bookkeeping checklists, write vendor communications, and produce investor update narratives using Claude. Customize real parameters and copy the finished prompt."
          count={<><strong>8</strong> interactive prompts</>} />
        <Mode A={A} n={3} panel="quiz" name="Deadline Quiz" cta="Start"
          icon={MODE_ICONS.quiz}
          desc="Test your bookkeeping knowledge: month-end close timelines, AR aging action windows, reconciliation checkpoints, and reporting cycles."
          count={<><strong>6</strong> questions</>} />
        <ResourcesCard A={A} />
      </ModesSection>

      <RoleFooter />
      <RoleHub E={E} A={A} C={HUBS.cfo} card={E.resume.card} />
      <WfLayers E={E} A={A} />
    </Page>
  );
}
