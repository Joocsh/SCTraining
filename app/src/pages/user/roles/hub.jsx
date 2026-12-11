/* ══════════════════════════════════════════════════════════
   The simulation start screen (was assets/js/role-hub.js): the role, your
   progress and the modules in the order to take them. Only the next module
   carries the main button. Picking one hands the page to its simulator;
   closing it brings the start screen back (engine.jsx closePanel / Overview).
   It is drawn when it comes on (its numbers are read then), as role-hub.js
   drew it with innerHTML each time.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { H } from './engine.jsx';

const I = {
  sim: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  mls: '<path d="M4 11.5L12 4l8 7.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
  prompt: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  quiz: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  tax: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
const Svg = ({ p, w }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w || 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={H(p)} />;

/* open: what picking it does. shell: the rail's section; panel: openPanel(id);
   listing: the rail's section, then the page's own start (Listing's hooks do
   not run inside the shell); library: the reference library, the hub stepping away */
export const HUBS = {
  tc: {
    title: 'Transaction Coordinator', key: 'tc', photo: 'role-tc-nathalia.png', kind: 'panels',
    desc: 'Practice contract to close scenarios: EMD, contingency periods, disclosures, and the 3 day Closing Disclosure across 4 markets.',
    modes: [
      { id: 'sim', name: 'Case Simulator', icon: 'sim', total: 4, open: { panel: 'sim' }, desc: 'Run a real transaction end to end: real emails, real forms and a real repair negotiation, from contract to closing.' },
      { id: 'mls', name: 'MLS Practice', icon: 'mls', total: 10, open: { panel: 'mls' }, desc: 'Read and enter MLS data for each state market: list price, DOM, contract dates and status changes.' },
      { id: 'prompt', name: 'Prompt Practice', icon: 'prompt', total: 10, open: { panel: 'prompt' }, desc: 'Draft emails, checklists and contract summaries with Claude, then copy the finished prompt.' },
      { id: 'quiz', name: 'Deadline Quiz', icon: 'quiz', total: 8, open: { panel: 'quiz' }, desc: 'Race the clock on state deadlines: EMD, contingencies and the Closing Disclosure.' }
    ],
    extras: [
      { name: 'Tax Records', icon: 'tax', open: { panel: 'tax' }, desc: 'Public records for details the contract leaves out.' },
      { name: 'Reference library', icon: 'book', open: { library: true }, desc: 'Prompt library, use cases and a playbook per state.' }
    ]
  },
  listing: {
    title: 'Listing Coordinator', key: 'listing', photo: 'Andrea%20Villalta.png', kind: 'shell',
    desc: 'Practice full listing management: MLS entry and validation, seller updates, price conversations and marketing for active listings.',
    modes: [
      { id: 'sim', name: 'Case Simulator', icon: 'sim', total: 4, open: { listing: ['sim', 'simInit'] }, desc: 'A real listing, by state, from intake to buyer offer: real emails, forms and a real net sheet.' },
      { id: 'mls', name: 'MLS Practice', icon: 'mls', total: 10, open: { listing: ['mls', 'mlsInit'] }, desc: 'Enter listing data for TX, CA, VA and NY, validate it and draft public remarks.' },
      { id: 'prompt', name: 'Prompt Practice', icon: 'prompt', total: 6, open: { listing: ['prompt', 'initPromptPlayground'] }, desc: 'Correspondence, agendas, SOPs, listing captions and content calendars with Claude.' },
      { id: 'quiz', name: 'Deadline Quiz', icon: 'quiz', total: 15, open: { listing: ['quiz', 'quizReset'] }, desc: 'Timed checks on compliance, photography scheduling and MLS entry rules.' }
    ],
    extras: [
      { name: 'Tax Records', icon: 'tax', open: { shell: 'tax' }, desc: 'Public records for details the contract leaves out.' },
      { name: 'Reference library', icon: 'book', open: { shell: 'resources' }, desc: 'Training videos and playbooks for the listing workflow.' }
    ]
  },
  pm: {
    title: 'Property Manager', key: 'lc', photo: 'role-pm-josue.png', kind: 'shell',
    desc: 'Run the full tenant lifecycle: screen leads, verify applicants with TurboTenant, close the lease, then coordinate maintenance with vendors.',
    modes: [
      { id: 'sim', name: 'Case Simulator', icon: 'sim', total: 1, open: { shell: 'ext0' }, desc: 'One real case from lead to lease, then a maintenance emergency with real vendor emails.' },
      { id: 'prompt', name: 'Prompt Practice', icon: 'prompt', total: 8, open: { shell: 'prompt' }, desc: 'Inquiry replies, approval and denial letters, move in instructions and renewals with Claude.' },
      { id: 'quiz', name: 'Deadline Quiz', icon: 'quiz', total: 6, open: { shell: 'quiz' }, desc: 'Fair housing, application timelines, adverse action notices and lease compliance.' }
    ],
    extras: [{ name: 'Resources', icon: 'book', open: { shell: 'resources' }, desc: 'Prompt library and role playbooks.' }]
  },
  lead: {
    title: 'Lead Manager', key: 'lm', photo: 'role-lead.png?v=2', kind: 'shell',
    desc: 'Practice cold lead to booked appointment: outreach scripts, qualification, follow up sequences and clean CRM notes.',
    modes: [
      { id: 'sim', name: 'Case Simulator', icon: 'sim', total: 1, open: { shell: 'sim' }, desc: 'A real inbound lead from CRM intake to qualification, re engagement and a booked handoff.' },
      { id: 'prompt', name: 'Prompt Practice', icon: 'prompt', total: 8, open: { shell: 'prompt' }, desc: 'Outreach scripts, call guides, drip sequences and CRM notes with Claude.' },
      { id: 'quiz', name: 'Deadline Quiz', icon: 'quiz', total: 6, open: { shell: 'quiz' }, desc: 'Follow up timing, CRM update frequency and handoff checklists.' }
    ],
    extras: [{ name: 'Resources', icon: 'book', open: { shell: 'resources' }, desc: 'Prompt library and role playbooks.' }]
  },
  cfo: {
    title: 'CFO & Bookkeeper', key: 'cfo', photo: 'Carlos%20Flores.png?v=2', kind: 'shell',
    desc: 'Practice month end bookkeeping and reporting: variance memos, AR explanations and vendor emails, with Claude as your writing partner.',
    modes: [
      { id: 'sim', name: 'Case Simulator', icon: 'sim', total: 1, open: { shell: 'sim' }, desc: 'A real reconciliation with a seeded discrepancy, a P&L narrative and vendor communication.' },
      { id: 'prompt', name: 'Prompt Practice', icon: 'prompt', total: 8, open: { shell: 'prompt' }, desc: 'Variance memos, bookkeeping checklists and investor updates with Claude.' },
      { id: 'quiz', name: 'Deadline Quiz', icon: 'quiz', total: 6, open: { shell: 'quiz' }, desc: 'Month end close timelines, AR aging windows and reconciliation checkpoints.' }
    ],
    extras: [{ name: 'Resources', icon: 'book', open: { shell: 'resources' }, desc: 'Prompt library and role playbooks.' }]
  }
};

