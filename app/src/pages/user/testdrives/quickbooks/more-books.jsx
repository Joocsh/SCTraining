/* QuickBooks Online test drive, gear-menu pages: Export data, Audit log,
   Resolution center, Subscriptions and billing (was QuickBooks/qbo-more.js, part B). */
import { QB, U, S, L } from './core.js';
import { UI, H, on } from './ui.jsx';
import { V, ACT, K, ic, head, empty, card, plTotals } from './more-kit.jsx';
import { PL_TYPES, download } from './more-data.jsx';

var money = U.money;

/* ═════════ Export data ═════════ */
var EX_REPORTS = ['Profit and Loss', 'Balance Sheet', 'Trial Balance', 'General Ledger', 'Journal', 'Customer Balance Summary', 'Vendor Balance Summary', 'Transaction List by Date'];
var EX_LISTS = ['Customers', 'Vendors', 'Employees', 'Products and services', 'Chart of accounts', 'Terms', 'Payment methods', 'Contractors'];
QB.onReset(function () { V.exSel = {}; EX_REPORTS.concat(EX_LISTS).forEach(function (n) { V.exSel[n] = true; }); });
function csvRow(a) { return a.map(function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }
function exportTable(name, r) {
  var rows = [], f = r[0], t = r[1];
  if (name === 'Profit and Loss') {
    rows.push(['Account', 'Type', 'Total']);
    S.ordered().forEach(function (a) { if (PL_TYPES.indexOf(a.type) < 0) return; var b = L.balance(a.id, { from: f, to: t, children: false }); if (Math.abs(b) > 0.004) rows.push([S.fullName(a.id), a.type, U.r2(b).toFixed(2)]); });
    rows.push(['Net Income', '', plTotals(f, t).net.toFixed(2)]);
  } else if (name === 'Balance Sheet') {
    rows.push(['Account', 'Type', 'Total']);
    S.ordered().forEach(function (a) { if (PL_TYPES.indexOf(a.type) >= 0) return; var b = L.balance(a.id, { to: t, children: false }); if (Math.abs(b) > 0.004) rows.push([S.fullName(a.id), a.type, U.r2(b).toFixed(2)]); });
    rows.push(['Net Income', 'Equity', plTotals(t.slice(0, 4) + '-01-01', t).net.toFixed(2)]);
  } else if (name === 'Trial Balance') {
    rows.push(['Account', 'Debit', 'Credit']);
    S.ordered().forEach(function (a) { var b = L.balance(a.id, { to: t, children: false }); if (Math.abs(b) < 0.005) return; var dr = S.isDebit(a) ? b : -b; rows.push([S.fullName(a.id), dr > 0 ? dr.toFixed(2) : '', dr < 0 ? (-dr).toFixed(2) : '']); });
  } else if (name === 'General Ledger' || name === 'Journal') {
    rows.push(['Date', 'Transaction type', 'No.', 'Name', 'Memo', 'Account', 'Debit', 'Credit']);
    var ents = L.entries(function (p, tx) { return tx.date >= f && tx.date <= t; });
    if (name === 'General Ledger') ents.sort(function (x, y) { return S.fullName(x.p.acct) < S.fullName(y.p.acct) ? -1 : S.fullName(x.p.acct) > S.fullName(y.p.acct) ? 1 : 0; });
    ents.forEach(function (e) { rows.push([U.fmtDate(e.t.date), e.t.type, e.t.no || '', S.payeeName(e.t), e.p.desc || e.t.memo || '', S.fullName(e.p.acct), e.p.amt > 0 ? e.p.amt.toFixed(2) : '', e.p.amt < 0 ? (-e.p.amt).toFixed(2) : '']); });
  } else if (name === 'Customer Balance Summary') {
    rows.push(['Customer', 'Balance']); S.customers.forEach(function (c) { var b = L.custBalance(c.id, false); if (Math.abs(b) > 0.004) rows.push([S.custName(c.id), b.toFixed(2)]); });
  } else if (name === 'Vendor Balance Summary') {
    rows.push(['Vendor', 'Balance']); S.vendors.forEach(function (v) { var b = L.vendBalance(v.id); if (Math.abs(b) > 0.004) rows.push([v.name, b.toFixed(2)]); });
  } else if (name === 'Transaction List by Date') {
    rows.push(['Date', 'Transaction type', 'No.', 'Name', 'Memo', 'Amount']);
    S.find(function (tx) { return tx.date >= f && tx.date <= t; }).sort(function (x, y) { return x.date < y.date ? -1 : 1; }).forEach(function (tx) { rows.push([U.fmtDate(tx.date), tx.type, tx.no || '', S.payeeName(tx), tx.memo || '', (tx.total || 0).toFixed(2)]); });
  } else if (name === 'Customers') {
    rows.push(['Name', 'Company', 'Email', 'Phone', 'Street', 'City', 'State', 'ZIP', 'Open balance']);
    S.customers.forEach(function (c) { rows.push([S.custName(c.id), c.company, c.email, c.phone, c.street, c.city, c.state, c.zip, L.custBalance(c.id, false).toFixed(2)]); });
  } else if (name === 'Vendors') {
    rows.push(['Name', 'Company', 'Email', 'Phone', 'Street', 'City', 'State', 'ZIP', 'Track 1099', 'Open balance']);
    S.vendors.forEach(function (v) { rows.push([v.name, v.company, v.email, v.phone, v.street, v.city, v.state, v.zip, v.track1099 ? 'Yes' : 'No', L.vendBalance(v.id).toFixed(2)]); });
  } else if (name === 'Employees') {
    rows.push(['Name', 'Email', 'Phone', 'Pay type', 'Rate', 'Status']); S.employees.forEach(function (e) { rows.push([e.name, e.email, e.phone, e.payType, e.rate, e.status]); });
  } else if (name === 'Products and services') {
    rows.push(['Name', 'SKU', 'Type', 'Sales description', 'Category', 'Price', 'Cost', 'Qty on hand']);
    S.items.forEach(function (i) { rows.push([i.name, i.sku, i.type, i.desc, i.category, i.price, i.cost, i.qty == null ? '' : i.qty]); });
  } else if (name === 'Chart of accounts') {
    rows.push(['Account', 'Type', 'Detail type', 'QuickBooks balance']); S.ordered().forEach(function (a) { rows.push([S.fullName(a.id), a.type, a.detail, L.balance(a.id).toFixed(2)]); });
  } else if (name === 'Terms') { rows.push(['Terms', 'Days']); U.TERMS.forEach(function (x) { rows.push([x, U.termsDays(x)]); }); }
  else if (name === 'Payment methods') { rows.push(['Payment method']); U.METHODS.forEach(function (x) { rows.push([x]); }); }
  else if (name === 'Contractors') { rows.push(['Name', 'Email', 'W-9 info', 'Paid this year']); S.contractors.forEach(function (c) { rows.push([c.name, c.email, c.w9, c.paid]); }); }
  return rows;
}
K.exportTable = function (n, r) { return exportTable(n, r); };
function ExportData() {
  var list = V.exTab === 'reports' ? EX_REPORTS : EX_LISTS;
  /* the checkboxes are ticked in place, as before */
  var change = function (e) {
    var box = e.currentTarget;
    if (e.target.dataset.all != null) { list.forEach(function (n) { V.exSel[n] = e.target.checked; }); U.$$('[data-ex]', box).forEach(function (c) { c.checked = e.target.checked; }); }
    else if (e.target.dataset.ex) { V.exSel[e.target.dataset.ex] = e.target.checked; box.querySelector('[data-all]').checked = list.every(function (n) { return V.exSel[n]; }); }
  };
  return (
    <>{head('Export data', UI.feedbackLink())}
      <p className="qb-muted">Download your reports and lists. QuickBooks puts them in one file you can open in Excel.</p>
      <div className="qb-tabs"><button type="button" className={V.exTab === 'reports' ? 'on' : ''} data-act="qbm:extab:reports">Reports</button><button type="button" className={V.exTab === 'lists' ? 'on' : ''} data-act="qbm:extab:lists">Lists</button></div>
      {V.exTab === 'reports' ? <div className="qb-filters">{UI.field('Report period', UI.select('exRange', U.RANGES, V.exRange, { onChange: function (e) { V.exRange = e.target.value; } }))}</div> : null}
      <div className="qbm-ex" ref={on({ change: change })}><label className="qbm-chk qbm-ex-all"><input type="checkbox" data-all="" defaultChecked={list.every(function (n) { return V.exSel[n]; })} />{' '}<b>Select all</b></label>{list.map(function (n) {
        return <label key={n} className="qbm-chk"><input type="checkbox" data-ex={n} defaultChecked={!!V.exSel[n]} />{' ' + n}</label>;
      })}</div><div className="qbm-acts">{UI.btn('Export to Excel', { kind: 'primary', act: 'qbm:exgo', icon: 'export' })}</div>
    </>
  );
}
QB.view('exportdata', ExportData);
ACT.extab = function (a) { V.exTab = a[0]; QB.render(); };
ACT.exgo = function () {
  var list = (V.exTab === 'reports' ? EX_REPORTS : EX_LISTS).filter(function (n) { return V.exSel[n]; });
  if (!list.length) return UI.toast('Select at least one ' + (V.exTab === 'reports' ? 'report' : 'list') + '.', 'err');
  var r = U.range(V.exRange), out = [];
  list.forEach(function (n) {
    out.push(csvRow([S.company.name])); out.push(csvRow([n + (V.exTab === 'reports' ? ' (' + U.fmtDate(r[0]) + ' - ' + U.fmtDate(r[1]) + ')' : '')]));
    exportTable(n, r).forEach(function (row) { out.push(csvRow(row)); });
    out.push('');
  });
  download('QuickBooks_' + (V.exTab === 'reports' ? 'Reports' : 'Lists') + '_' + U.today() + '.csv', '﻿' + out.join('\r\n'));
  UI.toast(list.length + ' ' + (V.exTab === 'reports' ? 'report' : 'list') + (list.length === 1 ? '' : 's') + ' exported.');
};

/* ═════════ Audit log ═════════ */
function seedAudit() {
  if (V.auditSeed) return V.auditSeed;
  var out = [], days = {};
  S.txns.filter(function (t) { return !t.hidden && !t.system; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }).slice(0, 70).forEach(function (t, i) {
    var d = U.toDate(t.date); d.setHours(8 + (i * 7) % 9, (i * 13) % 60, (i * 29) % 60);
    out.push({ when: d, user: 'Craig Carlson', event: 'Added ' + t.type + (t.no ? ' ' + t.no : ''), name: S.payeeName(t), date: t.date, amount: t.total, txn: t.id, kind: 'txn' });
    days[t.date] = d;
  });
  Object.keys(days).forEach(function (iso) { var d = U.toDate(iso); d.setHours(7, 55, 2); out.push({ when: d, user: 'Craig Carlson', event: 'Signed in', name: '', date: '', amount: null, kind: 'login' }); });
  var d1 = U.toDate(U.addDays(U.today(), -40)); d1.setHours(10, 4, 0);
  out.push({ when: d1, user: 'Craig Carlson', event: 'Edited Company settings', name: '', date: '', amount: null, kind: 'settings' });
  var d2 = U.toDate(U.addDays(U.today(), -38)); d2.setHours(11, 30, 0);
  out.push({ when: d2, user: 'Craig Carlson', event: 'Added Customer Amy\'s Bird Sanctuary', name: "Amy's Bird Sanctuary", date: '', amount: null, kind: 'list' });
  V.auditSeed = out;
  return out;
}
function fmtWhen(d) { var h = d.getHours(), m = d.getMinutes(), s = d.getSeconds(); return U.MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + ' ' + ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + ' ' + (h < 12 ? 'am' : 'pm'); }
function AuditLog() {
  var all = S.audit.map(function (e) { return Object.assign({ kind: /Signed/.test(e.event) ? 'login' : 'txn', live: true }, e); }).concat(seedAudit());
  var users = {}; all.forEach(function (e) { users[e.user] = 1; });
  var since = V.auRange === 'all' ? null : U.addDays(U.today(), V.auRange === 'today' ? 0 : V.auRange === '7' ? -7 : -30);
  var rows = all.filter(function (e) {
    if (V.auUser && e.user !== V.auUser) return false;
    if (since && U.iso(e.when) < since) return false;
    if (V.auEvent && e.kind !== V.auEvent) return false;
    return true;
  }).sort(function (a, b) { return b.when - a.when; }).map(function (e, i) { e.id = 'au' + i; return e; });
  V.auRows = rows;
  var setter = function (n) { return function (e) { V[n] = e.target.value; QB.render(); }; };
  return (
    <>{head('Audit log', <>{UI.feedbackLink()}{UI.btn('Audit Log report', { kind: 'secondary', act: 'report:Audit Log' })}</>)}
      <div className="qb-filters">{UI.field('User', UI.select('auUser', [['', 'All users']].concat(Object.keys(users)), V.auUser, { onChange: setter('auUser') }))}
        {UI.field('Date changed', UI.select('auRange', [['all', 'All dates'], ['today', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days']], V.auRange, { onChange: setter('auRange') }))}
        {UI.field('Events', UI.select('auEvent', [['', 'All events'], ['txn', 'Transactions'], ['list', 'Lists'], ['login', 'Sign in/Sign out'], ['settings', 'Settings']], V.auEvent, { onChange: setter('auEvent') }))}</div>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'when', label: 'Date changed', render: function (e) { return fmtWhen(e.when); } },
        { key: 'user', label: 'User' }, { key: 'event', label: 'Event' }, { key: 'name', label: 'Name' },
        { key: 'date', label: 'Date', render: function (e) { return e.date ? U.fmtDate(e.date) : ''; } },
        { key: 'amount', label: 'Amount', align: 'right', render: function (e) { return e.amount == null ? '' : U.money(e.amount); } },
        { key: 'hist', label: 'History', sort: false, render: function (e) { return e.kind === 'login' ? '' : <button type="button" className="qb-link" data-act={'qbm:auhist:' + e.id}>View</button>; } }
      ], rows, { pageSize: 25, empty: 'No events match these filters.' })}
    </>
  );
}
QB.view('auditlog', AuditLog);
ACT.auhist = function (a) {
  var e = V.auRows.filter(function (x) { return x.id === a[0]; })[0]; if (!e) return;
  var t = e.txn && S.txn[e.txn];
  UI.modal('Audit history', <table className="qbm-rtable"><tbody><tr><td>Event</td><td>{e.event}</td></tr><tr><td>Date changed</td><td>{fmtWhen(e.when)}</td></tr><tr><td>User</td><td>{e.user}</td></tr>
    {e.name ? <tr><td>Name</td><td>{e.name}</td></tr> : null}{e.date ? <tr><td>Transaction date</td><td>{U.fmtDate(e.date)}</td></tr> : null}
    {e.amount != null ? <tr><td>Amount</td><td>{U.money(e.amount)}</td></tr> : null}</tbody></table>, {
    buttons: t ? [['Close', 'secondary'], ['Open transaction', 'primary', function () { QB.openTxn(t.id); }]] : [['Close', 'primary']]
  });
};

/* ═════════ Resolution center ═════════ */
function Resolution() {
  return (
    <>{head('Resolution center', UI.feedbackLink())}{empty({
      art: <svg viewBox="0 0 160 120" {...H('<circle cx="80" cy="60" r="42" fill="#e7f6e5"/><path d="m60 60 14 14 28-30" stroke="#108000" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')} />,
      title: 'Nothing to resolve', text: 'You\'re all caught up. When QuickBooks finds something in your books that needs attention, like a transaction that doesn\'t balance, it shows up here.',
      actions: UI.btn('Back to home', { kind: 'secondary', act: 'go:home' })
    })}</>
  );
}
QB.view('resolution', Resolution);

/* ═════════ Subscriptions and billing ═════════ */
function Billing() {
  var billable = S.users.filter(function (u) { return ['Reports only', 'Time tracking only'].indexOf(u.role) < 0; }).length;
  return (
    <>{head('Subscriptions and billing', UI.feedbackLink())}
      <div className="qb-banner">{ic('info')}<span><b>Test drive account.</b> This sample company has no subscription, and nothing is ever billed.</span></div>
      <div className="qbm-grid2">
        {card('', <><div className="qbm-plan-cur"><span className="qbm-kicker">Your plan</span><h2>QuickBooks Online Plus</h2><span className="qbm-tag qbm-tag-ok">Active · Test drive</span></div>
          <div className="qbm-kvrow"><span>Billable users</span><b>{billable + ' of 5'}</b></div><div className="qbm-kvrow"><span>Chart of accounts</span><b>{S.accounts.filter(function (a) { return a.active !== false; }).length + ' of 250'}</b></div>
          <div className="qbm-kvrow"><span>Billing</span><b>Not billed</b></div><div className="qbm-kvrow"><span>Company ID</span><b>Test drive</b></div>
          <div className="qbm-acts">{UI.btn('Change plan', { kind: 'secondary', act: 'qbm:plans' })}</div></>)}
        {card('ADD-ONS', [['Payroll', 'Not subscribed', 'go:payroll-signup', 'Learn more'], ['Payments', 'Not set up', 'qbh:getpaid', 'Learn more'], ['QuickBooks Time', 'Included with Payroll Premium and Elite', 'go:time', 'View'], ['Live Bookkeeping', 'Not subscribed', 'shell:experts', 'Learn more']].map(function (x) {
          return <div key={x[0]} className="qbm-addon"><div><b>{x[0]}</b><span>{x[1]}</span></div><button type="button" className="qb-link" data-act={x[2]}>{x[3]}</button></div>;
        }))}</div>
      {card('BILLING DETAILS', <><div className="qbm-kvrow"><span>Payment method</span><b>None listed</b></div><div className="qbm-kvrow"><span>Billing address</span><b>{[S.company.street, S.company.city, S.company.state, S.company.zip].filter(Boolean).join(', ') || 'None listed'}</b></div><div className="qbm-kvrow"><span>Billing email</span><b>{S.company.email || ''}</b></div>
        <h4 className="qbm-sub">Billing history</h4><p className="qb-muted">No invoices yet.</p></>)}
    </>
  );
}
QB.view('billing', Billing);
ACT.plans = function () {
  var plans = [['Simple Start', '1 user', 'Track income and expenses, send invoices, run basic reports'], ['Essentials', '3 users', 'Adds bill management and time tracking'], ['Plus', '5 users', 'Adds inventory, projects, and classes and locations'], ['Advanced', '25 users', 'Adds custom roles, batch actions, and workflow automation']];
  UI.modal('Change plan', <><div className="qbm-plan-pick">{plans.map(function (x) { return <div key={x[0]} className={'qbm-pp' + (x[0] === 'Plus' ? ' on' : '')}><b>{x[0]}</b><span>{x[1]}</span><p>{x[2]}</p>{x[0] === 'Plus' ? <span className="qbm-tag qbm-tag-ok">Current plan</span> : null}</div>; })}</div><p className="qb-muted qbm-small">Plan changes aren't available in the test drive.</p></>, { wide: true, buttons: [['Close', 'primary']] });
};
