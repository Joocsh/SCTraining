/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Expenses & Bills app, more views
   (was part of QuickBooks/qbo-expenses.js): vendordetail, bills,
   bill-payments.
   ══════════════════════════════════════════════════════════ */
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QB, U, S, L } from './core.js';
import { UI, on, now } from './ui.jsx';
import { usePage, usePageOn } from './shell.jsx';
import {
  st, setCur, ic, inR, sum, plural, vname, rangeLabel, rerender, tbl, signed, catText, lastPayDate, isOverdue, openBills,
  actLinks, iconBtn, modalK, vendorIdByName, LIST_TYPES
} from './expenses-lib.jsx';
import { typeMatch, VD_TYPES, vdStatus, vdAction } from './expenses-views.jsx';

/* ═════════════ Vendor detail ═════════════ */
/* the vendor list on the left; the search hides items in place */
function VdList({ list, id }) {
  const [q, setQ] = useState(st.vdq.trim().toLowerCase());
  return (
    <aside className="qbe-vd-list"><div className="qbe-vd-lhead"><button type="button" className="qb-icon-btn" data-act="new:vendor" aria-label="New vendor" title="New vendor">{ic('plus')}</button><span className="qb-grow"></span><span className="qb-muted qbe-small">{list.length + ' vendors'}</span></div>
      <div className="qb-search-box qbe-vd-search"><input className="qb-input" data-qbe="vdq" placeholder="Search by name or details" defaultValue={st.vdq} ref={on({
        input: function (e) { st.vdq = e.target.value; var v = e.target.value.trim().toLowerCase(); now(function () { setQ(v); }); }
      })} />{ic('search')}</div>
      <div className="qbe-vd-items">{list.map(function (x) {
        var hay = (x.name + ' ' + (x.company || '') + ' ' + (x.email || '') + ' ' + (x.phone || '')).toLowerCase();
        return <a key={x.id} className={'qbe-vd-item' + (x.id === id ? ' on' : '')} href={'#/vendordetail?id=' + x.id} data-hay={hay} style={!q || hay.indexOf(q) >= 0 ? undefined : { display: 'none' }}><span>{x.name}</span><b>{U.money(L.vendBalance(x.id))}</b></a>;
      })}</div></aside>
  );
}
function VendorDetail({ params }) {
  usePageOn({
    change: function (e) {
      if (e.target.matches('[data-qbe="vdtype"]')) { st.vdType = e.target.value; rerender(); }
      if (e.target.matches('[data-qbe="vddate"]')) { st.vdDate = e.target.value; rerender(); }
    }
  });
  var v = S.vend[params.id];
  if (!v) return <><a className="qbe-back" href="#/vendors">{ic('caretLeft')}Vendors</a><div className="qb-empty-page"><h1>Vendor not found</h1><p>This vendor may have been removed.</p></div></>;
  var tab = params.tab || 'list', id = v.id;
  var bal = L.vendBalance(id), overdue = sum(openBills(id).filter(isOverdue), L.openBalance);
  var addr = [v.street, [v.city, [v.state, v.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')].filter(Boolean).join(', ');
  var list = S.vendors.filter(function (x) { return x.active !== false || x.id === id; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  var tabs = [['list', 'Transaction List'], ['details', 'Vendor Details'], ['notes', 'Notes'], ['docs', 'Documents']];
  var body = null;
  if (tab === 'list') {
    var dates = [['all', 'All dates']].concat(U.RANGES.filter(function (r) { return r[0] !== 'all'; }));
    var r = U.range(st.vdDate);
    var rows = S.find(function (t) { return t.payee === id && LIST_TYPES.indexOf(t.type) >= 0 && inR(t.date, r) && typeMatch(t, st.vdType); })
      .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.created - a.created; })
      .map(function (t) { return { id: t.id, date: t.date, type: t.type, no: t.no || '', payee: S.payeeName(t), cat: catText(t), total: signed(t), status: vdStatus(t).text, t: t }; });
    var t = tbl({ className: 'qbe-tbl' }, 'vd-' + id, [
      { key: 'date', label: 'Date', render: function (x) { return U.fmtDate(x.date); } },
      { key: 'type', label: 'Type' }, { key: 'no', label: 'No.' }, { key: 'payee', label: 'Payee' },
      { key: 'cat', label: 'Category' },
      { key: 'total', label: 'Total', align: 'right', render: function (x) { return U.num(x.total); } },
      { key: 'status', label: 'Status', render: function (x) { return UI.statusHtml(vdStatus(x.t)); } },
      { key: 'act', label: 'Action', align: 'right', sort: false, render: function (x) { return vdAction(x.t); } }
    ], rows, { check: true, rowAct: function (x) { return 'txn:' + x.id; }, sortKey: 'date', sortDir: 'desc', pageSize: 50, pager: true, empty: 'There are no transactions for this vendor in this view.' });
    setCur(t.api);
    body = <><div className="qbe-bar">
      <button type="button" className="qb-btn qb-btn-tertiary qbe-batch" data-act="qbe:menu:batch"><span>Batch actions</span>{ic('caretDown')}</button>
      {UI.field('Type', UI.select('qbeVdType', VD_TYPES, st.vdType, { 'data-qbe': 'vdtype' }))}{UI.field('Date', UI.select('qbeVdDate', dates, st.vdDate, { 'data-qbe': 'vddate' }))}
      <span className="qb-grow"></span>{iconBtn('print', 'qbe:printpage', 'Print')}</div>{t.el}</>;
  } else if (tab === 'details') {
    var kv = [['Vendor', v.name], ['Company', v.company], ['Display name', v.name], ['Email', v.email], ['Phone', v.phone], ['Billing address', addr], ['Terms', v.terms || 'Net 30'],
      ['Track payments for 1099', v.track1099 ? 'Yes' : 'No'], ['Business ID No.', st.taxIds[id] ? 'On file' : ''], ['Bill Pay ACH info', v.achInfo || 'Missing'], ['Notes', v.notes]];
    body = (
      <div className="qbe-card qbe-details"><div className="qbe-details-head"><b>Vendor details</b><button type="button" className="qb-btn qb-btn-tertiary qb-btn-sm" data-act={'qbe:vedit:' + id}>{ic('pencil')}<span>Edit</span></button></div>
        <div className="qbe-details-grid">{kv.map(function (k) { return [<div key={k[0] + 't'} className="qbe-dt">{k[0]}</div>, <div key={k[0] + 'd'} className="qbe-dd">{k[1] ? k[1] : <span className="qb-muted">—</span>}</div>]; })}</div></div>
    );
  } else if (tab === 'notes') {
    body = (
      <div className="qbe-card qbe-notes"><label className="qb-label" htmlFor="qbeNotes">Notes</label><textarea id="qbeNotes" className="qb-input qbe-notes-ta" rows="8" placeholder="Add notes about this vendor" defaultValue={v.notes || ''}></textarea>
        <div className="qbe-notes-foot"><button type="button" className="qb-btn qb-btn-primary" data-act={'qbe:vsavenotes:' + id}>Save</button></div></div>
    );
  } else {
    var docs = st.vendDocs[id] || [];
    body = <><div className="qbe-drop" data-act={'qbe:vdupload:' + id}>{ic('upload')}<div><b>Drag and drop files here or select files</b><div className="qb-muted qbe-small">Supported formats: PDF, PNG, JPEG, HEIC.</div></div><span className="qb-btn qb-btn-secondary qb-btn-sm">Upload</span></div>
      {docs.length ? <table className="qb-table qbe-docs"><thead><tr><th>File name</th><th>Size</th><th>Uploaded</th><th></th></tr></thead><tbody>{docs.map(function (d, i) {
        return <tr key={i}><td>{ic('doc')}{' ' + d.name}</td><td>{Math.max(1, Math.round(d.size / 1024)) + ' KB'}</td><td>{U.fmtDate(d.date)}</td><td className="ta-r"><button type="button" className="qb-link" data-act={'qbe:vddoc:' + id + ':' + i}>Remove</button></td></tr>;
      })}</tbody></table> : <p className="qb-muted">No documents yet. Attach W-9s, contracts and invoices from this vendor.</p>}</>;
  }
  return (
    <div className="qbe-vd"><VdList list={list} id={id} /><div className="qbe-vd-main">
      <a className="qbe-back" href="#/vendors">{ic('caretLeft')}Vendors</a>
      <div className="qbe-vd-titlerow"><h1>{v.name}</h1>
        <button type="button" className="qb-icon-btn" data-act={'qbe:vmail:' + id} aria-label="Email" title={v.email || 'No email'}>{ic('mail')}</button>
        <button type="button" className="qb-icon-btn" data-act={'qbe:vphone:' + id} aria-label="Phone" title={v.phone || 'No phone'}>{ic('phone')}</button>
        {v.active === false ? <span className="qbe-tag">Inactive</span> : null}<span className="qb-grow"></span>{UI.feedbackLink()}
        {UI.split('Edit', [[v.active === false ? 'Make active' : 'Make inactive', 'qbe:vinact:' + id], ['Add payment info', 'qbe:ach:' + id]], { kind: 'secondary', act: 'qbe:vedit:' + id })}
        {UI.split('New transaction', [['Bill', 'qbe:vform:Bill:' + id], ['Expense', 'qbe:vform:Expense:' + id], ['Check', 'qbe:vform:Check:' + id], ['Purchase order', 'qbe:vform:Purchase Order:' + id], ['Vendor credit', 'qbe:vform:Vendor Credit:' + id], ['Bill payment', 'qbe:paybal:' + id]], { kind: 'primary', act: 'qbe:vnew:' + id })}</div>
      <div className="qbe-vd-cards"><div className="qbe-card qbe-vd-info">
        <div className="qbe-kv"><span>Company</span><b>{v.company || ''}</b></div>
        <div className="qbe-kv"><span>Billing address</span><b>{addr}</b></div>
        <div className="qbe-kv"><span>Email</span><b>{v.email ? <a href="#" data-act={'qbe:vmail:' + id}>{v.email}</a> : null}</b></div>
        <div className="qbe-kv"><span>Phone</span><b>{v.phone || ''}</b></div>
        <div className="qbe-kv"><span>Notes</span><b>{v.notes ? <>{v.notes + ' '}<button type="button" className="qb-link" data-act={'qbe:vnotes:' + id}>Edit</button></> : <button type="button" className="qb-link" data-act={'qbe:vnotes:' + id}>Add notes</button>}</b></div>
      </div><div className="qbe-card qbe-vd-sum"><div className="qb-card-title">Summary</div>
        <div className="qbe-sum-row"><i style={{ background: '#ffc400' }}></i><div><div className="qbe-sum-amt">{U.money(bal)}</div><div className="qbe-sum-lbl">Open balance</div></div></div>
        <div className="qbe-sum-row"><i style={{ background: '#d52b1e' }}></i><div><div className="qbe-sum-amt">{U.money(overdue)}</div><div className="qbe-sum-lbl">Overdue payment</div></div></div></div></div>
      <div className="qb-tabs">{tabs.map(function (t) { return <button key={t[0]} type="button" className={tab === t[0] ? 'on' : ''} data-act={'go:vendordetail?id=' + id + '&tab=' + t[0]}>{t[1]}</button>; })}</div>
      <div className="qbe-vd-body">{body}</div></div></div>
  );
}
QB.view('vendordetail', VendorDetail);

/* ═════════════ Bills ═════════════ */
export function autofillAddress() { return 'sample-company-4620+expenses@assist.intuit.com'; }
export function emailSettings() {
  modalK('Manage email settings', <><p>Anyone with this address can forward bills and receipts to QuickBooks. We read each file and create a bill or expense for you to review.</p>
    {UI.field('Forwarding address', <input className="qb-input" readOnly defaultValue={autofillAddress()} />)}
    <label className="qbe-toggle-row">{UI.toggle('qbeAutoBills', st.autoBills !== false)}<span>Create bills automatically from forwarded files</span></label></>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) { st.autoBills = m.querySelector('[name=qbeAutoBills]').checked; UI.toast('Email settings saved.'); }]]
  });
}
export function howBills() {
  modalK('How to manage bills', <ol className="qbe-steps-list"><li><b>Add bills</b> as they arrive: upload a file, forward it by email, or enter it with Add bill.</li><li><b>Review</b> bills QuickBooks created for you in For review.</li><li><b>Track</b> what is due in Unpaid. Overdue bills show an orange flag.</li><li><b>Pay</b> with Schedule payment, Pay bills, or Mark as paid if you paid outside QuickBooks.</li><li><b>Automate</b> repeat bills with a recurring template.</li></ol>, { buttons: [['Got it', 'primary']] });
}
export function useRecurring(i) {
  var r = st.recBills()[i]; if (!r) return;
  var vid = vendorIdByName(r.payee);
  QB.openForm('Bill', { vendor: vid, payee: vid, amount: r.amount, memo: r.name, template: r });
}
/* The bills table. The plain page added the item count inside the table's
   box after drawing it, so the table's own redraw (sort, select all) dropped it. */
