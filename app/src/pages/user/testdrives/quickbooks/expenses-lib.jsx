/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Expenses & Bills app, shared part
   (was the first part of QuickBooks/qbo-expenses.js): the view state,
   helpers, transaction actions and the small dialogs.
   The views are in expenses-views.jsx and expenses-views2.jsx, the
   action verbs (qbe:...) in expenses.jsx.
   ══════════════════════════════════════════════════════════ */
import { QB, U, S, L } from './core.js';
import { UI, on, refs, addItem, removeItem } from './ui.jsx';

/* View state that survives the core's full re-render after S.changed(). */
export let st;
/* the checkable table on the current page */
export let curTable = null;
export function setCur(t) { curTable = t; }
QB.onReset(function () {
  st = {
    exp: { type: 'all', date: 'last-12-months', from: '', to: '', status: '', delivery: '', payee: '', cat: '' },
    expPop: false, expGear: false, expCols: { no: true, payee: true, cat: true, memo: false },
    vseg: '', vq: '', vInactive: false,
    vdType: 'all', vdDate: 'all', vdq: '',
    bill: { vendor: '', date: 'this-year', status: '', due: 'all' }, billPop: false, billCust: false, billCols: { no: false, date: false, cat: false },
    bpDate: 'all', bpAcct: '',
    review: [], vendDocs: {}, trips: [], spendRange: 'this-month', hideCards: {}, glanceHidden: false,
    cq: '', p1099: null, box: {}, taxIds: {}
  };
  /* UI.table keeps sort, page and checks per table; keep that state per table here. */
  st.ts = {};
  st.recBills = function () { return S.recurring.filter(function (r) { return r.type === 'Bill'; }); };
  curTable = null;
});

export var SPEND = ['Expense', 'Check', 'Cash Expense', 'Credit Card Expense', 'Bill'];
export var PAIDT = ['Expense', 'Check', 'Cash Expense', 'Credit Card Expense', 'Bill Payment', 'Bill Payment (Check)', 'Bill Payment (Credit Card)'];
export var LIST_TYPES = L.EXPENSE.concat(['Credit Card Payment']);
var CAT_EDIT = ['Expense', 'Check', 'Cash Expense', 'Credit Card Expense', 'Credit Card Credit', 'Bill', 'Vendor Credit'];
export var MILE_RATE = 0.70;
export var COLORS = ['#00a6a4', '#0077c5', '#2ca01c', '#ffbf00', '#8d9096'];

/* ───────────── helpers ───────────── */
export function ic(n, c) { return UI.icon(n, c); }
export function isBP(t) { return /^Bill Payment/.test(t.type); }
export function inR(d, r) { return d >= r[0] && d <= r[1]; }
export function sum(a, f) { return U.r2(a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0)); }
export function vname(id) { return S.vend[id] ? S.vend[id].name : ''; }
export function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
export function rangeLabel(key) { var r = U.RANGES.filter(function (x) { return x[0] === key; })[0]; return r ? r[1] : key; }
export function isCC(acct) { var a = S.acct[acct]; return a && a.type === 'Credit Card'; }
/* The core render() scrolls the page to the top after every store change;
   in-place edits (recategorize a row, mark a bill paid) keep the position. */
export function keep(fn) {
  var m = document.getElementById('qbMain'), y = m ? m.scrollTop : 0, r = fn();
  if (m && y && m.scrollTop !== y) m.scrollTop = y;
  return r;
}
export function kept(fn) { return function (a, b) { var self = this; return keep(function () { return fn.call(self, a, b); }); }; }
export function rerender() { keep(function () { QB.render(); }); }
export function confirmK(title, text, ok, fn) { return UI.confirm(title, text, ok, kept(fn)); }
export function modalK(title, body, opts) {
  if (opts && opts.buttons) opts.buttons = opts.buttons.map(function (b) { return b[2] ? [b[0], b[1], kept(b[2])] : b; });
  return UI.modal(title, body, opts);
}
/* A table whose sort, page and checks are kept in st.ts[key].
   Returns { el (the JSX), api: { state, checked(), redraw() } }. */
