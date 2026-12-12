/* ══════════════════════════════════════════════════════════
   Listing Coordinator (was roles/listing-coordinator.html): the start
   screen, the shell with its sections, the Case Simulator (four cities, one
   eight-step listing workflow each), MLS Practice (four markets), Prompt
   Practice, the Deadline Quiz, Tax Records and the reference library.
   The page had its own engine (it never loaded workflow.js); the shell,
   the start screen and the resume card are the shared ones (engine.jsx,
   hub.jsx, resume.jsx). Progress is kept under "listing".

   One store (E.lc), changed by the plain page's own functions (h); the
   parts the plain page wrote again are keyed by a counter.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';
import { useRolePage, actions, useRoleMount, shellSections, cx, RoleShell, scProgress } from './engine.jsx';
import { RoleHub, HUBS } from './hub.jsx';
import { Hero } from './dash.jsx';
import { QUIZ_DATA, PROMPT_TEMPLATES } from './listing-data.js';
import { SimPanel, DocModal, simActions, newSim } from './listing-wf.jsx';
import { MlsPanel, mlsActions, newMls, useFeatureLimits } from './listing-mls.jsx';
import { TaxPanel, taxActions } from './listing-tax.jsx';
import CSS1 from './listing-css-1.js';
import CSS2 from './listing-css-2.js';
import CSS3 from './listing-css-3.js';
import CSS4 from './listing-css-4.js';

/* the playbook cards called functions the page never defined (MIGRATION.md section 7) */
/* global openPlaybookModal, closePlaybookModal */

const CSS = CSS1 + CSS2 + CSS3 + CSS4;
const ROLE = 'listing';

const CFG = {
  role: ROLE, roleName: 'Listing Coordinator',
  roleDesc: 'Practice MLS entry, simulate real listing scenarios, test your deadline knowledge, and sharpen your prompting skills with Claude.',
  sections: [
    { id: 'sim', name: 'Case Simulator', desc: 'A full real listing workflow end to end, by state: real emails, real forms, a real net sheet, and a real evaluation score, exactly how a live listing moves from intake to buyer offer. Start here, the other modules drill pieces of this same file.' },
    { id: 'mls', name: 'MLS Practice', desc: 'Practice entering listing data into the MLS for TX, CA, VA, and NY. Complete the blanks, validate your entry, and draft public remarks.' },
    { id: 'prompt', name: 'Prompt Practice', desc: 'Write correspondence, draft agendas, build SOPs, create listing captions, and plan content calendars using Claude. Reference prompts included.' },
    { id: 'quiz', name: 'Deadline Quiz', desc: 'Listing compliance checkpoints, photography scheduling timelines, MLS entry rules, and content calendar knowledge checks. Timed.' },
    { id: 'tax', name: 'Tax Records', desc: 'Look up public tax records for any property to find details not listed in the contract: floor type, year built, exact dimensions, assessed value, and more.' },
    { id: 'resources', name: 'Reference library', desc: 'Six training videos and four role playbooks covering the listing coordinator workflow, MLS entry guidelines, and compliance rules.' }
  ],
  hub: HUBS.listing
};

const MODES = [
  { id: 'sim', total: 4, active: true, label: 'Case Simulator' },
  { id: 'mls', total: 10, active: true, label: 'MLS Practice' },
  { id: 'prompt', total: 6, active: true, label: 'Prompt Practice' },
  { id: 'quiz', total: 15, active: true, label: 'Deadline Quiz' }
];
const modeDone = (m) => Math.max(0, Math.min(parseInt(localStorage.getItem('sc_listing_' + m.id) || '0', 10) || 0, m.total));

const newStore = () => ({
  sim: newSim(), mls: newMls(), f: null, roomCount: 4, photos: [],
  doc: { made: false, open: false, title: '', url: '' },
  tax: { v: 0, addr: '', key: null },
  quiz: { intro: undefined, play: 'none', done: 'none', count: 'Questions', idx: 0, score: 0, sec: 0, active: false, timer: null, v: 0, picked: null, result: null, timeDraw: null },
  prompt: { idx: 0, detailV: 0, query: null, copied: -1, copiedCls: -1 },
  prog: { v: 0, bar: null, rowsW: -1, rails: null }
});

