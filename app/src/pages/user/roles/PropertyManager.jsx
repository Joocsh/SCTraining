/* ══════════════════════════════════════════════════════════
   Property Manager (was roles/property-manager.html): the start screen,
   the shell with its sections, Prompt Practice, the Deadline Quiz and the
   resources. Its Case Simulator card opens the Property Manager test drive
   inside the shell (role-shell.js "ext0"); the page's own leasing case
   (seven steps) stays outside the shell, as on the plain page, and is
   reached only by a case saved earlier. Progress is kept under "lc".
   The shared mechanics are in engine.jsx, hub.jsx and dash.jsx.
   ══════════════════════════════════════════════════════════ */
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';
import { useRolePage, actions, useRoleMount, resumeHooks, shellSections, cx, RoleShell, SimPanel, PromptPanel, QuizPanel, WfLayers, WfNav, WfField, WfDecision, WfFinalScore, EmailStep } from './engine.jsx';
import { RoleHub, HUBS } from './hub.jsx';
import { DASH_CSS, Hero, Stats, Mode, MODE_ICONS, ResourcesCard, ModesSection, Compose } from './dash.jsx';
import { QUIZ, PROMPTS } from './pm-data.js';

const ROLE = 'lc';
const LEAD = { fontSize: '13.5px', color: 'var(--v-muted)', margin: '0 0 16px' };
const MARCUS = 'Marcus Webb <mwebb@email.com>';
const SIM_DESC = 'Run the full Property Manager cycle on one real case: a lead lands on your pipeline board, you screen it on a live call, tour it, verify it with a paid TurboTenant application, compare applicants, close the lease — then handle a maintenance emergency with real vendor emails.';