export function tbl(host, key, cols, rows, opts) {
  var api = {}, s;
  Object.defineProperty(api, 'state', { enumerable: true, get: function () { return s; }, set: function (v) { s = v; st.ts[key] = v; } });
  var el = UI.table(host, cols, rows, Object.assign({}, opts, { state: st.ts[key], api: api }));
  return { el: el, api: api };
}
/* Amount as the expense list shows it: credits and bill payments negative. */
export function signed(t) { return (t.type === 'Credit Card Credit' || t.type === 'Vendor Credit' || isBP(t)) ? -t.total : t.total; }
export function catText(t) {
  if (isBP(t) || t.type === 'Sales Tax Payment') return '';
  if (t.type === 'Credit Card Payment') return S.fullName(t.toAccount || 'a_mc');
  var ls = t.lines || [];
  if (!ls.length) return '';
  return ls.length > 1 ? '--Split--' : S.fullName(ls[0].acct || 'a_uncE');
}
export function catEditable(t) { return CAT_EDIT.indexOf(t.type) >= 0 && (t.lines || []).length === 1 && !t.voided; }
export function lastPayDate(bill) {
  var d = '';
  S.txns.forEach(function (p) { if (isBP(p)) (p.applied || []).forEach(function (a) { if (a.id === bill.id && p.date > d) d = p.date; }); });
  return d;
}
export function isOverdue(t) { return t.type === 'Bill' && L.status(t).tone === 'overdue'; }
export function openBills(vid) { return S.find(function (t) { return t.type === 'Bill' && (!vid || t.payee === vid) && L.openBalance(t) > 0.004; }); }
function pct(cur, prev) {
  if (Math.abs(prev) < 0.005) return cur > 0.004 ? 100 : 0;
  return Math.round((cur - prev) / Math.abs(prev) * 100);
}
export function trend(cur, prev, tail) {
  var p = pct(cur, prev);
  return <><span className={'qbe-trend ' + (p >= 0 ? 'is-up' : 'is-down')}>{ic(p >= 0 ? 'arrowUp' : 'arrowDown')}{(p >= 0 ? 'Up ' : 'Down ') + Math.abs(p) + '%'}</span>{' ' + tail}</>;
}
export function kfmt(n) {
  n = Math.round(n);
  if (Math.abs(n) >= 1000) { var k = n / 1000; return '$' + (k % 1 ? k.toFixed(1) : k) + 'K'; }
  return '$' + n;
}
/* Link + caret menu for table ACTION columns. items: [[label, act]] */
export function actLinks(label, act, items) {
  return (
    <span className="qb-act"><button type="button" className="qb-link" data-act={act}>{label}</button>
      {items && items.length ? <button type="button" className="qb-act-caret" data-menu={JSON.stringify(items)} aria-label="More actions">{ic('caretDown')}</button> : null}</span>
  );
}
export function iconBtn(name, act, label) { return <button type="button" className="qb-icon-btn" data-act={act} aria-label={label} title={label}>{ic(name)}</button>; }
/* The money bar of the Vendors page, with the active segment marked. */
export function moneyBar(blocks, variant, segCls) {
  return (
    <div className={'qb-mbar ' + (variant || '')}>{blocks.map(function (b, bi) {
      return (
        <div key={bi} className="qb-mbar-block" style={{ flex: String(b.flex || 1) }}>{b.title ? <div className="qb-mbar-title">{b.title}</div> : null}
          <div className="qb-mbar-row">{b.segs.map(function (s, si) {
            return (
              <div key={si} className={'qb-mbar-seg' + (s.act ? ' is-click' : '') + (segCls ? segCls(s) : '')} style={{ flex: String(s.flex || 1), '--seg': s.color }} data-act={s.act || undefined}>
                <div className="qb-mbar-amt">{s.amount}</div><div className="qb-mbar-lbl">{s.label}</div>
                <div className="qb-mbar-bar" style={{ background: s.color }}></div></div>
            );
          })}</div></div>
      );
    })}</div>
  );
}
export function download(name, text) {
  try {
    var b = new Blob([text], { type: 'text/csv' }), url = URL.createObjectURL(b);
    var a = addItem('end', function (it) { return <a href={url} download={name} ref={it.ref}></a>; });
    a.el.click();
    setTimeout(function () { URL.revokeObjectURL(url); removeItem(a); }, 500);
    UI.toast('Exported ' + name + '.');
  } catch (e) { UI.toast('Export is not available in this browser.', 'err'); }
}
export function csv(rows) {
  return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
}
export function payeeOptions() {
  return [['', 'All']].concat(S.vendors.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (v) { return [v.id, v.name]; }));
}
export function catOptionsList() { return QB.lists.categories().map(function (c) { return [c.value, c.label]; }); }
export function vendorIdByName(name) {
  var n = String(name || '').toLowerCase();
  var v = S.vendors.filter(function (x) { return x.name.toLowerCase() === n || (x.company || '').toLowerCase() === n; })[0];
  return v ? v.id : '';
}