const num = (k) => { try { return parseInt(localStorage.getItem(k), 10) || 0; } catch (e) { return 0; } };

/* what it shows, read when it is drawn */
function read(C) {
  let total = 0, got = 0, cur = null;
  const modes = C.modes.map((m) => {
    const g = Math.min(num('sc_' + C.key + '_' + m.id), m.total || 0);
    const state = m.total ? (g >= m.total ? 'done' : 'todo') : (g ? 'started' : 'todo');
    if (m.total) { total += m.total; got += g; }
    const x = { ...m, got: g, state };
    if (!cur && state !== 'done') cur = x;
    return x;
  });
  if (!cur) cur = modes[0];
  const pct = total ? Math.round(got / total * 100) : 0;
  const fresh = got === 0 && !modes.some((m) => m.got);
  return { modes, total, got, cur, pct, fresh };
}

function Drawn({ C }) {
  const [r] = useState(() => read(C));
  const { modes, total, got, cur, pct, fresh } = r;
  const ctaText = fresh ? 'Start with the ' + cur.name : (cur.got ? 'Continue: ' + cur.name : 'Next: ' + cur.name);
  return (
    <>
      <header className="rh-bar">
        <a className="rh-logo" href="../index.html" aria-label="Skill Cloud Academy home"><img src="../assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>
        <span className="rh-title">{C.title}</span>
        <a className="rh-back" href="../index.html#simulations">Back to Simulations</a>
      </header>
      <section className="rh-hero"><div className="rh-hero-in">
        <div className="rh-photo"><img src={'../assets/img/' + C.photo} alt="" /></div>
        <div className="rh-copy">
          <h1>{C.title}</h1>
          <p dangerouslySetInnerHTML={H(C.desc)} />
          {total ? <div className="rh-progress"><div className="rh-progress-top"><span>Your progress</span><b>{got} of {total} exercises · {pct}%</b></div>
            <div className="rh-bar-track"><i style={{ width: pct + '%' }}></i></div></div> : null}
          <button className="rh-cta" type="button" data-open={cur.id}>{ctaText} &rarr;</button>
          {fresh ? <span className="rh-cta-note">{C.note || 'Start here: it shows how a whole file moves. The other modules drill its parts.'}</span> : null}
        </div>
      </div></section>
      <section className="rh-body">
        <div className="rh-head"><h2>Your modules</h2><p>Take them in order. Each one saves your progress as you go.</p></div>
        <ol className="rh-mods">{modes.map((m, i) => {
          const isCur = m.id === cur.id;
          const state = isCur ? 'current' : (m.state === 'done' ? 'done' : '');
          const tag = isCur ? (fresh ? 'Start here' : 'Up next') : (m.state === 'done' ? 'Complete' : '');
          const p = m.total ? Math.round(m.got / m.total * 100) : 0;
          return (
            <li key={m.id}><button className={'rh-mod ' + state} type="button" data-open={m.id}>
              <span className="rh-node"><Svg p={m.state === 'done' ? I.check : I[m.icon]} w={m.state === 'done' ? 3 : 2} /></span>
              <span className="rh-mod-body">
                <span className="rh-mod-top"><span className="rh-n">Module {i + 1}</span>{tag ? <span className="rh-tag">{tag}</span> : null}</span>
                <h3>{m.name}</h3><p dangerouslySetInnerHTML={H(m.desc)} />
                <span className="rh-mod-foot">
                  {m.total ? <><span className="rh-mini"><i style={{ width: p + '%' }}></i></span><span className="rh-count">{m.got} of {m.total}</span></>
                    : (m.got ? <span className="rh-count">{m.got} done</span> : null)}
                  <span className="rh-go">{isCur ? (m.got ? 'Continue' : 'Start') : (m.state === 'done' ? 'Review' : 'Open')} &rarr;</span>
                </span>
              </span></button></li>
          );
        })}</ol>
        {C.extras && C.extras.length ? <><h3 className="rh-extra-h">Also in this simulation</h3><div className="rh-extras">{C.extras.map((x, i) => (
          <button key={i} className="rh-extra" type="button" data-extra={i}><span className="rh-node"><Svg p={I[x.icon]} /></span><span><b>{x.name}</b><span>{x.desc}</span></span></button>
        ))}</div></> : null}
      </section>
    </>
  );
}

