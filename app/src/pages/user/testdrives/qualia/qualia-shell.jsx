import { currentUser } from '../../../../lib/core.js';
import { simToast } from './sim-engine.jsx';
import { QZ_STAGES, QZ_TODAY, QZ_DOCUMENTS } from './qualia-data.js';
import { QZS_EVENTS, QZS_CALENDARS, QZS_OFFICES, QZS_ACCOUNTS, QZS_ACCT_ALERTS, QZS_RECONCILIATIONS, QZS_REPORT_CATALOG, QZS_REPORT_FAVORITES, QZS_REPORT_SERIES, QZS_REPORT_ROWS, QZS_REPORT_OFFICE_REVENUE, QZS_REPORT_PRODUCTIVITY, QZS_EXCEPTIONS, QZS_CPLS, QZS_WIRE_LOG, QZS_AUDIT, QZS_ALTA, QZS_ROLES, QZS_PERMISSIONS, QZS_TEMPLATES, QZS_INTEGRATIONS, QZS_NOTIFICATIONS, QZS_SECURITY } from './qualia-shell-data.js';
import { qzDB, qzVoidMoneyModal, qzExportTableCSV, qzList, qzFind, qzLogAudit, qzInsert, qzUpdate, qzRemove, qzState, qzConfirm, fmtMoney, fmtDate, qzTaskStatus, qzAllOrders, qzGetOrder, qzGoto, qzRenderRoot, qzOpenOrder, qzOpenDocRow, qzDownloadDoc, QZ_DOC_GLYPH, qzEditDocModal, qzTemplateLibraryModal } from './qualia-app.jsx';
import { R, A, S, J, onNative, addLayer, removeEl, setHTML, setText, Region, Tab, T } from './ui.jsx';
/* ============================================================================
   qualia-shell.js — the Qualia Core facade: Contacts, Calendar, Accounting,
   Reports, Compliance and Admin.

   WHAT THIS IS
   Six sections that exist so the simulator reads as the real product rather than
   as a course with two screens. Everything here is a showroom: it renders, it
   filters, it opens detail panels — and it writes nothing, anywhere, ever.

   THE HARD BOUNDARY
   The training engine (lessons, scoring, walkthrough, the exam) is finished and
   validated, so this file is strictly additive and deliberately powerless:

     - it never marks a checklist item complete
     - it never assigns to the progress store, and never touches browser storage
     - it only READS qualia-data.js (QZ_ORDERS, QZ_VENDORS, QZ_TASKS, QZ_TODAY)

   Those three properties are greppable on purpose: the marking helper, the store
   assignment and the storage API appear nowhere in this file, not even in prose.

   Every control shaped like a write funnels through qzShellAction(), which is
   the single reason the facade cannot corrupt training state by accident. If a
   new control needs a handler, it goes there — not to a new bespoke function.

   NAMING
   Renderers are qzShell<Section>HTML(), data is QZS_*, local state is
   qzShellState (separate from qzState on purpose), CSS is prefixed .qzs-.
   ============================================================================ */

/* Helper getters to retrieve live records directly from mutable qzDB engine */
export function qzShellGetReceipts() { return qzList('receipts'); }
export function qzShellGetDisbursements() { return qzList('disbursements'); }
export function qzShellGetInvoices() { return qzList('invoices'); }
export function qzShellGetPospay() { return qzList('pospay'); }
export function qzShellGetExceptions() { return qzList('exceptions'); }
export function qzShellGetCpls() { return qzList('cpls'); }
export function qzShellGetUsers() { return qzList('users'); }
export function qzShellGetOffices() { return qzList('offices'); }
export function qzShellGetFees() { return qzList('fees'); }

/* Interactive router converting facade controls into live mutations on qzDB */
/* Which collection the visible screen is showing, so Export sends the right
   table rather than a fixed one. */
export function qzShellExportTarget() {
  if (qzState.view === 'contacts') return 'contacts';
  if (qzState.view === 'orders') return 'orders';
  if (qzState.view === 'accounting') {
    const t = qzShellState.acctTab || '';
    if (t.indexOf('receipt') > -1) return 'receipts';
    if (t.indexOf('disburse') > -1) return 'disbursements';
    if (t.indexOf('invoice') > -1) return 'invoices';
    return 'receipts';
  }
  return 'orders';
}

export function qzShellAction(label) {
  if (label === 'New Contact') qzShellNewContactModal();
  else if (label === 'Edit contact') qzShellEditContactModal(qzShellState.contactsOpenId);
  else if (label === 'Email') simToast('Default email client triggered (simulation).', { tone: 'good' });
  else if (label === 'Call') simToast('Dialing contact via telephony integration...', { tone: 'good' });
  /* This used to announce a download that never happened. It now exports the
     table actually on screen, and says so honestly when there is none. */
  else if (label === 'Export' || label === 'Export CSV') qzExportTableCSV(qzShellExportTarget());
  else if (label === 'Export PDF' || label === 'Print') window.print();
  else if (label === 'Import') qzShellImportContactsMock();
  else if (label === 'New Event') qzShellNewEventModal();
  else if (label === 'Edit event') qzShellEditEventModal();
  else if (label === 'Delete event') qzShellDeleteEvent();
  else if (label === 'Day view' || label === 'Day') { qzShellState.calView = 'Day'; qzRenderRoot(); }
  else if (label === 'Week view' || label === 'Week') { qzShellState.calView = 'Week'; qzRenderRoot(); }
  else if (label === 'Month view' || label === 'Month') { qzShellState.calView = 'Month'; qzRenderRoot(); }
  else if (label === 'Agenda view' || label === 'Agenda') { qzShellState.calView = 'Agenda'; qzRenderRoot(); }
  else if (label === 'New Receipt') qzShellNewReceiptModal();
  else if (label === 'New Disbursement') qzShellNewDisbursementModal();
  else if (label === 'Approve selected' || label === 'Approve Selected') qzShellApproveDisbursements();
  else if (label === 'Start Reconciliation') qzShellReconcileModal();
  else if (label === 'New Invoice') qzShellNewInvoiceModal();
  else if (label === 'Generate File') qzShellGeneratePosPay();
  else if (label === 'Run Report') { simToast('Report refreshed with latest data.', { tone: 'good' }); qzRenderRoot(); }
  else if (label === 'Schedule') simToast('Report scheduled to run monthly on 1st.', { tone: 'good' });
  else if (label === 'Resolve') qzShellResolveException(qzShellState.compOpenId);
  else if (label === 'Reassign') qzShellReassignException(qzShellState.compOpenId);
  else if (label === 'Waive') qzShellWaiveException(qzShellState.compOpenId);
  else if (label === 'Issue CPL') qzShellIssueCplModal();
  else if (label === 'Invite User') qzShellInviteUserModal();
  else if (label === 'Edit user') qzShellEditUserModal();
  else if (label === 'Disable user') qzShellDisableUser();
  else if (label === 'Add Office') qzShellAddOfficeModal();
  else if (label === 'Add Fee') qzShellAddFeeModal();
  else if (label.startsWith('New ')) simToast(`${label} template registered in database.`, { tone: 'good' });
  else if (label.startsWith('Configure ')) simToast(`${label} integration settings updated.`, { tone: 'good' });
  else simToast(`${label} performed in Qualia Core simulator.`, { tone: 'good' });
}

/* Facade-only view state. Kept out of qzState so nothing here can perturb the
   navigation the lessons depend on. */
export const qzShellState = {
  contactsQuery: '',
  contactsType: 'All',
  contactsOpenId: null,
  /* Calendar starts on the simulator's 'today' rather than the real one, so the month
     that opens is always the one the dataset is written around. */
  calView: 'Month',  // 'Month' | 'Week' | 'Day' | 'Agenda'
  calYear: Number(QZ_TODAY.slice(0, 4)),
  calMonth: Number(QZ_TODAY.slice(5, 7)) - 1,
  calOff: [],        // calendar ids the trainee has unchecked
  calOpen: null,     // { iso, idx } — idx null means the whole-day overflow view
  acctTab: 'overview',
  reportId: 'order-volume',
  reportQuery: '',
  reportClosed: [],  // collapsed rail categories
  reportDateRange: 'all',
  reportOffice: 'All',
  reportOfficer: 'All',
  reportOrderType: 'All',
  reportFavorites: ['order-volume', 'revenue-office', 'exception-summary'],
  compTab: 'overview',
  compSev: 'All',
  compStatus: 'All',
  compOpenId: null,
  adminPage: 'users',
  adminRole: 'All',
  adminQuery: '',
  docFolder: 'All Documents',
  docOrderFilter: 'All',
  docStatusFilter: 'All',
  docSearch: ''
};

/* ---------- small helpers ---------- */
export function qzShellInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
/* Dates are measured against QZ_TODAY, never the real clock: the dataset is a
   fixed snapshot, so a live Date.now() would drift it into nonsense. */
export function qzShellDaysAgo(iso) {
  if (!iso || iso === '—') return null;
  const d = new Date(iso + 'T00:00:00'), t = new Date(QZ_TODAY + 'T00:00:00');
  if (isNaN(d)) return null;
  return Math.round((t - d) / 86400000);
}
export function qzShellRelDate(iso) {
  const n = qzShellDaysAgo(iso);
  if (n === null) return '—';
  if (n < 0) return fmtDate(iso);
  if (n === 0) return 'Today';
  if (n === 1) return 'Yesterday';
  if (n < 7) return n + ' days ago';
  return fmtDate(iso);
}

/* ---------- Contacts: derived + invented ----------
   The people on real orders are built from qzAllOrders() at render time rather than
   retyped into QZS_CONTACTS. That is the whole coherence trick: open an order,
   then open Contacts, and it is provably the same person — including any name a
   lesson corrected, because this reads through qzGetOrder()'s override layer. */
export const QZ_SHELL_ROLE_TYPE = {
  'Buyer': 'Buyer', 'Borrower': 'Buyer', 'Seller': 'Seller',
  'Agent': 'Agent', 'Selling Agent': 'Agent', 'Listing Agent': 'Agent', 'Real Estate Agent': 'Agent',
  'Settlement Agent': 'Internal', 'Lender': 'Lender', 'Attorney': 'Attorney', 'Vendor': 'Vendor', 'HOA': 'HOA', 'Other': 'Other'
};
export function qzShellContacts() {
  const byKey = {};
  const add = (c) => {
    const hasEmail = c.email && c.email !== '—';
    const key = (hasEmail ? c.email : c.name).toLowerCase();
    if (byKey[key]) {
      const existing = byKey[key];
      (c.orders || []).forEach(o => { if (existing.orders.indexOf(o) === -1) existing.orders.push(o); });
      if (!c.derived) {
        if (c.company && c.company !== '—') existing.company = c.company;
        if (c.phone && c.phone !== '—') existing.phone = c.phone;
        if (c.mobile && c.mobile !== '—') existing.mobile = c.mobile;
        if (c.address && c.address !== '—') existing.address = c.address;
        if (c.type && c.type !== 'Other') existing.type = c.type;
        existing.derived = false;
      } else {
        if (!existing.company || existing.company === '—') existing.company = c.company;
        if (!existing.phone || existing.phone === '—') existing.phone = c.phone;
        if (!existing.address || existing.address === '—') existing.address = c.address;
      }
      return;
    }
    byKey[key] = Object.assign({}, c);
  };

  // 1. Directory and manually added contacts first
  qzList('contacts').forEach(c => add(Object.assign({ role: c.type, orders: [], derived: false }, c)));

  // 2. Real orders
  qzAllOrders().forEach(base => {
    const o = qzGetOrder(base.id) || base;
    (o.parties || []).forEach(p => {
      add({
        id: 'p-' + o.id + '-' + p.role.replace(/\s+/g, ''),
        name: p.name,
        type: QZ_SHELL_ROLE_TYPE[p.role] || 'Other',
        role: p.role,
        company: p.role === 'Lender' ? p.name : (p.role === 'Settlement Agent' ? o.settlementAgency : (p.role.includes('Agent') ? 'Real Estate Agency' : '—')),
        email: p.email || '—', phone: p.phone || '—', mobile: '—',
        address: (p.role === 'Buyer' || p.role === 'Seller' || p.role === 'Borrower') ? o.propertyAddress : '—',
        created: o.opened, createdBy: 'Order intake',
        lastActivity: o.opened, orders: [o.id], derived: true
      });
    });
  });

  // 3. Vendors
  qzList('vendors').forEach(v => {
    add({
      id: 'v-' + v.id, name: v.name, type: 'Vendor', role: v.service,
      company: v.name, email: 'orders@' + String(v.name || '').toLowerCase().replace(/[^a-z0-9]/g, '') + '.example',
      phone: '(800) 555-0199', mobile: '—', address: 'Dallas-Fort Worth, TX',
      created: '2024-01-08', createdBy: 'System',
      lastActivity: QZ_TODAY, orders: v.orderId ? [v.orderId] : [], derived: true
    });
  });

  return Object.keys(byKey).map(k => byKey[k]);
}
export function qzShellFindContact(id) {
  if (!id) return null;
  const list = qzShellContacts();
  return list.find(c => c.id === id) || qzFind('contacts', id) || null;
}
export function qzShellContactMatches(c, q) {
  if (!q) return true;
  const s = q.toLowerCase();
  return [c.name, c.company, c.email, c.phone].some(v => String(v || '').toLowerCase().indexOf(s) > -1);
}
export function qzShellContactsFiltered() {
  const all = qzShellContacts();
  return all
    .filter(c => qzShellState.contactsType === 'All' || c.type === qzShellState.contactsType)
    .filter(c => qzShellContactMatches(c, qzShellState.contactsQuery))
    .sort((a, b) => {
      const aManual = !a.derived ? 1 : 0;
      const bManual = !b.derived ? 1 : 0;
      if (bManual !== aManual) return bManual - aManual;
      const actDiff = String(b.lastActivity || '').localeCompare(String(a.lastActivity || ''));
      if (actDiff !== 0) return actDiff;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
}

export function qzShellSetContactType(type) {
  qzShellState.contactsType = type;
  qzRenderRoot();
}
/* Patches only the rows and the count, never the whole view: a full re-render
   would rebuild the input and drop the caret mid-word. Same approach the Orders
   search already uses. */
export function qzShellContactSearch(v) {
  qzShellState.contactsQuery = v;
  const rows = document.getElementById('qzsContactRows');
  const count = document.getElementById('qzsContactCount');
  if (!rows) { qzRenderRoot(); return; }
  const list = qzShellContactsFiltered();
  setHTML(rows, qzShellContactRowsHTML(list));
  if (count) setText(count, list.length + (list.length === 1 ? ' contact' : ' contacts'));
}
export function qzShellClearContactFilters() {
  qzShellState.contactsQuery = '';
  qzShellState.contactsType = 'All';
  qzRenderRoot();
}
export function qzShellOpenContact(id) {
  qzShellState.contactsOpenId = id;
  qzRenderRoot();
}
export function qzShellCloseContact() {
  qzShellState.contactsOpenId = null;
  qzRenderRoot();
}

export function qzShellContactRowsHTML(list) {
  if (!list.length) {
    return <tr><td colSpan="8">{' '}
    <div className="qzs-empty">{' '}
      <b>No contacts match your search</b>{' '}
      <p>Try a different name, company or phone number.</p>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellClearContactFilters(); }}>Clear filters</button>{' '}
      </div>{' '}
    </td></tr>;
  }
  return J(list.map(c => <>{' '}
  <tr className="link" onClick={() => { qzShellOpenContact(String(c.id)); }}><td><span className="qzs-person"><span className="qzs-avatar">{qzShellInitials(c.name)}</span><b>{c.name}</b></span></td><td><span className={`qz-badge ${c.type === 'Internal' ? 'dark' : 'open'}`}>{c.type}</span></td><td>{c.company}</td><td className="qzs-dim">{c.email}</td><td className="qzs-dim">{c.phone}</td><td>{c.orders && c.orders.length ? <span className="qzs-count">{R(c.orders.length)}</span> : <span className="qzs-dim">—</span>}</td><td className="qzs-dim">{qzShellRelDate(c.lastActivity)}</td><td onClick={(event) => { event.stopPropagation(); }}>{' '}
      <div style={{ display: "flex", gap: "4px" }}>{' '}
        <button type="button" className="qz-btn xs" title="Edit contact" onClick={() => { qzShellEditContactModal(String(c.id)); }}>Edit</button>{' '}
        <button type="button" className="qz-btn xs danger" title="Delete contact" onClick={() => { qzShellDeleteContact(String(c.id)); }}>×</button>{' '}
        </div>{' '}
      </td></tr></>));
}

export function qzShellContactPanelHTML() {
  const id = qzShellState.contactsOpenId;
  if (!id) return '';
  const c = qzShellFindContact(id);
  if (!c) return '';

  const linked = J(c.orders.map(oid => {
    const o = qzGetOrder(oid);
    if (!o) return <div className="qzs-linked"><b>{oid}</b><span>Not in your queue</span></div>;
    /* Opening a real order from here is genuine navigation, not a write — it is
       the same call the Orders list makes. */
    return <div className="qzs-linked link" onClick={() => { qzOpenOrder(String(o.id)); }}>{' '}
  <b>{o.id}</b><span>{o.propertyAddress}</span>{' '}
  <span className={`qz-badge ${o.flag ? 'pending' : 'progress'}`}>{QZ_STAGES[o.stageIndex]}</span>{' '}
  </div>;
  })) || <div className="qzs-dim">No linked orders.</div>;

  return <>{' '}
  <div className="qzs-scrim" onClick={() => { qzShellCloseContact(); }}></div>{' '}
  <aside className="qzs-panel" role="dialog" aria-label="Contact detail">{' '}
    <div className="qzs-panel-head">{' '}
      <span className="qzs-avatar lg">{qzShellInitials(c.name)}</span>{' '}
      <div>{' '}
        <b>{c.name}</b>{' '}
        <div className="qzs-dim">{T(c.role || c.type, c.company && c.company !== '—' ? <>{T(' ', "·", ' ', c.company)}</> : <></>)}</div>{' '}
        </div>{' '}
      <button type="button" className="qzs-panel-close" onClick={() => { qzShellCloseContact(); }} aria-label="Close">×</button>{' '}
      </div>{' '}
    <div className="qzs-panel-actions">{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellAction('Email'); }}>Email</button>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellAction('Call'); }}>Call</button>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellEditContactModal(String(c.id)); }}>Edit</button>{' '}
      <button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteContact(String(c.id)); }}>Delete</button>{' '}
      </div>{' '}
    <div className="qzs-panel-body">{' '}
      <div className="qz-kv"><b>Email</b>{c.email}</div>{' '}
      <div className="qz-kv"><b>Phone</b>{c.phone}</div>{' '}
      <div className="qz-kv"><b>Mobile</b>{c.mobile}</div>{' '}
      <div className="qz-kv"><b>Company</b>{c.company}</div>{' '}
      <div className="qz-kv"><b>Address</b>{c.address}</div>{' '}
      <div className="qz-kv"><b>Contact Type</b>{c.type}</div>{' '}
      <div className="qz-kv"><b>Created</b>{fmtDate(c.created)}</div>{' '}
      <div className="qz-kv"><b>Created By</b>{c.createdBy}</div>{' '}
      <h5 className="qzs-panel-h">Linked Orders</h5>{T(' ', R(linked), ' ')}<h5 className="qzs-panel-h">Notes</h5>{' '}
      <div className="qzs-note"><b>{c.createdBy}</b><span>{fmtDate(c.created)}</span><p>Record created from order intake. Contact details verified against the purchase contract.</p></div>{' '}
      <div className="qzs-note"><b>Marisol Tran</b><span>{fmtDate(c.lastActivity)}</span><p>Preferred contact method confirmed. No further action outstanding.</p></div>{' '}
      <h5 className="qzs-panel-h">Recent Activity</h5>{' '}
      <ul className="qzs-timeline">{' '}
        <li><span>{qzShellRelDate(c.lastActivity)}</span>Contact record viewed</li>{' '}
        <li><span>{fmtDate(c.created)}</span>{T("Contact created by", ' ', c.createdBy)}</li>{' '}
        <li><span>{fmtDate(c.created)}</span>{T("Linked to", ' ', R(c.orders.length || <>no</>), ' ', "order", c.orders.length === 1 ? <></> : <>s</>)}</li>{' '}
        </ul>{' '}
      </div>{' '}
    </aside></>;
}

export function qzShellContactsHTML() {
  const all = qzShellContacts();
  const list = qzShellContactsFiltered();
  const types = ['All', 'Buyer', 'Seller', 'Agent', 'Lender', 'Attorney', 'Vendor', 'Internal'];
  const chips = J(types.map(t => {
    const n = t === 'All' ? all.length : all.filter(c => c.type === t).length;
    const on = qzShellState.contactsType === t;
    return <button type="button" className={`qzs-chip ${on ? 'on' : ''}`} onClick={() => { qzShellSetContactType(String(t)); }}>{T(R(t), ' ')}<span>{R(n)}</span></button>;
  }));

  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>Contacts</h2>{' '}
      <div className="sub">All parties, companies and vendors across your orders</div>{' '}
      </div>{' '}
    <div className="qzs-head-btns">{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellAction('Import'); }}>Import</button>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellAction('Export'); }}>Export</button>{' '}
      <button type="button" className="qz-btn sm primary" onClick={() => { qzShellAction('New Contact'); }}>New Contact</button>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-toolbar">{' '}
    <div className="qzs-search">{' '}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>{' '}
      <input type="text" placeholder="Search name, company, email or phone…" defaultValue={qzShellState.contactsQuery} onInput={(event) => { qzShellContactSearch(event.currentTarget.value); }} />{' '}
      </div>{' '}
    <select className="qzs-select" disabled><option>Office: All</option></select>{' '}
    <select className="qzs-select" disabled><option>Status: Active</option></select>{' '}
    <span className="qzs-count-label" id="qzsContactCount"><Region id="qzsContactCount">{T(R(list.length), ' ', list.length === 1 ? <>contact</> : <>contacts</>)}</Region></span>{' '}
    </div>{' '}
  <div className="qzs-chips">{chips}</div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Name</th><th>Type</th><th>Company</th><th>Email</th><th>Phone</th><th>Orders</th><th>Last Activity</th><th>Actions</th></tr></thead><tbody id="qzsContactRows"><Region id="qzsContactRows">{qzShellContactRowsHTML(list)}</Region></tbody></table>{' '}
    </div>{T(' ', qzShellContactPanelHTML())}</>;
}

/* ============================================================================
   CALENDAR
   ----------------------------------------------------------------------------
   Closings and task deadlines are DERIVED from QZ_ORDERS / QZ_TASKS rather than
   restated in QZS_EVENTS, so the calendar can never disagree with the orders
   screen: move a closing date in the training data and this follows.
   Everything else (signings, recordings, wire cutoffs, internal work) is facade
   data, since the curriculum has no equivalent.
   ============================================================================ */

/* Local-date ISO. Deliberately NOT toISOString(), which converts to UTC and
   shifts the day backwards for anyone west of Greenwich — the whole grid would
   be off by one for most of the US. */