/* Spending used by the overview charts: money-out documents, signed. */
export function spendTxns(r) { return S.find(function (t) { return SPEND.indexOf(t.type) >= 0 && !t.voided && inR(t.date, r); }); }
/* Paid to a vendor this year, accrual (bills count when entered). */
export function paidAccrual(vid, r) {
  r = r || U.range('this-year');
  return sum(S.find(function (t) { return t.payee === vid && SPEND.indexOf(t.type) >= 0 && inR(t.date, r); }), function (t) { return t.total; });
}
/* 1099 payments: cash, check and bank payments only. Card payments are
   reported by the card processor (1099-K), so QuickBooks leaves them out. */
export function lines1099(vid, r) {
  r = r || U.range('this-year');
  var out = [];
  S.find(function (t) { return t.payee === vid && inR(t.date, r) && !t.voided; }).forEach(function (t) {
    if (['Expense', 'Check', 'Cash Expense'].indexOf(t.type) >= 0 && !isCC(t.account)) {
      t.lines.forEach(function (l) { out.push({ acct: l.acct || 'a_uncE', amount: l.amount }); });
    } else if ((t.type === 'Bill Payment' || t.type === 'Bill Payment (Check)') && !isCC(t.account)) {
      (t.applied || []).forEach(function (a) {
        var b = S.txn[a.id]; if (!b || !b.total) return;
        b.lines.forEach(function (l) { out.push({ acct: l.acct || 'a_uncE', amount: U.r2(a.amount * l.amount / b.total) }); });
      });
    }
  });
  return out;
}
export function amount1099(vid) {
  return sum(lines1099(vid).filter(function (l) { return (st.box[l.acct] || 'nec') !== 'none'; }), function (l) { return l.amount; });
}

/* ───────────── transaction actions ───────────── */
export function txnMenu(t) {
  var id = t.id, open = t.type === 'Bill' && L.openBalance(t) > 0.004;
  if (t.type === 'Bill') {
    if (open) return actLinks('Schedule payment', 'qbe:paybill:' + id, [['Make payment', 'qbe:paybill:' + id], ['Mark as paid', 'qbe:markpaid:' + id], ['View/Edit', 'txn:' + id], ['Copy', 'qbe:copy:' + id], ['Delete', 'qbe:del:' + id], ['Void', 'qbe:void:' + id]]);
    return actLinks('View/Edit', 'txn:' + id, [['Copy', 'qbe:copy:' + id], ['Delete', 'qbe:del:' + id], ['Void', 'qbe:void:' + id]]);
  }
  if (t.type === 'Purchase Order') {
    if ((t.status || 'Open') !== 'Closed') return actLinks('Send', 'qbe:sendpo:' + id, [['Print', 'qbe:print:' + id], ['Copy to bill', 'qbe:po2bill:' + id], ['Close purchase order', 'qbe:closepo:' + id], ['View/Edit', 'txn:' + id], ['Copy', 'qbe:copy:' + id], ['Delete', 'qbe:del:' + id]]);
    return actLinks('Print', 'qbe:print:' + id, [['Send', 'qbe:sendpo:' + id], ['View/Edit', 'txn:' + id], ['Copy', 'qbe:copy:' + id], ['Delete', 'qbe:del:' + id]]);
  }
  if (isBP(t)) return actLinks('View/Edit', 'txn:' + id, [['Print', 'qbe:print:' + id], ['Delete', 'qbe:del:' + id], ['Void', 'qbe:void:' + id]]);
  if (t.type === 'Vendor Credit' || t.type === 'Sales Tax Payment' || t.type === 'Credit Card Payment') return actLinks('View/Edit', 'txn:' + id, [['Copy', 'qbe:copy:' + id], ['Delete', 'qbe:del:' + id]]);
  var items = [['Copy', 'qbe:copy:' + id], ['Delete', 'qbe:del:' + id], ['Void', 'qbe:void:' + id]];
  if (t.type === 'Check') items.unshift(['Print check', 'form:Print Checks']);
  return actLinks('View/Edit', 'txn:' + id, items);
}

