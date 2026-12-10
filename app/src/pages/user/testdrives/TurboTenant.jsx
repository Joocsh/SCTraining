/* ══════════════════════════════════════════════════════════
   TurboTenant test drive (was testdrive-turbotenant.html): a practice copy
   of the TurboTenant landlord dashboard (payments, maintenance, leads,
   applicants, tenants) to click through freely.

   The plain page drew the whole work area with innerHTML each time its
   render() ran, so what was typed or opened there was gone after it. Here
   the work area is a component drawn again, fresh, when render() runs (its
   key changes) and left as it is otherwise. The pop-up kept what it showed
   until the next one opened; here it is drawn fresh on each opening, from
   what was there at that moment. The data lives in one object (G), changed
   by the same functions as before.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import css from './turbotenant.css?raw';
import { fresh, icons, NAV } from './turbotenant-data.js';
import { AI_ANSWERS, AI_CHIPS, Applicants, cx, Docs, H, Insights, Leases, money, RenterStrip, stop, Tenants, Transactions } from './TurboTenantViews.jsx';

const FONTS = 'https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Open+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap';

function newCase() {
  return {
    ...fresh(),
    state: { route: 'dashboard', payTab: 'overview', propTab: 'overview', msgChat: 0, appTab: 'summary', leadArch: true, appArch: true, expanded: null, insightsModal: true },
    todos: [], v: 0, modal: { kind: null, arg: null, v: 0 }, overlayOn: false, toast: { text: '', show: false }
  };
}

export default function TurboTenantTestDrive() {
  const ref = useRef(null);
  if (!ref.current) ref.current = newCase();
  const G = ref.current;
  const S = G.state;
  const [, bump] = useReducer((x) => x + 1, 0);
  const timers = useRef(new Set());
  const later = (fn, ms) => { const t = setTimeout(() => { timers.current.delete(t); fn(); }, ms); timers.current.add(t); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(G.toastT); }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* ── the plain page's functions ── */
  const draw = () => flushSync(bump);
  function render() { G.v++; draw(); }
  function toast(m) {
    G.toast = { text: m, show: true };
    clearTimeout(G.toastT);
    G.toastT = setTimeout(() => { G.toast = { ...G.toast, show: false }; bump(); }, 2500);
    draw();
  }
  function openModal(kind, arg) { G.modal = { kind, arg, v: G.modal.v + 1 }; G.overlayOn = true; draw(); }
  function closeModal() { G.overlayOn = false; draw(); }
  function go(route) {
    if (route === 'help') { toast('The Help Center opens TurboTenant support articles in the real product.'); return; }
    S.route = route; S.expanded = null;
    if (route === 'leads') G.currentLead = null;
    if (route === 'maintenance') G.currentMaint = null;
    if (route === 'properties') G.currentProp = null;
    render();
    window.scrollTo({ top: 0 });
  }
  const set = (fn) => () => { fn(); render(); };

  function addTodo(v) { if (!v) return; G.todos.push(v); render(); toast('Task added to your to-do list.'); }
  function addTodoChip(c) { G.todos.push(c); render(); toast('Task added to your to-do list.'); }

  function sendMsg(v) {
    if (!v) return;
    const c = G.chats[S.msgChat];
    const hm = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    c.msgs.push({ dir: 'out', tx: v, meta: hm + ' - Sent' });
    c.pv = 'You: ' + v.slice(0, 26) + '...'; c.time = hm;
    render();
  }

  function openProp(id) { G.currentProp = G.props.find((p) => p.id === id); S.propTab = 'overview'; S.route = 'properties'; render(); window.scrollTo({ top: 0 }); }
  function setPayTab(t) { S.payTab = t; S.expanded = null; render(); }

  /* the pop-ups take what they show when they open */
  const openCreateCharge = () => openModal('createCharge', { leases: G.charges.map((c) => c.lease) });
  const deleteCharge = (id) => { const c = G.charges.find((x) => x.id === id); openModal('deleteCharge', { id, lease: c.lease, amt: c.amt, due: c.due }); };
  const openEditCharge = (id) => { const c = G.charges.find((x) => x.id === id); openModal('editCharge', { id, amt: c.amt, due: c.due }); };
  const openRecordPayment = (id) => { G.rpCharge = G.charges.find((x) => x.id === id); openModal('recordPayment', { due: G.rpCharge.due, dueAmt: G.rpCharge.dueAmt }); };
  const addMaintNote = () => openModal('maintNote');
  const openWorkOrder = () => openModal('workOrder', { title: G.currentMaint.title });
  const openCreateRequest = (propId) => openModal('createRequest', { propId });
  const openInvite = (nm) => openModal('invite', { nm });

  function createCharge(lease, amtText, cat, due) {
    const amt = parseFloat((amtText || '').replace(/[$,]/g, ''));
    if (!lease) { toast('Select a lease profile first.'); return; }
    if (!amt) { toast('Enter an amount first.'); return; }
    const d = due.split('-');
    G.charges.unshift({ id: G.nextChargeId++, month: 'September 2026', due: `${d[1]}/${d[2]}/${d[0]}`, lease, amt, dueAmt: amt, status: 'unpaid', note: `${cat} charge created just now in the practice copy. The payment will be deposited into <b>TOWNEBANK - Integrity Rental Properties llC</b> bank account.` });
    closeModal(); S.payTab = 'charges'; render(); toast('Charge created and sent to the tenant portal.');
  }
  function recordPayment(method, date) {
    const c = G.rpCharge;
    const d = date.split('-');
    c.status = 'paid'; c.dueAmt = 0;
    c.depDate = `${d[1]}/${d[2]}/${d[0]}`; c.depBank = 'Offline payment — ' + method;
    c.note = 'Recorded as an offline ' + method + ' payment in the practice copy.';
    G.deposits.unshift({ month: 'August 2026', depDate: `${d[1]}/${d[2]}/${d[0]}`, payDate: `${d[1]}/${d[2]}/${d[0]}`, tenant: c.lease.split(' - ')[1] || 'Tenant', lease: c.lease, bank: 'Offline — ' + method, amt: c.amt });
    closeModal(); S.expanded = null; render(); toast('Payment recorded. The charge now shows as PAID for your tenant.');
  }
  function openMaint(id) { G.currentMaint = G.maint.find((m) => m.id === id); S.route = 'maintenance'; render(); window.scrollTo({ top: 0 }); }
  function submitRequest(propId, cat, title, desc) {
    const p = G.props.find((x) => x.id === propId);
    const id = G.nextMaintId++;
    G.maint.unshift({ id, added: 'Aug 27, 2026', title, rental: p.short, last: 'Aug 27, 2026 09:00am', status: 'Open', starred: false, requested: 'Aug 27, 2026 | 09:00 am', preferred: 'Anytime', category: cat, desc, pro: cat + ' specialist', activity: [{ t: 'Requested by You', d: 'Aug 27, 2026 | 09:00 AM', p: '' }] });
    closeModal(); S.route = 'maintenance'; openMaint(id); toast('Maintenance request created.');
  }

  function archiveLead(id) { const i = G.activeLeads.findIndex((l) => l.id === id); if (i > -1) { G.archivedLeads.unshift(G.activeLeads[i]); G.activeLeads.splice(i, 1); } render(); toast('Lead archived.'); }
  function unarchiveLead(id) { const i = G.archivedLeads.findIndex((l) => l.id === id); if (i > -1) { G.activeLeads.unshift(G.archivedLeads[i]); G.archivedLeads.splice(i, 1); } S.leadArch = false; render(); toast('Lead moved to your active list.'); }
  function openLead(id) { G.currentLead = G.archivedLeads.find((l) => l.id === id) || G.activeLeads.find((l) => l.id === id); G.currentLead._tab = 'summary'; render(); window.scrollTo({ top: 0 }); }
  function sendLeadMsg(v) { if (!v) return; (G.currentLead._msgs = G.currentLead._msgs || []).push(v); G.currentLead.log.unshift({ d: '08/27/2026 - 09:00 AM', t: 'Message sent to lead', s: v.slice(0, 60) }); render(); }
  function openApplicant() { S.appDetail = true; S.appTab = 'summary'; render(); window.scrollTo({ top: 0 }); }
  function sendAppMsg(v) { if (!v) return; (S.appMsgs = S.appMsgs || []).push(v); render(); }

  const A = {
    G, S, render, set, toast, go, later, openModal, closeModal, addTodo, addTodoChip, sendMsg, openProp, setPayTab,
    openCreateCharge, deleteCharge, openEditCharge, openRecordPayment, addMaintNote, openWorkOrder, openCreateRequest, openInvite,
    createCharge, recordPayment, openMaint, submitRequest, archiveLead, unarchiveLead, openLead, sendLeadMsg, openApplicant, sendAppMsg
  };

  return (
    <Page title="TurboTenant Test Drive · SkillCloud Academy" css={[FONTS, CSS.topbar]}>
      <style>{css}</style>
      <header className="scbar">
        <a className="scbar-back" href="index.html#test-drive"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>
        <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
        <span className="scbar-sep">/</span>
        <span className="scbar-ctx">TurboTenant<em>Test drive</em></span>
        <div className="scbar-right">
          <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; nothing is saved</span></span>
        </div>
      </header>

      <div className="app">
        <aside className="sidebar">
          <div className="side-logo"><div className="ig">INTEGRITY<br />RENTAL</div></div>
          <button className="referral" onClick={() => toast('Referral program is not part of the practice copy.')}>&#127873; Give $25. Get $25.</button>
          <nav className="nav" id="nav">
            {NAV.map((n, i) => n.sec
              ? <div key={i} className="nav-sec">{n.sec}</div>
              : <button key={i} className={cx('nav-item', S.route === n.id && 'on')} onClick={() => go(n.id)} {...H(icons[n.id] + '<span>' + n.lb + '</span>')} />)}
          </nav>
          <div className="side-foot" onClick={() => toast('Account switcher is not part of the practice copy.')}>
            <span className="sq">IR</span> Integrity Rental P... <span className="chev">&#8250;</span>
          </div>
        </aside>
        <main className="main"><div className="main-inner" id="view"><View key={G.v} A={A} /></div></main>
      </div>

      <button className="chat-fab" title="Support" onClick={() => toast('Support chat is not part of the practice copy.')}>&#128488;</button>
      <div id="toast" className={cx('toast', G.toast.show && 'show')}>{G.toast.text}</div>
      <div className={cx('overlay', G.overlayOn && 'on')} id="overlay" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
        <div className="modal" id="modalBox">{G.modal.kind ? <Modal key={G.modal.v} A={A} kind={G.modal.kind} arg={G.modal.arg || {}} /> : null}</div>
      </div>
    </Page>
  );
}