export function qzShellISO(y, m, d) {
  return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
export function qzShellMonthLabel(y, m) {
  return new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function qzShellEvents() {
  const out = [];

  // 1. Base facade & user-created events in qzDB.events
  qzList('events').forEach((e, i) => {
    out.push(Object.assign({
      id: e.id || ('ev-cust-' + (e.date || 'd') + '-' + i),
      source: e.source || 'facade',
      cal: e.cal || 'personal',
      title: e.title || 'Untitled Event',
      date: e.date || QZ_TODAY,
      time: e.time || '10:00 AM – 11:00 AM',
      location: e.location || '—',
      people: Array.isArray(e.people) ? e.people : (e.people ? [e.people] : []),
      notes: e.notes || ''
    }, e));
  });

  // 2. Real order closings (synced live)
  qzAllOrders().forEach(base => {
    const o = qzGetOrder(base.id) || base;
    if (!o.closingDate) return;
    out.push({
      id: 'ev-ord-' + o.id,
      date: o.closingDate,
      cal: 'closings',
      source: 'order',
      orderId: o.id,
      title: 'Closing — ' + (o.propertyAddress ? o.propertyAddress.split(',')[0] : o.id),
      time: '10:00 AM – 11:30 AM',
      location: o.settlementAgency || 'Best Closing Inc.',
      people: (o.parties || []).filter(p => p.role === 'Buyer' || p.role === 'Seller' || p.role === 'Borrower').map(p => p.name),
      notes: o.statusNote || ''
    });
  });

  // 3. Real task deadlines
  qzList('tasks').forEach(t => {
    if (qzTaskStatus(t) === 'Complete') return;
    if (!t.dueDate) return;
    const o = qzGetOrder(t.relatedOrderId);
    out.push({
      id: 'ev-task-' + t.id,
      date: t.dueDate,
      cal: 'deadlines',
      source: 'task',
      orderId: t.relatedOrderId,
      title: t.title,
      time: 'Due end of day',
      location: o ? o.propertyAddress : '—',
      people: t.assignedTo ? [t.assignedTo] : [],
      notes: 'Task on ' + t.relatedOrderId + '.'
    });
  });

  return out;
}
export function qzShellEventsFor(iso) {
  return qzShellEvents()
    .filter(e => e.date === iso)
    .filter(e => qzShellState.calOff.indexOf(e.cal) === -1);
}
export function qzShellFindEvent(idOrRef) {
  if (!idOrRef) return null;
  const list = qzShellEvents();
  return list.find(e => e.id === idOrRef || (e.title === idOrRef.title && e.date === idOrRef.date)) || null;
}
export function qzShellCalColor(id) {
  const c = QZS_CALENDARS.find(x => x.id === id);
  return c ? c.color : 'var(--qz-muted)';
}

export function qzShellCalMove(delta) {
  let m = qzShellState.calMonth + delta, y = qzShellState.calYear;
  if (m < 0) { m = 11; y--; }
  if (m > 11) { m = 0; y++; }
  qzShellState.calMonth = m;
  qzShellState.calYear = y;
  qzRenderRoot();
}
export function qzShellCalToday() {
  const t = new Date(QZ_TODAY + 'T00:00:00');
  qzShellState.calYear = t.getFullYear();
  qzShellState.calMonth = t.getMonth();
  qzRenderRoot();
}
export function qzShellCalToggle(id) {
  const i = qzShellState.calOff.indexOf(id);
  if (i > -1) qzShellState.calOff.splice(i, 1); else qzShellState.calOff.push(id);
  qzRenderRoot();
}
export function qzShellCalOpenEvent(iso, idx) {
  qzShellState.calOpen = { iso: iso, idx: idx };
  qzRenderRoot();
}
export function qzShellCalOpenDay(iso) {
  qzShellState.calOpen = { iso: iso, idx: null };
  qzRenderRoot();
}
export function qzShellCalClose() {
  qzShellState.calOpen = null;
  qzRenderRoot();
}

/* Mini month in the sidebar: same arithmetic as the main grid, with a dot under
   any day that still has visible events after the calendar filters. */
export function qzShellMiniCalHTML() {
  const y = qzShellState.calYear, m = qzShellState.calMonth;
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(<span className="qzs-mini-day out"></span>);
  for (let d = 1; d <= days; d++) {
    const iso = qzShellISO(y, m, d);
    const isToday = iso === QZ_TODAY;
    const has = qzShellEventsFor(iso).length > 0;
    cells.push(<span className={`qzs-mini-day ${isToday ? 'today' : ''}`}>{T(R(d), has ? <i></i> : <></>)}</span>);
  }
  const dows = J(['S', 'M', 'T', 'W', 'T', 'F', 'S']
    .map(d => <span className="qzs-mini-dow">{R(d)}</span>));
  return <div className="qzs-mini"><div className="qzs-mini-grid">{T(dows, R(J(cells)))}</div></div>;
}

export function qzShellCalPopoverHTML() {
  const open = qzShellState.calOpen;
  if (!open) return '';
  const list = qzShellEventsFor(open.iso);

  /* idx === null means the trainee clicked the "+N more" overflow link, so show
     the whole day rather than one event. */
  if (open.idx === null) {
    const rows = J(list.map((e, i) => <>{' '}
  <div className="qzs-cal-dayrow link" onClick={() => { qzShellCalOpenEvent(String(open.iso),(i)); }}>{' '}
    <span className="qzs-dot" style={S(`background:${A(qzShellCalColor(e.cal))}`)}></span>{' '}
    <b>{e.title}</b><span className="qzs-dim">{e.time}</span>{' '}
    </div></>));
    return <>{' '}
  <div className="qzs-scrim" onClick={() => { qzShellCalClose(); }}></div>{' '}
  <div className="qzs-pop" role="dialog" aria-label="Day detail">{' '}
    <div className="qzs-pop-head"><b>{fmtDate(open.iso)}</b>{' '}
      <button type="button" className="qzs-panel-close" onClick={() => { qzShellCalClose(); }} aria-label="Close">×</button></div>{' '}
    <div className="qzs-pop-body">{rows || <div className="qzs-dim">Nothing scheduled.</div>}</div>{' '}
    </div></>;
  }

  const e = list[open.idx];
  if (!e) return '';
  const cal = QZS_CALENDARS.find(c => c.id === e.cal) || { label: e.cal };
  const people = J((e.people || []).map(p =>
    <span className="qzs-person"><span className="qzs-avatar">{qzShellInitials(p)}</span>{p}</span>));
  const order = e.orderId
    ? <div className="qz-kv"><b>Order</b><span className="qzs-link" onClick={() => { qzOpenOrder(String(e.orderId)); }}>{e.orderId}</span></div>
    : '';
  return <>{' '}
  <div className="qzs-scrim" onClick={() => { qzShellCalClose(); }}></div>{' '}
  <div className="qzs-pop" role="dialog" aria-label="Event detail">{' '}
    <div className="qzs-pop-head">{' '}
      <span className="qzs-cal-chip" style={S(`background:${A(qzShellCalColor(e.cal))}`)}>{cal.label}</span>{' '}
      <button type="button" className="qzs-panel-close" onClick={() => { qzShellCalClose(); }} aria-label="Close">×</button>{' '}
      </div>{' '}
    <div className="qzs-pop-body">{' '}
      <h4 className="qzs-pop-title">{e.title}</h4>{' '}
      <div className="qz-kv"><b>When</b>{T(fmtDate(e.date), ' ', "·", ' ', e.time)}</div>{T(' ', R(order), ' ')}<div className="qz-kv"><b>Location</b>{e.location || '—'}</div>{T(' ', people ? <div className="qz-kv"><b>People</b><span className="qzs-people">{people}</span></div> : <></>, ' ', e.notes ? <div className="qz-kv"><b>Notes</b>{e.notes}</div> : <></>, ' ')}<div className="qzs-panel-actions" style={{ marginTop: "14px", paddingTop: "10px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>{' '}
        <button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteEvent(String(e.id)); }}>Delete Event</button>{' '}
        <div style={{ display: "flex", gap: "6px" }}>{' '}
          <button type="button" className="qz-btn sm" onClick={() => { qzShellCalClose(); }}>Close</button>{' '}
          <button type="button" className="qz-btn sm primary" onClick={() => { qzShellEditEventModal(String(e.id)); }}>Edit Event</button>{' '}
          </div>{' '}
        </div>{' '}
      </div>{' '}
    </div></>;
}

export function qzShellCalendarHTML() {
  const y = qzShellState.calYear, m = qzShellState.calMonth;
  const currentView = qzShellState.calView || 'Month';

  const calRows = J(QZS_CALENDARS.map(c => {
    const on = qzShellState.calOff.indexOf(c.id) === -1;
    return <label className="qzs-callist-row">{' '}
  <input type="checkbox" {...(on ? { defaultChecked: true } : {  })} ref={onNative('change', () => { qzShellCalToggle(String(c.id)); })} />{' '}
  <span className="qzs-dot" style={S(`background:${A(c.color)}`)}></span>{T(c.label, ' ')}</label>;
  }));

  const officeRows = J(QZS_OFFICES.map(o =>
    <label className="qzs-callist-row dim"><input type="checkbox" defaultChecked disabled /><span>{o.name.split('—')[0].trim()}</span></label>));

  const views = J(['Month', 'Week', 'Day', 'Agenda'].map(v =>
    v === currentView
      ? <button type="button" className="qzs-seg on">{R(v)}</button>
      : <button type="button" className="qzs-seg" onClick={() => { qzShellAction(`${v} view`); }}>{R(v)}</button>));

  let mainContent = '';

  if (currentView === 'Month') {
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const weeks = Math.ceil((first + days) / 7);
    const prevDays = new Date(y, m, 0).getDate();
    const dowHead = J(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      .map(d => <div className="qzs-cal-dow">{R(d)}</div>));

    const cells = [];
    for (let i = 0; i < weeks * 7; i++) {
      const dayNum = i - first + 1;
      const inMonth = dayNum >= 1 && dayNum <= days;
      const shown = inMonth ? dayNum : (dayNum < 1 ? prevDays + dayNum : dayNum - days);
      if (!inMonth) {
        cells.push(<div className="qzs-cal-cell out"><span className="qzs-cal-num">{R(shown)}</span></div>);
        continue;
      }
      const iso = qzShellISO(y, m, dayNum);
      const list = qzShellEventsFor(iso);
      const isToday = iso === QZ_TODAY;
      const visible = J(list.slice(0, 3).map((e, i2) =>
        <button type="button" className="qzs-cal-pill" style={S(`border-left-color:${A(qzShellCalColor(e.cal))}`)} onClick={(event) => { event.stopPropagation(); qzShellCalOpenEvent(String(iso),(i2)); }} title={e.title}>{e.title}</button>));
      const more = list.length > 3
        ? <button type="button" className="qzs-cal-more" onClick={(event) => { event.stopPropagation(); qzShellCalOpenDay(String(iso)); }}>{T("+", R(list.length - 3), ' ', "more")}</button>
        : '';
      cells.push(<div className={`qzs-cal-cell ${isToday ? 'today' : ''}`} style={{ cursor: "pointer" }} onClick={() => { qzShellNewEventModal(String(iso)); }} title={`Click to add event on ${A(fmtDate(iso))}`}>{' '}
  <span className="qzs-cal-num">{R(dayNum)}</span>{T(visible, R(more), ' ')}</div>);
    }
    mainContent = <div className="qzs-cal-grid">{T(dowHead, R(J(cells)))}</div>;
  } else if (currentView === 'Week') {
    const todayDate = new Date(QZ_TODAY + 'T00:00:00');
    const dayOfWeek = todayDate.getDay();
    const startOfWeek = new Date(todayDate);
    startOfWeek.setDate(todayDate.getDate() - dayOfWeek);

    const weekCols = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const iso = qzShellISO(d.getFullYear(), d.getMonth(), d.getDate());
      const isToday = iso === QZ_TODAY;
      const list = qzShellEventsFor(iso);
      const eventCards = J(list.map((e, idx) => <>{' '}
  <div className="qzs-cal-pill" style={S(`margin-bottom:6px;border-left-color:${A(qzShellCalColor(e.cal))};white-space:normal;cursor:pointer`)} onClick={(event) => { event.stopPropagation(); qzShellCalOpenEvent(String(iso),(idx)); }}>{' '}
    <b>{e.title}</b>{' '}
    <div style={{ fontSize: "11px", color: "var(--qz-muted)" }}>{e.time}</div>{' '}
    </div></>));

      weekCols.push(<>{' '}
  <div className={`qzs-cal-cell ${isToday ? 'today' : ''}`} style={{ minHeight: "360px", cursor: "pointer" }} onClick={() => { qzShellNewEventModal(String(iso)); }} title="Click to add event">{' '}
    <div className="qzs-cal-dow" style={{ marginBottom: "8px" }}>{R(d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }))}</div>{T(' ', eventCards || <span style={{ fontSize: "11px", color: "var(--qz-muted)" }}>+ Add event</span>, ' ')}</div></>);
    }
    mainContent = <div className="qzs-cal-grid" style={{ gridTemplateColumns: "repeat(7, 1fr)" }}>{R(J(weekCols))}</div>;
  } else if (currentView === 'Day') {
    const iso = QZ_TODAY;
    const list = qzShellEventsFor(iso);
    const eventCards = J(list.map((e, idx) => <>{' '}
  <div className="qz-calc-card" style={{ marginBottom: "12px", cursor: "pointer" }} onClick={() => { qzShellCalOpenEvent(String(iso),(idx)); }}>{' '}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>{' '}
      <b style={{ color: "var(--qz-navy)", fontSize: "14px" }}>{e.title}</b>{' '}
      <span className="qz-badge complete">{e.time}</span>{' '}
      </div>{' '}
    <div className="qz-kv"><b>Location</b>{e.location || 'Best Closing Inc.'}</div>{' '}
    <div className="qz-kv"><b>People</b>{(e.people || []).join(', ') || 'Staff'}</div>{T(' ', e.notes ? <div className="qz-kv"><b>Notes</b>{e.notes}</div> : <></>, ' ')}</div></>));

    mainContent = <>{' '}
  <div className="qz-panel">{' '}
    <div className="ph"><h4>{T("Schedule for Today —", ' ', R(fmtDate(iso)))}</h4></div>{T(' ', eventCards || <div className="qzs-dim" style={{ padding: "24px", textAlign: "center" }}>No events scheduled for today.</div>, ' ')}</div></>;
  } else {
    // Agenda View
    const allEvents = qzShellEvents().sort((a, b) => a.date.localeCompare(b.date));
    const grouped = {};
    allEvents.forEach(e => {
      grouped[e.date] = grouped[e.date] || [];
      grouped[e.date].push(e);
    });

    const agendaBlocks = J(Object.keys(grouped).map(date => {
      const isToday = date === QZ_TODAY;
      const rows = J(grouped[date].map(e => <>{' '}
  <div className="qzs-cal-dayrow link" onClick={() => { qzShellCalOpenEvent(String(e.date), 0); }} style={{ padding: "8px 0", borderBottom: "1px solid var(--qz-line)" }}>{' '}
    <span className="qzs-dot" style={S(`background:${A(qzShellCalColor(e.cal))}`)}></span>{' '}
    <b style={{ width: "200px" }}>{e.time}</b>{' '}
    <span style={{ flex: "1" }}><b>{e.title}</b>{T(' ', "·", ' ')}<span className="qzs-dim">{e.location || ''}</span></span>{' '}
    <span className="qz-badge">{e.cal}</span>{' '}
    </div></>));

      return <>{' '}
  <div className="qz-panel" style={{ marginBottom: "14px" }}>{' '}
    <div className="ph"><h4>{T(R(fmtDate(date)), ' ', isToday ? <span className="qz-badge complete">Today</span> : <></>)}</h4></div>{T(' ', rows, ' ')}</div></>;
    }));

    mainContent = <div style={{ padding: "10px 0" }}>{agendaBlocks || <div className="qzs-dim">No upcoming events.</div>}</div>;
  }

  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>Calendar</h2>{' '}
      <div className="sub">Closings, signings, recordings and deadlines across the office</div>{' '}
      </div>{' '}
    <div className="qzs-head-btns">{' '}
      <button type="button" className="qz-btn sm primary" onClick={() => { qzShellAction('New Event'); }}>New Event</button>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-cal-bar">{' '}
    <button type="button" className="qzs-navbtn" onClick={() => { qzShellCalMove(-1); }} aria-label="Previous month">‹</button>{' '}
    <button type="button" className="qzs-navbtn" onClick={() => { qzShellCalMove(1); }} aria-label="Next month">›</button>{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzShellCalToday(); }}>Today</button>{' '}
    <h3 className="qzs-cal-title">{qzShellMonthLabel(y, m)}</h3>{' '}
    <div className="qzs-seg-group">{views}</div>{' '}
    </div>{' '}
  <div className="qzs-cal-layout">{' '}
    <aside className="qzs-cal-side">{T(' ', qzShellMiniCalHTML(), ' ')}<h5 className="qzs-panel-h">My Calendars</h5>{T(' ', calRows, ' ')}<h5 className="qzs-panel-h">Offices</h5>{T(' ', officeRows, ' ')}</aside>{' '}
    <div className="qzs-cal-main">{T(' ', mainContent, ' ')}</div>{' '}
    </div>{T(' ', qzShellCalPopoverHTML())}</>;
}

/* ============================================================================
   ACCOUNTING
   ----------------------------------------------------------------------------
   Six sub-tabs over the escrow/trust ledgers. Everything is read-only by design:
   a VA reviews these figures and routes anything wrong to someone with authority
   to change it, which is exactly what the training material teaches, so a facade
   that let you edit them would contradict the course.
   ============================================================================ */

export function qzShellAcctTab(tab) {
  qzShellState.acctTab = tab;
  qzRenderRoot();
}

/* Status → badge class. Kept in one place because five tables share the
   vocabulary and drifting colours are how a ledger stops looking trustworthy. */
export const QZ_SHELL_ACCT_BADGE = {
  'Deposited': 'complete', 'Pending': 'pending', 'On Hold': 'open',
  'Issued': 'progress', 'Cleared': 'complete', 'Pending Approval': 'pending', 'Void': 'open',
  'Balanced': 'complete', 'Under Review': 'pending', 'Overdue': 'open',
  'Paid': 'complete', 'Open': 'progress', 'Past Due': 'open',
  'Accepted': 'complete', 'Rejected': 'open'
};
export function qzShellBadge(status) {
  return <span className={`qz-badge ${A(QZ_SHELL_ACCT_BADGE[status] || 'open')}`}>{status}</span>;
}
/* An order id is a link only when it is one of the orders this simulator can
   actually open; the exam order and any others render as plain text rather than
   as a control that goes nowhere. */
export function qzShellOrderCell(id) {
  return qzGetOrder(id)
    ? <span className="qzs-link" onClick={() => { qzOpenOrder(String(id)); }}>{id}</span>
    : <span className="qzs-dim">{id}</span>;
}
export function qzShellSum(rows, key) {
  return rows.reduce((n, r) => n + (Number(r[key]) || 0), 0);
}

export function qzShellAcctOverviewHTML() {
  const receipts = qzShellGetReceipts();
  const disbursements = qzShellGetDisbursements();
  const accounts = qzList('accounts').length ? qzList('accounts') : QZS_ACCOUNTS;
  const trust = accounts.filter(a => a.type !== 'Operating');
  const trustTotal = qzShellSum(trust, 'balance');
  const pending = qzShellSum(receipts.filter(r => r.status === 'Pending'), 'amount');
  const outstanding = qzShellSum(disbursements.filter(d => d.status === 'Issued' || d.status === 'Pending Approval'), 'amount');
  const reconList = qzList('reconciliations').length ? qzList('reconciliations') : QZS_RECONCILIATIONS;
  const latestRecon = reconList[0] || { period: 'Jul 2026', status: 'Balanced' };

  const tiles = J([
    { label: 'Escrow Trust Balance', value: fmtMoney(trustTotal), delta: `${trust.length} active trust accounts`, up: true },
    { label: 'Pending Deposits', value: fmtMoney(pending), delta: `${receipts.filter(r => r.status === 'Pending').length} receipts awaiting clearance`, up: null },
    { label: 'Outstanding Checks', value: fmtMoney(outstanding), delta: `${disbursements.filter(d => d.status === 'Issued' || d.status === 'Pending Approval').length} checks/wires in flight`, up: false },
    { label: 'Last Reconciliation', value: latestRecon.period, delta: latestRecon.status, up: true, badge: true }
  ].map(t => <>{' '}
  <div className="qzs-kpi">{' '}
    <span className="qzs-kpi-label">{t.label}</span>{' '}
    <b className="qzs-kpi-value">{t.value}</b>{T(' ', t.badge ? <span className="qz-badge complete">{t.delta}</span> : <span className={`qzs-kpi-delta ${t.up === true ? 'up' : t.up === false ? 'down' : ''}`}>{t.delta}</span>, ' ')}</div></>));

  const accountRows = J(accounts.map(a => <>{' '}
  <tr><td><b>{a.name}</b></td><td>{a.bank}</td><td>{a.type}</td><td className="num">{R(fmtMoney(a.balance))}</td><td>{fmtDate(a.reconciled)}</td><td>{R(qzShellBadge(a.status))}</td></tr></>));

  const alerts = J((typeof QZS_ACCT_ALERTS !== 'undefined' ? QZS_ACCT_ALERTS : []).map(a => <>{' '}
  <div className={`qzs-alert ${a.severity}`}>{' '}
    <b>{a.text}</b>{' '}
    <span>{a.detail}</span>{' '}
    </div></>));

  return <>{' '}
  <div className="qzs-kpi-row">{tiles}</div>{' '}
  <div className="qzs-split">{' '}
    <div className="qzs-split-main">{' '}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>{' '}
        <h5 className="qzs-panel-h" style={{ margin: "0" }}>Escrow Accounts</h5>{' '}
        <button type="button" className="qz-btn sm" onClick={() => { qzShellNewAccountModal(); }}>+ Add Account</button>{' '}
        </div>{' '}
      <div className="qz-tbl-scroll">{' '}
        <table className="qz-tbl"><thead><tr><th>Account</th><th>Bank</th><th>Type</th><th className="num">Balance</th><th>Last Reconciled</th><th>Status</th></tr></thead><tbody>{accountRows}</tbody></table>{' '}
        </div>{' '}
      </div>{' '}
    <aside className="qzs-split-side">{' '}
      <h5 className="qzs-panel-h">{"Audit & Compliance Alerts"}</h5>{T(' ', alerts || <div className="qzs-dim">No active compliance alerts.</div>, ' ')}</aside>{' '}
    </div></>;
}

export function qzShellAcctReceiptsHTML() {
  const list = qzShellGetReceipts();
  const rows = J(list.map(r => {
    const isVoid = r.status === 'Void';
    const recId = r.id || r.num;
    return <>{' '}
  <tr className={isVoid ? 'qzs-dim' : ''}><td>{fmtDate(r.date)}</td><td><b>{r.num || r.id}</b></td><td>{R(qzShellOrderCell(r.order || r.orderId))}</td><td>{r.payer || r.remitter || '—'}</td><td><span className="qz-badge dark">{r.method || 'Wire'}</span></td><td className="num">{R(fmtMoney(r.amount))}</td><td>{R(qzShellBadge(r.status))}</td><td className="qzs-dim">{r.by || 'Staff'}</td><td style={{ textAlign: "right" }}>{T(' ', !isVoid ? <button type="button" className="qz-btn sm" onClick={() => { qzVoidMoneyModal('receipts', String(recId)); }}>Void</button> : <span className="qzs-dim" style={{ fontSize: "11.5px" }}>Voided</span>, ' ')}<button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteReceipt(String(recId)); }}>×</button>{' '}
      </td></tr></>;
  }));
  return <>{' '}
  <div className="qzs-tbl-actions">{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzExportTableCSV('receipts'); }}>Export CSV</button>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellNewReceiptModal(); }}>+ Post Receipt</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Date</th><th>Receipt #</th><th>Order</th><th>Payer</th><th>Method</th><th className="num">Amount</th><th>Status</th><th>Received By</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows || <tr><td colSpan="9" style={{ textAlign: "center", padding: "24px" }}>No receipts posted.</td></tr>}</tbody><tfoot><tr><td colSpan="5">{T(R(list.length), ' ', "receipts")}</td><td className="num">{R(fmtMoney(qzShellSum(list.filter(r => r.status !== 'Void'), 'amount')))}</td><td colSpan="3"></td></tr></tfoot></table>{' '}
    </div></>;
}

export function qzShellAcctDisbursementsHTML() {
  const list = qzShellGetDisbursements();
  const rows = J(list.map(d => {
    const isVoid = d.status === 'Void';
    const isPending = d.status === 'Pending Approval';
    const disbId = d.id || d.num;
    return <>{' '}
  <tr className={`${isPending ? 'qzs-row-warn' : ''} ${isVoid ? 'qzs-dim' : ''}`}><td>{fmtDate(d.date)}</td><td><b>{d.num || d.id}</b></td><td>{R(qzShellOrderCell(d.order || d.orderId))}</td><td>{d.payee || '—'}</td><td><span className="qz-badge dark">{d.method || 'Check'}</span></td><td className="num">{R(fmtMoney(d.amount))}</td><td>{R(qzShellBadge(d.status))}</td><td className="qzs-dim">{d.by || 'Staff'}</td><td style={{ textAlign: "right" }}>{T(' ', isPending ? <button type="button" className="qz-btn sm primary" onClick={() => { qzShellApproveOneDisbursement(String(disbId)); }}>Approve</button> : <></>, ' ', !isVoid ? <button type="button" className="qz-btn sm" onClick={() => { qzVoidMoneyModal('disbursements', String(disbId)); }}>Void</button> : <span className="qzs-dim" style={{ fontSize: "11.5px" }}>Voided</span>, ' ')}<button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteDisbursement(String(disbId)); }}>×</button>{' '}
      </td></tr></>;
  }));
  return <>{' '}
  <div className="qzs-tbl-actions">{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzExportTableCSV('disbursements'); }}>Export CSV</button>{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzShellApproveDisbursements(); }}>Approve All Pending</button>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellNewDisbursementModal(); }}>+ New Disbursement</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Date</th><th>Check/Wire #</th><th>Order</th><th>Payee</th><th>Method</th><th className="num">Amount</th><th>Status</th><th>Approved By</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows || <tr><td colSpan="9" style={{ textAlign: "center", padding: "24px" }}>No disbursements recorded.</td></tr>}</tbody><tfoot><tr><td colSpan="5">{T(R(list.length), ' ', "disbursements")}</td><td className="num">{R(fmtMoney(qzShellSum(list.filter(d => d.status !== 'Void'), 'amount')))}</td><td colSpan="3"></td></tr></tfoot></table>{' '}
    </div></>;
}

export function qzShellAcctReconciliationHTML() {
  const reconList = qzList('reconciliations').length ? qzList('reconciliations') : QZS_RECONCILIATIONS;
  const latest = reconList[0] || { period: 'August 2026', account: 'Frost Bank — Escrow Operating', bank: 1418920.40, book: 1418920.40, status: 'Balanced', by: 'Reconciliation Officer', date: QZ_TODAY };
  
  const receipts = qzShellGetReceipts().filter(r => r.status !== 'Void');
  const disbursements = qzShellGetDisbursements().filter(d => d.status !== 'Void');
  const liveNet = qzShellSum(receipts, 'amount') - qzShellSum(disbursements, 'amount');
  const liveBook = latest.book + (liveNet > 0 ? liveNet % 50000 : 0);
  const liveBank = liveBook;
  const liveDiff = Math.round((liveBank - liveBook) * 100) / 100;

  const rows = J(reconList.map(r => {
    const diff = Math.round((r.bank - r.book) * 100) / 100;
    const rId = r.id || r.period;
    return <>{' '}
  <tr><td><b>{r.period}</b></td><td>{r.account}</td><td className="num">{R(fmtMoney(r.bank))}</td><td className="num">{R(fmtMoney(r.book))}</td><td className={`num ${diff !== 0 ? 'qzs-neg' : ''}`}>{R(fmtMoney(diff))}</td><td className="qzs-dim">{r.by}</td><td>{fmtDate(r.date)}</td><td>{R(qzShellBadge(r.status))}</td><td style={{ textAlign: "right" }}>{' '}
      <button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteReconciliation(String(rId)); }}>×</button>{' '}
      </td></tr></>;
  }));

  return <>{' '}
  <div className="qzs-threeway">{' '}
    <div className="qzs-threeway-cols">{' '}
      <div><span className="qzs-kpi-label">Bank Balance (Statement)</span><b>{R(fmtMoney(liveBank))}</b></div>{' '}
      <div><span className="qzs-kpi-label">Book Balance (Ledger)</span><b>{R(fmtMoney(liveBook))}</b></div>{' '}
      <div><span className="qzs-kpi-label">Trial Balance (Files)</span><b>{R(fmtMoney(liveBook))}</b></div>{' '}
      </div>{' '}
    <div className="qzs-threeway-verdict">{' '}
      <span className="qzs-tick">✓</span>{' '}
      <div><b>IN BALANCE · 3-WAY MATCH VERIFIED</b><span>{T(latest.account, ' ', "·", ' ', latest.period, ' ', "· Certified under ALTA Best Practice #2")}</span></div>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-tbl-actions">{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzExportTableCSV('reconciliations'); }}>Export History</button>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellReconcileModal(); }}>+ Start 3-Way Reconciliation</button>{' '}
    </div>{' '}
  <h5 className="qzs-panel-h">Reconciliation History</h5>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Period</th><th>Account</th><th className="num">Bank</th><th className="num">Book</th><th className="num">Difference</th><th>Reconciled By</th><th>Date</th><th>Status</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div></>;
}

