/* ══════════════════════════════════════════════════════════
   Lead Manager (was roles/lead-manager.html): the start screen, the shell
   with its sections, the Case Simulator of roles/lead-manager-sim.js (two
   SOP cases of twelve decisions each), Prompt Practice, the Deadline Quiz
   and the resources. The shared mechanics are in engine.jsx, hub.jsx and
   dash.jsx. Progress is kept under "lm".
   ══════════════════════════════════════════════════════════ */
import { Fragment, memo } from 'react';
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';
import { useRolePage, actions, useRoleMount, resumeHooks, shellSections, cx, RoleShell, PromptPanel, QuizPanel, WfLayers } from './engine.jsx';
import { RoleHub, HUBS } from './hub.jsx';
import { Hero, Stats, Mode, MODE_ICONS, ResourcesCard, ModesSection } from './dash.jsx';
import { CASE1, CASE2, QUIZ, PROMPTS, LEAD_CSS } from './lead-data.js';

const ROLE = 'lm';
const CASES = [CASE1, CASE2];

/* Text with numbers is put in as one string: React would split it into several text
   nodes, and text measured across nodes can come out a fraction of a pixel wider. */

/* text with its line breaks (nl2br) */
const Lines = ({ t }) => String(t).split('\n').map((l, i) => <Fragment key={i}>{i ? <br /> : null}{l}</Fragment>);

/* ── the simulator (LMSim): the case list, then one case's intro, steps and result ── */
function lmActions(E) {
  const L = E.lm;
  const M = {};
  const play = (kind) => { L.view = kind; L.v++; L.frozen = false; };
  M.init = () => { L.screen = 'list'; L.listV++; };
  M.startCase = (idx) => {
    L.c = CASES[idx]; L.idx = 0; L.score = 0; L.max = 0; L.decisions = []; L.answered = false; L.picked = null;
    L.c.steps.forEach((s) => { L.max += Math.max(...s.options.map((o) => o.pts)); });
    L.screen = 'play';
    play('intro');
    E.draw();
  };
  M.nextStep = () => {
    if (!L.c) return;
    if (L.idx >= L.c.steps.length) { M.renderFinalScore(); return; }
    L.answered = false; L.picked = null;
    play('step');
    E.draw();
  };
  M.pick = (i) => {
    if (L.answered) return;
    L.answered = true;
    const step = L.c.steps[L.idx], opt = step.options[i];
    const maxPts = Math.max(...step.options.map((o) => o.pts));
    L.score += opt.pts;
    L.decisions.push({ stepNum: L.idx + 1, phase: step.phase, question: step.question, chosen: opt.text, correct: opt.correct, pts: opt.pts, maxPts, fb: opt.fb });
    L.picked = { i, step, opt, maxPts, last: L.idx >= L.c.steps.length - 1 };
    L.frozen = false;
    L.idx++;
    E.draw();
  };
  M.renderFinalScore = () => { play('final'); E.draw(); };
  /* the case screen is only hidden, with what it showed (frozen) */
  M.backToList = () => { L.frozen = true; L.c = null; L.idx = 0; L.score = 0; L.decisions = []; L.screen = 'list'; E.draw(); };
  return M;
}

function CaseCard({ c, idx, M }) {
  return (
    <div className="lmsim-case-card">
      <div className="lmsim-case-badge">{c.badge}</div>
      <h3 className="lmsim-case-title">{c.title}</h3>
      <p className="lmsim-case-sub">{c.subtitle}</p>
      <div className="lmsim-case-meta">
        <span className="lmsim-meta-chip">{c.difficulty}</span>
        <span className="lmsim-meta-chip">{'⏱ ' + c.estTime}</span>
        <span className="lmsim-meta-chip">{c.steps.length + ' decisions'}</span>
      </div>
      <button className="lmsim-start-btn" onClick={() => M.startCase(idx)}>Start Simulation →</button>
    </div>
  );
}

