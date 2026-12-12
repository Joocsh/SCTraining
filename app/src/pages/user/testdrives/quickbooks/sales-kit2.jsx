/* QuickBooks Online test drive, Sales: print, send, money bars, the shared
   columns and filters, CSV, import and the small modals several pages use
   (was the rest of the shared part of QuickBooks/qbo-sales.js). */
import { Fragment } from 'react';
import { QB, U, S } from './core.js';
import { UI, on } from './ui.jsx';
import {
  CMD, ic, money, sd, today, plural, num, visible, openBal, isOpenInv, isOverdue, isOpenEst, isUnbilled, isOpenCredit, isRecentlyPaid,
  isPaidInv, stat, statusCell, actionCell, shown, custOptions, errAttrs, markErr
} from './sales-kit.jsx';

/* ───────────── print, send, reminders ───────────── */
var DOC_TITLE = { 'Invoice': 'INVOICE', 'Estimate': 'ESTIMATE', 'Sales Receipt': 'SALES RECEIPT', 'Credit Memo': 'CREDIT MEMO', 'Refund': 'REFUND RECEIPT', 'Payment': 'PAYMENT', 'Sales Order': 'SALES ORDER', 'Statement': 'STATEMENT' };
/* The printed transaction (JSX; the plain page returned the same markup as a string). */
export function docHtml(t) {
  var c = S.cust[t.cust] || {}, co = S.company || {};
  var lines;
  if (t.type === 'Payment') {
    var ap = (t.applied || []).map(function (a, i) {
      var d = S.txn[a.id]; return <tr key={i}><td>{(d ? d.type + ' #' + d.no : 'Transaction') + (a.credit ? ' (credit)' : '')}</td><td className="ta-r">{U.num(a.credit ? -a.amount : a.amount)}</td></tr>;
    });
    lines = (
      <><table className="qbs-doc-lines"><thead><tr><th>DESCRIPTION</th><th className="ta-r">AMOUNT</th></tr></thead><tbody>{ap.length ? ap : <tr><td>Payment received</td><td className="ta-r">{U.num(t.total)}</td></tr>}</tbody></table>
        <div className="qbs-doc-tot"><span>TOTAL RECEIVED</span><b>{money(t.total)}</b></div></>
    );
  } else {
    lines = (
      <><table className="qbs-doc-lines"><thead><tr><th>ACTIVITY</th><th>DESCRIPTION</th><th className="ta-r">QTY</th><th className="ta-r">RATE</th><th className="ta-r">AMOUNT</th></tr></thead><tbody>
        {(t.lines || []).map(function (l, i) {
          var it = S.item[l.item];
          return <tr key={i}><td>{it ? it.name : ''}</td><td>{l.desc || ''}</td><td className="ta-r">{l.qty != null ? num(l.qty) : ''}</td><td className="ta-r">{l.rate != null ? U.num(l.rate) : ''}</td><td className="ta-r">{U.num(l.amount)}</td></tr>;
        })}</tbody></table>
        <div className="qbs-doc-sums"><span>SUBTOTAL</span><b>{U.num(t.subtotal != null ? t.subtotal : t.total)}</b>{t.discount ? <><span>DISCOUNT</span><b>{'-' + U.num(t.discount)}</b></> : null}
          {t.tax ? <><span>TAX</span><b>{U.num(t.tax)}</b></> : null}<span>TOTAL</span><b>{U.num(t.total)}</b>
          {t.type === 'Invoice' ? <><span>PAYMENT</span><b>{U.num(t.total - openBal(t))}</b><span className="qbs-doc-due">BALANCE DUE</span><b className="qbs-doc-due">{money(openBal(t))}</b></> : null}</div></>
    );
  }
  return (
    <div className="qbs-doc"><div className="qbs-doc-top"><div><div className="qbs-doc-co">{co.name}</div><div className="qb-muted">{co.street}<br />{co.city + ', ' + co.state + ' ' + co.zip}<br />{co.email}</div></div>
      <div className="qbs-doc-title">{DOC_TITLE[t.type] || t.type.toUpperCase()}</div></div>
      <div className="qbs-doc-meta"><div><div className="qbs-doc-k">BILL TO</div>{c.first || c.last ? (c.first + ' ' + (c.last || '')).trim() : ''}{c.first ? <br /> : null}{c.company || S.custName(t.cust)}<br />{c.street || ''}{c.street ? <br /> : null}{[c.city, c.state].filter(Boolean).join(', ') + ' ' + (c.zip || '')}</div>
        <div className="qbs-doc-kv">{t.no ? <><span>{t.type === 'Estimate' ? 'ESTIMATE #' : t.type === 'Invoice' ? 'INVOICE #' : 'NO.'}</span><b>{t.no}</b></> : null}
          <span>DATE</span><b>{U.fmtDate(t.date)}</b>{t.due ? <><span>DUE DATE</span><b>{U.fmtDate(t.due)}</b></> : null}{t.terms ? <><span>TERMS</span><b>{t.terms}</b></> : null}
          {t.expires && t.type === 'Estimate' ? <><span>EXPIRATION DATE</span><b>{U.fmtDate(t.expires)}</b></> : null}</div></div>
      {lines}
      {t.memo ? <div className="qbs-doc-memo">{t.memo}</div> : null}
      {t.voided ? <div className="qbs-doc-void">VOID</div> : null}</div>
  );
}
export function printTxns(ids) {
  var ts = ids.map(function (id) { return S.txn[id]; }).filter(Boolean);
  if (!ts.length) return UI.toast('Select at least one transaction to print.', 'err');
  UI.modal(ts.length === 1 ? 'Print preview' : 'Print ' + ts.length + ' transactions', <div className="qbs-print">{ts.map(function (t, i) { return <Fragment key={i}>{docHtml(t)}</Fragment>; })}</div>, {
    wide: true, cls: 'qbs-print-modal',
    buttons: [['Close', 'secondary'], ['Print', 'primary', function () {
      ts.forEach(function (t) { t.printed = true; t.printLater = false; });
      document.body.classList.add('qbs-printing');
      try { window.print(); } catch (e) { /* as before */ }
      setTimeout(function () { document.body.classList.remove('qbs-printing'); }, 300);
      return false;
    }]]
  });
}
export function sendTxns(ids) {
  var ts = ids.map(function (id) { return S.txn[id]; }).filter(Boolean);
  if (!ts.length) return UI.toast('Select at least one transaction to send.', 'err');
  var co = S.company || {};
  function mark() { ts.forEach(function (t) { t.sent = today(); t.delivery = 'Sent'; t.sendLater = false; }); S.changed('update'); }
  if (ts.length === 1) {
    var t = ts[0], c = S.cust[t.cust] || {};
    var subj = t.type + (t.no ? ' ' + t.no : '') + ' from ' + co.name;
    var body = 'Dear ' + (c.first ? c.first + ' ' + (c.last || '') : S.custName(t.cust)).trim() + ',\n\n' +
      (t.type === 'Invoice' ? 'Here’s your invoice! We appreciate your prompt payment.' : t.type === 'Estimate' ? 'Please review the estimate below. Feel free to contact us if you have any questions. We look forward to working with you.' : 'Thank you for your business.') +
      '\n\nThanks for your business!\n' + co.name;
    UI.modal('Send ' + t.type.toLowerCase(), function (m) {
      return (
        <div className="qbs-send">
          {UI.field('To', UI.input('to', c.email || '', errAttrs(m, 'to', { placeholder: 'Separate emails with a comma' })))}
          {UI.field('Cc/Bcc', UI.input('cc', ''))}
          {UI.field('Subject', UI.input('subj', subj))}
          {UI.field('Body', <textarea className="qb-input" name="body" rows="7" defaultValue={body}></textarea>)}
          <p className="qb-muted qbs-small">This practice copy does not send email. The transaction is marked as sent.</p></div>
      );
    }, {
      buttons: [['Cancel', 'secondary'], ['Send', 'primary', function (el, close, m) {
        var to = el.querySelector('[name=to]');
        if (!/@/.test(to.value)) { markErr(m, 'to'); return false; }
        mark(); UI.toast(t.type + (t.no ? ' ' + t.no : '') + ' was sent to ' + to.value + '.');
      }]]
    });
    return;
  }
  var noMail = ts.filter(function (t) { return !(S.cust[t.cust] || {}).email; }).length;
  UI.modal('Send transactions', <><p>{'Send ' + plural(ts.length, 'transaction') + ' to your customers by email?'}</p>{noMail ? <p className="qb-muted">{plural(noMail, 'customer has', 'customers have') + ' no email address and will be skipped.'}</p> : null}</>, {
    buttons: [['Cancel', 'secondary'], ['Send', 'primary', function () {
      ts = ts.filter(function (t) { return (S.cust[t.cust] || {}).email; });
      mark(); UI.toast(plural(ts.length, 'transaction') + ' sent.');
    }]]
  });
}
export function sendReminders(ids) {
  var ts = ids.map(function (id) { return S.txn[id]; }).filter(function (t) { return t && isOverdue(t); });
  if (!ts.length) return UI.toast('Select overdue invoices to send reminders.', 'err');
  UI.modal('Send reminders', <><p>{'Send a payment reminder for ' + plural(ts.length, 'overdue invoice') + ' totaling '}<b>{money(ts.reduce(function (s, t) { return s + openBal(t); }, 0))}</b>?</p>
    {UI.field('Message', <textarea className="qb-input" rows="4" defaultValue="Just a reminder that your invoice is past due. Please pay at your earliest convenience. Thank you!"></textarea>)}</>, {
    buttons: [['Cancel', 'secondary'], ['Send reminders', 'primary', function () {
      ts.forEach(function (t) { t.reminded = today(); });
      S.changed('update');
      UI.toast('Reminders sent for ' + plural(ts.length, 'invoice') + '.');
    }]]
  });
}