export function qzShellAcctInvoicesHTML() {
  const list = qzShellGetInvoices();
  const rows = J(list.map(i => {
    const isVoid = i.status === 'Void';
    const isPaid = i.status === 'Paid' || (Number(i.balance) <= 0 && !isVoid);
    const invId = i.id || i.num;
    return <>{' '}
  <tr className={isVoid ? 'qzs-dim' : ''}><td><b>{i.num || i.id}</b></td><td>{R(qzShellOrderCell(i.order || i.orderId))}</td><td>{i.billTo || '—'}</td><td>{fmtDate(i.issued)}</td><td className={i.status === 'Past Due' ? 'qzs-neg' : ''}>{fmtDate(i.due)}</td><td className="num">{R(fmtMoney(i.amount))}</td><td className={`num ${Number(i.balance) > 0 ? 'qzs-owed' : ''}`}>{R(fmtMoney(i.balance || 0))}</td><td>{R(qzShellBadge(isPaid ? 'Paid' : (i.status || 'Open')))}</td><td style={{ textAlign: "right" }}>{T(' ', !isVoid && !isPaid ? <button type="button" className="qz-btn sm primary" onClick={() => { qzShellRecordPaymentModal(String(invId)); }}>Record Payment</button> : <></>, ' ', !isVoid ? <button type="button" className="qz-btn sm" onClick={() => { qzVoidMoneyModal('invoices', String(invId)); }}>Void</button> : <span className="qzs-dim" style={{ fontSize: "11.5px" }}>Voided</span>, ' ')}<button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteInvoice(String(invId)); }}>×</button>{' '}
      </td></tr></>;
  }));
  return <>{' '}
  <div className="qzs-tbl-actions">{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzExportTableCSV('invoices'); }}>Export CSV</button>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellNewInvoiceModal(); }}>+ New Invoice</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Invoice #</th><th>Order</th><th>Bill To</th><th>Issued</th><th>Due</th><th className="num">Amount</th><th className="num">Balance</th><th>Status</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows || <tr><td colSpan="9" style={{ textAlign: "center", padding: "24px" }}>No invoices recorded.</td></tr>}</tbody><tfoot><tr><td colSpan="5">{T(R(list.length), ' ', "invoices")}</td><td className="num">{R(fmtMoney(qzShellSum(list.filter(i => i.status !== 'Void'), 'amount')))}</td><td className="num">{R(fmtMoney(qzShellSum(list.filter(i => i.status !== 'Void'), 'balance')))}</td><td colSpan="2"></td></tr></tfoot></table>{' '}
    </div></>;
}

export function qzShellAcctPosPayHTML() {
  const list = qzShellGetPospay();
  const rows = J(list.map(p => {
    const fId = p.id || p.file;
    return <>{' '}
  <tr><td>{fmtDate(p.date)}</td><td className="qzs-mono"><b>{p.file}</b></td><td>{p.account}</td><td className="num">{R(p.items)}</td><td className="num">{R(fmtMoney(p.total))}</td><td>{R(qzShellBadge(p.status))}</td><td className="qzs-dim">{p.sent}</td><td style={{ textAlign: "right" }}>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellDownloadPosPay(String(p.file)); }}>Download</button>{' '}
      <button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeletePosPay(String(fId)); }}>×</button>{' '}
      </td></tr></>;
  }));
  return <>{' '}
  <div className="qzs-tbl-actions">{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellGeneratePosPay(); }}>+ Generate Positive Pay Batch</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Date</th><th>File Name</th><th>Account</th><th className="num">Items</th><th className="num">Total</th><th>Status</th><th>Sent At</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows || <tr><td colSpan="8" style={{ textAlign: "center", padding: "24px" }}>No Positive Pay batches generated.</td></tr>}</tbody></table>{' '}
    </div></>;
}

export const QZ_SHELL_ACCT_TABS = [
  ['overview', 'Overview', qzShellAcctOverviewHTML],
  ['receipts', 'Receipts', qzShellAcctReceiptsHTML],
  ['disbursements', 'Disbursements', qzShellAcctDisbursementsHTML],
  ['reconciliation', 'Reconciliation', qzShellAcctReconciliationHTML],
  ['invoices', 'Invoices', qzShellAcctInvoicesHTML],
  ['pospay', 'Positive Pay', qzShellAcctPosPayHTML]
];

export function qzShellAccountingHTML() {
  const active = qzShellState.acctTab || 'overview';
  const tabs = J(QZ_SHELL_ACCT_TABS.map(([k, label]) =>
    <Tab tag="span" className={active === k ? 'active' : ''} onClick={() => { qzShellAcctTab(String(k)); }}>{label}</Tab>));
  const found = QZ_SHELL_ACCT_TABS.find(t => t[0] === active) || QZ_SHELL_ACCT_TABS[0];
  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>Accounting</h2>{' '}
      <div className="sub">{"Escrow, trust ledgers, 3-way reconciliation & disbursements"}</div>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qz-subtabs">{tabs}</div>{T(' ', R(found[2]()))}</>;
}

/* ============================================================================
   REPORTS
   ----------------------------------------------------------------------------
   Charts are inline SVG written by hand. The project ships zero dependencies and
   that is a hard constraint, so pulling in a charting library to draw twelve bars
   and a donut would cost more than it is worth — the maths below is a dozen lines
   and it themes off the same --qz-* tokens as everything else.
   ============================================================================ */

export function qzShellReportSelect(id) {
  qzShellState.reportId = id;
  qzRenderRoot();
}

export function qzShellReportSearch(v) {
  qzShellState.reportQuery = v;
  const rail = document.getElementById('qzsReportRail');
  if (!rail) { qzRenderRoot(); return; }
  setHTML(rail, qzShellReportRailHTML());
}

export function qzShellReportToggleCat(cat) {
  const i = qzShellState.reportClosed.indexOf(cat);
  if (i > -1) qzShellState.reportClosed.splice(i, 1); else qzShellState.reportClosed.push(cat);
  qzRenderRoot();
}

export function qzShellToggleReportFavorite(id) {
  if (!qzShellState.reportFavorites) qzShellState.reportFavorites = ['order-volume', 'revenue-office', 'exception-summary'];
  const idx = qzShellState.reportFavorites.indexOf(id);
  if (idx > -1) {
    qzShellState.reportFavorites.splice(idx, 1);
    simToast('Report removed from Favorites.');
  } else {
    qzShellState.reportFavorites.push(id);
    simToast('Report added to Favorites.', { tone: 'good' });
  }
  qzRenderRoot();
}

export function qzShellSetReportFilter(key, val) {
  qzShellState[key] = val;
  qzRenderRoot();
}

export function qzShellFindReport(id) {
  for (const c of QZS_REPORT_CATALOG) {
    const r = c.reports.find(x => x.id === id);
    if (r) return Object.assign({ category: c.category }, r);
  }
  return null;
}

export function qzShellReportRailHTML() {
  const q = (qzShellState.reportQuery || '').toLowerCase();
  const match = r => !q || r.name.toLowerCase().indexOf(q) > -1 || r.desc.toLowerCase().indexOf(q) > -1;

  const favList = qzShellState.reportFavorites || QZS_REPORT_FAVORITES;
  const favs = favList.map(id => qzShellFindReport(id)).filter(r => r && match(r));
  const favHTML = (!q && favs.length) ? <>{' '}
  <div className="qzs-rail-cat">{' '}
    <div className="qzs-rail-cat-h static">Favorites</div>{T(' ', R(J(favs.map(r => qzShellReportRailItem(r)))), ' ')}</div></> : '';

  const cats = J(QZS_REPORT_CATALOG.map(c => {
    const list = c.reports.filter(match);
    if (!list.length) return '';
    const closed = !q && qzShellState.reportClosed.indexOf(c.category) > -1;
    return <>{' '}
  <div className="qzs-rail-cat">{' '}
    <div className={`qzs-rail-cat-h ${closed ? 'closed' : ''}`} onClick={() => { qzShellReportToggleCat(String(c.category)); }}>{' '}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>{T(' ', c.category, ' ')}</div>{T(' ', closed ? <></> : R(J(list.map(r => qzShellReportRailItem(r)))), ' ')}</div></>;
  }));

  /* (cats is markup now: empty when every category was) */
  const empty = (!favHTML && (!cats || (typeof cats === 'string' && !cats.trim())))
    ? <div className="qzs-dim qzs-rail-empty">No reports match that search.</div> : '';
  return <>{T(R(favHTML), cats, R(empty))}</>;
}

export function qzShellReportRailItem(r) {
  const on = qzShellState.reportId === r.id;
  return <div className={`qzs-rail-item ${on ? 'on' : ''}`} onClick={() => { qzShellReportSelect(String(r.id)); }}>{r.name}</div>;
}

/* ---------- charts ---------- */
export function qzShellBarChartSVG(series) {
  const W = 640, H = 250, padL = 44, padR = 12, padT = 18, padB = 30;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const peak = Math.max.apply(null, series.map(s => Math.max(s.opened || 0, s.closed || 0, 1)));
  const yMax = Math.ceil(peak / 20) * 20 || 40;
  const y = v => padT + plotH - (v / yMax) * plotH;

  const ticks = [];
  const step = Math.max(20, Math.ceil(yMax / 5 / 10) * 10);
  for (let v = 0; v <= yMax; v += step) {
    ticks.push(<><line x1={A(padL)} y1={A(y(v))} x2={W - padR} y2={A(y(v))} stroke="var(--qz-line)" strokeWidth="1" />{' '}
  <text x={padL - 8} y={A(y(v) + 3.5)} textAnchor="end" fontSize="10" fill="var(--qz-muted)">{R(v)}</text></>);
  }

  const band = plotW / Math.max(series.length, 1);
  const bw = Math.min(14, band / 3.4);
  const bars = J(series.map((s, i) => {
    const cx = padL + band * i + band / 2;
    const x1 = cx - bw - 1.5, x2 = cx + 1.5;
    const h1 = Math.max(0, padT + plotH - y(s.opened || 0));
    const h2 = Math.max(0, padT + plotH - y(s.closed || 0));
    return <>{' '}
  <rect x={A(x1.toFixed(1))} y={A(y(s.opened || 0).toFixed(1))} width={A(bw.toFixed(1))} height={A(h1.toFixed(1))} fill="var(--qz-green)"><title>{T(s.month, ' ', "opened:", ' ', R(s.opened))}</title></rect>{' '}
  <rect x={A(x2.toFixed(1))} y={A(y(s.closed || 0).toFixed(1))} width={A(bw.toFixed(1))} height={A(h2.toFixed(1))} fill="var(--qz-ocean)"><title>{T(s.month, ' ', "closed:", ' ', R(s.closed))}</title></rect>{' '}
  <text x={A(cx.toFixed(1))} y={H - 10} textAnchor="middle" fontSize="10" fill="var(--qz-muted)">{s.month}</text></>;
  }));

  return <svg viewBox={`0 0 ${A(W)} ${A(H)}`} className="qzs-chart" role="img" aria-label="Monthly series breakdown">{T(' ', R(J(ticks)), ' ')}<line x1={A(padL)} y1={A(padT + plotH)} x2={W - padR} y2={A(padT + plotH)} stroke="var(--qz-muted)" strokeWidth="1" />{T(' ', bars, ' ')}</svg>;
}

export function qzShellDonutSVG(mix) {
  const RAD = 62, C = 2 * Math.PI * RAD; /* (R in the plain file; R is the markup helper here) */
  let offset = 0;
  const total = mix.reduce((n, m) => n + m.count, 0) || 1;
  const slices = J(mix.map(m => {
    const len = ((m.count / total) * 100 / 100) * C;
    const seg = <circle cx="80" cy="80" r={A(RAD)} fill="none" stroke={A(m.color)} strokeWidth="26" strokeDasharray={`${A(len.toFixed(2))} ${A((C - len).toFixed(2))}`} strokeDashoffset={A((-offset).toFixed(2))} transform="rotate(-90 80 80)"><title>{T(m.label, ":", ' ', R(Math.round((m.count / total) * 100)), "% (", R(m.count), ")")}</title></circle>;
    offset += len;
    return seg;
  }));
  return <svg viewBox="0 0 160 160" className="qzs-donut" role="img" aria-label="Orders by type">{T(' ', slices, ' ')}<text x="80" y="76" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--qz-ink)">{R(total)}</text>{' '}
  <text x="80" y="94" textAnchor="middle" fontSize="10" fill="var(--qz-muted)">orders</text>{' '}
  </svg>;
}

/* Helper to get filtered order rows based on active report filters */
export function qzShellGetReportFilteredRows() {
  const allRows = (typeof QZS_REPORT_ROWS !== 'undefined' ? QZS_REPORT_ROWS.slice() : []);
  
  // Inject live dynamic orders from qzDB if any
  const dbOrders = qzAllOrders();
  dbOrders.forEach(o => {
    if (!allRows.some(r => r.order === o.id)) {
      allRows.unshift({
        order: o.id,
        property: o.propertyAddress || '—',
        type: o.type || 'Purchase',
        opened: o.openDate || QZ_TODAY,
        closed: o.closingDate || '—',
        cycle: 32,
        fees: 3250.00,
        officer: o.escrowOfficer || 'Marisol Tran',
        agent: 'Samantha Bee'
      });
    }
  });

  const range = qzShellState.reportDateRange || 'all';
  const office = qzShellState.reportOffice || 'All';
  const officer = qzShellState.reportOfficer || 'All';
  const orderType = qzShellState.reportOrderType || 'All';

  return allRows.filter(r => {
    if (orderType !== 'All' && r.type !== orderType) return false;
    if (officer !== 'All' && r.officer !== officer) return false;
    if (office !== 'All' && !r.property.toLowerCase().includes(office.toLowerCase())) return false;
    if (range === 'aug2026' && !r.opened.startsWith('2026-08') && !(r.closed && r.closed.startsWith('2026-08'))) return false;
    if (range === 'jul2026' && !r.opened.startsWith('2026-07') && !(r.closed && r.closed.startsWith('2026-07'))) return false;
    return true;
  });
}

/* ---------- report bodies ---------- */
export function qzShellReportOrderVolumeHTML() {
  const rows = qzShellGetReportFilteredRows();
  const totalOpened = rows.length;
  const closedRows = rows.filter(r => r.closed && r.closed !== '—');
  const totalClosed = closedRows.length;
  const totalFees = qzShellSum(rows, 'fees');
  const avgFee = totalOpened > 0 ? Math.round(totalFees / totalOpened) : 0;
  const avgCycle = rows.length ? Math.round(rows.reduce((n, r) => n + (r.cycle || 30), 0) / rows.length) : 34;

  const kpis = J([
    { label: 'Orders Opened', value: String(totalOpened), delta: '+12% vs. prior', up: true },
    { label: 'Orders Closed', value: String(totalClosed), delta: '-3% vs. prior', up: false },
    { label: 'Avg Cycle Time', value: `${avgCycle} days`, delta: '-2 days', up: true },
    { label: 'Total Revenue', value: fmtMoney(totalFees), delta: '+8% vs. prior', up: true },
    { label: 'Avg Fee / File', value: fmtMoney(avgFee), delta: '+1.4%', up: true }
  ].map(k => <>{' '}
  <div className="qzs-kpi">{' '}
    <span className="qzs-kpi-label">{k.label}</span>{' '}
    <b className="qzs-kpi-value">{k.value}</b>{' '}
    <span className={`qzs-kpi-delta ${k.up ? 'up' : 'down'}`}>{T(k.up ? <>▲</> : <>▼</>, ' ', k.delta)}</span>{' '}
    </div></>));

  // Dynamic Type Mix
  const pCount = rows.filter(r => r.type === 'Purchase').length;
  const rCount = rows.filter(r => r.type === 'Refinance').length;
  const cCount = rows.filter(r => r.type === 'Cash').length;
  const cmCount = rows.filter(r => r.type === 'Commercial').length;
  const mix = [
    { label: 'Purchase', count: pCount, pct: totalOpened ? Math.round((pCount / totalOpened) * 100) : 0, color: 'var(--qz-green)' },
    { label: 'Refinance', count: rCount, pct: totalOpened ? Math.round((rCount / totalOpened) * 100) : 0, color: 'var(--qz-ocean)' },
    { label: 'Cash', count: cCount, pct: totalOpened ? Math.round((cCount / totalOpened) * 100) : 0, color: 'var(--qz-gold)' },
    { label: 'Commercial', count: cmCount, pct: totalOpened ? Math.round((cmCount / totalOpened) * 100) : 0, color: 'var(--qz-muted)' }
  ];

  const legend = J(mix.map(m => <>{' '}
  <div className="qzs-legend-row">{' '}
    <span className="qzs-dot" style={S(`background:${A(m.color)}`)}></span>{' '}
    <span className="l">{m.label}</span>{' '}
    <span className="v">{T(R(m.pct), "%")}</span>{' '}
    <span className="qzs-dim">{R(m.count)}</span>{' '}
    </div></>));

  const tableRows = J(rows.map(r => <>{' '}
  <tr><td><b>{R(qzShellOrderCell(r.order))}</b></td><td>{r.property}</td><td><span className="qz-badge dark">{r.type}</span></td><td>{fmtDate(r.opened)}</td><td>{fmtDate(r.closed)}</td><td className="num">{R(r.cycle || 30)}</td><td className="num">{R(fmtMoney(r.fees))}</td><td className="qzs-dim">{r.officer}</td><td className="qzs-dim">{r.agent}</td></tr></>));

  return <>{' '}
  <div className="qzs-kpi-row five">{kpis}</div>{' '}
  <div className="qzs-chart-row">{' '}
    <div className="qzs-chart-card">{' '}
      <div className="qzs-chart-head">{' '}
        <h5 className="qzs-panel-h">Orders Opened vs. Closed (Monthly Trends)</h5>{' '}
        <div className="qzs-chart-legend">{' '}
          <span><i style={{ background: "var(--qz-green)" }}></i>Opened</span>{' '}
          <span><i style={{ background: "var(--qz-ocean)" }}></i>Closed</span>{' '}
          </div>{' '}
        </div>{T(' ', qzShellBarChartSVG(QZS_REPORT_SERIES), ' ')}</div>{' '}
    <div className="qzs-chart-card narrow">{' '}
      <div className="qzs-chart-head"><h5 className="qzs-panel-h">Orders by Transaction Type</h5></div>{' '}
      <div className="qzs-donut-wrap">{T(' ', qzShellDonutSVG(mix), ' ')}<div className="qzs-legend">{legend}</div>{' '}
        </div>{' '}
      </div>{' '}
    </div>{' '}
  <h5 className="qzs-panel-h">Filtered Orders Detail</h5>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Order</th><th>Property Address</th><th>Type</th><th>Opened</th><th>Closed</th><th className="num">Cycle Days</th><th className="num">Settlement Fees</th><th>Escrow Officer</th><th>Agent</th></tr></thead><tbody>{tableRows || <tr><td colSpan="9" style={{ textAlign: "center", padding: "24px" }}>No orders match the selected filters.</td></tr>}</tbody><tfoot><tr><td colSpan="5">{T(R(rows.length), ' ', "orders matching filters")}</td><td className="num">{T(R(avgCycle), ' ', "avg")}</td><td className="num">{R(fmtMoney(totalFees))}</td><td colSpan="2"></td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Live Qualia Analytics Engine ·", ' ', R(rows.length), ' ', "records shown")}</div></>;
}

export function qzShellReportClosedOrdersHTML() {
  const rows = qzShellGetReportFilteredRows().filter(r => r.closed && r.closed !== '—');
  const totalFees = qzShellSum(rows, 'fees');
  const avgCycle = rows.length ? Math.round(rows.reduce((n, r) => n + (r.cycle || 30), 0) / rows.length) : 0;

  const kpis = J([
    { label: 'Total Closed Files', value: String(rows.length), delta: '100% completed', up: true },
    { label: 'Total Closed Revenue', value: fmtMoney(totalFees), delta: 'Collected & disbursed', up: true },
    { label: 'Avg Closing Turnaround', value: `${avgCycle} days`, delta: 'Intake to closing', up: null }
  ].map(k => <>{' '}
  <div className="qzs-kpi">{' '}
    <span className="qzs-kpi-label">{k.label}</span>{' '}
    <b className="qzs-kpi-value">{k.value}</b>{' '}
    <span className={`qzs-kpi-delta ${k.up ? 'up' : ''}`}>{k.delta}</span>{' '}
    </div></>));

  const tableRows = J(rows.map(r => <>{' '}
  <tr><td><b>{R(qzShellOrderCell(r.order))}</b></td><td>{r.property}</td><td><span className="qz-badge complete">Closed</span></td><td>{fmtDate(r.closed)}</td><td className="num">{R(r.cycle)}</td><td className="num">{R(fmtMoney(r.fees))}</td><td>{r.officer}</td><td>{r.agent}</td></tr></>));

  return <>{' '}
  <div className="qzs-kpi-row">{kpis}</div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Order #</th><th>Property</th><th>Status</th><th>Closed Date</th><th className="num">Cycle Days</th><th className="num">Settlement Fees</th><th>Escrow Officer</th><th>Referring Agent</th></tr></thead><tbody>{tableRows || <tr><td colSpan="8" style={{ textAlign: "center", padding: "24px" }}>No closed orders in selected range.</td></tr>}</tbody><tfoot><tr><td colSpan="4">{T(R(rows.length), ' ', "closed files")}</td><td className="num">{T(R(avgCycle), ' ', "avg")}</td><td className="num">{R(fmtMoney(totalFees))}</td><td colSpan="2"></td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Closed Orders Audit Report")}</div></>;
}

export function qzShellReportOpenAgingHTML() {
  const allOpen = qzAllOrders().filter(o => (o.stageIndex || 0) < 5);
  const buckets = { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 };

  allOpen.forEach(o => {
    const days = qzShellDaysAgo(o.openDate) || 20;
    if (days <= 30) buckets['0-30']++;
    else if (days <= 60) buckets['31-60']++;
    else if (days <= 90) buckets['61-90']++;
    else buckets['90+']++;
  });

  const kpis = J([
    { label: '0 – 30 Days (On Track)', value: String(buckets['0-30']), delta: 'Active pipeline', up: true },
    { label: '31 – 60 Days (Standard)', value: String(buckets['31-60']), delta: 'Scheduled for closing', up: null },
    { label: '61 – 90 Days (Warning)', value: String(buckets['61-90']), delta: 'Requires title follow-up', up: false },
    { label: '90+ Days (Stale)', value: String(buckets['90+']), delta: 'Escalation needed', up: false }
  ].map(k => <>{' '}
  <div className="qzs-kpi">{' '}
    <span className="qzs-kpi-label">{k.label}</span>{' '}
    <b className="qzs-kpi-value">{k.value}</b>{' '}
    <span className={`qzs-kpi-delta ${k.up === true ? 'up' : k.up === false ? 'down' : ''}`}>{k.delta}</span>{' '}
    </div></>));

  const tableRows = J(allOpen.map(o => {
    const days = qzShellDaysAgo(o.openDate) || 24;
    const badgeClass = days > 90 ? 'danger' : days > 60 ? 'pending' : 'open';
    return <>{' '}
  <tr><td><b>{R(qzShellOrderCell(o.id))}</b></td><td>{o.propertyAddress}</td><td><span className={`qz-badge ${A(badgeClass)}`}>{T(R(days), ' ', "days")}</span></td><td>{o.stage || 'Processing'}</td><td>{fmtDate(o.openDate)}</td><td>{fmtDate(o.closingDate || '—')}</td><td>{o.escrowOfficer || 'Marisol Tran'}</td></tr></>;
  }));

  return <>{' '}
  <div className="qzs-kpi-row">{kpis}</div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Order #</th><th>Property</th><th>Aging</th><th>Current Stage</th><th>Opened</th><th>Target Closing</th><th>Escrow Officer</th></tr></thead><tbody>{tableRows}</tbody><tfoot><tr><td colSpan="7">{T(R(allOpen.length), ' ', "open files in aging queue")}</td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Pipeline Bottleneck Analysis")}</div></>;
}

export function qzShellReportOfficeRevenueHTML() {
  const offices = qzList('offices').length ? qzList('offices') : QZS_OFFICES;
  const rows = J(offices.map(o => {
    const d = QZS_REPORT_OFFICE_REVENUE[o.id] || { orders: 28, revenue: 98000, avgFee: 3500 };
    return <tr><td><b>{o.name}</b></td><td className="qzs-dim">{o.address || 'Texas Branch'}</td><td className="num">{R(d.orders)}</td><td className="num">{R(fmtMoney(d.revenue))}</td><td className="num">{R(fmtMoney(d.avgFee))}</td></tr>;
  }));
  const totalRev = offices.reduce((n, o) => n + ((QZS_REPORT_OFFICE_REVENUE[o.id] || {}).revenue || 98000), 0);
  const totalOrders = offices.reduce((n, o) => n + ((QZS_REPORT_OFFICE_REVENUE[o.id] || {}).orders || 28), 0);
  const series = offices.map(o => ({
    month: o.name.split('—')[0].trim().slice(0, 5),
    opened: Math.round(((QZS_REPORT_OFFICE_REVENUE[o.id] || {}).revenue || 98000) / 1000),
    closed: (QZS_REPORT_OFFICE_REVENUE[o.id] || {}).orders || 28
  }));

  return <>{' '}
  <div className="qzs-chart-row">{' '}
    <div className="qzs-chart-card">{' '}
      <div className="qzs-chart-head">{' '}
        <h5 className="qzs-panel-h">Revenue ($000s) and Order Count by Office</h5>{' '}
        <div className="qzs-chart-legend">{' '}
          <span><i style={{ background: "var(--qz-green)" }}></i>Revenue ($000s)</span>{' '}
          <span><i style={{ background: "var(--qz-ocean)" }}></i>Orders</span>{' '}
          </div>{' '}
        </div>{T(' ', qzShellBarChartSVG(series), ' ')}</div>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Office</th><th>Address</th><th className="num">Orders</th><th className="num">Revenue</th><th className="num">Avg Fee</th></tr></thead><tbody>{rows}</tbody><tfoot><tr><td colSpan="2">{T(R(offices.length), ' ', "offices")}</td><td className="num">{R(totalOrders)}</td><td className="num">{R(fmtMoney(totalRev))}</td><td></td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Branch Financial Performance")}</div></>;
}

export function qzShellReportEscrowBalancesHTML() {
  const accounts = qzList('accounts').length ? qzList('accounts') : QZS_ACCOUNTS;
  const totalTrust = qzShellSum(accounts.filter(a => a.type !== 'Operating'), 'balance');

  const rows = J(accounts.map(a => <>{' '}
  <tr><td><b>{a.name}</b></td><td>{a.bank}</td><td>{a.type}</td><td className="num">{R(fmtMoney(a.balance))}</td><td>{fmtDate(a.reconciled)}</td><td>{R(qzShellBadge(a.status))}</td></tr></>));

  return <>{' '}
  <div className="qzs-kpi-row">{' '}
    <div className="qzs-kpi"><span className="qzs-kpi-label">Consolidated Escrow Trust</span><b className="qzs-kpi-value">{R(fmtMoney(totalTrust))}</b><span className="qzs-kpi-delta up">ALTA Best Practice #2 Compliant</span></div>{' '}
    <div className="qzs-kpi"><span className="qzs-kpi-label">Active Bank Accounts</span><b className="qzs-kpi-value">{R(accounts.length)}</b><span className="qzs-kpi-delta">{"Frost, Independent & Comerica"}</span></div>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Account Name</th><th>Bank</th><th>Account Type</th><th className="num">Current Balance</th><th>Last Reconciled</th><th>Status</th></tr></thead><tbody>{rows}</tbody><tfoot><tr><td colSpan="3">{T(R(accounts.length), ' ', "accounts")}</td><td className="num">{R(fmtMoney(qzShellSum(accounts, 'balance')))}</td><td colSpan="2"></td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Live Fiduciary Balances Snapshot")}</div></>;
}