function Intro({ L, M }) {
  const c = L.c;
  return (
    <div className="lmsim-intro-wrap">
      <div className="lmsim-intro-badge">{c.badge}</div>
      <h2 className="lmsim-intro-title">{c.title}</h2>
      <div className="lmsim-intro-meta">
        <span>{c.difficulty}</span><span>{'⏱ ' + c.estTime}</span><span>{c.steps.length + ' key decisions'}</span>
      </div>
      <div className="lmsim-intro-narrative"><Lines t={c.intro} /></div>
      <div className="lmsim-intro-sop">
        <strong>SOP Foundation:</strong> Every scenario in this simulation is built directly from the Lead Manager Standard Operating Procedure: real steps, real decisions, real consequences.
      </div>
      <button className="lmsim-begin-btn" onClick={M.nextStep}>Begin Simulation →</button>{' '}
      <button className="lmsim-back-link" onClick={M.backToList}>← Choose a different case</button>
    </div>
  );
}

function Step({ L, M }) {
  const p = L.picked;
  /* the step on screen: the one just answered once a choice is made (pick moves the index on) */
  const n = p ? L.idx - 1 : L.idx;
  const step = L.c.steps[n];
  const pct = Math.round((n / L.c.steps.length) * 100);
  const optClass = (o, j) => {
    if (!p) return 'lmsim-option';
    return cx('lmsim-option', o.correct ? 'lmsim-opt-correct' : (o.pts > 0 && j === p.i ? 'lmsim-opt-partial' : null),
      j === p.i && !o.correct && o.pts === 0 && 'lmsim-opt-wrong');
  };
  const cls = p ? (p.opt.correct ? 'lmsim-fb-good' : p.opt.pts > 0 ? 'lmsim-fb-partial' : 'lmsim-fb-bad') : null;
  return (
    <div className="lmsim-step-wrap">
      <div className="lmsim-progress-bar-row">
        <div className="lmsim-progress-track"><div className="lmsim-progress-fill" style={{ width: pct + '%' }}></div></div>
        <div className="lmsim-chips-row">
          <span className="lmsim-chip">{'Step ' + (n + 1) + ' / ' + L.c.steps.length}</span>{' '}
          <span className="lmsim-chip" id="lmsim-score-chip">{'Score: ' + L.score + '/' + L.max}</span>
        </div>
      </div>

      <div className="lmsim-phase-block">
        <div className="lmsim-phase-name">{step.phase}</div>
        <div className="lmsim-phase-sub">{step.sub}</div>
      </div>

      <div className="lmsim-narrative"><Lines t={step.narrative} /></div>

      {(step.cards || []).length ? <div className="lmsim-cards-wrap">{step.cards.map((c, i) => (
        <div key={i} className="lmsim-info-card">
          <span className="lmsim-info-icon">{c.icon}</span>{' '}
          <div><div className="lmsim-info-label">{c.label}</div><div className="lmsim-info-text">{c.text}</div></div>
        </div>
      ))}</div> : null}

      <div className="lmsim-decision-block">
        <div className="lmsim-decision-tag">DECISION POINT</div>
        <div className="lmsim-decision-q">{step.question}</div>
        <div className="lmsim-options-wrap" id="lmsim-opts">{step.options.map((o, i) => (
          <button key={i} className={optClass(o, i)} onClick={() => M.pick(i)} id={'lmsim-opt-' + i} disabled={p ? true : undefined}>
            <span className="lmsim-opt-letter">{String.fromCharCode(65 + i)}</span>{' '}
            <span className="lmsim-opt-text">{o.text}</span>
          </button>
        ))}</div>
        <div id="lmsim-fb" className={cx('lmsim-fb', cls)} style={{ display: p ? 'block' : 'none' }}>{p ? <>
          <div className="lmsim-fb-head">
            {/* the whitespace of the original template: it decides how the head shrinks at phone width */}
            {'\n        ' + (p.opt.correct ? '✅ Right call.' : p.opt.pts > 0 ? '🟡 Partially correct.' : '❌ Not the best call.') + '\n        '}
            <span className="lmsim-fb-pts">{'+' + p.opt.pts + ' / ' + p.maxPts + ' pts'}</span>{'\n      '}
          </div>{' '}
          <div className="lmsim-fb-body">{p.opt.fb}</div>
        </> : null}</div>
        <div id="lmsim-next-wrap" style={{ display: p ? 'block' : 'none', marginTop: '18px' }}>{p ? (p.last
          ? <button className="lmsim-next-btn lmsim-finish-btn" onClick={M.renderFinalScore}>See Final Results →</button>
          : <button className="lmsim-next-btn" onClick={M.nextStep}>Next Step →</button>) : null}</div>
      </div>
    </div>
  );
}