export function copyTxn(id) {
  var t = S.txn[id]; if (!t) return;
  var c = JSON.parse(JSON.stringify(t));
  delete c.id; delete c.created; delete c.voided; delete c.sent;
  c.no = ''; c.date = U.today(); c.applied = [];
  if (c.type === 'Bill') c.due = U.addDays(c.date, U.termsDays(c.terms));
  if (c.type === 'Purchase Order') c.status = 'Open';
  S.add(c);
  UI.toast(t.type + ' copied. You are now editing the copy.');
  QB.openTxn(c.id);
}
export function deleteTxn(id) {
  var t = S.txn[id]; if (!t) return;
  confirmK('Delete ' + t.type.toLowerCase() + '?', 'Are you sure you want to delete this?', 'Yes', function () {
    S.remove(id); UI.toast(t.type + ' deleted.');
  });
}
export function voidTxn(id) {
  var t = S.txn[id]; if (!t) return;
  if (t.type === 'Bill' && L.applied(t.id) > 0.004) { UI.toast('This bill has payments applied. Void or delete the payments first.', 'err'); return; }
  confirmK('Void ' + t.type.toLowerCase() + '?', 'Are you sure you want to void this? The amount will be set to zero and the transaction kept for your records.', 'Yes', function () {
    (t.lines || []).forEach(function (l) { l.amount = 0; if (l.rate != null) l.rate = 0; });
    t.total = 0; t.applied = []; t.voided = true;
    t.memo = 'Voided' + (t.memo ? ': ' + t.memo : '');
    S.update(t); UI.toast(t.type + ' voided.');
  });
}
export function markPaid(id) {
  var b = S.txn[id]; if (!b) return;
  var open = L.openBalance(b);
  if (open <= 0.004) { UI.toast('This bill is already paid.'); return; }
  S.add({ type: 'Bill Payment', no: S.nextNo('Bill Payment'), date: U.today(), payee: b.payee, account: 'a_chk', total: open, method: 'Check', memo: '', lines: [], applied: [{ id: b.id, amount: open }] });
  UI.toast('Bill marked as paid. A bill payment of ' + U.money(open) + ' was recorded from Checking.');
}
export function payBill(id) { QB.openForm('Pay Bills', { bill: id }); }
export function poToBill(id) {
  var po = S.txn[id]; if (!po) return;
  var b = { type: 'Bill', no: '', date: U.today(), terms: 'Net 30', due: U.addDays(U.today(), 30), payee: po.payee, memo: 'Created from purchase order ' + (po.no || ''), fromPO: po.id,
    lines: po.lines.map(function (l) { return { acct: l.acct, amount: l.amount, desc: l.desc || '', cust: l.cust || '', billable: !!l.billable }; }) };
  b.total = sum(b.lines, function (l) { return l.amount; });
  po.status = 'Closed';
  S.add(b);
  UI.toast('Bill created from purchase order ' + (po.no || '') + '.');
  QB.openTxn(b.id);
}
export function sendPO(id) {
  var t = S.txn[id]; if (!t) return;
  var v = S.vend[t.payee] || {};
  modalK('Send purchase order', <div className="qbe-mform">
    {UI.field('To', UI.input('to', (v.email || '').split(',')[0]))}
    {UI.field('Subject', UI.input('subject', 'Purchase Order ' + (t.no || '') + ' from ' + S.company.name))}
    {UI.field('Message', <textarea className="qb-input" name="msg" rows="6" defaultValue={'Dear ' + (v.name || '') + ',\n\nPlease find our purchase order attached to this email.\n\nThank you.\n' + S.company.name}></textarea>)}
  </div>, { buttons: [['Cancel', 'secondary'], ['Send', 'primary', function (m) {
    var to = m.querySelector('[name=to]').value.trim();
    if (!to) { UI.toast('Enter an email address for the vendor.', 'err'); return false; }
    t.sent = true; t.emailStatus = 'Sent'; S.update(t);
    UI.toast('Purchase order ' + (t.no || '') + ' was sent to ' + to + '.');
  }]] });
}
/* A plain print preview of one or more documents. */
export function printTxns(ids) {
  var docs = ids.map(function (id) { return S.txn[id]; }).filter(Boolean);
  if (!docs.length) { UI.toast('Select at least one transaction to print.', 'err'); return; }
  var h = docs.map(function (t, k) {
    var v = S.vend[t.payee] || {};
    return (
      <div key={k} className="qbe-doc"><div className="qbe-doc-head"><div><b>{S.company.name}</b><br />{S.company.street}<br />{S.company.city + ', ' + S.company.state + ' ' + S.company.zip}</div>
        <div className="ta-r"><div className="qbe-doc-type">{t.type.toUpperCase()}</div>{t.no ? <>{'No. ' + t.no}<br /></> : null}{U.fmtDate(t.date)}</div></div>
        <div className="qbe-doc-to"><span className="qb-muted">{t.type === 'Purchase Order' ? 'VENDOR' : 'PAYEE'}</span><br />{S.payeeName(t) || '—'}{v.street ? <><br />{v.street}<br />{v.city + ', ' + v.state + ' ' + v.zip}</> : null}</div>
        <table className="qbe-doc-lines"><thead><tr><th>#</th><th>Category</th><th>Description</th><th className="ta-r">Amount</th></tr></thead><tbody>
          {(t.lines || []).map(function (l, i) { return <tr key={i}><td>{i + 1}</td><td>{S.fullName(l.acct)}</td><td>{l.desc || ''}</td><td className="ta-r">{U.num(l.amount)}</td></tr>; })}
        </tbody></table><div className="qbe-doc-total">Total <b>{U.money(t.total)}</b></div></div>
    );
  });
  modalK('Print preview', <>{h}</>, { wide: true, buttons: [['Close', 'secondary'], ['Print', 'primary', function () { try { window.print(); } catch (e) { /* as before */ } return false; }]] });
}
export function categorizeBatch(ids) {
  var list = ids.map(function (id) { return S.txn[id]; }).filter(Boolean);
  if (!list.length) { UI.toast('Select at least one transaction to categorize.', 'err'); return; }
  modalK('Categorize selected', <><p>{'Choose a category for the ' + plural(list.length, 'selected transaction') + '. Transactions with split lines, payments and purchase orders keep their categories.'}</p>
    {UI.field('Category', UI.select('qbeBatchCat', catOptionsList(), 'a_uncE'))}</>, { buttons: [['Cancel', 'secondary'], ['Apply', 'primary', function (m) {
    var acct = m.querySelector('[name=qbeBatchCat]').value, n = 0;
    list.forEach(function (t) { if (catEditable(t)) { t.lines[0].acct = acct; n++; } });
    if (!n) { UI.toast('None of the selected transactions can be recategorized here.', 'err'); return; }
    if (curTable) curTable.state.checked = {};
    S.update(list[0]);
    UI.toast(plural(n, 'transaction') + ' categorized as ' + S.fullName(acct) + '.');
  }]] });
}