/* card: the "Continue where you left off?" card, which sim-resume.js put inside the hub */
export function RoleHub({ E, A, C, card = null }) {
  const box = useRef(null);
  const go = useRef(null);
  /* one listener on the hub, added as role-hub.js added it */
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const f = (e) => go.current(e);
    el.addEventListener('click', f);
    return () => el.removeEventListener('click', f);
  }, [E.hub.started]);
  if (!E.hub.started) return null;
  const run = (open) => {
    A.hubOff();
    if (open.shell) A.navClick(open.shell);
    else if (open.panel) A.openPanel(open.panel);
    else if (open.listing) { A.navClick(open.listing[0]); if (A.listingInit && A.listingInit[open.listing[1]]) A.listingInit[open.listing[1]](); }
    else if (open.library) { A.openResources(); A.hubAway(); }
  };
  const click = (e) => {
    const t = e.target.closest('[data-open],[data-extra]');
    if (!t) return;
    const open = t.hasAttribute('data-extra') ? C.extras[+t.getAttribute('data-extra')].open
      : C.modes.filter((m) => m.id === t.getAttribute('data-open'))[0].open;
    run(open);
  };
  go.current = click;
  return (
    <>
      <div id="roleHub" ref={box}>{E.hub.v ? <Drawn key={E.hub.v} C={C} /> : null}{card}</div>
      <button className="rh-overview" type="button" onClick={A.hubOn}>&larr; Overview</button>
    </>
  );
}