/* ───────────── money bars ───────────── */
export function mbar(blocks, onKey) {
  return (
    <div className="qb-mbar qbs-mbar">{blocks.map(function (b, bi) {
      return (
        <div key={bi} className="qb-mbar-block" style={{ flex: String(b.flex || 1) }}>{b.title ? <div className="qb-mbar-title">{b.title}</div> : null}
          <div className="qb-mbar-row">{b.segs.map(function (s, si) {
            return (
              <div key={si} className={'qb-mbar-seg' + (s.cmd ? ' is-click' : '') + (onKey && s.key === onKey ? ' is-on' : '')} style={{ flex: String(s.flex || 1) }} data-qbs={s.cmd || undefined} role={s.cmd ? 'button' : undefined} tabIndex={s.cmd ? 0 : undefined}>
                <div className="qb-mbar-amt">{s.amount}</div><div className="qb-mbar-lbl">{s.label}</div><div className="qb-mbar-bar" style={{ background: s.color }}></div></div>
            );
          })}</div></div>
      );
    })}</div>
  );
}
export function flexes(vals) {
  var tot = vals.reduce(function (s, v) { return s + Math.abs(v); }, 0) || 1;
  return vals.map(function (v) { return Math.max(0.18, Math.abs(v) / tot); });
}
/* The five-segment strip on Customers & leads and Sales transactions. */
function custBarData(scope) {
  var r365 = U.range('last-365');
  var pick = function (t) { return !scope || scope.indexOf(t.cust) >= 0; };
  var est = visible(function (t) { return pick(t) && isOpenEst(t) && t.date >= r365[0]; });
  var unb = visible(function (t) { return pick(t) && isUnbilled(t) && t.date >= r365[0]; });
  var od = visible(function (t) { return pick(t) && isOverdue(t); });
  var open = visible(function (t) { return pick(t) && (isOpenInv(t) || isOpenCredit(t)); });
  var paid = visible(function (t) { return pick(t) && isRecentlyPaid(t); });
  function sum(list, f) { return U.r2(list.reduce(function (s, t) { return s + f(t); }, 0)); }
  return {
    est: { n: est.length, amt: sum(est, function (t) { return t.total; }) },
    unb: { n: unb.length, amt: sum(unb, function (t) { return t.total; }) },
    od: { n: od.length, amt: sum(od, openBal) },
    open: { n: open.length, amt: sum(open, openBal) },
    paid: { n: paid.length, amt: sum(paid, function (t) { return t.total; }) }
  };
}
export function custBar(cmdPrefix, onKey) {
  var d = custBarData();
  var f1 = flexes([d.est.amt, d.unb.amt]), f2 = flexes([d.od.amt, d.open.amt]);
  return mbar([
    { title: <><b>Unbilled</b> <span className="qb-muted">Last 365 days</span></>, flex: 2, segs: [
      { key: 'estimates', amount: money(d.est.amt), label: plural(d.est.n, 'estimate'), color: '#38a3e8', flex: f1[0], cmd: cmdPrefix + 'estimates' },
      { key: 'unbilled', amount: money(d.unb.amt), label: 'Unbilled income', color: '#8b5fc7', flex: f1[1], cmd: cmdPrefix + 'unbilled' }] },
    { title: <><b>Unpaid</b> <span className="qb-muted">Last 365 days</span></>, flex: 2, segs: [
      { key: 'overdue', amount: money(d.od.amt), label: plural(d.od.n, 'overdue invoice'), color: '#ff8000', flex: f2[0], cmd: cmdPrefix + 'overdue' },
      { key: 'opencredits', amount: money(d.open.amt), label: d.open.n + ' open invoices and credits', color: '#babec5', flex: f2[1], cmd: cmdPrefix + 'opencredits' }] },
    { title: <b>Paid</b>, flex: 1, segs: [
      { key: 'paid', amount: money(d.paid.amt), label: d.paid.n + ' recently paid', color: '#2ca01c', cmd: cmdPrefix + 'paid' }] }
  ], onKey);
}
/* Invoices strip: unpaid last 365 days and paid last 30 days. */
export function invBarData() {
  var r365 = U.range('last-365');
  var overdue = 0, notdue = 0, notDep = 0, dep = 0, nOver = 0, nDue = 0;
  visible(function (t) { return t.type === 'Invoice' && !t.voided && t.date >= r365[0]; }).forEach(function (t) {
    var ob = openBal(t); if (ob <= 0.004) return;
    if (isOverdue(t)) { overdue += ob; nOver++; } else { notdue += ob; nDue++; }
  });
  visible(function (p) { return p.type === 'Payment' && !p.voided && (function (iso) { var r = U.range('last-30'); return iso >= r[0] && iso <= r[1]; })(p.date); }).forEach(function (p) {
    var amt = (p.applied || []).reduce(function (s, a) { var d = S.txn[a.id]; return s + (!a.credit && d && d.type === 'Invoice' ? a.amount : 0); }, 0);
    if (p.account !== 'a_undep' || !!p.deposited) dep += amt; else notDep += amt;
  });
  return { overdue: U.r2(overdue), notdue: U.r2(notdue), notDep: U.r2(notDep), dep: U.r2(dep), nOver: nOver, nDue: nDue };
}