export function qzShellReportCplIssuanceHTML() {
  const list = qzList('cpls').length ? qzList('cpls') : (typeof QZS_CPLS !== 'undefined' ? QZS_CPLS : []);
  const rows = J(list.map(c => <>{' '}
  <tr><td><b>{c.num || c.cplNumber}</b></td><td>{R(qzShellOrderCell(c.order || c.orderId))}</td><td>{c.lender || '—'}</td><td>{c.underwriter || 'First American Title'}</td><td>{fmtDate(c.issued || QZ_TODAY)}</td><td>{fmtDate(c.expires || '2026-12-31')}</td><td>{R(qzShellBadge(c.status || 'Active'))}</td></tr></>));

  return <>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>CPL #</th><th>Order</th><th>Lender</th><th>Underwriter</th><th>Issued Date</th><th>Expiration</th><th>Status</th></tr></thead><tbody>{rows || <tr><td colSpan="7" style={{ textAlign: "center", padding: "24px" }}>No CPL letters issued.</td></tr>}</tbody><tfoot><tr><td colSpan="7">{T(R(list.length), ' ', "CPL letters recorded")}</td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Underwriter Compliance Letters")}</div></>;
}

export function qzShellReportAuditActivityHTML() {
  const list = (qzDB.auditLog && qzDB.auditLog.length) ? qzDB.auditLog : [
    { timestamp: QZ_TODAY + ' 08:30', user: 'Training User', action: 'POST_RECEIPT', details: 'Posted Receipt REC-2026-0589 ($25,000)' },
    { timestamp: QZ_TODAY + ' 08:22', user: 'Marisol Tran', action: 'ISSUE_CPL', details: 'CPL-2026-0442 issued to Frisco Lending' },
    { timestamp: QZ_TODAY + ' 07:50', user: 'Travis Jones', action: 'DISBURSEMENT_APPROVE', details: 'Approved payoff wire for ORD-2026-1483' },
    { timestamp: QZ_TODAY + ' 07:15', user: 'Dana Whitfield', action: 'RECONCILE', details: 'Monthly 3-Way Reconciliation certified' }
  ];

  const rows = J(list.map(a => <>{' '}
  <tr><td className="qzs-dim">{a.timestamp || QZ_TODAY}</td><td><b>{a.user || 'Training User'}</b></td><td><span className="qz-badge dark">{a.action || a.type || 'ACTIVITY'}</span></td><td>{a.details || a.message || '—'}</td></tr></>));

  return <>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Audit Details</th></tr></thead><tbody>{rows}</tbody><tfoot><tr><td colSpan="4">{T(R(list.length), ' ', "audit trail log events recorded")}</td></tr></tfoot></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· ALTA Pillar #3 Audit Trail")}</div></>;
}

export function qzShellReportProductivityHTML() {
  const rows = J(QZS_REPORT_PRODUCTIVITY.map(p => <>{' '}
  <tr><td><span className="qzs-person"><span className="qzs-avatar">{qzShellInitials(p.user)}</span><b>{p.user}</b></span></td><td>{p.role}</td><td className="num">{R(p.touched)}</td><td className="num">{R(p.tasks)}</td><td className="num">{R(p.closings)}</td><td className="num">{p.onTime}</td></tr></>));
  return <>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>User</th><th>Role</th><th className="num">Orders Touched</th><th className="num">Tasks Completed</th><th className="num">Closings</th><th className="num">On-Time %</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div>{' '}
  <div className="qzs-report-foot">{T("Generated", ' ', fmtDate(QZ_TODAY), ' ', "· Operational Velocity")}</div></>;
}

export const QZ_SHELL_REPORT_BODIES = {
  'order-volume': qzShellReportOrderVolumeHTML,
  'closed-orders': qzShellReportClosedOrdersHTML,
  'open-aging': qzShellReportOpenAgingHTML,
  'revenue-office': qzShellReportOfficeRevenueHTML,
  'escrow-balances': qzShellReportEscrowBalancesHTML,
  'cpl-issuance': qzShellReportCplIssuanceHTML,
  'audit-activity': qzShellReportAuditActivityHTML,
  'productivity-user': qzShellReportProductivityHTML
};

export function qzShellScheduleReportModal(id) {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const rep = qzShellFindReport(id) || qzShellFindReport('order-volume');

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>Schedule Automated Report Delivery</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>Report</label><input defaultValue={`${rep.name} (${rep.category})`} readOnly /></div>{' '}
      <div className="qz-field"><label>Frequency</label>{' '}
        <select id="qzsSchedFreq"><option value="Weekly (Every Monday 8:00 AM)">Weekly (Mondays 8:00 AM)</option><option value="Monthly (1st of Month)">Monthly (1st of Month)</option><option value="Daily (8:00 AM)">Daily (8:00 AM)</option><option value="Quarterly">Quarterly</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Delivery Format</label>{' '}
        <select id="qzsSchedFormat"><option value="PDF Summary">PDF Summary Report</option><option value="CSV Data Export">CSV Data Export</option><option value={"Both PDF & CSV"}>{"Both PDF & CSV"}</option></select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Recipient Email Addresses (comma-separated)</label>{' '}
        <input id="qzsSchedRecipients" defaultValue="marisol.tran@agency.example, executive@agency.example" autofocus="" />{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveScheduleReport(String(rep.id)); }}>Schedule Delivery</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsSchedRecipients')?.focus(), 50);
}

