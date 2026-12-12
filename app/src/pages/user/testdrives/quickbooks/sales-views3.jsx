/* QuickBooks Online test drive, Sales: Customer detail, Estimates,
   Appointments, Reviews (from QuickBooks/qbo-sales.js). */
import { Fragment } from 'react';
import { QB, U, S } from './core.js';
import { UI, on } from './ui.jsx';
import {
  state, money, sd, today, ic, inRange, visible, byName, byDateDesc, plural, LIST_TYPES, UNBILLED, shown, statusCell, openBal, isOverdue, isOpenEst, estStatus,
  custIds, custBal, addr, custOptions, takeParams, seedTable, useCtl, Drawn, Region, usePageListen, wire, popMenu, split, btn, ddBtn, lnk, iconBtn, sel, feedback,
  actionCell, toggleCustActive, sep
} from './sales-kit.jsx';
import {
  printTxns, sendTxns, sendReminders, mbar, flexes, txnRow, txnCols, totalRow, typePred, STATUS_FILTERS, statusPred, downloadCsv, newRecurring, editRecurring
} from './sales-kit2.jsx';
import { emailModal } from './sales-views2.jsx';

var RECENT, APPTS, REVIEW_REQ;
QB.onReset(function () { RECENT = []; APPTS = []; REVIEW_REQ = []; });

/* ════════════ Customer detail ════════════ */
var CD_TYPES = [['deposits', 'All plus deposits'], ['all', 'All transactions'], ['invoices', 'All invoices'], ['open', 'Open invoices'], ['overdue', 'Overdue invoices'], ['estimates', 'Open estimates'],
  ['credit', 'Credit memos'], ['unbilled', 'Unbilled income'], ['paid', 'Recently paid'], ['money', 'Money received'], ['statements', 'Statements']];