/* the page's own functions (the quiz, Prompt Practice and the progress block; the rest in listing-*.jsx) */
function pageActions(E, A) {
  const h = {};
  const draw = () => E.draw();
  const P = E.lc.prog, Q = E.lc.quiz, R = E.lc.prompt;

  /* ── progress ── */
  h.loadProgress = () => {
    P.v++;
    let sum = 0, max = 0;
    MODES.forEach((m) => { sum += modeDone(m); max += m.total; });
    const pct = max > 0 ? Math.round((sum / max) * 100) : 0;
    const v = P.v;
    const rails = {};
    MODES.forEach((m) => { rails[m.id] = Math.round((modeDone(m) / m.total) * 100); });
    draw();
    setTimeout(() => { P.bar = pct; draw(); }, 200);
    setTimeout(() => { P.rowsW = v; draw(); }, 260);
    setTimeout(() => { P.rails = rails; draw(); }, 320);
  };
  h.resetProgress = () => {
    if (!window.confirm('Reset all progress for this role?')) return;
    MODES.forEach((m) => localStorage.removeItem('sc_listing_' + m.id));
    localStorage.removeItem('sc_listing_sim_states');
    localStorage.removeItem('sc_listing_prompt_viewed');
    h.loadProgress();
  };

  /* ── the quiz ── */
  h.quizStop = () => { clearInterval(Q.timer); Q.active = false; };
  h.quizReset = () => {
    h.quizStop();
    Q.intro = 'block'; Q.play = 'none'; Q.done = 'none';
    Q.count = QUIZ_DATA.length + ' Questions';
    draw();
  };
  h.quizStart = () => {
    Object.assign(Q, { idx: 0, score: 0, sec: 0, active: true, intro: 'none', done: 'none', play: 'block' });
    clearInterval(Q.timer);
    Q.timer = setInterval(() => {
      if (!Q.active) return;
      Q.sec++;
      if (Q.timeDraw) Q.timeDraw();
    }, 1000);
    h.quizRender();
  };
  h.quizRender = () => { Q.picked = null; Q.v++; draw(); };
  h.quizPick = (i) => {
    if (Q.picked !== null) return;
    Q.picked = i;
    if (i === QUIZ_DATA[Q.idx].c) Q.score++;
    draw();
  };
  h.quizAdvance = () => { Q.idx++; h.quizRender(); };
  h.quizFinish = () => {
    h.quizStop();
    const pct = Math.round(Q.score / QUIZ_DATA.length * 100);
    Q.play = 'none';
    const band = pct >= 87 ? 'Listing Coordinator Pro' : pct >= 67 ? 'Solid Associate' : 'Keep Studying';
    scProgress('listing', 'quiz', Q.score);
    h.loadProgress();
    Q.result = { pct, band, score: Q.score, time: Math.floor(Q.sec / 60) + ':' + String(Q.sec % 60).padStart(2, '0') };
    Q.done = 'block';
    draw();
  };

  /* ── Prompt Practice ── */
  h.initPromptPlayground = () => h.selectPrompt(R.idx);
  h.selectPrompt = (idx) => {
    R.idx = idx; R.detailV++;
    draw();   /* the detail's layout effect fills the preview (updatePromptPreview) */
    const viewedKey = 'sc_listing_prompt_viewed';
    let viewed = [];
    try { viewed = JSON.parse(localStorage.getItem(viewedKey) || '[]'); } catch (e) { viewed = []; }
    if (!viewed.includes(idx)) {
      viewed.push(idx);
      localStorage.setItem(viewedKey, JSON.stringify(viewed));
      scProgress('listing', 'prompt', Math.min(viewed.length, PROMPT_TEMPLATES.length));
      h.loadProgress();
    }
  };
  h.updatePromptPreview = () => {
    const prompt = PROMPT_TEMPLATES[R.idx];
    let text = prompt.template;
    prompt.vars.forEach((v) => {
      const input = document.getElementById('var-' + v.id);
      text = text.split('[' + v.id + ']').join(input ? input.value : v.default);
    });
    const ta = document.getElementById('prompt-preview-text');
    if (ta) ta.value = text;
  };
  h.copyPromptToClipboard = () => {
    const ta = document.getElementById('prompt-preview-text');
    if (!ta) return;
    ta.select();
    ta.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(ta.value).then(() => {
      if (!document.getElementById('prompt-btn-copy')) return;
      /* the label to go back to is the one shown now: a second click while it says "Copied!" keeps it (MIGRATION.md section 7) */
      /* (the label and the "copied" class go back separately: the class always goes) */
      const v = R.detailV, was = R.copied === v;
      R.copied = v; R.copiedCls = v; draw();
      setTimeout(() => { if (R.detailV === v) { R.copied = was ? v : -1; R.copiedCls = -1; draw(); } }, 2000);
    }).catch((err) => { window.alert('Failed to copy text: ' + err); });
  };
  h.filterPrompts = () => { R.query = document.getElementById('prompt-search').value.toLowerCase(); draw(); };
  return h;
}