/* ── the work area, drawn fresh by each render() ── */
function View({ A }) {
  const { G, S } = A;
  /* afterRender(): a conversation opens scrolled to its last message */
  useLayoutEffect(() => { const cb = document.getElementById('conv-body'); if (cb) cb.scrollTop = cb.scrollHeight; }, []);
  switch (S.route) {
    case 'dashboard': return <Dashboard A={A} />;
    case 'messages': return <Messages A={A} />;
    case 'properties': return G.currentProp ? <PropDetail A={A} /> : <Properties A={A} />;
    case 'payments': return <Payments A={A} />;
    case 'maintenance': return G.currentMaint ? <MaintDetail A={A} /> : <Maintenance A={A} />;
    case 'leases': return <Leases A={A} />;
    case 'docs': return <Docs A={A} />;
    case 'leads': return G.currentLead ? <LeadDetail A={A} /> : <Leads A={A} />;
    case 'applicants': return <Applicants A={A} />;
    case 'tenants': return <Tenants A={A} />;
    case 'insights': return <Insights A={A} />;
    case 'transactions': return <Transactions A={A} />;
    default: return null;
  }
}

/* ---------- DASHBOARD ---------- */
function Dashboard({ A }) {
  const { G, toast, go } = A;
  const inp = useRef(null);
  return (
    <>
      <div className="greet pop">Hello, Josue</div>
      <div className="dash-grid">
        <div>
          <div className="resi-label">Residency <span style={{ color: '#9AA9B7' }}>&#8645;</span></div>
          <div className="card pay-card">
            <div className="pc-head"><h3>August payments</h3>
              <div className="pill-toggle"><button className="on">Month</button><button onClick={() => toast('Year view shows the trailing 12 months in the real product.')}>Year</button></div>
            </div>
            <div className="pay-boxes">
              <div className="pay-box g"><div className="lb">Received</div><div className="amt g">$20,537</div></div>
              <div className="pay-box r"><div className="lb">Past due</div><div className="amt r">$2,090</div></div>
            </div>
            <div className="pc-foot"><button className="link-btn" onClick={() => go('payments')}>View Payments Dashboard</button></div>
          </div>
          <div className="stat-strip">
            <div className="st"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7" /><circle cx="9" cy="13" r="1.6" /><circle cx="15" cy="13" r="1.6" /><path d="M6 20c.4-2 1.6-3.2 3-3.2s2.6 1.2 3 3.2M12 20c.4-2 1.6-3.2 3-3.2s2.6 1.2 3 3.2" /></svg><div className="lb">TENANTS</div><div className="num">17</div></div>
            <div className="st"><svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h3" /></svg><div className="lb">LEASES</div><div className="num">14</div></div>
            <div className="st"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M8 12h8M8 16h5" /></svg><div className="lb">CONDITION REPORTS</div><div className="num">0</div></div>
            <div className="st"><svg viewBox="0 0 24 24"><path d="M12 19c2-4 7-3 8-8l-3.5-3.5C11 8 9 13 5 15z" /><path d="M5 15l-1 5 5-1" /></svg><div className="lb">E-SIGN</div><div className="num">0</div></div>
          </div>
          <div className="card todo-card">
            <h3>&#128295; What&rsquo;s on your Maintenance to-do list?</h3>
            <div className="todo-input"><input id="todoIn" ref={inp} placeholder="Add a task" onKeyDown={(e) => { if (e.key === 'Enter') A.addTodo(inp.current.value.trim()); }} /><button onClick={() => A.addTodo(inp.current.value.trim())}>&#8594;</button></div>
            <div className="todo-chips">
              {['New', 'Air Filters', 'Landscaping', 'Check Exterior', 'HVAC Checkup', 'Caulking', 'Flush Water Heater', 'Inspect Roof'].map((c) => <button key={c} className="tc" onClick={() => A.addTodoChip(c)}>{'+ ' + c}</button>)}
            </div>
            <ul className="todo-list">{G.todos.map((t, i) => <li key={i}><input type="checkbox" />{' ' + t}</li>)}</ul>
            <div className="todo-foot"><button className="link-btn" onClick={() => { go('maintenance'); A.later(() => A.openCreateRequest(), 60); }}>Create Request</button></div>
          </div>
          <div className="card vac-card">
            <h3>Vacancy</h3>
            <div className="vac-grid">
              <div className="vg"><div className="num">&#128227;</div><div className="lb">MARKETING ON</div><div className="num">0</div></div>
              <div className="vg"><div className="num">&#128101;</div><div className="lb">LEADS</div><div className="num">0</div></div>
              <div className="vg"><div className="num">&#128203;</div><div className="lb">APPLICANTS</div><div className="num">0</div></div>
              <div className="vg"><div className="num">&#128197;</div><div className="lb">SHOWINGS</div><div className="num">0</div></div>
            </div>
          </div>
        </div>
        <div>
          <div className="pros-card">
            <div className="bolt">&#9889;</div>
            <h3>Your rental, managed by pros</h3>
            <p>Whether you need to fill a vacancy or manage tenants after move-in, let our rental experts do the work for you.</p>
            <button className="lm" onClick={() => toast('TurboTenant property management upsell — informational only in the practice copy.')}>LEARN MORE</button>
          </div>
          <div className="qa-list">
            <button onClick={() => go('applicants')}><span className="ic">&#128269;</span> Screen a tenant <span className="ar">&#8250;</span></button>
            <button onClick={() => A.openInvite()}><span className="ic">&#128203;</span> Invite to apply <span className="ar">&#8250;</span></button>
            <button onClick={() => { go('payments'); A.S.payTab = 'charges'; A.render(); A.later(A.openCreateCharge, 60); }}><span className="ic">&#128178;</span> Create a charge <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Lease agreement builder is not part of the practice copy.')}><span className="ic">&#128196;</span> Get a lease agreement <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Lease addendum builder is not part of the practice copy.')}><span className="ic">&#128221;</span> Build a lease addendum <span className="ar">&#8250;</span></button>
            <button onClick={() => go('docs')}><span className="ic">&#9997;</span> E-Sign a document <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Landlord forms library is not part of the practice copy.')}><span className="ic">&#128194;</span> Get landlord forms <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Expenses live under Accounting in the real product.')}><span className="ic">&#128176;</span> Add an expense <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Mileage deductions live under Accounting in the real product.')}><span className="ic">&#128663;</span> Log mileage deduction <span className="ar">&#8250;</span></button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- MESSAGES ---------- */
const MSG_TEMPLATES = [
  ['Send Application', 'I’d like to invite you to complete a full application for [propertyAddress]. This will help to finalize the review process. You can access the application here:'],
  ['Send Pre-Screener', 'Thank you for your interest in [propertyAddress]! To help us move forward, please complete a short pre-screener with a few questions about your current rental situation.'],
  ['Send Form', 'Hi! Thanks for your interest! We’d love to get to know a bit more about you to make sure everything’s a good fit. Could you please let us know your monthly income, credit range, and desired move-in date?']
];

function Messages({ A }) {
  const { G, S, toast } = A;
  const c = G.chats[S.msgChat];
  const inp = useRef(null);
  const [qr, setQr] = useState(false);
  const send = () => A.sendMsg(inp.current.value.trim());
  return (
    <div className="msg-wrap" style={{ position: 'relative' }}>
      <div className="msg-left">
        <div className="msg-left-hd"><div className="row"><h2 className="pop">Messages</h2><button className="btn outline sm" onClick={() => toast('New message picker is not part of the practice copy — open a chat instead.')}>New Message</button></div></div>
        <div className="msg-tabs"><button className="on">CHATS</button><button onClick={() => A.go('tenants')}>RENTERS</button></div>
        <div className="chat-list">
          {G.chats.map((ch, i) => (
            <div key={i} className={cx('chat-item', i === S.msgChat && 'on')} onClick={A.set(() => { S.msgChat = i; })}>
              <span className="avatar" style={{ background: ch.col }}>{ch.ini}</span>
              <div style={{ minWidth: 0 }}><div className="nm">{ch.nm}</div><div className="sub">{ch.sub}</div><div className="pv">{ch.pv}</div></div>
              <span className="tm">{ch.time}</span>
            </div>))}
        </div>
      </div>
      <div className="conv">
        <div className="conv-hd">
          <span className="avatar" style={{ background: c.col }}>{c.ini}</span>
          <div><div className="nm">{c.nm}</div><div className="sub">{c.sub}</div></div>
          <span style={{ marginLeft: 'auto', color: '#9AA9B7' }}>&#9707;</span>
        </div>
        <div className="conv-body" id="conv-body">
          {c.msgs.map((m, i) => <Fragment key={i}><div className={'bubble ' + m.dir}>{m.tx}</div><div className={cx('bub-meta', m.dir === 'in' && 'l')}>{m.meta}</div></Fragment>)}
        </div>
        <div className="composer">
          <button className="plus" onClick={() => setQr(!qr)}>+</button>
          <input id="msgIn" ref={inp} placeholder="Type a message..." onKeyDown={(e) => { if (e.key === 'Enter') send(); }} />
          <button className="send" onClick={send}>SEND</button>
        </div>
        <div className={cx('qr-pop', qr && 'on')} id="qrPop">
          <h4 className="pop">Quick Reply Templates</h4>
          <div className="note">Your message may reappear to communicate efficiently. You&rsquo;ll be able to edit before sending.</div>
          <button className="btn outline sm" style={{ marginBottom: 12 }} onClick={() => toast('Template editor is not part of the practice copy.')}>Create New Template</button>
          {MSG_TEMPLATES.map((t) => (
            <div key={t[0]} className="qr-tpl"><div className="bd"><div className="nm">{t[0] + ' '}<span style={{ color: '#9AA9B7' }}>&#9998;</span></div><p>{t[1]}</p></div>
              <button className="use" data-tx={t[1]} onClick={() => { inp.current.value = t[1].replace('[propertyAddress]', c.sub.replace(/^[^:]+: /, '')); setQr(false); }}>USE THIS REPLY &#8250;</button></div>))}
        </div>
      </div>
    </div>
  );
}

/* ---------- PROPERTIES ---------- */
function Properties({ A }) {
  const { G, toast } = A;
  return (
    <>
      <div className="hd-row"><h1 className="pop">Properties</h1><button className="btn primary" onClick={() => toast('Add-property wizard is not part of the practice copy.')}>Add New Property</button></div>
      <div className="prop-grid">
        {G.props.map((p) => (
          <div key={p.id} className="prop-card" onClick={() => A.openProp(p.id)}>
            <div className="prop-thumb">{p.emoji}</div>
            <div className="bd">
              <div className="ttl">{p.short}</div>
              <div className="sub">{p.addr}</div>
              <div className="meta"><span className={'badge ' + (p.status === 'Rented' ? 'paid' : 'unpaid')}>{p.status}</span><span className="rent">{money(p.rent) + '/mo'}</span></div>
            </div>
          </div>))}
      </div>
    </>
  );
}

const CHECKLIST = [
  { tt: 'Set showing availability', ds: 'Adding showing availability gives renters time slots to choose from.', act: 'SET AVAILABILITY', done: false, primary: true },
  { tt: 'Invite to showing', ds: 'Invite renters to schedule a showing based on your availability.', act: 'INVITE TO SHOWING', done: false },
  { tt: 'Invite interested renters to apply', ds: 'Streamline your management of leads from dozens of listing sites.', act: 'INVITE TO APPLY', done: false },
  { tt: 'Improve your listing', ds: 'Fixing your listing will help reduce back-and-forth and attract more qualified leads.', act: 'FIX LISTING', done: false, recos: true },
  { tt: 'Publish listing', ds: 'Market your property on dozens of top listing sites across the web, all from TurboTenant.', done: true },
  { tt: 'Start setting up your Lease', ds: 'Choose tenants, finalize your lease agreement, set up rent payments, and more!', done: true }
];
const DOC_SECTIONS = ['Landlord Insurance Policy', 'Utility & Maintenance|Examples include: HOA, service contracts, appliance manuals, property assets, invoices, receipts', 'Loan & Financial Documents|Examples include: purchase agreement, mortgage documents, property deed'];

function PropDetail({ A }) {
  const { G, S, toast } = A;
  const p = G.currentProp;
  const t = S.propTab;
  const tabs = ['overview', 'marketing', 'maintenance', 'documents', 'leases', 'expenses'];
  let body = null;
  if (t === 'overview') body = (
    <>
      <div className="purple-banner"><div className="bolt">&#9889;</div>
        <div><h4 className="pop">We can manage this rental for you</h4><p>Whether you need to fill a vacancy or manage tenants after move-in, let our rental experts do the work for you.</p></div>
        <button className="lm" onClick={() => toast('Informational upsell only in the practice copy.')}>LEARN MORE</button><span className="x">&times;</span>
      </div>
      <div className="ov-grid">
        <div>
          <div className="mini-stats">
            <div className="st"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" /><path d="M4 20c0-3 2-5 5-5s5 2 5 5" /><circle cx="17" cy="7" r="2" /><path d="M15.5 12.5c2.5 0 4.5 1.5 4.5 4" /></svg><div className="lb">LEADS</div><div className="num">{p.leads}</div></div>
            <div className="st"><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="9" r="2.5" /><path d="M7.5 17c.7-2.2 2.4-3.5 4.5-3.5s3.8 1.3 4.5 3.5" /></svg><div className="lb">APPLICANTS</div><div className="num">{p.applicants}</div></div>
            <div className="st"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></svg><div className="lb">TENANTS</div><div className="num">{p.tenants}</div></div>
          </div>
          <div className="card sec-card">
            <div className="hd"><h3>August payments</h3><div className="pill-toggle"><button className="on">Month</button><button>Year</button></div></div>
            <div className="pay-boxes">
              <div className="pay-box g"><div className="lb">Received</div><div className="amt g">{p.id === 'lyford' ? '$1,275' : '$0'}</div></div>
              <div className="pay-box r"><div className="lb">Past due</div><div className="amt r">$0</div></div>
            </div>
            <div className="pc-foot"><button className="link-btn" onClick={() => A.go('payments')}>View Payments Dashboard</button></div>
          </div>
          <div className="card sec-card">
            <div className="hd"><h3>Leases</h3><button className="btn outline sm" onClick={() => toast('Lease wizard is not part of the practice copy.')}>New Lease</button></div>
            <div className="lease-row">
              <div><div className="k badge draft" style={{ marginBottom: 4 }}>DRAFT LEASE</div><div className="v">8 Lyford Key, A - LaShanda</div><div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>8 Lyford Key , A</div></div>
              <div><div className="k">Lease term</div><div className="v i">No lease term added yet</div></div>
              <div><div className="k">Unpaid charges</div><div className="v">$1,275</div></div>
            </div>
            <div className="card-foot"><button className="link-btn" onClick={() => toast('Lease setup wizard is not part of the practice copy.')}>Finish Lease Setup</button></div>
          </div>
          <div className="card sec-card">
            <div className="hd"><h3>{'Open Maintenance: (' + G.maint.filter((m) => m.rental.startsWith('8 Lyford') && m.status !== 'Resolved').length + ')'}</h3></div>
            <div style={{ padding: '6px 20px 18px', fontSize: 13, color: 'var(--muted)' }}>Instead of being spread across texts/emails/voicemails you now have a centralized place to view, respond to, and track maintenance logged by you or your tenant.</div>
            <div style={{ padding: '0 20px 20px' }}><button className="btn outline sm" onClick={() => A.openCreateRequest('lyford')}>Create Request</button></div>
          </div>
        </div>
        <div>
          <div className="qa-list" style={{ marginTop: 0 }}>
            <button onClick={A.set(() => { S.propTab = 'marketing'; })}><span className="ic">&#128444;</span> Edit Listing <span className="ar">&#8250;</span></button>
            <button onClick={() => A.openInvite()}><span className="ic">&#128203;</span> Invite to Apply <span className="ar">&#8250;</span></button>
            <button onClick={() => A.go('applicants')}><span className="ic">&#128269;</span> Screen a Tenant <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Lease agreement builder is not part of the practice copy.')}><span className="ic">&#128196;</span> Build a Lease Agreement <span className="ar">&#8250;</span></button>
            <button onClick={() => A.go('docs')}><span className="ic">&#9997;</span> E-Sign a Document <span className="ar">&#8250;</span></button>
            <button onClick={() => toast('Lease addendum builder is not part of the practice copy.')}><span className="ic">&#128221;</span> Build a Lease Addendum <span className="ar">&#8250;</span></button>
          </div>
          <div className="pros-card" style={{ marginTop: 16 }}>
            <div className="bolt">&#9889;</div>
            <h3>Your rental, managed by pros</h3>
            <p>Whether you need to fill a vacancy or manage tenants after move-in, let our rental experts do the work for you.</p>
            <button className="lm" onClick={() => toast('Informational upsell only in the practice copy.')}>LEARN MORE</button>
          </div>
        </div>
      </div>
    </>
  );
  if (t === 'marketing') body = (
    <>
      <div className="card" style={{ padding: '18px 22px', marginTop: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <h3 className="pop" style={{ fontSize: 16 }}>Listing</h3>
            <span className={'badge ' + (p.marketing ? 'paid' : 'unpaid')}>{p.marketing ? 'ON' : 'OFF'}</span>
            <button className="link-btn" onClick={() => toast('Listing editor is not part of the practice copy.')}>Edit</button>
            <button className="link-btn" onClick={() => toast('Share links are not part of the practice copy.')}>Share &#9662;</button>
          </div>
          <button className="btn primary" onClick={() => { p.marketing = !p.marketing; A.render(); toast(p.marketing ? 'Listing published to dozens of listing sites.' : 'Listing unpublished.'); }}>{p.marketing ? 'UNPUBLISH' : 'PUBLISH'}</button>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 18 }}>
          <div style={{ textAlign: 'center' }}><div className="mono-eyebrow">Leads</div><div style={{ fontSize: 20, fontWeight: 700 }}>0</div></div>
          <div style={{ textAlign: 'center' }}><div className="mono-eyebrow">Applicants</div><div style={{ fontSize: 20, fontWeight: 700 }}>0</div></div>
          <div style={{ textAlign: 'center' }}><div className="mono-eyebrow">Showings</div><div style={{ fontSize: 20, fontWeight: 700 }}>0</div></div>
          <div style={{ textAlign: 'center', marginLeft: 'auto' }}><div className="mono-eyebrow">Last listed</div><div style={{ fontSize: 16, fontWeight: 700 }}>Jul 2026</div></div>
        </div>
      </div>
      <h3 className="pop" style={{ fontSize: 17, margin: '24px 0 4px' }}>Vacancy checklist <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 13 }}>2/6</span></h3>
      <div className="checklist" style={{ marginTop: 12 }}>
        {CHECKLIST.map((c) => (
          <div key={c.tt} className={cx('ck', c.done && 'done')}>
            <input type="checkbox" defaultChecked={c.done} onClick={(e) => { e.preventDefault(); toast('Checklist items complete themselves as you work in the real product.'); }} />
            <div className="tx"><div className="tt">{c.tt}{c.recos ? <span className="recos">2 recommendations</span> : null}</div><div className="ds">{c.ds}</div></div>
            {c.act ? <div className="act"><button className={'btn ' + (c.primary ? 'primary' : 'outline') + ' sm'} onClick={() => toast(c.tt + ' flow is not part of the practice copy.')}>{c.act}</button></div> : null}
          </div>))}
      </div>
      <div style={{ textAlign: 'right', margin: '4px 0 10px' }}><button className="link-btn" onClick={() => toast('Checklist dismissed (practice copy only).')}>Dismiss</button></div>
      <div className="card" style={{ padding: '18px 22px', marginTop: 8 }}>
        <h3 className="pop" style={{ fontSize: 16 }}>&#11088; Call Forwarding</h3>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 6 }}>Premium membership gives you the ability to get a marketing call forwarding number. First publish listing. <a href="#" onClick={stop(() => toast('External help article — not part of the practice copy.'))}>Learn More &amp; Read FAQs</a></p>
      </div>
    </>
  );
  if (t === 'maintenance') {
    const rows = G.maint.filter((m) => m.rental.toLowerCase().includes('lyford'));
    body = rows.length ? <div className="card" style={{ marginTop: 18 }}><MaintTable A={A} rows={rows} /></div> : (
      <div className="empty-wrap">
        <div className="big">No Maintenance Requests Yet</div>
        <p>Your tenants can submit a maintenance request from their TurboTenant account. Or you can create one yourself.</p>
        <button className="btn outline" onClick={() => A.openCreateRequest('lyford')}>Create Request</button>
      </div>);
  }
  if (t === 'documents') body = (
    <>
      <div className="hd-row" style={{ marginTop: 18 }}><div><h2 className="pop" style={{ fontSize: 19 }}>Upload Property Documents</h2>
        <p style={{ fontSize: 13, color: 'var(--body)', maxWidth: 560 }}>Keep track of all your documents related to this property in one place. <b>These documents are not shared with your tenants</b>.</p></div>
        <button className="btn primary" onClick={() => toast('Uploads are disabled in the practice copy.')}>Upload Document</button></div>
      {DOC_SECTIONS.map((s, i) => {
        const [ttl, ex] = s.split('|');
        return (
          <div key={i} className="card doc-sec" style={{ padding: '20px 24px' }}>
            <h3 className="pop">{ttl}</h3>{ex ? <div className="ex">{ex}</div> : null}
            <div className="upload-zone" onClick={() => toast('Uploads are disabled in the practice copy.')}><div className="ic">&#128229;</div><div className="t1">There&rsquo;s nothing here yet</div><div className="t2">Click or drag to upload</div></div>
            {i === 0 ? <div className="steadily"><span className="lg">STEADILY.</span><div><h4 className="pop">Do you have the right insurance?</h4><p>Protect your rental property from natural disasters, lawsuits, vandalism, theft, and more. <a href="#" onClick={stop(() => toast('Partner offer — not part of the practice copy.'))}>Learn more about landlord&rsquo;s insurance</a>.</p></div><button className="btn primary" onClick={() => toast('Partner offer — not part of the practice copy.')}>Get Covered</button></div> : null}
          </div>);
      })}
      <div className="card" style={{ padding: '16px 22px', marginTop: 16, background: '#E7F2FA', borderColor: '#BFDFF2' }}><b>Register your LLC for free</b> <span style={{ color: 'var(--muted)', fontSize: 13 }}>— partner offer shown in the real product.</span></div>
    </>
  );
  if (t === 'leases') body = (
    <>
      <div className="hd-row" style={{ marginTop: 18 }}><h2 className="pop" style={{ fontSize: 20 }}>Leases</h2><button className="btn outline" onClick={() => toast('Lease wizard is not part of the practice copy.')}>Add New Lease</button></div>
      <div style={{ textAlign: 'right', fontSize: '12.5px', color: 'var(--muted)', marginBottom: 10 }}>Sort by <b style={{ color: 'var(--ink)' }}>End Date (Today &#8594; Future)</b></div>
      <div className="card">
        <div className="lease-row" style={{ borderTop: 'none' }}>
          <div><div className="badge draft" style={{ marginBottom: 4 }}>DRAFT LEASE</div><div className="v" style={{ fontWeight: 700 }}>8 Lyford Key, A - LaShanda</div><div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>8 Lyford Key , A</div></div>
          <div><div className="k">Lease term</div><div className="v i">No lease term added yet</div></div>
          <div><div className="k">Unpaid charges</div><div className="v">$1,275</div></div>
        </div>
        <div className="card-foot"><button className="link-btn" onClick={() => toast('Lease setup wizard is not part of the practice copy.')}>Finish Lease Setup</button></div>
      </div>
    </>
  );
  if (t === 'expenses') body = (
    <div className="empty-wrap" style={{ paddingTop: 70 }}>
      <div style={{ fontSize: 44, marginBottom: 14 }}>&#128202;</div>
      <div className="big">Start tracking your rental finances! &#127881;</div>
      <p>Expenses help you track property performance and stay on track for tax season.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button className="btn primary" onClick={() => toast('Bank import is not part of the practice copy.')}>Import Transactions</button>
        <button className="btn outline" onClick={() => toast('Manual expenses are not part of the practice copy.')}>Add Manual Expense</button>
      </div>
    </div>
  );
  return (
    <>
      <button className="link-btn" style={{ marginBottom: 14 }} onClick={A.set(() => { G.currentProp = null; })}>&#8592; Back</button>
      <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 600, color: 'var(--body)', margin: '-30px 0 12px' }}>{p.short}</div>
      <div className="pd-head">
        <div className="pd-thumb">{p.emoji}</div>
        <div>
          <div className="pd-title pop">{p.title}</div>
          <div className="pd-sub">{p.addr}</div>
        </div>
        <div className="pd-meta">
          <div className="row1">
            <button className="gray-btn" onClick={() => toast('Property settings are not part of the practice copy.')}>&#9881; Settings</button>
            <button className="gray-btn" onClick={() => toast('The public listing view opens in a new tab in the real product.')}>&#8599; View</button>
          </div>
          <span className="kv"><span className="k">RENTAL ID:</span> <b>{p.rid}</b></span>{'    '}
          <span className="kv"><span className="k">RENT:</span> <b>{money(p.rent)}</b></span>
        </div>
      </div>
      <div className="tabs pd-tabs">{tabs.map((x) => <button key={x} className={t === x ? 'on' : ''} onClick={A.set(() => { S.propTab = x; })}>{x}</button>)}</div>
      {body}
    </>
  );
}

/* ---------- PAYMENTS ---------- */
const CHG_FILTERS = ['&#128462; Rentals', '&#128209; All Leases', '&#128278; All Categories', '&#9432; All Statuses', '&#128197; All Time'];
const DEP_FILTERS = ['&#128462; Rentals', '&#128209; All Leases', '&#127968; All Tenants', '&#127974; All Banks', '&#128197; All Time'];

function Payments({ A }) {
  const { G, S, toast } = A;
  const t = S.payTab;
  let body = null;
  if (t === 'overview') {
    /* August month-to-date is a fixed snapshot; the September charge list lives under the Charges tab */
    const unpaid = 2090;
    body = (
      <>
        <div className="card" style={{ padding: '20px 24px', marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="pop" style={{ fontSize: 19 }}>August 2026</h2>
            <div className="pill-toggle"><button className="on">Month-to-date</button><button onClick={() => toast('Year-to-date rolls up the calendar year in the real product.')}>Year-to-date</button></div>
          </div>
          <div className="pay-tiles">
            <div className="ptile" onClick={() => A.setPayTab('charges')}><span className="badge pastdue" style={{ alignSelf: 'flex-start', marginBottom: 3 }}>PAST DUE</span><span className="amt">$2,090</span><span className="ar">&#8250;</span></div>
            <div className="ptile" onClick={() => A.setPayTab('charges')}><span className="lb">UNPAID</span><span className="amt">{money(unpaid)}</span><span className="ar">&#8250;</span></div>
            <div className="ptile" onClick={() => A.setPayTab('charges')}><span className="lb">CHARGES</span><span className="amt">$22,627</span><span className="ar">&#8250;</span></div>
            <div className="ptile" onClick={() => A.setPayTab('charges')}><span className="lb">PAID</span><span className="amt">$20,537</span><span className="ar">&#8250;</span></div>
            <div className="ptile" onClick={() => A.setPayTab('deposits')}><span className="lb">IN TRANSIT</span><span className="amt">$0</span><span className="ar">&#8250;</span></div>
            <div className="ptile" onClick={() => A.setPayTab('deposits')}><span className="lb">DEPOSITED</span><span className="amt">$16,633</span><span className="ar">&#8250;</span></div>
          </div>
        </div>
        <div className="card rentroll" style={{ marginTop: 20 }}>
          <div><h3 className="pop">Rent roll report</h3><p>A rent roll provides an itemized report of each unit&rsquo;s occupancy status and income. <a href="#" onClick={stop(() => toast('Help article — not part of the practice copy.'))}>Learn more</a></p></div>
          <button className="btn primary" onClick={() => toast('Rent roll CSV generated and downloaded in the real product.')}>Generate &amp; Export CSV</button>
        </div>
      </>
    );
  }
  if (t === 'charges') body = (
    <>
      <h2 className="pop" style={{ fontSize: 19, margin: '20px 0 12px' }}>Sent Charges</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
        {CHG_FILTERS.map((f) => <button key={f} className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')} {...H(f)} />)}
        <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => toast('Charges exported to CSV in the real product.')}>&#8599; Export</button>
      </div>
      <div className="card" style={{ padding: '4px 20px 16px' }}>
        <div className="month-hd">September 2026</div>
        <table className="chg-table">
          <thead><tr><th style={{ width: 96 }}>Due date</th><th style={{ width: 90 }}>Category</th><th>Lease</th><th style={{ width: 110 }}>Status</th><th style={{ width: 150 }}>Deposit</th><th style={{ width: 110 }}></th><th style={{ width: 30 }}></th></tr></thead>
          <tbody>
            {G.charges.map((c) => (
              <Fragment key={c.id}>
                <tr>
                  <td>{c.due}</td>
                  <td>&#8635; Rent</td>
                  <td className="lease"><a href="#" onClick={stop(() => toast('Lease profile opens from here in the real product.'))}>{c.lease}</a></td>
                  <td>{c.status === 'paid' ? <span className="badge paid">Paid</span> : c.status === 'autopay' ? <span className="badge autopay">Autopay on</span> : <span className="badge unpaid">Unpaid</span>}</td>
                  <td>{c.depDate ? <>{c.depDate}<div className="dep-bank">{c.depBank}</div></> : null}</td>
                  <td className="amt">{money(c.amt)}<div className="due">{'Due: ' + money(c.dueAmt)}</div></td>
                  <td className="exp" onClick={A.set(() => { S.expanded = S.expanded === c.id ? null : c.id; })}>{S.expanded === c.id ? '▲' : '▼'}</td>
                </tr>
                {S.expanded === c.id ? (
                  <tr className="chg-detail"><td colSpan="7">
                    <p className="chg-note" {...H(c.note)} />
                    <div className="chg-actions">
                      <button onClick={() => A.openRecordPayment(c.id)}>&#9997; Record Payment</button>
                      <button onClick={() => toast('Reminder sent to the tenant on this lease.')}>&#128232; Send Reminder</button>
                      <button onClick={() => A.openEditCharge(c.id)}>&#9998; Edit</button>
                      <button onClick={() => A.deleteCharge(c.id)}>&#128465; Delete</button>
                      <button onClick={() => toast('Late fees stopped for this charge.')}>&#128683; Stop Late Fees</button>
                    </div>
                  </td></tr>) : null}
              </Fragment>))}
          </tbody>
        </table>
      </div>
    </>
  );
  if (t === 'deposits') {
    const months = [...new Set(G.deposits.map((d) => d.month))];
    body = (
      <>
        <h2 className="pop" style={{ fontSize: 19, margin: '20px 0 12px' }}>Deposits</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
          {DEP_FILTERS.map((f) => <button key={f} className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')} {...H(f)} />)}
          <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => toast('Deposits exported to CSV in the real product.')}>&#8599; Export</button>
        </div>
        <div className="card" style={{ padding: '4px 20px 16px' }}>
          {months.map((m) => (
            <Fragment key={m}>
              <div className="month-hd">{m}</div>
              <table className="chg-table">
                <thead><tr><th>Deposit date</th><th>Date paid</th><th>Tenant</th><th>Lease</th><th>Bank</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
                <tbody>
                  {G.deposits.filter((d) => d.month === m).map((d, i) => (
                    <tr key={i}><td>{d.depDate}</td><td>{d.payDate}</td><td style={{ fontWeight: 600, color: 'var(--ink)' }}>{d.tenant}</td>
                      <td className="lease"><a href="#" onClick={stop()}>{d.lease}</a></td><td style={{ fontSize: '12.5px' }}>{d.bank}</td>
                      <td className="amt">{'$' + d.amt.toLocaleString('en-US')}</td></tr>))}
                </tbody>
              </table>
            </Fragment>))}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="hd-row">
        <h1 className="pop">Payments <span style={{ color: '#9AA9B7', fontSize: 15 }}>&#9881;</span></h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn outline" onClick={() => toast('Actions menu: rent reporting, autopay settings, payment settings.')}>Actions &#9662;</button>
          <button className="btn primary" onClick={A.openCreateCharge}>Create Charge</button>
        </div>
      </div>
      <div className="tabs">
        {['overview', 'charges', 'deposits'].map((x) => <button key={x} className={t === x ? 'on' : ''} onClick={() => A.setPayTab(x)}>{x}</button>)}
      </div>
      {body}
    </>
  );
}

/* ---------- MAINTENANCE ---------- */
/* the star a row starts with, switched on the spot (the plain page flipped its class) */
function StarCell({ on }) {
  const [lit, setLit] = useState(on);
  return <td onClick={(e) => { e.stopPropagation(); setLit(!lit); }}><span className={cx('star', lit && 'on')}>&#9733;</span></td>;
}

function MaintTable({ A, rows }) {
  return (
    <table className="mx-table">
      <thead><tr><th>Date added &#9660;</th><th>Title</th><th>Rental</th><th>Last activity</th><th>Status</th><th></th></tr></thead>
      <tbody>{rows.map((m) => (
        <tr key={m.id} className="rowlink" onClick={() => A.openMaint(m.id)}>
          <td>{m.added}</td><td className="ttl">{m.title}</td><td>{m.rental}</td><td>{m.last}</td>
          <td><span className={'badge ' + (m.status === 'Resolved' ? 'resolved' : m.status === 'Open' ? 'openreq' : 'progress')}>{m.status}</span></td>
          <StarCell on={m.starred} />
        </tr>))}
      </tbody>
    </table>
  );
}

const MX_FILTERS = ['&#128197; All Time', '&#128462; Rentals', '&#9432; All Status', '&#9734; Starred'];

function Maintenance({ A }) {
  const { G, toast } = A;
  return (
    <>
      <div className="hd-row"><h1 className="pop">Maintenance</h1></div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        {MX_FILTERS.map((f) => <button key={f} className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')} {...H(f)} />)}
        <span className="filter-pill" style={{ background: '#fff', border: '1px solid var(--line-d)' }}>&#128269; <input placeholder="Search" style={{ border: 'none', outline: 'none', width: 110, background: 'transparent' }} /></span>
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => A.openCreateRequest()}>Create Request</button>
      </div>
      <div className="card"><MaintTable A={A} rows={G.maint} /></div>
    </>
  );
}

function MaintDetail({ A }) {
  const { G, toast } = A;
  const m = G.currentMaint;
  const [menu, setMenu] = useState(false);
  const [star, setStar] = useState(false);
  const [ai, setAi] = useState(null);
  const out = useRef(null);
  useEffect(() => { if (ai) out.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [ai]);
  const setStatus = (s) => { m.status = s; m.last = 'Aug 27, 2026 09:00am'; m.activity.unshift({ t: 'Status Update: ' + s, d: 'Aug 27, 2026 | 09:00 AM', p: '' }); A.render(); };
  return (
    <>
      <button className="link-btn" style={{ marginBottom: 10 }} onClick={A.set(() => { G.currentMaint = null; })}>&#8592; Back</button>
      <div className="hd-row" style={{ alignItems: 'flex-start' }}>
        <div className="mxd-head"><h1 className="pop">{m.title}</h1><a className="addr" href="#" onClick={stop()}>{m.rental}</a></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="status-dd">
            <button className="status-btn" onClick={() => setMenu(!menu)}>{m.status.toUpperCase() + ' ▾'}</button>
            <div className={cx('status-menu', menu && 'on')} id="stMenu">
              {['Open', 'In Progress', 'Resolved'].map((s) => <button key={s} onClick={() => setStatus(s)}>{s}</button>)}
            </div>
          </div>
          <button title="Download" onClick={() => toast('PDF download is not part of the practice copy.')} style={{ fontSize: 16, color: 'var(--navy)' }}>&#8681;</button>
          <span className={cx('star', star && 'on')} style={{ fontSize: 19 }} onClick={() => setStar(!star)}>&#9734;</span>
        </div>
      </div>
      <div className="mxd-grid">
        <div>
          <div className="card" style={{ padding: '18px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><h3 className="pop" style={{ fontSize: '15.5px', marginBottom: 10 }}>Details</h3><button className="link-btn" onClick={() => toast('Editing is not part of the practice copy.')}>&#9998; Edit</button></div>
            <div className="kv-line"><b>Requested On:</b>{' ' + m.requested}</div>
            <div className="kv-line"><b>Preferred Time to Enter:</b>{' ' + m.preferred}</div>
            <div className="kv-line"><b>Category:</b>{' ' + m.category}</div>
            <div className="kv-line" style={{ marginTop: 12 }}><b>Description:</b></div>
            <div className="desc-block">{m.desc}</div>
          </div>
          <div className="card thumbtack" style={{ padding: '18px 22px', marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
              <div>
                <h4>Thumbtack</h4>
                <div className="big">{'Find a ' + m.pro}</div>
                <div className="meta">Hire trusted, local pros with confidence.</div>
                <div className="meta">&#128100; Serves Hampton</div>
                <div className="stars">&#9733;&#9733;&#9733;&#9733;&#9733; 4.9 average rating | Trusted by over 4.5 million people</div>
              </div>
              <button className="btn primary sm" style={{ alignSelf: 'flex-start', flex: 'none' }} onClick={() => toast('Thumbtack partner search opens in the real product.')}>Find a Pro</button>
            </div>
          </div>
          <div className="card" style={{ padding: '18px 22px', marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><h3 className="pop" style={{ fontSize: '15.5px' }}>Send Work Order</h3><div style={{ fontSize: 13, color: 'var(--muted)' }}>Share this maintenance request with your pro.</div></div>
            <button className="btn outline" onClick={A.openWorkOrder}>Send Work Order</button>
          </div>
          <div className="card" style={{ padding: '18px 22px', marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><h3 className="pop" style={{ fontSize: '15.5px' }}>Activity &#9432;</h3><button className="link-btn" onClick={A.addMaintNote}>&#128221; Add Note</button></div>
            {m.activity.map((a, i) => <div key={i} className="activity-item"><div className="t">{a.t}</div><div className="d">{a.d}</div>{a.p ? <p>{a.p}</p> : null}</div>)}
          </div>
        </div>
        <div className="ai-panel">
          <p className="intro">&#129305; I&rsquo;m TurboTenant&rsquo;s Maintenance AI assistant. I&rsquo;m here to help troubleshoot this maintenance request.</p>
          <h4>Here&rsquo;s an initial assessment:</h4>
          <h5>Cause &amp; Scope:</h5>
          <p>The central HVAC system is failing to provide adequate cooling throughout the home, most likely due to low refrigerant, compressor failure, restricted airflow, or a malfunctioning outdoor unit. Because both floors are affected, this appears systemic rather than limited to one room; the warmer upstairs may also reflect ductwork or airflow imbalance.</p>
          <h5>Severity:</h5>
          <p>Urgent priority. Sustained indoor temperatures around 80°F with high humidity can create habitability concerns, mold risk, and potential equipment damage, although no immediate emergency is reported.</p>
          <h5>Recommendation:</h5>
          <p>Schedule an HVAC technician promptly to verify thermostat operation, filter condition, refrigerant pressures, evaporator and condenser coils, blower performance, duct airflow, and condensate drainage. Repair the identified failure and confirm that both levels reach and maintain the set temperature; document any refrigerant leak or component replacement.</p>
          <h5>Summary:</h5>
          <p>Systemic HVAC cooling failure is likely; arrange prompt inspection and repair to restore comfortable, dry indoor conditions.</p>
          <div className="ai-thumbs"><button onClick={() => toast('Thanks for the feedback!')}>&#128077;</button><button onClick={() => toast('Thanks for the feedback!')}>&#128078;</button></div>
          <h4>What else can I help you with?</h4>
          <div className="ai-chips" id="aiChips">
            {AI_CHIPS.map((q) => <button key={q} onClick={() => setAi({ q, n: (ai ? ai.n : 0) + 1 })}><span className="dm">&#9670;</span>{' ' + q}</button>)}
          </div>
          <div id="aiOut" ref={out}>{ai ? <div key={ai.n} style={{ background: '#fff', borderRadius: 9, padding: '12px 15px', marginTop: 14, boxShadow: '0 1px 5px rgba(10,30,50,.1)' }}><b style={{ fontSize: '12.5px' }}>{ai.q}</b><p style={{ marginTop: 6 }}>{AI_ANSWERS[ai.q] || 'Let me look into that for you.'}</p></div> : null}</div>
        </div>
      </div>
    </>
  );
}

/* ---------- LEADS ---------- */
function Leads({ A }) {
  const { G, S, toast } = A;
  const arch = S.leadArch;
  const rows = arch ? G.archivedLeads : G.activeLeads;
  return (
    <>
      <RenterStrip A={A} active="leads" />
      <div className="hd-row"><h2 className="pop" style={{ fontSize: 21 }}>{arch ? 'Archived Leads (331)' : 'Leads (' + G.activeLeads.length + ')'}</h2>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="seg-toggle"><button className={!arch ? 'on' : ''} onClick={A.set(() => { S.leadArch = false; })}>Active</button><button className={arch ? 'on' : ''} onClick={A.set(() => { S.leadArch = true; })}>Archived</button></div>
          <button className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')}>&#9881; Show Filters</button>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="card empty-wrap">
          <div style={{ fontSize: 40, marginBottom: 10 }}>&#127968;</div>
          <div className="big">Not seeing any leads that fit that criteria</div>
          <p>Try searching or filtering by something else, or check the archived list.</p>
          <button className="btn outline" onClick={A.set(() => { S.leadArch = true; })}>View Archived</button>
        </div>) : (
        <div className="card">
          <table className="lead-table"><tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td style={{ width: 34 }}><input type="checkbox" /></td>
                <td><div className="nm">{l.isNew ? <span className="badge new" style={{ marginRight: 7 }}>NEW</span> : null}{l.nm}</div><div className="sub">{l.prop}</div></td>
                <td style={{ width: 110 }}>{l.date}</td>
                <td style={{ width: 110 }}>{l.src}</td>
                <td style={{ width: 60, textAlign: 'center' }}><span className="msg-ic" onClick={() => A.openLead(l.id)}>&#128488;</span></td>
                <td style={{ width: 130, textAlign: 'right' }}>
                  <button className="btn outline sm" onClick={() => (arch ? A.unarchiveLead(l.id) : A.archiveLead(l.id))}>{arch ? 'Unarchive' : 'Archive'}</button>
                </td>
                <td style={{ width: 110, textAlign: 'right' }}><button className="link-btn" onClick={() => A.openLead(l.id)}>View</button></td>
              </tr>))}
          </tbody></table>
        </div>)}
    </>
  );
}

const PRESCREEN = ['&#128197;|DESIRED MOVE-IN', '&#128106;|LIVING WITH', '&#128176;|INCOME', '&#128684;|SMOKING', '&#128062;|PETS', '&#128202;|CREDIT SCORE'];

function LeadDetail({ A }) {
  const { G, toast } = A;
  const l = G.currentLead;
  const isArch = G.archivedLeads.includes(l);
  const t = l._tab || 'summary';
  const inp = useRef(null);
  const [qr, setQr] = useState(false);
  const send = () => A.sendLeadMsg(inp.current.value.trim());
  const templates = [['Send Application', 'I’d like to invite you to complete a full application for ' + l.prop + '. This will help to finalize the review process.'],
    ['Send Pre-Screener', 'Thank you for your interest in ' + l.prop + '! To help us move forward, please complete a short pre-screener with a few questions about your current rental situation.'],
    ['Send Form', 'Hi! Thanks for your interest! We’d love to get to know a bit more about you to make sure everything’s a good fit.']];
  return (
    <>
      <button className="link-btn" style={{ marginBottom: 12 }} onClick={A.set(() => { G.currentLead = null; })}>&#8592; Back</button>
      <div className="lead-head">
        <span className="avatar" style={{ background: l.col, width: 62, height: 62, fontSize: 20 }}>{l.ini}</span>
        <div>
          <div className="ap-on">{'Became a lead on ' + l.became}</div>
          <h1>{l.nm}</h1>
          <div className="contact"><span>{'✉ ' + l.email.toUpperCase()}</span><span>{'\u{1F4DE} ' + l.phone}</span></div>
          <div className="lead-sub-actions">
            <button onClick={() => toast('Lead marked as contacted.')}>&#9993; MARK AS CONTACTED</button>
            <button onClick={() => toast('Lead editor is not part of the practice copy.')}>&#9998; EDIT LEAD</button>
          </div>
        </div>
        <div className="rgt">
          {/* (the plain page cleared the open lead after drawing it again, so the
              record stayed on screen with nothing behind it; now it goes back to the list) */}
          <button className="btn outline" onClick={() => { G.currentLead = null; if (isArch) A.unarchiveLead(l.id); else A.archiveLead(l.id); }}>{isArch ? 'Unarchive Lead' : 'Archive Lead'}</button>
          <button className="btn primary" onClick={() => A.openInvite(l.nm)}>Invite to Apply</button>
        </div>
      </div>
      <div className="tabs" style={{ marginTop: 14 }}>
        <button className={t === 'summary' ? 'on' : ''} onClick={A.set(() => { l._tab = 'summary'; })}>SUMMARY</button>
        <button className={t === 'messages' ? 'on' : ''} onClick={A.set(() => { l._tab = 'messages'; })}>MESSAGES</button>
      </div>
      {t === 'summary' ? (
        <div className="ov-grid" style={{ marginTop: 18 }}>
          <div>
            <div className="card" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
                <div><h3 className="pop" style={{ fontSize: 16 }}>&#128200; Pre-Screener</h3>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Automatically Re-Sent on 08/24/2026</div></div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="link-btn" onClick={() => toast('Manual entry is not part of the practice copy.')}>&#8853; Add Info Manually</button>
                  <button className="btn outline sm" onClick={() => toast('Pre-screener re-sent to the lead.')}>Resend Pre-Screener</button>
                </div>
              </div>
              <p style={{ fontSize: 13, color: 'var(--body)', margin: '10px 0 16px' }}>We sent this lead a pre-screener, a set of questions to see if they meet your basic criteria. We&rsquo;ll email you after they fill it out. <a href="#" onClick={stop(() => toast('Help article — not part of the practice copy.'))}>Learn more about the pre-screener</a>.</p>
              <div className="info-tiles">
                {PRESCREEN.map((x) => { const [ic, lb] = x.split('|'); return <div key={lb} className="info-tile"><span className="ic" {...H(ic)} /><div><div className="lb">{lb}</div><div className="ph"></div></div></div>; })}
              </div>
            </div>
            <div className="card" style={{ padding: '20px 24px', marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><h3 className="pop" style={{ fontSize: 16 }}>&#127968; Showings <span style={{ fontWeight: 400, fontSize: 11, color: 'var(--muted)', letterSpacing: '.5px' }}>NOT SCHEDULED</span></h3>
                  <p style={{ fontSize: 13, color: 'var(--body)' }}>Renters can schedule showings based on <a href="#" onClick={stop(() => toast('Availability settings are not part of the practice copy.'))}>your availability</a>.</p></div>
                <button className="btn outline" onClick={() => toast('Showing invite sent to the lead.')}>Invite to Showing</button>
              </div>
            </div>
            <div className="card" style={{ padding: '20px 24px', marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><h3 className="pop" style={{ fontSize: 16 }}>Initial Contact</h3>
                  <p style={{ fontSize: 13, color: 'var(--body)' }}>{'Message from Lead: Hello, I’d like more information about ' + l.prop + '.'}</p></div>
                <span style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: '#C82021', letterSpacing: 1 }}>REDFIN</span>
              </div>
            </div>
          </div>
          <div className="act-log">
            <h3 className="pop">Activity Log</h3>
            <div className="yh">Your history with this renter</div>
            <button className="btn outline sm" style={{ marginBottom: 8 }} onClick={() => toast('Notes are recorded in the activity log in the real product.')}>Add Note</button>
            {l.log.map((e, i) => <div key={i} className="act-entry"><div className="d">{e.d}</div><div className="t">{e.t}</div>{e.s ? <div className="s">{e.s}</div> : null}</div>)}
          </div>
        </div>) : (
        <div className="msg-wrap" style={{ marginTop: 18, gridTemplateColumns: 'minmax(0,1fr)', position: 'relative' }}>
          <div className="conv">
            <div className="conv-body" id="conv-body" style={{ maxHeight: 340, minHeight: 220 }}>
              <div className="bubble in">{'Hello, I’d like more information about ' + l.prop + '.'}</div><div className="bub-meta l">{l.date}</div>
              {(l._msgs || []).map((m, i) => <Fragment key={i}><div className="bubble out">{m}</div><div className="bub-meta">Just now - Sent</div></Fragment>)}
            </div>
            <div className="composer">
              <button className="plus" onClick={() => setQr(!qr)}>+</button>
              <input id="msgIn" ref={inp} placeholder="Type a message..." onKeyDown={(e) => { if (e.key === 'Enter') send(); }} />
              <button className="send" onClick={send}>SEND</button>
            </div>
            <div className={cx('qr-pop', qr && 'on')} id="qrPop" style={{ bottom: 70, left: 20 }}>
              <h4 className="pop">Quick Reply Templates</h4>
              <div className="note">Your message may reappear to communicate efficiently. You&rsquo;ll be able to edit before sending.</div>
              {templates.map((x) => (
                <div key={x[0]} className="qr-tpl"><div className="bd"><div className="nm">{x[0] + ' '}<span style={{ color: '#9AA9B7' }}>&#9998;</span></div><p>{x[1]}</p></div>
                  <button className="use" onClick={() => { inp.current.value = x[1]; setQr(false); }}>USE THIS REPLY &#8250;</button></div>))}
            </div>
          </div>
        </div>)}
    </>
  );
}

/* ── the pop-up ── */
const CATS = ['Rent', 'Security deposit', 'Utility', 'Late fee', 'NSF fee', 'Other'];
const PAY_METHODS = ['Check|&#128221;', 'Cash|&#128181;', 'Venmo|<b style="color:#3D95CE">V</b>', 'Zelle|<b style="color:#6D1ED4">Z</b>', 'Cash App|<b style="color:#00C244">$</b>', 'PayPal|<b style="color:#003087">P</b>', 'Section 8|&#128196;', 'Other|$'];

function Chips({ id, pick, setPick }) {
  return <div className="chips" id={id}>{CATS.map((c, i) => <button key={c} className={cx('chip', pick === i && 'on')} onClick={() => setPick(i)}>{c}</button>)}</div>;
}
const X = ({ A }) => <button className="x" onClick={A.closeModal}>&times;</button>;
const val = (id) => document.getElementById(id).value;

function Modal({ A, kind, arg }) {
  const { G, toast } = A;
  const [pick, setPick] = useState(kind === 'recordPayment' ? null : 0);
  const [bad, setBad] = useState({});
  const [count, setCount] = useState(0);
  const red = (k) => (bad[k] ? { borderColor: '#B02A37' } : undefined);

  if (kind === 'createCharge') return (
    <>
      <X A={A} />
      <h3 className="pop">Create charge</h3>
      <div className="fld"><label>Lease profile*</label>
        <select id="ccLease"><option value="">Select an option</option>{arg.leases.map((l, i) => <option key={i}>{l}</option>)}</select>
        <div className="hint">Haven&rsquo;t created the lease profile yet? <a href="#" onClick={stop(() => toast('Lease profile wizard is not part of the practice copy.'))}>Add another lease profile</a></div>
      </div>
      <div className="fld"><label>Category*</label><Chips id="ccCat" pick={pick} setPick={setPick} /></div>
      <div className="fld"><label>Amount*</label><input type="text" id="ccAmt" placeholder="$" /></div>
      <div className="fld"><label>Due date*</label><input type="date" id="ccDue" defaultValue="2026-09-15" /></div>
      <div className="fld"><button className="link-btn" onClick={() => toast('Description field expands here in the real product.')}>&#8853; Add Description</button></div>
      <div className="modal-foot">
        <button className="btn outline" onClick={A.closeModal}>Cancel</button>
        <button className="btn primary" onClick={() => A.createCharge(val('ccLease'), val('ccAmt'), CATS[pick], val('ccDue'))}>Create</button>
      </div>
    </>
  );
  if (kind === 'deleteCharge') return (
    <>
      <X A={A} />
      <h3 className="pop">Delete this charge?</h3>
      <p style={{ fontSize: '13.5px', marginBottom: 6 }}>{arg.lease + ' — '}<b>{money(arg.amt)}</b>{' due ' + arg.due + '.'}</p>
      <p style={{ fontSize: 13, color: 'var(--muted)' }}>The charge will be removed from your tenant&rsquo;s portal immediately.</p>
      <div className="modal-foot">
        <button className="btn outline" onClick={A.closeModal}>Cancel</button>
        <button className="btn primary" style={{ background: '#B02A37' }} onClick={() => { G.charges = G.charges.filter((x) => x.id !== arg.id); A.S.expanded = null; A.closeModal(); A.render(); toast('Charge deleted.'); }}>Delete Charge</button>
      </div>
    </>
  );
  if (kind === 'editCharge') return (
    <>
      <X A={A} />
      <h3 className="pop">Edit charge</h3>
      <p style={{ fontSize: 12, color: 'var(--muted)', margin: '-10px 0 14px' }}>This ONLY affects this charge and no future charges.</p>
      <div className="fld"><label>Category*</label><Chips pick={pick} setPick={setPick} /></div>
      <div className="fld"><label>Amount*</label><input type="text" id="ecAmt" defaultValue={arg.amt} /></div>
      <div className="fld"><label>Due date*</label><input type="text" defaultValue={arg.due} /></div>
      <div className="fld"><label>Bank Account*</label>
        <select><option>TOWNEBANK - Integrity Rental Properties llC - 4137</option></select>
        <div className="hint">To add a new bank account, go to <a href="#" onClick={stop(() => toast('Rent Payment settings are not part of the practice copy.'))}>Rent Payment settings</a>.</div>
      </div>
      <div className="fld"><button className="link-btn" onClick={() => toast('Attachments are disabled in the practice copy.')}>&#128206; Add Attachment</button></div>
      <div className="modal-foot">
        <button className="btn outline" onClick={A.closeModal}>Cancel</button>
        <button className="btn primary" onClick={() => { const a = parseFloat(val('ecAmt').replace(/[$,]/g, '')) || arg.amt; Object.assign(G.charges.find((x) => x.id === arg.id), { amt: a, dueAmt: a }); A.closeModal(); A.render(); toast('Charge updated.'); }}>Save</button>
      </div>
      <div style={{ textAlign: 'center', marginTop: 14 }}><button className="link-btn" style={{ color: '#B02A37' }} onClick={() => { A.closeModal(); A.deleteCharge(arg.id); }}>Delete Charge</button></div>
    </>
  );
  if (kind === 'recordPayment') {
    const amt = '$' + arg.dueAmt.toLocaleString() + '.00';
    const record = () => {
      if (pick == null) { toast('Select how they paid first.'); return; }
      if (!val('rpDate')) { setBad({ ...bad, date: true }); toast('Date Paid — this value is required.'); return; }
      A.recordPayment(PAY_METHODS[pick].split('|')[0], val('rpDate'));
    };
    return (
      <>
        <X A={A} />
        <h3 className="pop">Record an offline payment</h3>
        <p style={{ fontSize: '12.5px', color: 'var(--muted)', margin: '-8px 0 14px' }}>Select the charge(s) to record as paid.</p>
        <div className="rp-charge-tbl">
          <table><thead><tr><th>Charge</th><th style={{ textAlign: 'right' }}>Balance</th><th style={{ textAlign: 'right' }}>Your payment</th></tr></thead>
            <tbody><tr>
              <td><input type="checkbox" defaultChecked /> <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{'DUE ON ' + arg.due}</span><br /><b>Rent</b></td>
              <td style={{ textAlign: 'right' }}>{amt}</td>
              <td style={{ textAlign: 'right' }}><input type="text" id="rpAmt" defaultValue={arg.dueAmt + '.00'} /></td>
            </tr></tbody></table>
          <button className="addchg" onClick={() => toast('Multiple charges can be combined into one payment in the real product.')}>&#8853; ADD NEW CHARGE</button>
        </div>
        <div className="fld"><label>How did they pay?</label>
          <div className="paymethod-grid">
            {PAY_METHODS.map((m, i) => { const [lb, ic] = m.split('|'); return <div key={lb} className={cx('pm', pick === i && 'on')} data-i={i} onClick={() => setPick(i)}><span className="rad"></span><div className="ic" {...H(ic)} /><div className="lb">{lb}</div></div>; })}
          </div>
        </div>
        <div className="fld"><label>Date Paid</label><input type="date" id="rpDate" style={red('date')} /></div>
        <div className="fld"><label>Payment Note <span className="opt">(Optional)</span></label><textarea id="rpNote" style={{ minHeight: 60 }}></textarea>
          <div className="hint">This note will be shared with the tenant(s) on this lease.</div></div>
        <div className="fld"><label>Send tenant a receipt? <a href="#" onClick={stop(() => toast('Help article — not part of the practice copy.'))}>Learn More</a></label>
          <label style={{ fontWeight: 400, display: 'inline', marginRight: 16 }}><input type="radio" name="rpRcpt" value="y" /> Yes</label>{' '}
          <label style={{ fontWeight: 400, display: 'inline' }}><input type="radio" name="rpRcpt" value="n" defaultChecked /> No</label>
        </div>
        <div className="summary-line"><div><b>Summary</b><div style={{ fontSize: 12, color: 'var(--muted)', maxWidth: 250 }}>The charge(s) will display as PAID immediately in your tenant&rsquo;s TurboTenant account.</div></div>
          <div style={{ textAlign: 'right' }}><span style={{ fontSize: 12, color: 'var(--muted)' }}>Total</span><div style={{ fontWeight: 700, fontSize: 16 }}>{amt}</div></div></div>
        <div className="modal-foot"><button className="btn primary" onClick={record}>Record Payment</button></div>
      </>
    );
  }
  if (kind === 'maintNote') return (
    <>
      <X A={A} />
      <h3 className="pop">Add Note</h3>
      <div className="fld"><label>Note</label><textarea id="mnNote" placeholder="e.g. I contacted Ricky and scheduled the appointment..."></textarea></div>
      <div className="modal-foot">
        <button className="btn outline" onClick={A.closeModal}>Cancel</button>
        <button className="btn primary" onClick={() => { const v = val('mnNote').trim(); if (!v) { toast('Write the note first.'); return; } G.currentMaint.activity.unshift({ t: 'Note Added by You', d: 'Aug 27, 2026 | 09:00 AM', p: v }); A.closeModal(); A.render(); toast('Note added to the activity log.'); }}>Save Note</button>
      </div>
    </>
  );
  if (kind === 'workOrder') {
    const send = () => {
      const pro = val('woPro');
      if (!pro || pro.startsWith('+')) { toast('Select a Pro from the list first.'); return; }
      G.currentMaint.activity.unshift({ t: 'Work Order Sent', d: 'Aug 27, 2026 | 09:00 AM', p: 'Sent to ' + pro + ' with the request details and tenant contact information.' });
      A.closeModal(); A.render(); toast('Work order emailed to ' + pro + '.');
    };
    return (
      <>
        <X A={A} />
        <h3 className="pop">Send Work Order</h3>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '-8px 0 14px' }}>Send your maintenance person an email with the information from the maintenance request as well as the tenant&rsquo;s contact information.</p>
        <div className="wo-box"><div className="d">08/27/2026</div><div className="t">{arg.title}</div></div>
        <div className="fld" style={{ position: 'relative' }}><label>Select a Pro</label>
          <select id="woPro"><option value="">Select...</option><option>+ Add new Maintenance Pro</option>{G.maintPros.map((p) => <option key={p}>{p}</option>)}</select>
        </div>
        <div className="fld"><label>Additional Message <span className="opt">(Optional)</span></label><textarea id="woMsg"></textarea><div className="hint">0 / 1000 characters used</div></div>
        <div className="modal-foot" style={{ justifyContent: 'center', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <button className="btn primary" onClick={send}>Send Work Order</button>
          <button className="link-btn" onClick={() => toast('Email preview is not part of the practice copy.')}>Preview Email We Send</button>
        </div>
      </>
    );
  }
  if (kind === 'createRequest') {
    const submit = () => {
      const cat = val('crCat'), title = val('crTitle').trim(), desc = val('crDesc').trim();
      if (!cat) { toast('Category — this value is required.'); return; }
      if (!title) { setBad({ ...bad, title: true }); toast('Title — this value is required.'); return; }
      if (!desc) { setBad({ ...bad, desc: true }); toast('Description — this value is required.'); return; }
      A.submitRequest(val('crProp'), cat, title, desc);
    };
    return (
      <>
        <X A={A} />
        <h3 className="pop">Create maintenance request</h3>
        <div className="fld"><label>Property*</label>
          <select id="crProp" defaultValue={G.props.some((p) => p.id === arg.propId) ? arg.propId : undefined}>{G.props.map((p) => <option key={p.id} value={p.id}>{p.short}</option>)}</select></div>
        <div className="fld"><label>Lease <span className="opt">(Optional)</span></label>
          <select><option>8 Lyford Key, A - LaShanda</option><option>None</option></select></div>
        <h3 className="pop" style={{ fontSize: 15, margin: '4px 0 10px' }}>Details</h3>
        <div className="fld"><label>Category*</label>
          <select id="crCat"><option value="">Select...</option>{G.maintCats.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="fld"><label>Title*</label><input type="text" id="crTitle" maxLength="50" style={red('title')} onInput={(e) => setCount(e.target.value.length)} /><div className="hint" id="crCount">{count + ' / 50 characters used'}</div></div>
        <div className="fld"><label>Description*</label>
          <div className="ai-note" style={{ marginBottom: 8 }}>&#128161; <span>The more details you share, the more AI Maintenance Assistant can help you with troubleshooting, price estimation, and other considerations.</span></div>
          <textarea id="crDesc" style={red('desc')}></textarea>
          <div className="hint">Hint: Mention specific sounds, brand names, when the issue started, what troubleshooting you&rsquo;ve already tried.</div></div>
        <div className="fld"><label>Photos <span className="opt">(Optional)</span></label>
          <div className="upload-zone" style={{ padding: 22, margin: '6px 0' }} onClick={() => toast('Uploads are disabled in the practice copy.')}><div className="t1" style={{ fontSize: '13.5px' }}>Click or drag to upload</div><div className="t2">Upload clear photos of the issue.</div></div></div>
        <div className="fld"><label>&#128197; Scheduling</label>
          <div style={{ fontSize: 13, marginBottom: 5 }}>Preferred time to enter?</div>
          <label style={{ fontWeight: 400, display: 'inline', marginRight: 16 }}><input type="radio" name="crWhen" defaultChecked /> Anytime</label>{' '}
          <label style={{ fontWeight: 400, display: 'inline' }}><input type="radio" name="crWhen" /> Coordinate a time first</label></div>
        <div className="modal-foot"><button className="btn primary" onClick={submit}>Submit Request</button></div>
      </>
    );
  }
  if (kind === 'invite') {
    const parts = (arg.nm || '').split(' ');
    const send = () => {
      const fn = val('ivFn').trim(), em = val('ivEm').trim(), pr = val('ivProp');
      if (!fn) { toast('Enter the renter&rsquo;s first name.'); return; }
      if (!em) { toast('Enter the renter&rsquo;s email.'); return; }
      if (!pr) { toast('Select a rental property.'); return; }
      A.closeModal(); toast('Application invite sent to ' + fn + ' for ' + pr + '.');
    };
    return (
      <>
        <X A={A} />
        <h3 className="pop">Invite to Apply</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="fld"><label>First Name</label><input type="text" id="ivFn" defaultValue={parts[0] || ''} /></div>
          <div className="fld"><label>Last Name</label><input type="text" id="ivLn" defaultValue={parts.slice(1).join(' ') || ''} /></div>
        </div>
        <div className="fld"><label>Send Invite By:</label>
          <label style={{ fontWeight: 400, display: 'inline', marginRight: 14 }}><input type="radio" name="ivBy" defaultChecked /> Email</label>{' '}
          <label style={{ fontWeight: 400, display: 'inline', marginRight: 14 }}><input type="radio" name="ivBy" /> Text</label>{' '}
          <label style={{ fontWeight: 400, display: 'inline' }}><input type="radio" name="ivBy" /> Email &amp; Text</label>
        </div>
        <div className="fld"><label>Renter&rsquo;s Email</label><input type="email" id="ivEm" placeholder="renter@email.com" /></div>
        <div className="fld"><label>&#127968; Rental Property</label>
          <select id="ivProp"><option value="">Search or select a property</option>{G.props.map((p) => <option key={p.id}>{p.short}</option>)}</select></div>
        <div className="fld"><label>&#128203; Application Type</label>
          <div className="ai-note" style={{ background: '#E7F6EE', color: '#1B7A4B' }}>&#10003; <span><b>PREMIUM UNLOCKED</b> — Background, eviction, credit, income verification + fraud detection powered by Snappt. <b>$45 fee</b> paid by the renter.</span></div>
        </div>
        <div className="modal-foot">
          <button className="btn outline" onClick={A.closeModal}>Cancel</button>
          <button className="btn primary" onClick={send}>Invite</button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginTop: 12 }}>Want to see the application before you invite a renter to apply? <a href="#" onClick={stop(() => toast('The demo application opens in a new tab in the real product.'))}>Demo our test application</a></p>
      </>
    );
  }
  return null;
}