function BillsTable({ table, count }) {
  const [host, setHost] = useState(null);
  const gone = useRef(false);
  const [, setGone] = useState(false);
  const page = usePage();
  useLayoutEffect(() => {
    /* (on its first mount the page element's ref is not set yet when this runs) */
    var pg = page.el || document.querySelector('#qbMain > .qb-page');
    var h = pg && pg.querySelector('.qbe-tbl');
    if (!h) return;
    var cap = function (e) {
      if (gone.current) return;
      if (e.target.closest('th[data-sort]') || e.target.closest('[data-chk="all"]')) { gone.current = true; now(function () { setGone(true); }); }
    };
    h.addEventListener('click', cap, true);
    setHost(h);
  }, []);
  return <>{table}{host && !gone.current ? createPortal(<div className="qbe-items">{count}</div>, host) : null}</>;
}
function Bills({ params }) {
  usePageOn({
    change: function (e) {
      if (e.target.matches('[data-qbe="bvendor"]')) { st.bill.vendor = e.target.value; rerender(); }
      if (e.target.matches('[data-qbe="bdate"]')) { st.bill.date = e.target.value; rerender(); }
      if (e.target.matches('[data-qbe-bcol]')) { st.billCols[e.target.dataset.qbeBcol] = e.target.checked; rerender(); }
    }
  });
  var tab = params.tab || 'unpaid', f = st.bill;
  var actions = <><button type="button" className="qb-link qbe-hlink" data-act="qbe:emailset">Manage email settings</button>
    {UI.split('Pay bills', [['Pay bills', 'form:Pay Bills'], ['Schedule online payments', 'form:Pay Bills'], ['Write checks', 'form:Check']], { kind: 'secondary', act: 'form:Pay Bills' })}
    {UI.split('Add bill', [['Create bill', 'form:Bill'], ['Upload from computer', 'qbe:upload'], ['Create recurring bill', 'go:recurring']], { kind: 'dark', act: 'form:Bill' })}</>;
  var tabs = [['review', 'For review'], ['unpaid', 'Unpaid'], ['paid', 'Paid'], ['recurring', 'Recurring']];
  var top = (
    <>
      {UI.pageHead('Bills', { actions: actions })}
      <div className="qbe-info">{ic('info')}<span>Anyone can autofill multiple receipts or create bills and expenses by sending files to: <b>{autofillAddress()}</b> <button type="button" className="qb-link" data-act="qbe:copyaddr">Copy</button></span><span className="qb-grow"></span><button type="button" className="qb-link qbe-howto" data-act="qbe:howbills">How to manage bills{ic('caretRight')}</button></div>
      <div className="qb-tabs">{tabs.map(function (t) {
        return <button key={t[0]} type="button" className={tab === t[0] ? 'on' : ''} data-act={'go:bills?tab=' + t[0]}>{t[1]}{t[0] === 'recurring' ? <>{' '}<span className="qb-badge">NEW</span></> : null}{t[0] === 'review' && st.review.length ? ' (' + st.review.length + ')' : null}</button>;
      })}</div>
    </>
  );
  if (tab === 'review') {
    if (!st.review.length) {
      return <>{top}<div className="qbe-empty">{QB.art('docs')}<h3>No bills to review</h3><p>Upload bills and receipts, or forward them to your QuickBooks email address. We pull out the details and create bills for you to review.</p><button type="button" className="qb-btn qb-btn-primary" data-act="qbe:upload">{ic('upload')}<span>Upload</span></button></div></>;
    }
    return <>{top}<div className="qbe-bar"><span className="qb-muted">{plural(st.review.length, 'file') + ' waiting for review'}</span><span className="qb-grow"></span><button type="button" className="qb-btn qb-btn-secondary" data-act="qbe:upload">{ic('upload')}<span>Upload</span></button></div>
      <div className="qb-table-wrap"><table className="qb-table"><thead><tr><th>File</th><th>Uploaded</th><th>Vendor</th><th className="ta-r">Amount</th><th className="ta-r">Action</th></tr></thead><tbody>{st.review.map(function (r) {
        return <tr key={r.id}><td>{ic('doc')}{' ' + r.name}</td><td>{U.fmtDate(r.date)}</td><td className="qb-muted">Needs review</td><td className="ta-r">$0.00</td><td className="ta-r">{actLinks('Review', 'qbe:review:' + r.id, [['Delete', 'qbe:reviewdel:' + r.id]])}</td></tr>;
      })}</tbody></table></div></>;
  }
  if (tab === 'recurring') {
    var recs = st.recBills();
    return <>{top}<div className="qbe-bar"><span className="qb-muted">Recurring bill templates create bills on a schedule or remind you when they are due.</span><span className="qb-grow"></span><button type="button" className="qb-btn qb-btn-secondary" data-act="go:recurring">Manage templates</button></div>
      <div className="qb-table-wrap"><table className="qb-table"><thead><tr><th>Template name</th><th>Vendor</th><th>Type</th><th>Interval</th><th>Previous date</th><th>Next date</th><th className="ta-r">Amount</th><th className="ta-r">Action</th></tr></thead><tbody>
        {recs.length ? recs.map(function (r, i) {
          return <tr key={i}><td>{r.name}</td><td>{r.payee}</td><td>{r.txnType}</td><td>{r.interval || ''}</td><td>{U.fmtDate(r.prev)}</td><td>{U.fmtDate(r.next)}</td><td className="ta-r">{U.num(r.amount)}</td><td className="ta-r">
            {actLinks('Use', 'qbe:recuse:' + i, [['Edit', 'go:recurring'], ['Skip next date', 'qbe:recskip:' + i], ['Delete', 'qbe:recdel:' + i]])}</td></tr>;
        }) : <tr className="qb-empty-row"><td colSpan="8">No recurring bills yet.</td></tr>}</tbody></table></div></>;
  }

  /* Unpaid / Paid */
  var dr = U.range(f.date), dueR = U.range(f.due);
  var vendOpts = [['', 'All']].concat(S.vendors.filter(function (v) { return S.txns.some(function (t) { return t.type === 'Bill' && t.payee === v.id; }); }).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (v) { return [v.id, v.name]; }));
  var dateOpts = [['all', 'All dates'], ['this-month', 'This Month'], ['last-month', 'Last Month'], ['this-quarter', 'This Quarter'], ['last-quarter', 'Last Quarter'], ['this-year', 'This Year'], ['last-year', 'Last Year'], ['last-12-months', 'Last 12 Months']];
  var chips = [];
  if (f.date !== 'all') chips.push(UI.chip('Bill Date: ' + U.fmtDate(dr[0]) + '-' + U.fmtDate(dr[1]), 'qbe:billchip:date'));
  if (f.vendor) chips.push(UI.chip('Vendor: ' + vname(f.vendor), 'qbe:billchip:vendor'));
  if (f.status) chips.push(UI.chip('Status: ' + { overdue: 'Overdue', soon: 'Due soon', later: 'Due later' }[f.status], 'qbe:billchip:status'));
  if (f.due !== 'all') chips.push(UI.chip('Due date: ' + rangeLabel(f.due), 'qbe:billchip:due'));

  var paidTab = tab === 'paid';
  var bills = S.find(function (t) {
    if (t.type !== 'Bill' || !inR(t.date, dr)) return false;
    if (f.vendor && t.payee !== f.vendor) return false;
    var open = L.openBalance(t) > 0.004;
    if (paidTab ? open : !open) return false;
    if (!paidTab) {
      if (!inR(t.due || t.date, dueR)) return false;
      var tone = L.status(t);
      if (f.status === 'overdue' && tone.tone !== 'overdue') return false;
      if (f.status === 'soon' && tone.text !== 'Due soon') return false;
      if (f.status === 'later' && tone.text !== 'Due later') return false;
    }
    return true;
  });
  var rows = bills.map(function (t) {
    var pd = paidTab ? lastPayDate(t) : '';
    return { id: t.id, vendor: S.payeeName(t), due: t.due || t.date, date: t.date, no: t.no || '', cat: catText(t), amount: t.total, open: L.openBalance(t), paidOn: pd, t: t };
  });
  var bc = st.billCols, cols = [{ key: 'vendor', label: 'Vendor', render: function (r) { return <a className="qb-name-link" href={'#/vendordetail?id=' + r.t.payee}>{r.vendor}</a>; } }];
  if (bc.no) cols.push({ key: 'no', label: 'Bill no.' });
  if (bc.date || paidTab) cols.push({ key: 'date', label: 'Bill date', render: function (r) { return U.fmtDate(r.date); } });
  if (bc.cat) cols.push({ key: 'cat', label: 'Category' });
  if (paidTab) {
    cols.push({ key: 'paidOn', label: 'Payment date', render: function (r) { return U.fmtDate(r.paidOn); } });
    cols.push({ key: 'amount', label: 'Bill amount', align: 'right', render: function (r) { return U.num(r.amount); } });
    cols.push({ key: 'status', label: 'Status', sort: false, render: function () { return UI.statusHtml({ text: 'Paid', tone: 'paid' }); } });
    cols.push({ key: 'act', label: 'Action', align: 'right', sort: false, render: function (r) { return actLinks('View/Edit', 'txn:' + r.id, [['Copy', 'qbe:copy:' + r.id], ['Delete', 'qbe:del:' + r.id]]); } });
  } else {
    cols.push({ key: 'due', label: 'Due date', render: function (r) { return U.fmtDate(r.due); } });
    cols.push({ key: 'amount', label: 'Bill amount', align: 'right', render: function (r) { return U.num(r.amount); } });
    cols.push({ key: 'open', label: 'Open balance', align: 'right', render: function (r) { return U.num(r.open); } });
    cols.push({ key: 'status', label: 'Status', sort: function (r) { return r.due; }, render: function (r) { return UI.statusHtml(L.status(r.t)); } });
    cols.push({ key: 'act', label: 'Action', align: 'right', sort: false, render: function (r) { return actLinks('Schedule payment', 'qbe:paybill:' + r.id, [['Mark as paid', 'qbe:markpaid:' + r.id], ['Pay now', 'qbe:paybill:' + r.id], ['Edit', 'txn:' + r.id], ['Delete', 'qbe:del:' + r.id]]); } });
  }
  var lead = cols.length - (paidTab ? 3 : 4) + 1; /* columns before the first money column, plus the check column */
  var foot = <tr><td colSpan={lead}>Total</td><td className="ta-r">{U.num(sum(rows, function (r) { return r.amount; }))}</td>
    {paidTab ? <><td></td><td></td></> : <><td className="ta-r">{U.num(sum(rows, function (r) { return r.open; }))}</td><td></td><td></td></>}</tr>;
  var t = tbl({ className: 'qbe-tbl' }, 'bills-' + tab, cols, rows, { check: true, rowAct: function (r) { return 'txn:' + r.id; }, sortKey: paidTab ? 'paidOn' : 'due', sortDir: paidTab ? 'desc' : 'asc', footer: rows.length ? foot : null, empty: paidTab ? 'No paid bills in this period.' : 'No unpaid bills. Nice work!' });
  setCur(t.api);
  return (
    <>
      {top}
      <div className="qbe-bar qbe-bar-fields">
        {UI.field('Vendor', UI.select('qbeBVendor', vendOpts, f.vendor, { 'data-qbe': 'bvendor' }))}
        {UI.field('Bill Date', UI.select('qbeBDate', dateOpts, f.date, { 'data-qbe': 'bdate' }))}
        <span className="qbe-pop-wrap"><button type="button" className={'qbe-filter-btn' + (st.billPop ? ' on' : '')} data-act="qbe:billfilter">{ic('filter')}<span>Filters</span></button>{st.billPop && tab === 'unpaid' ? billFilterPop() : null}</span>
        <span className="qbe-pop-wrap"><button type="button" className={'qbe-filter-btn' + (st.billCust ? ' on' : '')} data-act="qbe:billcust">{ic('customize')}<span>Customize</span></button>{st.billCust ? billCustPop() : null}</span>
        <span className="qb-grow"></span>{iconBtn('print', 'qbe:printpage', 'Print')}</div>
      {chips.length ? <div className="qbe-chips">{chips}</div> : null}
      <BillsTable table={t.el} count={rows.length ? '1 - ' + rows.length + ' of ' + rows.length + ' items' : '0 items'} />
    </>
  );
}
QB.view('bills', Bills);
function billFilterPop() {
  var f = st.bill;
  return (
    <div className="qbe-pop" role="dialog" aria-label="Filters"><div className="qbe-pop-head"><b>Filters</b><button type="button" className="qb-x" data-act="qbe:billfilter" aria-label="Close">{ic('close')}</button></div><div className="qbe-pop-grid">
      {UI.field('Status', UI.select('qbeBStatus', [['', 'All'], ['overdue', 'Overdue'], ['soon', 'Due soon'], ['later', 'Due later']], f.status))}
      {UI.field('Due date', UI.select('qbeBDue', [['all', 'All dates']].concat(U.RANGES.filter(function (r) { return r[0] !== 'all'; })), f.due))}
    </div><div className="qbe-pop-foot"><button type="button" className="qb-btn qb-btn-tertiary" data-act="qbe:billfreset">Reset</button><button type="button" className="qb-btn qb-btn-primary" data-act="qbe:billfapply">Apply</button></div></div>
  );
}
function billCustPop() {
  var c = st.billCols;
  var box = function (k, label) { return <label className="qbe-chk"><input type="checkbox" data-qbe-bcol={k} defaultChecked={!!c[k]} /><span>{label}</span></label>; };
  return (
    <div className="qbe-pop qbe-pop-sm"><div className="qbe-pop-head"><b>Columns</b><button type="button" className="qb-x" data-act="qbe:billcust" aria-label="Close">{ic('close')}</button></div>
      <label className="qbe-chk is-off"><input type="checkbox" defaultChecked disabled /><span>Vendor</span></label>{box('no', 'Bill no.')}{box('date', 'Bill date')}{box('cat', 'Category')}
      <label className="qbe-chk is-off"><input type="checkbox" defaultChecked disabled /><span>Due date, amounts, status</span></label></div>
  );
}

