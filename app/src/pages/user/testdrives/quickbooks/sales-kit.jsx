/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Sales & Get Paid + Customer Hub, the
   shared part (was the first half of QuickBooks/qbo-sales.js).
   Everything is computed from QB.store through QB.ledger, so a saved
   form re-renders these pages with fresh numbers.

   A sales view is drawn the way the plain page drew it: its draw() made
   the whole page again (here: k.draw(), a new version of the content)
   and its list() only the table (here: a Region drawn again on its own).
   The listeners the plain view added to its page element are added to
   the same element (usePageListen).
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useReducer, useRef } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, on, now } from './ui.jsx';

/* ───────────── helpers ───────────── */
export var ST;
var pending, watching;
QB.onReset(function () { ST = {}; if (QB.sales) QB.sales.state = ST; pending = null; watching = false; });
export function state(k, def) { if (!ST[k]) ST[k] = def; return ST[k]; }
export function money(n) { return U.money(n); }
export function sd(iso) { return iso ? U.fmtDate(iso, 'short') : ''; }
export function today() { return U.today(); }
export function ic(n, c) { return UI.icon(n, c); }
export function inRange(iso, key) { if (!key || key === 'all') return true; var r = U.range(key); return iso >= r[0] && iso <= r[1]; }
export function visible(pred) { return S.txns.filter(function (t) { return !t.hidden && (!pred || pred(t)); }); }
export function byName(a, b) { return String(a.name).toLowerCase().localeCompare(String(b.name).toLowerCase()); }
export function byDateDesc(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.created || 0) - (a.created || 0); }
export function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
export function num(v) { v = +v || 0; return String(U.r2(v)); }

export var LIST_TYPES = ['Invoice', 'Payment', 'Sales Receipt', 'Credit Memo', 'Refund', 'Estimate', 'Charge', 'Credit', 'Time Charge', 'Time Activity', 'Billable Expense Charge', 'Statement', 'Sales Order', 'Delayed Charge', 'Delayed Credit'];
export var UNBILLED = ['Time Charge', 'Time Activity', 'Charge', 'Billable Expense Charge', 'Delayed Charge'];
var NEG = ['Credit Memo', 'Refund', 'Credit', 'Delayed Credit'];
var FORM_OF = { 'Payment': 'Receive Payment', 'Charge': 'Delayed Charge', 'Credit': 'Delayed Credit', 'Time Charge': 'Single time activity', 'Time Activity': 'Single time activity', 'Billable Expense Charge': 'Delayed Charge' };
export var RECUR_SALES = ['Invoice', 'Sales Receipt', 'Estimate', 'Credit Memo', 'Refund', 'Delayed Charge', 'Delayed Credit', 'Charge', 'Credit'];

/* Amount as the lists show it, and as their total adds it up
   (payments show positive but reduce the total, credits are negative). */