/* Shared transaction-list columns (Sales transactions, customer page). */
export function txnRow(t) {
  return { id: t.id, t: t, date: t.date, type: t.type, no: t.no || '', cust: S.custName(t.cust), memo: t.memo || '', amount: shown(t), status: stat(t).text, created: t.created };
}
export function txnCols() {
  return [
    { key: 'date', label: 'Date', render: function (r) { return sd(r.date); } },
    { key: 'type', label: 'Type' },
    { key: 'no', label: 'No.' },
    { key: 'cust', label: 'Customer', render: function (r) { return r.cust; } },
    { key: 'memo', label: 'Memo', render: function (r) { return <span className="qbs-memo">{r.memo}</span>; } },
    { key: 'amount', label: 'Amount', align: 'right', render: function (r) { return U.num(r.amount); } },
    { key: 'status', label: 'Status', render: function (r) { return statusCell(r.t); } },
    { key: 'action', label: 'Action', sort: false, cls: 'qbs-col-act', render: function (r) { return actionCell(r.t); } }
  ];
}
export function totalRow(rows, checkCol) {
  var tot = U.r2(rows.reduce(function (s, r) { return s + (r.t.type === 'Payment' ? -(r.t.total || 0) : shown(r.t)); }, 0));
  return <tr>{checkCol ? <td></td> : null}<td colSpan="5">Total</td><td className="ta-r">{U.num(tot)}</td><td colSpan="2"></td></tr>;
}
export var TYPE_FILTERS = [['all', 'All transactions'], ['invoices', 'All invoices'], ['open', 'Open invoices'], ['overdue', 'Overdue invoices'], ['estimates', 'Open estimates'],
  ['credit', 'Credit memos'], ['receipts', 'Sales receipts'], ['unbilled', 'Unbilled income'], ['paid', 'Recently paid'], ['money', 'Money received'], ['opencredits', 'Open invoices and credits'], ['statements', 'Statements']];