function band(pct) {
  if (pct >= 90) return ['🏆 Lead Manager Elite', 'Outstanding. You handled inbox triage, CRM audits, compliance escalations, QA audits, coaching, reporting, and data corrections at a professional level. You\'re ready for the real role.'];
  if (pct >= 75) return ['⭐ Solid Practitioner', 'Strong performance overall. Most SOP decisions were handled correctly. Review the feedback on missed decisions: they often involve the documentation and escalation steps that are easiest to skip under pressure.'];
  if (pct >= 55) return ['📈 Developing', 'You\'re building the right foundation. The SOP has a lot of moving parts. Focus on escalation timing, documentation completeness, and CRM data integrity: those are where most points were lost.'];
  return ['📖 Keep Practicing', 'This SOP is complex, which is why we practice. Focus on the three pillars: triage urgently, document everything, escalate recurring issues. Revisit the SOP steps and try again.'];
}

function Final({ L, M }) {
  const pct = L.max > 0 ? Math.round((L.score / L.max) * 100) : 0;
  const [b, msg] = band(pct);
  const missed = L.decisions.filter((d) => !d.correct);
  const caseIdx = L.c === CASE1 ? 0 : 1;
  return (
    <div className="lmsim-result-wrap">
      <div className="lmsim-result-ring">
        <div className="lmsim-result-pct">{pct + '%'}</div>
        <div className="lmsim-result-pts-label">{L.score + ' / ' + L.max + ' pts'}</div>
      </div>
      <div className="lmsim-result-band">{b}</div>
      <p className="lmsim-result-msg">{msg}</p>

      {missed.length > 0
        ? <div className="lmsim-missed-section">
            <div className="lmsim-missed-title">{'Decisions to Review (' + missed.length + ')'}</div>
            {missed.map((d, i) => (
              <div key={i} className="lmsim-missed-card">
                <div className="lmsim-missed-phase">{d.phase}</div>
                <div className="lmsim-missed-q">{d.question}</div>
                <div className="lmsim-missed-chosen">You chose: <em>&quot;{d.chosen}&quot;</em></div>
                <div className="lmsim-missed-fb">{d.fb}</div>
              </div>
            ))}
          </div>
        : <div className="lmsim-perfect-notice">🎯 Perfect score, every decision was correct on the first try.</div>}

      <div className="lmsim-sop-reminder">
        <div className="lmsim-sop-reminder-title">SOP Quick Reference: Key Principles</div>
        <ul>
          <li><strong>Triage first:</strong> Showing requests + data gaps beat routine audits every time.</li>
          <li><strong>Document everything:</strong> Findings, corrections, coaching sessions, escalations. If it&#39;s not in writing, it didn&#39;t happen.</li>
          <li><strong>Escalate patterns:</strong> One incident equals a correction request. Recurring means a management escalation.</li>
          <li><strong>Integrity on dates:</strong> Always use the original lead generation date, never today&#39;s date.</li>
          <li><strong>QA is proactive:</strong> You call leads to surface service quality issues before they surface themselves.</li>
          <li><strong>Territory map is law:</strong> What agents say about their territory doesn&#39;t override the map.</li>
        </ul>
      </div>

      <div className="lmsim-result-actions">
        <button className="lmsim-start-btn" onClick={() => M.startCase(caseIdx)}>Retry This Case</button>{' '}
        <button className="lmsim-back-link-btn" onClick={M.backToList}>← Try the Other Case</button>
      </div>
    </div>
  );
}

/* what the case screen shows; left as it was while the screen is hidden by backToList */
const PlayBody = memo(function PlayBody({ L, M }) {
  if (!L.c) return null;
  if (L.view === 'intro') return <Intro L={L} M={M} />;
  if (L.view === 'step') return <Step L={L} M={M} />;
  if (L.view === 'final') return <Final L={L} M={M} />;
  return null;
}, (a, b) => !!b.L.frozen);