/* ══════════════ the start screen (under the shell: hidden, as on the plain page) ══════════════ */
function CountUp({ to }) {
  const reduced = !window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [txt, setTxt] = useState(reduced ? to + '%' : '0%');
  useEffect(() => {
    if (reduced) return undefined;
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 900);
      setTxt(Math.round(to * (1 - Math.pow(1 - p, 3))) + '%');
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="rdx-prog-num" id="overall-pct-num">{txt}</span>;
}

const ICON = (paths) => <div className="rd-mode-icon-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths}</svg></div>;
function Rail({ E, id }) {
  const m = MODES.find((x) => x.id === id), done = modeDone(m), P = E.lc.prog;
  return (
    <div className="rdx-card-rail"><span className="rdx-card-pct">{done >= m.total ? 'Complete, ' + m.total + ' of ' + m.total : done + ' of ' + m.total + ' done'}</span>{' '}
      <span className="rdx-card-track"><span className="rdx-card-fill" style={P.rails ? { width: P.rails[id] + '%' } : undefined}></span></span></div>
  );
}

function Dash({ E, A, h }) {
  const P = E.lc.prog;
  let sum = 0, max = 0;
  MODES.forEach((m) => { sum += modeDone(m); max += m.total; });
  const pct = max > 0 ? Math.round((sum / max) * 100) : 0;
  const next = MODES.filter((m) => m.active).find((m) => modeDone(m) < m.total);
  const open = (id) => () => A.openPanel(id);
  return (
    <>
      <section className="rd-stats-section">
        <div className="rd-stats-inner">
          <div className="rd-stats-overall">
            <div className="rdx-prog-head">
              <div className="rdx-prog-headings"><span className="rd-stats-label">Your progress</span>{' '}
                <p className="rdx-prog-next" id="prog-next">
                  {!next ? 'All four graded modules complete. Rerun any listing to stay sharp.'
                    : sum === 0 ? <>{'Start here: '}<em>{next.label}</em></>
                      : <>{'Next up: '}<em>{next.label}</em>{', ' + modeDone(next) + ' of ' + next.total + ' done'}</>}
                </p></div>
              <div className="rdx-prog-figure"><CountUp key={P.v} to={pct} />{' '}<span className="rdx-prog-den" id="overall-count">{sum + ' of ' + max + ' exercises complete'}</span></div>
            </div>
            <div className="rd-stats-track">
              <div className="rd-stats-fill" id="overall-bar-fill" style={P.bar === null ? undefined : { width: P.bar + '%' }}></div>
            </div>
            <div className="rdx-mod-rows" id="prog-rows" key={P.v}>
              {MODES.filter((m) => m.active).map((m) => {
                const done = modeDone(m);
                const p = Math.round((done / m.total) * 100);
                return (
                  <div key={m.id} className={'rdx-mod-row' + (done >= m.total ? ' is-done' : '')}>
                    <div className="rdx-mod-top"><span className="rdx-mod-name">{m.label}</span><span className="rdx-mod-count">{done + '/' + m.total}</span></div>
                    <div className="rdx-mod-track"><span className="rdx-mod-fill" data-pct={String(p)} style={P.rowsW === P.v ? { width: p + '%' } : undefined}></span></div>
                  </div>
                );
              })}
            </div>
            <div className="rd-stats-footer"><button className="rd-reset-btn" onClick={() => h.resetProgress()}>Reset progress</button></div>
          </div>
        </div>
      </section>
      <section className="rd-modes-section" id="practice">
        <div className="rd-modes-inner">
          <div className="rd-section-header">
            <p className="rd-eyebrow">Curriculum</p>
            <h2 className="rd-section-title">Five modules, built to run in order</h2>
            <p className="rd-section-sub">Start with the Case Simulator to see a whole listing move from intake to offer, then drill the individual skills. Your progress saves as you go.</p>
          </div>
          <div className="rd-modes-grid">
            <div className="rd-mode-card rdx-feature" data-mode="sim" role="button" tabIndex="0" style={{ cursor: 'pointer' }} onClick={open('sim')}>
              <div className="rdx-feature-main">
                <div className="rd-mode-top">{ICON(<><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><line x1="12" y1="7.5" x2="12" y2="12.5" /><line x1="10.5" y1="13.8" x2="6" y2="16.7" /><line x1="13.5" y1="13.8" x2="18" y2="16.7" /></>)}{' '}<span className="rdx-step-num">MODULE 01</span></div>
                <div className="rd-mode-name">Case Simulator</div>
                <p className="rd-mode-desc">{CFG.sections[0].desc}</p>
                <Rail E={E} id="sim" />
                <div className="rd-mode-footer"><span className="rd-mode-cta">Launch the simulator →</span></div>
              </div>
              <div className="rdx-stages">
                <p className="rdx-stages-h">Eight stages per listing</p>
                <ol className="rdx-stage-list">
                  <li>Client email</li>
                  <li>Listing data form</li>
                  <li>Email to agent</li>
                  <li>Signed document</li>
                  <li>MLS entry</li>
                  <li>Buyer offer</li>
                  <li>Net sheet</li>
                  <li>Send to seller</li>
                </ol>
              </div>
            </div>
            <div className="rd-mode-card" data-mode="mls" role="button" tabIndex="0" style={{ cursor: 'pointer' }} onClick={open('mls')}>
              <div className="rd-mode-top">{ICON(<><path d="M3 10L12 3l9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1z" /><path d="M9 21v-9h6v9" /></>)}{' '}<span className="rdx-step-num">MODULE 02</span></div>
              <div className="rd-mode-name">MLS Practice</div>
              <p className="rd-mode-desc">{CFG.sections[1].desc}</p>
              <Rail E={E} id="mls" />
              <div className="rd-mode-footer"><span className="rd-mode-cta">Open the form →</span></div>
            </div>
            <div className="rd-mode-card" data-mode="prompt" role="button" tabIndex="0" style={{ cursor: 'pointer' }} onClick={open('prompt')}>
              <div className="rd-mode-top">{ICON(<><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" /></>)}{' '}<span className="rdx-step-num">MODULE 03</span></div>
              <div className="rd-mode-name">Prompt Practice</div>
              <p className="rd-mode-desc">{CFG.sections[2].desc}</p>
              <Rail E={E} id="prompt" />
              <div className="rd-mode-footer"><span className="rd-mode-cta">Start practicing →</span></div>
            </div>
            <div className="rd-mode-card" data-mode="quiz" role="button" tabIndex="0" style={{ cursor: 'pointer' }} onClick={open('quiz')}>
              <div className="rd-mode-top">{ICON(<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>)}{' '}<span className="rdx-step-num">MODULE 04</span></div>
              <div className="rd-mode-name">Deadline Quiz</div>
              <p className="rd-mode-desc">{CFG.sections[3].desc}</p>
              <Rail E={E} id="quiz" />
              <div className="rd-mode-footer"><span className="rd-mode-cta">Take the quiz →</span></div>
            </div>
            <div className="rd-mode-card" data-mode="tax" role="button" tabIndex="0" style={{ cursor: 'pointer' }} onClick={open('tax')}>
              <div className="rd-mode-top">{ICON(<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>)}{' '}<span className="rdx-step-num">MODULE 05</span></div>
              <div className="rd-mode-name">Tax Records</div>
              <p className="rd-mode-desc">{CFG.sections[4].desc}</p>
              <div className="rd-mode-footer"><span className="rd-mode-cta">Search records →</span></div>
            </div>
            <div className="rd-mode-card rd-mode-resources" onClick={() => A.toggleResources()} role="button" tabIndex="0">{ICON(<><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></>)}<div className="rd-res-body">
              <div className="rd-mode-name">Reference library</div>
              <p className="rd-mode-desc">{CFG.sections[5].desc}</p>
            </div>{' '}<span className="rd-mode-cta">{'Open library '}<svg className="res-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6" /></svg></span></div>
          </div>
          <div className="rdx-nextstep"><p><b>Before the Deadline Quiz</b>, read the study guide. It explains the reasoning behind every compliance rule and timeline rather than handing you an answer key.</p>{' '}<a href="../study-guide.html">Read the study guide →</a></div>
        </div>
      </section>
    </>
  );
}

/* ══════════════ the reference library and its playbook window ══════════════ */
const VIDEOS = [
  ['', '12 min', 'MLS Entry', 'REIN MLS Full Listing Entry Walkthrough', 'Status → Agent → Location → Property → Financial. Every required field covered step by step.'],
  [' res-vid-thumb--b', '8 min', 'Photography', 'Photography Standards & MLS Photo Requirements', 'What makes a compliant photo, ordering exterior-first, and REIN upload best practices.'],
  [' res-vid-thumb--c', '6 min', 'Compliance', 'CIC / HOA / POA Fields Explained', 'When and how to fill community association fields, fees, and management company info in REIN.'],
  [' res-vid-thumb--d', '5 min', 'Price Reduction', 'Processing a Price Reduction in REIN MLS', 'From signed amendment to updated listing: the exact steps, timestamps, and compliance notes.'],
  [' res-vid-thumb--e', '9 min', 'Fair Housing', 'Fair Housing in Public Remarks', 'Common violations, words to avoid, and how to rewrite problematic descriptions safely.'],
  [' res-vid-thumb--f', '7 min', 'Workflow', 'Listing Coordinator Daily Workflow', 'How a high-volume LC organizes their day: intake, active listings, follow-ups, and compliance checks.']
];
const SVG20 = (paths) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths}</svg>;
const PLAYBOOKS = [
  [<><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></>, 'Intake SOP', 'New Listing Intake Playbook', 'From signed listing agreement to MLS active status — document review, photography, lockbox, and seller welcome included.'],
  [<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />, 'Price Adjustments', 'Price Reduction Workflow', 'Gather signed amendments, update MLS records, notify marketing, and log client confirmation without missing a beat.'],
  [<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>, 'Compliance', 'MLS Rules & Compliance Guide', 'Entry timelines, seller concession disclosures, Coming Soon restrictions, and photo policy — all in one quick reference.'],
  [<><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></>, 'Templates', 'Seller Email & Update Templates', 'Ready-to-send emails for intake, photography coordination, MLS activation, and weekly showing feedback reports.']
];
function Resources({ A }) {
  return (
    <div className={cx('rd-resources-panel', A.isOpen('resources') && 'open')} id="resources-panel">
      <div className="res-panel-hero">
        <div className="res-panel-hero-inner">
          <div className="res-panel-eyebrow">Training Resources</div>
          <h2 className="res-panel-title">Listing Coordinator Resources</h2>
          <p className="res-panel-sub">Curated training videos and playbooks to master the listing coordinator workflow, MLS entry, and compliance rules.</p>
        </div>
      </div>
      <div className="rd-materials-inner">
        <div className="res-section">
          <div className="res-vid-section-header">
            <div className="res-vid-section-icon">{SVG20(<><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></>)}</div>
            <div>
              <div className="res-vid-section-label">Video Library</div>
              <div className="res-vid-section-count">6 training videos · Watch at your own pace</div>
            </div>
          </div>
          <div className="res-vid-grid">
            {VIDEOS.map(([thumb, dur, tag, title, desc]) => (
              <div key={title} className="res-vid-card">
                <div className={'res-vid-thumb' + thumb}>
                  <div className="res-vid-play-btn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></div>
                  <div className="res-vid-duration">{dur}</div>
                </div>
                <div className="res-vid-body">
                  <div className="res-vid-tag">{tag}</div>
                  <div className="res-vid-title">{title}</div>
                  <div className="res-vid-desc">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="res-section" style={{ marginTop: '20px' }}>
          <div className="res-vid-section-header">
            <div className="res-playbook-icon" style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(21,101,192,0.1)', color: 'var(--v-blue)', display: 'grid', placeItems: 'center' }}>{SVG20(<><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></>)}</div>
            <div>
              <div className="res-vid-section-label">Role Playbooks</div>
              <div className="res-vid-section-count">4 reference guides · Compliance checklists and SOP templates</div>
            </div>
          </div>
          <div className="res-playbook-grid">
            {PLAYBOOKS.map(([icon, tag, title, desc], i) => (
              <div key={title} className="res-playbook-card" onClick={() => openPlaybookModal(i)} role="button" tabIndex="0">
                <div className="res-playbook-card-header">
                  <div className="res-playbook-icon">{SVG20(icon)}</div>
                </div>
                <div className="res-playbook-body">
                  <div className="res-playbook-tag">{tag}</div>
                  <div className="res-playbook-title">{title}</div>
                  <p className="res-playbook-desc">{desc}</p>
                </div>
                <div className="res-playbook-footer"><span className="res-playbook-action">Open Playbook →</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
function PlaybookModal() {
  return (
    <div className="lc-modal-overlay" id="playbook-modal" onClick={(event) => closePlaybookModal(event)}>
      <div className="lc-modal-container" id="playbook-modal-box"><button className="lc-modal-close" onClick={() => closePlaybookModal()}>×</button>{' '}<div id="playbook-modal-content"></div></div>
    </div>
  );
}

/* ══════════════ the Deadline Quiz ══════════════ */
function TimeChip({ Q }) {
  const [, bump] = useState(0);
  Q.timeDraw = () => bump((x) => x + 1);
  return <span className="lc-chip" id="quiz-time-chip">{Q.v ? Math.floor(Q.sec / 60) + ':' + String(Q.sec % 60).padStart(2, '0') : '0:00'}</span>;
}
function QuizPanel({ E, A, h }) {
  const Q = E.lc.quiz;
  const item = QUIZ_DATA[Q.idx];
  const picked = Q.picked;
  const ok = picked !== null && picked === item.c;
  const R = Q.result;
  return (
    <div className={cx('lc-panel', A.isOpen('quiz') && 'open')} id="panel-quiz">
      <div className="lc-panel-header"><button className="lc-panel-back" onClick={() => A.closePanel('quiz')}>Back</button>{' '}<span className="lc-panel-title">Deadline Quizzes — Listing Coordinator</span></div>
      <div className="lc-panel-body">
        <div id="quiz-intro" className="lc-quiz-intro" style={Q.intro ? { display: Q.intro } : undefined}><div className="lc-quiz-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="13" r="8" stroke="#fff" strokeWidth="1.8" /><path d="M12 9v4l2.5 2.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M9.5 2.5h5M12 2.5v2.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg></div><h2>Listing Knowledge Quiz</h2><p>Test your knowledge on MLS entry rules, photography timelines, listing compliance, and content calendars. The clock runs while you answer.</p><div className="lc-quiz-meta"><span id="quiz-meta-count">{Q.count}</span><span>Timed</span></div><p className="lc-quiz-study">{'Need to review first? '}<a href="../study-guide.html#lc" style={{ color: 'var(--v-cyan-d)', fontWeight: '700' }}>Open the Study Guide →</a></p>{' '}<button className="lc-quiz-start-btn" onClick={() => h.quizStart()}>Start the clock →</button></div>
        <div id="quiz-play" style={{ display: Q.play }}>
          <div className="lc-progress-track">
            <div className="lc-progress-fill" id="quiz-prog" style={Q.v ? { width: (Q.idx / QUIZ_DATA.length * 100) + '%' } : undefined}></div>
          </div>
          <div className="lc-scorebar"><span className="lc-chip" id="quiz-num-chip">{Q.v ? 'Q ' + (Q.idx + 1) + ' / ' + QUIZ_DATA.length : ''}</span>{' '}<TimeChip Q={Q} />{' '}<span className="lc-chip" id="quiz-score-chip">{'Score: ' + Q.score}</span></div>
          <div className="lc-scenario-box" id="quiz-body" key={Q.v}>
            {Q.v ? (
              <>
                <h3>{item.q}</h3>
                {item.a.map((opt, j) => (
                  <button key={j} className={cx('lc-choice', picked !== null && j === item.c && 'correct', picked !== null && j === picked && picked !== item.c && 'wrong')} disabled={picked !== null} onClick={() => h.quizPick(j)}>{opt}</button>
                ))}
                <div className={picked === null ? 'lc-fb' : 'lc-fb show ' + (ok ? 'good' : 'bad')} id="quiz-fb">
                  {picked === null ? null : ok ? <strong>Correct.</strong> : <><strong>Correct answer:</strong>{' ' + item.a[item.c]}</>}
                </div>
                <div id="quiz-nxt">
                  {picked === null ? null : Q.idx < QUIZ_DATA.length - 1
                    ? <button className="lc-next-btn" onClick={() => h.quizAdvance()}>Next →</button>
                    : <button className="lc-next-btn gold" onClick={() => h.quizFinish()}>See results →</button>}
                </div>
              </>
            ) : null}
          </div>
        </div>
        <div id="quiz-done" style={{ display: Q.done }}>
          {R ? (
            <div className="lc-result">
              <div className="lc-result-pct">{R.pct + '%'}</div>
              <p><strong>{R.score + ' / ' + QUIZ_DATA.length}</strong>{' correct in '}<strong>{R.time}</strong></p>
              <p style={{ fontSize: '13px', color: 'var(--v-muted)' }}>{R.band}</p>
              <div className="lc-result-actions">
                <button className="lc-result-btn primary" onClick={() => h.quizStart()}>Retake quiz</button>{' '}
                <button className="lc-result-btn outline" onClick={() => A.closePanel('quiz')}>Back to dashboard</button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ Prompt Practice ══════════════ */
const PROMPT_CARDS = [
  ['admin', 'drafting professional correspondence email missed showing'],
  ['admin', 'meeting agendas notes team check-in agenda review'],
  ['admin', 'creating sops process documents onboarding listing intake flow'],
  ['marketing', 'property listing social media captions instagram facebook facebook post'],
  ['marketing', 'monthly content calendar marketing strategy social calendar agent'],
  ['marketing', 'email newsletters client updates newsletter list summer homeowner']
];
function PromptDetail({ h, R }) {
  const prompt = PROMPT_TEMPLATES[R.idx];
  useLayoutEffect(() => { h.updatePromptPreview(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const copied = R.copied === R.detailV;
  return (
    <>
      <div className="prompt-detail-header">
        <span className="prompt-detail-badge">{prompt.badge}</span>
        <h3 className="prompt-detail-title">{prompt.title}</h3>
        <p className="prompt-detail-desc">{prompt.desc}</p>
      </div>
      <div>
        <h4 className="prompt-section-title">1. Customize Parameters</h4>
        <div className={'prompt-vars-grid ' + (prompt.vars.length === 1 ? 'single-col' : '')}>
          {prompt.vars.map((v) => (v.type === 'textarea'
            ? <div key={v.id} className="prompt-var-field full-width"><label htmlFor={'var-' + v.id}>{v.label}</label>{' '}<textarea id={'var-' + v.id} rows="3" onInput={() => h.updatePromptPreview()} defaultValue={v.default}></textarea></div>
            : <div key={v.id} className="prompt-var-field"><label htmlFor={'var-' + v.id}>{v.label}</label>{' '}<input type="text" id={'var-' + v.id} defaultValue={v.default} onInput={() => h.updatePromptPreview()} /></div>))}
        </div>
      </div>
      <div>
        <h4 className="prompt-section-title">2. Live Prompt Preview</h4>
        <div className="prompt-preview-container">
          <div className="prompt-preview-header">
            <span className="prompt-preview-title">Template Output</span>
          </div>
          <textarea id="prompt-preview-text" className="prompt-preview-text" readOnly></textarea>
        </div>
      </div>
      <div className="prompt-playground-actions">
        <button className={cx('prompt-btn-copy', R.copiedCls === R.detailV && 'copied')} id="prompt-btn-copy" onClick={() => h.copyPromptToClipboard()}>
          {copied
            ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}><polyline points="20 6 9 17 4 12" /></svg>{' Copied!'}</>
            : <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>{' Copy Prompt '}</>}
        </button>
      </div>
      <div className="prompt-tip-box">
        <div className="prompt-tip-icon">💡</div>
        <div className="prompt-tip-content">
          <h5>Why this works</h5>
          <p>{prompt.tip}</p>
        </div>
      </div>
    </>
  );
}
function PromptPanel({ E, A, h }) {
  const R = E.lc.prompt;
  const shown = (c) => R.query === null || PROMPT_CARDS[c][1].includes(R.query);
  const catShown = (cat) => PROMPT_CARDS.some((c, i) => c[0] === cat && shown(i));
  const lblStyle = (cat) => (R.query === null ? undefined : { display: catShown(cat) ? 'block' : 'none' });
  return (
    <div className={cx('lc-panel', A.isOpen('prompt') && 'open')} id="panel-prompt">
      <div className="lc-panel-header"><button className="lc-panel-back" onClick={() => A.closePanel('prompt')}>Back</button>{' '}<span className="lc-panel-title">Prompt Practice — Listing Coordinator</span></div>
      <div className="lc-panel-body" style={{ maxWidth: '1080px', margin: '0 auto', padding: '24px 20px 80px' }}>
        <div className="lc-callout-info" style={{ marginBottom: '24px' }}><strong>Prompt Practice Playground:</strong>{' Select a listing coordinator task from the sidebar, customize its parameters, and watch the prompt update in real-time. Copy the final prompt to feed directly into Claude! '}</div>
        <div className="prompt-layout">
          <div className="prompt-sidebar">
            <div className="prompt-search-wrap"><span className="prompt-search-icon">🔍</span>{' '}<input type="text" id="prompt-search" className="prompt-search-input" placeholder="Search prompts..." onInput={() => h.filterPrompts()} /></div>
            <div className="prompt-list-scroll">
              {PROMPT_CARDS.map(([cat, title], i) => (
                <Fragment key={i}>
                  {i ? ' ' : null}
                  {i === 0 ? <><div className="prompt-category-label" style={lblStyle('admin')}>Administrative</div>{' '}</> : null}
                  {i === 3 ? <><div className="prompt-category-label" style={lblStyle('marketing')}>Marketing &amp; Listings</div>{' '}</> : null}
                  <button className={cx('prompt-item-card', R.idx === i && 'active')} style={R.query === null ? undefined : { display: shown(i) ? 'block' : 'none' }} onClick={() => h.selectPrompt(i)} data-index={String(i)} data-cat={cat} data-title={title}>{' '}
                    <div className="prompt-card-top"><span className="prompt-card-badge">{PROMPT_TEMPLATES[i].badge}</span>{' '}<span className="prompt-card-num">{'#' + (i + 1)}</span></div><h4 className="prompt-card-title">{PROMPT_TEMPLATES[i].title}</h4>{' '}</button>
                </Fragment>
              ))}
            </div>
          </div>
          <div className="prompt-detail-panel" id="prompt-detail-view">{R.detailV ? <PromptDetail key={R.detailV} h={h} R={R} /> : null}</div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ the page ══════════════ */
export default function ListingCoordinator() {
  useSite();
  const E = useRolePage(CFG);
  if (!E.lc) E.lc = newStore();
  E.secs = shellSections(CFG.sections);
  const A = actions(E);
  if (!E.lc.h) {
    const h = pageActions(E, A);
    simActions(E, A, h); mlsActions(E, A, h); taxActions(E, A, h);
    E.lc.h = h;
  }
  const h = E.lc.h;
  A.save = () => {};   /* no workflow.js here: no snapshot of the open case (sc_wf_state) */
  /* the shell's show() ran no start of its own for these sections (no PANEL_ON_OPEN); a section opened from the rail
     before the start screen opened it stayed empty, so it starts itself the first time (MIGRATION.md section 6) */
  A.onOpen = { sim: () => { if (!E.lc.sim.barV) h.simInit(); }, mls: () => { if (!E.lc.mls.view) h.mlsInit(); } };
  A.listingInit = { simInit: h.simInit, mlsInit: h.mlsInit, initPromptPlayground: h.initPromptPlayground, quizReset: h.quizReset };
  E.resume = useSimResume(ROLE, { active: () => E.lc.sim.active, simOpen: () => !!document.querySelector('#panel-sim.open') });
  useRoleMount(E, A);
  useFeatureLimits();
  const once = useRef(false);
  useEffect(() => {
    if (!once.current) { once.current = true; h.loadProgress(); }
    /* keyboard parity for the launch cards */
    const cards = Array.from(document.querySelectorAll('.rd-mode-card[role="button"]'));
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); e.currentTarget.click(); }
    };
    cards.forEach((c) => c.addEventListener('keydown', onKey));
    return () => { cards.forEach((c) => c.removeEventListener('keydown', onKey)); clearInterval(E.lc.quiz.timer); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Page title="Listing Coordinator · SkillCloud Academy"
      description="Practice listing coordination: property correspondence, meeting agendas, SOPs, listing captions, and monthly content calendars using Claude."
      css={['/assets/css/styles.css?v=20261022', '/assets/css/role-dash.css', '/assets/css/role-shell.css', '/assets/css/role-hub.css?v=20260925f']}>
      <style>{CSS}</style>
      <RoleShell E={E} A={A}>
        <SimPanel E={E} A={A} h={h} />
        <MlsPanel E={E} A={A} h={h} />
        <PromptPanel E={E} A={A} h={h} />
        <QuizPanel E={E} A={A} h={h} />
        <TaxPanel E={E} A={A} h={h} />
        <Resources A={A} />
      </RoleShell>
      <Nav up="../" {...ROLE_NAV} />
      <RoleNudge />
      <Hero title="Listing Coordinator" desc={CFG.roleDesc} />
      <Dash E={E} A={A} h={h} />
      <PlaybookModal />
      <RoleFooter />
      <RoleHub E={E} A={A} C={HUBS.listing} card={E.resume.card} />
      <DocModal E={E} h={h} />
    </Page>
  );
}