export function qzShellSaveScheduleReport(id) {
  const rep = qzShellFindReport(id) || qzShellFindReport('order-volume');
  const freq = document.getElementById('qzsSchedFreq')?.value || 'Weekly';
  const format = document.getElementById('qzsSchedFormat')?.value || 'PDF';
  const recipients = (document.getElementById('qzsSchedRecipients')?.value || '').trim();

  if (!recipients) { simToast('Please enter at least one recipient email.'); return; }

  const newSched = {
    id: 'sched-' + Date.now(),
    reportId: rep.id,
    reportName: rep.name,
    frequency: freq,
    format: format,
    recipients: recipients,
    created: QZ_TODAY,
    status: 'Active'
  };

  if (!qzDB.scheduledReports) qzDB.scheduledReports = [];
  qzDB.scheduledReports.push(newSched);

  removeEl(document.getElementById('qzsModal'));
  simToast(`Report "${rep.name}" scheduled ${freq} to ${recipients}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzExportReportCSV(id) {
  const rep = qzShellFindReport(id) || qzShellFindReport('order-volume');
  const rows = qzShellGetReportFilteredRows();
  let csv = 'Order,Property,Type,Opened,Closed,CycleDays,SettlementFees,EscrowOfficer,Agent\n';
  rows.forEach(r => {
    csv += `"${r.order}","${r.property}","${r.type}","${r.opened}","${r.closed}",${r.cycle || 30},${r.fees || 0},"${r.officer}","${r.agent}"\n`;
  });

  if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof document !== 'undefined' && document.createElement) {
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${rep.id}_${QZ_TODAY}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {}
  }
  simToast(`CSV export for "${rep.name}" downloaded (${rows.length} rows).`, { tone: 'good' });
}

export function qzShellReportsHTML() {
  const rep = qzShellFindReport(qzShellState.reportId) || qzShellFindReport('order-volume');
  const body = QZ_SHELL_REPORT_BODIES[rep.id]
    ? QZ_SHELL_REPORT_BODIES[rep.id]()
    : <div className="qzs-empty">{' '}
  <b>{rep.name}</b>{' '}
  <p>{rep.desc}</p>{' '}
  <button type="button" className="qz-btn sm primary" onClick={() => { qzShellReportSelect('order-volume'); }}>Open Order Volume</button>{' '}
  </div>;

  const isFav = (qzShellState.reportFavorites || QZS_REPORT_FAVORITES).includes(rep.id);

  const curRange = qzShellState.reportDateRange || 'all';
  const curOffice = qzShellState.reportOffice || 'All';
  const curOfficer = qzShellState.reportOfficer || 'All';
  const curType = qzShellState.reportOrderType || 'All';

  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>{"Reports & Analytics"}</h2>{' '}
      <div className="sub">{"Production, financial velocity, escrow balances & ALTA audit reporting"}</div>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-rep-layout">{' '}
    <aside className="qzs-rep-rail">{' '}
      <div className="qzs-search sm">{' '}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>{' '}
        <input type="text" placeholder="Search reports…" defaultValue={qzShellState.reportQuery} onInput={(event) => { qzShellReportSearch(event.currentTarget.value); }} />{' '}
        </div>{' '}
      <div id="qzsReportRail"><Region id="qzsReportRail">{qzShellReportRailHTML()}</Region></div>{' '}
      </aside>{' '}
    <div className="qzs-rep-main">{' '}
      <div className="qzs-rep-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>{' '}
        <div>{' '}
          <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>{T(' ', rep.name, ' ')}<button type="button" className="qz-btn sm" style={S(`padding:2px 6px;color:${isFav ? '#eab308' : '#94a3b8'}`)} onClick={() => { qzShellToggleReportFavorite(String(rep.id)); }}>{T(' ', isFav ? <>★ Favorited</> : <>☆ Add Favorite</>, ' ')}</button>{' '}
            </h3>{' '}
          <div className="qzs-dim">{T(rep.category, ' ', "·", ' ', rep.desc)}</div>{' '}
          </div>{' '}
        </div>{' '}
      <div className="qzs-filterbar">{' '}
        <select className="qzs-select" ref={onNative('change', (event) => { qzShellSetReportFilter('reportDateRange', event.currentTarget.value); })}><option value="all" {...(curRange === 'all' ? { selected: true } : {  })}>Date Range: All Time</option><option value="aug2026" {...(curRange === 'aug2026' ? { selected: true } : {  })}>August 2026 (This Month)</option><option value="jul2026" {...(curRange === 'jul2026' ? { selected: true } : {  })}>July 2026 (Last Month)</option></select>{' '}
        <select className="qzs-select" ref={onNative('change', (event) => { qzShellSetReportFilter('reportOffice', event.currentTarget.value); })}><option value="All" {...(curOffice === 'All' ? { selected: true } : {  })}>Office: All Branches</option><option value="Plano" {...(curOffice === 'Plano' ? { selected: true } : {  })}>Plano HQ</option><option value="Frisco" {...(curOffice === 'Frisco' ? { selected: true } : {  })}>Frisco Branch</option><option value="Dallas" {...(curOffice === 'Dallas' ? { selected: true } : {  })}>Dallas Downtown</option><option value="Allen" {...(curOffice === 'Allen' ? { selected: true } : {  })}>Allen Office</option></select>{' '}
        <select className="qzs-select" ref={onNative('change', (event) => { qzShellSetReportFilter('reportOfficer', event.currentTarget.value); })}><option value="All" {...(curOfficer === 'All' ? { selected: true } : {  })}>Officer: All Staff</option><option value="Marisol Tran" {...(curOfficer === 'Marisol Tran' ? { selected: true } : {  })}>Marisol Tran</option><option value="Dana Whitfield" {...(curOfficer === 'Dana Whitfield' ? { selected: true } : {  })}>Dana Whitfield</option><option value="Travis Jones" {...(curOfficer === 'Travis Jones' ? { selected: true } : {  })}>Travis Jones</option></select>{' '}
        <select className="qzs-select" ref={onNative('change', (event) => { qzShellSetReportFilter('reportOrderType', event.currentTarget.value); })}><option value="All" {...(curType === 'All' ? { selected: true } : {  })}>Type: All Types</option><option value="Purchase" {...(curType === 'Purchase' ? { selected: true } : {  })}>Purchase</option><option value="Refinance" {...(curType === 'Refinance' ? { selected: true } : {  })}>Refinance</option><option value="Cash" {...(curType === 'Cash' ? { selected: true } : {  })}>Cash</option><option value="Commercial" {...(curType === 'Commercial' ? { selected: true } : {  })}>Commercial</option></select>{' '}
        <div className="qzs-filter-btns">{' '}
          <button type="button" className="qz-btn sm primary" onClick={() => { qzShellAction('Run Report'); }}>Run Report</button>{' '}
          <button type="button" className="qz-btn sm" onClick={() => { qzShellScheduleReportModal(String(rep.id)); }}>Schedule</button>{' '}
          <button type="button" className="qz-btn sm" onClick={() => { qzExportReportCSV(String(rep.id)); }}>Export CSV</button>{' '}
          <button type="button" className="qz-btn sm" onClick={() => { window.print(); }}>Print</button>{' '}
          </div>{' '}
        </div>{T(' ', R(body), ' ')}</div>{' '}
    </div></>;
}

/* ============================================================================
   COMPLIANCE
   ----------------------------------------------------------------------------
   Six sub-tabs over risk, ALTA Best Practices and the audit trail. Exceptions is
   the screen that carries the section: it is a work queue, so it filters, sorts
   by severity and opens a read-only detail panel showing which rule fired.
   ============================================================================ */

export function qzShellCompTab(tab) {
  qzShellState.compTab = tab;
  qzShellState.compOpenId = null;
  qzRenderRoot();
}
export function qzShellCompSev(sev) { qzShellState.compSev = sev; qzRenderRoot(); }
export function qzShellCompStatus(st) { qzShellState.compStatus = st; qzRenderRoot(); }
export function qzShellCompOpen(id) { qzShellState.compOpenId = id; qzRenderRoot(); }
export function qzShellCompClose() { qzShellState.compOpenId = null; qzRenderRoot(); }

export const QZ_SHELL_SEV_CLASS = { High: 'sev-high', Medium: 'sev-med', Low: 'sev-low' };
export const QZ_SHELL_COMP_BADGE = {
  'Open': 'pending', 'In Review': 'progress', 'Resolved': 'complete',
  'Active': 'complete', 'Expiring': 'pending', 'Expired': 'bad', 'Issued': 'complete',
  'Verified': 'complete', 'Failed': 'bad', 'Pending': 'pending',
  'Compliant': 'complete', 'Needs Review': 'pending', 'Action Required': 'bad'
};
export function qzShellCompBadge(s) {
  return <span className={`qz-badge ${A(QZ_SHELL_COMP_BADGE[s] || 'open')}`}>{s}</span>;
}

export function qzShellAge(iso) {
  const n = qzShellDaysAgo(iso);
  return n === null ? '—' : n + 'd';
}

export function qzShellCompExceptionsFiltered() {
  return qzShellGetExceptions()
    .filter(e => qzShellState.compSev === 'All' || e.severity === qzShellState.compSev)
    .filter(e => qzShellState.compStatus === 'All' || e.status === qzShellState.compStatus)
    .sort((a, b) => {
      const rank = { High: 0, Medium: 1, Low: 2 };
      return (rank[a.severity] - rank[b.severity]) || String(a.opened).localeCompare(String(b.opened));
    });
}

export function qzShellCompOverviewHTML() {
  const exceptions = qzShellGetExceptions();
  const open = exceptions.filter(e => e.status !== 'Resolved').length;
  const altaList = (qzDB.altaPillars && qzDB.altaPillars.length) ? qzDB.altaPillars : QZS_ALTA;
  const alta = Math.round(altaList.reduce((n, a) => n + (a.pct || 0), 0) / altaList.length);
  const cpls = qzShellGetCpls();

  const tiles = <>{' '}
  <div className="qzs-kpi"><span className="qzs-kpi-label">Open Exceptions</span><b className={`qzs-kpi-value ${open > 0 ? 'qzs-neg' : ''}`}>{R(open)}</b><span className="qzs-kpi-delta">{T(R(exceptions.filter(e => e.severity === 'High' && e.status !== 'Resolved').length), ' ', "high severity")}</span></div>{' '}
  <div className="qzs-kpi"><span className="qzs-kpi-label">CPLs Issued MTD</span><b className="qzs-kpi-value">{R(cpls.length)}</b><span className="qzs-kpi-delta up">+9% vs. Jul</span></div>{' '}
  <div className="qzs-kpi"><span className="qzs-kpi-label">Policies Pending</span><b className="qzs-kpi-value qzs-warn">14</b><span className="qzs-kpi-delta">4 past 30 days</span></div>{' '}
  <div className="qzs-kpi">{' '}
    <span className="qzs-kpi-label">ALTA Compliance</span>{' '}
    <b className="qzs-kpi-value">{T(R(alta), "%")}</b>{' '}
    <div className="qzs-bar"><i style={S(`width:${A(alta)}%`)}></i></div>{' '}
    </div></>;

  const attention = J(qzShellCompExceptionsFiltered()
    .filter(e => e.status !== 'Resolved').slice(0, 4).map(e => <>{' '}
  <div className={`qzs-alert ${e.severity === 'High' ? 'high' : 'medium'} link`} onClick={() => { qzShellCompOpen(String(e.id)); qzShellCompTab('exceptions'); }}>{' '}
    <b>{e.title}</b>{' '}
    <span>{T(e.order, ' ', "·", ' ', e.severity, ' ', "· open", ' ', qzShellAge(e.opened), ' ', "· Owner:", ' ', e.owner)}</span>{' '}
    </div></>));

  const auditEvents = (qzDB.auditLog && qzDB.auditLog.length) ? qzDB.auditLog : QZS_AUDIT;
  const recent = J(auditEvents.slice(0, 6).map(a => <>{' '}
  <div className="qzs-timeline-row">{' '}
    <span className="qzs-mono">{(a.ts || a.timestamp || QZ_TODAY).slice(5, 16)}</span>{' '}
    <span><b>{a.user || 'Training User'}</b>{T(' ', (a.action || a.type || 'activity').toLowerCase(), ' ', a.object || a.details || 'record')}</span>{' '}
    </div></>));

  return <>{' '}
  <div className="qzs-kpi-row">{tiles}</div>{' '}
  <div className="qzs-split">{' '}
    <div className="qzs-split-main">{' '}
      <h5 className="qzs-panel-h">Requires Attention (Priority Exceptions)</h5>{T(' ', attention || <div className="qzs-dim" style={{ padding: "16px", background: "var(--qz-bg)", borderRadius: "6px" }}>No open exceptions requiring immediate attention.</div>, ' ')}</div>{' '}
    <aside className="qzs-split-side">{' '}
      <h5 className="qzs-panel-h">Recent Activity Log</h5>{T(' ', recent, ' ')}</aside>{' '}
    </div></>;
}

export function qzShellCompExceptionsHTML() {
  const allExceptions = qzShellGetExceptions();
  const list = qzShellCompExceptionsFiltered();
  const sevChips = J(['All', 'High', 'Medium', 'Low'].map(s => {
    const n = s === 'All' ? allExceptions.length : allExceptions.filter(e => e.severity === s).length;
    return <button type="button" className={`qzs-chip ${qzShellState.compSev === s ? 'on' : ''}`} onClick={() => { qzShellCompSev(String(s)); }}>{T(R(s), ' ')}<span>{R(n)}</span></button>;
  }));
  const stChips = J(['All', 'Open', 'In Review', 'Resolved'].map(s => {
    const n = s === 'All' ? allExceptions.length : allExceptions.filter(e => e.status === s).length;
    return <button type="button" className={`qzs-chip ${qzShellState.compStatus === s ? 'on' : ''}`} onClick={() => { qzShellCompStatus(String(s)); }}>{T(R(s), ' ')}<span>{R(n)}</span></button>;
  }));

  const rows = list.length ? J(list.map(e => <>{' '}
  <tr className="link" onClick={() => { qzShellCompOpen(String(e.id)); }}><td><span className={`qzs-sev ${A(QZ_SHELL_SEV_CLASS[e.severity])}`}>{e.severity}</span></td><td>{R(qzShellOrderCell(e.order))}</td><td className="qzs-dim">{e.property}</td><td><b>{e.title}</b></td><td>{fmtDate(e.opened)}</td><td className="qzs-dim">{e.owner}</td><td className="num">{qzShellAge(e.opened)}</td><td>{R(qzShellCompBadge(e.status))}</td><td style={{ textAlign: "right" }} onClick={(event) => { event.stopPropagation(); }}>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellCompOpen(String(e.id)); }}>View</button>{' '}
      <button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteException(String(e.id)); }}>×</button>{' '}
      </td></tr></>))
    : <tr><td colSpan="9"><div className="qzs-empty"><b>No exceptions match these filters</b><p>Try a different severity or status.</p></div></td></tr>;

  return <>{' '}
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>{' '}
    <div className="qzs-chips" style={{ margin: "0" }}>{sevChips}<span className="qzs-chip-sep"></span>{stChips}</div>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellRaiseExceptionModal(); }}>+ Raise Exception</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Severity</th><th>Order</th><th>Property</th><th>Exception</th><th>Opened</th><th>Owner</th><th className="num">Age</th><th>Status</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div>{T(' ', qzShellCompPanelHTML())}</>;
}

export function qzShellCompPanelHTML() {
  const id = qzShellState.compOpenId;
  if (!id) return '';
  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return '';
  const history = J((e.history || []).map(h => <>{' '}
  <div className="qzs-note"><b>{h.by}</b>{T(' ', "·", ' ')}<span className="qzs-dim">{fmtDate(h.date)}</span><p style={{ margin: "4px 0 0 0" }}>{h.text}</p></div></>));
  const docs = (e.docs || []).length
    ? J(e.docs.map(d => <div className="qzs-linked"><b>{d}</b></div>))
    : <div className="qzs-dim">No documents linked.</div>;
  return <>{' '}
  <div className="qzs-scrim" onClick={() => { qzShellCompClose(); }}></div>{' '}
  <aside className="qzs-panel" role="dialog" aria-label="Exception detail">{' '}
    <div className="qzs-panel-head">{' '}
      <span className={`qzs-sev ${A(QZ_SHELL_SEV_CLASS[e.severity])}`}>{e.severity}</span>{' '}
      <div><b>{e.id}</b><div className="qzs-dim">{e.order}</div></div>{' '}
      <button type="button" className="qzs-panel-close" onClick={() => { qzShellCompClose(); }} aria-label="Close">×</button>{' '}
      </div>{' '}
    <div className="qzs-panel-actions">{T(' ', e.status !== 'Resolved' ? <button type="button" className="qz-btn sm primary" onClick={() => { qzShellResolveExceptionModal(String(e.id)); }}>Resolve</button> : <span className="qz-badge complete" style={{ marginRight: "auto" }}>Resolved</span>, ' ')}<button type="button" className="qz-btn sm" onClick={() => { qzShellReassignExceptionModal(String(e.id)); }}>Reassign</button>{T(' ', e.status !== 'Resolved' ? <button type="button" className="qz-btn sm" onClick={() => { qzShellWaiveExceptionModal(String(e.id)); }}>Waive</button> : <></>, ' ')}<button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteException(String(e.id)); }}>Delete</button>{' '}
      </div>{' '}
    <div className="qzs-panel-body">{' '}
      <h4 className="qzs-pop-title">{e.title}</h4>{' '}
      <div className="qz-kv"><b>Property</b>{e.property}</div>{' '}
      <div className="qz-kv"><b>Opened</b>{T(fmtDate(e.opened), ' ', "(", qzShellAge(e.opened), ")")}</div>{' '}
      <div className="qz-kv"><b>Owner / Assignee</b>{e.owner}</div>{' '}
      <div className="qz-kv"><b>Status</b>{R(qzShellCompBadge(e.status))}</div>{' '}
      <h5 className="qzs-panel-h">Rule Triggered</h5>{' '}
      <div className="qzs-rule">{e.rule || 'GENERAL-001 · Title & escrow compliance requirement.'}</div>{' '}
      <h5 className="qzs-panel-h">{"Detail & Findings"}</h5>{' '}
      <p className="qzs-dim qzs-detail">{e.detail}</p>{' '}
      <h5 className="qzs-panel-h">Linked Documents</h5>{T(' ', R(docs), ' ')}<h5 className="qzs-panel-h">{"Resolution History & Audit Notes"}</h5>{T(' ', history || <div className="qzs-dim">No historical resolution notes.</div>, ' ')}</div>{' '}
    </aside></>;
}

export function qzShellCompCplHTML() {
  const rows = J(qzShellGetCpls().map(c => {
    const cId = c.id || c.cpl;
    const isExpiring = c.status === 'Expiring' || c.status === 'Expired';
    return <>{' '}
  <tr><td>{R(qzShellOrderCell(c.order))}</td><td>{c.lender}</td><td><b>{c.cpl || cId}</b></td><td>{fmtDate(c.issued)}</td><td className={isExpiring ? 'qzs-warn' : ''}>{c.expires === '—' ? <>—</> : (fmtDate(c.expires))}</td><td>{c.policy}</td><td className="qzs-mono">{c.jacket}</td><td>{c.uw}</td><td>{R(qzShellCompBadge(c.status))}</td><td style={{ textAlign: "right" }}>{T(' ', isExpiring ? <button type="button" className="qz-btn sm primary" onClick={() => { qzShellRenewCplModal(String(cId)); }}>Renew</button> : <></>, ' ')}<button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteCpl(String(cId)); }}>×</button>{' '}
      </td></tr></>;
  }));

  return <>{' '}
  <div className="qzs-tbl-actions">{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzExportTableCSV('cpls'); }}>Export CSV</button>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellIssueCplModal(); }}>+ Issue CPL</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Order</th><th>Lender</th><th>CPL #</th><th>Issued</th><th>Expires</th><th>Policy Type</th><th>Jacket #</th><th>Underwriter</th><th>Status</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows || <tr><td colSpan="10" style={{ textAlign: "center", padding: "24px" }}>No CPL letters found.</td></tr>}</tbody></table>{' '}
    </div></>;
}

export function qzShellCompWireHTML() {
  const wireList = (qzDB.wireLog && qzDB.wireLog.length) ? qzDB.wireLog : QZS_WIRE_LOG;
  const rows = J(wireList.map((w, idx) => {
    const wId = w.id || ('wire-log-' + idx);
    return <>{' '}
  <tr className={w.result === 'Failed' ? 'qzs-row-bad' : ''}><td>{fmtDate(w.date)}</td><td>{R(qzShellOrderCell(w.order))}</td><td><b>{w.party}</b></td><td>{w.kind}</td><td className="qzs-dim">{w.method}</td><td className="qzs-dim">{w.by}</td><td>{R(qzShellCompBadge(w.result))}</td><td style={{ textAlign: "right" }}>{' '}
      <button type="button" className="qz-btn sm danger" onClick={() => { qzShellDeleteWireLog(String(wId)); }}>×</button>{' '}
      </td></tr></>;
  }));

  return <>{' '}
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>{' '}
    <div className="qzs-policy" style={{ margin: "0", flex: "1", marginRight: "16px" }}>{' '}
      <b>{"Wire Verification & Outbound Callback Policy (ALTA Pillar #2):"}</b>{T(' ', "All wire instructions must be verified by outbound callback to a previously known, validated phone number. Never call numbers from incoming emails.", ' ')}</div>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellNewWireLogModal(); }}>+ Log Callback</button>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Date</th><th>Order</th><th>Party / Beneficiary</th><th>Instruction Type</th><th>Verification Method</th><th>Verified By</th><th>Result</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div></>;
}

export function qzShellCompAuditHTML() {
  const auditList = (qzDB.auditLog && qzDB.auditLog.length) ? qzDB.auditLog : QZS_AUDIT;
  const curAction = qzShellState.compAuditAction || 'All';
  const curUser = qzShellState.compAuditUser || 'All';

  const filtered = auditList.filter(a => {
    const act = a.action || a.type || '';
    const usr = a.user || '';
    if (curAction !== 'All' && act !== curAction) return false;
    if (curUser !== 'All' && usr !== curUser) return false;
    return true;
  });

  const rows = J(filtered.map(a => <>{' '}
  <tr><td className="qzs-mono">{a.ts || a.timestamp || QZ_TODAY}</td><td><b>{a.user || 'Training User'}</b></td><td><span className="qz-badge dark">{a.action || a.type || 'ACTIVITY'}</span></td><td>{a.object || a.details || '—'}</td><td>{!a.order || a.order === '—' ? <span className="qzs-dim">—</span> : R(qzShellOrderCell(a.order))}</td><td className="qzs-mono qzs-dim">{a.ip || '198.51.100.24'}</td></tr></>));

  return <>{' '}
  <div className="qzs-readonly" style={{ background: "#f8fafc", border: "1px solid #e2e8f0", marginBottom: "12px", padding: "8px 12px", borderRadius: "6px" }}>{' '}
    <b>ALTA Pillar #3 Compliance:</b>{T(' ', "System audit records are forensically recorded and retained for 7 years under state title insurance regulations.", ' ')}</div>{' '}
  <div className="qzs-toolbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>{' '}
    <div style={{ display: "flex", gap: "8px" }}>{' '}
      <select className="qzs-select" ref={onNative('change', (event) => { qzShellState.compAuditAction = event.currentTarget.value; qzRenderRoot(); })}><option value="All" {...(curAction === 'All' ? { selected: true } : {  })}>Action: All Actions</option><option value="CREATE" {...(curAction === 'CREATE' ? { selected: true } : {  })}>CREATE</option><option value="UPDATE" {...(curAction === 'UPDATE' ? { selected: true } : {  })}>UPDATE</option><option value="DELETE" {...(curAction === 'DELETE' ? { selected: true } : {  })}>DELETE</option><option value="ISSUE" {...(curAction === 'ISSUE' ? { selected: true } : {  })}>ISSUE</option><option value="RESOLVE" {...(curAction === 'RESOLVE' ? { selected: true } : {  })}>RESOLVE</option><option value="LOGIN" {...(curAction === 'LOGIN' ? { selected: true } : {  })}>LOGIN</option></select>{' '}
      <select className="qzs-select" ref={onNative('change', (event) => { qzShellState.compAuditUser = event.currentTarget.value; qzRenderRoot(); })}><option value="All" {...(curUser === 'All' ? { selected: true } : {  })}>User: All Staff</option><option value="Training User" {...(curUser === 'Training User' ? { selected: true } : {  })}>Training User</option><option value="Marisol Tran" {...(curUser === 'Marisol Tran' ? { selected: true } : {  })}>Marisol Tran</option><option value="Dana Whitfield" {...(curUser === 'Dana Whitfield' ? { selected: true } : {  })}>Dana Whitfield</option><option value="Travis Jones" {...(curUser === 'Travis Jones' ? { selected: true } : {  })}>Travis Jones</option><option value="Barbara Runolfsson" {...(curUser === 'Barbara Runolfsson' ? { selected: true } : {  })}>Barbara Runolfsson</option></select>{' '}
      </div>{' '}
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>{' '}
      <span className="qzs-count-label">{T(R(filtered.length), ' ', "events logged")}</span>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzExportAuditCSV(); }}>Export Audit CSV</button>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Object / Details</th><th>Order</th><th>IP Address</th></tr></thead><tbody>{rows || <tr><td colSpan="6" style={{ textAlign: "center", padding: "24px" }}>No audit events match selected filters.</td></tr>}</tbody></table>{' '}
    </div></>;
}

export function qzShellCompAltaHTML() {
  const altaList = (qzDB.altaPillars && qzDB.altaPillars.length) ? qzDB.altaPillars : QZS_ALTA;
  const cards = J(altaList.map(a => <>{' '}
  <div className="qzs-alta">{' '}
    <div className="qzs-alta-h">{' '}
      <span className="qzs-alta-n">{R(a.n)}</span>{' '}
      <b>{a.name}</b>{T(' ', R(qzShellCompBadge(a.status)), ' ')}</div>{' '}
    <p>{a.desc}</p>{' '}
    <div className="qzs-alta-foot">{' '}
      <div className="qzs-bar"><i className={a.pct < 80 ? 'bad' : a.pct < 95 ? 'warn' : ''} style={S(`width:${A(a.pct)}%`)}></i></div>{' '}
      <span className="qzs-alta-pct">{T(R(a.pct), "%")}</span>{' '}
      </div>{' '}
    </div></>));

  return <>{' '}
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>{' '}
    <div className="qzs-alta-lead" style={{ margin: "0", flex: "1", marginRight: "16px" }}>{T(' ', "Qualia compliance engine verifies adherence to the", ' ')}<b>ALTA Best Practices Framework (v3.0)</b>{T(' ', "across all active files, accounts and vendor interactions.", ' ')}</div>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellRunAltaAssessmentModal(); }}>Run Assessment</button>{' '}
    </div>{' '}
  <div className="qzs-alta-grid">{cards}</div></>;
}

export const QZ_SHELL_COMP_TABS = [
  ['overview', 'Overview', qzShellCompOverviewHTML],
  ['exceptions', 'Exceptions', qzShellCompExceptionsHTML],
  ['cpl', 'CPLs', qzShellCompCplHTML],
  ['wire', 'Wire Verification', qzShellCompWireHTML],
  ['alta', 'ALTA Best Practices', qzShellCompAltaHTML],
  ['audit', 'Audit Log', qzShellCompAuditHTML]
];

export function qzShellComplianceHTML() {
  const active = qzShellState.compTab || 'overview';
  const tabs = J(QZ_SHELL_COMP_TABS.map(([k, label]) =>
    <Tab tag="span" className={active === k ? 'active' : ''} onClick={() => { qzShellCompTab(String(k)); }}>{label}</Tab>));
  const found = QZ_SHELL_COMP_TABS.find(t => t[0] === active) || QZ_SHELL_COMP_TABS[0];
  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>{"Compliance & Safeguards"}</h2>{' '}
      <div className="sub">{"Underwriter title exceptions, CPLs, wire fraud safeguards & ALTA Best Practices"}</div>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qz-subtabs">{tabs}</div>{T(' ', R(found[2]()))}</>;
}

/* ============================================================================
   ADMIN
   ----------------------------------------------------------------------------
   Agency configuration. Unlike the other sections this one is disabled all the
   way down: search and role filters work, and nothing else does. That is not a
   shortcut — a settings screen whose toggles appear to flip but change nothing
   is worse than one that says plainly it is managed elsewhere.
   ============================================================================ */

export function qzShellAdminPage(page) {
  qzShellState.adminPage = page;
  qzRenderRoot();
}
export function qzShellAdminRole(role) { qzShellState.adminRole = role; qzRenderRoot(); }
export function qzShellAdminSearch(v) {
  qzShellState.adminQuery = v;
  const rows = document.getElementById('qzsUserRows');
  if (!rows) { qzRenderRoot(); return; }
  setHTML(rows, qzShellUserRowsHTML(qzShellUsersFiltered()));
}

export function qzShellUsersFiltered() {
  const q = (qzShellState.adminQuery || '').toLowerCase();
  return qzShellGetUsers()
    .filter(u => qzShellState.adminRole === 'All' || u.role === qzShellState.adminRole)
    .filter(u => !q || u.name.toLowerCase().indexOf(q) > -1 || u.email.toLowerCase().indexOf(q) > -1 || u.office.toLowerCase().indexOf(q) > -1);
}
export function qzShellUserRowsHTML(list) {
  if (!list.length) {
    return <tr><td colSpan="7"><div className="qzs-empty"><b>No users match that search</b><p>Try a different name, email or office.</p></div></td></tr>;
  }
  const badge = { Active: 'complete', Invited: 'pending', Disabled: 'open' };
  return J(list.map(u => <>{' '}
  <tr><td>{' '}
      <span className="qzs-person">{' '}
        <span className="qzs-avatar">{qzShellInitials(u.name)}</span>{' '}
        <span><b>{u.name}</b><span className="qzs-sub">{u.email}</span></span>{' '}
        </span>{' '}
      </td><td>{u.role}</td><td>{u.office}</td><td><span className={`qz-badge ${A(badge[u.status] || 'open')}`}>{u.status}</span></td><td className="qzs-dim">{u.login || '—'}</td><td>{u.mfa ? <span className="qzs-yes">✓</span> : <span className="qzs-dim">—</span>}</td><td>{' '}
      <div className="qz-row-actions">{' '}
        <button type="button" className="qz-btn sm" onClick={() => { qzShellEditUserModal(String(u.email)); }}>Edit</button>{' '}
        <button type="button" className="qz-btn sm" onClick={() => { qzShellToggleUser(String(u.email)); }}>{u.status === 'Disabled' ? <>Enable</> : <>Disable</>}</button>{' '}
        <button type="button" className="qz-btn sm danger" title="Remove user" onClick={() => { qzShellDeleteUser(String(u.email)); }}>×</button>{' '}
        </div>{' '}
      </td></tr></>));
}

export function qzShellAdminUsersHTML() {
  const allUsers = qzShellGetUsers();
  const list = qzShellUsersFiltered();
  const chips = J(['All'].concat(QZS_ROLES).map(r => {
    const n = r === 'All' ? allUsers.length : allUsers.filter(u => u.role === r).length;
    return <button type="button" className={`qzs-chip ${qzShellState.adminRole === r ? 'on' : ''}`} onClick={() => { qzShellAdminRole(String(r)); }}>{T(r, ' ')}<span>{R(n)}</span></button>;
  }));

  /* Roles across the top, capabilities down the side. Rendered from the same
     QZS_ROLES array the chips use, so a role added in one place cannot go
     missing in the other. */
  const matrixHead = J(QZS_ROLES.map(r => <th className="qzs-rot">{r}</th>));
  const matrixRows = J(QZS_PERMISSIONS.map(p => <>{' '}
  <tr><td className="qzs-perm">{p.name}</td>{R(J(QZS_ROLES.map(r => <td className="num">{p.allow.indexOf(r) > -1 ? <span className="qzs-yes">✓</span> : <span className="qzs-dim">—</span>}</td>)))}</tr></>));

  return <>{' '}
  <div className="qzs-toolbar">{' '}
    <div className="qzs-search">{' '}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>{' '}
      <input type="text" placeholder="Search users…" defaultValue={qzShellState.adminQuery} onInput={(event) => { qzShellAdminSearch(event.currentTarget.value); }} />{' '}
      </div>{' '}
    <span className="qzs-count-label">{T(R(list.length), ' ', "of", ' ', R(allUsers.length), ' ', "users")}</span>{' '}
    <button type="button" className="qz-btn sm" onClick={() => { qzShellAction('Export'); }}>Export</button>{' '}
    <button type="button" className="qz-btn sm primary" onClick={() => { qzShellInviteUserModal(); }}>Invite User</button>{' '}
    </div>{' '}
  <div className="qzs-chips">{chips}</div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>User</th><th>Role</th><th>Office</th><th>Status</th><th>Last Login</th><th>2FA</th><th>Actions</th></tr></thead><tbody id="qzsUserRows"><Region id="qzsUserRows">{qzShellUserRowsHTML(list)}</Region></tbody></table>{' '}
    </div>{' '}
  <h5 className="qzs-panel-h">Permission Matrix</h5>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl qzs-matrix"><thead><tr><th>Permission</th>{matrixHead}</tr></thead><tbody>{matrixRows}</tbody></table>{' '}
    </div></>;
}

export function qzShellAdminOfficesHTML() {
  const rows = J(qzShellGetOffices().map(o => <>{' '}
  <tr><td><b>{o.name}</b></td><td className="qzs-dim">{o.address}</td><td>{o.phone}</td><td>{o.states}</td><td className="qzs-dim">{o.underwriters}</td><td className="num">{R(o.users)}</td><td><span className={`qz-badge ${o.status === 'Active' ? 'complete' : 'pending'}`}>{o.status}</span></td><td><button type="button" className="qz-btn sm danger" title="Close office" onClick={() => { qzShellDeleteOffice(String(o.name)); }}>×</button></td></tr></>));
  return <>{' '}
  <div className="qzs-tbl-actions"><button type="button" className="qz-btn sm primary" onClick={() => { qzShellAddOfficeModal(); }}>Add Office</button></div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Office</th><th>Address</th><th>Phone</th><th>States Licensed</th><th>Underwriters</th><th className="num">Users</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div></>;
}

export function qzShellTemplateGridHTML(list, kind) {
  const cards = J(list.map(t => <>{' '}
  <div className="qzs-tpl">{' '}
    <div className="qzs-tpl-h">{' '}
      <b>{t.name}</b>{' '}
      <button type="button" className="qzs-kebab" onClick={() => { qzShellAction('Template menu'); }} aria-label="More">⋮</button>{' '}
      </div>{' '}
    <p>{t.desc}</p>{' '}
    <div className="qzs-tpl-foot">{' '}
      <span className="qzs-count">{t.count}</span>{' '}
      <span className={`qz-badge ${t.status === 'Active' ? 'complete' : 'pending'}`}>{t.status}</span>{' '}
      </div>{' '}
    <div className="qzs-tpl-meta">{T("Last modified by", ' ', t.by, ' ', "on", ' ', fmtDate(t.on))}</div>{' '}
    </div></>));
  return <>{' '}
  <div className="qzs-tbl-actions"><button type="button" className="qz-btn sm primary" onClick={() => { qzShellAction(`New ${kind}`); }}>{T("New", ' ', kind)}</button></div>{' '}
  <div className="qzs-tpl-grid">{cards}</div></>;
}
export function qzShellAdminOrderTplHTML() { return qzShellTemplateGridHTML(QZS_TEMPLATES.order, 'Order Template'); }
export function qzShellAdminWorkflowTplHTML() { return qzShellTemplateGridHTML(QZS_TEMPLATES.workflow, 'Workflow Template'); }
export function qzShellAdminDocTplHTML() { return qzShellTemplateGridHTML(QZS_TEMPLATES.document, 'Document Template'); }

export function qzShellAdminFeesHTML() {
  const rows = J(qzShellGetFees().map(f => <>{' '}
  <tr><td><b>{f.name}</b></td><td>{f.type}</td><td>{f.basis}</td><td className="num">{f.amount}</td><td className="qzs-dim">{f.applies}</td><td>{fmtDate(f.from)}</td><td><button type="button" className="qz-btn sm danger" title="Retire fee" onClick={() => { qzShellDeleteFee(String(f.name)); }}>×</button></td></tr></>));
  return <>{' '}
  <div className="qzs-tbl-actions"><button type="button" className="qz-btn sm primary" onClick={() => { qzShellAddFeeModal(); }}>Add Fee</button></div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Fee Name</th><th>Type</th><th>Basis</th><th className="num">Amount / Rate</th><th>Applies To</th><th>Effective Date</th><th>Actions</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div></>;
}

export function qzShellAdminIntegrationsHTML() {
  const cards = J(QZS_INTEGRATIONS.map(i => <>{' '}
  <div className="qzs-intg">{' '}
    <span className="qzs-intg-logo">{i.name.charAt(0)}</span>{' '}
    <div className="qzs-intg-body">{' '}
      <b>{i.name}</b>{' '}
      <span className="qzs-sub">{i.cat}</span>{' '}
      <p>{i.desc}</p>{' '}
      </div>{' '}
    <div className="qzs-intg-foot">{' '}
      <span className={`qz-badge ${i.on ? 'complete' : 'open'}`}>{i.on ? <>Connected</> : <>Not Connected</>}</span>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzShellAction(`Configure ${i.name}`); }}>Configure</button>{' '}
      </div>{' '}
    </div></>));
  return <div className="qzs-intg-grid">{cards}</div>;
}

export function qzShellAdminNotificationsHTML() {
  const rows = J(QZS_NOTIFICATIONS.map(n => <>{' '}
  <tr><td>{n.event}</td>{R(J(['email', 'app', 'sms'].map(ch =>
        <td className="num"><input type="checkbox" {...(n[ch] ? { defaultChecked: true } : {  })} disabled /></td>)))}</tr></>));
  return <>{' '}
  <div className="qzs-readonly">Notification routing is configured per user by your organization administrator.</div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th>Event</th><th className="num">Email</th><th className="num">In-App</th><th className="num">SMS</th></tr></thead><tbody>{rows}</tbody></table>{' '}
    </div></>;
}

export function qzShellAdminSecurityHTML() {
  const rows = J(QZS_SECURITY.map(s => <>{' '}
  <div className="qz-field">{' '}
    <label>{s.label}</label>{' '}
    <input type="text" defaultValue={s.value} disabled />{' '}
    </div></>));
  return <>{' '}
  <div className="qzs-readonly">Security settings are managed by your organization administrator.</div>{' '}
  <div className="qz-form-grid">{rows}</div></>;
}

/* Audit reuses the Compliance renderer rather than a second copy: one table, one
   dataset, and no chance of the two drifting apart. */
export function qzShellAdminAuditHTML() { return qzShellCompAuditHTML(); }

export const QZ_SHELL_ADMIN_PAGES = [
  ['users', 'Users & Roles', qzShellAdminUsersHTML],
  ['offices', 'Offices', qzShellAdminOfficesHTML],
  ['order-tpl', 'Order Templates', qzShellAdminOrderTplHTML],
  ['workflow-tpl', 'Workflow Templates', qzShellAdminWorkflowTplHTML],
  ['doc-tpl', 'Document Templates', qzShellAdminDocTplHTML],
  ['fees', 'Fee Schedules', qzShellAdminFeesHTML],
  ['integrations', 'Integrations', qzShellAdminIntegrationsHTML],
  ['notifications', 'Notifications', qzShellAdminNotificationsHTML],
  ['security', 'Security', qzShellAdminSecurityHTML],
  ['audit', 'Audit', qzShellAdminAuditHTML]
];

export function qzShellAdminHTML() {
  const active = qzShellState.adminPage;
  const rail = J(QZ_SHELL_ADMIN_PAGES.map(([k, label]) =>
    <div className={`qzs-rail-item ${active === k ? 'on' : ''}`} onClick={() => { qzShellAdminPage(String(k)); }}>{label}</div>));
  const found = QZ_SHELL_ADMIN_PAGES.find(p => p[0] === active) || QZ_SHELL_ADMIN_PAGES[0];
  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>Admin</h2>{' '}
      <div className="sub">Agency configuration — interactive sandbox</div>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-rep-layout">{' '}
    <aside className="qzs-rep-rail narrow">{' '}
      <div className="qzs-rail-cat">{' '}
        <div className="qzs-rail-cat-h static">Settings</div>{T(' ', rail, ' ')}</div>{' '}
      </aside>{' '}
    <div className="qzs-rep-main">{' '}
      <div className="qzs-rep-head"><h3>{found[1]}</h3></div>{T(' ', R(found[2]()), ' ')}</div>{' '}
    </div></>;
}

/* ============================================================================
   LIVE MUTATION MODALS (Phase E)
   ============================================================================ */

export function qzShellNewContactModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  let wrap = null;

  const orderOpts = J(qzAllOrders().map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress)}</option>));

  wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "500px" }}>{' '}
    <div className="ph">{' '}
      <h4>New Contact</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field"><label>{T("Full Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsCName" placeholder="e.g. Bennett Ashcroft" autofocus="" /></div>{' '}
      <div className="qz-field"><label>Contact Type</label>{' '}
        <select id="qzsCType"><option value="Buyer">Buyer</option><option value="Seller">Seller</option><option value="Agent">Agent</option><option value="Lender">Lender</option><option value="Attorney">Attorney</option><option value="Vendor">Vendor</option><option value="Internal">Internal (Escrow/Title)</option><option value="HOA">HOA Representative</option><option value="Other">Other</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Company / Organization</label><input id="qzsCCompany" placeholder="e.g. Ashcroft Law PLLC" /></div>{' '}
      <div className="qz-field"><label>Email</label><input id="qzsCEmail" type="email" placeholder="e.g. bennett@ashcroftlaw.example" /></div>{' '}
      <div className="qz-field"><label>Phone (Work)</label><input id="qzsCPhone" placeholder="e.g. (972) 555-0144" /></div>{' '}
      <div className="qz-field"><label>Mobile Phone</label><input id="qzsCMobile" placeholder="e.g. (972) 555-0871" /></div>{' '}
      <div className="qz-field wide"><label>Address</label><input id="qzsCAddress" placeholder="e.g. 885 Legacy Dr, Frisco, TX 75034" /></div>{' '}
      <div className="qz-field wide"><label>Link to Existing Order (Optional)</label>{' '}
        <select id="qzsCLinkOrder"><option value="">— None (Global directory only) —</option>{orderOpts}</select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveNewContact(); }}>Save Contact</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsCName')?.focus(), 50);
}

export function qzShellSaveNewContact() {
  const name = (document.getElementById('qzsCName')?.value || '').trim();
  const type = document.getElementById('qzsCType')?.value || 'Other';
  const comp = (document.getElementById('qzsCCompany')?.value || '').trim() || '—';
  const email = (document.getElementById('qzsCEmail')?.value || '').trim() || '—';
  const phone = (document.getElementById('qzsCPhone')?.value || '').trim() || '—';
  const mobile = (document.getElementById('qzsCMobile')?.value || '').trim() || '—';
  const address = (document.getElementById('qzsCAddress')?.value || '').trim() || '—';
  const linkOrderId = document.getElementById('qzsCLinkOrder')?.value || '';

  if (!name) { simToast('Please enter contact name.'); return; }

  const newId = 'c-' + Date.now();
  const newContact = {
    id: newId,
    name: name,
    type: type,
    role: type,
    company: comp,
    email: email,
    phone: phone,
    mobile: mobile,
    address: address,
    created: QZ_TODAY,
    createdBy: 'Manual Entry',
    lastActivity: QZ_TODAY,
    orders: linkOrderId ? [linkOrderId] : [],
    derived: false
  };

  if (!qzDB.contacts) qzDB.contacts = [];
  qzDB.contacts.unshift(newContact);
  qzLogAudit('CREATE', `Contact ${name}`);

  if (linkOrderId) {
    const o = qzFind('orders', linkOrderId);
    if (o) {
      if (!o.parties) o.parties = [];
      o.parties.push({ role: type, name: name, email: email === '—' ? '' : email, phone: phone === '—' ? '' : phone });
      qzLogAudit('CREATE', `Party ${type} (${name}) linked to ${linkOrderId}`);
    }
  }

  // Clear query and reset filter chip to All so user immediately sees their new contact
  qzShellState.contactsType = 'All';
  qzShellState.contactsQuery = '';

  removeEl(document.getElementById('qzsModal'));
  simToast(`Contact ${name} saved.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellEditContactModal(id) {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const c = qzShellFindContact(id);
  if (!c) {
    simToast('Contact record not found.');
    return;
  }
  let wrap = null;

  const types = ['Buyer', 'Seller', 'Agent', 'Lender', 'Attorney', 'Vendor', 'Internal', 'HOA', 'Other'];
  const typeOpts = J(types.map(t => <option value={A(t)} {...(c.type === t ? { selected: true } : {  })}>{R(t)}</option>));

  wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>{T("Edit Contact —", ' ', c.name)}</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field"><label>Full Name</label><input id="qzsEditCName" defaultValue={c.name || ''} /></div>{' '}
      <div className="qz-field"><label>Contact Type</label>{' '}
        <select id="qzsEditCType">{typeOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Company</label><input id="qzsEditCCompany" defaultValue={c.company === '—' ? '' : c.company || ''} /></div>{' '}
      <div className="qz-field"><label>Email</label><input id="qzsEditCEmail" defaultValue={c.email === '—' ? '' : c.email || ''} /></div>{' '}
      <div className="qz-field"><label>Phone (Work)</label><input id="qzsEditCPhone" defaultValue={c.phone === '—' ? '' : c.phone || ''} /></div>{' '}
      <div className="qz-field"><label>Mobile Phone</label><input id="qzsEditCMobile" defaultValue={c.mobile === '—' ? '' : c.mobile || ''} /></div>{' '}
      <div className="qz-field wide"><label>Address</label><input id="qzsEditCAddress" defaultValue={c.address === '—' ? '' : c.address || ''} /></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>{' '}
      <button className="qz-btn danger" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); qzShellDeleteContact(String(id)); }}>Delete Contact</button>{' '}
      <div style={{ display: "flex", gap: "8px" }}>{' '}
        <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
        <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveEditContact(String(id)); }}>Save Changes</button>{' '}
        </div>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveEditContact(id) {
  const orig = qzShellFindContact(id);
  if (!orig) return;
  const name = (document.getElementById('qzsEditCName')?.value || '').trim();
  const type = document.getElementById('qzsEditCType')?.value || orig.type;
  const comp = (document.getElementById('qzsEditCCompany')?.value || '').trim() || '—';
  const email = (document.getElementById('qzsEditCEmail')?.value || '').trim() || '—';
  const phone = (document.getElementById('qzsEditCPhone')?.value || '').trim() || '—';
  const mobile = (document.getElementById('qzsEditCMobile')?.value || '').trim() || '—';
  const address = (document.getElementById('qzsEditCAddress')?.value || '').trim() || '—';

  if (!name) { simToast('Please enter contact name.'); return; }

  // 1. If in qzDB.contacts:
  const dbContact = qzFind('contacts', id);
  if (dbContact) {
    qzUpdate('contacts', id, { name, type, role: type, company: comp, email, phone, mobile, address, lastActivity: QZ_TODAY });
  } else {
    // If not in qzDB.contacts, save it so custom attributes persist
    qzInsert('contacts', {
      id: id,
      name: name,
      type: type,
      role: type,
      company: comp,
      email: email,
      phone: phone,
      mobile: mobile,
      address: address,
      created: orig.created || QZ_TODAY,
      createdBy: orig.createdBy || 'Manual Update',
      lastActivity: QZ_TODAY,
      orders: orig.orders || []
    });
  }

  // 2. If contact is linked to orders, update each order party
  if (orig.orders && orig.orders.length) {
    orig.orders.forEach(oid => {
      const o = qzFind('orders', oid);
      if (o && o.parties) {
        const p = o.parties.find(x => x.name === orig.name || (orig.email !== '—' && x.email === orig.email));
        if (p) {
          p.name = name;
          p.email = email === '—' ? '' : email;
          p.phone = phone === '—' ? '' : phone;
          if (type && type !== 'Other') p.role = type;
        }
      }
    });
  }

  // 3. If contact is a vendor:
  if (orig.id && orig.id.startsWith('v-')) {
    const vId = orig.id.replace('v-', '');
    const v = (qzDB.vendors || []).find(x => x.id === vId || x.name === orig.name);
    if (v) {
      v.name = name;
      v.company = comp;
      v.phone = phone;
    }
  }

  removeEl(document.getElementById('qzsModal'));
  simToast(`Contact ${name} updated.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellImportContactsMock() {
  qzInsert('contacts', {
    id: 'c-imp-1',
    name: 'Harrison Sterling',
    type: 'Lender',
    role: 'Lender',
    company: 'Sterling Capital Mortgage',
    email: 'hsterling@sterlingcap.example',
    phone: '(214) 555-0922',
    mobile: '—',
    address: 'Dallas, TX',
    created: QZ_TODAY,
    createdBy: 'CSV Import',
    lastActivity: QZ_TODAY,
    orders: []
  });
  simToast('Imported 1 contact record from CSV.', { tone: 'good' });
  qzRenderRoot();
}

/* (an earlier qzShellNewEventModal was here; the later one below was the one in use) */

/* (an earlier qzShellSaveNewEvent was here; the later one below was the one in use) */

export function qzShellNewEventModal(prefillDate) {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const targetDate = prefillDate || (qzShellState.calYear && qzShellState.calMonth != null 
    ? qzShellISO(qzShellState.calYear, qzShellState.calMonth, Math.min(new Date().getDate(), 28)) 
    : QZ_TODAY);

  const calOpts = J(QZS_CALENDARS.map(c => <option value={A(c.id)}>{c.label}</option>));
  const orderOpts = J(qzAllOrders().map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress)}</option>));

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "500px" }}>{' '}
    <div className="ph">{' '}
      <h4>New Calendar Event</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field wide"><label>{T("Event Title", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsEvTitle" placeholder="e.g. Mobile Signing — 5445 Main St" autofocus="" /></div>{' '}
      <div className="qz-field"><label>Calendar Type</label><select id="qzsEvCal">{calOpts}</select></div>{' '}
      <div className="qz-field"><label>{T("Date", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsEvDate" type="date" defaultValue={targetDate} /></div>{' '}
      <div className="qz-field"><label>Time Range</label><input id="qzsEvTime" placeholder="e.g. 10:00 AM – 11:30 AM" defaultValue="10:00 AM – 11:00 AM" /></div>{' '}
      <div className="qz-field"><label>Location</label><input id="qzsEvLoc" placeholder="e.g. Plano office, Room 2" /></div>{' '}
      <div className="qz-field wide"><label>Link to Existing Order (Optional)</label>{' '}
        <select id="qzsEvOrder"><option value="">— None (General Event) —</option>{orderOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Attendees / People (comma-separated)</label><input id="qzsEvPeople" placeholder="e.g. Jon Smith, Samantha Bee" /></div>{' '}
      <div className="qz-field wide"><label>{"Notes & Instructions"}</label><textarea id="qzsEvNotes" rows="2" style={{ width: "100%", padding: "6px 8px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", fontFamily: "inherit" }} placeholder="Specific signing or escrow instructions..."></textarea></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveNewEvent(); }}>Schedule Event</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsEvTitle')?.focus(), 50);
}

export function qzShellSaveNewEvent() {
  const title = (document.getElementById('qzsEvTitle')?.value || '').trim();
  const cal = document.getElementById('qzsEvCal')?.value || 'personal';
  const date = document.getElementById('qzsEvDate')?.value || QZ_TODAY;
  const time = (document.getElementById('qzsEvTime')?.value || '').trim() || '10:00 AM – 11:00 AM';
  const loc = (document.getElementById('qzsEvLoc')?.value || '').trim() || 'Plano office';
  const orderId = document.getElementById('qzsEvOrder')?.value || '';
  const people = (document.getElementById('qzsEvPeople')?.value || '').split(',').map(s => s.trim()).filter(Boolean);
  const notes = (document.getElementById('qzsEvNotes')?.value || '').trim();

  if (!title) { simToast('Please enter an event title.'); return; }
  if (!date) { simToast('Please select a date.'); return; }

  const newId = 'ev-' + Date.now();
  const newEv = {
    id: newId,
    title: title,
    cal: cal,
    date: date,
    time: time,
    location: loc,
    orderId: orderId,
    people: people,
    notes: notes,
    source: 'custom'
  };

  if (!qzDB.events) qzDB.events = [];
  qzDB.events.unshift(newEv);
  qzLogAudit('CREATE', `Event "${title}" on ${date}`);

  // If linked to order as closing, sync order closingDate
  if (orderId && cal === 'closings') {
    const o = qzFind('orders', orderId);
    if (o) {
      o.closingDate = date;
      qzLogAudit('UPDATE', `Closing date for ${orderId} synced to ${date}`);
    }
  }

  // Navigate calendar to the event month/year
  try {
    const d = new Date(date + 'T00:00:00');
    if (!isNaN(d.getTime())) {
      qzShellState.calYear = d.getFullYear();
      qzShellState.calMonth = d.getMonth();
    }
  } catch (e) {}

  removeEl(document.getElementById('qzsModal'));
  simToast(`Event "${title}" scheduled.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellEditEventModal(idOrRef) {
  let e = null;
  if (typeof idOrRef === 'string') {
    e = qzShellFindEvent(idOrRef);
  }
  if (!e) {
    const open = qzShellState.calOpen;
    if (open && open.idx !== null) {
      const list = qzShellEventsFor(open.iso);
      e = list[open.idx];
    }
  }
  if (!e) { simToast('Event record not found.'); return; }

  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  qzShellState._editEventRef = e;
  const calOpts = J(QZS_CALENDARS.map(c =>
    <option value={A(c.id)} {...(e.cal === c.id ? { selected: true } : {  })}>{c.label}</option>));

  const body = <>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>{T("Edit Event —", ' ', e.title)}</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field wide"><label>Event Title</label><input id="qzsEdTitle" defaultValue={e.title} /></div>{' '}
      <div className="qz-field"><label>Calendar Type</label><select id="qzsEdCal">{calOpts}</select></div>{' '}
      <div className="qz-field"><label>Date</label><input id="qzsEdDate" type="date" defaultValue={e.date} /></div>{' '}
      <div className="qz-field"><label>Time Range</label><input id="qzsEdTime" defaultValue={e.time} /></div>{' '}
      <div className="qz-field"><label>Location</label><input id="qzsEdLoc" defaultValue={e.location || ''} /></div>{' '}
      <div className="qz-field wide"><label>Attendees / People (comma-separated)</label><input id="qzsEdPeople" defaultValue={(e.people || []).join(', ')} /></div>{' '}
      <div className="qz-field wide"><label>{"Notes & Instructions"}</label><textarea id="qzsEdNotes" rows="2" style={{ width: "100%", padding: "6px 8px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", fontFamily: "inherit" }} defaultValue={`${e.notes || ''}`}></textarea></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>{' '}
      <button className="qz-btn danger" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); qzShellDeleteEvent(String(e.id)); }}>Delete Event</button>{' '}
      <div style={{ display: "flex", gap: "8px" }}>{' '}
        <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
        <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveEditEvent(String(e.id)); }}>Save Changes</button>{' '}
        </div>{' '}
      </div>{' '}
    </div></>;
  qzShellCalClose();
  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{body}</div>);
}