/* ── the leasing case, step by step ── */
function Step0({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 1: Rental Inquiry</div>
      <p style={LEAD}>A prospective tenant just inquired about a vacant unit. Read the inquiry, then draft your reply.</p>
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject">Interested in the listing at 1204 Atlantic Ave</div>
          <div className="wf-email-meta">
            <div className="wf-email-row"><span className="wf-email-row-lbl">From:</span> Marcus Webb &lt;mwebb@email.com&gt;</div>
            <div className="wf-email-row"><span className="wf-email-row-lbl">To:</span> Leasing Coordinator</div>
          </div>
        </div>
        <div className="wf-email-body">
          <p>Hi, I saw your listing for the 2 bedroom at 1204 Atlantic Ave, Virginia Beach. Is it still available? I&#39;d love to see it and get an application if possible.</p>
          <p>Marcus Webb</p>
        </div>
      </div>
      <div className="wf-form-section">
        <h4>Listing Reference</h4>
        <WfField id="wf-lc-addr" label="Unit" val="1204 Atlantic Ave, Virginia Beach, VA, 2BR/1BA" ro />
        <WfField id="wf-lc-rent" label="Monthly Rent" val="$1,850" ro />
        <WfField id="wf-lc-avail" label="Available Date" val="June 1" ro />
      </div>
      <Compose to={MARCUS} subjId="wf-lc-reply-subj" subj="RE: 1204 Atlantic Ave, still available">
        <EmailStep id="wf-lc-reply-body" role="lc" scenario="lc-rental-inquiry-reply" prompt="Rental inquiry reply, 1204 Atlantic Ave"
          placeholder={'Compose your reply here...\n\nConfirm availability, invite them to schedule a showing, and attach or link the application.'} />
      </Compose>
      <WfNav A={A} />
    </div>
  );
}
function Step1({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 2: Application Intake &amp; Screening</div>
      <p style={LEAD}>Marcus toured the unit and submitted an application. Review the intake checklist before making a screening decision.</p>
      <div className="wf-form-section">
        <h4>Application Checklist</h4>
        <WfField id="wf-lc-income" label="Stated Monthly Income" val="$6,200" ro />
        <WfField id="wf-lc-ratio" label="Income-to-Rent Ratio" val="3.35x (meets the standard 3x minimum)" ro />
        <WfField id="wf-lc-credit" label="Credit Check" val="Completed, no adverse findings" ro />
        <WfField id="wf-lc-background" label="Background Check" val="Completed, no adverse findings" ro />
        <WfField id="wf-lc-refs" label="Rental References" val="Previous landlord confirmed, no issues" ro />
      </div>
      <div className="lc-callout-info">Real checklist item: income, credit, background, and rental history all need to be verified and documented before any approval decision, whether conditional, approved, or denied.</div>
      <WfNav A={A} prev />
    </div>
  );
}
function Step2({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 3: Screening Decision</div>
      <p style={LEAD}>The property owner calls with a request. Make the right call before moving forward.</p>
      <WfDecision E={E} id="wf-fair-housing-decision"
        q={'The property owner calls and says: "I noticed on the application that they have two young kids. I\'d rather rent to someone without children, this is a quiet building." What do you do?'}
        choices={[
          { t: 'Explain that rejecting an applicant based on familial status is illegal under the Fair Housing Act, and proceed with screening based only on income, credit, and background.', ok: true },
          { t: "Tell the owner you'll quietly note it and find another reason to deny the application if needed.", ok: false },
          { t: "Agree, since it's the owner's property and their decision to make.", ok: false }
        ]}
        fb="Familial status is a protected class under the federal Fair Housing Act. An owner's preference cannot override that, and a leasing coordinator who helps construct a pretextual denial is participating in the violation, not just following instructions. Screening criteria have to be applied the same way to every applicant." />
      <WfNav A={A} prev />
    </div>
  );
}
function Step3({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 4: Conditional Approval Email</div>
      <p style={LEAD}>Screening is complete and clean. Send the conditional approval and request final documentation.</p>
      <Compose to={MARCUS} subjId="wf-lc-approval-subj" subj="Your Application: Conditionally Approved">
        <EmailStep id="wf-lc-approval-body" role="lc" scenario="lc-conditional-approval" prompt="Conditional approval email, 1204 Atlantic Ave applicant"
          placeholder="Confirm the application is conditionally approved pending final employment verification, and request the last two pay stubs plus an offer letter within 48 hours." />
      </Compose>
      <div className="lc-callout-warn">Keep denial and approval language factual and consistent every time. Any adverse decision needs a compliant adverse action notice, not an informal email.</div>
      <WfNav A={A} prev />
    </div>
  );
}
function Step4({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 5: Lease Terms</div>
      <p style={LEAD}>Employment verification came back clean. Draft the key lease terms before sending the lease for signature.</p>
      <div className="wf-form-section">
        <h4>Lease Terms</h4>
        <WfField id="wf-lc-term" label="Lease Term" val="12 months, June 1 to May 31" />
        <WfField id="wf-lc-rentfinal" label="Monthly Rent" val="$1,850" />
        <WfField id="wf-lc-deposit" label="Security Deposit" val="$1,850 (one month rent)" />
        <WfField id="wf-lc-pets" label="Pet Policy" val="One cat, $300 pet deposit, no additional pet rent" />
        <WfField id="wf-lc-latefee" label="Late Fee Policy" val="$75 if rent is not received by the 5th" />
      </div>
      <WfNav A={A} prev />
    </div>
  );
}
function Step5({ A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 6: Move-In Coordination</div>
      <p style={LEAD}>The lease is signed. Coordinate the move-in details before June 1.</p>
      <div className="wf-form-section">
        <h4>Move-In Checklist</h4>
        <WfField id="wf-lc-keys" label="Key Pickup" val="Leasing office, June 1, 9am to 5pm" />
        <WfField id="wf-lc-utilities" label="Utility Transfer" val="Reminder sent to set up electric and water in tenant name before move-in" />
        <WfField id="wf-lc-inspection" label="Move-In Inspection" val="Checklist due back within 48 hours of move-in" ro />
      </div>
      <div className="lc-callout-info">A documented move-in inspection protects both the tenant and the owner when it comes time to return the security deposit.</div>
      <WfNav A={A} prev />
    </div>
  );
}
const ROWS = ['Responded to the rental inquiry and scheduled a showing', 'Completed income, credit, background, and reference screening', 'Handled the fair housing question correctly',
  'Sent the conditional approval and collected final documentation', 'Drafted the key lease terms', 'Coordinated move-in and the inspection deadline'];