/* ───────────── small dialogs ───────────── */
export var MENUS = {
  newtxn: [['Time activity', 'form:Single time activity'], ['Bill', 'form:Bill'], ['Expense', 'form:Expense'], ['Check', 'form:Check'], ['Purchase order', 'form:Purchase Order'], ['Vendor credit', 'form:Vendor Credit'], ['Credit card credit', 'form:Credit Card Credit'], ['Pay down credit card', 'form:Credit Card Payment']],
  showall: [['Check', 'form:Check'], ['Purchase order', 'form:Purchase Order'], ['Vendor credit', 'form:Vendor Credit'], ['Credit card credit', 'form:Credit Card Credit'], ['Print checks', 'form:Print Checks'], ['Pay down credit card', 'form:Credit Card Payment'], ['Add vendor', 'new:vendor']],
  batch: [['Categorize selected', 'qbe:batchcat'], ['Print transactions', 'qbe:batchprint']],
  vbatch: [['Email', 'qbe:vbatchmail'], ['Make inactive', 'qbe:vbatchinact']]
};
export function vendMenu(id) {
  var v = S.vend[id];
  return [['Create bill', 'qbe:vform:Bill:' + id], ['Create expense', 'qbe:vform:Expense:' + id], ['Write check', 'qbe:vform:Check:' + id], ['Create purchase order', 'qbe:vform:Purchase Order:' + id], [v && v.active === false ? 'Make active' : 'Make inactive', 'qbe:vinact:' + id]];
}
/* A hidden file input at the end of the page, clicked at once. */
export function pickFiles(fn) {
  var it = addItem('end', function (it) {
    return <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.heic" style={{ display: 'none' }} ref={refs(it.ref, on({
      change: function () { var f = [].slice.call(it.el.files || []); removeItem(it); if (f.length) fn(f); }
    }))} />;
  });
  it.el.click();
}
export function purchaseNotifications() {
  modalK('Purchase notifications', <><p>Get notified when purchase receipts and bills arrive in your business email, so you can review and record them in QuickBooks.</p>
    <label className="qbe-toggle-row">{UI.toggle('qbePn', !!st.purchNotif)}<span>Notify me about new purchases</span></label></>, { buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
    st.purchNotif = m.querySelector('[name=qbePn]').checked;
    UI.toast(st.purchNotif ? 'Purchase notifications are on.' : 'Purchase notifications are off.');
  }]] });
}
export function emailVendor(v) {
  modalK('Email ' + v.name, <div className="qbe-mform">{UI.field('To', UI.input('to', v.email))}{UI.field('Subject', UI.input('subject', 'Message from ' + S.company.name))}{UI.field('Message', <textarea className="qb-input" name="msg" rows="5"></textarea>)}</div>, {
    buttons: [['Cancel', 'secondary'], ['Send', 'primary', function () { UI.toast('Email sent to ' + v.name + '.'); }]]
  });
}
export function toggleVendor(id) {
  var v = S.vend[id]; if (!v) return;
  if (v.active === false) { v.active = true; S.changed('vendor'); UI.toast(v.name + ' is active again.'); return; }
  var bal = L.vendBalance(id);
  confirmK('Make ' + v.name + ' inactive?', bal ? 'This vendor has an open balance of ' + U.money(bal) + '. Making the vendor inactive creates no adjustment; the balance stays on your books.' : 'Are you sure you want to make ' + v.name + ' inactive?', 'Yes, make inactive', function () {
    v.active = false; S.changed('vendor'); UI.toast(v.name + ' is now inactive.');
  });
}
export function achModal(id) {
  var v = S.vend[id]; if (!v) return;
  modalK('Add payment info', <><p>{'Add ' + v.name + '\'s bank details so you can pay bills online by ACH bank transfer.'}</p><div className="qbe-mform">
    {UI.field('Routing number', UI.input('routing', '', { inputMode: 'numeric', autoComplete: 'off', placeholder: '9 digits' }))}
    {UI.field('Account number', UI.input('account', '', { inputMode: 'numeric', autoComplete: 'off' }))}
    {UI.field('Account type', UI.select('atype', ['Checking', 'Savings'], 'Checking'))}
    <p className="qb-muted qbe-small">Practice copy: the numbers are not stored, only that payment info was added.</p></div></>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
      var r = m.querySelector('[name=routing]').value.trim(), a = m.querySelector('[name=account]').value.trim();
      if (!r || !a) { UI.toast('Enter the routing number and account number.', 'err'); return false; }
      v.achInfo = 'Added'; S.changed('vendor'); UI.toast('Payment info added for ' + v.name + '.');
    }]]
  });
}