export function typePred(k) {
  return {
    invoices: function (t) { return t.type === 'Invoice'; }, open: isOpenInv, overdue: isOverdue, estimates: isOpenEst,
    credit: function (t) { return t.type === 'Credit Memo'; }, receipts: function (t) { return t.type === 'Sales Receipt'; },
    unbilled: isUnbilled, paid: isRecentlyPaid, money: function (t) { return t.type === 'Payment' || t.type === 'Sales Receipt'; },
    opencredits: function (t) { return isOpenInv(t) || isOpenCredit(t); }, statements: function (t) { return t.type === 'Statement'; }
  }[k] || function () { return true; };
}
export var STATUS_FILTERS = [['all', 'All statuses'], ['open', 'Open'], ['overdue', 'Overdue'], ['paid', 'Paid'], ['deposited', 'Deposited'], ['Pending', 'Pending'], ['Accepted', 'Accepted'],
  ['Closed', 'Closed'], ['Converted', 'Converted'], ['Rejected', 'Rejected'], ['Applied', 'Applied'], ['Unapplied', 'Unapplied'], ['Voided', 'Voided']];
export function statusPred(k) {
  if (!k || k === 'all') return function () { return true; };
  return function (t) {
    var s = stat(t);
    if (k === 'open') return ['due', 'overdue', 'open'].indexOf(s.tone) >= 0 && s.text !== 'Rejected' && s.text !== 'Unapplied';
    if (k === 'overdue') return s.tone === 'overdue';
    if (k === 'paid') return s.tone === 'paid' || s.tone === 'deposited';
    if (k === 'deposited') return s.tone === 'deposited';
    return s.text === k;
  };
}
export { isPaidInv };

