/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Receive Payment, Bill Payment, and the
   purchase forms (Expense, Check, Bill, Vendor Credit, Credit Card
   Credit, Purchase Order), as in QuickBooks/qbo-forms.js.
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import {
  QB, U, S, L, UI, money, num, r2, ic, clone, q4, slug, lc, typeName, label, custAddress, vendAddress, payeeAddress, nameOf,
  acctOpts, balText, isCC, applyQty, assign, frame, showErrors, clearErrors, combo, newCustomer, newVendor, newItem, newAccount, newPayee,
  attachBlock, bindAttach, rebuildAttach, privacyLink, stdPrivacy, stdMore, moreItems, moreBtn, bindMore, headRight, stdHead, bigAmount,
  printPreview, makeRecurring, fld, inp, area, check, reg, br
} from './forms-kit.jsx';
import { grid, docView, sendDialog, payLogos } from './forms-grid.jsx';
import { custIds, sumApplied } from './forms-sales.jsx';

/* ───────── Receive Payment (ar) and Bill Payment (ap) ───────── */
function applyForm(kind, opts) {
  var ar = kind === 'ar', t0 = opts.txn || null;
  var docType = ar ? 'Invoice' : 'Bill', crType = ar ? 'Credit Memo' : 'Vendor Credit';
  var pre = ar ? opts.invoice : opts.bill;
  var party0 = t0 ? (ar ? t0.cust : t0.payee) : ar ? (opts.cust || (pre && S.txn[pre] ? S.txn[pre].cust : '')) : (opts.vendor || opts.payee || (pre && S.txn[pre] ? S.txn[pre].payee : ''));
  var st = { party: party0, rows: [], credits: [], amount: t0 ? t0.total : (opts.amount || 0), attachments: t0 && t0.attachments ? clone(t0.attachments) : [] };
  var acct0 = t0 ? t0.account : (ar ? 'a_undep' : 'a_chk');
  var acctList = ar ? acctOpts(['Bank'], ['a_undep']) : acctOpts(['Bank', 'Credit Card']);
  var nextCheck = String(Math.max(+S.nextNo('Check'), +S.nextNo('Bill Payment')));
  var title = ar ? 'Receive Payment' : 'Bill Payment';
  var amount0 = st.amount ? U.num(st.amount) : '';
  var refRO0 = !!(t0 && t0.printLater);
  var ui = { charge: false, find: false, pl: !ar && isCC(acct0), refRO: refRO0, ot: null, otVer: 0, hide: {} };
  var ctx;
  function body() {
    var top = (
      <div className="qbf-toprow"><div className="qbf-toprow-l">
        {ar ? <><div className="qbf-inline qbf-custline">{fld('Customer', UI.comboHtml('party', '', 'Choose a customer'), 'qbf-w300')}
          <button type="button" className="qb-btn qb-btn-tertiary qbf-findbtn" data-q="find">Find by invoice no.</button></div>
          <div className="qbf-find" hidden={!ui.find}>{inp('findno', '', '', { placeholder: 'Invoice no.', 'aria-label': 'Invoice no.' })}<button type="button" className="qb-btn qb-btn-secondary qb-btn-sm" data-q="dofind">Find</button><button type="button" className="qb-link" data-q="find">Cancel</button></div></>
          : <><div className="qbf-grid-top">{fld('Payee', UI.comboHtml('party', '', 'Choose a payee'), 'qbf-w300')}
            {fld('Payment account', <>{UI.select('account', acctList, acct0)}<span className="qbf-bal" data-o="acctbal">{ctx.O('acctbal', '')}</span></>)}</div>
            <div className="qbf-grid-top">{fld('Mailing address', area('mail', t0 ? (t0.mailTo != null ? t0.mailTo : payeeAddress(t0.payee)) : payeeAddress(party0), 4))}</div></>}
      </div>{bigAmount(ar ? 'AMOUNT RECEIVED' : 'AMOUNT PAID', 'big', ar ? <div className="qbf-big-sub">Customer balance <b data-o="pbal">{ctx.O('pbal', '$0.00')}</b></div> : <div className="qbf-big-sub">Vendor balance <b data-o="pbal">{ctx.O('pbal', '$0.00')}</b></div>)}</div>
    );
    var details = ar ? (
      <div className="qbf-cards"><section className="qbf-card qbf-card-main"><h3>Record or charge</h3><div className="qbf-radio-cards">
        <label className="qbf-rcard"><input type="radio" name="mode" value="record" defaultChecked /><span><b>Record payment</b><em>Received via check, cash, other</em></span></label>
        <label className="qbf-rcard"><input type="radio" name="mode" value="charge" /><span><b>Charge new payment <span className="qbf-q" title="Standard payouts typically process in 1-5 business days and post to your books automatically">{ic('help')}</span></b><em>Process a card or ACH bank transfer</em>{payLogos(true)}</span></label></div>
        <div className="qbf-note qbf-charge-note" hidden={!ui.charge}>{ic('info')}<span>Standard payouts typically process in 1-5 business days and post to your books automatically. Card and bank transfer payments are turned off in this practice company, so record the payment instead.</span></div>
        <div className="qbf-grid4">{fld('Payment date', UI.dateInput('date', t0 ? t0.date : U.today()))}
          {fld('Payment method', UI.select('method', [['', 'Choose payment method']].concat(U.METHODS), t0 ? t0.method : ''))}
          {fld('Reference no.', inp('ref', t0 ? t0.no : ''))}
          {fld('Deposit to', UI.select('account', acctList, acct0))}</div></section>
        <section className="qbf-card qbf-card-amt"><h3>Amount</h3>{fld('Amount received', inp('amount', amount0, 'qbf-money', { inputMode: 'decimal' }))}</section></div>
    ) : (
      <div className="qbf-grid4">{fld('Payment date', UI.dateInput('date', t0 ? t0.date : U.today()))}
        {fld('Ref no.', <span className="qbf-inline">{inp('ref', t0 ? (t0.printLater ? 'To print' : t0.no) : nextCheck, '', { readOnly: ui.refRO ? true : undefined })}<span className="qbf-pl" hidden={ui.pl}>{check('printlater', t0 && t0.printLater, 'Print later')}</span></span>)}
        {fld('Amount', inp('amount', amount0, 'qbf-money', { inputMode: 'decimal' }))}</div>
    );
    return (
      <div className="qbf-applyform"><div className="qb-paper qbf-pad">{top}{details}
        <div className="qbf-apply-host"><Fragment key={ui.otVer}>{ui.ot ? ui.ot() : null}</Fragment></div>
        <div className="qbf-apply"><div><span>Amount to Apply</span><b data-o="apply">{ctx.O('apply', '$0.00')}</b></div><div><span>Amount to Credit</span><b data-o="credit">{ctx.O('credit', '$0.00')}</b></div></div>
        <div className="qbf-bottom2">{fld('Memo', area('memo', t0 ? t0.memo : '', 3, ar ? 'Note' : ''))}{attachBlock()}</div>{privacyLink()}</div></div>
    );
  }
  var footer = {
    left: function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{t0 ? moreBtn() : null}</>; },
    center: function () { return <button type="button" className="qb-link" data-q="print">Print</button>; },
    right: function () {
      return ar ? <>{UI.btn('Record', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Record and close', [['Record and new', 'qbf:savenew']], { kind: 'primary', act: 'qbf:saveclose' })}</>
        : <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and close', [['Save and new', 'qbf:savenew']], { kind: 'primary', act: 'qbf:saveclose' })}</>;
    }
  };
  frame({ bind: function (c) { ctx = c; }, title: title, body: body, footer: footer, right: headRight(), cls: 'qbf-' + kind, hist: ar ? ['Payment'] : ['Bill Payment', 'Bill Payment (Credit Card)'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var partyC = combo(ctx.el('party'), ar ? QB.lists.customers : QB.lists.vendors, { value: party0, minWidth: 320, onNew: ar ? newCustomer : newVendor, onPick: function (v) { load(v, false); } });
  var host = ctx.$('.qbf-apply-host');

  function sumPays() { return r2(st.rows.reduce(function (s, r) { return s + (r.pay || 0); }, 0)); }
  function sumCredits() { return r2(st.credits.reduce(function (s, r) { return s + (r.pay || 0); }, 0)); }
  function load(party, initial) {
    st.party = party || '';
    st.rows = []; st.credits = [];
    if (!ar && !initial) ctx.set('mail', payeeAddress(party));
    if (st.party) {
      var ids = ar ? custIds(st.party) : [st.party], key = ar ? 'cust' : 'payee';
      S.txns.forEach(function (t) {
        if (t.hidden || ids.indexOf(t[key]) < 0) return;
        var mine = t0 ? sumApplied(t0, t.id) : 0;
        if (t.type === docType) { var open = r2(L.openBalance(t) + mine); if (open > 0.004) st.rows.push({ t: t, open: open, pay: mine }); }
        else if (t.type === crType) { var o2 = r2(-L.openBalance(t) + mine); if (o2 > 0.004) st.credits.push({ t: t, open: o2, pay: mine }); }
      });
      var by = function (a, b) { var x = a.t.due || a.t.date, y = b.t.due || b.t.date; return x < y ? -1 : x > y ? 1 : 0; };
      st.rows.sort(by); st.credits.sort(by);
    }
    if (!t0) {
      var hit = pre && st.rows.filter(function (r) { return r.t.id === pre; })[0];
      if (initial && hit) {
        if (opts.amount) { st.amount = opts.amount; autoApply(true); }
        else { hit.pay = hit.open; st.amount = hit.open; ctx.set('amount', U.num(st.amount)); }
      } else if (st.amount > 0) autoApply(true);
    }
    render(); totals();
  }
  function rowView(r, i, cr) {
    var desc = typeName(r.t.type) + ' # ' + (r.t.no || '') + ' (' + U.fmtDate(r.t.date) + ')';
    if (!r.t.no) desc = typeName(r.t.type) + ' (' + U.fmtDate(r.t.date) + ')';
    var sub = ar && r.t.cust !== st.party ? <>{' '}<span className="qbf-muted">{S.custName(r.t.cust)}</span></> : null;
    var p = cr ? 'c' : 'r', chk = {}, pay = {};
    chk['data-' + p + 'c'] = i; pay['data-' + p + 'p'] = i;
    return (
      <tr key={i} hidden={!cr && ui.hide[i] ? true : undefined}><td className="qb-col-chk"><input type="checkbox" {...chk} defaultChecked={r.pay > 0} aria-label="Select" /></td><td>{desc}{sub}</td>
        {cr ? null : <td>{U.fmtDate(r.t.due)}</td>}<td className="ta-r">{U.num(r.t.total)}</td><td className="ta-r">{U.num(r.open)}</td>
        <td className="ta-r qbf-paycell"><input className="qb-input qbf-money" {...pay} defaultValue={r.pay ? U.num(r.pay) : ''} inputMode="decimal" aria-label="Payment" /></td></tr>
    );
  }
  function render() {
    ui.otVer++; ui.hide = {};
    if (!st.party) { ui.ot = null; ctx.redraw(); return; }
    var rows = st.rows.slice(), credits = st.credits.slice();
    var allOn = rows.length && rows.every(function (r) { return r.pay > 0; });
    var openSum = U.num(rows.reduce(function (s, r) { return s + r.open; }, 0)), pays = U.num(sumPays()), crs = U.num(sumCredits());
    var snap = rows.map(function (r) { return { t: r.t, open: r.open, pay: r.pay }; }), csnap = credits.map(function (r) { return { t: r.t, open: r.open, pay: r.pay }; });
    ui.ot = function () {
      return (
        <><section className="qbf-ot"><div className="qbf-ot-head"><h3>Outstanding Transactions</h3><span className="qb-grow"></span>
          {snap.length > 4 ? inp('otfind', '', 'qbf-ot-filter', { placeholder: 'Find ' + (ar ? 'invoice' : 'bill') + ' no.', 'aria-label': 'Filter' }) : null}</div>
          <table className="qb-table is-case qbf-ot-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-all="r" aria-label="Select all" defaultChecked={!!allOn} /></th><th>Description</th><th>Due Date</th><th className="ta-r">Original Amount</th><th className="ta-r">Open Balance</th><th className="ta-r">Payment</th></tr></thead><tbody>
            {snap.length ? snap.map(function (r, i) { return rowView(r, i, false); }) : <tr className="qb-empty-row"><td colSpan="6">There are no outstanding transactions.</td></tr>}
          </tbody><tfoot><tr><td></td><td colSpan="3"></td><td className="ta-r">{openSum}</td><td className="ta-r" data-o="sumpay">{ctx.O('sumpay', pays)}</td></tr></tfoot></table></section>
          {csnap.length ? <section className="qbf-ot"><div className="qbf-ot-head"><h3>Credits</h3></div><table className="qb-table is-case qbf-ot-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-all="c" aria-label="Select all credits" /></th><th>Description</th><th className="ta-r">Original Amount</th><th className="ta-r">Open Balance</th><th className="ta-r">Payment</th></tr></thead><tbody>
            {csnap.map(function (r, i) { return rowView(r, i, true); })}</tbody><tfoot><tr><td></td><td colSpan="2"></td><td></td><td className="ta-r" data-o="sumcr">{ctx.O('sumcr', crs)}</td></tr></tfoot></table></section> : null}</>
      );
    };
    /* the new table shows the sums it was drawn with */
    delete ctx.o.sumpay; delete ctx.o.sumcr;
    ctx.redraw();
    var ff = ctx.el('otfind');
    if (ff) ff.addEventListener('input', function () {
      var q = ff.value.trim().toLowerCase();
      ui.hide = {};
      st.rows.forEach(function (r, i) { if (q && String(r.t.no || '').toLowerCase().indexOf(q) < 0) ui.hide[i] = true; });
      ctx.redraw();
    });
  }
  function syncInputs() {
    st.rows.forEach(function (r, i) {
      var e = host.querySelector('[data-rp="' + i + '"]'), c = host.querySelector('[data-rc="' + i + '"]');
      if (e && e !== document.activeElement) e.value = r.pay ? U.num(r.pay) : '';
      if (c) c.checked = r.pay > 0;
    });
    st.credits.forEach(function (r, i) {
      var e = host.querySelector('[data-cp="' + i + '"]'), c = host.querySelector('[data-cc="' + i + '"]');
      if (e && e !== document.activeElement) e.value = r.pay ? U.num(r.pay) : '';
      if (c) c.checked = r.pay > 0;
    });
    var a = ctx.el('amount'); if (a && a !== document.activeElement) a.value = st.amount ? U.num(st.amount) : '';
  }
  function autoApply(noSync) {
    var rem = r2(st.amount + sumCredits());
    st.rows.forEach(function (r) { var x = r2(Math.max(0, Math.min(r.open, rem))); r.pay = x; rem = r2(rem - x); });
    if (!noSync) { syncInputs(); totals(); }
  }
  function fromRows() { st.amount = r2(Math.max(0, sumPays() - sumCredits())); syncInputs(); totals(); }
  function totals() {
    var pays = sumPays(), crs = sumCredits();
    ctx.put('big', money(st.amount));
    ctx.put('apply', money(pays));
    ctx.put('credit', money(Math.max(0, r2(st.amount - (pays - crs)))));
    ctx.put('sumpay', U.num(pays)); ctx.put('sumcr', U.num(crs));
    ctx.put('pbal', money(st.party ? (ar ? L.custBalance(st.party) : L.vendBalance(st.party)) : 0));
    if (!ar) ctx.put('acctbal', balText(ctx.v('account')));
    ctx.redraw();
  }
  host.addEventListener('change', function (e) {
    var t = e.target, k;
    if ((k = t.getAttribute('data-rc')) != null) { var r = st.rows[+k]; r.pay = t.checked ? r2(r.open) : 0; fromRows(); }
    else if ((k = t.getAttribute('data-cc')) != null) { var c = st.credits[+k]; c.pay = t.checked ? r2(c.open) : 0; fromRows(); }
    else if ((k = t.getAttribute('data-all')) != null) {
      (k === 'r' ? st.rows : st.credits).forEach(function (x) { x.pay = t.checked ? r2(x.open) : 0; });
      fromRows();
    }
  });
  host.addEventListener('input', function (e) {
    var t = e.target, k;
    if ((k = t.getAttribute('data-rp')) != null) { st.rows[+k].pay = r2(num(t.value)); fromRows(); }
    else if ((k = t.getAttribute('data-cp')) != null) { st.credits[+k].pay = r2(num(t.value)); fromRows(); }
  });
  ctx.el('amount').addEventListener('input', function () { st.amount = r2(num(ctx.v('amount'))); autoApply(); });
  ctx.el('account').addEventListener('change', totals);
  if (ar) {
    U.$$('[name=mode]', ctx.f).forEach(function (r) { r.addEventListener('change', function () { ui.charge = ctx.$('[name=mode]:checked').value === 'charge'; ctx.redraw(); }); });
    ctx.on('find', function () { ui.find = !ui.find; ctx.redraw(); if (ui.find) ctx.el('findno').focus(); });
    ctx.el('findno').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ctx.fire('dofind'); } });
    ctx.on('dofind', function () {
      var no = String(ctx.v('findno')).trim(), el = ctx.el('findno');
      var inv = S.txns.filter(function (t) { return t.type === 'Invoice' && !t.hidden && t.no === no; })[0];
      if (!inv) { showErrors(ctx, [{ el: el, msg: no ? 'We couldn\'t find invoice no. ' + no : 'Enter an invoice no.' }]); return; }
      clearErrors(ctx);
      partyC.set(inv.cust, true); pre = inv.id; st.amount = 0; ctx.set('amount', '');
      load(inv.cust, true);
      ui.find = false; ctx.redraw();
    });
  } else {
    var pl = ctx.el('printlater');
    pl.addEventListener('change', function () { var r = ctx.el('ref'); if (pl.checked) { r.value = 'To print'; ui.refRO = true; ctx.redraw(); } else { ui.refRO = false; ctx.redraw(); r.value = t0 && t0.no ? t0.no : nextCheck; } });
    ctx.el('account').addEventListener('change', function () { var cc = isCC(ctx.v('account')); ui.pl = cc; ctx.redraw(); if (cc && pl.checked) { pl.checked = false; pl.dispatchEvent(new Event('change')); } });
  }
  function collect() {
    var t = {
      no: ar ? String(ctx.v('ref')).trim() : (ctx.v('printlater') ? '' : String(ctx.v('ref')).trim()), date: ctx.date('date'), account: ctx.v('account'), memo: ctx.v('memo'),
      total: r2(st.amount), lines: [], attachments: st.attachments.slice(),
      applied: st.rows.filter(function (r) { return r.pay > 0; }).map(function (r) { return { id: r.t.id, amount: r2(r.pay) }; })
        .concat(st.credits.filter(function (r) { return r.pay > 0; }).map(function (r) { return { id: r.t.id, amount: r2(r.pay), credit: true }; }))
    };
    if (ar) { t.type = 'Payment'; t.cust = st.party; t.method = ctx.v('method'); }
    else { t.type = isCC(t.account) ? 'Bill Payment (Credit Card)' : (t0 && t0.type === 'Bill Payment (Check)' ? t0.type : 'Bill Payment'); t.payee = st.party; t.printLater = !isCC(t.account) && !!ctx.v('printlater'); t.mailTo = ctx.v('mail'); t.method = isCC(t.account) ? 'Credit Card' : 'Check'; }
    return t;
  }
  function validate(t) {
    var errs = [], pays = sumPays(), crs = sumCredits();
    if (!st.party) errs.push({ el: ctx.el('party'), msg: ar ? 'Select a customer' : 'Select a payee' });
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid payment date (mm/dd/yyyy)' });
    if (!t.account) errs.push({ el: ctx.el('account'), msg: ar ? 'Select an account to deposit to' : 'Select a payment account' });
    if (ar && ctx.$('[name=mode]:checked').value === 'charge') errs.push({ el: null, msg: 'Card and bank transfer payments are turned off in this practice company. Choose Record payment.' });
    if (t.total <= 0 && pays <= 0) errs.push({ el: ctx.el('amount'), msg: ar ? 'Enter the amount received or select at least one invoice' : 'Enter an amount or select at least one bill' });
    if (r2(pays - crs) > t.total + 0.004) errs.push({ el: ctx.el('amount'), msg: 'The amount to apply is more than the amount ' + (ar ? 'received' : 'paid') + '. Increase the amount or reduce the payments.' });
    if (crs > pays + 0.004) errs.push({ el: null, msg: 'The credits you selected are more than the payments you applied' });
    st.rows.concat(st.credits).forEach(function (r) { if (r.pay > r.open + 0.004) errs.push({ el: null, msg: 'The payment for ' + typeName(r.t.type).toLowerCase() + ' ' + (r.t.no || U.fmtDate(r.t.date)) + ' can\'t be more than its open balance of ' + money(r.open) }); });
    if (!ar && !isCC(t.account) && !t.printLater && t.no && !/^[\w-]+$/.test(t.no)) errs.push({ el: ctx.el('ref'), msg: 'Use letters and numbers only for the ref no.' });
    return !showErrors(ctx, errs);
  }
  function save() {
    var t = collect(); if (!validate(t)) return null;
    var target;
    if (t0) { if (t0.account !== t.account) t0.deposited = false; target = assign(t0, t); S.update(t0); }
    else { target = S.add(t); }
    UI.toast((ar ? 'Payment' : 'Bill payment') + (target.no && /^[\w-]+$/.test(target.no) ? ' ' + target.no : '') + ' saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm(ar ? 'Receive Payment' : 'Bill Payment', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm(ar ? 'Receive Payment' : 'Pay Bills', {}); } });
  ctx.on('print', function () {
    var t = collect();
    if (!ar && !isCC(t.account)) return printPreview('Print check', checkView({ no: t.no || 'To print', date: t.date, payee: nameOf(st.party), amount: t.total, memo: t.memo, address: t.mailTo, account: t.account }));
    printPreview('Print preview', receiptView(t, ar));
  });
  if (t0) {
    bindMore(ctx, moreItems({ 'void': true }));
    stdMore(ctx, t0, { onDelete: function () {} });
  }
  bindAttach(ctx, st.attachments);
  load(party0, true);
  totals();
  return ctx;
}
function receiptView(t, ar) {
  var co = S.company, rows = (t.applied || []).map(function (a, i) {
    var d = S.txn[a.id]; if (!d) return null;
    return <tr key={i}><td>{label(d)}</td><td>{U.fmtDate(d.date)}</td><td className="ta-r">{U.num(d.total)}</td><td className="ta-r">{(a.credit ? '-' : '') + U.num(a.amount)}</td></tr>;
  }).filter(Boolean);
  return (
    <div className="qbf-doc"><div className="qbf-doc-top"><div><div className="qbf-doc-co">{co.name}</div><div className="qbf-doc-addr">{co.street}<br />{co.city + ', ' + co.state + ' ' + co.zip}</div></div></div>
      <div className="qbf-doc-title">{ar ? 'PAYMENT' : 'BILL PAYMENT'}</div><div className="qbf-doc-meta"><div><div className="qbf-doc-lbl">{ar ? 'RECEIVED FROM' : 'PAID TO'}</div>{ar ? S.custName(t.cust) : nameOf(t.payee)}</div>
        <div className="qbf-doc-kv"><div><span>DATE</span><b>{U.fmtDate(t.date)}</b></div><div><span>REF NO.</span><b>{t.no || ''}</b></div><div><span>METHOD</span><b>{t.method || ''}</b></div></div></div>
      <table className="qbf-doc-lines"><thead><tr><th>APPLIED TO</th><th>DATE</th><th className="ta-r">ORIGINAL AMOUNT</th><th className="ta-r">PAYMENT</th></tr></thead><tbody>{rows.length ? rows : <tr><td colSpan="4" className="qbf-muted">Not applied</td></tr>}</tbody></table>
      <div className="qbf-doc-foot"><div className="qbf-doc-note">{t.memo || ''}</div><div className="qbf-doc-tot"><div className="qbf-doc-bigrow"><span>TOTAL</span><b>{money(t.total)}</b></div></div></div></div>
  );
}
reg('Receive Payment', function (opts) { return applyForm('ar', opts); });
reg('Payment', function (opts) { return applyForm('ar', opts); });
reg('Bill Payment', function (opts) { return applyForm('ap', opts); });

/* ───────── checks ───────── */
var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
function words3(n) {
  var s = '';
  if (n >= 100) { s += ONES[Math.floor(n / 100)] + ' Hundred'; n %= 100; if (n) s += ' '; }
  if (n >= 20) { s += TENS[Math.floor(n / 10)]; if (n % 10) s += '-' + ONES[n % 10]; }
  else if (n) s += ONES[n];
  return s;
}
function amountWords(a) {
  a = Math.abs(r2(a));
  var d = Math.floor(a), c = Math.round((a - d) * 100), parts = [], units = ['', ' Thousand', ' Million', ' Billion'], i = 0;
  if (!d) parts.push('Zero');
  while (d > 0) { var ch = d % 1000; if (ch) parts.unshift(words3(ch) + units[i]); d = Math.floor(d / 1000); i++; }
  return parts.join(' ') + ' and ' + (c < 10 ? '0' : '') + c + '/100';
}
export function checkView(o, k) {
  var co = S.company;
  return (
    <div key={k} className="qbf-checkdoc"><div className="qbf-chk-top"><div><b>{co.name}</b><br />{co.street}<br />{co.city + ', ' + co.state + ' ' + co.zip}</div><div className="qbf-chk-no">{o.no || ''}</div></div>
      <div className="qbf-chk-date"><span>DATE</span><b>{U.fmtDate(o.date || U.today())}</b></div>
      <div className="qbf-chk-pay"><span>PAY TO THE<br />ORDER OF</span><b>{o.payee || ''}</b><em>{'$**' + U.num(o.amount || 0)}</em></div>
      <div className="qbf-chk-words">{amountWords(o.amount || 0)}<i></i>DOLLARS</div>
      <div className="qbf-chk-addr">{br(o.address || '')}</div>
      <div className="qbf-chk-bottom"><div className="qbf-chk-memo"><span>MEMO</span>{o.memo || ''}</div><div className="qbf-chk-sig">AUTHORIZED SIGNATURE</div></div>
      <div className="qbf-chk-micr">{'C' + (String(o.no || '').replace(/\D/g, '') || '0000') + 'C  A000000000A  0000000000C'}</div></div>
  );
}

/* ───────── expenses, checks, bills, vendor credits, CC credits, POs ───────── */
var PURCH = {
  'Expense': { type: 'Expense', payees: 'payees', payeeLbl: 'Payee', payeePh: 'Who did you pay?', acctLbl: 'Payment account', acctTypes: ['Bank', 'Credit Card'], acct0: 'a_chk', dateLbl: 'Payment date', method: 1, refLbl: 'Ref no.', bigLbl: 'AMOUNT', autofill: 'expense', billable: 1 },
  'Check': { type: 'Check', payees: 'payees', payeeLbl: 'Payee', payeePh: 'Choose a payee', acctLbl: 'Bank account', acctTypes: ['Bank'], acct0: 'a_chk', dateLbl: 'Payment date', mail: 1, checkNo: 1, bigLbl: 'AMOUNT', billable: 1 },
  'Credit Card Credit': { type: 'Credit Card Credit', payees: 'payees', payeeLbl: 'Payee', payeePh: 'Choose a payee', acctLbl: 'Bank/Credit account', acctTypes: ['Credit Card'], acct0: 'a_mc', dateLbl: 'Payment date', refLbl: 'Ref no.', bigLbl: 'AMOUNT' },
  'Bill': { type: 'Bill', payees: 'vendors', payeeLbl: 'Vendor', payeePh: 'Choose a vendor', mail: 1, terms: 1, dateLbl: 'Bill date', due: 1, refLbl: 'Bill no.', bigLbl: 'BALANCE DUE', autofill: 'bill', billable: 1, needPayee: 1 },
  'Vendor Credit': { type: 'Vendor Credit', payees: 'vendors', payeeLbl: 'Vendor', payeePh: 'Choose a vendor', mail: 1, dateLbl: 'Payment date', refLbl: 'Ref no.', bigLbl: 'CREDIT AMOUNT', needPayee: 1 },
  'Purchase Order': { type: 'Purchase Order', payees: 'vendors', payeeLbl: 'Vendor', payeePh: 'Choose a vendor', email: 1, mail: 1, shipTo: 1, dateLbl: 'Purchase order date', refLbl: 'P.O. no.', bigLbl: 'AMOUNT', po: 1, needPayee: 1, custCol: 1 }
};
function catBlank() { return { acct: '', desc: '', amount: '', billable: false, taxable: false, cust: '' }; }
function itemBlank() { return { item: '', desc: '', qty: '', rate: '', amount: '', billable: false, taxable: false, cust: '' }; }
/* Billable lines create unbilled "Billable Expense Charge" records for the customer. */
function syncBillables(t) {
  var done = {};
  S.txns.filter(function (x) { return x.type === 'Billable Expense Charge' && x.srcId === t.id; }).forEach(function (x) {
    if (x.status === 'Open') S.remove(x.id); else done[x.srcLine] = 1;
  });
  if (['Expense', 'Check', 'Bill', 'Cash Expense', 'Credit Card Expense'].indexOf(t.type) < 0 || t.voided) return;
  t.lines.forEach(function (l, i) {
    if (!l.billable || !l.cust || !l.amount || done[i]) return;
    var what = l.desc || (l.item && S.item[l.item] ? S.item[l.item].name : S.fullName(l.acct));
    var ch = { type: 'Billable Expense Charge', no: '', date: t.date, cust: l.cust, status: 'Open', memo: what, srcId: t.id, srcLine: i, taxRate: 0,
      lines: [{ item: '', acct: 'a_bexp', desc: what, qty: 1, rate: l.amount, amount: l.amount, taxable: false }] };
    L.totals(ch);
    S.add(ch, true);
  });
}
function lastCategory(payee) {
  var t = S.txns.filter(function (x) { return x.payee === payee && !x.hidden && ['Expense', 'Check', 'Bill', 'Credit Card Expense', 'Cash Expense'].indexOf(x.type) >= 0 && x.lines.length; })
    .sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
  return t && t.lines[0] && t.lines[0].acct && !t.lines[0].item ? t.lines[0].acct : '';
}
var AF_ART = '<rect x="18" y="10" width="62" height="74" rx="4" fill="#fff" stroke="#c9ced4" stroke-width="2" transform="rotate(-6 49 47)"/><rect x="62" y="8" width="62" height="74" rx="4" fill="#fff" stroke="#c9ced4" stroke-width="2"/><rect x="72" y="18" width="26" height="8" rx="2" fill="#2ca01c"/><path d="M72 36h42M72 46h42M72 56h30" stroke="#dfe2e6" stroke-width="4" stroke-linecap="round"/><circle cx="128" cy="66" r="14" fill="#e7f1fb"/><path d="M128 58v4M128 70v4M120 66h4M132 66h4" stroke="#3a7bd5" stroke-width="2.4" stroke-linecap="round"/>';
function autofillView(kind, over) {
  return (
    <><aside className="qbf-af"><div className="qbf-af-head">{ic('sparkle')}<b>{'Autofill this ' + kind}</b><button type="button" className="qb-x" data-q="afclose" aria-label="Collapse panel">{ic('caretLeft')}</button></div>
      <div className={'qbf-af-drop' + (over ? ' is-over' : '')}><p>Drag and drop documents anywhere in the dotted lines, or select one of the options to autofill from file</p><p className="qbf-muted">Supported formats: PDF, PNG, JPEG, HEIC.</p>
        <div className="qbf-af-tiles"><label className="qbf-af-tile"><input type="file" hidden multiple accept=".pdf,.png,.jpg,.jpeg,.heic,application/pdf,image/*" data-af="" />{ic('upload')}<span>Select files</span></label>
          <label className="qbf-af-tile"><input type="file" hidden accept="image/*" capture="environment" data-af="" />{ic('camera')}<span>Snap photos</span></label></div></div>
      <div className="qbf-af-try"><b>Try with bills or invoices</b><svg viewBox="0 0 160 90" aria-hidden="true" dangerouslySetInnerHTML={{ __html: AF_ART }} /><p>Review before you save.</p></div></aside>
      <button type="button" className="qbf-af-tab" data-q="afopen">{ic('sparkle')}<span>Autofill</span></button></>
  );
}

function purchaseForm(key, opts) {
  var cfg = PURCH[key], t0 = opts.txn || null, from = opts.from || null;
  var src = t0 || opts.copy || from || null;
  var type = t0 ? t0.type : cfg.type, set = S.settings;
  var payee0 = src ? (src.payee || '') : (opts.payee || opts.vendor || '');
  var st = { cat: [], items: [], attachments: t0 && t0.attachments ? clone(t0.attachments) : [], oldLines: t0 ? clone(t0.lines) : [] };
  if (src) src.lines.forEach(function (l) {
    if (l.item) st.items.push({ item: l.item, desc: l.desc || '', qty: l.qty != null ? l.qty : '', rate: l.rate != null ? l.rate : '', amount: l.amount, billable: !!l.billable, taxable: !!l.taxable, cust: l.cust || '' });
    else st.cat.push({ acct: l.acct || '', desc: l.desc || '', amount: l.amount, billable: !!l.billable, taxable: !!l.taxable, cust: l.cust || '' });
  });
  if (!src && opts.amount) st.cat.push({ acct: payee0 ? lastCategory(payee0) : '', desc: opts.memo || '', amount: r2(opts.amount), billable: false, taxable: false, cust: '' });
  while (st.cat.length < 2) st.cat.push(catBlank());
  while (st.items.length < 2) st.items.push(itemBlank());
  var hasItems = st.items.some(function (l) { return l.item; });
  var v0 = S.vend[payee0];
  var acct0 = t0 ? t0.account : (src && src.account) || cfg.acct0;
  var date0 = t0 ? t0.date : U.today();
  var terms0 = t0 && t0.terms ? t0.terms : (v0 && v0.terms) || 'Net 30';
  var nextCheck = String(Math.max(+S.nextNo('Check'), +S.nextNo('Bill Payment')));
  var no0 = t0 ? (t0.no || '') : cfg.checkNo ? nextCheck : cfg.po ? S.nextNo('Purchase Order') : '';
  var billable = cfg.billable && set.billable !== false, custCol = billable || cfg.custCol;
  var listFn = cfg.payees === 'vendors' ? QB.lists.vendors : QB.lists.payees;
  var hasAf = cfg.autofill && !t0, itemsOn = set.itemsOnExpense !== false;
  var shipAddr0 = t0 ? t0.shipAddr : vendAddress({ name: S.company.name, street: S.company.street, city: S.company.city, state: S.company.state, zip: S.company.zip });
  var memo0 = t0 ? t0.memo : (opts.memo && !src ? opts.memo : '');
  var bill0 = t0 && type === 'Bill' ? <div className="qbf-strip">{UI.statusHtml(L.status(t0))}</div> : null;
  var ui = { afClosed: false, afOver: false, cc: false, noRO: !!(t0 && t0.printLater), open: { cat: true, item: hasItems } };
  var ctx;
  function body() {
    var sec = function (k, title, hostCls, addLbl) {
      return (
        <section className={'qbf-sec qbf-coll' + (ui.open[k] ? ' is-open' : '')} data-sec={k}><button type="button" className="qbf-coll-h" data-q={'sec:' + k}>{ic('caretDown', 'qbf-coll-caret')}<h3>{title}</h3></button>
          <div className="qbf-coll-b"><div className={hostCls}>{ctx.G(k)}</div><div className="qb-lines-acts"><button type="button" className="qb-btn" data-q={'add:' + k}>{addLbl}</button><button type="button" className="qb-btn" data-q={'clear:' + k}>Clear all lines</button></div></div></section>
      );
    };
    var topL = (
      <><div className="qbf-grid-top">{fld(cfg.payeeLbl, UI.comboHtml('payee', '', cfg.payeePh), 'qbf-w300')}
        {cfg.acctTypes ? fld(cfg.acctLbl, <>{UI.comboHtml('acct', '', 'Choose an account')}<span className="qbf-bal" data-o="acctbal">{ctx.O('acctbal', '')}</span></>, 'qbf-w300') : null}
        {cfg.email ? <div className="qbf-emailrow">{fld('Email', inp('email', t0 ? t0.email : (v0 && v0.email) || '', '', { type: 'email' }))}<button type="button" className="qb-link qbf-ccbcc" data-q="ccbcc">Cc/Bcc</button></div> : null}
        {cfg.po ? fld('Purchase Order status', UI.select('status', ['Open', 'Closed'], t0 ? t0.status || 'Open' : 'Open')) : null}</div>
        {cfg.email ? <div className="qbf-ccrow" hidden={!ui.cc}>{fld('Cc', inp('cc', t0 ? t0.cc : ''))}{fld('Bcc', inp('bcc', t0 ? t0.bcc : ''))}</div> : null}</>
    );
    var mid = (
      <>{cfg.mail ? fld('Mailing address', area('mail', t0 && t0.mailTo != null ? t0.mailTo : payeeAddress(payee0), 4)) : null}
        {cfg.shipTo ? <>{fld('Ship to', UI.comboHtml('shipto', '', 'Select customer for address'))}{fld('Shipping address', area('shipaddr', shipAddr0, 4))}</> : null}
        {cfg.terms ? fld('Terms', UI.select('terms', U.TERMS, terms0)) : null}
        {fld(cfg.dateLbl, UI.dateInput('date', date0))}
        {cfg.due ? fld('Due date', UI.dateInput('due', t0 && t0.due ? t0.due : U.addDays(date0, U.termsDays(terms0)))) : null}
        {cfg.po ? fld('Ship via', inp('shipvia', t0 ? t0.shipVia : '')) : null}
        {cfg.method ? fld('Payment method', UI.select('method', [['', 'Choose payment method']].concat(U.METHODS), t0 ? t0.method : '')) : null}
        {cfg.checkNo ? fld('Check no.', <span className="qbf-inline">{inp('no', t0 && t0.printLater ? 'To print' : no0, '', { readOnly: ui.noRO ? true : undefined })}{check('printlater', t0 && t0.printLater, 'Print later')}</span>) : fld(cfg.refLbl, inp('no', no0))}
        {cfg.terms ? fld('Permit no.', inp('permit', t0 ? t0.permit : '')) : null}</>
    );
    return (
      <div className={'qbf-pur' + (hasAf ? ' has-af' : '') + (ui.afClosed ? ' af-closed' : '')}>{hasAf ? autofillView(cfg.autofill, ui.afOver) : null}
        <div className="qbf-pur-main">{t0 && t0.voided ? <div className="qbf-strip"><span className="qbf-void">VOIDED</span></div> : null}{bill0}
          <div className="qb-paper qbf-pad"><div className="qbf-toprow"><div className="qbf-toprow-l">{topL}</div>{bigAmount(cfg.bigLbl, 'big')}</div>
            <div className="qbf-grid-mid">{mid}</div>
            {sec('cat', 'Category details', 'qbf-cat-host', 'Add lines')}
            {itemsOn ? sec('item', 'Item details', 'qbf-item-host', 'Add lines') : null}
            <div className="qbf-pur-total"><span>Total</span><b data-o="total">{ctx.O('total', '$0.00')}</b></div>
            <div className="qbf-bottom2">{fld(cfg.po ? 'Your message to vendor' : 'Memo', area('memo', memo0, 3))}{attachBlock()}</div>{privacyLink()}</div></div></div>
    );
  }
  var payOk = !!(t0 && type === 'Bill' && L.openBalance(t0) > 0.004), toBill = !!(t0 && cfg.po && t0.status !== 'Closed');
  var footer = {
    left: function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{t0 ? moreBtn() : null}</>; },
    center: function () { return <><button type="button" className="qb-link" data-q="recurring">Make recurring</button>{cfg.checkNo ? <><button type="button" className="qb-link" data-q="printcheck">Print check</button><button type="button" className="qb-link" data-q="orderchecks">Order checks</button></> : null}{cfg.po ? <button type="button" className="qb-link" data-q="printpo">Print</button> : null}</>; },
    right: function () {
      return (
        <>{payOk ? UI.btn('Make payment', { kind: 'tertiary', attrs: { 'data-q': 'paybill' } }) : null}
          {toBill ? UI.btn('Copy to bill', { kind: 'tertiary', attrs: { 'data-q': 'tobill' } }) : null}
          {UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and close', [['Save and new', 'qbf:savenew']].concat(cfg.po ? [['Save and send', 'qbf:send']] : []), { kind: 'primary', act: 'qbf:saveclose' })}</>
      );
    }
  };
  var title = t0 && type !== cfg.type ? typeName(type) : key;
  frame({ bind: function (c) { ctx = c; }, title: title, body: body, footer: footer, right: headRight(<button type="button" className="qb-form-ic" data-q="settings" aria-label="Settings">{ic('gear')}</button>), cls: 'qbf-purchase qbf-' + slug(key), hist: [type] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });

  var payeeC = combo(ctx.el('payee'), listFn, { value: payee0, minWidth: 320, onNew: cfg.payees === 'vendors' ? newVendor : newPayee, onPick: onPayee });
  var acctC = cfg.acctTypes ? combo(ctx.el('acct'), function () { return QB.lists.accounts(cfg.acctTypes); }, { value: acct0, onNew: newAccount, onPick: function () { refresh(); } }) : null;
  var shipC = cfg.shipTo ? combo(ctx.el('shipto'), QB.lists.customers, { value: t0 ? t0.shipTo : '', onNew: newCustomer, onPick: function (v) { if (S.cust[v]) ctx.set('shipaddr', custAddress(S.cust[v])); } }) : null;
  function onPayee(v) {
    if (cfg.mail) ctx.set('mail', payeeAddress(v));
    var vd = S.vend[v];
    if (cfg.terms && vd) { ctx.set('terms', vd.terms || 'Net 30'); recalcDue(); }
    if (cfg.email && vd) ctx.set('email', vd.email || '');
    if (v && set.prefill !== false && !t0) {
      var a = lastCategory(v), l = st.cat[0];
      if (a && l && !l.acct && !num(l.amount)) { l.acct = a; catG.syncAll(); }
    }
  }
  function recalcDue() { if (!cfg.due) return; var d = ctx.date('date'); if (d) ctx.set('due', U.fmtDate(U.addDays(d, U.termsDays(ctx.v('terms'))))); }
  if (cfg.terms) ctx.el('terms').addEventListener('change', recalcDue);
  ctx.el('date').addEventListener('change', recalcDue);
  ctx.on('ccbcc', function () { if (cfg.email) { ui.cc = !ui.cc; ctx.redraw(); } });
  if (cfg.checkNo) {
    var pl = ctx.el('printlater');
    pl.addEventListener('change', function () { var n = ctx.el('no'); if (pl.checked) { n.value = 'To print'; ui.noRO = true; ctx.redraw(); } else { ui.noRO = false; ctx.redraw(); n.value = t0 && t0.no ? t0.no : nextCheck; } });
  }
  ctx.on('sec', function (k) { ui.open[k] = !ui.open[k]; ctx.redraw(); });

  var custColDef = { key: 'cust', label: 'Customer', kind: 'combo', list: QB.lists.customers, onNew: newCustomer, width: '18%',
    pick: function (l, v) { if (billable) l.billable = !!v; } };
  var tailCols = (billable ? [{ key: 'billable', label: 'Billable', kind: 'check', width: '64px' }] : []).concat(cfg.po ? [] : [{ key: 'taxable', label: 'Tax', kind: 'check', width: '48px' }]).concat(custCol ? [custColDef] : []);
  var catG = grid(ctx, 'cat', {
    lines: st.cat, blank: catBlank, min: 2, copy: true,
    onChange: function () { ctx.f.dirty = true; refresh(); },
    cols: [
      { key: 'acct', label: 'Category', kind: 'combo', list: QB.lists.categories, onNew: newAccount, width: '26%', minWidth: 340 },
      { key: 'desc', label: 'Description', kind: 'text' },
      { key: 'amount', label: 'Amount', kind: 'money', width: '130px' }
    ].concat(tailCols)
  });
  var itemG = itemsOn ? grid(ctx, 'item', {
    lines: st.items, blank: itemBlank, min: 2, copy: true,
    onChange: function () { ctx.f.dirty = true; refresh(); },
    cols: [
      { key: 'item', label: 'Product/service', kind: 'combo', list: QB.lists.items, onNew: newItem, width: '22%', minWidth: 320,
        pick: function (l, v) { var it = S.item[v]; if (!it) return; l.desc = it.purchDesc || it.desc || ''; l.rate = it.cost || 0; if (l.qty === '') l.qty = 1; l.amount = r2(num(l.qty) * num(l.rate)); } },
      { key: 'desc', label: 'Description', kind: 'text' },
      { key: 'qty', label: 'Qty', kind: 'num', width: '70px', calc: pcalc },
      { key: 'rate', label: 'Rate', kind: 'num', width: '90px', calc: pcalc },
      { key: 'amount', label: 'Amount', kind: 'money', width: '120px', calc: pcalc }
    ].concat(tailCols)
  }) : null;
  function pcalc(l, k) {
    if (k === 'qty' || k === 'rate') { if (l.rate !== '' || l.qty !== '') l.amount = r2((l.qty === '' ? 1 : num(l.qty)) * num(l.rate)); }
    else if (k === 'amount' && l.amount !== '') l.rate = q4(l.amount / (l.qty === '' || !num(l.qty) ? 1 : num(l.qty)));
  }
  ctx.on('add', function (k) { (k === 'cat' ? catG : itemG).add(); });
  ctx.on('clear', function (k) { (k === 'cat' ? catG : itemG).clear(); });

  /* autofill panel */
  ctx.on('afclose', function () { ui.afClosed = true; ctx.redraw(); });
  ctx.on('afopen', function () { ui.afClosed = false; ctx.redraw(); });
  function autofill(files) {
    files = [].slice.call(files || []); if (!files.length) return;
    files.forEach(function (f) { st.attachments.push({ name: f.name, size: f.size, type: f.type }); });
    if (ctx.$('.qbf-attach')) rebuildAttach(ctx, st.attachments);
    UI.toast('Autofill is simulated in this practice copy. ' + files[0].name + ' was attached; enter the details yourself.');
  }
  U.$$('[data-af]', ctx.f).forEach(function (i) { i.addEventListener('change', function () { autofill(i.files); i.value = ''; }); });
  var drop = ctx.$('.qbf-af-drop');
  if (drop) {
    drop.addEventListener('dragover', function (e) { e.preventDefault(); ui.afOver = true; ctx.redraw(); });
    drop.addEventListener('dragleave', function () { ui.afOver = false; ctx.redraw(); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); ui.afOver = false; ctx.redraw(); autofill(e.dataTransfer && e.dataTransfer.files); });
  }

  function collect() {
    var lines = [];
    st.cat.forEach(function (l) {
      if (!l.acct && !num(l.amount) && !String(l.desc || '').trim()) return;
      lines.push({ acct: l.acct || '', desc: l.desc || '', amount: r2(num(l.amount)), billable: billable && !!l.billable, taxable: !!l.taxable, cust: l.cust || '' });
    });
    st.items.forEach(function (l) {
      if (!l.item && !num(l.amount) && !String(l.desc || '').trim()) return;
      var it = S.item[l.item];
      lines.push({ item: l.item || '', acct: it ? (it.type === 'Inventory' ? 'a_inv' : (it.expenseAcct || 'a_cogs')) : '', desc: l.desc || '', qty: l.qty === '' ? 1 : num(l.qty), rate: num(l.rate), amount: r2(num(l.amount)), billable: billable && !!l.billable, taxable: !!l.taxable, cust: l.cust || '' });
    });
    var t = { type: type, payee: payeeC.get(), date: ctx.date('date'), lines: lines, memo: ctx.v('memo'), attachments: st.attachments.slice(), no: String(ctx.v('no')).trim() };
    t.total = r2(lines.reduce(function (s, l) { return s + l.amount; }, 0));
    if (acctC) t.account = acctC.get();
    if (cfg.method) t.method = ctx.v('method');
    if (cfg.checkNo) { t.method = 'Check'; t.printLater = !!ctx.v('printlater'); if (t.printLater) t.no = ''; }
    if (cfg.mail) t.mailTo = ctx.v('mail');
    if (cfg.terms) { t.terms = ctx.v('terms'); t.due = ctx.date('due') || U.addDays(t.date || U.today(), U.termsDays(t.terms)); t.permit = ctx.v('permit'); }
    if (cfg.po) { t.status = ctx.v('status'); t.email = String(ctx.v('email')).trim(); t.cc = ctx.v('cc'); t.bcc = ctx.v('bcc'); t.shipTo = shipC ? shipC.get() : ''; t.shipAddr = ctx.v('shipaddr'); t.shipVia = ctx.v('shipvia'); t.billTo = t.mailTo; t.cust = ''; }
    return t;
  }
  function refresh() {
    var t = collect();
    ctx.put('total', money(t.total)); ctx.put('big', money(t.total));
    if (acctC) ctx.put('acctbal', balText(acctC.get()));
    ctx.redraw();
    return t;
  }
  function validate(t) {
    var errs = [];
    if (cfg.needPayee && !t.payee) errs.push({ el: ctx.el('payee'), msg: 'Select a vendor' });
    if (acctC && !t.account) errs.push({ el: ctx.el('acct'), msg: 'Select a ' + lc(cfg.acctLbl) });
    if (!t.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid ' + lc(cfg.dateLbl) + ' (mm/dd/yyyy)' });
    if (cfg.due && t.date && t.due < t.date) errs.push({ el: ctx.el('due'), msg: 'The due date can\'t be before the bill date' });
    if (!t.lines.some(function (l) { return Math.abs(l.amount) > 0.004; })) errs.push({ el: catG.field(0, 'acct'), msg: 'Add at least one line with an amount' });
    st.cat.forEach(function (l, i) {
      if (num(l.amount) && !l.acct) errs.push({ el: catG.field(i, 'acct'), msg: 'Select a category for line ' + (i + 1) });
      if (billable && l.billable && !l.cust) errs.push({ el: catG.field(i, 'cust'), msg: 'Select a customer for billable line ' + (i + 1) });
    });
    st.items.forEach(function (l, i) {
      if (num(l.amount) && !l.item) errs.push({ el: itemG.field(i, 'item'), msg: 'Select a product or service for item line ' + (i + 1) });
      if (billable && l.billable && !l.cust) errs.push({ el: itemG.field(i, 'cust'), msg: 'Select a customer for billable item line ' + (i + 1) });
    });
    if (!t0 && t.total < -0.004) errs.push({ el: null, msg: 'The total can\'t be less than zero' });
    return !showErrors(ctx, errs);
  }
  function undo(t) {
    applyQty(t.type, t.lines, -1);
    S.txns.filter(function (x) { return x.type === 'Billable Expense Charge' && x.srcId === t.id && x.status === 'Open'; }).forEach(function (x) { S.remove(x.id); });
    var f = t.fromId && S.txn[t.fromId]; if (f && f.type === 'Purchase Order') f.status = 'Open';
  }
  function commit(t) {
    var isNew = !t0, target;
    if (t0) { applyQty(t0.type, st.oldLines, -1); target = assign(t0, t); }
    else { t.id = U.uid('t'); target = t; if (from && from.type === 'Purchase Order') { t.fromId = from.id; from.status = 'Closed'; } }
    applyQty(target.type, target.lines, 1);
    if (cfg.billable) syncBillables(target);
    if (isNew) S.add(target); else S.update(target);
    st.oldLines = clone(target.lines);
    return target;
  }
  /* then(t) runs after a successful save; a duplicate check number asks first. */
  function save(then, quiet) {
    var t = collect(); if (!validate(t)) return;
    var go = function () {
      var target = commit(t);
      if (!quiet) UI.toast(label(target) + ' saved');
      if (opts.onSaved) opts.onSaved(target);
      if (then) then(target);
    };
    var dup = cfg.checkNo && t.no && set.warnDuplicateCheck !== false && S.txns.some(function (x) { return x !== t0 && x.type === 'Check' && x.no === t.no && x.account === t.account; });
    var dupBill = cfg.terms && t.no && set.warnDuplicateBill && S.txns.some(function (x) { return x !== t0 && x.type === 'Bill' && x.no === t.no && x.payee === t.payee; });
    if (dup || dupBill) UI.confirm(dup ? 'Duplicate check number' : 'Duplicate bill number', (dup ? 'Check number ' : 'Bill number ') + t.no + ' has already been used. Do you want to use it again?', 'Yes', go);
    else go();
  }
  ctx.on('save', function () { save(function (t) { if (ctx.close(true)) QB.openForm(key, { txn: t }); }); });
  ctx.on('saveclose', function () { save(function () { ctx.close(true); }); });
  ctx.on('savenew', function () { save(function () { ctx.close(true); QB.openForm(key, {}); }); });
  ctx.on('send', function () {
    var t = collect(); if (!validate(t)) return;
    sendDialog(assign({}, t, { cust: '' }), 'Purchase Order', function (m) {
      save(function (saved) { saved.emailStatus = 'Sent'; saved.sentTo = m.to; UI.toast(label(saved) + ' sent'); ctx.close(true); }, true);
    });
  });
  ctx.on('recurring', function () { var t = collect(); makeRecurring(type, nameOf(t.payee), t.total); });
  ctx.on('printcheck', function () { var t = collect(); printPreview('Print check', checkView({ no: t.no || 'To print', date: t.date, payee: nameOf(t.payee), amount: t.total, memo: t.memo, address: t.mailTo, account: t.account })); });
  ctx.on('orderchecks', function () { QB.act('info:checks'); });
  ctx.on('printpo', function () { var t = collect(); L.totals({ lines: [] }); printPreview('Print preview', docView(assign({ subtotal: t.total }, t), { head: 'PURCHASE ORDER', noLbl: 'P.O. NO.', toLbl: 'VENDOR', due: false, bigLbl: 'TOTAL' })); });
  if (t0) {
    bindMore(ctx, moreItems({ copy: true, 'void': ['Check', 'Expense', 'Credit Card Expense', 'Cash Expense', 'Bill'].indexOf(type) >= 0 }));
    stdMore(ctx, t0, { onDelete: undo, onVoid: undo });
    ctx.on('copy', function () { if (ctx.close()) QB.openForm(key, { copy: t0 }); });
    ctx.on('paybill', function () { if (ctx.close()) QB.openForm('Pay Bills', { bill: t0.id }); });
    ctx.on('tobill', function () { if (ctx.close()) QB.openForm('Bill', { from: t0 }); });
  }
  bindAttach(ctx, st.attachments);
  refresh();
  return ctx;
}
Object.keys(PURCH).forEach(function (k) { reg(k, function (opts) { return purchaseForm(k, opts); }); });
reg('Credit Card Expense', function (opts) { return purchaseForm('Expense', opts); });
reg('Cash Expense', function (opts) { return purchaseForm('Expense', opts); });