function Step6({ E, A }) {
  return (
    <div className="wf-step-wrap">
      <div className="wf-step-label-row">Step 7: Wrap-Up</div>
      <p style={LEAD}>Compose the move-in confirmation, then review the workflow validation below.</p>
      <Compose to={MARCUS} subjId="wf-lc-close-subj" subj="Welcome Home: Move-In Details for 1204 Atlantic Ave">
        <EmailStep id="wf-lc-close-body" role="lc" scenario="lc-move-in-email" prompt="Move-in details email, 1204 Atlantic Ave"
          placeholder="Confirm key pickup details, the utility transfer reminder, and the move-in inspection deadline." />
      </Compose>
      <WfFinalScore E={E} id="wf-eval-container" role="lc" stateKey="general" total={1} />
      <div className="wf-score-card">
        <div className="wf-score-header">Workflow Validation: 1204 Atlantic Ave</div>
        {ROWS.map((r) => <div key={r} className="wf-score-row"><div className="wf-score-dot done"></div><span>{r}</span></div>)}
      </div>
      <div className="lc-result" style={{ marginTop: '16px' }}>
        <div className="lc-result-pct" style={{ fontSize: '36px' }}>&#10003;</div>
        <p><strong>Full Leasing Workflow Complete.</strong></p>
        <p style={{ fontSize: '13.5px', color: 'var(--v-muted)' }}>You guided an applicant from first inquiry through move-in, including a real fair housing decision along the way.</p>
        <div className="lc-result-actions">{' '}
          <button className="lc-result-btn primary" onClick={A.wfRestart}>Restart Workflow</button>{' '}
          <button className="lc-result-btn outline" onClick={A.wfReset}>Back to Scenarios</button>{' '}
        </div>
      </div>
    </div>
  );
}

const SIM = [
  { type: 'workflow', tag: 'Leasing · Full Case', title: 'Application to Move-In: Full Leasing Workflow',
    desc: 'A rental inquiry moves from first contact through screening, a real fair housing decision, lease drafting, and move-in coordination.',
    stepCount: 7,
    wfLabels: ['Rental Inquiry', 'Application Intake', 'Screening Decision', 'Conditional Approval', 'Lease Terms', 'Move-In Coordination', 'Wrap-Up'],
    wfSteps: [Step0, Step1, Step2, Step3, Step4, Step5, Step6] }
];

const CFG = {
  role: ROLE, roleName: 'Property Manager',
  roleDesc: 'Practice the full tenant lifecycle: lead screening, tours, verified TurboTenant applications, applicant comparison, lease execution, and maintenance coordination with vendors.',
  sections: [
    { id: null, name: 'Property Manager Case Simulator', desc: SIM_DESC, href: '../testdrive-propertymanager.html' },
    { id: 'prompt', name: 'Prompt Practice', desc: 'Draft inquiry replies, conditional approval letters, denials, move-in instructions, and renewal offers using Claude. Customize real parameters and copy the finished prompt.' },
    { id: 'quiz', name: 'Deadline Quiz', desc: 'Test your knowledge of fair housing rules, application processing timelines, adverse action notice requirements, and lease compliance checkpoints.' },
    { id: 'resources', name: 'Resources', desc: 'Prompt library and role playbooks. Study before practicing or keep open during your sessions.' }
  ],
  sim: SIM, quiz: QUIZ, prompts: PROMPTS, hub: HUBS.pm
};

function Resources({ A }) {
  return (
    <div className={cx('rd-resources-panel', A.isOpen('resources') && 'open')} id="resources-panel">
      <div className="rd-materials-inner">
        <div className="rd-glance">
          <h4>Your role at a glance</h4>
          <p>Respond to inquiries and schedule showings · Screen applicants and verify documentation · Draft, review and manage leases · Coordinate move-ins and move-outs · Handle renewals and communicate with property managers.</p>
        </div>
        <details className="mod" open><summary><span className="num">1</span>Responding to rental inquiries</summary><div className="body">
          <div className="prompt"><span className="lbl">EXAMPLE PROMPT</span>Write a professional response to a rental inquiry for a 2 bedroom apartment at 1204 Atlantic Ave, Virginia Beach. Monthly rent $1,850. Available June 1. Include a placeholder application link and note showings are by appointment.</div>
        </div></details>
        <details className="mod"><summary><span className="num">2</span>Applicant communication</summary><div className="body">
          <div className="prompt"><span className="lbl">CONDITIONAL APPROVAL</span>Write an email to a rental applicant letting them know their application is approved pending verification of employment. Ask for last two pay stubs and an offer letter within 48 hours.</div>
          <div className="prompt"><span className="lbl">DENIAL LETTER</span>Write a professional denial letter for a rental application. Reason: insufficient income (did not meet 3x monthly rent). Be polite and do not elaborate on specifics.</div>
          <div className="callout warn"><h4>Stay compliant</h4>Denial letters touch fair housing and adverse action rules. Keep them factual, consistent, and reviewed by your manager before sending.</div>
        </div></details>
        <details className="mod"><summary><span className="num">3</span>Lease summaries &amp; review prep</summary><div className="body">
          <div className="prompt"><span className="lbl">EXAMPLE PROMPT</span>Summarize the key tenant obligations in the following residential lease. Highlight: rent due date, late fee policy, pet policy, maintenance responsibilities, and notice period for non-renewal. [Paste lease text]</div>
        </div></details>
        <details className="mod"><summary><span className="num">4</span>Move-in &amp; move-out communication</summary><div className="body">
          <div className="prompt"><span className="lbl">EXAMPLE PROMPT</span>Draft a move-in instruction email for a new tenant moving in June 1. Include placeholder for key pickup location/time, utility setup reminder, and a note about the move-in inspection checklist due within 48 hours.</div>
        </div></details>
        <details className="mod"><summary><span className="num">5</span>Lease renewal outreach</summary><div className="body">
          <div className="prompt"><span className="lbl">EXAMPLE PROMPT</span>Write a lease renewal offer to a tenant whose lease expires August 31. Offer a 12-month renewal at $1,950/month (up from $1,850). Friendly tone; emphasize the value of renewing.</div>
        </div></details>
      </div>
    </div>
  );
}