/* CSV helpers for Export / Import. */
export function downloadCsv(name, rows) {
  var csv = rows.map(function (r) {
    return r.map(function (v) { v = v == null ? '' : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',');
  }).join('\r\n');
  try {
    var blob = new Blob([csv], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    UI.toast(name + ' is ready.');
  } catch (e) { UI.toast('Export is not available in this browser.', 'err'); }
}
function parseCsv(text) {
  var rows = [], row = [], cur = '', q = false;
  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(function (c) { return c.trim(); })) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some(function (c) { return c.trim(); })) rows.push(row);
  return rows;
}
export function importModal(kind) {
  var isItems = kind === 'items';
  var cols = isItems ? ['Name', 'Sales description', 'Type', 'Price', 'Cost', 'SKU', 'Category', 'Qty on hand'] : ['Name', 'Company', 'Email', 'Phone', 'Street', 'City', 'State', 'Zip'];
  var parsed = null;
  var onFile = function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      var rows = parseCsv(String(rd.result || ''));
      var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
      parsed = rows.map(function (r) { var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || '').trim(); }); return o; }).filter(function (o) { return o.name; });
      m.st.msg = f.name + ': ' + plural(parsed.length, 'row') + ' ready to import.';
      m.st.step2 = true; m.redraw();
    };
    rd.readAsText(f);
  };
  var m = UI.modal(isItems ? 'Import products and services' : 'Import customers', function (m) {
    return (
      <div className="qbs-import"><ol className="qbs-steps"><li className="on">Upload</li><li className={m.st.step2 ? 'on' : undefined}>Map data</li><li>Import</li></ol>
        <p>Select a CSV file with a header row. These columns are read:</p><p className="qbs-cols">{cols.join(' · ')}</p>
        <label className="qbs-drop">{ic('upload')}<span>Drag and drop or <u>select a file</u></span><small className="qb-muted">CSV, up to 2 MB</small><input type="file" accept=".csv,text/csv" hidden ref={on({ change: onFile })} /></label>
        <div className="qbs-import-msg qb-muted">{m.st.msg || ''}</div></div>
    );
  }, {
    buttons: [['Cancel', 'secondary'], ['Import', 'primary', function () {
      if (!parsed || !parsed.length) { m.st.msg = 'Choose a CSV file first.'; m.redraw(); return false; }
      var n = isItems ? importItems(parsed) : importCustomers(parsed);
      UI.toast(plural(n, isItems ? 'product or service' : 'customer', isItems ? 'products and services' : 'customers') + ' imported.');
    }]]
  });
}
function importCustomers(rows) {
  var n = 0;
  rows.forEach(function (o) {
    if (S.customers.some(function (c) { return c.name.toLowerCase() === o.name.toLowerCase(); })) return;
    var c = { id: U.uid('c'), name: o.name, company: o.company || '', parent: null, phone: o.phone || '', email: o.email || '', street: o.street || '', city: o.city || '', state: o.state || '', zip: o.zip || '', first: '', last: '', active: true, notes: '', terms: 'Net 30', taxable: true, type: '' };
    S.customers.push(c); S.cust[c.id] = c; n++;
  });
  if (n) S.changed('customer');
  return n;
}
function importItems(rows) {
  var n = 0;
  rows.forEach(function (o) {
    if (S.items.some(function (i) { return i.name.toLowerCase() === o.name.toLowerCase(); })) return;
    var ty = /inv/i.test(o.type) ? 'Inventory' : /non/i.test(o.type) ? 'Non-inventory' : /bundle/i.test(o.type) ? 'Bundle' : 'Service';
    var it = { id: U.uid('i'), name: o.name, desc: o['sales description'] || o.description || '', category: o.category || '', sku: o.sku || '', type: ty, price: U.parseMoney(o.price), cost: U.parseMoney(o.cost),
      qty: ty === 'Inventory' ? U.parseMoney(o['qty on hand']) : null, incomeAcct: ty === 'Inventory' ? 'a_sop' : 'a_serv', expenseAcct: ty === 'Inventory' ? 'a_cogs' : null, taxable: true, active: true, reorder: null, purchDesc: '' };
    S.items.push(it); S.item[it.id] = it; n++;
  });
  if (n) S.changed('item');
  return n;
}

