/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the sales forms (Invoice, Estimate,
   Sales Receipt, Credit Memo, Refund Receipt, Delayed Charge and Credit,
   Sales Order), as in QuickBooks/qbo-forms.js.
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import {
  QB, U, S, L, UI, on, money, num, r2, ic, later, clone, q4, slug, lc, typeName, label, custAddress, taxRates, taxById, taxIdFor,
  nextSalesNo, acctOpts, balText, applyQty, assign, selOpts, selValue, hoursText, frame, showErrors, menuAt, combo, newCustomer, newItem,
  attachBlock, bindAttach, stdPrivacy, stdMore, moreItems, moreBtn, bindMore, headRight, stdHead, printPreview, makeRecurring,
  fld, inp, area, check, reg
} from './forms-kit.jsx';
import { grid, docView, emailView, payorView, sendDialog, payLogos } from './forms-grid.jsx';

export var CHARGES = ['Time Charge', 'Charge', 'Billable Expense Charge', 'Credit'];
var SALES = {
  'Invoice': { type: 'Invoice', head: 'INVOICE', dateLbl: 'Invoice date', noLbl: 'Invoice no.', totalLbl: 'Invoice total', terms: 1, email: 1, payOpts: 1, balance: 1, deposit: 1, suggest: 1, send: 1, tabs: 1, seq: 'sales' },
  'Estimate': { type: 'Estimate', head: 'ESTIMATE', dateLbl: 'Estimate date', noLbl: 'Estimate no.', totalLbl: 'Estimate total', expires: 1, email: 1, send: 1, tabs: 1, statuses: ['Pending', 'Accepted', 'Closed', 'Rejected'], convert: 1, seq: 'Estimate' },
  'Sales Receipt': { type: 'Sales Receipt', head: 'SALES RECEIPT', dateLbl: 'Sales receipt date', noLbl: 'Sales receipt no.', totalLbl: 'Total', paidLbl: 'Amount received', method: 1, depositTo: 1, email: 1, send: 1, tabs: 1, seq: 'sales' },
  'Credit Memo': { type: 'Credit Memo', head: 'CREDIT MEMO', dateLbl: 'Credit memo date', noLbl: 'Credit memo no.', totalLbl: 'Total credit', email: 1, send: 1, tabs: 1, seq: 'sales' },
  'Refund': { type: 'Refund', title: 'Refund Receipt', head: 'REFUND RECEIPT', dateLbl: 'Refund receipt date', noLbl: 'Refund receipt no.', totalLbl: 'Total', paidLbl: 'Amount refunded', method: 1, refundFrom: 1, email: 1, send: 1, tabs: 1, seq: 'sales' },
  'Delayed Charge': { type: 'Charge', title: 'Delayed Charge', head: 'DELAYED CHARGE', dateLbl: 'Delayed charge date', noLbl: 'Delayed charge no.', totalLbl: 'Total', noTax: 1, open: 1, seq: 'Charge' },
  'Delayed Credit': { type: 'Credit', title: 'Delayed Credit', head: 'DELAYED CREDIT', dateLbl: 'Delayed credit date', noLbl: 'Delayed credit no.', totalLbl: 'Total', noTax: 1, open: 1, seq: 'Credit' },
  'Sales Order': { type: 'Sales Order', head: 'SALES ORDER', dateLbl: 'Sales order date', noLbl: 'Sales order no.', totalLbl: 'Total', email: 1, ship: 1, send: 1, tabs: 1, statuses: ['Open', 'Closed'], convert: 1, seq: 'Sales Order' }
};
export function blankLine() { return { item: '', acct: '', desc: '', qty: '', rate: '', amount: '', taxable: false, src: '' }; }
export function lineCopy(l, src, sign) {
  sign = sign || 1;
  return {
    item: l.item || '', acct: l.acct || '', desc: l.desc || '',
    qty: l.qty != null && l.qty !== '' ? l.qty : '', rate: l.rate != null && l.rate !== '' ? q4(sign * l.rate) : '',
    amount: l.amount != null && l.amount !== '' ? r2(sign * l.amount) : '', taxable: !!l.taxable, src: src || ''
  };
}
export function chargeLines(ch) {
  var sign = ch.type === 'Credit' ? -1 : 1;
  return (ch.lines || []).map(function (l) {
    var x = lineCopy(l, ch.id, sign);
    if (!x.desc) x.desc = ch.memo || '';
    if (ch.type === 'Billable Expense Charge' && !x.item) x.acct = x.acct || 'a_bexp';
    return x;
  });
}
export function srcIds(t) { var o = {}; ((t && t.lines) || []).forEach(function (l) { if (l.src) o[l.src] = 1; }); return Object.keys(o); }
export function linkSources(t, oldIds) {
  var now = srcIds(t);
  (oldIds || []).forEach(function (id) { if (now.indexOf(id) < 0 && S.txn[id]) { S.txn[id].status = 'Open'; delete S.txn[id].invoiceId; } });
  now.forEach(function (id) { if (S.txn[id]) { S.txn[id].status = 'Converted'; S.txn[id].invoiceId = t.id; } });
}
export function custIds(id) { return [id].concat(S.customers.filter(function (c) { return c.parent === id; }).map(function (c) { return c.id; })); }
export function sumApplied(p, docId) { return r2((p.applied || []).filter(function (a) { return a.id === docId; }).reduce(function (s, a) { return s + a.amount; }, 0)); }
/* "Automatically apply credits": a new credit memo pays the oldest open invoices. */
function autoApplyCredit(cm) {
  var rem = cm.total, applied = [];
  S.txns.filter(function (t) { return t.type === 'Invoice' && t.cust === cm.cust && !t.hidden && L.openBalance(t) > 0.004; })
    .sort(function (a, b) { return (a.due || a.date) < (b.due || b.date) ? -1 : 1; })
    .forEach(function (inv) {
      if (rem <= 0.004) return;
      var a = r2(Math.min(rem, L.openBalance(inv)));
      applied.push({ id: inv.id, amount: a }); rem = r2(rem - a);
    });
  if (!applied.length) return;
  S.add({ type: 'Payment', no: '', date: cm.date, cust: cm.cust, total: 0, account: 'a_undep', method: '', memo: 'Created by QB Online to link credits to charges.', lines: [], applied: applied.concat([{ id: cm.id, amount: r2(cm.total - rem), credit: true }]) }, true);
}
export function statusStrip(t) {
  if (['Invoice', 'Estimate', 'Sales Receipt', 'Credit Memo', 'Refund', 'Charge', 'Credit', 'Billable Expense Charge', 'Sales Order'].indexOf(t.type) < 0) return null;
  var s = L.status(t), extra = [];
  if (t.type === 'Invoice') {
    S.txns.filter(function (p) { return p.type === 'Payment' && (p.applied || []).some(function (a) { return a.id === t.id && a.amount > 0; }); }).forEach(function (p) {
      extra.push(<button key={p.id} type="button" className="qb-link" data-q={'openpay:' + p.id}>{money(sumApplied(p, t.id)) + ' payment received on ' + U.fmtDate(p.date)}</button>);
    });
  }
  if (t.emailStatus === 'Sent') extra.push(<span key="sent" className="qbf-muted">{ic('mail')}{' Sent to ' + (t.sentTo || t.email || '')}</span>);
  if (t.voided) extra.push(<span key="void" className="qbf-void">VOIDED</span>);
  if (!s.text && !extra.length) return null;
  return <div className="qbf-strip">{UI.statusHtml(s)}{extra}</div>;
}