export function shown(t) { return NEG.indexOf(t.type) >= 0 ? -Math.abs(t.total || 0) : (t.total || 0); }
function counted(t) { return t.type === 'Payment' ? -(t.total || 0) : shown(t); }
export function stat(t) {
  if (t.voided) return { text: 'Voided', tone: 'closed' };
  var s = L.status(t);
  if (s && s.text) return s;
  if (t.type === 'Sales Order') return { text: t.status || 'Open', tone: t.status === 'Closed' ? 'closed' : 'open' };
  if (t.type === 'Time Activity' || t.type === 'Delayed Charge' || t.type === 'Delayed Credit') return { text: t.status || 'Open', tone: (t.status || 'Open') === 'Open' ? 'open' : 'closed' };
  return { text: '', tone: '' };
}
export function statusCell(t) { return UI.statusHtml(stat(t)); }
export function openBal(t) { return t.voided ? 0 : L.openBalance(t); }
export function isOpenInv(t) { return t.type === 'Invoice' && openBal(t) > 0.004; }
export function isOverdue(t) { return isOpenInv(t) && !!t.due && t.due < today(); }
export function isUnbilled(t) { return UNBILLED.indexOf(t.type) >= 0 && !t.voided && (t.status || 'Open') === 'Open' && t.billable !== false; }
export function estStatus(t) { return t.status || 'Pending'; }
export function isOpenEst(t) { return t.type === 'Estimate' && !t.voided && (estStatus(t) === 'Pending' || estStatus(t) === 'Accepted'); }
export function isOpenCredit(t) { return (t.type === 'Credit Memo' || t.type === 'Payment') && !t.voided && L.openBalance(t) < -0.004; }
function invPayments(inv) {
  return S.txns.filter(function (p) { return p.type === 'Payment' && (p.applied || []).some(function (a) { return a.id === inv.id && a.amount > 0 && !a.credit; }); });
}
function lastPaid(inv) { var ds = invPayments(inv).map(function (p) { return p.date; }).sort(); return ds[ds.length - 1] || ''; }
export function isPaidInv(t) { return t.type === 'Invoice' && !t.voided && t.total > 0 && openBal(t) <= 0.004; }
export function isRecentlyPaid(t) {
  if (t.voided) return false;
  if (t.type === 'Sales Receipt') return inRange(t.date, 'last-30');
  if (isPaidInv(t)) { var lp = lastPaid(t); return !!lp && inRange(lp, 'last-30'); }
  return false;
}
function payDeposited(p) { return p.account !== 'a_undep' || !!p.deposited; }
export function custIds(id) {
  var ids = [id];
  (function add(pid) { S.customers.forEach(function (c) { if (c.parent === pid) { ids.push(c.id); add(c.id); } }); })(id);
  return ids;
}
export function custBal(c) { return c.parent && !S.customers.some(function (x) { return x.parent === c.id; }) ? L.custBalance(c.id, false) : L.custBalance(c.id, true); }
export function addr(c) {
  if (!c) return '';
  var l2 = [c.city, [c.state, c.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return [c.street, l2].filter(Boolean).join(', ');
}
export function custOptions(all) {
  var out = [['', all || 'All customers']];
  QB.lists.customers().forEach(function (o) { out.push([o.value, (o.depth ? '   ' : '') + o.label]); });
  return out;
}
/* Apply route params only when the hash changed, so a re-render after a
   save does not undo filters the user picked by hand. */
export function takeParams(s, params, keys) {
  var sig = JSON.stringify(params || {});
  if (s._sig === sig) return false;
  s._sig = sig;
  keys.forEach(function (k) { if (params[k] != null && params[k] !== '') s[k] = params[k]; });
  return true;
}
/* the table's kept state (the plain page put it on the box as _qbt) */
export function seedTable(s, def) {
  s.tbl = s.tbl || { sortKey: def.sortKey, sortDir: def.sortDir || 'asc', page: 0, checked: {} };
  return s.tbl;
}

/* ───────────── a view's drawing ─────────────
   k: the view's own object, made once when the page is drawn:
   k.draw() draws the content again, k.region(name) one Region of it,
   k.handle the table's handle (redraw, state, checked). */
export function useCtl(setup) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const ref = useRef(null);
  if (!ref.current) {
    var k = { ver: 0, regions: {}, handle: {}, listen: null };
    k.bump = bump;
    k.draw = function () { k.ver++; now(k.bump); };
    k.region = function (name) { var b = k.regions[name]; if (b) now(b); };
    ref.current = k;
    setup(k);
  }
  return ref.current;
}
/* the content, made again for each version (as the page's innerHTML was) */
export function Drawn({ k }) {
  const memo = useRef({ ver: -1, el: null });
  if (memo.current.ver !== k.ver) memo.current = { ver: k.ver, el: k.view() };
  return <Fragment key={k.ver}>{memo.current.el}</Fragment>;
}
/* a part drawn again on its own (the plain page's list()) */
export function Region({ k, name, render }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  k.regions[name] = bump;
  return render();
}
/* listeners on the page element: k.listen = [[type, fn, capture]] */
export function usePageListen(k) {
  useLayoutEffect(() => {
    var main = document.getElementById('qbMain'), el = main && main.firstElementChild;
    if (!el || !k.listen) return;
    k.el = el;
    k.listen.forEach(function (l) { el.addEventListener(l[0], l[1], !!l[2]); });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}
/* An input's classes: is-err once the plain page marked it. */
export function errAttrs(m, name, attrs) {
  var err = m && m.st.err && m.st.err[name];
  return Object.assign({}, attrs || {}, err ? { className: (attrs && attrs.className ? attrs.className : 'qb-input') + ' is-err' } : {});
}
export function markErr(m, name) { m.st.err = m.st.err || {}; m.st.err[name] = true; m.redraw(); }

/* ───────────── commands ─────────────
   Elements inside our pages carry data-qbs="cmd:arg:arg". Views pass a
   local command map; global ones live in CMD and are also reachable
   from menus through QB.act('qbs:cmd:arg'). */
export var CMD = {};
export function run(str, anchor, local) {
  var p = String(str || '').split(':'), c = p.shift();
  if (local && local[c]) return local[c](p, anchor);
  if (CMD[c]) return CMD[c](p, anchor);
  if (window.console) console.warn('qbs: no command', str);
}
QB.on('qbs', function (arg, el) { run(arg, el, null); });
/* the click listener the plain view added to its page element */
export function wire(k, local) {
  var fn = function (e) {
    var el = k.el;
    var b = e.target.closest('[data-qbs]');
    if (!b || !el.contains(b)) return;
    if (b.tagName === 'INPUT' || b.tagName === 'SELECT' || b.tagName === 'LABEL') return;
    e.preventDefault();
    run(b.getAttribute('data-qbs'), b, local);
  };
  return ['click', fn];
}
/* Popover menu. items: [label, cmdString | fn, disabled] | {sep} | {head}.
   Opened on the next tick so the shell's outside-click closer does not
   swallow it. */
export function popMenu(anchor, items, opts) {
  var list = [];
  items.forEach(function (it, i) {
    if (!it) return;
    if (it.sep || it.head) list.push(it); else list.push({ label: it[0], act: 'm' + i, disabled: !!it[2] });
  });
  setTimeout(function () {
    UI.menu(anchor, list, {
      alignLeft: opts && opts.left, cls: opts && opts.cls,
      onPick: function (k) { var it = items[+k.slice(1)]; if (!it) return; if (typeof it[1] === 'function') it[1](); else run(it[1], anchor); }
    });
  }, 0);
}
export function split(label, mainCmd, caretCmd, kind) {
  kind = kind || 'primary';
  return <span className={'qb-split qb-split-' + kind}><button type="button" className={'qb-btn qb-btn-' + kind} data-qbs={mainCmd}>{label}</button><button type="button" className={'qb-btn qb-btn-' + kind + ' qb-split-caret'} data-qbs={caretCmd} aria-label="More options">{ic('caretDown')}</button></span>;
}
export function btn(label, cmd, kind, cls, icon) {
  return <button type="button" className={'qb-btn qb-btn-' + (kind || 'secondary') + (cls ? ' ' + cls : '')} data-qbs={cmd}>{icon ? ic(icon) : null}<span>{label}</span></button>;
}
export function ddBtn(label, cmd, kind) {
  return <button type="button" className={'qb-btn qb-btn-' + (kind || 'tertiary') + ' qbs-dd'} data-qbs={cmd}><span>{label}</span>{ic('caretDown')}</button>;
}
export function lnk(label, cmd, cls) { return <button type="button" className={'qb-link' + (cls ? ' ' + cls : '')} data-qbs={cmd}>{label}</button>; }
export function iconBtn(icon, cmd, label) { return <button type="button" className="qb-icon-btn" data-qbs={cmd} aria-label={label} title={label}>{ic(icon)}</button>; }
export function sel(name, options, value, label) {
  var h = UI.select(name, options, value, { 'data-f': name });
  return label ? <label className="qb-field qbs-fld"><span className="qb-label">{label}</span>{h}</label> : h;
}
export function feedback() { return UI.feedbackLink ? UI.feedbackLink() : null; }
/* the act-caret button of the row action cells */
export function caretBtn(cmd, label) { return <button type="button" className="qb-act-caret" data-qbs={cmd} aria-label={label}>{ic('caretDown')}</button>; }
export function sep() { return <span className="qb-sep">|</span>; }

CMD.open = function (a) { QB.openTxn(a[0]); };
CMD.form = function (a) { var o = {}; if (a[1]) o.cust = a[1]; QB.openForm(a[0], o); };
CMD.nav = function (a) {
  var p = {};
  for (var i = 1; i < a.length; i++) { var kv = a[i].split('='); if (kv[0]) p[kv[0]] = kv[1] || ''; }
  QB.go(a[0], p);
};
CMD.cust = function (a) { QB.go('customerdetail', { id: a[0] }); };
CMD.recv = function (a) { var t = S.txn[a[0]]; if (t) QB.openForm('Receive Payment', { cust: t.cust, invoice: t.id }); };
CMD.recvc = function (a) { QB.openForm('Receive Payment', { cust: a[0] }); };
CMD.toinv = function (a) { toInvoice(S.txn[a[0]]); };
CMD.txnmenu = function (a, el) { txnMenu(S.txn[a[0]], el); };
CMD.custmenu = function (a, el) { custMenu(S.cust[a[0]], el); };
CMD.copy = function (a) { copyTxn(S.txn[a[0]]); };
CMD.void = function (a) { voidTxn(S.txn[a[0]]); };
CMD.del = function (a) { deleteTxn(S.txn[a[0]]); };
CMD.custedit = function (a) { QB.openForm('Customer', { customer: S.cust[a[0]] }); };
CMD.newcust = function () { QB.openForm('Customer', {}); };
CMD.itemedit = function (a) { QB.openForm('Product/Service', { item: S.item[a[0]] }); };
/* CMD.print, send, importcust, paylink, recurnew: in sales-kit2.jsx; CMD.itemmenu: with the products page */
CMD.newitem = function (a) { QB.openForm('Product/Service', a[0] ? { type: a[0] } : {}); };
CMD.estmenu = function (a, el) { estMenu(S.txn[a[0]], el); };
CMD.toast = function (a) { UI.toast(a.join(':')); };

/* Estimate / charge -> invoice. The Invoice form owns opts.from; as a
   safety net we close the source once an invoice for that customer lands. */
function toInvoice(t) {
  if (!t) return;
  var ids = custIds(t.cust);
  pending = { src: t.id, ids: ids, before: S.txns.filter(function (x) { return x.type === 'Invoice' && ids.indexOf(x.cust) >= 0; }).length, status: t.type === 'Estimate' || t.type === 'Sales Order' ? 'Closed' : 'Converted' };
  watchForms();
  QB.openForm('Invoice', { from: t, cust: t.cust });
  if (typeof document !== 'undefined' && document.querySelector && !document.querySelector('.qb-form-ov')) pending = null;
}
S.on(function () {
  if (!pending) return;
  var p = pending;
  var n = S.txns.filter(function (x) { return x.type === 'Invoice' && p.ids.indexOf(x.cust) >= 0; }).length;
  if (n > p.before) {
    var src = S.txn[p.src];
    if (src && (src.type === 'Estimate' ? isOpenEst(src) : (src.status || 'Open') === 'Open' && !src.voided)) src.status = p.status;
    pending = null;
  }
});
function watchForms() {
  if (watching || typeof MutationObserver === 'undefined') return;
  var layer = document.getElementById('qbLayer'); if (!layer) return;
  watching = true;
  new MutationObserver(function () {
    if (!pending || document.querySelector('.qb-form-ov')) return;
    setTimeout(function () { if (!document.querySelector('.qb-form-ov')) pending = null; }, 120);
  }).observe(layer, { childList: true });
}

function formName(t) { return FORM_OF[t.type] || t.type; }
function copyTxn(t) {
  if (!t) return;
  QB.openForm(formName(t), { from: t, copy: true, cust: t.cust });
}
function voidTxn(t) {
  if (!t) return;
  UI.confirm('Void ' + t.type.toLowerCase() + (t.no ? ' ' + t.no : ''), 'Are you sure you want to void this? The amount goes to zero and the transaction stays on your records marked Voided.', 'Yes, void it', function () {
    t.voided = true;
    t.memo = 'Voided' + (t.memo ? ': ' + t.memo : '');
    (t.lines || []).forEach(function (l) { l.qty = 0; l.amount = 0; });
    t.discountAmt = 0; t.discountPct = 0; t.shipping = 0; t.taxOverride = null;
    if (t.lines && t.lines.length) L.totals(t); else t.total = 0;
    t.total = 0; t.tax = 0;
    t.applied = [];
    S.txns.forEach(function (o) { if (o !== t && o.applied) o.applied = o.applied.filter(function (a) { return a.id !== t.id; }); });
    S.update(t);
    UI.toast(t.type + (t.no ? ' ' + t.no : '') + ' was voided.');
  });
}
function deleteTxn(t) {
  if (!t) return;
  UI.confirm('Delete ' + t.type.toLowerCase() + (t.no ? ' ' + t.no : ''), 'Are you sure you want to delete this transaction? You can’t undo this.', 'Yes, delete', function () {
    S.remove(t.id);
    UI.toast('Transaction deleted.');
  });
}

/* Row action cell for every sales-side transaction list. */
export function actionCell(t) {
  var id = t.id, v = lnk('View/Edit', 'open:' + id);
  var caret = caretBtn('txnmenu:' + id, 'More actions');
  var ty = t.type, h;
  if (ty === 'Invoice') h = isOpenInv(t) ? [v, sep(), lnk('Receive payment', 'recv:' + id), caret] : [v, sep(), lnk('Print', 'print:' + id), caret];
  else if (ty === 'Estimate') h = isOpenEst(t) ? [lnk('Create invoice', 'toinv:' + id), caret] : [v, sep(), lnk('Print', 'print:' + id), caret];
  else if ((ty === 'Time Charge' || ty === 'Time Activity') && isUnbilled(t)) h = [v, sep(), lnk('Convert to invoice', 'toinv:' + id)];
  else if (UNBILLED.indexOf(ty) >= 0 && isUnbilled(t)) h = [v, sep(), lnk('Create invoice', 'toinv:' + id)];
  else if (ty === 'Sales Receipt' || ty === 'Credit Memo' || ty === 'Refund') h = [v, sep(), lnk('Print', 'print:' + id), caret];
  else if (ty === 'Payment') h = [v, caret];
  else if (ty === 'Sales Order') h = [v, sep(), lnk('Create invoice', 'toinv:' + id)];
  else h = [v];
  return <span className="qb-act">{h.map(function (x, i) { return <Fragment key={i}>{x}</Fragment>; })}</span>;
}
function txnMenu(t, a) {
  if (!t) return;
  var id = t.id, ty = t.type, items;
  if (ty === 'Invoice') {
    items = isOpenInv(t)
      ? [['Send', 'send:' + id], ['Print', 'print:' + id], ['Copy', 'copy:' + id], ['Void', 'void:' + id, t.voided], ['Delete', 'del:' + id]]
      : [['Send', 'send:' + id], ['Copy', 'copy:' + id], ['Void', 'void:' + id, t.voided], ['Delete', 'del:' + id]];
  } else if (ty === 'Estimate') return estMenu(t, a);
  else if (ty === 'Payment') items = [['Print', 'print:' + id], ['Void', 'void:' + id, t.voided], ['Delete', 'del:' + id]];
  else items = [['Send', 'send:' + id], ['Copy', 'copy:' + id], ['Void', 'void:' + id, t.voided], ['Delete', 'del:' + id]];
  popMenu(a, items);
}
function estMenu(t, a) {
  if (!t) return;
  var id = t.id;
  function setSt(v) { return function () { t.status = v; S.update(t); UI.toast('Estimate ' + (t.no || '') + ' marked ' + v.toLowerCase() + '.'); }; }
  popMenu(a, [['View/Edit', 'open:' + id], ['Print', 'print:' + id], ['Send', 'send:' + id], ['Copy', 'copy:' + id], { sep: true },
    ['Mark as accepted', setSt('Accepted'), estStatus(t) === 'Accepted' || !isOpenEst(t)], ['Mark as rejected', setSt('Rejected'), estStatus(t) === 'Rejected'], ['Mark as pending', setSt('Pending'), estStatus(t) === 'Pending'],
    { sep: true }, ['Delete', 'del:' + id]]);
}
function custMenu(c, a) {
  if (!c) return;
  var id = c.id, bal = custBal(c);
  var items = [];
  if (bal > 0.004) items.push(['Create invoice', 'form:Invoice:' + id]);
  items.push(['Create sales receipt', 'form:Sales Receipt:' + id], ['Create estimate', 'form:Estimate:' + id], ['Create charge', 'form:Delayed Charge:' + id], ['Create time activity', 'form:Single time activity:' + id]);
  items.push([c.active === false ? 'Make active' : 'Make inactive', function () { toggleCustActive(c); }]);
  popMenu(a, items);
}
export function toggleCustActive(c) {
  if (c.active === false) { c.active = true; S.changed('customer'); UI.toast(c.name + ' is active again.'); return; }
  var bal = custBal(c);
  var msg = bal ? c.name + ' has an open balance of ' + money(bal) + '. Making the customer inactive will create a credit or adjustment in the real product. Do you want to continue?' : 'Are you sure you want to make ' + c.name + ' inactive?';
  UI.confirm('Make inactive', msg, 'Yes, make inactive', function () {
    custIds(c.id).forEach(function (id) { S.cust[id].active = false; });
    S.changed('customer');
    UI.toast(c.name + ' is now inactive.');
  });
}
