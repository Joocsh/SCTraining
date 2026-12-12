/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Pay Bills, Print checks, Bank Deposit,
   Transfer, Journal Entry, Inventory Quantity Adjustment, Pay down credit
   card and Sales Tax Payment, as in QuickBooks/qbo-forms.js.
   ══════════════════════════════════════════════════════════ */
import { Fragment, cloneElement } from 'react';
import {
  QB, U, S, L, UI, money, num, r2, ic, clone, q4, fmtQty, plural, typeName, nameOf, vendAddress, payeeAddress,
  acctOpts, balText, isCC, assign, frame, showErrors, clearErrors, combo, newVendor, newAccount, newPayee,
  attachBlock, bindAttach, privacyLink, stdPrivacy, stdMore, moreItems, moreBtn, bindMore, headRight, stdHead, bigAmount,
  printPreview, makeRecurring, fld, inp, area, check, sel, reg
} from './forms-kit.jsx';
import { grid } from './forms-grid.jsx';
import { checkView } from './forms-pay.jsx';

function hide(el, h) { return cloneElement(el, { hidden: h ? true : undefined }); }
var NBSP = ' ';
function stdFooter(t0, center) {
  return {
    left: function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{t0 ? moreBtn() : null}</>; },
    center: function () { return center || null; },
    right: function () { return <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and close', [['Save and new', 'qbf:savenew']], { kind: 'primary', act: 'qbf:saveclose' })}</>; }
  };
}
function balFld(ctx, lbl, select, k) {
  return fld(lbl, <>{select}<span className="qbf-bal" data-o={k}>{ctx.O(k, '')}</span></>);
}