var SGL = { 'Time Charge': 'Billable time', 'Charge': 'Charge', 'Billable Expense Charge': 'Billable expense', 'Credit': 'Credit' };
var SG_FILTER = [['', 'Filter: All'], ['Time Charge', 'Billable time'], ['Charge', 'Charges'], ['Billable Expense Charge', 'Billable expenses'], ['Credit', 'Credits']];

function salesForm(key, opts) {
  var cfg = SALES[key], t0 = opts.txn || null, from = opts.from || null;
  var fromCharge = from && CHARGES.indexOf(from.type) >= 0;
  var src = t0 || opts.copy || (from && !fromCharge ? from : null);
  var type = t0 ? t0.type : cfg.type;
  var co = S.company, set = S.settings;
  var title = t0 && t0.type === 'Billable Expense Charge' ? 'Billable Expense Charge' : (cfg.title || key);
  var st = {
    cust: (src && src.cust) || (from && from.cust) || opts.cust || '',
    lines: [], tags: src && src.tags ? src.tags.slice() : [],
    attachments: t0 && t0.attachments ? clone(t0.attachments) : [],
    discMode: src && src.discountAmt && !src.discountPct ? '$' : '%',
    editTotals: !!(t0 && t0.taxOverride != null),
    showDeposit: !!(t0 && t0.depositAmt),
    oldLines: t0 ? clone(t0.lines) : [], oldSrc: srcIds(t0), sgHidden: false, sgFilter: ''
  };
  if (src) src.lines.forEach(function (l) { st.lines.push(lineCopy(l, t0 ? l.src : '')); });
  if (fromCharge) chargeLines(from).forEach(function (l) { st.lines.push(l); });
  st.lines.push(blankLine());
  while (st.lines.length < 2) st.lines.push(blankLine());
  if (!src && !fromCharge && opts.amount) assign(st.lines[0], { qty: 1, rate: r2(opts.amount), amount: r2(opts.amount), desc: opts.memo || (opts.template && opts.template.name) || '' });
  var c0 = S.cust[st.cust];
  var date0 = t0 ? t0.date : U.today();
  var terms0 = t0 && t0.terms ? t0.terms : ((c0 && c0.terms) || set.preferredTerms || 'Net 30');
  var due0 = t0 && t0.due ? t0.due : U.addDays(date0, U.termsDays(terms0));
  var no0 = t0 ? (t0.no || '') : (cfg.seq === 'sales' ? nextSalesNo() : S.nextNo(cfg.seq));
  var taxId0 = taxIdFor(src);
  var showTax = !cfg.noTax, showDisc = !cfg.noTax && set.discount !== false, showTags = set.tags !== false;
  var discVal = src ? (src.discountPct || src.discountAmt || '') : '';
  var coName0 = co.name, coLines0 = [co.email, co.street, co.city + ' ' + co.state + ' ' + co.zip], logo0 = co.logo;
  var strip0 = t0 ? statusStrip(t0) : null;
  var taxList = taxRates().map(function (r) { return [r.id, r.name]; });
  var noteDefault = 'Thank you for your business and have a great day!';
  /* what the plain page changed in place */
  var ui = { hasCust: !!st.cust, cc: !!(t0 && (t0.cc || t0.bcc)), collapsed: false, tags: 0, noDisc: false, noTags: false, noPay: false, hasSg: false,
    sg: null, sgVer: 0, sgHide: true, sgBtn: { hidden: true, text: '' }, main: true, pv: null, pvVer: 0 };
  var ctx;

  function body() {
    var coLines = [coLines0[0], <br key="1" />, coLines0[1], <br key="2" />, coLines0[2]];
    var sheetTop = (
      <div className="qbf-sheet-top"><div className="qbf-co"><div className="qbf-doc-head">{cfg.head}</div>
        <div className="qbf-co-name" data-o="coname">{ctx.O('coname', coName0)}</div><div className="qbf-co-lines" data-o="colines">{ctx.O('colines', coLines)}</div>
        <button type="button" className="qb-link" data-q="editco">Edit company</button></div>
        <div className="qbf-co-right"><button type="button" className="qbf-logo" data-q="logo" aria-label="Add your logo"><span data-o="logo">{ctx.O('logo', logo0 ? <img src={logo0} alt="" /> : <>{ic('store')}<span className="qbf-logo-pen">{ic('pencil')}</span></>)}</span></button>
          <input type="file" accept="image/*" hidden data-logo="" />
          {cfg.balance ? <div className="qbf-baldue">{ic('eyeOff')}<span>Balance due (hidden): <b data-o="baldue">{ctx.O('baldue', '$0.00')}</b></span></div> : null}</div></div>
    );
    var bandL = (
      <>{fld('Customer', UI.comboHtml('cust', '', 'Add customer'), 'qbf-f-cust')}
        {cfg.email ? <div className="qbf-custonly"><div className="qbf-emailrow">{fld('Customer email', inp('email', t0 ? t0.email : (c0 && c0.email) || '', '', { type: 'email' }))}
          <button type="button" className="qb-link qbf-ccbcc" data-q="ccbcc">Cc/Bcc</button></div>
          <div className="qbf-ccrow" hidden={!ui.cc}>{fld('Cc', inp('cc', t0 ? t0.cc : ''))}{fld('Bcc', inp('bcc', t0 ? t0.bcc : ''))}</div></div> : null}
        <div className="qbf-custonly qbf-addr">{fld('Bill to', area('billto', t0 && t0.billTo != null ? t0.billTo : custAddress(c0), 4))}
          {cfg.ship ? fld('Ship to', area('shipto', t0 && t0.shipTo != null ? t0.shipTo : custAddress(c0), 4)) : null}</div>
        <div className="qbf-custonly"><button type="button" className="qb-link" data-q="editcust">Edit Customer</button></div></>
    );
    var bandR = (
      <>{cfg.terms ? fld('Terms', UI.select('terms', U.TERMS, terms0)) : null}
        {fld(cfg.dateLbl, UI.dateInput('date', date0))}
        {cfg.terms ? fld('Due date', UI.dateInput('due', due0)) : null}
        {cfg.expires ? fld('Expiration date', UI.dateInput('expires', t0 && t0.expires ? t0.expires : U.addDays(date0, 30))) : null}
        {cfg.ship ? <>{fld('Ship date', UI.dateInput('shipdate', t0 ? t0.shipDate : ''))}{fld('Ship via', inp('shipvia', t0 ? t0.shipVia : ''))}</> : null}
        {cfg.method ? <>{fld('Payment method', UI.select('method', [['', 'Choose payment method']].concat(U.METHODS), t0 ? t0.method : ''))}{fld('Reference no.', inp('ref', t0 ? t0.ref : ''))}</> : null}
        {cfg.depositTo ? fld('Deposit to', UI.select('account', acctOpts(['Bank'], ['a_undep']), t0 ? t0.account : 'a_undep')) : null}
        {cfg.refundFrom ? <>{fld('Refund from', <>{UI.select('account', [['', 'Choose an account']].concat(acctOpts(['Bank', 'Credit Card'])), t0 ? t0.account : 'a_chk')}<span className="qbf-bal" data-o="acctbal">{ctx.O('acctbal', '')}</span></>)}
          {fld('Check no.', <span className="qbf-inline">{inp('checkno', t0 ? t0.checkNo || '' : '')}{check('printlater', t0 && t0.printLater, 'Print later')}</span>)}</> : null}
        {cfg.statuses ? fld('Status', UI.select('status', cfg.statuses, t0 && t0.status ? t0.status : cfg.statuses[0])) : null}
        {fld(cfg.noLbl, inp('no', no0))}</>
    );
    var tagsHtml = showTags ? (
      <div className="qbf-tags">{fld(<>Tags (hidden) <button type="button" className="qb-link qbf-tagman" data-q="tagman">Manage tags</button></>,
        <div className="qbf-tagbox"><span className="qbf-tagchips"><Fragment key={ui.tags}>{ui.tags ? st.tags.map(function (t, i) { return <span key={i} className="qb-chip">{t}<button type="button" data-q={'rmtag:' + i} aria-label="Remove tag">{ic('close')}</button></span>; }) : null}</Fragment></span><input name="tagin" placeholder="Start typing to add a tag" autoComplete="off" /></div>)}</div>
    ) : null;
    var linesHtml = (
      <section className="qbf-sec qbf-sec-lines"><div className="qbf-sec-h"><h3>Product or service</h3><button type="button" className="qb-link qbf-sgshow" data-q="sgshow" hidden={ui.sgBtn.hidden}>{ui.sgBtn.text}</button></div><div className="qbf-lines-host">{ctx.G('lines')}</div>
        <div className="qb-lines-acts"><span className="qbf-addsplit"><button type="button" className="qb-btn" data-q="addline">Add product or service</button><button type="button" className="qb-btn qbf-addcaret" data-q="addmenu" aria-label="More ways to add">{ic('caretDown')}</button></span>
          <button type="button" className="qb-btn" data-q="clearlines">Clear all lines</button></div></section>
    );
    var left = (
      <>{cfg.payOpts ? <div className="qbf-payopts"><div className="qbf-row-between"><b>Customer payment options</b><button type="button" className="qb-link" data-q="payopts">Edit</button></div>{payLogos()}
        <p className="qbf-muted">Activate online card or bank transfer payments for your customers.</p><button type="button" className="qb-link" data-q="activate">Activate payments</button>
        {area('paynote', t0 ? t0.payNote : '', 2, 'Tell your customer how you want to get paid.')}</div> : null}
        {!cfg.open ? fld('Note to customer', area('note', src && src.note != null ? src.note : noteDefault, 3)) : null}
        {fld('Internal customer notes (hidden)', area('internal', c0 ? c0.notes : '', 2, 'Add notes about this customer. This is only visible to you.'))}
        {fld(cfg.open ? 'Memo' : 'Memo on statement (hidden)', area('memo', t0 ? t0.memo : '', 2, cfg.open ? '' : 'This memo will not show up on your ' + lc(typeName(type)) + ', but will appear on the statement.'))}
        {attachBlock()}</>
    );
    var right = (
      <div className="qbf-tot">
        <div className="qbf-tr"><span>Subtotal</span><b data-o="sub">{ctx.O('sub', '$0.00')}</b></div>
        {showDisc ? <div className="qbf-tr qbf-tr-disc"><span>Discount</span><span className="qbf-disc-in">{inp('disc', discVal, 'qbf-disc', { inputMode: 'decimal', 'aria-label': 'Discount' })}
          <span className="qbf-seg"><button type="button" data-q="discmode:%" className={st.discMode === '%' ? 'on' : ''}>%</button><button type="button" data-q="discmode:$" className={st.discMode === '$' ? 'on' : ''}>$</button></span></span><b data-o="disc">{ctx.O('disc', '$0.00')}</b></div> : null}
        {showTax ? <><div className="qbf-tr"><span>Taxable subtotal</span><b data-o="taxable">{ctx.O('taxable', '$0.00')}</b></div>
          <div className="qbf-tr"><span>Select sales tax rate</span>{UI.select('taxid', taxList, taxId0)}</div>
          <div className="qbf-tr"><span>Sales tax <span className="qbf-q" title="Sales tax is calculated on the taxable subtotal after discounts.">{ic('help')}</span></span><span className="qbf-taxcell"><b data-o="tax" hidden={st.editTotals}>{ctx.O('tax', '$0.00')}</b>
            {inp('taxamt', t0 && t0.taxOverride != null ? U.num(t0.taxOverride) : '', 'qbf-money qbf-taxamt', { hidden: !st.editTotals, 'aria-label': 'Sales tax amount' })}</span></div>
          <div className="qbf-tr qbf-tr-link"><button type="button" className="qb-link" data-q="math">See the math</button></div></> : null}
        <div className="qbf-tr qbf-tr-total"><span>{cfg.totalLbl}</span><b data-o="total">{ctx.O('total', '$0.00')}</b></div>
        {cfg.deposit ? <div className="qbf-tr qbf-tr-dep" hidden={!st.showDeposit}><span>Deposit</span>{inp('deposit', t0 && t0.depositAmt ? U.num(t0.depositAmt) : '', 'qbf-money qbf-depin', { inputMode: 'decimal', 'aria-label': 'Deposit' })}</div> : null}
        {cfg.balance ? <div className="qbf-tr qbf-tr-bal"><span>Balance due</span><b data-o="bal">{ctx.O('bal', '$0.00')}</b></div> : null}
        {cfg.paidLbl ? <div className="qbf-tr qbf-tr-bal"><span>{cfg.paidLbl}</span><b data-o="paid">{ctx.O('paid', '$0.00')}</b></div> : null}
        <div className="qbf-tot-links">{cfg.deposit ? <button type="button" className="qb-link" data-q="adddep" hidden={st.showDeposit}>+ Charge a deposit</button> : null}
          {showTax ? <button type="button" className="qb-link" data-q="edittot">{st.editTotals ? 'Done editing' : 'Edit totals'}</button> : null}</div></div>
    );
    var rootCls = 'qbf-sales' + (ui.hasCust ? ' has-cust' : '') + (ui.hasSg ? ' has-suggest' : '') + (ui.noDisc ? ' no-disc' : '') + (ui.noTags ? ' no-tags' : '') + (ui.noPay ? ' no-payopts' : '');
    return (
      <>
        <div className={rootCls} hidden={!ui.main}><div className="qbf-sales-main">{strip0}
          <div className="qb-paper qbf-sheet">{sheetTop}
            <div className={'qbf-band' + (ui.collapsed ? ' is-collapsed' : '')}><div className="qbf-band-l">{bandL}</div><div className="qbf-band-r">{bandR}</div><button type="button" className="qbf-band-toggle" data-q="collapse" aria-label="Collapse customer details">{ic(ui.collapsed ? 'caretDown' : 'caretUp')}</button></div>
            {tagsHtml}{linesHtml}<div className="qbf-sheet-bottom"><div className="qbf-sb-l">{left}</div><div className="qbf-sb-r">{right}</div></div></div></div>
          {cfg.suggest ? <aside className="qbf-suggest" hidden={ui.sgHide}><Fragment key={ui.sgVer}>{ui.sg ? ui.sg() : null}</Fragment></aside> : null}</div>
        {cfg.tabs ? <div className="qbf-preview" hidden={!ui.pv}><Fragment key={ui.pvVer}>{ui.pvContent || null}</Fragment></div> : null}
      </>
    );
  }
  var footer = {
    left: function () { return t0 ? moreBtn() : null; },
    center: function () { return <><button type="button" className="qb-link" data-q="print">Print or download</button>{cfg.open ? null : <button type="button" className="qb-link" data-q="recurring">Make recurring</button>}</>; },
    right: function () {
      return (
        <>{t0 && type === 'Invoice' && rcvOk ? UI.btn('Receive payment', { kind: 'tertiary', attrs: { 'data-q': 'receive' } }) : null}
          {t0 && cfg.convert && t0Status !== 'Closed' ? UI.btn('Convert to invoice', { kind: 'tertiary', attrs: { 'data-q': 'convert' } }) : null}
          {t0 && (type === 'Charge' || type === 'Credit' || type === 'Billable Expense Charge') && t0Status === 'Open' ? UI.btn('Create invoice', { kind: 'tertiary', attrs: { 'data-q': 'convert' } }) : null}
          {cfg.send ? <>{UI.split('Save', [['Save and new', 'qbf:savenew'], ['Save and close', 'qbf:saveclose']], { kind: 'secondary', act: 'qbf:save' })}{UI.split('Review and send', [['Save and send', 'qbf:send'], ['Save and new', 'qbf:savenew'], ['Save and close', 'qbf:saveclose']], { kind: 'primary', act: 'qbf:send' })}</>
            : <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and close', [['Save and new', 'qbf:savenew']], { kind: 'primary', act: 'qbf:saveclose' })}</>}</>
      );
    }
  };
  var rcvOk = !!(t0 && type === 'Invoice' && L.openBalance(t0) > 0.004), t0Status = t0 ? t0.status : null;
  frame({
    bind: function (c) { ctx = c; }, title: title, body: body, footer: footer, cls: 'qbf-salesform qbf-' + slug(key), hist: [type],
    tabs: cfg.tabs ? ['Edit', 'Email view', 'Payor view', 'PDF view'] : null,
    tabsRight: cfg.tabs ? <><button type="button" className="qb-ftab-tool" data-q="manage">{ic('gear')}<span>Manage</span></button><button type="button" className="qb-ftab-tool" data-q="tour">Take tour</button><button type="button" className="qb-ftab-tool" data-q="feedback">{ic('comment')}<span>Feedback</span></button></> : null,
    right: cfg.tabs ? null : headRight()
  });
  stdHead(ctx); stdPrivacy(ctx);

  /* customer */
  var custC = combo(ctx.el('cust'), QB.lists.customers, { value: st.cust, minWidth: 320, onNew: newCustomer, onPick: onCust });
  function onCust(id) {
    var prev = st.cust; st.cust = id || '';
    var c = S.cust[st.cust];
    ui.hasCust = !!c; ctx.redraw();
    if (c && st.cust !== prev) {
      ctx.set('email', c.email || ''); ctx.set('billto', custAddress(c)); ctx.set('shipto', custAddress(c));
      ctx.set('internal', c.notes || '');
      if (cfg.terms) { ctx.set('terms', c.terms || set.preferredTerms || 'Net 30'); recalcDue(); }
    }
    if (prev && prev !== st.cust) {
      var had = false;
      for (var i = st.lines.length - 1; i >= 0; i--) if (st.lines[i].src) { st.lines.splice(i, 1); had = true; }
      if (had) { while (st.lines.length < 2) st.lines.push(blankLine()); g.render(); }
    }
    st.sgHidden = false;
    renderSuggest(); refresh();
  }
  function recalcDue() {
    if (!cfg.terms) return;
    var d = ctx.date('date'); if (d) ctx.set('due', U.fmtDate(U.addDays(d, U.termsDays(ctx.v('terms')))));
  }
  if (ctx.el('terms')) ctx.el('terms').addEventListener('change', function () { recalcDue(); refresh(); });
  ctx.el('date').addEventListener('change', function () { recalcDue(); });
  ctx.on('ccbcc', function () { ui.cc = !ui.cc; ctx.redraw(); });
  ctx.on('editcust', function () {
    var c = S.cust[st.cust]; if (!c) return;
    QB.openForm('Customer', { customer: c, onSaved: function (cc) { custC.set(cc.id, true); ctx.set('email', cc.email || ''); ctx.set('billto', custAddress(cc)); } });
  });
  ctx.on('collapse', function () { ui.collapsed = !ui.collapsed; ctx.redraw(); });

  /* company block and logo */
  ctx.on('editco', function () {
    var m = UI.modal('Edit company', function (m) {
      return <div className="qbf-grid2">{UI.field('Company name', UI.input('cn', co.name, m.st.err ? { className: 'qb-input is-err' } : undefined))}{UI.field('Email', UI.input('ce', co.email))}{UI.field('Street address', UI.input('cs', co.street))}{UI.field('City', UI.input('cc', co.city))}{UI.field('State', UI.input('cst', co.state))}{UI.field('ZIP code', UI.input('cz', co.zip))}</div>;
    }, {
      buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (el, close, m) {
        var v = function (n) { return el.querySelector('[name=' + n + ']').value.trim(); };
        if (!v('cn')) { m.st.err = true; m.redraw(); return false; }
        co.name = v('cn'); co.email = v('ce'); co.street = v('cs'); co.city = v('cc'); co.state = v('cst'); co.zip = v('cz');
        ctx.put('coname', co.name); ctx.out('colines', [co.email, <br key="1" />, co.street, <br key="2" />, co.city + ' ' + co.state + ' ' + co.zip]);
        UI.toast('Company info saved');
      }]]
    });
    return m;
  });
  var logoIn = ctx.$('[data-logo]');
  ctx.on('logo', function () { logoIn.click(); });
  logoIn.addEventListener('change', function () {
    var f = logoIn.files && logoIn.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { co.logo = rd.result; ctx.out('logo', <img src={co.logo} alt="" />); UI.toast('Logo added'); };
    rd.readAsDataURL(f);
  });
  ctx.on('payopts', function () { paymentsInfo(); });
  ctx.on('activate', function () { paymentsInfo(); });
  function paymentsInfo() {
    UI.modal('Customer payment options', <><p>{'Let customers pay you online by card, Apple Pay or bank transfer (ACH) right from the ' + lc(typeName(type)) + '.'}</p>{payLogos()}<p className="qb-muted">QuickBooks Payments is not active in this practice company, so the options stay off.</p></>, { buttons: [['Got it', 'primary']] });
  }

  /* tags */
  function drawTags() { if (!ctx.$('.qbf-tagchips')) return; ui.tags++; ctx.redraw(); }
  var tagIn = ctx.el('tagin');
  if (tagIn) {
    tagIn.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ',') && tagIn.value.trim()) {
        e.preventDefault();
        var v = tagIn.value.trim().replace(/,$/, '');
        if (st.tags.indexOf(v) < 0) st.tags.push(v);
        if (S.tags.indexOf(v) < 0) S.tags.push(v);
        tagIn.value = ''; drawTags(); ctx.f.dirty = true;
      } else if (e.key === 'Backspace' && !tagIn.value && st.tags.length) { st.tags.pop(); drawTags(); }
    });
    drawTags();
  }
  ctx.on('rmtag', function (i) { st.tags.splice(+i, 1); drawTags(); ctx.f.dirty = true; });
  ctx.on('tagman', function () {
    UI.modal('Tags', S.tags.length ? <div className="qbf-taglist">{S.tags.map(function (t, i) { return <span key={i} className="qb-chip">{t}</span>; })}</div> : <p>No tags yet. Type a tag on any transaction and press Enter to create it.</p>, { buttons: [['Close', 'primary']] });
  });

  /* lines */
  var g = grid(ctx, 'lines', {
    lines: st.lines, blank: blankLine, min: 2, cls: 'is-case',
    onChange: function () { ctx.f.dirty = true; refresh(); },
    cols: [
      { key: 'item', label: 'Product/service', kind: 'combo', list: QB.lists.items, onNew: newItem, width: '22%', minWidth: 320,
        pick: function (l, v) {
          var it = S.item[v];
          if (!it) { l.acct = ''; return; }
          l.desc = it.desc || ''; l.rate = it.price || 0;
          if (l.qty === '' || l.qty == null) l.qty = 1;
          l.amount = r2(num(l.qty) * num(l.rate)); l.taxable = showTax && !!it.taxable; l.acct = it.incomeAcct || 'a_serv';
        } },
      { key: 'desc', label: 'Description', kind: 'text' },
      { key: 'qty', label: 'Qty', kind: 'num', width: '80px', calc: lineCalc },
      { key: 'rate', label: 'Rate', kind: 'num', width: '100px', calc: lineCalc },
      { key: 'amount', label: 'Amount', kind: 'money', width: '120px', calc: lineCalc }
    ].concat(showTax ? [
      { key: 'taxrate', label: 'Tax rate', kind: 'static', width: '120px', render: function (l) { var r = taxById(ctx.v('taxid')); return l.taxable && r ? r.name : ''; } },
      { key: 'taxable', label: 'Tax', kind: 'check', width: '50px' }
    ] : [])
  });
  function lineCalc(l, k) {
    if (k === 'qty' || k === 'rate') {
      if (l.rate !== '' || l.qty !== '') l.amount = r2((l.qty === '' ? 1 : num(l.qty)) * num(l.rate));
    } else if (k === 'amount' && l.amount !== '') {
      var qq = l.qty === '' || !num(l.qty) ? 1 : num(l.qty);
      l.rate = q4(l.amount / qq);
    }
  }
  ctx.on('addline', function () { g.add(); var f = g.field(st.lines.length - 1, 'item'); if (f) f.focus(); });
  ctx.on('addmenu', function (a, el) {
    menuAt(el, [['Add product or service', 'addline'], ['Add text line', 'addtext'], ['Add lines from estimates', 'addest']], function (k) {
      if (k === 'addline') ctx.fire('addline');
      else if (k === 'addtext') { g.add(); var f = g.field(st.lines.length - 1, 'desc'); if (f) f.focus(); }
      else addFromEstimate();
    });
  });
  function addFromEstimate() {
    var ests = S.txns.filter(function (x) { return x.type === 'Estimate' && x.cust === st.cust && x.status !== 'Closed' && x.status !== 'Rejected'; });
    if (!st.cust) return UI.toast('Select a customer first.', 'err');
    if (!ests.length) return UI.toast('This customer has no open estimates.', 'err');
    menuAt(ctx.$('.qbf-addcaret'), ests.map(function (x) { return ['Estimate ' + x.no + ' · ' + money(x.total), x.id]; }), function (id) {
      var e = S.txn[id];
      trimBlank();
      e.lines.forEach(function (l) { st.lines.push(lineCopy(l)); });
      st.lines.push(blankLine()); g.render(); refresh();
    });
  }
  function trimBlank() {
    for (var i = st.lines.length - 1; i >= 0; i--) { var l = st.lines[i]; if (!l.item && !l.desc && !num(l.amount)) st.lines.splice(i, 1); else break; }
  }
  ctx.on('clearlines', function () { g.clear(); });
  if (ctx.el('taxid')) ctx.el('taxid').addEventListener('change', function () { g.syncAll(); refresh(); });
  if (ctx.el('disc')) ctx.el('disc').addEventListener('input', refresh);
  ctx.on('discmode', function (m) { st.discMode = m; ctx.redraw(); refresh(); });
  ctx.on('edittot', function () {
    st.editTotals = !st.editTotals;
    var ti = ctx.el('taxamt');
    if (st.editTotals) { ti.value = U.num(collect().tax); ctx.redraw(); ti.focus(); }
    else ctx.redraw();
    refresh();
  });
  if (ctx.el('taxamt')) ctx.el('taxamt').addEventListener('input', refresh);
  ctx.on('adddep', function () { st.showDeposit = true; ctx.redraw(); ctx.el('deposit').focus(); });
  if (ctx.el('deposit')) ctx.el('deposit').addEventListener('input', refresh);
  ctx.on('math', function () {
    var t = collect(), r = taxById(ctx.v('taxid'));
    var base = t.subtotal ? r2(t.taxableSubtotal - t.discount * t.taxableSubtotal / t.subtotal) : 0;
    UI.modal('See the math', <><table className="qb-table is-case"><thead><tr><th>Tax rate</th><th className="ta-r">Taxable amount</th><th className="ta-r">Rate</th><th className="ta-r">Sales tax</th></tr></thead><tbody>
      <tr><td>{r ? r.name : ''}</td><td className="ta-r">{money(base)}</td><td className="ta-r">{(r ? q4(r.rate * 100) : 0) + '%'}</td><td className="ta-r">{money(t.tax)}</td></tr></tbody>
      <tfoot><tr><td>Total sales tax</td><td></td><td></td><td className="ta-r">{money(t.tax)}</td></tr></tfoot></table>
      <p className="qb-muted">{'Taxable subtotal ' + money(t.taxableSubtotal) + (t.discount ? ' minus its share of the discount' : '') + ', multiplied by the rate.' + (t.taxOverride != null ? ' The sales tax was edited by hand.' : '')}</p></>, { buttons: [['Close', 'primary']] });
  });

  /* suggested transactions (open time, charges, billable expenses, credits) */
  function suggestions() {
    if (!cfg.suggest || !st.cust) return [];
    var used = srcIds({ lines: st.lines }), ids = [st.cust];
    return S.txns.filter(function (x) {
      return !x.hidden && ids.indexOf(x.cust) >= 0 && CHARGES.indexOf(x.type) >= 0 && x.status === 'Open' && used.indexOf(x.id) < 0 && (!st.sgFilter || x.type === st.sgFilter);
    }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }
  function renderSuggest() {
    if (!cfg.suggest) return;
    var list = suggestions(), any = st.sgFilter ? true : list.length > 0;
    var hidden = !any || st.sgHidden;
    ui.hasSg = !hidden;
    ui.sgBtn = { hidden: !(any && st.sgHidden), text: 'Show suggested transactions' };
    ui.sgVer++; ui.sgHide = hidden;
    if (!any) { ui.sg = null; ctx.redraw(); return; }
    var name = S.custName(st.cust), filter = st.sgFilter;
    var content = function () {
      return (
        <><div className="qbf-sg-head"><h3>Suggested transactions</h3><button type="button" className="qb-x" data-q="sgclose" aria-label="Close">{ic('close')}</button></div>
          <p>{'We\'ve found transactions associated with ' + name + '. Select the ones you\'d like to add to the invoice.'}</p>
          <div className="qbf-sg-tools"><span className="qb-select qbf-sg-filter"><select name="sgfilter" aria-label="Filter" defaultValue={selValue(SG_FILTER, filter)} ref={on({ change: function (e) { st.sgFilter = e.target.value; renderSuggest(); } })}>{selOpts(SG_FILTER)}</select>{ic('caretDown', 'qb-select-caret')}</span>
            {list.length ? <button type="button" className="qb-link" data-q="sgall">Add all</button> : null}</div>
          {list.length ? list.map(function (x) {
            var sign = x.type === 'Credit' ? -1 : 1, note = x.memo || (x.lines[0] && x.lines[0].desc) || '';
            return (
              <div key={x.id} className="qbf-sg-card"><div className="qbf-sg-type">{SGL[x.type]}</div><dl>
                <dt>Date</dt><dd>{U.fmtDate(x.date, 'mon')}</dd><dt>Total</dt><dd>{money(sign * x.total)}</dd>
                {x.type === 'Time Charge' ? <><dt>Duration</dt><dd>{hoursText(x.hours || (x.lines[0] && x.lines[0].qty) || 0)}</dd></> : null}
                {note ? <><dt>Notes</dt><dd>{note}</dd></> : null}</dl>
                <button type="button" className="qb-btn qb-btn-secondary qb-btn-sm" data-q={'sgadd:' + x.id}>Add</button></div>
            );
          }) : <p className="qbf-muted">Nothing matches this filter.</p>}</>
      );
    };
    ui.sg = content;
    ctx.redraw();
  }
  function addCharge(id) {
    var x = S.txn[id]; if (!x) return;
    trimBlank();
    chargeLines(x).forEach(function (l) { st.lines.push(l); });
    st.lines.push(blankLine());
    g.render(); ctx.f.dirty = true; renderSuggest(); refresh();
  }
  ctx.on('sgadd', addCharge);
  ctx.on('sgall', function () { suggestions().forEach(function (x) { addCharge(x.id); }); });
  ctx.on('sgclose', function () { st.sgHidden = true; renderSuggest(); });
  ctx.on('sgshow', function () { st.sgHidden = false; renderSuggest(); });

  /* collect, totals, validation, save */
  function collect() {
    var lines = st.lines.filter(function (l) { return l.item || (l.desc && String(l.desc).trim()) || num(l.amount); }).map(function (l) {
      var it = S.item[l.item], a = r2(num(l.amount));
      var x = { item: l.item || '', acct: l.acct || (it ? it.incomeAcct : (l.src ? 'a_bexp' : 'a_serv')), desc: l.desc || '', qty: l.qty === '' ? (it || a ? 1 : 0) : num(l.qty), rate: num(l.rate), amount: a, taxable: showTax && !!l.taxable };
      if (l.src) x.src = l.src;
      return x;
    });
    var t = { type: type, no: String(ctx.v('no')).trim(), date: ctx.date('date') || U.today(), cust: custC.get(), lines: lines, tags: st.tags.slice(), attachments: st.attachments.slice(), memo: ctx.v('memo') };
    if (showTax) { t.taxId = ctx.v('taxid'); var r = taxById(t.taxId); t.taxRate = r ? r.rate : 0; } else t.taxRate = 0;
    var d = showDisc ? num(ctx.v('disc')) : 0;
    if (st.discMode === '%') { t.discountPct = d; t.discountAmt = 0; } else { t.discountAmt = d; t.discountPct = 0; }
    t.taxOverride = st.editTotals && String(ctx.v('taxamt')).trim() !== '' ? num(ctx.v('taxamt')) : null;
    if (!cfg.open) t.note = ctx.v('note');
    if (cfg.terms) { t.terms = ctx.v('terms'); t.due = ctx.date('due') || U.addDays(t.date, U.termsDays(t.terms)); }
    if (cfg.email) { t.email = String(ctx.v('email')).trim(); t.cc = String(ctx.v('cc')).trim(); t.bcc = String(ctx.v('bcc')).trim(); }
    t.billTo = ctx.v('billto');
    if (cfg.ship) { t.shipTo = ctx.v('shipto'); t.shipDate = ctx.date('shipdate'); t.shipVia = ctx.v('shipvia'); }
    if (cfg.expires) t.expires = ctx.date('expires');
    if (cfg.statuses) t.status = ctx.v('status');
    if (cfg.open) t.status = t0 ? t0.status : 'Open';
    if (cfg.method) { t.method = ctx.v('method'); t.ref = String(ctx.v('ref')).trim(); }
    if (cfg.depositTo || cfg.refundFrom) t.account = ctx.v('account');
    if (cfg.refundFrom) { t.checkNo = String(ctx.v('checkno')).trim(); t.printLater = !!ctx.v('printlater'); }
    if (cfg.deposit) t.depositAmt = st.showDeposit ? r2(num(ctx.v('deposit'))) : 0;
    if (cfg.payOpts) t.payNote = ctx.v('paynote');
    if (t0 && t0.type === 'Billable Expense Charge') t.status = t0.status;
    L.totals(t);
    return t;
  }
  function balanceDue(t) {
    var applied = 0;
    if (t0 && type === 'Invoice') {
      applied = L.applied(t0.id);
      var dpp = t0.depositPayId && S.txn[t0.depositPayId];
      if (dpp) applied -= sumApplied(dpp, t0.id);
    }
    return r2(t.total - (t.depositAmt || 0) - applied);
  }
  function refresh() {
    var t = collect(), bal = balanceDue(t);
    ctx.put('sub', money(t.subtotal));
    ctx.put('disc', t.discount ? '-' + money(t.discount) : money(0));
    ctx.put('taxable', money(t.taxableSubtotal));
    ctx.put('tax', money(t.tax));
    ctx.put('total', money(t.total));
    ctx.put('bal', money(bal)); ctx.put('baldue', money(bal)); ctx.put('paid', money(t.total));
    if (cfg.refundFrom) ctx.put('acctbal', balText(ctx.v('account')));
    ctx.redraw();
    return t;
  }
  if (ctx.el('account')) ctx.el('account').addEventListener('change', refresh);
  function validate(t) {
    var errs = [];
    if (!t.cust) errs.push({ el: ctx.el('cust'), msg: 'Select a customer' });
    if (!ctx.date('date')) errs.push({ el: ctx.el('date'), msg: 'Enter a valid ' + lc(cfg.dateLbl) + ' (mm/dd/yyyy)' });
    if (cfg.terms && String(ctx.v('due')).trim() && !ctx.date('due')) errs.push({ el: ctx.el('due'), msg: 'Enter a valid due date (mm/dd/yyyy)' });
    else if (cfg.terms && t.due < t.date) errs.push({ el: ctx.el('due'), msg: 'The due date can\'t be before the ' + lc(cfg.dateLbl) });
    if (cfg.expires && t.expires && t.expires < t.date) errs.push({ el: ctx.el('expires'), msg: 'The expiration date can\'t be before the estimate date' });
    if (!t.lines.some(function (l) { return Math.abs(l.amount) > 0.004; })) errs.push({ el: g.field(0, 'item'), msg: 'Add at least one product or service with an amount' });
    if (t.total < -0.004) errs.push({ el: null, msg: 'The total can\'t be less than zero' });
    if ((cfg.depositTo || cfg.refundFrom) && !t.account) errs.push({ el: ctx.el('account'), msg: cfg.refundFrom ? 'Select the account you refunded from' : 'Select an account to deposit to' });
    if (cfg.deposit && t.depositAmt > t.total + 0.004) errs.push({ el: ctx.el('deposit'), msg: 'The deposit can\'t be more than the invoice total' });
    if (cfg.deposit && t.depositAmt < 0) errs.push({ el: ctx.el('deposit'), msg: 'The deposit can\'t be negative' });
    if (t.no.length > 21) errs.push({ el: ctx.el('no'), msg: cfg.noLbl + ' can\'t be longer than 21 characters' });
    if (t.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.email.split(/[,;]/)[0].trim())) errs.push({ el: ctx.el('email'), msg: 'Enter a valid email address' });
    return !showErrors(ctx, errs);
  }
  function syncDeposit(t) {
    var dep = r2(t.depositAmt || 0), p = t.depositPayId && S.txn[t.depositPayId];
    if (dep > 0.004) {
      if (p) { p.total = dep; p.date = t.date; p.cust = t.cust; p.applied = [{ id: t.id, amount: dep }]; }
      else {
        p = S.add({ id: U.uid('t'), type: 'Payment', no: '', date: t.date, cust: t.cust, total: dep, account: 'a_undep', method: '', memo: 'Deposit on invoice ' + t.no, lines: [], applied: [{ id: t.id, amount: dep }], isDeposit: true }, true);
        t.depositPayId = p.id;
      }
    } else if (p) { S.remove(p.id); delete t.depositPayId; }
  }
  function undo(t) {
    applyQty(t.type, t.lines, -1);
    linkSources({ id: t.id, lines: [] }, srcIds(t));
    if (t.depositPayId && S.txn[t.depositPayId]) S.remove(t.depositPayId);
    var f = t.fromId && S.txn[t.fromId];
    if (f && (f.type === 'Estimate' || f.type === 'Sales Order')) f.status = f.type === 'Estimate' ? 'Pending' : 'Open';
  }
  function save(quiet) {
    var t = collect();
    if (!validate(t)) return null;
    var isNew = !t0, target;
    if (t0) { applyQty(t0.type, st.oldLines, -1); target = assign(t0, t); }
    else { t.id = U.uid('t'); target = t; if (from && !fromCharge) t.fromId = from.id; }
    /* Core moves inventory for a newly added sale; edits only need the difference. */
    if (!isNew) applyQty(target.type, target.lines, 1);
    linkSources(target, st.oldSrc);
    if (isNew && from && (from.type === 'Estimate' || from.type === 'Sales Order')) { from.status = 'Closed'; from.convertedTo = target.id; }
    var c = S.cust[target.cust];
    if (c && ctx.el('internal')) c.notes = ctx.v('internal');
    if (cfg.deposit) syncDeposit(target);
    if (isNew) S.add(target); else S.update(target);
    if (isNew && type === 'Credit Memo' && set.autoCredits) autoApplyCredit(target);
    st.oldLines = clone(target.lines); st.oldSrc = srcIds(target);
    if (!quiet) UI.toast(label(target) + ' saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm(key, { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm(key, {}); } });
  ctx.on('send', function () {
    var t = collect(); if (!validate(t)) return;
    sendDialog(t, typeName(type), function (m) {
      var saved = save(true); if (!saved) return;
      saved.emailStatus = 'Sent'; saved.sentTo = m.to; saved.sentAt = Date.now(); saved.email = m.to; saved.cc = m.cc; saved.bcc = m.bcc;
      UI.toast(label(saved) + ' sent');
      ctx.close(true);
    });
  });
  function docOpts(t) {
    var bal = balanceDue(t);
    return { head: cfg.head, noLbl: cfg.head + ' NO.', typeLabel: typeName(type), dueText: t.due ? 'Due ' + U.fmtDate(t.due) : '', payBtn: type === 'Invoice',
      bigLbl: cfg.balance ? 'BALANCE DUE' : (cfg.paidLbl || 'TOTAL').toUpperCase(), big: cfg.balance ? bal : t.total, toLbl: type === 'Refund' || type === 'Sales Receipt' ? 'SOLD TO' : 'BILL TO' };
  }
  ctx.on('print', function () { var t = collect(); printPreview('Print preview', docView(t, docOpts(t))); });
  ctx.on('recurring', function () { var t = collect(); makeRecurring(type, S.custName(t.cust), t.total); });
  ctx.on('tab', function (i) {
    i = +i;
    if (!i) { ui.main = true; ui.pv = false; ctx.redraw(); return; }
    var t = collect(), o = docOpts(t);
    ui.pvContent = <div className="qbf-pv-wrap">{i === 1 ? emailView(t, o) : i === 2 ? payorView(t, o) : <div className="qbf-pdf">{docView(t, o)}</div>}</div>;
    ui.pvVer++; ui.main = false; ui.pv = true; ctx.redraw();
  });
  ctx.on('manage', function () {
    var m = UI.modal('Manage ' + lc(typeName(type)) + ' form', <><p className="qb-muted">Choose what shows on this form. These match the Sales form content settings.</p>
      <label className="qb-cust-row"><span>Discount</span><span className="qb-grow"></span>{UI.toggle('m_disc', set.discount !== false)}</label>
      <label className="qb-cust-row"><span>Tags</span><span className="qb-grow"></span>{UI.toggle('m_tags', set.tags !== false)}</label>
      <label className="qb-cust-row"><span>Customer payment options</span><span className="qb-grow"></span>{UI.toggle('m_pay', !ui.noPay)}</label></>, {
      buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (el) {
        set.discount = el.querySelector('[name=m_disc]').checked; set.tags = el.querySelector('[name=m_tags]').checked;
        ui.noDisc = !set.discount; ui.noTags = !set.tags;
        ui.noPay = !el.querySelector('[name=m_pay]').checked;
        ctx.redraw();
        if (!set.discount && ctx.el('disc')) { ctx.set('disc', ''); refresh(); }
        UI.toast('Form settings saved');
      }]]
    });
    return m;
  });
  ctx.on('tour', function () {
    UI.modal('Take a tour', <ol className="qbf-tour"><li><b>Add a customer.</b> Pick one from the list or add a new one. Their email and billing address fill in.</li><li><b>Set the terms and dates.</b> The due date follows the terms.</li><li><b>Add products and services.</b> Picking an item fills the description, rate and tax.</li><li><b>Check the totals.</b> Add a discount, choose the sales tax rate and see the math.</li><li><b>Review and send.</b> Preview the Email, Payor and PDF views, then send.</li></ol>, { buttons: [['Got it', 'primary']] });
  });

  /* existing documents */
  if (t0) {
    var extra = [];
    if (type === 'Invoice' && L.openBalance(t0) > 0.004) extra.push(['Receive payment', 'receive']);
    if (cfg.send) extra.push(['Send', 'send']);
    bindMore(ctx, moreItems({ copy: true, void: !cfg.open && type !== 'Estimate' && type !== 'Sales Order', extra: extra }));
    stdMore(ctx, t0, { onDelete: undo, onVoid: function (t) { undo(t); } });
    ctx.on('copy', function () { if (ctx.close()) QB.openForm(key, { copy: t0 }); });
    ctx.on('receive', function () { if (ctx.close()) QB.openForm('Receive Payment', { cust: t0.cust, invoice: t0.id }); });
    ctx.on('convert', function () { if (ctx.close()) QB.openForm('Invoice', { from: t0 }); });
    ctx.on('openpay', function (id) { if (ctx.close()) QB.openTxn(id); });
  }
  bindAttach(ctx, st.attachments);
  renderSuggest();
  refresh();
  if (!st.cust) later(function () { var ci = ctx.el('cust'); if (ci && document.activeElement === document.body) ci.focus(); });
  return ctx;
}
Object.keys(SALES).forEach(function (k) { reg(k, function (opts) { return salesForm(k, opts); }); });
reg('Charge', function (opts) { return salesForm('Delayed Charge', opts); });
reg('Credit', function (opts) { return salesForm('Delayed Credit', opts); });
reg('Billable Expense Charge', function (opts) { return salesForm('Delayed Charge', opts); });