/* Small modals reused by several pages. */
export function paymentLinkModal() {
  var m = UI.modal('Create payment link', function (m) {
    var lk = m.st.link;
    return (
      <div className="qbs-send">{UI.field('Customer (optional)', UI.select('cust', custOptions('No customer'), ''))}
        {UI.field('Amount', UI.input('amt', '', errAttrs(m, 'amt', { placeholder: '$0.00', inputMode: 'decimal' })))}{UI.field('What is this payment for?', UI.input('desc', '', { placeholder: 'Description' }))}
        <div className="qbs-link-out" hidden={lk ? undefined : true}>{lk ? <Fragment key={lk.n}><div className="qb-label">{'Payment link for ' + money(lk.v)}</div><div className="qbs-link-box"><input className="qb-input" readOnly defaultValue={'https://pay.practice.test/link/' + lk.code} /><button type="button" className="qb-btn qb-btn-secondary qb-btn-sm" data-copy="" onClick={function (e) { var i = e.currentTarget.parentNode.querySelector('input'); i.select(); try { document.execCommand('copy'); } catch (er) { /* as before */ } UI.toast('Link copied.'); }}>Copy link</button></div></Fragment> : null}</div></div>
    );
  }, {
    buttons: [['Close', 'secondary'], ['Create link', 'primary', function (box, close, m) {
      var a = box.querySelector('[name=amt]'), v = U.parseMoney(a.value);
      if (!(v > 0)) { markErr(m, 'amt'); return false; }
      var code = Math.random().toString(36).slice(2, 10);
      m.st.link = { n: (m.st.link ? m.st.link.n : 0) + 1, v: v, code: code };
      m.redraw();
      return false;
    }]]
  });
  return m;
}
export function newRecurring(preset) {
  if (QB.forms['Recurring payment']) return QB.openForm('Recurring payment', preset || {});
  var m = UI.modal('Create recurring payment', function (m) {
    return (
      <div className="qbs-send">
        {UI.field('Template name', UI.input('name', '', errAttrs(m, 'name')))}
        {UI.field('Type', UI.select('type', ['Invoice', 'Sales Receipt', 'Estimate', 'Credit Memo', 'Delayed Charge'], 'Invoice'))}
        {UI.field('Customer', UI.select('cust', custOptions('Choose a customer'), preset && preset.cust || '', m.st.err && m.st.err.cust ? { className: 'is-err' } : undefined))}
        {UI.field('Schedule', UI.select('txnType', ['Scheduled', 'Reminder', 'Unscheduled'], 'Scheduled'))}
        {UI.field('Interval', UI.select('interval', ['Every Week', 'Every 2 Weeks', 'Every Month', 'Every 3 Months', 'Every Year'], 'Every Month'))}
        {UI.field('Start date', UI.dateInput('start', U.addDays(today(), 7)))}
        {UI.field('Amount', UI.input('amt', '', { placeholder: '$0.00' }))}</div>
    );
  }, {
    buttons: [['Cancel', 'secondary'], ['Save template', 'primary', function (box, close, m) {
      function v(n) { return box.querySelector('[name=' + n + ']').value; }
      var name = box.querySelector('[name=name]'), cust = v('cust');
      if (!name.value.trim()) { markErr(m, 'name'); return false; }
      if (!cust) { markErr(m, 'cust'); return false; }
      var ty = v('txnType');
      S.recurring.push({ name: name.value.trim(), type: v('type'), txnType: ty, interval: ty === 'Unscheduled' ? '' : v('interval'), prev: '', next: ty === 'Unscheduled' ? '' : (U.parseDate(v('start')) || today()), payee: S.custName(cust), cust: cust, amount: U.parseMoney(v('amt')) });
      S.changed('recurring');
      UI.toast('Recurring template saved.');
    }]]
  });
  return m;
}
export function editRecurring(r) {
  UI.modal('Edit recurring template', <div className="qbs-send">{UI.field('Template name', UI.input('name', r.name))}
    {UI.field('Schedule', UI.select('txnType', ['Scheduled', 'Reminder', 'Unscheduled'], r.txnType))}
    {UI.field('Interval', UI.select('interval', ['Every Week', 'Every 2 Weeks', 'Every Month', 'Every 3 Months', 'Every Year'], r.interval || 'Every Month'))}
    {UI.field('Next date', UI.dateInput('next', r.next))}{UI.field('Amount', UI.input('amt', U.num(r.amount)))}</div>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (box) {
      function v(n) { return box.querySelector('[name=' + n + ']').value; }
      if (!v('name').trim()) return false;
      r.name = v('name').trim(); r.txnType = v('txnType'); r.interval = r.txnType === 'Unscheduled' ? '' : v('interval');
      r.next = r.txnType === 'Unscheduled' ? '' : (U.parseDate(v('next')) || r.next); r.amount = U.parseMoney(v('amt'));
      S.changed('recurring'); UI.toast('Template saved.');
    }]]
  });
}
export function stepInterval(iso, interval) {
  if (!iso) return iso;
  var map = { 'Every Day': ['d', 1], 'Every Week': ['d', 7], 'Every 2 Weeks': ['d', 14], 'Every Month': ['m', 1], 'Every 3 Months': ['m', 3], 'Every 6 Months': ['m', 6], 'Every Year': ['m', 12] };
  var s = map[interval] || ['m', 1];
  return s[0] === 'd' ? U.addDays(iso, s[1]) : U.addMonths(iso, s[1]);
}
export function custByName(name) { return S.customers.filter(function (c) { return S.custName(c.id) === name || c.name === name; })[0]; }

export function createPills(list, expanded, toggleCmd) {
  return (
    <div className="qbs-create"><div className="qbs-create-h">Create actions</div><div className="qbs-pills">{list.filter(function (p) { return expanded || !p[2]; }).map(function (p, i) {
      return <button key={i} type="button" className="qbs-pill" data-qbs={p[1]}>{ic('plusCircle')}<span>{p[0]}</span></button>;
    })}<button type="button" className="qbs-pill qbs-pill-more" data-qbs={toggleCmd}><span>{expanded ? 'Show less' : 'Show all'}</span>{ic(expanded ? 'caretUp' : 'caretDown')}</button></div></div>
  );
}

CMD.importcust = function () { importModal('customers'); };
CMD.paylink = function () { paymentLinkModal(); };
CMD.recurnew = function () { newRecurring(); };
CMD.print = function (a) { printTxns([a[0]]); };
CMD.send = function (a) { sendTxns([a[0]]); };