var TABS = [['list', 'Transaction List'], ['feed', 'Activity Feed'], ['statements', 'Statements'], ['recurring', 'Recurring Transactions'], ['details', 'Customer Details'], ['late', 'Late Fees'], ['docs', 'Documents & Media']];
function CustomerDetail({ params }) {
  const k = useCtl(function (k) {
    var c = S.cust[params.id || params.nameId] || S.customers.filter(function (x) { return x.active !== false; }).sort(byName)[0];
    if (!c) { k.view = function () { return <div className="qb-empty-page"><h1>Customer not found</h1></div>; }; return; }
    RECENT = [c.id].concat(RECENT.filter(function (x) { return x !== c.id && S.cust[x]; })).slice(0, 12);
    var s = state('customerdetail', { tab: 'list', type: 'deposits', status: 'all', date: 'all', q: '', sort: 'recent', panel: true, editNotes: false, tbl: null, cid: null });
    if (s.cid !== c.id) { s.cid = c.id; s.tbl = null; s.editNotes = false; if (params.tab) s.tab = params.tab; }
    var ids = custIds(c.id);
    var leftVer = 0;
    function txRows() {
      var tp = s.type === 'deposits' ? function () { return true; } : typePred(s.type), sp = statusPred(s.status);
      return visible(function (t) { return LIST_TYPES.indexOf(t.type) >= 0 && ids.indexOf(t.cust) >= 0 && inRange(t.date, s.date) && tp(t) && sp(t); }).sort(byDateDesc).map(txnRow);
    }
    function leftPanel() {
      if (!s.panel) return <aside className="qbs-cd-left is-closed"><button type="button" className="qb-icon-btn" data-qbs="panel" aria-label="Show list">{ic('caretRight')}</button></aside>;
      var q = s.q.trim().toLowerCase(), list;
      if (q) list = S.customers.filter(function (x) { return x.active !== false && (S.custName(x.id) + ' ' + (x.company || '') + ' ' + (x.email || '') + ' ' + (x.phone || '')).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return S.custName(a.id).localeCompare(S.custName(b.id)); });
      else if (s.sort === 'recent') list = RECENT.map(function (id) { return S.cust[id]; });
      else list = S.customers.filter(function (x) { return x.active !== false; }).sort(function (a, b) { return S.custName(a.id).localeCompare(S.custName(b.id)); });
      return (
        <aside className="qbs-cd-left"><div className="qbs-cd-lh"><span className="qb-grow"></span>{iconBtn('plus', 'newcust', 'New customer')}{iconBtn('caretLeft', 'panel', 'Hide list')}</div>
          <span className="qb-search-box qbs-search"><input className="qb-input" data-q="" placeholder="Search by name or details" defaultValue={s.q} />{ic('search')}</span>
          <div className="qbs-cd-sort"><span className="qb-muted">Sort</span><div className="qb-seg"><button type="button" className={s.sort === 'recent' ? 'on' : ''} data-qbs="sort:recent">Recent</button><button type="button" className={s.sort === 'name' ? 'on' : ''} data-qbs="sort:name">Name</button></div></div>
          <div className="qbs-cd-lt">{q ? 'Search results' : s.sort === 'recent' ? 'Recently viewed customers' : 'All customers'}</div><div className="qbs-cd-list">
            {list.length ? list.map(function (x, i) {
              return <button key={i} type="button" className={'qbs-cd-item' + (x.id === c.id ? ' on' : '')} data-qbs={'cust:' + x.id}><span>{x.parent && !q && s.sort === 'name' ? '↳ ' + x.name : S.custName(x.id)}</span><b>{money(custBal(x))}</b></button>;
            }) : <div className="qb-muted qbs-small qbs-pad">No customers found.</div>}</div></aside>
      );
    }
    function header() {
      var bal = custBal(c);
      var od = U.r2(visible(function (t) { return ids.indexOf(t.cust) >= 0 && isOverdue(t); }).reduce(function (s2, t) { return s2 + openBal(t); }, 0));
      var notes = s.editNotes ? <div className="qbs-notes-edit"><textarea className="qb-input" rows="3" data-notes="" defaultValue={c.notes || ''}></textarea><div className="qbs-row">{btn('Cancel', 'notescancel', 'tertiary', 'qb-btn-sm')}{btn('Save', 'notessave', 'primary', 'qb-btn-sm')}</div></div>
        : (c.notes ? <><span className="qbs-notes-txt">{c.notes}</span>{' '}{lnk('Edit', 'notesedit')}</> : lnk('Add notes', 'notesedit'));
      var cf = c.custom ? Object.keys(c.custom).filter(function (n) { return c.custom[n]; }) : [];
      return (
        <div className="qbs-cd-cards"><div className="qb-card qbs-cd-head"><div className="qbs-cd-name"><h2>{S.custName(c.id)}</h2>
          {c.active === false ? <span className="qbs-tag">Inactive</span> : null}
          <button type="button" className="qbs-round" data-qbs="mail" aria-label="Email" title={c.email || 'No email'}>{ic('mail')}</button><button type="button" className="qbs-round" data-qbs="phone" aria-label="Phone" title={c.phone || 'No phone'}>{ic('phone')}</button></div>
          <div className="qbs-cd-info"><div><span className="qbs-k">Company</span><span>{c.company || ''}</span></div><div><span className="qbs-k">Billing address</span><span>{addr(c)}</span></div>
            <div className="qbs-cd-notes"><span className="qbs-k">Notes</span><span>{notes}</span></div>
            <div><span className="qbs-k">Custom Fields</span><span>{cf.length ? cf.map(function (n) { return n + ': ' + c.custom[n]; }).join(', ') + ' ' : ''}<button type="button" className="qb-icon-btn qbs-pen" data-qbs="custom" aria-label="Edit custom fields">{ic('pencil')}</button></span></div></div></div>
          <div className="qb-card qbs-cd-sum"><div className="qb-card-title">Summary</div>
            <button type="button" className="qbs-sum-row" data-qbs="tf:open"><i style={{ background: '#ffc400' }}></i><b>{money(bal)}</b><span>Open Balance</span></button>
            <button type="button" className="qbs-sum-row" data-qbs="tf:overdue"><i style={{ background: '#d52b1e' }}></i><b>{money(od)}</b><span>Overdue payment</span></button></div></div>
      );
    }
    function tabBody() {
      if (s.tab === 'list') {
        return (
          <><div className="qb-filters qbs-cd-filters">{ddBtn('Batch actions', 'batch')}{sel('type', CD_TYPES, s.type, 'Type')}{sel('status', STATUS_FILTERS.map(function (o) { return o[0] === 'all' ? ['all', 'All'] : o; }), s.status, 'Status')}{sel('date', U.RANGES, s.date, 'Date')}
            {lnk('View Recurring Templates', 'tab:recurring', 'qbs-vrt')}<span className="qb-grow"></span>{iconBtn('print', 'printlist', 'Print')}{iconBtn('export', 'export', 'Export')}</div><Region k={k} name="list" render={list} /></>
        );
      }
      if (s.tab === 'feed') return feedHtml();
      if (s.tab === 'statements') {
        var st = visible(function (t) { return t.type === 'Statement' && ids.indexOf(t.cust) >= 0; }).sort(byDateDesc);
        return (
          <><div className="qbs-sec-h"><span className="qb-grow"></span>{btn('Create statement', 'form:Statement:' + c.id, 'secondary')}</div>
            {st.length ? <table className="qb-table is-case"><thead><tr><th>Date</th><th>No.</th><th>Customer</th><th className="ta-r">Balance</th><th>Action</th></tr></thead><tbody>{st.map(function (t) {
              return <tr key={t.id} className="is-click" data-qbs={'open:' + t.id}><td>{sd(t.date)}</td><td>{t.no || ''}</td><td>{S.custName(t.cust)}</td><td className="ta-r">{U.num(t.total || 0)}</td><td><span className="qb-act">{lnk('View', 'open:' + t.id)}</span></td></tr>;
            })}</tbody></table> : <div className="qbs-empty qbs-empty-sm">{QB.art('docs')}<b>No statements yet</b><p className="qb-muted">{'Statements summarize invoices, payments and the balance for ' + c.name + '.'}</p></div>}</>
        );
      }
      if (s.tab === 'recurring') {
        var rs = S.recurring.filter(function (r) { return r.cust ? ids.indexOf(r.cust) >= 0 : ids.some(function (id) { return S.custName(id) === r.payee || S.cust[id].name === r.payee; }); });
        return (
          <><div className="qbs-sec-h"><span className="qb-grow"></span>{btn('Create recurring payment', 'recur', 'secondary')}</div>
            {rs.length ? <table className="qb-table is-case"><thead><tr><th>Template name</th><th>Type</th><th>Txn type</th><th>Interval</th><th>Previous date</th><th>Next date</th><th className="ta-r">Amount</th><th>Action</th></tr></thead><tbody>{rs.map(function (r) {
              var i = S.recurring.indexOf(r);
              return <tr key={i}><td><b>{r.name}</b></td><td>{r.type}</td><td>{r.txnType}</td><td>{r.interval}</td><td>{U.fmtDate(r.prev)}</td><td>{U.fmtDate(r.next)}</td><td className="ta-r">{U.num(r.amount)}</td><td><span className="qb-act">{lnk('Use', 'ruse:' + i)}{sep()}{lnk('Edit', 'redit:' + i)}</span></td></tr>;
            })}</tbody></table> : <div className="qbs-empty qbs-empty-sm">{QB.art('empty')}<b>No recurring transactions</b><p className="qb-muted">{'Schedule invoices or sales receipts for ' + c.name + ' to go out automatically.'}</p></div>}</>
        );
      }
      if (s.tab === 'details') {
        var parent = c.parent ? S.cust[c.parent] : null;
        var f = [['Customer', S.custName(c.id)], ['Title', c.title], ['First name', c.first], ['Middle name', c.middle], ['Last name', c.last], ['Suffix', c.suffix], ['Company', c.company],
          ['Email', c.email], ['Phone', c.phone], ['Mobile', c.mobile], ['Fax', c.fax], ['Other', c.other], ['Website', c.website],
          ['Billing address', addr(c)], ['Shipping address', c.shipStreet ? [c.shipStreet, c.shipCity, c.shipState, c.shipZip].filter(Boolean).join(', ') : addr(c)],
          ['Sub-customer of', parent ? parent.name : ''], ['Bill with parent', parent ? (c.billParent === false ? 'No' : 'Yes') : ''],
          ['Terms', c.terms], ['Payment method', c.payMethod], ['Preferred delivery method', c.delivery || (S.settings || {}).deliveryMethod], ['Customer type', c.type],
          ['Tax', c.taxable === false ? 'Tax exempt' : 'Taxable'], ['Resale no.', c.resale], ['Opening balance', c.openingBalance != null ? money(c.openingBalance) : ''], ['Language', c.language || 'English'],
          ['Notes', c.notes]];
        return (
          <><div className="qbs-sec-h"><span className="qb-grow"></span>{btn('Edit', 'custedit:' + c.id, 'secondary')}</div><div className="qbs-details">{f.map(function (x, i) {
            return <div key={i} className="qbs-det"><span className="qbs-k">{x[0]}</span><span>{x[1] ? String(x[1]) : <span className="qb-muted"></span>}</span></div>;
          })}</div></>
        );
      }
      if (s.tab === 'late') {
        var lon = c.lateFees != null ? c.lateFees : !!(S.settings || {}).lateFees;
        return (
          <div className="qb-card qbs-late"><div className="qbs-late-h"><div><b>Late fees</b><p className="qb-muted">{'Automatically add a late fee when an invoice for ' + c.name + ' becomes overdue.'}</p></div><label className="qbs-toggle-l">{UI.toggle('late', lon)}<span>{lon ? 'On' : 'Off'}</span></label></div>
            <p className="qb-muted qbs-small">Default fee amount and timing are set in {lnk('Settings', 'nav:settings:tab=sales')} under Late fees.</p>
            <table className="qb-table is-case"><thead><tr><th>Date</th><th>Invoice</th><th className="ta-r">Late fee</th><th>Status</th></tr></thead><tbody><tr className="qb-empty-row"><td colSpan="4">No late fees have been charged to this customer.</td></tr></tbody></table></div>
        );
      }
      if (s.tab === 'docs') {
        var files = c.attachments || [];
        return (
          <><label className="qbs-drop qbs-drop-lg">{ic('attach')}<span><b>Drag and drop files here</b> or <u>select files</u> to upload</span><small className="qb-muted">Max file size: 20 MB</small><input type="file" multiple hidden data-attach="" /></label>
            {files.length ? <table className="qb-table is-case"><thead><tr><th>Name</th><th>Size</th><th>Uploaded</th><th>Action</th></tr></thead><tbody>{files.map(function (fl, i) {
              return <tr key={i}><td>{ic('doc')}{' ' + fl.name}</td><td>{fl.size}</td><td>{U.fmtDate(fl.date)}</td><td>{lnk('Remove', 'rmfile:' + i)}</td></tr>;
            })}</tbody></table> : <p className="qb-muted qbs-center">{'No attachments yet. Files you add here are kept with ' + c.name + '.'}</p>}</>
        );
      }
      return null;
    }
    function feedHtml() {
      var ev = [];
      visible(function (t) { return ids.indexOf(t.cust) >= 0 && LIST_TYPES.indexOf(t.type) >= 0; }).forEach(function (t) {
        var what = t.type === 'Payment' ? 'Payment received' : t.type === 'Estimate' ? 'Estimate ' + (t.no || '') + ' created' : t.type + (t.no ? ' ' + t.no : '') + ' created';
        ev.push({ date: t.date, created: t.created, t: t, icon: t.type === 'Payment' ? 'checkCircle' : t.type === 'Estimate' ? 'doc' : UNBILLED.indexOf(t.type) >= 0 ? 'clock' : 'doc', text: what, amt: shown(t) });
        if (t.sent) ev.push({ date: t.sent, created: (t.created || 0) + 1, t: t, icon: 'mail', text: t.type + (t.no ? ' ' + t.no : '') + ' sent to ' + ((S.cust[t.cust] || {}).email || 'customer') });
        if (t.reminded) ev.push({ date: t.reminded, created: (t.created || 0) + 2, t: t, icon: 'alert', text: 'Payment reminder sent for invoice ' + (t.no || '') });
        if (t.voided) ev.push({ date: today(), created: (t.created || 0) + 3, t: t, icon: 'close', text: t.type + (t.no ? ' ' + t.no : '') + ' voided' });
      });
      ev.sort(byDateDesc);
      if (!ev.length) return <div className="qbs-empty qbs-empty-sm">{QB.art('empty')}<b>No activity yet</b></div>;
      var last = '';
      return (
        <div className="qbs-feed">{ev.map(function (e, i) {
          var hd = e.date.slice(0, 7) !== last ? <div className="qbs-feed-m">{U.MONTHS[+e.date.slice(5, 7) - 1] + ' ' + e.date.slice(0, 4)}</div> : null;
          last = e.date.slice(0, 7);
          return (
            <Fragment key={i}>{hd}<button type="button" className="qbs-feed-i" data-qbs={'open:' + e.t.id}><span className="qbs-feed-ic">{ic(e.icon)}</span><span className="qbs-feed-t"><b>{e.text}</b><small className="qb-muted">{U.fmtDate(e.date, 'mon') + (e.t.memo ? ' · ' + e.t.memo : '')}</small></span>{e.amt != null ? <span className="qbs-feed-a">{money(e.amt)}</span> : null}</button></Fragment>
          );
        })}</div>
      );
    }
    function list() {
      var data = txRows();
      return UI.table({ className: 'qbs-list' }, txnCols(), data, { state: seedTable(s, { sortKey: 'date', sortDir: 'desc' }), api: k.handle, check: true, cls: 'is-case', rowAct: function (r) { return 'txn:' + r.id; }, footer: totalRow(data, true), pageSize: 50, empty: 'No transactions for this customer match these filters.' });
    }
    k.view = function () {
      return (
        <div className="qbs qbs-cd"><div className="qbs-crumb"><button type="button" className="qb-link" data-qbs="nav:customers">{ic('caretLeft')}<span>Customers</span></button></div>
          <div className="qbs-cd-wrap"><Region k={k} name="left" render={function () { return <Fragment key={leftVer}>{leftPanel()}</Fragment>; }} /><div className="qbs-cd-main"><div className="qbs-cd-top"><span className="qb-grow"></span>{feedback()}{split('Edit', 'custedit:' + c.id, 'editmenu', 'secondary')}{split('New transaction', 'newtxn', 'newtxn')}</div>
            {header()}<div className="qb-tabs qbs-tabs">{TABS.map(function (t) { return <button key={t[0]} type="button" data-qbs={'tab:' + t[0]} className={s.tab === t[0] ? 'on' : ''}>{t[1]}</button>; })}</div>
            <div className="qbs-cd-body">{tabBody()}</div>
            {c.email ? <div className="qbs-cd-emails"><span className="qbs-k">Customer emails</span>{' ' + ((c.first || '') + ' ' + (c.last || '')) + ' '}{lnk(c.email, 'mail')}</div> : null}
          </div></div></div>
      );
    };
    function checked() { return k.handle.checked ? k.handle.checked().filter(function (id) { return S.txn[id]; }) : []; }
    k.listen = [wire(k, {
      panel: function () { s.panel = !s.panel; k.draw(); },
      sort: function (a) { s.sort = a[0]; k.draw(); },
      tab: function (a) { s.tab = a[0]; k.draw(); },
      tf: function (a) { s.tab = 'list'; s.type = a[0]; s.status = 'all'; s.date = 'all'; k.draw(); },
      notesedit: function () { s.editNotes = true; k.draw(); var t = k.el.querySelector('[data-notes]'); if (t) t.focus(); },
      notescancel: function () { s.editNotes = false; k.draw(); },
      notessave: function () { var t = k.el.querySelector('[data-notes]'); c.notes = t ? t.value.trim() : c.notes; s.editNotes = false; S.changed('customer'); UI.toast('Notes saved.'); },
      custom: function () {
        var cur = c.custom || {};
        var keys = Object.keys(cur);
        UI.modal('Custom fields', <><p className="qb-muted">{'Add details you want to keep about ' + c.name + '. Manage the field list in Settings > Custom fields.'}</p><div className="qbs-cf">
          {keys.map(function (n) { return <Fragment key={n}>{UI.field(n, UI.input('cf_' + n, cur[n]))}</Fragment>; })}<div className="qbs-cf-new">{UI.field('Field name', UI.input('cfname', ''))}{UI.field('Value', UI.input('cfval', ''))}</div></div></>, {
          buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
            var o = {};
            keys.forEach(function (n) { o[n] = m.querySelector('[name="cf_' + n + '"]').value.trim(); });
            var nk = m.querySelector('[name=cfname]').value.trim(); if (nk) o[nk] = m.querySelector('[name=cfval]').value.trim();
            c.custom = o; S.changed('customer'); UI.toast('Custom fields saved.');
          }]]
        });
      },
      mail: function () { if (!c.email) return UI.toast('Add an email address for ' + c.name + ' first.', 'err'); emailModal([c]); },
      phone: function () { UI.modal(c.name, c.phone ? <><p className="qbs-phone">{ic('phone')}{' '}<b>{c.phone}</b></p>{c.mobile ? <p>{'Mobile: ' + c.mobile}</p> : null}</> : <p className="qb-muted">No phone number on file.</p>, { buttons: [['Close', 'secondary'], ['Edit customer', 'primary', function () { QB.openForm('Customer', { customer: c }); }]] }); },
      editmenu: function (a, b) { popMenu(b, [['Edit', 'custedit:' + c.id], [c.active === false ? 'Make active' : 'Make inactive', function () { toggleCustActive(c); }]]); },
      newtxn: function (a, b) {
        popMenu(b, [['Invoice', 'form:Invoice:' + c.id], ['Payment', 'recvc:' + c.id], ['Estimate', 'form:Estimate:' + c.id], ['Sales receipt', 'form:Sales Receipt:' + c.id], ['Credit memo', 'form:Credit Memo:' + c.id],
          ['Statement', 'form:Statement:' + c.id], ['Charge', 'form:Delayed Charge:' + c.id], ['Time activity', 'form:Single time activity:' + c.id], ['Task', 'form:Task:' + c.id]]);
      },
      batch: function (a, b) { popMenu(b, [['Print transactions', function () { printTxns(checked()); }], ['Send transactions', function () { sendTxns(checked()); }], ['Send reminders', function () { sendReminders(checked()); }]], { left: true }); },
      printlist: function () { window.print(); },
      export: function () { downloadCsv(c.name.replace(/[^\w]+/g, '_') + '_Transactions.csv', [['Date', 'Type', 'No.', 'Customer', 'Memo', 'Amount', 'Status']].concat(txRows().map(function (r) { return [U.fmtDate(r.date), r.type, r.no, r.cust, r.memo, U.r2(r.amount), r.status]; }))); },
      recur: function () { newRecurring({ cust: c.id }); },
      ruse: function (a) { var r = S.recurring[+a[0]]; if (r) QB.openForm(r.type, { cust: c.id }); },
      redit: function (a) { var r = S.recurring[+a[0]]; if (r) editRecurring(r); },
      rmfile: function (a) { (c.attachments || []).splice(+a[0], 1); k.draw(); }
    }), ['change', function (e) {
      var f = e.target.getAttribute('data-f');
      if (f) { s[f] = e.target.value; if (s.tbl) s.tbl.page = 0; k.draw(); return; }
      if (e.target.name === 'late') { c.lateFees = e.target.checked; k.draw(); UI.toast('Late fees turned ' + (c.lateFees ? 'on' : 'off') + ' for ' + c.name + '.'); return; }
      if (e.target.hasAttribute && e.target.hasAttribute('data-attach')) {
        c.attachments = c.attachments || [];
        [].slice.call(e.target.files || []).forEach(function (fl) {
          if (fl.size > 20 * 1024 * 1024) return UI.toast(fl.name + ' is larger than 20 MB.', 'err');
          c.attachments.push({ name: fl.name, size: fl.size > 1048576 ? (fl.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(fl.size / 1024)) + ' KB', date: today() });
        });
        k.draw(); UI.toast('Attachment added.');
      }
    }], ['input', function (e) {
      if (e.target.hasAttribute('data-q')) {
        s.q = e.target.value;
        var pos = e.target.selectionStart;
        leftVer++; k.region('left');
        var inp = k.el.querySelector('.qbs-cd-left [data-q]'); if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (er) { /* as before */ } }
      }
    }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('customerdetail', CustomerDetail);

/* ════════════ Estimates ════════════ */
var EST_STATUS = [['all', 'All'], ['Pending', 'Pending'], ['Accepted', 'Accepted'], ['Closed', 'Closed'], ['Rejected', 'Rejected'], ['Converted', 'Converted']];
function Estimates({ params }) {
  const k = useCtl(function (k) {
    var s = state('estimates', { status: 'all', date: 'last-12-months', q: '', tbl: null });
    takeParams(s, params, ['status', 'date']);
    function rows() {
      var q = s.q.trim().toLowerCase();
      return visible(function (t) {
        return t.type === 'Estimate' && inRange(t.date, s.date) && (s.status === 'all' || estStatus(t) === s.status) && (!q || (S.custName(t.cust) + ' ' + (t.no || '')).toLowerCase().indexOf(q) >= 0);
      }).sort(byDateDesc).map(function (t) { return { id: t.id, t: t, date: t.date, no: t.no, cust: S.custName(t.cust), exp: t.expires || '', amount: t.total, status: estStatus(t) }; });
    }
    function list() {
      return UI.table({ className: 'qbs-list' }, [
        { key: 'date', label: 'Date', render: function (r) { return sd(r.date); } },
        { key: 'no', label: 'No.' },
        { key: 'cust', label: 'Customer', render: function (r) { return r.cust; } },
        { key: 'exp', label: 'Expiration date', render: function (r) { return <>{sd(r.exp)}{isOpenEst(r.t) && r.exp && r.exp < today() ? <>{' '}<span className="qbs-tag is-warn">Expired</span></> : null}</>; } },
        { key: 'amount', label: 'Amount', align: 'right', render: function (r) { return money(r.amount); } },
        { key: 'status', label: 'Status', render: function (r) { return statusCell(r.t); } },
        { key: 'act', label: 'Action', sort: false, cls: 'qbs-col-act', render: function (r) { return actionCell(r.t); } }
      ], rows(), { state: seedTable(s, { sortKey: 'date', sortDir: 'desc' }), api: k.handle, check: true, rowAct: function (r) { return 'txn:' + r.id; }, pageSize: 50, pager: true, empty: 'No estimates match these filters.' });
    }
    k.view = function () {
      var all = visible(function (t) { return t.type === 'Estimate' && inRange(t.date, 'last-365'); });
      function seg(n) { var l = all.filter(function (t) { return estStatus(t) === n; }); return { n: l.length, amt: l.reduce(function (x, t) { return x + t.total; }, 0) }; }
      var p = seg('Pending'), a = seg('Accepted'), cl = seg('Closed'), cv = seg('Converted'), rj = seg('Rejected');
      var fl = flexes([p.amt, a.amt, cl.amt + cv.amt, rj.amt]);
      return (
        <div className="qbs qbs-est">{UI.pageHead('Estimates', { actions: <>{feedback()}{split('Create estimate', 'form:Estimate', 'newmenu')}</> })}
          {mbar([{ title: <><b>Estimates</b> <span className="qb-muted">Last 365 days</span></>, segs: [
            { key: 'Pending', amount: money(p.amt), label: plural(p.n, 'pending estimate'), color: '#38a3e8', flex: fl[0], cmd: 'seg:Pending' },
            { key: 'Accepted', amount: money(a.amt), label: a.n + ' accepted', color: '#2ca01c', flex: fl[1], cmd: 'seg:Accepted' },
            { key: 'Closed', amount: money(cl.amt + cv.amt), label: (cl.n + cv.n) + ' closed or converted', color: '#babec5', flex: fl[2], cmd: 'seg:Closed' },
            { key: 'Rejected', amount: money(rj.amt), label: rj.n + ' rejected', color: '#d52b1e', flex: fl[3], cmd: 'seg:Rejected' }] }], s.status)}
          <div className="qb-filters">{ddBtn('Batch actions', 'batch')}{sel('status', EST_STATUS, s.status, 'Status')}{sel('date', U.RANGES, s.date, 'Date')}
            <label className="qb-field qbs-fld"><span className="qb-label">Search</span><span className="qb-search-box qbs-search"><input className="qb-input" data-q="" placeholder="Customer or number" defaultValue={s.q} />{ic('search')}</span></label>
            {s.status !== 'all' || s.date !== 'last-12-months' || s.q ? lnk('Clear filters', 'clear', 'qbs-clear') : null}</div><Region k={k} name="list" render={list} /></div>
      );
    };
    function checked() { return k.handle.checked ? k.handle.checked().filter(function (id) { return S.txn[id]; }) : []; }
    k.listen = [wire(k, {
      seg: function (a) { s.status = s.status === a[0] ? 'all' : a[0]; k.draw(); },
      clear: function () { s.status = 'all'; s.date = 'last-12-months'; s.q = ''; k.draw(); },
      newmenu: function (a, b) { popMenu(b, [['Create estimate', 'form:Estimate'], ['Import estimates', function () { UI.modal('Import estimates', <p className="qb-muted">Importing estimates is not part of this practice copy. Use Create estimate instead.</p>, { buttons: [['Got it', 'primary']] }); }]]); },
      batch: function (a, b) {
        function setAll(v) { return function () { var l = checked().map(function (id) { return S.txn[id]; }).filter(isOpenEst); if (!l.length) return UI.toast('Select open estimates first.', 'err'); l.forEach(function (t) { t.status = v; }); s.tbl.checked = {}; S.changed('update'); UI.toast(plural(l.length, 'estimate') + ' marked ' + v.toLowerCase() + '.'); }; }
        popMenu(b, [['Print transactions', function () { printTxns(checked()); }], ['Send transactions', function () { sendTxns(checked()); }], ['Mark as accepted', setAll('Accepted')], ['Mark as rejected', setAll('Rejected')]], { left: true });
      }
    }), ['change', function (e) { var f = e.target.getAttribute('data-f'); if (!f) return; s[f] = e.target.value; if (s.tbl) s.tbl.page = 0; k.draw(); }],
    ['input', function (e) { if (e.target.hasAttribute('data-q')) { s.q = e.target.value; k.region('list'); } }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('estimates', Estimates);

/* ════════════ Appointments ════════════ */
var HOURS = []; (function () { for (var hh = 7; hh <= 19; hh++) HOURS.push(hh); })();
function hm(t) { var p = String(t || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
function fmtTime(t) { var m = hm(t), h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); }
var SLOTS = []; (function () { for (var x = 7 * 60; x <= 20 * 60; x += 30) SLOTS.push([String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'), '']); SLOTS.forEach(function (sl) { sl[1] = fmtTime(sl[0]); }); })();
function Appointments() {
  const k = useCtl(function (k) {
    var s = state('appointments', { start: null, view: 'week', day: null });
    if (!s.start) { var t0 = U.toDate(today()); s.start = U.addDays(today(), -t0.getDay()); s.day = today(); }
    function days() { if (s.view === 'day') return [s.day]; var o = []; for (var i = 0; i < 7; i++) o.push(U.addDays(s.start, i)); return o; }
    function label() {
      var ds = days(), a = U.toDate(ds[0]), b = U.toDate(ds[ds.length - 1]);
      if (ds.length === 1) return U.fmtDate(ds[0], 'long');
      return U.MONTHS[a.getMonth()] + ' ' + a.getDate() + ' – ' + (a.getMonth() !== b.getMonth() ? U.MONTHS[b.getMonth()] + ' ' : '') + b.getDate() + ', ' + b.getFullYear();
    }
    k.view = function () {
      var ds = days(), t = today();
      var inView = APPTS.filter(function (a) { return ds.indexOf(a.date) >= 0; });
      var Hh = 52;
      var grid = (
        <div className="qbs-cal" style={{ '--cols': String(ds.length) }}><div className="qbs-cal-head"><div className="qbs-cal-gut"></div>{ds.map(function (d) {
          var dt = U.toDate(d);
          return <div key={d} className={'qbs-cal-dh' + (d === t ? ' is-today' : '')}><small>{['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dt.getDay()]}</small><b>{dt.getDate()}</b></div>;
        })}</div><div className="qbs-cal-body"><div className="qbs-cal-gut">{HOURS.map(function (h) { return <div key={h} className="qbs-cal-hr" style={{ height: Hh + 'px' }}><span>{((h + 11) % 12 + 1) + ' ' + (h < 12 ? 'AM' : 'PM')}</span></div>; })}</div>
          {ds.map(function (d) {
            return (
              <div key={d} className={'qbs-cal-col' + (d === t ? ' is-today' : '')} data-day={d}>{HOURS.map(function (h) { return <div key={h} className="qbs-cal-cell" style={{ height: Hh + 'px' }}></div>; })}
                {APPTS.filter(function (a) { return a.date === d; }).map(function (a) {
                  var top = (hm(a.start) - 7 * 60) / 60 * Hh, ht = Math.max(22, (hm(a.end) - hm(a.start)) / 60 * Hh - 2);
                  return <button key={a.id} type="button" className="qbs-appt" style={{ top: top.toFixed(0) + 'px', height: ht.toFixed(0) + 'px' }} data-qbs={'appt:' + a.id}><b>{a.title}</b><small>{fmtTime(a.start) + ' – ' + fmtTime(a.end) + (a.cust ? ' · ' + S.custName(a.cust) : '')}</small></button>;
                })}</div>
            );
          })}</div>
          {inView.length ? null : <div className="qbs-cal-empty"><div>{ic('calendar')}<b>{'No appointments ' + (s.view === 'day' ? 'today' : 'this week')}</b><p className="qb-muted">Book time with your customers and keep your schedule in one place.</p>{btn('New appointment', 'new', 'primary')}</div></div>}</div>
      );
      return (
        <div className="qbs qbs-appts">{UI.pageHead('Appointments', { actions: <>{feedback()}{btn('New appointment', 'new', 'primary')}</> })}
          <div className="qbs-cal-tools">{btn('Today', 'today', 'tertiary', 'qb-btn-sm')}{iconBtn('caretLeft', 'prev', 'Previous')}{iconBtn('caretRight', 'next', 'Next')}<h2 className="qbs-cal-lbl">{label()}</h2><span className="qb-grow"></span>
            <div className="qb-seg"><button type="button" className={s.view === 'day' ? 'on' : ''} data-qbs="view:day">Day</button><button type="button" className={s.view === 'week' ? 'on' : ''} data-qbs="view:week">Week</button></div></div>{grid}
          {APPTS.length ? <><div className="qbs-sec-h"><h2 className="qbs-h2">Upcoming</h2></div><div className="qbs-upcoming">{APPTS.filter(function (a) { return a.date >= t; }).sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? -1 : 1; }).slice(0, 8).map(function (a) {
            return <button key={a.id} type="button" className="qbs-up" data-qbs={'appt:' + a.id}><b>{U.fmtDate(a.date, 'mon')}</b><span>{fmtTime(a.start)}</span><span>{a.title}</span><span className="qb-muted">{S.custName(a.cust)}</span></button>;
          })}</div></> : null}</div>
      );
    };
    function apptModal(a, preset) {
      var isNew = !a; a = a || { id: U.uid('ap'), date: preset && preset.date || s.day || today(), start: preset && preset.start || '09:00', end: preset && preset.end || '10:00', title: '', cust: '', who: 'Craig Carlson', notes: '', loc: '' };
      UI.modal(isNew ? 'New appointment' : 'Appointment', function (m) {
        return (
          <div className="qbs-form2">
            {UI.field('Customer', UI.select('cust', custOptions('Choose a customer'), a.cust), 'qbs-span2')}
            {UI.field('Service or title', UI.input('title', a.title, { placeholder: 'What is the appointment for?' }), 'qbs-span2')}
            {UI.field('Date', UI.dateInput('date', a.date))}{UI.field('Assigned to', UI.select('who', ['Craig Carlson'], a.who))}
            {UI.field('Start time', UI.select('start', SLOTS, a.start))}{UI.field('End time', UI.select('end', SLOTS, a.end))}
            {UI.field('Location', UI.input('loc', a.loc || '', { placeholder: 'Address or link' }), 'qbs-span2')}
            {UI.field('Notes', <textarea className="qb-input" name="notes" rows="3" defaultValue={a.notes}></textarea>, 'qbs-span2')}<div className="qbs-err qbs-span2">{m.st.err || ''}</div></div>
        );
      }, {
        buttons: (isNew ? [] : [['Delete', 'tertiary', function () { APPTS = APPTS.filter(function (x) { return x.id !== a.id; }); k.draw(); UI.toast('Appointment deleted.'); }]]).concat([['Cancel', 'secondary'], ['Save', 'primary', function (m, close, it) {
          function v(n) { return m.querySelector('[name=' + n + ']').value; }
          var date = U.parseDate(v('date').trim());
          var err = function (msg) { it.st.err = msg; it.redraw(); return false; };
          if (!v('title').trim() && !v('cust')) return err('Add a customer or a title.');
          if (!date) return err('Enter the date as mm/dd/yyyy.');
          if (hm(v('end')) <= hm(v('start'))) return err('End time must be after the start time.');
          a.cust = v('cust'); a.title = v('title').trim() || 'Appointment'; a.date = date; a.start = v('start'); a.end = v('end'); a.who = v('who'); a.loc = v('loc').trim(); a.notes = v('notes').trim();
          if (isNew) APPTS.push(a);
          var dt = U.toDate(date); s.start = U.addDays(date, -dt.getDay()); s.day = date;
          k.draw(); UI.toast(isNew ? 'Appointment booked for ' + U.fmtDate(date, 'mon') + '.' : 'Appointment updated.');
        }]])
      });
    }
    k.listen = [wire(k, {
      new: function () { apptModal(null); },
      today: function () { var t0 = U.toDate(today()); s.start = U.addDays(today(), -t0.getDay()); s.day = today(); k.draw(); },
      prev: function () { if (s.view === 'day') s.day = U.addDays(s.day, -1); else s.start = U.addDays(s.start, -7); k.draw(); },
      next: function () { if (s.view === 'day') s.day = U.addDays(s.day, 1); else s.start = U.addDays(s.start, 7); k.draw(); },
      view: function (a) { s.view = a[0]; if (a[0] === 'day' && (s.day < s.start || s.day > U.addDays(s.start, 6))) s.day = s.start; k.draw(); },
      appt: function (a) { var ap = APPTS.filter(function (x) { return x.id === a[0]; })[0]; if (ap) apptModal(ap); }
    }), ['click', function (e) {
      var col = e.target.closest('.qbs-cal-col'); if (!col || e.target.closest('.qbs-appt')) return;
      var r = col.getBoundingClientRect(), mins = 7 * 60 + Math.floor((e.clientY - r.top) / 52 * 2) * 30;
      mins = Math.max(7 * 60, Math.min(19 * 60, mins));
      e.stopImmediatePropagation();
      var st0 = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'), en = mins + 60;
      apptModal(null, { date: col.getAttribute('data-day'), start: st0, end: String(Math.floor(en / 60)).padStart(2, '0') + ':' + String(en % 60).padStart(2, '0') });
    }, true]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('appointments', Appointments);

/* ════════════ Reviews ════════════ */
function Reviews() {
  const k = useCtl(function (k) {
    k.view = function () {
      return (
        <div className="qbs qbs-reviews">{UI.pageHead('Reviews', { actions: <>{feedback()}{REVIEW_REQ.length ? btn('Request reviews', 'req', 'primary') : null}</> })}
          {REVIEW_REQ.length ? <><div className="qbs-rv-stats"><div className="qb-card"><div className="qbs-big">{REVIEW_REQ.length}</div><div className="qb-muted">Requests sent</div></div><div className="qb-card"><div className="qbs-big">0</div><div className="qb-muted">Reviews received</div></div><div className="qb-card"><div className="qbs-big">–</div><div className="qb-muted">Average rating</div></div></div>
            <table className="qb-table is-case"><thead><tr><th>Customer</th><th>Email</th><th>Sent</th><th>Status</th></tr></thead><tbody>{REVIEW_REQ.slice().reverse().map(function (r, i) {
              return <tr key={i}><td>{S.custName(r.cust)}</td><td>{r.email}</td><td>{U.fmtDate(r.date)}</td><td>Requested</td></tr>;
            })}</tbody></table></>
            : <div className="qbs-empty"><div className="qbs-stars">{[1, 2, 3, 4, 5].map(function (n) { return <Fragment key={n}>{ic('star')}</Fragment>; })}</div><h2>Get more 5-star reviews</h2><p>Happy customers are your best marketing. Ask them for a review in a couple of clicks and watch your reputation grow.</p>{btn('Request reviews', 'req', 'primary')}</div>}</div>
      );
    };
    k.listen = [wire(k, {
      req: function () {
        var list = S.customers.filter(function (c) { return c.active !== false && c.email; }).sort(byName);
        var all = function (e) { [].slice.call(m.el.querySelectorAll('.qbs-rv-list input')).forEach(function (i) { i.checked = e.target.checked; }); };
        var m = UI.modal('Request reviews', <><p className="qb-muted">Choose who gets a review request by email.</p><label className="qbs-chk-all"><input type="checkbox" data-all="" ref={on({ change: all })} /> <b>Select all</b></label><div className="qbs-rv-list">{list.map(function (c) {
          return <label key={c.id} className="qbs-rv-row"><input type="checkbox" value={c.id} /><span>{S.custName(c.id)}</span><span className="qb-muted">{c.email}</span></label>;
        })}</div></>, {
          buttons: [['Cancel', 'secondary'], ['Send requests', 'primary', function (box) {
            var picked = [].slice.call(box.querySelectorAll('.qbs-rv-list input:checked')).map(function (i) { return i.value; });
            if (!picked.length) { UI.toast('Select at least one customer.', 'err'); return false; }
            picked.forEach(function (id) { REVIEW_REQ.push({ cust: id, email: S.cust[id].email, date: today() }); });
            k.draw(); UI.toast('Review requests sent to ' + plural(picked.length, 'customer') + '.');
          }]]
        });
      }
    })];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('reviews', Reviews);
