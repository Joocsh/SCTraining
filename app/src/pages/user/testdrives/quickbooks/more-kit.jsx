/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the rest of the apps and the gear-menu
   pages (was QuickBooks/qbo-more.js, prefix qbm-). This part holds the
   view state shared by all of them, the qbm:* action registry and the
   small markup helpers; the pages are in more-*.jsx.
   Numbers are computed live from QB.store / QB.ledger.
   ══════════════════════════════════════════════════════════ */
import { QB, U, S, L } from './core.js';
import { UI } from './ui.jsx';

export const ic = UI.icon;
export const money = U.money;

/* View state kept across re-renders (re-render happens after every store change).
   One object for the whole page; a fresh page load starts it over. */
export const V = {};
export const ACT = {};
export const K = QB._qbm = { V: V, ACT: ACT };
QB.onReset(function () {
  Object.keys(V).forEach(function (k) { delete V[k]; });
  Object.assign(V, {
    timeLaunched: false, timeRange: 'all', weekOffset: 0, shifts: [], labels: [], poStatus: 'all', empFilter: 'active',
    taxSetup: false, taxTab: 'returns', taxReturn: null, taxFreq: { ca: 'Quarterly', az: 'Quarterly' },
    btPaid: {}, tsRange: 'this-year-to-date', tsOpen: {}, campaigns: [],
    /* part B */
    setEdit: null, umTab: 'users', firms: [], designer: null, files: [], rcType: 'pl', rcAcct: null, rcRange: 'this-year',
    exTab: 'reports', exRange: 'this-year-to-date', auUser: '', auRange: 'all', auEvent: '',
    styles: [{ id: 'st_std', name: 'Standard', forms: 'Invoices, Estimates, Sales receipts', template: 'airy', color: '#2ca01c', font: 'Helvetica', size: '10', logo: true, logoPos: 'left', isDefault: true }]
  });
  QB.attachments = V.files;
});
QB.on('qbm', function (arg, el) {
  var p = arg.split(':'), f = ACT[p[0]];
  if (f) return f(p.slice(1), el);
  console.warn('No qbm action', arg);
});

/* ───────── helpers ───────── */
export function head(title, actions, opts) { opts = Object.assign({}, opts || {}); opts.actions = actions || null; return UI.pageHead(title, opts); }
export function changed(why) { S.changed(why || 'more'); }
export function empty(o) {
  return (
    <div className={'qbm-empty' + (o.cls ? ' ' + o.cls : '')}><div className="qbm-empty-art">{o.art || QB.art('empty')}</div><h2>{o.title}</h2>{o.text ? <p>{o.text}</p> : null}<div className="qbm-empty-acts">{o.actions || null}</div></div>
  );
}
export function card(title, body, opts) {
  opts = opts || {};
  return <section className={'qbm-card' + (opts.cls ? ' ' + opts.cls : '')}>{title ? <div className="qbm-card-head"><h3>{title}</h3><span className="qb-grow"></span>{opts.right || null}</div> : null}{body}</section>;
}
export function pills(list) {
  return <div className="qbm-create"><h2>Create actions</h2><div className="qbm-pills">{list.map(function (c, i) { return <button key={i} type="button" className={'qbm-pill' + (c[2] ? ' qbm-pill-all' : '')} data-act={c[1]}>{c[0]}</button>; })}</div></div>;
}
/* cols: [[label, right]]; rows: arrays of cells (text or JSX) */
export function miniTable(cols, rows, emptyText) {
  return (
    <table className="qbm-mini"><thead><tr>{cols.map(function (c, i) { return <th key={i} className={c[1] ? 'ta-r' : undefined}>{c[0]}</th>; })}</tr></thead><tbody>
      {rows.length ? rows.map(function (r, ri) { return <tr key={ri}>{r.map(function (v, i) { return <td key={i} className={cols[i] && cols[i][1] ? 'ta-r' : undefined}>{v}</td>; })}</tr>; }) :
        <tr><td colSpan={cols.length} className="qbm-mini-empty">{emptyText || 'Data appears once it\'s available.'}</td></tr>}</tbody></table>
  );
}
export function plTotals(from, to) {
  var inc = 0, cogs = 0, exp = 0, oinc = 0, oexp = 0;
  S.accounts.forEach(function (a) {
    if (a.parent) return;
    var b = 0;
    if (['Income', 'Other Income', 'Cost of Goods Sold', 'Expenses', 'Other Expense'].indexOf(a.type) < 0) return;
    b = L.balance(a.id, { from: from, to: to });
    if (a.type === 'Income') inc += b; else if (a.type === 'Other Income') oinc += b;
    else if (a.type === 'Cost of Goods Sold') cogs += b; else if (a.type === 'Expenses') exp += b; else oexp += b;
  });
  return { inc: U.r2(inc), cogs: U.r2(cogs), exp: U.r2(exp), oinc: U.r2(oinc), oexp: U.r2(oexp), net: U.r2(inc + oinc - cogs - exp - oexp) };
}
export function hoursOf(t) { return +(t.hours || (t.lines && t.lines[0] && t.lines[0].qty) || 0); }
export function hm(h) { var m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
export function itemLabel(it) { return it ? (it.category ? it.category + ':' : '') + it.name : 'Not specified'; }
export function openFormOr(type, opts, fallback) {
  if (QB.forms[type] || !fallback) return QB.openForm(type, opts);
  return fallback(opts || {});
}
export function custOptions(blank) {
  return (blank ? [['', blank]] : []).concat(QB.lists.customers().map(function (c) { return [c.value, (c.depth ? '— ' : '') + c.label]; }));
}
export function err(inp, on) { if (inp) inp.classList.toggle('is-err', !!on); return !on; }
export function val(root, name) { var e = root.querySelector('[name="' + name + '"]'); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; }
K.head = head; K.changed = changed; K.empty = empty; K.card = card; K.miniTable = miniTable; K.plTotals = plTotals; K.val = val; K.err = err; K.openFormOr = openFormOr; K.custOptions = custOptions;