/* ═════════════ Bill payments ═════════════ */
function BillPayments() {
  usePageOn({
    change: function (e) {
      if (e.target.matches('[data-qbe="bpdate"]')) { st.bpDate = e.target.value; rerender(); }
      if (e.target.matches('[data-qbe="bpacct"]')) { st.bpAcct = e.target.value; rerender(); }
    }
  });
  var r = U.range(st.bpDate);
  var acctOpts = [['', 'All payment accounts']].concat(QB.lists.payFrom().map(function (a) { return [a.value, a.label]; }));
  var rows = S.find(function (t) { return /^Bill Payment/.test(t.type) && inR(t.date, r) && (!st.bpAcct || t.account === st.bpAcct); })
    .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.created - a.created; })
    .map(function (t) { return { id: t.id, date: t.date, no: t.no || '', payee: S.payeeName(t), acct: S.fullName(t.account || 'a_chk'), amount: t.total, bills: (t.applied || []).length, t: t }; });
  return (
    <>
      {UI.pageHead('Bill payments', { actions: <>{UI.feedbackLink()}{UI.btn('Pay bills', { kind: 'primary', act: 'form:Pay Bills' })}</> })}
      <div className="qbe-bar qbe-bar-fields">{UI.field('Date', UI.select('qbeBpDate', [['all', 'All dates']].concat(U.RANGES.filter(function (x) { return x[0] !== 'all'; })), st.bpDate, { 'data-qbe': 'bpdate' }))}
        {UI.field('Payment account', UI.select('qbeBpAcct', acctOpts, st.bpAcct, { 'data-qbe': 'bpacct' }))}<span className="qb-grow"></span>{iconBtn('print', 'qbe:printpage', 'Print')}</div>
      {UI.table({ className: 'qbe-tbl' }, [
        { key: 'date', label: 'Date', render: function (x) { return U.fmtDate(x.date); } },
        { key: 'no', label: 'No.' }, { key: 'payee', label: 'Payee' }, { key: 'acct', label: 'Payment account' },
        { key: 'amount', label: 'Amount', align: 'right', render: function (x) { return U.num(x.amount); } },
        { key: 'bills', label: 'Bills paid', render: function (x) {
          var ap = x.t.applied || [];
          if (!ap.length) return <span className="qb-muted">Unapplied</span>;
          return <>{ap.slice(0, 2).map(function (a, i) { var b = S.txn[a.id]; return <div key={i} className="qbe-bp-bill">{'Bill ' + (b && b.no ? '#' + b.no + ' ' : '') + (b ? U.fmtDate(b.date) : '') + ' · ' + U.money(a.amount)}</div>; })}{ap.length > 2 ? <div className="qb-muted">{'+' + (ap.length - 2) + ' more'}</div> : null}</>;
        } }
      ], rows, { rowAct: function (x) { return 'txn:' + x.id; }, sortKey: 'date', sortDir: 'desc', pageSize: 50, pager: true, empty: 'No bill payments in this period.',
        footer: rows.length ? <tr><td colSpan="4">Total</td><td className="ta-r">{U.num(sum(rows, function (x) { return x.amount; }))}</td><td></td></tr> : null })}
    </>
  );
}
QB.view('bill-payments', BillPayments);