function LeadSimPanel({ E, A, M }) {
  const L = E.lm;
  const shown = (id) => (L.screen ? { display: L.screen === id ? 'block' : 'none' } : undefined);
  return (
    <div className={cx('lc-panel', A.isOpen('sim') && 'open')} id="panel-sim">
      <div className="lc-panel-header">
        <button className="lc-panel-back" onClick={A.closePanel}>Back</button>
        <span className="lc-panel-title">Case Simulator &mdash; Lead Manager</span>
      </div>
      <div className="lc-panel-body">
        <div id="lmsim-list" style={shown('list')}>
          <p className="lmsim-list-intro">Two complete simulation cases built from the real Lead Manager SOP. Choose one to start — each presents a different set of real-world decisions you will face on the job.</p>
          <div id="lmsim-case-grid" key={L.listV}>{L.listV ? CASES.map((c, i) => <CaseCard key={i} c={c} idx={i} M={M} />) : null}</div>
        </div>
        <div id="lmsim-play" style={L.screen ? shown('play') : { display: 'none' }} key={'p' + L.v}>
          <PlayBody L={L} M={M} />
        </div>
      </div>
    </div>
  );
}

const CFG = {
  role: ROLE, roleName: 'Lead Manager',
  roleDesc: 'Practice cold lead to booked appointment scenarios, mastering outreach scripts, qualification, follow-up sequences, and clean CRM notes.',
  sections: [
    { id: 'sim', name: 'Case Simulator', desc: 'A full real lead workflow end to end: a new inbound lead, CRM intake, a qualification decision, re-engagement, and a booked agent handoff.' },
    { id: 'prompt', name: 'Prompt Practice', desc: 'Write outreach scripts, qualification call guides, drip sequences, clean CRM notes, and weekly performance summaries using Claude. Customize real parameters and copy the finished prompt.' },
    { id: 'quiz', name: 'Deadline Quiz', desc: 'Test your lead pipeline knowledge: follow-up timing, CRM update frequency, drip sequence benchmarks, and handoff checklists.' },
    { id: 'resources', name: 'Resources', desc: 'Prompt library and role playbooks. Study before practicing or keep open during your sessions.' }
  ],
  sim: [], quiz: QUIZ, prompts: PROMPTS, hub: HUBS.lead
};

function Resources({ A }) {
  return (
    <div className={cx('rd-resources-panel', A.isOpen('resources') && 'open')} id="resources-panel">
      <div className="rd-materials-inner">
        <div className="rd-glance">
          <h4>Your role at a glance</h4>
          <p>Manage inbound/outbound pipelines · Qualify leads via calls, texts, emails · Maintain CRM records and follow-ups · Coordinate handoffs to agents · Build and optimize nurture sequences.</p>
        </div>
        <details className="mod" open><summary><span className="num">1</span>Lead outreach scripts</summary><div className="body">
          <div className="prompt"><span className="lbl">COLD OUTREACH</span>Write a cold outreach email to a homeowner who filled out a home valuation form on our site. Goal: get them on a call with one of our agents. Helpful, low pressure tone. Property in Virginia Beach, VA.</div>
          <div className="prompt"><span className="lbl">FOLLOW UP TEXT</span>Write a follow-up text for a lead who hasn&#39;t responded in 3 days. Under 160 characters. Re-engage without being pushy.</div>
        </div></details>
        <details className="mod"><summary><span className="num">2</span>Lead qualification scripts</summary><div className="body">
          <div className="prompt"><span className="lbl">QUALIFICATION CALL</span>Create a qualification script for discovery calls. Determine: timeline to buy/sell, motivation, financial pre-qualification status, current living situation, preferred neighborhoods. Format as a call guide with note fields.</div>
        </div></details>
        <details className="mod"><summary><span className="num">3</span>Drip email sequences</summary><div className="body">
          <div className="prompt"><span className="lbl">5 EMAIL DRIP</span>Create a 5-email nurture sequence for buyer leads 3 to 6 months out. 1: Intro. 2: Market education. 3: Buying process. 4: Testimonial/social proof. 5: CTA to schedule. Each 150 to 200 words.</div>
        </div></details>
        <details className="mod"><summary><span className="num">4</span>CRM note writing</summary><div className="body">
          <div className="prompt"><span className="lbl">CRM ENTRY</span>Clean up these call notes into a CRM entry: &quot;talked to John, wants to sell in the fall, not sure about price, wife needs to agree, lives in Chesapeake, 3br 2ba, no agent yet.&quot; Format: Lead Summary, Key Details, Next Steps, Follow-up Date.</div>
        </div></details>
        <details className="mod"><summary><span className="num">5</span>Lead reporting</summary><div className="body">
          <div className="prompt"><span className="lbl">WEEKLY SUMMARY</span>Write a performance summary: 42 new leads, 18 contacted, 6 qualified, 2 appointments, 1 referral. Last week: 38 / 15 / 4 / 1. Highlight wins and areas to improve.</div>
        </div></details>
      </div>
    </div>
  );
}