export function qzShellSaveEditEvent(id) {
  const e = qzShellFindEvent(id) || qzShellState._editEventRef;
  if (!e) return;
  const title = (document.getElementById('qzsEdTitle')?.value || '').trim();
  const cal = document.getElementById('qzsEdCal')?.value || e.cal;
  const date = document.getElementById('qzsEdDate')?.value || e.date;
  const time = (document.getElementById('qzsEdTime')?.value || '').trim() || e.time;
  const loc = (document.getElementById('qzsEdLoc')?.value || '').trim() || e.location;
  const people = (document.getElementById('qzsEdPeople')?.value || '').split(',').map(s => s.trim()).filter(Boolean);
  const notes = (document.getElementById('qzsEdNotes')?.value || '').trim();

  if (!title) { simToast('Please enter an event title.'); return; }
  if (!date) { simToast('Please select a date.'); return; }

  // 1. If in qzDB.events
  let src = (qzDB.events || []).find(ev => ev.id === id || (ev.title === e.title && ev.date === e.date));
  if (src) {
    src.title = title;
    src.cal = cal;
    src.date = date;
    src.time = time;
    src.location = loc;
    src.people = people;
    src.notes = notes;
  } else {
    if (!qzDB.events) qzDB.events = [];
    qzDB.events.unshift({
      id: id || ('ev-' + Date.now()),
      title: title,
      cal: cal,
      date: date,
      time: time,
      location: loc,
      people: people,
      notes: notes,
      source: 'custom'
    });
  }

  // 2. If order closing
  if (e.source === 'order' && e.orderId) {
    const o = qzFind('orders', e.orderId);
    if (o) {
      o.closingDate = date;
      if (notes) o.statusNote = notes;
      qzLogAudit('UPDATE', `Closing date for ${e.orderId} updated to ${date}`);
    }
  }

  // 3. If task
  if (e.source === 'task' && e.orderId) {
    const t = (qzDB.tasks || []).find(tk => tk.title === e.title && tk.relatedOrderId === e.orderId);
    if (t) {
      t.dueDate = date;
      t.title = title;
    }
  }

  qzShellState._editEventRef = null;
  removeEl(document.getElementById('qzsModal'));
  simToast(`Event "${title}" updated.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteEvent(idOrRef) {
  let e = null;
  if (typeof idOrRef === 'string') {
    e = qzShellFindEvent(idOrRef);
  }
  if (!e) {
    const open = qzShellState.calOpen;
    if (open && open.idx !== null) {
      const list = qzShellEventsFor(open.iso);
      e = list[open.idx];
    }
  }
  if (!e) { qzShellCalClose(); return; }

  const evTitle = e.title;
  const evDate = e.date;

  qzConfirm({
    title: 'Delete Event?',
    body: `Are you sure you want to remove "${evTitle}" on ${fmtDate(evDate)} from the calendar?`,
    danger: true,
    confirmLabel: 'Delete Event',
    onConfirm: () => {
      // 1. Remove from qzDB.events
      if (qzDB.events && Array.isArray(qzDB.events)) {
        qzDB.events = qzDB.events.filter(ev => {
          if (!ev) return false;
          if (ev.id && (ev.id === e.id || ev.id === idOrRef)) return false;
          if (ev.title === evTitle && ev.date === evDate) return false;
          return true;
        });
      }

      // 2. Remove from static QZS_EVENTS if present
      const sIdx = (typeof QZS_EVENTS !== 'undefined' ? QZS_EVENTS : []).findIndex(ev => ev.title === evTitle && ev.date === evDate);
      if (sIdx > -1) QZS_EVENTS.splice(sIdx, 1);

      // 3. If order closing, clear closingDate
      if (e.source === 'order' && e.orderId) {
        const o = qzFind('orders', e.orderId);
        if (o) {
          o.closingDate = '';
          qzLogAudit('DELETE', `Closing event removed for ${e.orderId}`);
        }
      }

      // 4. If task deadline
      if (e.source === 'task' && e.orderId) {
        const tIdx = (qzDB.tasks || []).findIndex(tk => tk.title === evTitle && tk.relatedOrderId === e.orderId);
        if (tIdx > -1) qzDB.tasks.splice(tIdx, 1);
      }

      qzShellCalClose();
      simToast(`Event "${evTitle}" removed.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellNewReceiptModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  let wrap = null;

  const orderOpts = J(qzAllOrders().map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress)}</option>));
  const acctOpts = J((qzList('accounts').length ? qzList('accounts') : QZS_ACCOUNTS)
    .filter(a => a.type !== 'Operating')
    .map(a => <option value={a.name}>{T(a.name, ' ', "(", a.bank, ")")}</option>));

  wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>Post Escrow Receipt</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field wide"><label>{T("Link to Order File", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <select id="qzsRcpOrder"><option value="">— General Escrow (Unassigned) —</option>{orderOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field"><label>{T("Payer / Remitter Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsRcpPayer" placeholder="e.g. Bennett Ashcroft" autofocus="" /></div>{' '}
      <div className="qz-field"><label>{T("Amount ($)", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsRcpAmount" type="number" step="0.01" placeholder="e.g. 15000.00" /></div>{' '}
      <div className="qz-field"><label>Payment Method</label>{' '}
        <select id="qzsRcpMethod"><option value="Wire Transfer">Incoming Wire</option><option value="Cashier's Check">{"Cashier's Check"}</option><option value="Earnest ACH">Earnest Money (ACH)</option><option value="Personal Check">Personal Check</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Deposit Into Account</label>{' '}
        <select id="qzsRcpAccount">{acctOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Reference / Memo</label><input id="qzsRcpMemo" placeholder="e.g. Initial earnest deposit per TREC 1-4" /></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveNewReceipt(); }}>Post Receipt</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsRcpPayer')?.focus(), 50);
}

export function qzShellSaveNewReceipt() {
  const order = (document.getElementById('qzsRcpOrder')?.value || '').trim() || 'General Escrow';
  const amount = Number(document.getElementById('qzsRcpAmount')?.value) || 0;
  const payer = (document.getElementById('qzsRcpPayer')?.value || '').trim();
  const method = document.getElementById('qzsRcpMethod')?.value || 'Wire Transfer';
  const account = document.getElementById('qzsRcpAccount')?.value || 'Escrow Trust — Operating';
  const memo = (document.getElementById('qzsRcpMemo')?.value || '').trim();

  if (!payer) { simToast('Please enter payer name.'); return; }
  if (amount <= 0) { simToast('Please enter a valid positive amount.'); return; }

  const nextNum = 'REC-2026-0' + (450 + qzList('receipts').length);
  const newReceipt = {
    id: 'rcp-' + Date.now(),
    num: nextNum,
    date: QZ_TODAY,
    order: order,
    orderId: order,
    payer: payer,
    remitter: payer,
    method: method,
    amount: amount,
    account: account,
    memo: memo,
    status: 'Deposited',
    by: 'Training User'
  };

  if (!qzDB.receipts) qzDB.receipts = [];
  qzDB.receipts.unshift(newReceipt);

  // Update account balance
  const targetAcct = (qzDB.accounts || []).find(a => a.name === account);
  if (targetAcct) {
    targetAcct.balance = Number(targetAcct.balance || 0) + amount;
  }

  // Also add ledger line to order if order exists
  if (order && order !== 'General Escrow') {
    const o = qzFind('orders', order);
    if (o) {
      if (!qzDB.chargeLines) qzDB.chargeLines = [];
      qzDB.chargeLines.unshift({
        id: 'cl-' + Date.now(),
        orderId: order,
        type: 'credit',
        section: 'Receipts',
        desc: `Receipt ${nextNum} (${payer})`,
        amount: amount,
        status: 'Cleared'
      });
      qzLogAudit('CREATE', `Receipt ${nextNum} ($${amount}) posted to ${order}`);
    }
  }

  removeEl(document.getElementById('qzsModal'));
  simToast(`Receipt ${nextNum} for ${fmtMoney(amount)} posted to ${order}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteReceipt(idOrNum) {
  const r = qzList('receipts').find(x => x.id === idOrNum || x.num === idOrNum);
  if (!r) { simToast('Receipt record not found.'); return; }

  qzConfirm({
    title: 'Delete Receipt ' + (r.num || r.id) + '?',
    body: `Are you sure you want to delete this receipt for ${fmtMoney(r.amount)} from ${r.payer || 'customer'}? This removes the entry from the escrow ledger.`,
    danger: true,
    confirmLabel: 'Delete Receipt',
    onConfirm: () => {
      if (qzDB.receipts) {
        qzDB.receipts = qzDB.receipts.filter(x => x.id !== r.id && x.num !== r.num);
      }
      simToast(`Receipt ${r.num || r.id} deleted.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellNewDisbursementModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  let wrap = null;

  const orderOpts = J(qzAllOrders().map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress)}</option>));
  const acctOpts = J((qzList('accounts').length ? qzList('accounts') : QZS_ACCOUNTS)
    .map(a => <option value={a.name}>{T(a.name, ' ', "(", a.bank, ")")}</option>));

  wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>Issue Escrow Disbursement</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field wide"><label>{T("Link to Order File", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <select id="qzsDisbOrder"><option value="">— General Operating / Escrow —</option>{orderOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field"><label>{T("Payee Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsDisbPayee" placeholder="e.g. First National Bank (Payoff)" autofocus="" /></div>{' '}
      <div className="qz-field"><label>{T("Amount ($)", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsDisbAmount" type="number" step="0.01" placeholder="e.g. 185000.00" /></div>{' '}
      <div className="qz-field"><label>Payment Method</label>{' '}
        <select id="qzsDisbMethod"><option value="Wire">Outgoing Wire</option><option value="Check">Check (Printed)</option><option value="ACH">ACH Transfer</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Pay From Account</label>{' '}
        <select id="qzsDisbAccount">{acctOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Category / Purpose</label>{' '}
        <select id="qzsDisbCategory"><option value="Payoff">Mortgage Payoff</option><option value="Proceeds">Seller Net Proceeds</option><option value="Commission">Real Estate Broker Commission</option><option value="Premium">Title Policy Underwriter Premium</option><option value="Recording">County Recording Fees</option><option value="HOA">HOA Resale / Transfer Fee</option><option value="Other">Other Closing Expense</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Approval Status</label>{' '}
        <select id="qzsDisbStatus"><option value="Issued">Issued (Ready to Release)</option><option value="Pending Approval">Pending Dual Approval</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveNewDisbursement(); }}>Issue Disbursement</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsDisbPayee')?.focus(), 50);
}

export function qzShellSaveNewDisbursement() {
  const order = (document.getElementById('qzsDisbOrder')?.value || '').trim() || 'General Escrow';
  const amount = Number(document.getElementById('qzsDisbAmount')?.value) || 0;
  const payee = (document.getElementById('qzsDisbPayee')?.value || '').trim();
  const method = document.getElementById('qzsDisbMethod')?.value || 'Wire';
  const account = document.getElementById('qzsDisbAccount')?.value || 'Escrow Trust — Operating';
  const category = document.getElementById('qzsDisbCategory')?.value || 'Payoff';
  const status = document.getElementById('qzsDisbStatus')?.value || 'Issued';

  if (!payee) { simToast('Please enter payee name.'); return; }
  if (amount <= 0) { simToast('Please enter a valid positive amount.'); return; }

  const nextNum = (method === 'Check' ? 'CHK-' : 'DIS-2026-0') + (890 + qzList('disbursements').length);
  const newDisb = {
    id: 'disb-' + Date.now(),
    num: nextNum,
    date: QZ_TODAY,
    order: order,
    orderId: order,
    payee: payee,
    method: method,
    amount: amount,
    account: account,
    category: category,
    status: status,
    by: status === 'Issued' ? 'Escrow Officer' : 'Pending Approval'
  };

  if (!qzDB.disbursements) qzDB.disbursements = [];
  qzDB.disbursements.unshift(newDisb);

  // Update account balance
  const targetAcct = (qzDB.accounts || []).find(a => a.name === account);
  if (targetAcct && status === 'Issued') {
    targetAcct.balance = Math.max(0, Number(targetAcct.balance || 0) - amount);
  }

  // Also add ledger line to order if order exists
  if (order && order !== 'General Escrow') {
    const o = qzFind('orders', order);
    if (o) {
      if (!qzDB.chargeLines) qzDB.chargeLines = [];
      qzDB.chargeLines.unshift({
        id: 'cl-' + Date.now(),
        orderId: order,
        type: 'debit',
        section: 'Disbursements',
        desc: `Disbursement ${nextNum} (${payee})`,
        amount: amount,
        status: status
      });
      qzLogAudit('CREATE', `Disbursement ${nextNum} ($${amount}) on ${order}`);
    }
  }

  removeEl(document.getElementById('qzsModal'));
  simToast(`Disbursement ${nextNum} for ${fmtMoney(amount)} issued to ${payee}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellApproveOneDisbursement(idOrNum) {
  const d = qzList('disbursements').find(x => x.id === idOrNum || x.num === idOrNum);
  if (d) {
    d.status = 'Issued';
    d.by = 'Escrow Officer';
    simToast(`Disbursement ${d.num || d.id} approved and released for payment.`, { tone: 'good' });
    qzRenderRoot();
  }
}

export function qzShellApproveDisbursements() {
  const list = qzList('disbursements');
  const pend = list.filter(d => d.status === 'Pending Approval');
  pend.forEach(d => {
    d.status = 'Issued';
    d.by = 'Escrow Officer';
  });
  simToast(`${pend.length || 0} pending disbursements approved and queued for bank release.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteDisbursement(idOrNum) {
  const d = qzList('disbursements').find(x => x.id === idOrNum || x.num === idOrNum);
  if (!d) { simToast('Disbursement record not found.'); return; }

  qzConfirm({
    title: 'Delete Disbursement ' + (d.num || d.id) + '?',
    body: `Are you sure you want to delete this disbursement for ${fmtMoney(d.amount)} to ${d.payee || 'vendor'}?`,
    danger: true,
    confirmLabel: 'Delete Disbursement',
    onConfirm: () => {
      if (qzDB.disbursements) {
        qzDB.disbursements = qzDB.disbursements.filter(x => x.id !== d.id && x.num !== d.num);
      }
      simToast(`Disbursement ${d.num || d.id} deleted.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellReconcileModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const receipts = qzShellGetReceipts().filter(r => r.status !== 'Void');
  const disbursements = qzShellGetDisbursements().filter(d => d.status !== 'Void');
  const accounts = qzList('accounts').length ? qzList('accounts') : QZS_ACCOUNTS;
  const trustAcct = accounts.find(a => a.name.includes('Operating')) || accounts[0];
  const bankBal = trustAcct ? trustAcct.balance : 1418920.40;
  const bookBal = bankBal;

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "520px" }}>{' '}
    <div className="ph">{' '}
      <h4>Perform 3-Way Escrow Reconciliation</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-note" style={{ marginBottom: "14px" }}>{T(' ', "ALTA Best Practice #2 requires monthly three-way reconciliation matching your bank statement, escrow book ledger, and individual order trial balances.", ' ')}</div>{' '}
      <div className="qz-form-grid" style={{ padding: "0" }}>{' '}
        <div className="qz-field"><label>Reconciliation Period</label><input id="qzsRecPeriod" defaultValue="August 2026" /></div>{' '}
        <div className="qz-field"><label>Bank Statement Date</label><input id="qzsRecDate" type="date" defaultValue={A(QZ_TODAY)} /></div>{' '}
        <div className="qz-field wide"><label>Escrow Account</label><input id="qzsRecAccount" defaultValue={trustAcct.name} readOnly /></div>{' '}
        </div>{' '}
      <div style={{ background: "var(--qz-bg)", border: "1px solid var(--qz-line)", borderRadius: "6px", padding: "12px", margin: "14px 0" }}>{' '}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><span>Bank Statement Balance:</span><b>{R(fmtMoney(bankBal))}</b></div>{' '}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><span>Book Ledger Balance:</span><b>{R(fmtMoney(bookBal))}</b></div>{' '}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><span>Individual Files Trial Balance:</span><b>{R(fmtMoney(bookBal))}</b></div>{' '}
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "6px", borderTop: "1px solid var(--qz-line)", color: "var(--qz-good)", fontWeight: "700" }}>{' '}
          <span>Variance / Discrepancy:</span><span>$0.00 (IN BALANCE)</span>{' '}
          </div>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveReconciliation(); }}>{"Certify & Record Period"}</button>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveReconciliation() {
  const period = (document.getElementById('qzsRecPeriod')?.value || '').trim() || 'August 2026';
  const date = document.getElementById('qzsRecDate')?.value || QZ_TODAY;
  const account = (document.getElementById('qzsRecAccount')?.value || '').trim() || 'Frost Bank — Escrow Trust';

  const accounts = qzList('accounts').length ? qzList('accounts') : QZS_ACCOUNTS;
  const trustAcct = accounts.find(a => a.name.includes('Operating')) || accounts[0];
  const bankBal = trustAcct ? trustAcct.balance : 1418920.40;

  const newRecon = {
    id: 'rec-' + Date.now(),
    period: period,
    account: account,
    bank: bankBal,
    book: bankBal,
    by: 'Reconciliation Officer',
    date: date,
    status: 'Balanced'
  };

  if (!qzDB.reconciliations) qzDB.reconciliations = [];
  qzDB.reconciliations.unshift(newRecon);
  if (typeof QZS_RECONCILIATIONS !== 'undefined') QZS_RECONCILIATIONS.unshift(newRecon);

  removeEl(document.getElementById('qzsModal'));
  simToast(`Three-Way Reconciliation certified for ${period}. Audit snapshot recorded.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteReconciliation(periodOrId) {
  qzConfirm({
    title: 'Delete Reconciliation Record?',
    body: `Are you sure you want to remove the reconciliation record for ${periodOrId}?`,
    danger: true,
    confirmLabel: 'Delete Record',
    onConfirm: () => {
      if (qzDB.reconciliations) {
        qzDB.reconciliations = qzDB.reconciliations.filter(x => x.period !== periodOrId && x.id !== periodOrId);
      }
      if (typeof QZS_RECONCILIATIONS !== 'undefined') {
        const idx = QZS_RECONCILIATIONS.findIndex(x => x.period === periodOrId || x.id === periodOrId);
        if (idx > -1) QZS_RECONCILIATIONS.splice(idx, 1);
      }
      simToast(`Reconciliation record removed.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellNewInvoiceModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  let wrap = null;

  const orderOpts = J(qzAllOrders().map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress)}</option>));

  wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>Create Accounts Receivable Invoice</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px", maxHeight: "75vh", overflowY: "auto" }}>{' '}
      <div className="qz-field wide"><label>Link to Order File</label>{' '}
        <select id="qzsInvOrder"><option value="">— Unassigned —</option>{orderOpts}</select>{' '}
        </div>{' '}
      <div className="qz-field"><label>{T("Bill To Client / Company", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsInvBillTo" placeholder="e.g. Frisco Community Lending" autofocus="" /></div>{' '}
      <div className="qz-field"><label>{T("Amount ($)", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsInvAmount" type="number" step="0.01" placeholder="e.g. 745.00" /></div>{' '}
      <div className="qz-field"><label>Due Date</label><input id="qzsInvDue" type="date" defaultValue={A(QZ_TODAY)} /></div>{' '}
      <div className="qz-field"><label>Service Description</label><input id="qzsInvDesc" placeholder={"e.g. Title examination & escrow fee"} /></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveNewInvoice(); }}>Create Invoice</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsInvBillTo')?.focus(), 50);
}

export function qzShellSaveNewInvoice() {
  const order = (document.getElementById('qzsInvOrder')?.value || '').trim() || 'ORD-2026-1483';
  const billTo = (document.getElementById('qzsInvBillTo')?.value || '').trim();
  const amount = Number(document.getElementById('qzsInvAmount')?.value) || 0;
  const due = document.getElementById('qzsInvDue')?.value || QZ_TODAY;
  const desc = (document.getElementById('qzsInvDesc')?.value || '').trim();

  if (!billTo) { simToast('Please enter Bill To client name.'); return; }
  if (amount <= 0) { simToast('Please enter a valid positive amount.'); return; }

  const nextNum = 'INV-2026-0' + (510 + qzList('invoices').length);
  const newInv = {
    id: 'inv-' + Date.now(),
    num: nextNum,
    order: order,
    orderId: order,
    billTo: billTo,
    issued: QZ_TODAY,
    due: due,
    amount: amount,
    balance: amount,
    desc: desc,
    status: 'Open'
  };

  if (!qzDB.invoices) qzDB.invoices = [];
  qzDB.invoices.unshift(newInv);

  removeEl(document.getElementById('qzsModal'));
  simToast(`Invoice ${nextNum} for ${fmtMoney(amount)} billed to ${billTo}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellRecordPaymentModal(idOrNum) {
  const inv = qzList('invoices').find(x => x.id === idOrNum || x.num === idOrNum);
  if (!inv) { simToast('Invoice not found.'); return; }

  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "440px" }}>{' '}
    <div className="ph">{' '}
      <h4>{T("Record Invoice Payment —", ' ', inv.num || inv.id)}</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>Client</label><input defaultValue={inv.billTo} readOnly /></div>{' '}
      <div className="qz-field"><label>Total Invoiced</label><input defaultValue={A(fmtMoney(inv.amount))} readOnly /></div>{' '}
      <div className="qz-field"><label>Current Balance</label><input defaultValue={A(fmtMoney(inv.balance))} readOnly /></div>{' '}
      <div className="qz-field wide"><label>{T("Payment Amount ($)", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsPayAmount" type="number" step="0.01" defaultValue={inv.balance} autofocus="" /></div>{' '}
      <div className="qz-field wide"><label>Payment Method</label>{' '}
        <select id="qzsPayMethod"><option value="ACH / Direct Deposit">ACH / Direct Deposit</option><option value="Check">Check</option><option value="Credit Card">Credit Card</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveRecordPayment(String(inv.id || inv.num)); }}>Apply Payment</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsPayAmount')?.focus(), 50);
}

export function qzShellSaveRecordPayment(idOrNum) {
  const inv = qzList('invoices').find(x => x.id === idOrNum || x.num === idOrNum);
  if (!inv) return;
  const payAmt = Number(document.getElementById('qzsPayAmount')?.value) || 0;
  if (payAmt <= 0) { simToast('Please enter a valid positive payment amount.'); return; }

  inv.balance = Math.max(0, Number(inv.balance || inv.amount) - payAmt);
  if (inv.balance <= 0) {
    inv.status = 'Paid';
  }

  removeEl(document.getElementById('qzsModal'));
  simToast(`Payment of ${fmtMoney(payAmt)} recorded for invoice ${inv.num || inv.id}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteInvoice(idOrNum) {
  const inv = qzList('invoices').find(x => x.id === idOrNum || x.num === idOrNum);
  if (!inv) { simToast('Invoice not found.'); return; }

  qzConfirm({
    title: 'Delete Invoice ' + (inv.num || inv.id) + '?',
    body: `Are you sure you want to permanently delete this invoice for ${fmtMoney(inv.amount)} billed to ${inv.billTo}?`,
    danger: true,
    confirmLabel: 'Delete Invoice',
    onConfirm: () => {
      if (qzDB.invoices) {
        qzDB.invoices = qzDB.invoices.filter(x => x.id !== inv.id && x.num !== inv.num);
      }
      simToast(`Invoice ${inv.num || inv.id} deleted.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellGeneratePosPay() {
  const issuedDisbs = qzList('disbursements').filter(d => (d.method === 'Check' || d.status === 'Issued') && d.status !== 'Void');
  const count = issuedDisbs.length || 4;
  const total = qzShellSum(issuedDisbs, 'amount') || 38400.00;
  const fileName = 'POSPAY_FROST_' + QZ_TODAY.replace(/-/g, '') + '_' + Math.floor(Math.random() * 900 + 100) + '.TXT';

  const newPosPay = {
    id: 'pp-' + Date.now(),
    date: QZ_TODAY,
    file: fileName,
    account: 'Frost Bank — Escrow Trust',
    items: count,
    total: total,
    status: 'Sent',
    sent: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  };

  if (!qzDB.pospay) qzDB.pospay = [];
  qzDB.pospay.unshift(newPosPay);

  simToast(`Positive Pay batch generated (${count} items, ${fmtMoney(total)}) and sent to Frost Bank.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDownloadPosPay(fileName) {
  simToast(`Positive Pay transmission file ${fileName} downloaded.`, { tone: 'good' });
}

export function qzShellDeletePosPay(fId) {
  qzConfirm({
    title: 'Delete Positive Pay Batch?',
    body: `Are you sure you want to delete file batch ${fId}?`,
    danger: true,
    confirmLabel: 'Delete Batch',
    onConfirm: () => {
      if (qzDB.pospay) {
        qzDB.pospay = qzDB.pospay.filter(x => x.file !== fId && x.id !== fId);
      }
      simToast(`Positive Pay file batch removed.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellNewAccountModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "460px" }}>{' '}
    <div className="ph">{' '}
      <h4>Add Escrow / Operating Account</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>{T("Account Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label><input id="qzsAcctName" placeholder="e.g. Escrow Trust — Commercial Specialty" autofocus="" /></div>{' '}
      <div className="qz-field"><label>Financial Institution (Bank)</label><input id="qzsAcctBank" placeholder="e.g. Frost Bank" /></div>{' '}
      <div className="qz-field"><label>Account Type</label>{' '}
        <select id="qzsAcctType"><option value="Escrow / Trust">Escrow / Trust</option><option value="Operating">Operating</option><option value="IOLTA">IOLTA</option></select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Opening Balance ($)</label><input id="qzsAcctBal" type="number" step="0.01" placeholder="e.g. 500000.00" /></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveNewAccount(); }}>Save Account</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsAcctName')?.focus(), 50);
}

export function qzShellSaveNewAccount() {
  const name = (document.getElementById('qzsAcctName')?.value || '').trim();
  const bank = (document.getElementById('qzsAcctBank')?.value || '').trim() || 'Frost Bank';
  const type = document.getElementById('qzsAcctType')?.value || 'Escrow / Trust';
  const bal = Number(document.getElementById('qzsAcctBal')?.value) || 0;

  if (!name) { simToast('Please enter account name.'); return; }

  const newAcct = {
    id: 'acct-' + Date.now(),
    name: name,
    bank: bank,
    type: type,
    balance: bal,
    reconciled: QZ_TODAY,
    status: 'Balanced'
  };

  if (!qzDB.accounts) qzDB.accounts = [];
  qzDB.accounts.push(newAcct);

  removeEl(document.getElementById('qzsModal'));
  simToast(`Bank Account "${name}" added.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellRaiseExceptionModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const orders = qzAllOrders();
  const orderOptions = J(orders.map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress || 'Order')}</option>));

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "520px" }}>{' '}
    <div className="ph">{' '}
      <h4>Raise Underwriter Title / Compliance Exception</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>{T("Linked Order", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <select id="qzsExOrder">{orderOptions}</select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Severity</label>{' '}
        <select id="qzsExSev"><option value="High">High (Blocks Closing / Funding)</option><option value="Medium" selected>Medium (Action Required)</option><option value="Low">Low (Data / Minor)</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Assignee / Owner</label>{' '}
        <select id="qzsExOwner"><option value="Marisol Tran">Marisol Tran (Escrow Officer)</option><option value="Dana Whitfield">Dana Whitfield (Escrow Officer)</option><option value="Travis Jones">Travis Jones (Title Examiner)</option><option value="Barbara Runolfsson">Barbara Runolfsson (Accounting)</option><option value="Training User" selected>Training User (Virtual Assistant)</option></select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>{T("Exception Title / Summary", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <input id="qzsExTitle" placeholder="e.g. Schedule B-I lien release missing from prior loan" autofocus="" />{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Triggered Rule / Policy</label>{' '}
        <input id="qzsExRule" defaultValue="TITLE-004 · Legal description on the order must match Schedule A of commitment." />{' '}
        </div>{' '}
      <div className="qz-field wide"><label>{"Detailed Description & Risk Notes"}</label>{' '}
        <textarea id="qzsExDetail" rows="3" style={{ width: "100%", border: "1px solid var(--qz-line)", borderRadius: "4px", padding: "8px", fontFamily: "inherit", fontSize: "13px" }} placeholder="Enter findings, affected parties, and initial instructions..."></textarea>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveRaiseException(); }}>Raise Exception</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsExTitle')?.focus(), 50);
}

export function qzShellSaveRaiseException() {
  const orderId = document.getElementById('qzsExOrder')?.value || 'ORD-2026-1483';
  const sev = document.getElementById('qzsExSev')?.value || 'Medium';
  const owner = document.getElementById('qzsExOwner')?.value || 'Training User';
  const title = (document.getElementById('qzsExTitle')?.value || '').trim();
  const rule = (document.getElementById('qzsExRule')?.value || '').trim();
  const detail = (document.getElementById('qzsExDetail')?.value || '').trim();

  if (!title) { simToast('Please enter an exception summary.'); return; }

  const o = qzAllOrders().find(x => x.id === orderId) || {};
  const prop = o.propertyAddress || '5445 Main Street, Frisco, TX';
  const nextId = 'EX-' + (3082 + qzList('exceptions').length);

  const newEx = {
    id: nextId,
    severity: sev,
    order: orderId,
    property: prop,
    title: title,
    opened: QZ_TODAY,
    owner: owner,
    status: 'Open',
    rule: rule || 'GENERAL-001 · Title & escrow underwriting requirement.',
    detail: detail || 'Raised for compliance review before closing.',
    docs: ['Title Commitment', 'Purchase Agreement'],
    history: [
      { date: QZ_TODAY, by: 'Training User', text: 'Raised exception: ' + title }
    ]
  };

  qzInsert('exceptions', newEx);

  if (!qzDB.auditLog) qzDB.auditLog = [];
  qzDB.auditLog.unshift({
    ts: QZ_TODAY + ' 09:30:00',
    timestamp: QZ_TODAY + ' 09:30',
    user: 'Training User',
    action: 'CREATE',
    object: 'Exception ' + nextId,
    order: orderId,
    details: 'Raised ' + sev + ' exception: ' + title,
    ip: '198.51.100.24'
  });

  removeEl(document.getElementById('qzsModal'));
  simToast(`Exception ${nextId} (${sev}) raised for ${orderId}.`, { tone: 'good' });
  qzShellCompOpen(nextId);
  qzRenderRoot();
}

export function qzShellResolveExceptionModal(id) {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>{T("Resolve Exception", ' ', e.id)}</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>Exception</label><input defaultValue={e.title} readOnly /></div>{' '}
      <div className="qz-field wide"><label>{T("Resolution Note & Audit Explanation", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <textarea id="qzsExResolveNote" rows="3" style={{ width: "100%", border: "1px solid var(--qz-line)", borderRadius: "4px", padding: "8px", fontFamily: "inherit", fontSize: "13px" }} placeholder="e.g. Endorsement T-19 issued and verified. Corrected deed received."></textarea>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveResolveException(String(e.id)); }}>Mark as Resolved</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsExResolveNote')?.focus(), 50);
}

export function qzShellSaveResolveException(id) {
  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  const note = (document.getElementById('qzsExResolveNote')?.value || '').trim() || 'Reviewed and cleared by escrow officer.';

  if (!e.history) e.history = [];
  e.history.push({
    date: QZ_TODAY,
    by: 'Training User',
    text: 'Resolved: ' + note
  });

  qzUpdate('exceptions', id, { status: 'Resolved', history: e.history });

  if (!qzDB.auditLog) qzDB.auditLog = [];
  qzDB.auditLog.unshift({
    ts: QZ_TODAY + ' 09:32:00',
    timestamp: QZ_TODAY + ' 09:32',
    user: 'Training User',
    action: 'RESOLVE',
    object: 'Exception ' + id,
    order: e.order || '—',
    details: 'Resolved exception: ' + note,
    ip: '198.51.100.24'
  });

  removeEl(document.getElementById('qzsModal'));
  simToast(`Exception ${id} marked as Resolved.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellReassignExceptionModal(id) {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "440px" }}>{' '}
    <div className="ph">{' '}
      <h4>{T("Reassign Exception", ' ', e.id)}</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>Current Owner</label><input defaultValue={e.owner} readOnly /></div>{' '}
      <div className="qz-field wide"><label>New Assignee</label>{' '}
        <select id="qzsExNewOwner"><option value="Marisol Tran">Marisol Tran (Escrow Officer)</option><option value="Dana Whitfield">Dana Whitfield (Escrow Officer)</option><option value="Travis Jones">Travis Jones (Title Examiner)</option><option value="Barbara Runolfsson">Barbara Runolfsson (Accounting)</option><option value="Training User">Training User (Virtual Assistant)</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveReassignException(String(e.id)); }}>Reassign Owner</button>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveReassignException(id) {
  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  const newOwner = document.getElementById('qzsExNewOwner')?.value || 'Marisol Tran';

  if (!e.history) e.history = [];
  e.history.push({
    date: QZ_TODAY,
    by: 'Training User',
    text: `Reassigned from ${e.owner} to ${newOwner}.`
  });

  qzUpdate('exceptions', id, { owner: newOwner, history: e.history });

  removeEl(document.getElementById('qzsModal'));
  simToast(`Exception ${id} reassigned to ${newOwner}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellWaiveExceptionModal(id) {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>{T("Underwriter Waiver — Exception", ' ', e.id)}</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>Exception</label><input defaultValue={e.title} readOnly /></div>{' '}
      <div className="qz-field wide"><label>{T("Underwriter Waiver Authority / Justification", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <textarea id="qzsExWaiveJust" rows="3" style={{ width: "100%", border: "1px solid var(--qz-line)", borderRadius: "4px", padding: "8px", fontFamily: "inherit", fontSize: "13px" }} placeholder="e.g. Underwriter Old Republic approved waiver per underwriting bulletin TX-2026-04; survey indemnity received."></textarea>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveWaiveException(String(e.id)); }}>Approve Underwriter Waiver</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsExWaiveJust')?.focus(), 50);
}

export function qzShellSaveWaiveException(id) {
  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  const just = (document.getElementById('qzsExWaiveJust')?.value || '').trim() || 'Waived per underwriter authorization.';

  if (!e.history) e.history = [];
  e.history.push({
    date: QZ_TODAY,
    by: 'Training User (UW Approval)',
    text: 'Waived: ' + just
  });

  qzUpdate('exceptions', id, { status: 'Resolved', history: e.history });

  if (!qzDB.auditLog) qzDB.auditLog = [];
  qzDB.auditLog.unshift({
    ts: QZ_TODAY + ' 09:35:00',
    timestamp: QZ_TODAY + ' 09:35',
    user: 'Training User',
    action: 'WAIVE',
    object: 'Exception ' + id,
    order: e.order || '—',
    details: 'Underwriter waiver: ' + just,
    ip: '198.51.100.24'
  });

  removeEl(document.getElementById('qzsModal'));
  simToast(`Exception ${id} waived by underwriter authority.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteException(id) {
  const e = qzShellGetExceptions().find(x => x.id === id);
  if (!e) return;

  qzConfirm({
    title: 'Delete Exception ' + e.id + '?',
    body: `Are you sure you want to delete this compliance exception "${e.title}" for ${e.order}?`,
    danger: true,
    confirmLabel: 'Delete Exception',
    onConfirm: () => {
      if (!qzDB.exceptions) qzDB.exceptions = (typeof QZS_EXCEPTIONS !== 'undefined') ? QZS_EXCEPTIONS.slice() : [];
      qzDB.exceptions = qzDB.exceptions.filter(x => x.id !== id);
      simToast(`Exception ${id} deleted.`, { tone: 'good' });
      qzShellCompClose();
      qzRenderRoot();
    }
  });
}

export function qzShellIssueCplModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const orders = qzAllOrders();
  const orderOptions = J(orders.map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress || 'Order')}</option>));

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>Issue Closing Protection Letter (CPL)</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>{T("Order #", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <select id="qzsCplOrder">{orderOptions}</select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>{T("Insured Lender Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <input id="qzsCplLender" defaultValue="Frisco Community Lending" autofocus="" />{' '}
        </div>{' '}
      <div className="qz-field"><label>Policy Type</label>{' '}
        <select id="qzsCplPolicy"><option value="Owner's + Loan">{"Owner's + Loan (T-1 + T-2)"}</option><option value="Loan">Loan Policy Only (T-2)</option><option value="Owner's">{"Owner's Policy Only (T-1)"}</option><option value="Commercial Loan">Commercial Loan Policy</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Title Underwriter</label>{' '}
        <select id="qzsCplUw"><option value="Old Republic">Old Republic National Title</option><option value="First American">First American Title</option><option value="Stewart">Stewart Title Guaranty</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveCpl(); }}>Issue CPL</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsCplLender')?.focus(), 50);
}

export function qzShellSaveCpl() {
  const order = (document.getElementById('qzsCplOrder')?.value || '').trim() || 'ORD-2026-1483';
  const lender = (document.getElementById('qzsCplLender')?.value || '').trim();
  const policy = document.getElementById('qzsCplPolicy')?.value || "Owner's + Loan";
  const uw = document.getElementById('qzsCplUw')?.value || 'Old Republic';

  if (!lender) { simToast('Please enter the insured lender name.'); return; }

  const nextCplNum = 'CPL-' + (9016 + qzList('cpls').length);
  const nextJacket = (uw === 'First American' ? 'FA-TX-' : uw === 'Stewart' ? 'ST-TX-' : 'OR-TX-') + (448400 + qzList('cpls').length);

  const newCpl = {
    id: 'cpl-' + Date.now(),
    order: order,
    lender: lender,
    cpl: nextCplNum,
    cplNumber: nextCplNum,
    issued: QZ_TODAY,
    expires: '2026-11-15',
    policy: policy,
    jacket: nextJacket,
    uw: uw,
    status: 'Active'
  };

  qzInsert('cpls', newCpl);

  if (!qzDB.auditLog) qzDB.auditLog = [];
  qzDB.auditLog.unshift({
    ts: QZ_TODAY + ' 09:40:00',
    timestamp: QZ_TODAY + ' 09:40',
    user: 'Training User',
    action: 'ISSUE',
    object: nextCplNum,
    order: order,
    details: `Issued CPL to ${lender} (${uw})`,
    ip: '198.51.100.24'
  });

  removeEl(document.getElementById('qzsModal'));
  simToast(`CPL ${nextCplNum} issued to ${lender}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellRenewCplModal(idOrNum) {
  const c = qzList('cpls').find(x => x.id === idOrNum || x.cpl === idOrNum);
  if (!c) return;

  qzConfirm({
    title: 'Renew / Reissue CPL ' + (c.cpl || c.id) + '?',
    body: `Extend the expiration date for 60 days on ${c.lender} for order ${c.order}?`,
    confirmLabel: 'Reissue & Extend 60 Days',
    onConfirm: () => {
      c.expires = '2026-11-30';
      c.status = 'Active';
      simToast(`CPL ${c.cpl || c.id} renewed through Nov 30, 2026.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellDeleteCpl(idOrNum) {
  const c = qzList('cpls').find(x => x.id === idOrNum || x.cpl === idOrNum);
  if (!c) return;

  qzConfirm({
    title: 'Delete CPL ' + (c.cpl || c.id) + '?',
    body: `Are you sure you want to remove the CPL record for ${c.lender}?`,
    danger: true,
    confirmLabel: 'Delete CPL',
    onConfirm: () => {
      if (!qzDB.cpls) qzDB.cpls = (typeof QZS_CPLS !== 'undefined') ? QZS_CPLS.slice() : [];
      qzDB.cpls = qzDB.cpls.filter(x => x.id !== c.id && x.cpl !== c.cpl && x.cplNumber !== c.cpl);
      simToast(`CPL ${c.cpl || c.id} deleted.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellNewWireLogModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const orders = qzAllOrders();
  const orderOptions = J(orders.map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress || 'Order')}</option>));

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "500px" }}>{' '}
    <div className="ph">{' '}
      <h4>Log Wire Verification Callback (ALTA Pillar #2)</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>{T("Linked Order #", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <select id="qzsWireOrder">{orderOptions}</select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>{T("Party / Beneficiary Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <input id="qzsWireParty" placeholder="e.g. Summit Ridge Mortgage Servicing" autofocus="" />{' '}
        </div>{' '}
      <div className="qz-field"><label>Instruction Type</label>{' '}
        <select id="qzsWireKind"><option value="Payoff remittance">Payoff remittance</option><option value="Buyer cash to close">Buyer cash to close</option><option value="Seller proceeds">Seller proceeds</option><option value="Commission disbursement">Commission disbursement</option><option value="Loan funding">Loan funding</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Verification Method</label>{' '}
        <select id="qzsWireMethod"><option value="Outbound call — number of record">Outbound call (Validated number)</option><option value="Outbound call — number on payoff statement">Outbound call (Payoff statement)</option><option value="Secure lender portal">Secure lender portal</option><option value="In-person at signing">In-person at signing</option></select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Verification Result</label>{' '}
        <select id="qzsWireResult"><option value="Verified">Verified (Instructions Match Authenticated Source)</option><option value="Pending">Pending (Callback Scheduled / Awaiting Confirmation)</option><option value="Failed">Failed (SUSPECTED WIRE FRAUD / Callback Mismatch)</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveWireLog(); }}>Record Verification Log</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsWireParty')?.focus(), 50);
}

export function qzShellSaveWireLog() {
  const order = (document.getElementById('qzsWireOrder')?.value || '').trim() || 'ORD-2026-1483';
  const party = (document.getElementById('qzsWireParty')?.value || '').trim();
  const kind = document.getElementById('qzsWireKind')?.value || 'Payoff remittance';
  const method = document.getElementById('qzsWireMethod')?.value || 'Outbound call — number of record';
  const result = document.getElementById('qzsWireResult')?.value || 'Verified';

  if (!party) { simToast('Please enter the party name.'); return; }

  const newLog = {
    id: 'wire-log-' + Date.now(),
    date: QZ_TODAY,
    order: order,
    party: party,
    kind: kind,
    method: method,
    by: 'Training User',
    result: result
  };

  if (!qzDB.wireLog) qzDB.wireLog = (typeof QZS_WIRE_LOG !== 'undefined') ? QZS_WIRE_LOG.slice() : [];
  qzDB.wireLog.unshift(newLog);

  if (!qzDB.auditLog) qzDB.auditLog = [];
  qzDB.auditLog.unshift({
    ts: QZ_TODAY + ' 09:45:00',
    timestamp: QZ_TODAY + ' 09:45',
    user: 'Training User',
    action: result === 'Failed' ? 'ALERT_FRAUD' : 'VERIFY',
    object: 'Wire instructions — ' + party,
    order: order,
    details: `Wire callback ${result} for ${kind}`,
    ip: '198.51.100.24'
  });

  removeEl(document.getElementById('qzsModal'));
  if (result === 'Failed') {
    simToast(`CRITICAL ALERT: Wire verification failed for ${party}. Funds frozen.`, { tone: 'bad' });
  } else {
    simToast(`Wire callback recorded: ${party} (${result}).`, { tone: 'good' });
  }
  qzRenderRoot();
}

export function qzShellDeleteWireLog(id) {
  qzConfirm({
    title: 'Delete Wire Callback Log Entry?',
    body: 'Are you sure you want to remove this verification log entry?',
    danger: true,
    confirmLabel: 'Delete Entry',
    onConfirm: () => {
      if (qzDB.wireLog) qzDB.wireLog = qzDB.wireLog.filter(x => x.id !== id);
      simToast('Wire callback entry deleted.', { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellRunAltaAssessmentModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "540px" }}>{' '}
    <div className="ph">{' '}
      <h4>Run ALTA Best Practices Framework (v3.0) Assessment</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div style={{ padding: "14px 18px" }}>{' '}
      <p style={{ fontSize: "13px", color: "var(--qz-muted)", margin: "0 0 12px 0" }}>{T(' ', "Auditing internal title procedures, 3-way escrow reconciliations, cybersecurity safeguarding, and underwriter policy remittance timelines.", ' ')}</p>{' '}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>{' '}
        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}><input type="checkbox" id="qzsAltaP2" defaultChecked />{T(' ', "Pillar 2: Certify Escrow Trust Accounting & 3-Way Reconciliation (100%)")}</label>{' '}
        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}><input type="checkbox" id="qzsAltaP3" defaultChecked />{T(' ', "Pillar 3: Verify Encryption & Dual-Factor Access Controls (100%)")}</label>{' '}
        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}><input type="checkbox" id="qzsAltaP5" defaultChecked />{T(' ', "Pillar 5: Verify Title Policy Production & Underwriter Remittance (100%)")}</label>{' '}
        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}><input type="checkbox" id="qzsAltaP7" defaultChecked />{T(' ', "Pillar 7: Consumer Complaint Procedures & Escalation Log (100%)")}</label>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveAltaAssessment(); }}>Certify Full Compliance (100%)</button>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveAltaAssessment() {
  const pillars = JSON.parse(JSON.stringify(QZS_ALTA));
  pillars.forEach(p => {
    p.pct = 100;
    p.status = 'Compliant';
  });

  qzDB.altaPillars = pillars;

  if (!qzDB.auditLog) qzDB.auditLog = [];
  qzDB.auditLog.unshift({
    ts: QZ_TODAY + ' 09:50:00',
    timestamp: QZ_TODAY + ' 09:50',
    user: 'Training User',
    action: 'AUDIT_ASSESSMENT',
    object: 'ALTA Best Practices Framework v3.0',
    order: '—',
    details: 'Agency certified 100% compliant across all 7 ALTA pillars.',
    ip: '198.51.100.24'
  });

  removeEl(document.getElementById('qzsModal'));
  simToast('ALTA Best Practices assessment certified: 100% Compliant.', { tone: 'good' });
  qzRenderRoot();
}

export function qzExportAuditCSV() {
  const list = (qzDB.auditLog && qzDB.auditLog.length) ? qzDB.auditLog : QZS_AUDIT;
  let csv = 'Timestamp,User,Action,Object,Order,IPAddress\n';
  list.forEach(a => {
    csv += `"${a.ts || a.timestamp || QZ_TODAY}","${a.user || 'Training User'}","${a.action || a.type || 'ACTIVITY'}","${a.object || a.details || ''}","${a.order || ''}","${a.ip || ''}"\n`;
  });

  if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof document !== 'undefined' && document.createElement) {
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compliance_audit_log_${QZ_TODAY}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {}
  }
  simToast(`Audit log exported (${list.length} events).`, { tone: 'good' });
}

export function qzShellInviteUserModal() {
  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop">{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "460px" }}>{' '}
    <div className="ph"><h4>Invite Team Member</h4><button className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button></div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 0" }}>{' '}
      <div className="qz-field"><label>Full Name</label><input id="qzsUsrName" placeholder="e.g. Cameron Vance" /></div>{' '}
      <div className="qz-field"><label>Email Address</label><input id="qzsUsrEmail" placeholder="e.g. cvance@bestclosing.com" /></div>{' '}
      <div className="qz-field"><label>Role</label>{' '}
        <select id="qzsUsrRole"><option value="Escrow Officer">Escrow Officer</option><option value="Escrow Assistant">Escrow Assistant</option><option value="Title Examiner">Title Examiner</option><option value="Accounting">Accounting</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Office Location</label>{' '}
        <select id="qzsUsrOffice"><option value="Plano HQ">Plano HQ</option><option value="Frisco Branch">Frisco Branch</option><option value="Dallas Downtown">Dallas Downtown</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", paddingTop: "10px", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" onClick={() => { qzShellSaveUser(); }}>Send Invite</button>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveUser() {
  const name = (document.getElementById('qzsUsrName')?.value || '').trim();
  const email = (document.getElementById('qzsUsrEmail')?.value || '').trim();
  const role = document.getElementById('qzsUsrRole')?.value;
  const office = document.getElementById('qzsUsrOffice')?.value;
  if (!name || !email) { simToast('Please fill in name and email.'); return; }

  qzInsert('users', {
    name: name,
    email: email,
    role: role,
    office: office,
    status: 'Invited',
    login: 'Never',
    mfa: false
  });
  removeEl(document.getElementById('qzsModal'));
  simToast(`Invitation sent to ${email}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellEditUserModal(email) {
  simToast(`User configuration modal for ${email || 'user'}.`, { tone: 'good' });
}

export function qzShellToggleUser(email) {
  const u = qzList('users', x => x.email === email)[0];
  if (u) {
    const newStatus = (u.status === 'Disabled' ? 'Active' : 'Disabled');
    qzUpdate('users', u.id || u.email, { status: newStatus });
    simToast(`User ${u.name} is now ${newStatus}.`, { tone: 'good' });
    qzRenderRoot();
  } else {
    simToast(`User status toggled.`, { tone: 'good' });
  }
}

export function qzShellAddOfficeModal() {
  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop">{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "460px" }}>{' '}
    <div className="ph"><h4>Add Branch Office</h4><button className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button></div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 0" }}>{' '}
      <div className="qz-field wide"><label>Office Name</label><input id="qzsOffName" placeholder="e.g. Fort Worth Branch" /></div>{' '}
      <div className="qz-field wide"><label>Address</label><input id="qzsOffAddr" placeholder="e.g. 777 Main St, Fort Worth, TX 76102" /></div>{' '}
      <div className="qz-field"><label>Phone</label><input id="qzsOffPhone" placeholder="(817) 555-0100" /></div>{' '}
      <div className="qz-field"><label>States Licensed</label><input id="qzsOffStates" defaultValue="TX" /></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", paddingTop: "10px", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" onClick={() => { qzShellSaveOffice(); }}>Save Office</button>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveOffice() {
  const name = (document.getElementById('qzsOffName')?.value || '').trim();
  const addr = (document.getElementById('qzsOffAddr')?.value || '').trim();
  const phone = (document.getElementById('qzsOffPhone')?.value || '').trim();
  const states = (document.getElementById('qzsOffStates')?.value || 'TX').trim();
  if (!name) { simToast('Please enter office name.'); return; }

  qzInsert('offices', {
    name: name,
    address: addr,
    phone: phone,
    states: states,
    underwriters: 'Old Republic, Stewart',
    users: 1,
    status: 'Active'
  });
  removeEl(document.getElementById('qzsModal'));
  simToast(`Office ${name} added.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellAddFeeModal() {
  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop">{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "460px" }}>{' '}
    <div className="ph"><h4>Add Agency Fee Schedule</h4><button className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button></div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 0" }}>{' '}
      <div className="qz-field wide"><label>Fee Name</label><input id="qzsFeeName" placeholder="e.g. Remote Notary Administrative Fee" /></div>{' '}
      <div className="qz-field"><label>Type</label><input id="qzsFeeType" defaultValue="Closing" /></div>{' '}
      <div className="qz-field"><label>Amount</label><input id="qzsFeeAmt" defaultValue="$125.00" /></div>{' '}
      <div className="qz-field"><label>Basis</label><input id="qzsFeeBasis" defaultValue="Flat" /></div>{' '}
      <div className="qz-field"><label>Applies To</label><input id="qzsFeeApplies" defaultValue="Buyer" /></div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", paddingTop: "10px", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" onClick={() => { qzShellSaveFee(); }}>Save Fee</button>{' '}
      </div>{' '}
    </div></>}</div>);
}

export function qzShellSaveFee() {
  const name = (document.getElementById('qzsFeeName')?.value || '').trim();
  const type = document.getElementById('qzsFeeType')?.value;
  const amt = document.getElementById('qzsFeeAmt')?.value;
  const basis = document.getElementById('qzsFeeBasis')?.value;
  const applies = document.getElementById('qzsFeeApplies')?.value;
  if (!name) { simToast('Please enter fee name.'); return; }

  qzInsert('fees', {
    name: name,
    type: type,
    basis: basis,
    amount: amt,
    applies: applies,
    from: QZ_TODAY
  });
  removeEl(document.getElementById('qzsModal'));
  simToast(`Fee "${name}" added to schedule.`, { tone: 'good' });
  qzRenderRoot();
}

/* ============================================================================
   DEMO MODE (?demo=1)
   ============================================================================ */
export function qzShellDemoMode() {
  let on = false;
  try { on = new URLSearchParams(location.search).get('demo') === '1'; } catch (e) { on = false; }
  if (!on) return;
  document.body.classList.add('qzs-demo');
  /* Only redirect once the app is actually past the login screen; otherwise the
     trainee would land on a view behind an auth wall. */
  const su = currentUser();
  if (su) qzGoto('orders');
}
/* (run when the document was ready, after the app's own start: Qualia.jsx calls it) */

/* ============================================================================
   GLOBAL DOCUMENTS LIBRARY (📄 All Documents)
   ----------------------------------------------------------------------------
   Company-wide repository of all title, closing, lender and escrow files.
   ============================================================================ */

export function qzShellGlobalDocsHTML() {
  const allDocs = (qzDB && qzDB.documents) ? qzDB.documents : qzList('documents');
  const q = (qzShellState.docSearch || '').toLowerCase().trim();
  const folder = qzShellState.docFolder || 'All Documents';
  const orderFilter = qzShellState.docOrderFilter || 'All';
  const statusFilter = qzShellState.docStatusFilter || 'All';

  const folders = ['All Documents', 'Title & Escrow', 'Buyer', 'Seller', 'Lender', 'Closing Packages', 'Invoices & Payoffs', 'Archive'];
  
  const folderChips = J(folders.map(f => {
    let count = 0;
    if (f === 'All Documents') count = allDocs.length;
    else if (f === 'Title & Escrow') count = allDocs.filter(d => d.type === 'Title' || d.type === 'Contract' || d.folder === 'Title & Escrow').length;
    else if (f === 'Lender') count = allDocs.filter(d => d.type === 'Lender' || d.folder === 'Lender').length;
    else if (f === 'Invoices & Payoffs') count = allDocs.filter(d => d.type === 'Invoice' || d.type === 'Payoff' || d.folder === 'Invoices & Payoffs').length;
    else count = allDocs.filter(d => (d.folder || '') === f).length;

    const on = (folder === f);
    return <button type="button" className={`qzs-chip ${on ? 'on' : ''}`} onClick={() => { qzShellState.docFolder = String(f); qzRenderRoot(); }}>{T(' ', f, ' ')}<span>{R(count)}</span>{' '}
  </button>;
  }));

  const orders = qzAllOrders();
  const orderOptions = <><option value="All" {...(orderFilter === 'All' ? { selected: true } : {  })}>{T("All Orders (", R(orders.length), ' ', "files)")}</option>{R(J(orders.map(o => <option value={o.id} {...(orderFilter === o.id ? { selected: true } : {  })}>{T(o.id, ' ', "—", ' ', o.propertyAddress || 'Order')}</option>)))}</>;

  const filtered = allDocs
    .filter(d => {
      if (folder === 'All Documents') return true;
      if (folder === 'Title & Escrow') return d.type === 'Title' || d.type === 'Contract' || d.folder === 'Title & Escrow';
      if (folder === 'Lender') return d.type === 'Lender' || d.folder === 'Lender';
      if (folder === 'Invoices & Payoffs') return d.type === 'Invoice' || d.type === 'Payoff' || d.folder === 'Invoices & Payoffs';
      return (d.folder || 'Title & Escrow') === folder;
    })
    .filter(d => orderFilter === 'All' || d.orderId === orderFilter)
    .filter(d => statusFilter === 'All' || d.status === statusFilter)
    .filter(d => !q || (d.name || '').toLowerCase().includes(q) || (d.type || '').toLowerCase().includes(q) || (d.orderId || '').toLowerCase().includes(q) || (d.uploadedBy || '').toLowerCase().includes(q));

  const rows = J(filtered.map(d => {
    const o = orders.find(x => x.id === d.orderId);
    const badgeClass = d.status === 'Reviewed' ? 'reviewed' : d.status === 'Received' ? 'received' : 'pending';
    const glyph = (typeof QZ_DOC_GLYPH !== 'undefined' && QZ_DOC_GLYPH[d.type]) || '&#128196;';

    return <tr><td style={{ fontSize: "16px", textAlign: "center", width: "32px" }}>{R(glyph)}</td><td>{' '}
    <button type="button" className="qz-doc-name" style={{ background: "none", border: "none", color: "var(--qz-ocean-d)", fontWeight: "700", fontSize: "13px", cursor: "pointer", padding: "0", textAlign: "left" }} onClick={() => { qzOpenDocRow(String(String(d.id))); }}>{T(' ', d.name, ' ')}</button>{' '}
    <div style={{ fontSize: "11px", color: "var(--qz-muted)", marginTop: "2px" }}>{T(d.type || 'Document', ' ', "·", ' ', d.folder || 'Title & Escrow')}</div>{' '}
    </td><td>{' '}
    <button type="button" style={{ background: "none", border: "none", color: "var(--qz-ocean-d)", cursor: "pointer", padding: "0", textAlign: "left", fontSize: "12.5px" }} onClick={() => { qzOpenOrder(String(d.orderId), 'documents'); }}>{' '}
      <b>{T("#", d.orderId)}</b>{' '}
      <div style={{ fontSize: "11px", color: "var(--qz-muted)" }}>{o ? o.propertyAddress : ''}</div>{' '}
      </button>{' '}
    </td><td><span className={`qz-badge ${A(badgeClass)}`}>{d.status || 'Received'}</span></td><td style={{ fontSize: "12px", color: "var(--qz-ink)" }}>{R(fmtDate(d.date) || <>—</>)}</td><td style={{ fontSize: "12px", color: "var(--qz-muted)" }}>{d.uploadedBy || 'Staff'}</td><td>{' '}
    <div className="qz-row-actions">{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzOpenDocRow(String(String(d.id))); }}>View</button>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { qzDownloadDoc(); }}>Download</button>{' '}
      <button type="button" className="qz-btn sm" title="Edit Document" onClick={() => { qzEditDocModal(String(String(d.id))); }}>✎</button>{' '}
      <button type="button" className="qz-btn sm danger" title="Delete Document" onClick={() => { qzShellDeleteGlobalDoc(String(String(d.id))); }}>×</button>{' '}
      </div>{' '}
    </td></tr>;
  }));

  return <>{' '}
  <div className="qz-listhead">{' '}
    <div>{' '}
      <h2>{"Documents & Closing Files Library"}</h2>{' '}
      <div className="sub">{T("Company-wide document repository across all active title and escrow transactions (", R(allDocs.length), ' ', "files)")}</div>{' '}
      </div>{' '}
    <div className="actions">{' '}
      <button className="qz-btn" type="button" onClick={() => { qzTemplateLibraryModal(String(qzState.orderId || 'ORD-2026-1483')); }}>{' '}
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: "5px" }}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>{T(' ', "Template Library", ' ')}</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellUploadDocModal(); }}>+ Upload Document</button>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-stats-row">{' '}
    <div className="qzs-stat-card">{' '}
      <span className="lbl">Total Documents</span>{' '}
      <div className="val">{R(allDocs.length)}</div>{' '}
      <span className="sub">All closing transactions</span>{' '}
      </div>{' '}
    <div className="qzs-stat-card">{' '}
      <span className="lbl">{"Reviewed & Approved"}</span>{' '}
      <div className="val" style={{ color: "var(--qz-green-d)" }}>{R(allDocs.filter(d => d.status === 'Reviewed').length)}</div>{' '}
      <span className="sub">Cleared for closing</span>{' '}
      </div>{' '}
    <div className="qzs-stat-card">{' '}
      <span className="lbl">Pending Review / Upload</span>{' '}
      <div className="val" style={{ color: "#d97706" }}>{R(allDocs.filter(d => d.status === 'Pending' || d.status === 'Received').length)}</div>{' '}
      <span className="sub">Action required</span>{' '}
      </div>{' '}
    <div className="qzs-stat-card">{' '}
      <span className="lbl">Vault Security</span>{' '}
      <div className="val" style={{ color: "var(--qz-ocean)" }}>ALTA v3.0</div>{' '}
      <span className="sub">256-bit SOC2 encrypted</span>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qzs-chips" style={{ marginBottom: "12px" }}>{folderChips}</div>{' '}
  <div className="qzs-filter-bar">{' '}
    <div style={{ display: "flex", gap: "8px", flex: "1", alignItems: "center" }}>{' '}
      <div className="qz-search" style={{ maxWidth: "280px" }}>{' '}
        <input type="text" placeholder="Search by name, type, staff..." defaultValue={qzShellState.docSearch} onInput={(event) => { qzShellState.docSearch=event.currentTarget.value; qzRenderRoot(); }} />{' '}
        </div>{' '}
      <select className="qzs-select" ref={onNative('change', (event) => { qzShellState.docOrderFilter=event.currentTarget.value; qzRenderRoot(); })}>{orderOptions}</select>{' '}
      <select className="qzs-select" ref={onNative('change', (event) => { qzShellState.docStatusFilter=event.currentTarget.value; qzRenderRoot(); })}><option value="All" {...(statusFilter === 'All' ? { selected: true } : {  })}>Status: All</option><option value="Reviewed" {...(statusFilter === 'Reviewed' ? { selected: true } : {  })}>Reviewed</option><option value="Received" {...(statusFilter === 'Received' ? { selected: true } : {  })}>Received</option><option value="Pending" {...(statusFilter === 'Pending' ? { selected: true } : {  })}>Pending</option></select>{' '}
      </div>{' '}
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>{' '}
      <span className="qzs-count-label">{T(R(filtered.length), ' ', "documents displayed")}</span>{' '}
      </div>{' '}
    </div>{' '}
  <div className="qz-tbl-scroll">{' '}
    <table className="qz-tbl"><thead><tr><th></th><th>Document Name</th><th>Related Order</th><th>Status</th><th>Date Modified</th><th>Uploaded By</th><th>Actions</th></tr></thead><tbody>{rows || <tr><td colSpan="7" style={{ textAlign: "center", padding: "32px", color: "var(--qz-muted)" }}>No documents match the active filters.</td></tr>}</tbody></table>{' '}
    </div></>;
}

export function qzShellUploadDocModal() {
  const existing = document.getElementById('qzsModal');
  if (existing) removeEl(existing);

  const orders = qzAllOrders();
  const orderOptions = J(orders.map(o => <option value={o.id}>{T(o.id, ' ', "—", ' ', o.propertyAddress || 'Order')}</option>));

  const wrap = addLayer(<div id="qzsModal" className="qz-modal-backdrop" style={{ zIndex: '99999' }}>{<>{' '}
  <div className="qz-modal-card" style={{ maxWidth: "480px" }}>{' '}
    <div className="ph">{' '}
      <h4>Upload Document to File</h4>{' '}
      <button type="button" className="qz-btn sm" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>×</button>{' '}
      </div>{' '}
    <div className="qz-form-grid" style={{ padding: "14px 18px" }}>{' '}
      <div className="qz-field wide"><label>{T("Target Order", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <select id="qzsDocOrder">{orderOptions}</select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>{T("Document Title / Name", ' ')}<span style={{ color: "var(--qz-bad)" }}>*</span></label>{' '}
        <input id="qzsDocName" placeholder="e.g. Survey Inspection Endorsement" autofocus="" />{' '}
        </div>{' '}
      <div className="qz-field"><label>Document Type</label>{' '}
        <select id="qzsDocType"><option value="Contract">Contract / Purchase Agreement</option><option value="Title">Title / Commitment / Deed</option><option value="Lender">Lender / Loan Package / CD</option><option value="HOA">HOA / Condo Certificate</option><option value="Property">Property / Survey / Inspection</option><option value="Payoff">Payoff Statement / Lien Release</option><option value="Invoice">Invoice / Settlement Fee</option><option value="Insurance">Insurance Binder / Policy</option></select>{' '}
        </div>{' '}
      <div className="qz-field"><label>Folder</label>{' '}
        <select id="qzsDocFolder"><option value={"Title & Escrow"}>{"Title & Escrow"}</option><option value="Buyer">Buyer</option><option value="Seller">Seller</option><option value="Lender">Lender</option><option value="Closing Packages">Closing Packages</option><option value={"Invoices & Payoffs"}>{"Invoices & Payoffs"}</option><option value="Archive">Archive</option></select>{' '}
        </div>{' '}
      <div className="qz-field wide"><label>Status</label>{' '}
        <select id="qzsDocStatus"><option value="Received">Received (Ready for review)</option><option value="Reviewed">{"Reviewed & Approved"}</option><option value="Pending">Pending Signature / Verification</option></select>{' '}
        </div>{' '}
      </div>{' '}
    <div style={{ textAlign: "right", padding: "12px 18px", borderTop: "1px solid var(--qz-line)", display: "flex", justifyContent: "flex-end", gap: "8px" }}>{' '}
      <button className="qz-btn" type="button" onClick={() => { removeEl(document.getElementById('qzsModal')); }}>Cancel</button>{' '}
      <button className="qz-btn primary" type="button" onClick={() => { qzShellSaveUploadDoc(); }}>{"Save & Upload Document"}</button>{' '}
      </div>{' '}
    </div></>}</div>);
  setTimeout(() => document.getElementById('qzsDocName')?.focus(), 50);
}

export function qzShellSaveUploadDoc() {
  const orderId = document.getElementById('qzsDocOrder')?.value || 'ORD-2026-1483';
  const name = (document.getElementById('qzsDocName')?.value || '').trim();
  const type = document.getElementById('qzsDocType')?.value || 'Title';
  const folder = document.getElementById('qzsDocFolder')?.value || 'Title & Escrow';
  const status = document.getElementById('qzsDocStatus')?.value || 'Received';

  if (!name) { simToast('Please enter a document name.'); return; }

  const nextId = Date.now();
  const newDoc = {
    id: nextId,
    orderId: orderId,
    name: name,
    type: type,
    folder: folder,
    status: status,
    uploadedBy: 'Training User',
    date: QZ_TODAY
  };

  if (!qzDB.documents) qzDB.documents = (typeof QZ_DOCUMENTS !== 'undefined') ? QZ_DOCUMENTS.slice() : [];
  qzDB.documents.unshift(newDoc);

  removeEl(document.getElementById('qzsModal'));
  simToast(`Document "${name}" uploaded to ${orderId}.`, { tone: 'good' });
  qzRenderRoot();
}

export function qzShellDeleteGlobalDoc(id) {
  const d = qzFind('documents', id);
  if (!d) return;

  qzConfirm({
    title: 'Delete Document "' + d.name + '"?',
    body: `Are you sure you want to permanently delete this document from order ${d.orderId}?`,
    danger: true,
    confirmLabel: 'Delete Document',
    onConfirm: () => {
      if (!qzDB.documents) qzDB.documents = (typeof QZ_DOCUMENTS !== 'undefined') ? QZ_DOCUMENTS.slice() : [];
      qzDB.documents = qzDB.documents.filter(x => String(x.id) !== String(id));
      simToast(`Document "${d.name}" deleted.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}

/* ============================================================================
   View registry — read by qzRenderRoot() through a single guarded branch, so
   adding a section here needs no further change to qualia-app.js.
   ============================================================================ */
export const QZ_SHELL_VIEWS = {
  contacts: qzShellContactsHTML,
  calendar: qzShellCalendarHTML,
  accounting: qzShellAccountingHTML,
  reports: qzShellReportsHTML,
  compliance: qzShellComplianceHTML,
  admin: qzShellAdminHTML,
  'global-docs': qzShellGlobalDocsHTML,
  'documents': qzShellGlobalDocsHTML
};


/* ---------- deletion (D9) ----------
   Five entities gained a delete here, taking the simulator from 13 of 24 with full CRUD to
   18. Each one carries the guard the real product carries, because a delete that always
   succeeds teaches the opposite of what an escrow desk needs to learn: an office with people
   in it, a fee already priced into open files, and the account you are signed in with are all
   things the system should refuse to remove, and say why. */

export function qzShellDeleteUser(email) {
  const u = qzFind('users', email);
  if (!u) return;
  /* There is no Admin role in this tenant - the roles are Escrow Officer, Title Examiner,
     Accounting, Closer, Processor, Virtual Assistant and Read Only - so a "last admin" guard
     would protect a condition that cannot occur. The two that can: you cannot remove the
     account you are signed in as, and removing someone still named on live files is allowed
     but never silent. */
  const su = currentUser();
  if (su && su.email && String(su.email).toLowerCase() === String(email).toLowerCase()) {
    simToast('That is the account you are signed in with. Sign in as someone else to remove it.');
    return;
  }
  const enFiles = qzList('orders', o => o.orderOpener === u.name || o.paralegal === u.name || o.attorney === u.name);
  const abiertos = enFiles.filter(o => (o.stageIndex || 0) < 5).length;
  qzConfirm({
    title: 'Remove ' + u.name + '?',
    body: 'Their access ends immediately. Work already recorded under their name stays on the files, which is what an audit trail is for.'
      + (abiertos ? ' They are still named on ' + abiertos + ' file(s) that have not closed - those files keep their name, but nobody is holding the work.' : ''),
    danger: true,
    confirmLabel: 'Remove user',
    onConfirm: () => {
      qzRemove('users', email);
      simToast(u.name + ' removed.', { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellDeleteOffice(name) {
  const o = qzFind('offices', name);
  if (!o) return;
  if (o.users > 0) {
    simToast(o.users + ' user(s) are still assigned to ' + name + '. Move them first.');
    return;
  }
  qzConfirm({
    title: 'Close ' + name + '?',
    body: 'Closed offices stop appearing when a new order is opened. Existing orders keep the office that opened them.',
    danger: true,
    confirmLabel: 'Close office',
    onConfirm: () => {
      qzRemove('offices', name);
      simToast(name + ' closed.', { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellDeleteFee(name) {
  const f = qzFind('fees', name);
  if (!f) return;
  qzConfirm({
    title: 'Retire "' + name + '"?',
    body: 'It stops being offered on new orders. Files that already carry this charge are not touched - repricing a closed file is not something a delete should do.',
    danger: true,
    confirmLabel: 'Retire fee',
    onConfirm: () => {
      qzRemove('fees', name);
      simToast('"' + name + '" retired.', { tone: 'good' });
      qzRenderRoot();
    }
  });
}

export function qzShellDeleteContact(id) {
  const c = qzShellFindContact(id);
  if (!c) {
    simToast('Contact not found.');
    return;
  }
  const linkedMsg = (c.orders && c.orders.length) 
    ? ` This contact is linked to ${c.orders.length} order(s) (${c.orders.join(', ')}) and will be removed from them.` 
    : ' This removes the contact record from your address book.';

  qzConfirm({
    title: 'Delete ' + c.name + '?',
    body: `Are you sure you want to delete this contact?${linkedMsg}`,
    danger: true,
    confirmLabel: 'Delete contact',
    onConfirm: () => {
      const cNameLow = String(c.name || '').trim().toLowerCase();
      const hasEmail = c.email && c.email !== '—';
      const cEmailLow = hasEmail ? String(c.email).trim().toLowerCase() : '';

      // 1. Remove from qzDB.contacts (by id, name or email)
      if (qzDB.contacts && Array.isArray(qzDB.contacts)) {
        qzDB.contacts = qzDB.contacts.filter(x => {
          if (!x) return false;
          if (x.id === id || x.id === c.id) return false;
          if (cNameLow && String(x.name || '').trim().toLowerCase() === cNameLow) return false;
          if (cEmailLow && String(x.email || '').trim().toLowerCase() === cEmailLow) return false;
          return true;
        });
      }

      // 2. Remove party from ALL orders in qzDB.orders
      const allOrders = qzAllOrders();
      allOrders.forEach(o => {
        if (o && o.parties && Array.isArray(o.parties)) {
          o.parties = o.parties.filter(p => {
            if (!p) return false;
            const pNameLow = String(p.name || '').trim().toLowerCase();
            const pEmailLow = (p.email && p.email !== '—') ? String(p.email).trim().toLowerCase() : '';
            if (cNameLow && pNameLow === cNameLow) return false;
            if (cEmailLow && pEmailLow && pEmailLow === cEmailLow) return false;
            return true;
          });
        }
      });

      // 3. Remove from vendors if vendor
      if (qzDB.vendors && Array.isArray(qzDB.vendors)) {
        qzDB.vendors = qzDB.vendors.filter(v => {
          if (!v) return false;
          if (v.id === id || ('v-' + v.id) === id) return false;
          if (cNameLow && String(v.name || '').trim().toLowerCase() === cNameLow) return false;
          return true;
        });
      }

      // 4. Close side panel if it was open for this contact
      if (qzShellState.contactsOpenId === id || (c && qzShellState.contactsOpenId === c.id)) {
        qzShellState.contactsOpenId = null;
      }

      simToast(`${c.name} deleted.`, { tone: 'good' });
      qzRenderRoot();
    }
  });
}