export default function PropertyManager() {
  useSite();
  const E = useRolePage(CFG);
  E.secs = shellSections(CFG.sections);
  const A = actions(E);
  E.resume = useSimResume('lc', resumeHooks(E, A));
  useRoleMount(E, A);
  return (
    <Page title="Property Manager · SkillCloud Academy"
      description="Practice leasing scenarios: rental inquiries, application communications, lease summaries, move-in coordination and renewal outreach."
      css={['/assets/css/styles.css?v=20261022', '/assets/css/role-dash.css', '/assets/css/workflow.css', '/assets/css/role-shell.css', '/assets/css/role-hub.css?v=20260925f']}>
      <style>{DASH_CSS}</style>
      <RoleShell E={E} A={A}>
        <PromptPanel E={E} A={A} title="Prompt Practice — Leasing Coordinator"
          info="Select a leasing task from the sidebar, customize its parameters, and watch the prompt update live. Copy the final prompt straight into Claude." />
        <QuizPanel E={E} A={A} title="Deadline Quiz — Leasing Coordinator" heading="Leasing Compliance Quiz"
          text="Test your knowledge of fair housing law, application screening rules, and lease compliance timelines. The clock runs while you answer." study="../study-guide.html#leasing" />
        <Resources A={A} />
      </RoleShell>
      <Nav up="../" {...ROLE_NAV} />
      <RoleNudge />
      <Hero title="Property Manager" desc="Practice the full tenant lifecycle: lead screening, tours, verified TurboTenant applications, applicant comparison, lease execution, and maintenance coordination with vendors." />
      <Stats role={ROLE} />
      <ModesSection sub="Each mode sharpens a different skill. Start with the Case Simulator, then come back to the others.">
        <Mode A={A} n={1} featured href="../testdrive-propertymanager.html" name="Property Manager Case Simulator" cta="Launch"
          icon={MODE_ICONS.sim} desc={SIM_DESC}
          count={<><strong>12</strong> missions, lead to closed work order</>} />
        <Mode A={A} n={2} panel="prompt" name="Prompt Practice" cta="Practice"
          icon={MODE_ICONS.prompt}
          desc="Draft inquiry replies, conditional approval letters, denials, move-in instructions, and renewal offers using Claude. Customize real parameters and copy the finished prompt."
          count={<><strong>8</strong> interactive prompts</>} />
        <Mode A={A} n={3} panel="quiz" name="Deadline Quiz" cta="Start"
          icon={MODE_ICONS.quiz}
          desc="Test your knowledge of fair housing rules, application processing timelines, adverse action notice requirements, and lease compliance checkpoints."
          count={<><strong>6</strong> questions</>} />
        <ResourcesCard A={A} />
      </ModesSection>
      <SimPanel E={E} A={A} title="Case Simulator — Leasing Coordinator"
        intro="Run the full leasing workflow end to end, with embedded decision points and a real evaluation score." />
      <RoleFooter />
      <RoleHub E={E} A={A} C={HUBS.pm} card={E.resume.card} />
      <WfLayers E={E} A={A} />
    </Page>
  );
}