/* ───────── Pay Bills ───────── */
reg('Pay Bills', function (opts) {
  var pre = opts.bill, st = { range: pre ? 'all' : 'last-365', vendor: opts.vendor || '', rows: [] };
  var nextCheck = String(Math.max(+S.nextNo('Check'), +S.nextNo('Bill Payment')));
  function credAvail(v) { return r2(S.txns.filter(function (x) { return x.type === 'Vendor Credit' && x.payee === v && !x.hidden; }).reduce(function (s, x) { return s - L.openBalance(x); }, 0)); }
  function load() {
    var keep = {}; st.rows.forEach(function (r) { keep[r.b.id] = r; });
    var rg = U.range(st.range);
    st.rows = S.txns.filter(function (b) {
      if (b.type !== 'Bill' || b.hidden || L.openBalance(b) <= 0.004) return false;
      if (st.vendor && b.payee !== st.vendor) return false;
      var d = b.due || b.date;
      if (st.range !== 'all' && d < rg[0]) return false;
      if (st.range === 'this-month' && d > rg[1]) return false;
      if (st.range === 'overdue' && d >= U.today()) return false;
      return true;
    }).sort(function (a, b) { return (a.due || a.date) < (b.due || b.date) ? -1 : 1; }).map(function (b) {
      if (keep[b.id]) return keep[b.id];
      var o = L.openBalance(b), on = b.id === pre;
      return { b: b, open: o, pay: on ? o : 0, credit: 0 };
    });
  }
  var vendorsOpen = S.vendors.filter(function (v) { return S.txns.some(function (b) { return b.type === 'Bill' && b.payee === v.id && L.openBalance(b) > 0.004; }); });
  var range0 = st.range, vendor0 = st.vendor;
  var ui = { cc: false, ver: 0, tbl: null };
  var ctx;
  function body() {
    return (
      <div className="qbf-paybills"><div className="qb-paper qbf-pad"><div className="qbf-toprow"><div className="qbf-toprow-l"><div className="qbf-grid4">
        {balFld(ctx, 'Payment account', UI.select('account', acctOpts(['Bank', 'Credit Card']), 'a_chk'), 'acctbal')}
        {fld('Payment date', UI.dateInput('date', U.today()))}
        {hide(fld('Starting check no.', inp('startno', nextCheck), 'qbf-startno'), ui.cc)}
        <div className="qb-field qbf-startno qbf-pl-field" hidden={ui.cc ? true : undefined}><span className="qb-label">{NBSP}</span>{check('printlater', false, 'Print later')}</div></div></div>
        {bigAmount('TOTAL PAYMENT AMOUNT', 'big')}</div>
        <div className="qbf-pb-filters">{sel('range', [['last-365', 'Last 365 days'], ['last-30', 'Last 30 days'], ['this-month', 'This month'], ['overdue', 'Overdue'], ['all', 'All dates']], range0, { 'aria-label': 'Due date filter' })}
          {sel('vendor', [['', 'All payees']].concat(vendorsOpen.map(function (v) { return [v.id, v.name]; })), vendor0, { 'aria-label': 'Payee filter' })}
          <span className="qbf-muted" data-o="count">{ctx.O('count', '')}</span></div>
        <div className="qbf-pb-host"><Fragment key={ui.ver}>{ui.tbl ? ui.tbl() : null}</Fragment></div></div></div>
    );
  }
  var footer = {
    left: function () { return UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } }); },
    center: function () { return <button type="button" className="qb-link" data-q="clearpay">Clear payments</button>; },
    right: function () { return <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and close', [['Save and print', 'qbf:saveprint']], { kind: 'primary', act: 'qbf:saveclose' })}</>; }
  };
  frame({ bind: function (c) { ctx = c; }, title: 'Pay Bills', body: body, footer: footer, right: headRight(), cls: 'qbf-pb-form', hist: ['Bill Payment', 'Bill Payment (Credit Card)'] });
  stdHead(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var host = ctx.$('.qbf-pb-host');
  function render() {
    var rows = st.rows, tot = { open: 0 };
    var snap = rows.map(function (r) { tot.open += r.open; return { pay: r.pay, credit: r.credit }; });
    var allOn = !!(rows.length && rows.every(function (r) { return r.pay > 0 || r.credit > 0; }));
    ui.ver++;
    ui.tbl = function () {
      return (
        <table className="qb-table qbf-pb-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-pa="" aria-label="Select all" defaultChecked={allOn} /></th><th>Payee</th><th>Ref no.</th><th>Due date</th><th className="ta-r">Open balance</th><th className="ta-r">Credit applied</th><th className="ta-r">Payment</th><th className="ta-r">Total amount</th></tr></thead><tbody>
          {rows.length ? rows.map(function (r, i) {
            var avail = credAvail(r.b.payee), over = (r.b.due || r.b.date) < U.today(), s = snap[i];
            return (
              <tr key={i}><td className="qb-col-chk"><input type="checkbox" data-pc={i} defaultChecked={s.pay > 0 || s.credit > 0} aria-label="Select bill" /></td><td>{nameOf(r.b.payee)}</td><td>{r.b.no || ''}</td>
                <td className={over ? 'qbf-overdue' : ''}>{over ? ic('alert') : null}{U.fmtDate(r.b.due || r.b.date)}</td><td className="ta-r">{U.num(r.open)}</td>
                <td className="ta-r qbf-paycell">{avail > 0.004 ? <><input className="qb-input qbf-money" data-pk={i} defaultValue={s.credit ? U.num(s.credit) : ''} aria-label="Credit applied" /><div className="qbf-avail">{money(avail) + ' available'}</div></> : <span className="qbf-muted">Not available</span>}</td>
                <td className="ta-r qbf-paycell"><input className="qb-input qbf-money" data-pp={i} defaultValue={s.pay ? U.num(s.pay) : ''} aria-label="Payment" /></td><td className="ta-r" data-pt={i}>{U.num(r.pay + r.credit)}</td></tr>
            );
          }) : <tr className="qb-empty-row"><td colSpan="8">There are no open bills for this filter.</td></tr>}
        </tbody><tfoot><tr><td></td><td colSpan="3">Total</td><td className="ta-r">{U.num(tot.open)}</td><td className="ta-r" data-o="tcred">{ctx.O('tcred', '')}</td><td className="ta-r" data-o="tpay">{ctx.O('tpay', '')}</td><td className="ta-r" data-o="tall">{ctx.O('tall', '')}</td></tr></tfoot></table>
      );
    };
    ctx.put('count', plural(st.rows.length, 'open bill'));
    totals();
  }
  function totals() {
    var pay = 0, cr = 0;
    st.rows.forEach(function (r, i) {
      pay += r.pay; cr += r.credit;
      var c = host.querySelector('[data-pc="' + i + '"]'); if (c) c.checked = r.pay > 0 || r.credit > 0;
      var p = host.querySelector('[data-pp="' + i + '"]'); if (p && p !== document.activeElement) p.value = r.pay ? U.num(r.pay) : '';
      var k = host.querySelector('[data-pk="' + i + '"]'); if (k && k !== document.activeElement) k.value = r.credit ? U.num(r.credit) : '';
    });
    ctx.put('tpay', U.num(pay)); ctx.put('tcred', U.num(cr)); ctx.put('tall', U.num(pay + cr));
    ctx.put('big', money(pay));
    ctx.put('acctbal', balText(ctx.v('account')));
    ui.cc = isCC(ctx.v('account'));
    ctx.redraw();
    /* the first draw of a new table comes after the checkboxes above */
    st.rows.forEach(function (r, i) { var c = host.querySelector('[data-pc="' + i + '"]'); if (c) c.checked = r.pay > 0 || r.credit > 0; });
  }
  host.addEventListener('change', function (e) {
    var t = e.target, k;
    if (t.hasAttribute('data-pa')) { st.rows.forEach(function (r) { r.pay = t.checked ? r2(r.open - r.credit) : 0; if (!t.checked) r.credit = 0; }); totals(); return; }
    if ((k = t.getAttribute('data-pc')) != null) { var r = st.rows[+k]; if (t.checked) r.pay = r2(r.open - r.credit); else { r.pay = 0; r.credit = 0; } totals(); }
  });
  host.addEventListener('input', function (e) {
    var t = e.target, k;
    if ((k = t.getAttribute('data-pp')) != null) { st.rows[+k].pay = r2(num(t.value)); totals(); }
    else if ((k = t.getAttribute('data-pk')) != null) {
      var r = st.rows[+k]; r.credit = r2(num(t.value));
      if (r.pay + r.credit > r.open) r.pay = r2(Math.max(0, r.open - r.credit));
      totals();
    }
  });
  ctx.el('account').addEventListener('change', totals);
  ctx.el('range').addEventListener('change', function () { st.range = ctx.v('range'); load(); render(); });
  ctx.el('vendor').addEventListener('change', function () { st.vendor = ctx.v('vendor'); load(); render(); });
  ctx.on('clearpay', function () { st.rows.forEach(function (r) { r.pay = 0; r.credit = 0; }); totals(); });
  function save() {
    var selRows = st.rows.filter(function (r) { return r.pay > 0 || r.credit > 0; }), errs = [];
    var acct = ctx.v('account'), date = ctx.date('date'), cc = isCC(acct);
    if (!selRows.length) errs.push({ el: null, msg: 'Select at least one bill to pay' });
    if (!acct) errs.push({ el: ctx.el('account'), msg: 'Select a payment account' });
    if (!date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid payment date (mm/dd/yyyy)' });
    var byV = {};
    selRows.forEach(function (r) {
      if (r.pay + r.credit > r.open + 0.004) errs.push({ el: null, msg: 'The payment for ' + nameOf(r.b.payee) + ' (' + U.fmtDate(r.b.due) + ') is more than its open balance of ' + money(r.open) });
      byV[r.b.payee] = r2((byV[r.b.payee] || 0) + r.credit);
    });
    Object.keys(byV).forEach(function (v) { if (byV[v] > credAvail(v) + 0.004) errs.push({ el: null, msg: 'Credits applied for ' + nameOf(v) + ' are more than the ' + money(credAvail(v)) + ' available' }); });
    if (!cc && !ctx.v('printlater') && !/^\d+$/.test(String(ctx.v('startno')).trim())) errs.push({ el: ctx.el('startno'), msg: 'Enter a starting check number' });
    if (showErrors(ctx, errs)) return null;
    var no = parseInt(ctx.v('startno'), 10) || 1, printLater = !cc && !!ctx.v('printlater'), groups = {}, order = [], made = [];
    selRows.forEach(function (r) { if (!groups[r.b.payee]) { groups[r.b.payee] = []; order.push(r.b.payee); } groups[r.b.payee].push(r); });
    order.forEach(function (v) {
      var applied = [], total = 0, cred = 0;
      groups[v].forEach(function (r) { applied.push({ id: r.b.id, amount: r2(r.pay + r.credit) }); total += r.pay; cred += r.credit; });
      var rem = r2(cred);
      S.txns.filter(function (x) { return x.type === 'Vendor Credit' && x.payee === v && -L.openBalance(x) > 0.004; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (vc) {
        if (rem <= 0.004) return;
        var a = r2(Math.min(rem, -L.openBalance(vc))); applied.push({ id: vc.id, amount: a, credit: true }); rem = r2(rem - a);
      });
      var p = { type: cc ? 'Bill Payment (Credit Card)' : 'Bill Payment', no: cc || printLater ? '' : String(no++), date: date, payee: v, account: acct, total: r2(total), applied: applied, lines: [], method: cc ? 'Credit Card' : 'Check', printLater: printLater, mailTo: vendAddress(S.vend[v]), memo: '' };
      S.add(p, true); S.log('Added', p); made.push(p);
    });
    S.changed('add');
    UI.toast(made.length === 1 ? 'Bill payment saved' : made.length + ' bill payments saved');
    return made;
  }
  ctx.on('save', function () { if (save() && ctx.close(true)) QB.openForm('Pay Bills', {}); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('saveprint', function () {
    var made = save(); if (!made) return;
    ctx.close(true);
    var bank = made.filter(function (p) { return !isCC(p.account); });
    if (bank.length) printPreview('Print checks', bank.map(function (p, i) { return checkView({ no: p.no || 'To print', date: p.date, payee: nameOf(p.payee), amount: p.total, address: p.mailTo, memo: '' }, i); }));
  });
  load(); render();
  return ctx;
});

/* ───────── Print Checks ───────── */
reg('Print Checks', function () {
  var st = { checked: {} };
  var ui = { ver: 0, tbl: null };
  var ctx;
  function body() {
    return (
      <div className="qbf-printchecks"><div className="qb-paper qbf-pad"><div className="qbf-toprow"><div className="qbf-toprow-l"><div className="qbf-grid4">
        {balFld(ctx, 'Bank account', UI.select('account', acctOpts(['Bank']), 'a_chk'), 'acctbal')}
        {fld('Starting check no.', inp('startno', String(Math.max(+S.nextNo('Check'), +S.nextNo('Bill Payment')))))}
        {fld('Check type', UI.select('ctype', ['Voucher', 'Standard', 'Wallet'], 'Voucher'))}
        {fld('On first page print', UI.select('first', ['1 check', '2 checks', '3 checks'], '1 check'))}</div></div>
        <div className="qbf-big"><small>CHECKS SELECTED</small><b data-o="big">{ctx.O('big', '0')}</b><div className="qbf-big-sub" data-o="selamt">{ctx.O('selamt', '$0.00')}</div></div></div>
        <div className="qbf-pc-host"><Fragment key={ui.ver}>{ui.tbl ? ui.tbl() : null}</Fragment></div><p className="qbf-muted">Checks and bill payments saved with <b>Print later</b> wait here until you print them.</p></div></div>
    );
  }
  var footer = {
    left: function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{UI.btn('Add check', { kind: 'tertiary', attrs: { 'data-q': 'addcheck' } })}</>; },
    center: function () { return <button type="button" className="qb-link" data-q="remove">Remove from list</button>; },
    right: function () { return UI.btn('Preview and print', { kind: 'primary', attrs: { 'data-q': 'printnow' } }); }
  };
  frame({ bind: function (c) { ctx = c; }, title: 'Print checks', body: body, footer: footer, right: headRight(), cls: 'qbf-pc-form', hist: ['Check'] });
  stdHead(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  ctx.on('addcheck', function () { if (ctx.close()) QB.openForm('Check', {}); });
  var host = ctx.$('.qbf-pc-host');
  function list() {
    var a = ctx.v('account');
    return S.txns.filter(function (t) { return !t.hidden && t.printLater && t.account === a && (t.type === 'Check' || /^Bill Payment/.test(t.type)); }).sort(function (x, y) { return x.date < y.date ? -1 : 1; });
  }
  function render() {
    var rows = list(), on = assign({}, st.checked);
    ui.ver++;
    ui.tbl = function () {
      return (
        <table className="qb-table qbf-pc-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-ca="" aria-label="Select all" /></th><th>Date</th><th>Type</th><th>Payee</th><th className="ta-r">Amount</th></tr></thead><tbody>
          {rows.length ? rows.map(function (t) {
            return <tr key={t.id}><td className="qb-col-chk"><input type="checkbox" data-cid={t.id} defaultChecked={!!on[t.id]} aria-label="Select" /></td><td>{U.fmtDate(t.date)}</td><td>{t.type}</td><td>{nameOf(t.payee)}</td><td className="ta-r">{U.num(t.total)}</td></tr>;
          }) : <tr className="qb-empty-row"><td colSpan="5">No checks are waiting to be printed from this account.</td></tr>}</tbody></table>
      );
    };
    totals();
  }
  function selected() { return list().filter(function (t) { return st.checked[t.id]; }); }
  function totals() {
    var s = selected();
    ctx.put('big', String(s.length));
    ctx.put('selamt', money(s.reduce(function (a, t) { return a + t.total; }, 0)));
    ctx.put('acctbal', balText(ctx.v('account')));
    ctx.redraw();
  }
  host.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-ca')) { list().forEach(function (x) { st.checked[x.id] = t.checked; }); render(); return; }
    var id = t.getAttribute('data-cid'); if (id) { st.checked[id] = t.checked; totals(); }
  });
  ctx.el('account').addEventListener('change', function () { st.checked = {}; render(); });
  ctx.on('remove', function () {
    var s = selected(); if (!s.length) return UI.toast('Select the checks to remove from the list.', 'err');
    s.forEach(function (t) { t.printLater = false; delete st.checked[t.id]; });
    S.changed('update'); render();
    UI.toast(plural(s.length, 'check') + ' removed from the print list');
  });
  ctx.on('printnow', function () {
    var s = selected();
    if (!s.length) return showErrors(ctx, [{ el: null, msg: 'Select at least one check to print' }]);
    var no = parseInt(ctx.v('startno'), 10);
    if (!no) return showErrors(ctx, [{ el: ctx.el('startno'), msg: 'Enter a starting check number' }]);
    clearErrors(ctx); ctx.redraw();
    var docs = s.map(function (t, i) {
      t.no = String(no++); t.printLater = false;
      return checkView({ no: t.no, date: t.date, payee: nameOf(t.payee), amount: t.total, memo: t.memo, address: t.mailTo || payeeAddress(t.payee) }, i);
    });
    s.forEach(function (t) { S.log('Edited', t); });
    S.changed('update');
    ctx.close(true);
    printPreview('Print checks', docs);
    UI.toast(plural(s.length, 'check') + ' printed');
  });
  render();
  return ctx;
});

/* ───────── Bank Deposit ───────── */
reg('Deposit', function (opts) {
  var t0 = opts.txn || null, mine = t0 ? (t0.depositOf || []) : [];
  var st = { other: [], attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  var pend = S.txns.filter(function (x) {
    return (x.type === 'Payment' || x.type === 'Sales Receipt') && !x.hidden && x.account === 'a_undep' && x.total > 0.004 && (!x.deposited || mine.indexOf(x.id) >= 0);
  }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (x) { return { t: x, chk: mine.indexOf(x.id) >= 0 }; });
  var cb = { acct: '', memo: '', amount: 0 };
  if (t0) t0.lines.forEach(function (l) {
    if (l.srcPay) return;
    if (l.cashback) { cb = { acct: l.acct, memo: l.desc, amount: -l.amount }; return; }
    st.other.push({ payee: l.cust || l.vend || '', acct: l.acct || '', desc: l.desc || '', method: l.method || '', ref: l.ref || '', amount: l.amount });
  });
  var oBlank = function () { return { payee: '', acct: '', desc: '', method: '', ref: '', amount: '' }; };
  while (st.other.length < 2) st.other.push(oBlank());
  var ui = { ver: 0, tbl: null };
  var ctx;
  function body() {
    return (
      <div className="qbf-deposit"><div className="qb-paper qbf-pad"><div className="qbf-toprow"><div className="qbf-toprow-l"><div className="qbf-grid4">
        {balFld(ctx, 'Account', UI.select('account', acctOpts(['Bank']), t0 ? t0.account : 'a_chk'), 'acctbal')}
        {fld('Date', UI.dateInput('date', t0 ? t0.date : U.today()))}</div></div>{bigAmount('AMOUNT', 'big')}</div>
        <section className="qbf-sec"><div className="qbf-sec-h"><h3>Select the payments included in this deposit</h3></div><div className="qbf-dp-host"><Fragment key={ui.ver}>{ui.tbl ? ui.tbl() : null}</Fragment></div>
          <div className="qb-lines-acts"><button type="button" className="qb-btn" data-q="selall">Select all</button><button type="button" className="qb-btn" data-q="clrall">Clear all</button></div></section>
        <section className="qbf-sec"><div className="qbf-sec-h"><h3>Add funds to this deposit</h3></div><div className="qbf-other-host">{ctx.G('other')}</div>
          <div className="qb-lines-acts"><button type="button" className="qb-btn" data-q="addo">Add lines</button><button type="button" className="qb-btn" data-q="clro">Clear all lines</button></div>
          <div className="qbf-pur-total"><span>Other funds total</span><b data-o="othertot">{ctx.O('othertot', '$0.00')}</b></div></section>
        <div className="qbf-grid4 qbf-cashback">{fld('Cash back goes to', UI.select('cbacct', [['', 'Choose an account']].concat(acctOpts(['Bank', 'Other Current Assets', 'Credit Card'])), cb.acct))}
          {fld('Cash back memo', inp('cbmemo', cb.memo))}{fld('Cash back amount', inp('cbamt', cb.amount ? U.num(cb.amount) : '', 'qbf-money', { inputMode: 'decimal' }))}</div>
        <div className="qbf-pur-total"><span>Total</span><b data-o="total">{ctx.O('total', '$0.00')}</b></div>
        <div className="qbf-bottom2">{fld('Memo', area('memo', t0 ? t0.memo : '', 3))}{attachBlock()}</div>{privacyLink()}</div></div>
    );
  }
  var footer = stdFooter(t0, <><button type="button" className="qb-link" data-q="print">Print</button><button type="button" className="qb-link" data-q="recurring">Make recurring</button></>);
  frame({ bind: function (c) { ctx = c; }, title: 'Bank Deposit', body: body, footer: footer, right: headRight(), cls: 'qbf-dep-form', hist: ['Deposit'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var host = ctx.$('.qbf-dp-host');
  function renderPend() {
    var on = pend.map(function (p) { return p.chk; });
    ui.ver++;
    ui.tbl = function () {
      return (
        <table className="qb-table is-case qbf-dp-table"><thead><tr><th className="qb-col-chk"></th><th>Received from</th><th>Date</th><th>Type</th><th>Payment method</th><th>Memo</th><th>Ref no.</th><th className="ta-r">Amount</th></tr></thead><tbody>
          {pend.length ? pend.map(function (p, i) {
            return <tr key={i}><td className="qb-col-chk"><input type="checkbox" data-dc={i} defaultChecked={on[i]} aria-label="Select payment" /></td><td>{S.custName(p.t.cust)}</td><td>{U.fmtDate(p.t.date)}</td><td>{p.t.type}</td><td>{p.t.method || ''}</td><td>{p.t.memo || ''}</td><td>{p.t.no || p.t.ref || ''}</td><td className="ta-r">{U.num(p.t.total)}</td></tr>;
          }) : <tr className="qb-empty-row"><td colSpan="8">There are no payments waiting in Undeposited Funds.</td></tr>}
        </tbody><tfoot><tr><td></td><td colSpan="6">Selected payments total</td><td className="ta-r" data-o="seltot">{ctx.O('seltot', '0.00')}</td></tr></tfoot></table>
      );
    };
    totals();
  }
  host.addEventListener('change', function (e) { var k = e.target.getAttribute('data-dc'); if (k != null) { pend[+k].chk = e.target.checked; totals(); } });
  ctx.on('selall', function () { pend.forEach(function (p) { p.chk = true; }); renderPend(); });
  ctx.on('clrall', function () { pend.forEach(function (p) { p.chk = false; }); renderPend(); });
  var og = grid(ctx, 'other', {
    lines: st.other, blank: oBlank, min: 2,
    onChange: function () { ctx.f.dirty = true; totals(); },
    cols: [
      { key: 'payee', label: 'Received from', kind: 'combo', list: QB.lists.payees, onNew: newPayee, width: '18%' },
      { key: 'acct', label: 'Account', kind: 'combo', list: function () { return QB.lists.accounts(); }, onNew: newAccount, width: '22%', minWidth: 320 },
      { key: 'desc', label: 'Description', kind: 'text' },
      { key: 'method', label: 'Payment method', kind: 'combo', list: function () { return U.METHODS.map(function (m) { return { value: m, label: m }; }); }, addNew: false, width: '14%', minWidth: 200 },
      { key: 'ref', label: 'Ref no.', kind: 'text', width: '90px' },
      { key: 'amount', label: 'Amount', kind: 'money', width: '120px' }
    ]
  });
  ctx.on('addo', function () { og.add(); });
  ctx.on('clro', function () { og.clear(); });
  ['cbamt', 'account'].forEach(function (n) { ctx.el(n).addEventListener(n === 'account' ? 'change' : 'input', totals); });
  function calc() {
    var s = r2(pend.filter(function (p) { return p.chk; }).reduce(function (a, p) { return a + p.t.total; }, 0));
    var oth = r2(st.other.reduce(function (a, l) { return a + num(l.amount); }, 0));
    var cba = r2(num(ctx.v('cbamt')));
    return { sel: s, oth: oth, cb: cba, total: r2(s + oth - cba) };
  }
  function totals() {
    var c = calc();
    ctx.put('seltot', U.num(c.sel)); ctx.put('othertot', money(c.oth)); ctx.put('total', money(c.total)); ctx.put('big', money(c.total));
    ctx.put('acctbal', balText(ctx.v('account')));
    ctx.redraw();
  }
  function collect() {
    var lines = [];
    pend.forEach(function (p) { if (p.chk) lines.push({ acct: 'a_undep', amount: p.t.total, cust: p.t.cust, desc: typeName(p.t.type) + (p.t.no ? ' ' + p.t.no : ''), srcPay: p.t.id, method: p.t.method || '' }); });
    st.other.forEach(function (l) {
      if (!l.acct && !num(l.amount) && !l.desc) return;
      var x = { acct: l.acct, amount: r2(num(l.amount)), desc: l.desc || '', method: l.method || '', ref: l.ref || '' };
      if (S.cust[l.payee]) x.cust = l.payee; else if (S.vend[l.payee]) x.vend = l.payee;
      lines.push(x);
    });
    var cba = r2(num(ctx.v('cbamt')));
    if (cba) lines.push({ acct: ctx.v('cbacct'), amount: -cba, desc: ctx.v('cbmemo') || 'Cash back', cashback: true });
    return { type: 'Deposit', no: '', date: ctx.date('date'), account: ctx.v('account'), memo: ctx.v('memo'), lines: lines, attachments: st.attachments.slice(),
      total: r2(lines.reduce(function (s, l) { return s + l.amount; }, 0)), depositOf: pend.filter(function (p) { return p.chk; }).map(function (p) { return p.t.id; }) };
  }
  function validate(t) {
    var errs = [], c = calc();
    if (!t.account) errs.push({ el: ctx.el('account'), msg: 'Select the account to deposit to' });
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (!t.lines.length || c.sel + c.oth <= 0.004) errs.push({ el: null, msg: 'Select a payment or add funds to this deposit' });
    st.other.forEach(function (l, i) { if (num(l.amount) && !l.acct) errs.push({ el: og.field(i, 'acct'), msg: 'Select an account for line ' + (i + 1) }); });
    if (c.cb && !ctx.v('cbacct')) errs.push({ el: ctx.el('cbacct'), msg: 'Choose where the cash back goes' });
    if (c.cb > c.sel + c.oth + 0.004) errs.push({ el: ctx.el('cbamt'), msg: 'Cash back can\'t be more than the deposit' });
    return !showErrors(ctx, errs);
  }
  function save() {
    var t = collect(); if (!validate(t)) return null;
    mine.forEach(function (id) { if (t.depositOf.indexOf(id) < 0 && S.txn[id]) S.txn[id].deposited = false; });
    t.depositOf.forEach(function (id) { if (S.txn[id]) S.txn[id].deposited = true; });
    var target = t0 ? assign(t0, t) : t;
    if (t0) S.update(t0); else S.add(t);
    mine = target.depositOf.slice();
    UI.toast('Deposit saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm('Deposit', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Deposit', {}); } });
  ctx.on('recurring', function () { makeRecurring('Deposit', '', calc().total); });
  ctx.on('print', function () {
    var t = collect();
    printPreview('Deposit slip', (
      <div className="qbf-doc"><div className="qbf-doc-co">{S.company.name}</div><div className="qbf-doc-title">DEPOSIT SLIP</div><div className="qbf-doc-kv"><div><span>ACCOUNT</span><b>{S.fullName(t.account)}</b></div><div><span>DATE</span><b>{U.fmtDate(t.date)}</b></div></div>
        <table className="qbf-doc-lines"><thead><tr><th>RECEIVED FROM</th><th>DESCRIPTION</th><th>METHOD</th><th className="ta-r">AMOUNT</th></tr></thead><tbody>{t.lines.map(function (l, i) { return <tr key={i}><td>{l.cust ? S.custName(l.cust) : l.vend ? nameOf(l.vend) : ''}</td><td>{l.desc}</td><td>{l.method || ''}</td><td className="ta-r">{U.num(l.amount)}</td></tr>; })}</tbody></table>
        <div className="qbf-doc-foot"><div></div><div className="qbf-doc-tot"><div className="qbf-doc-bigrow"><span>DEPOSIT TOTAL</span><b>{money(t.total)}</b></div></div></div></div>
    ));
  });
  if (t0) {
    bindMore(ctx, moreItems({ 'void': true }));
    stdMore(ctx, t0, { onDelete: function (t) { (t.depositOf || []).forEach(function (id) { if (S.txn[id]) S.txn[id].deposited = false; }); }, onVoid: function (t) { (t.depositOf || []).forEach(function (id) { if (S.txn[id]) S.txn[id].deposited = false; }); t.depositOf = []; } });
  }
  bindAttach(ctx, st.attachments);
  renderPend();
  return ctx;
});

/* ───────── Transfer ───────── */
var XFER_TYPES = ['Bank', 'Credit Card', 'Other Current Assets', 'Other Current Liabilities', 'Fixed Assets', 'Other Assets', 'Long Term Liabilities', 'Equity'];
reg('Transfer', function (opts) {
  var t0 = opts.txn || null, st = { attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  var list = acctOpts(XFER_TYPES);
  var ctx;
  function body() {
    return (
      <div className="qbf-xfer"><div className="qb-paper qbf-pad"><div className="qbf-toprow"><div className="qbf-toprow-l"><div className="qbf-xfer-grid">
        {balFld(ctx, 'Transfer Funds From', UI.select('from', [['', 'Choose an account']].concat(list), t0 ? t0.account : 'a_chk'), 'frombal')}
        {balFld(ctx, 'Transfer Funds To', UI.select('to', [['', 'Choose an account']].concat(list), t0 ? t0.toAccount : 'a_sav'), 'tobal')}
        {fld('Transfer Amount', inp('amount', t0 ? U.num(t0.total) : (opts.amount ? U.num(opts.amount) : ''), 'qbf-money', { inputMode: 'decimal' }))}
        {fld('Date', UI.dateInput('date', t0 ? t0.date : U.today()))}</div></div>{bigAmount('AMOUNT', 'big')}</div>
        <div className="qbf-bottom2">{fld('Memo', area('memo', t0 ? t0.memo : (opts.memo || ''), 3))}{attachBlock()}</div>{privacyLink()}</div></div>
    );
  }
  var footer = stdFooter(t0, <button type="button" className="qb-link" data-q="recurring">Make recurring</button>);
  frame({ bind: function (c) { ctx = c; }, title: 'Transfer', body: body, footer: footer, right: headRight(), cls: 'qbf-xfer-form', hist: ['Transfer'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  function totals() {
    ctx.put('frombal', balText(ctx.v('from'))); ctx.put('tobal', balText(ctx.v('to')));
    ctx.put('big', money(num(ctx.v('amount'))));
    ctx.redraw();
  }
  ['from', 'to'].forEach(function (n) { ctx.el(n).addEventListener('change', totals); });
  ctx.el('amount').addEventListener('input', totals);
  function save() {
    var t = { type: 'Transfer', no: '', date: ctx.date('date'), account: ctx.v('from'), toAccount: ctx.v('to'), total: r2(num(ctx.v('amount'))), memo: ctx.v('memo'), lines: [], attachments: st.attachments.slice() };
    var errs = [];
    if (!t.account) errs.push({ el: ctx.el('from'), msg: 'Choose the account to transfer funds from' });
    if (!t.toAccount) errs.push({ el: ctx.el('to'), msg: 'Choose the account to transfer funds to' });
    if (t.account && t.account === t.toAccount) errs.push({ el: ctx.el('to'), msg: 'The from and to accounts must be different' });
    if (t.total <= 0) errs.push({ el: ctx.el('amount'), msg: 'Enter a transfer amount greater than zero' });
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (showErrors(ctx, errs)) return null;
    var target = t0 ? assign(t0, t) : t;
    if (t0) S.update(t0); else S.add(t);
    UI.toast('Transfer saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm('Transfer', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Transfer', {}); } });
  ctx.on('recurring', function () { makeRecurring('Transfer', '', num(ctx.v('amount'))); });
  if (t0) { bindMore(ctx, moreItems({ copy: true, 'void': true })); stdMore(ctx, t0); ctx.on('copy', function () { if (ctx.close()) QB.openForm('Transfer', { amount: t0.total, memo: t0.memo }); }); }
  bindAttach(ctx, st.attachments);
  totals();
  return ctx;
});

/* ───────── Journal Entry ───────── */
reg('Journal Entry', function (opts) {
  var t0 = opts.txn || null, src = t0 || opts.copy || null;
  var jeBlank = function () { return { acct: '', debit: '', credit: '', desc: '', name: '' }; };
  var st = { lines: [], attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  if (src) src.lines.forEach(function (l) {
    var d = l.debit || '', c = l.credit || '';
    if (opts.reverse) { var x = d; d = c; c = x; }
    st.lines.push({ acct: l.acct || '', debit: d, credit: c, desc: l.desc || '', name: l.cust || l.vend || '' });
  });
  while (st.lines.length < 8) st.lines.push(jeBlank());
  var hasNum = S.txns.some(function (t) { return t.type === 'Journal Entry' && /^\d+$/.test(t.no || ''); });
  var no0 = t0 ? t0.no : (hasNum ? S.nextNo('Journal Entry') : '1');
  var date0 = t0 ? t0.date : opts.reverse && src ? U.iso(new Date(U.toDate(src.date).getFullYear(), U.toDate(src.date).getMonth() + 1, 1)) : U.today();
  var memo0 = t0 ? t0.memo : (opts.reverse && src ? 'Reverse of journal entry ' + (src.no || '') : '');
  var ctx;
  function body() {
    return (
      <div className="qbf-je"><div className="qb-paper qbf-pad"><div className="qbf-grid4">
        {fld('Journal date', UI.dateInput('date', date0))}{fld('Journal no.', inp('no', no0))}
        <div className="qb-field"><span className="qb-label">{NBSP}</span>{check('adjusting', t0 && t0.adjusting, 'Is Adjusting Journal Entry?')}</div></div>
        <div className="qbf-je-host">{ctx.G('je')}</div>
        <div className="qb-lines-acts"><button type="button" className="qb-btn" data-q="addl">Add lines</button><button type="button" className="qb-btn" data-q="clrl">Clear all lines</button></div>
        <div className="qbf-bottom2">{fld('Memo', area('memo', memo0, 3))}{attachBlock()}</div>{privacyLink()}</div></div>
    );
  }
  var footer = stdFooter(t0, <button type="button" className="qb-link" data-q="recurring">Make recurring</button>);
  frame({ bind: function (c) { ctx = c; }, title: 'Journal Entry' + (t0 && t0.no ? ' #' + t0.no : ''), body: body, footer: footer, right: headRight(), cls: 'qbf-je-form', hist: ['Journal Entry'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  function sums() {
    var d = 0, c = 0; st.lines.forEach(function (l) { d += num(l.debit); c += num(l.credit); });
    return { d: r2(d), c: r2(c) };
  }
  var g = grid(ctx, 'je', {
    lines: st.lines, blank: jeBlank, min: 2,
    onChange: function () { ctx.f.dirty = true; },
    foot: function () {
      var s = sums(), off = Math.abs(s.d - s.c) > 0.004;
      return <tr className={'qbf-je-tot' + (off ? ' is-off' : '')}><td colSpan="3" className="ta-r">Total</td><td className="ta-r">{U.num(s.d)}</td><td className="ta-r">{U.num(s.c)}</td><td colSpan="3">{off ? <span className="qbf-je-off">{ic('alert')}{'Out of balance by ' + money(Math.abs(s.d - s.c))}</span> : null}</td></tr>;
    },
    cols: [
      { key: 'acct', label: 'Account', kind: 'combo', list: function () { return QB.lists.accounts(); }, onNew: newAccount, width: '26%', minWidth: 340,
        pick: function (l, v) {
          if (!v || num(l.debit) || num(l.credit)) return;
          var s = sums(), diff = r2(s.d - s.c);
          if (diff > 0) l.credit = diff; else if (diff < 0) l.debit = -diff;
        } },
      { key: 'debit', label: 'Debits', kind: 'money', width: '130px', calc: function (l) { if (l.debit !== '' && num(l.debit)) l.credit = ''; } },
      { key: 'credit', label: 'Credits', kind: 'money', width: '130px', calc: function (l) { if (l.credit !== '' && num(l.credit)) l.debit = ''; } },
      { key: 'desc', label: 'Description', kind: 'text' },
      { key: 'name', label: 'Name', kind: 'combo', list: QB.lists.payees, onNew: newPayee, width: '18%' }
    ]
  });
  ctx.on('addl', function () { for (var i = 0; i < 4; i++) g.add(); });
  ctx.on('clrl', function () { g.clear(); });
  function collect() {
    var lines = st.lines.filter(function (l) { return l.acct || num(l.debit) || num(l.credit) || l.desc; }).map(function (l) {
      var x = { acct: l.acct, debit: r2(num(l.debit)), credit: r2(num(l.credit)), desc: l.desc || '' };
      if (S.cust[l.name]) x.cust = l.name; else if (S.vend[l.name]) x.vend = l.name;
      return x;
    });
    var s = sums();
    return { type: 'Journal Entry', no: String(ctx.v('no')).trim(), date: ctx.date('date'), memo: ctx.v('memo'), lines: lines, total: s.d, adjusting: !!ctx.v('adjusting'), attachments: st.attachments.slice() };
  }
  function save() {
    var t = collect(), s = sums(), errs = [];
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid journal date (mm/dd/yyyy)' });
    var used = t.lines.filter(function (l) { return l.debit || l.credit; });
    if (used.length < 2) errs.push({ el: null, msg: 'You must fill out at least two detail lines.' });
    st.lines.forEach(function (l, i) {
      if ((num(l.debit) || num(l.credit)) && !l.acct) errs.push({ el: g.field(i, 'acct'), msg: 'Choose an account for line ' + (i + 1) });
      var a = S.acct[l.acct];
      if (a && a.type === 'Accounts receivable (A/R)' && !S.cust[l.name]) errs.push({ el: g.field(i, 'name'), msg: 'When you use Accounts Receivable, you must choose a customer in the Name field.' });
      if (a && a.type === 'Accounts payable (A/P)' && !S.vend[l.name]) errs.push({ el: g.field(i, 'name'), msg: 'When you use Accounts Payable, you must choose a vendor in the Name field.' });
    });
    if (Math.abs(s.d - s.c) > 0.004) errs.push({ el: null, msg: 'Please balance debits and credits.' });
    if (showErrors(ctx, errs)) return null;
    var target = t0 ? assign(t0, t) : t;
    if (t0) S.update(t0); else S.add(t);
    UI.toast('Journal entry' + (target.no ? ' ' + target.no : '') + ' saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm('Journal Entry', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Journal Entry', {}); } });
  ctx.on('recurring', function () { makeRecurring('Journal Entry', '', sums().d); });
  if (t0) {
    bindMore(ctx, moreItems({ copy: !t0.system, 'void': false, extra: t0.system ? [] : [['Reverse', 'reverse']] }));
    stdMore(ctx, t0);
    ctx.on('copy', function () { if (ctx.close()) QB.openForm('Journal Entry', { copy: t0 }); });
    ctx.on('reverse', function () { if (ctx.close()) QB.openForm('Journal Entry', { copy: t0, reverse: true }); });
  }
  bindAttach(ctx, st.attachments);
  return ctx;
});

/* ───────── Inventory Quantity Adjustment ───────── */
reg('Inventory Qty Adjust', function (opts) {
  var t0 = opts.txn || null, st = { lines: [], attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  var invList = function () { return S.items.filter(function (i) { return i.active && i.type === 'Inventory'; }).map(function (i) { return { value: i.id, label: i.name, sub: i.sku || 'Inventory' }; }); };
  function mineDiff(id) { return t0 ? (t0.adjust || []).filter(function (a) { return a.item === id; }).reduce(function (s, a) { return s + a.diff; }, 0) : 0; }
  function onHand(id) { var it = S.item[id]; return it ? q4((+it.qty || 0) - mineDiff(id)) : ''; }
  var aBlank = function () { return { item: '', desc: '', onhand: '', newqty: '', change: '' }; };
  if (t0) (t0.adjust || []).forEach(function (a) { var oh = onHand(a.item); st.lines.push({ item: a.item, desc: a.desc || (S.item[a.item] ? S.item[a.item].desc : ''), onhand: oh, newqty: q4(oh + a.diff), change: a.diff }); });
  else if (opts.item && S.item[opts.item]) { var it0 = S.item[opts.item]; st.lines.push({ item: it0.id, desc: it0.desc, onhand: +it0.qty || 0, newqty: '', change: '' }); }
  while (st.lines.length < 2) st.lines.push(aBlank());
  var adjList = acctOpts(['Cost of Goods Sold', 'Expenses', 'Other Expense', 'Other Current Assets', 'Equity', 'Income', 'Other Income']);
  var no0 = t0 ? t0.no : S.nextNo('Inventory Qty Adjust');
  var ctx;
  function body() {
    return (
      <div className="qbf-invadj"><div className="qb-paper qbf-pad"><div className="qbf-grid4">
        {fld('Adjustment date', UI.dateInput('date', t0 ? t0.date : U.today()))}
        {fld('Inventory adjustment account', UI.select('adjacct', adjList, t0 ? t0.adjAcct || 'a_cogs' : 'a_cogs'))}
        {fld('Reference no.', inp('no', no0))}</div>
        <div className="qbf-ia-host">{ctx.G('ia')}</div>
        <div className="qb-lines-acts"><button type="button" className="qb-btn" data-q="addl">Add lines</button><button type="button" className="qb-btn" data-q="clrl">Clear all lines</button></div>
        <div className="qbf-bottom2">{fld('Memo', area('memo', t0 ? t0.memo : '', 3))}{attachBlock()}</div>{privacyLink()}</div></div>
    );
  }
  frame({ bind: function (c) { ctx = c; }, title: 'Inventory Quantity Adjustment', body: body, footer: stdFooter(t0, null), right: headRight(), cls: 'qbf-ia-form', hist: ['Inventory Qty Adjust'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var g = grid(ctx, 'ia', {
    lines: st.lines, blank: aBlank, min: 2,
    onChange: function () { ctx.f.dirty = true; },
    cols: [
      { key: 'item', label: 'Product', kind: 'combo', list: invList, onNew: function (text, done) { QB.openForm('Product/Service', { name: text, type: 'Inventory', onSaved: function (it) { done(it.id); } }); }, width: '24%',
        pick: function (l, v) { var it = S.item[v]; l.desc = it ? it.desc || '' : ''; l.onhand = it ? onHand(v) : ''; l.newqty = ''; l.change = ''; } },
      { key: 'desc', label: 'Description', kind: 'static' },
      { key: 'onhand', label: 'Qty on hand', kind: 'static', align: 'right', render: function (l) { return l.item ? fmtQty(l.onhand) : ''; } },
      { key: 'newqty', label: 'New qty', kind: 'num', width: '110px', calc: function (l) { l.change = l.newqty === '' ? '' : q4(num(l.newqty) - num(l.onhand)); } },
      { key: 'change', label: 'Change in qty', kind: 'num', width: '120px', calc: function (l) { l.newqty = l.change === '' ? '' : q4(num(l.onhand) + num(l.change)); } }
    ]
  });
  ctx.on('addl', function () { g.add(); });
  ctx.on('clrl', function () { g.clear(); });
  function undoAdj(t) { (t.adjust || []).forEach(function (a) { var it = S.item[a.item]; if (it) it.qty = q4((+it.qty || 0) - a.diff); }); }
  function save() {
    var errs = [], adj = st.lines.filter(function (l) { return l.item && num(l.change); }), acct = ctx.v('adjacct'), date = ctx.date('date');
    if (!date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid adjustment date (mm/dd/yyyy)' });
    if (!acct) errs.push({ el: ctx.el('adjacct'), msg: 'Choose an inventory adjustment account' });
    if (!adj.length) errs.push({ el: g.field(0, 'item'), msg: 'Enter a new quantity or a change in quantity for at least one product' });
    st.lines.forEach(function (l, i) { if (l.item && l.newqty !== '' && num(l.newqty) < 0) errs.push({ el: g.field(i, 'newqty'), msg: 'The new quantity can\'t be negative' }); });
    if (showErrors(ctx, errs)) return null;
    if (t0) undoAdj(t0);
    var lines = [], total = 0;
    var adjust = adj.map(function (l) {
      var it = S.item[l.item], diff = q4(num(l.change)), val = r2(diff * (it.cost || 0));
      if (val > 0) { lines.push({ acct: 'a_inv', debit: val, credit: 0, desc: it.name, item: it.id }); lines.push({ acct: acct, debit: 0, credit: val, desc: it.name }); }
      else if (val < 0) { lines.push({ acct: acct, debit: -val, credit: 0, desc: it.name }); lines.push({ acct: 'a_inv', debit: 0, credit: -val, desc: it.name, item: it.id }); }
      total += val;
      var prev = +it.qty || 0; it.qty = q4(prev + diff);
      return { item: it.id, desc: l.desc, prev: prev, qty: it.qty, diff: diff };
    });
    var t = { type: 'Inventory Qty Adjust', no: String(ctx.v('no')).trim(), date: date, adjAcct: acct, memo: ctx.v('memo'), lines: lines, adjust: adjust, total: r2(total), attachments: st.attachments.slice() };
    var target = t0 ? assign(t0, t) : t;
    if (t0) S.update(t0); else S.add(t);
    UI.toast('Inventory adjustment saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm('Inventory Qty Adjust', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Inventory Qty Adjust', {}); } });
  if (t0) { bindMore(ctx, moreItems({})); stdMore(ctx, t0, { onDelete: undoAdj }); }
  bindAttach(ctx, st.attachments);
  return ctx;
});

/* ───────── Pay down credit card ───────── */
reg('Credit Card Payment', function (opts) {
  var t0 = opts.txn || null, st = { attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  var detOpen = !!(t0 && t0.memo);
  var ctx;
  function body() {
    return (
      <div className="qbf-ccpay"><div className="qb-paper qbf-pad qbf-narrow">
        <p className="qbf-lead">Record a payment you made to your credit card balance.</p>
        {balFld(ctx, 'Which credit card did you pay?', UI.select('cc', [['', 'Select credit card']].concat(acctOpts(['Credit Card'])), t0 ? t0.toAccount : (opts.account && opts.account.id) || 'a_mc'), 'ccbal')}
        {fld('Payee (optional)', UI.comboHtml('payee', '', 'Select payee'), 'qbf-w300')}
        <div className="qbf-grid2">{fld('How much did you pay?', inp('amount', t0 ? U.num(t0.total) : (opts.amount ? U.num(opts.amount) : ''), 'qbf-money', { inputMode: 'decimal', placeholder: 'Enter the amount' }))}
          {fld('Date of payment', UI.dateInput('date', t0 ? t0.date : U.today()))}</div>
        {balFld(ctx, 'What did you use to make this payment?', UI.select('bank', [['', 'Select bank account']].concat(acctOpts(['Bank'])), t0 ? t0.account : 'a_chk'), 'bankbal')}
        <details className="qbf-more-det" open={detOpen || undefined}><summary>Memo and attachments</summary>{fld('Memo', area('memo', t0 ? t0.memo : '', 2))}{attachBlock()}</details>{privacyLink()}</div></div>
    );
  }
  frame({ bind: function (c) { ctx = c; }, title: 'Pay down credit card', body: body, footer: stdFooter(t0, null), right: headRight(), cls: 'qbf-ccpay-form', hist: ['Credit Card Payment'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var payeeC = combo(ctx.el('payee'), QB.lists.vendors, { value: t0 ? t0.payee : '', onNew: newVendor });
  function totals() { ctx.put('ccbal', balText(ctx.v('cc'))); ctx.put('bankbal', balText(ctx.v('bank'))); ctx.redraw(); }
  ctx.el('cc').addEventListener('change', totals); ctx.el('bank').addEventListener('change', totals);
  function save() {
    var t = { type: 'Credit Card Payment', no: '', date: ctx.date('date'), toAccount: ctx.v('cc'), account: ctx.v('bank'), payee: payeeC.get(), total: r2(num(ctx.v('amount'))), memo: ctx.v('memo'), lines: [], attachments: st.attachments.slice() };
    var errs = [];
    if (!t.toAccount) errs.push({ el: ctx.el('cc'), msg: 'Select the credit card you paid' });
    if (t.total <= 0) errs.push({ el: ctx.el('amount'), msg: 'Enter the amount you paid' });
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (!t.account) errs.push({ el: ctx.el('bank'), msg: 'Select the bank account you used' });
    if (showErrors(ctx, errs)) return null;
    var target = t0 ? assign(t0, t) : t;
    if (t0) S.update(t0); else S.add(t);
    UI.toast('Credit card payment saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm('Credit Card Payment', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Credit Card Payment', {}); } });
  if (t0) { bindMore(ctx, moreItems({ 'void': true })); stdMore(ctx, t0); }
  bindAttach(ctx, st.attachments);
  totals();
  return ctx;
});

/* ───────── Sales tax payment ───────── */
var AGENCIES = [['a_boe', 'California Department of Tax and Fee Administration'], ['a_azrev', 'Arizona Department of Revenue']];
reg('Sales Tax Payment', function (opts) {
  var t0 = opts.txn || null, st = { attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  var ag0 = t0 && t0.agency ? t0.agency : 'a_boe';
  var due = function (a) { return L.balance(a); };
  var y = U.toDate(U.today()).getFullYear(), q = Math.floor(U.toDate(U.today()).getMonth() / 3);
  var periods = [];
  for (var i = 0; i < 6; i++) { var qq = q - 1 - i, yy = y; while (qq < 0) { qq += 4; yy--; } var end = U.iso(new Date(yy, qq * 3 + 3, 0)); periods.push([end, 'Quarter ending ' + U.fmtDate(end, 'mon')]); }
  var amount0 = t0 ? U.num(t0.total) : U.num(opts.amount != null ? opts.amount : Math.max(0, due(ag0)));
  var ctx;
  function body() {
    return (
      <div className="qbf-stp"><div className="qb-paper qbf-pad qbf-narrow">
        <div className="qbf-row-between"><div>{fld('Tax agency', UI.select('agency', AGENCIES, ag0))}</div>{bigAmount('SALES TAX DUE', 'due')}</div>
        {fld('Tax period', UI.select('period', periods, t0 ? t0.period : periods[0][0]))}
        <div className="qbf-grid2">{fld('Payment date', UI.dateInput('date', t0 ? t0.date : U.today()))}
          {fld('Payment amount', inp('amount', amount0, 'qbf-money', { inputMode: 'decimal' }))}</div>
        {balFld(ctx, 'Bank account', UI.select('account', acctOpts(['Bank']), t0 ? t0.account : 'a_chk'), 'acctbal')}
        {fld('Memo', area('memo', t0 ? t0.memo : '', 2))}{attachBlock()}{privacyLink()}</div></div>
    );
  }
  var footer = {
    left: function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{t0 ? moreBtn() : null}</>; },
    center: function () { return null; },
    right: function () { return UI.btn('Record payment', { kind: 'primary', attrs: { 'data-q': 'saveclose' } }); }
  };
  frame({ bind: function (c) { ctx = c; }, title: 'Sales Tax Payment', body: body, footer: footer, right: headRight(), cls: 'qbf-stp-form', hist: ['Sales Tax Payment'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  function totals() { ctx.put('due', money(due(ctx.v('agency')))); ctx.put('acctbal', balText(ctx.v('account'))); ctx.redraw(); }
  ctx.el('agency').addEventListener('change', function () { if (!t0) ctx.set('amount', U.num(Math.max(0, due(ctx.v('agency'))))); totals(); });
  ctx.el('account').addEventListener('change', totals);
  ctx.on('saveclose', function () {
    var t = { type: 'Sales Tax Payment', no: '', date: ctx.date('date'), account: ctx.v('account'), total: r2(num(ctx.v('amount'))), memo: ctx.v('memo'), agency: ctx.v('agency'), period: ctx.v('period'), lines: [], attachments: st.attachments.slice() };
    var errs = [];
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid payment date (mm/dd/yyyy)' });
    if (t.total <= 0) errs.push({ el: ctx.el('amount'), msg: 'Enter a payment amount greater than zero' });
    if (!t.account) errs.push({ el: ctx.el('account'), msg: 'Select a bank account' });
    if (showErrors(ctx, errs)) return;
    if (t0) { assign(t0, t); S.update(t0); } else S.add(t);
    UI.toast('Sales tax payment saved');
    if (opts.onSaved) opts.onSaved(t0 || t);
    ctx.close(true);
  });
  if (t0) { bindMore(ctx, moreItems({})); stdMore(ctx, t0); }
  bindAttach(ctx, st.attachments);
  totals();
  return ctx;
});