export default function LeadManager() {
  useSite();
  const E = useRolePage(CFG);
  if (!E.lm) E.lm = { frozen: false, screen: null, listV: 0, v: 0, view: null, c: null, idx: 0, score: 0, max: 0, decisions: [], answered: false, picked: null };
  E.secs = shellSections(CFG.sections);
  const A = actions(E);
  const M = lmActions(E);
  A.onOpen.sim = M.init;   /* PANEL_ON_OPEN.sim: LMSim.init */
  E.resume = useSimResume('lm', resumeHooks(E, A));
  useRoleMount(E, A);
  return (
    <Page title="Lead Manager · SkillCloud Academy"
      description="Practice lead management: cold outreach scripts, qualification calls, drip sequences, CRM notes, and lead reporting using Claude."
      css={['/assets/css/styles.css?v=20261022', '/assets/css/role-dash.css', '/assets/css/workflow.css', '/assets/css/role-shell.css', '/assets/css/role-hub.css?v=20260925f']}>
      <style>{LEAD_CSS}</style>
      <RoleShell E={E} A={A}>
        <LeadSimPanel E={E} A={A} M={M} />
        <PromptPanel E={E} A={A} title="Prompt Practice — Lead Manager"
          info="Select a lead management task from the sidebar, customize its parameters, and watch the prompt update live. Copy the final prompt straight into Claude." />
        <QuizPanel E={E} A={A} title="Deadline Quiz — Lead Manager" heading="Lead Pipeline Quiz"
          text="Test your knowledge of speed-to-lead benchmarks, CRM discipline, and handoff standards. The clock runs while you answer." study="../study-guide.html#lead" />
        <Resources A={A} />
      </RoleShell>
      <Nav up="../" {...ROLE_NAV} />
      <RoleNudge />
      <Hero title="Lead Manager" desc="Practice cold lead to booked appointment scenarios, mastering outreach scripts, qualification, follow-up sequences, and clean CRM notes." />
      <Stats role={ROLE} />
      <ModesSection sub="Start with the Case Simulator, then come back to the others.">
        <Mode A={A} n={1} featured panel="sim" name="Case Simulator" cta="Launch"
          icon={MODE_ICONS.sim}
          desc="A full real lead workflow end to end: a new inbound lead, CRM intake, a qualification decision, re-engagement, and a booked agent handoff."
          count={<><strong>1</strong> full case, new lead to booked appointment</>} />
        <Mode A={A} n={2} panel="prompt" name="Prompt Practice" cta="Practice"
          icon={MODE_ICONS.prompt}
          desc="Write outreach scripts, qualification call guides, drip sequences, clean CRM notes, and weekly performance summaries using Claude. Customize real parameters and copy the finished prompt."
          count={<><strong>8</strong> interactive prompts</>} />
        <Mode A={A} n={3} panel="quiz" name="Deadline Quiz" cta="Start"
          icon={MODE_ICONS.quiz}
          desc="Test your lead pipeline knowledge: follow-up timing, CRM update frequency, drip sequence benchmarks, and handoff checklists."
          count={<><strong>6</strong> questions</>} />
        <ResourcesCard A={A} />
      </ModesSection>
      <RoleFooter />
      <RoleHub E={E} A={A} C={HUBS.lead} card={E.resume.card} />
      <WfLayers E={E} A={A} />
    </Page>
  );
}
