/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the Accounting app, shared part
   (was the top of QuickBooks/qbo-accounting.js).
   Module state, the qba: action registry, how a screen is drawn and
   drawn again, combobox lists, the bank rules engine and the bank
   feed logic. The screens are in accounting-*.jsx.

   A screen is drawn the way the plain page did it: view(name, pre, draw)
   - pre(params) runs once each time the page is drawn by render()
     (it may return { static: JSX } for a page drawn without mount())
   - draw() returns { jsx, wire(el) }: the screen, and what the plain
     page did to the page element after it set its innerHTML (el.onchange,
     el.oninput, combos, listeners)
   - redraw() draws the open screen anew, as the plain page set its
     innerHTML again (the content is made anew).
   Classes and attributes the plain page changed in place on an element
   (is-busy, is-over, is-err, disabled) are drawn by <Live> and changed
   with live(el).
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, now, addItem, removeItem } from './ui.jsx';

/* ───────────── module state ───────────── */
function fresh() {
  return {
    bank: { acct: null, param: null, tab: 'pending', q: '', range: 'all', kind: 'all', open: null, mode: {}, mc: {}, checked: {}, page: 0, sort: 'date', dir: 'desc', hide: {}, updated: Date.now() },
    coa: { q: '', type: 'all', sort: 'type', dir: 'asc', page: 0, checked: {}, inactive: false, hide: {} },
    reg: { id: null, q: '', range: 'all', status: 'all', type: 'all', dir: 'asc' },
    rec: { landing: true, newExp: false, acct: null, param: null, banner: true, form: {}, sessions: {}, state: {}, err: '' },
    rules: { q: '', status: 'all', checked: {} },
    recur: { q: '', ttype: 'all', type: 'all' },
    receipts: { list: [], tab: 'review', pending: null, checked: {} },
    acctnt: { list: [] },
    cleared: {}
  };
}
/* one object for the life of the page (other modules keep it); a fresh page empties and refills it */
export const ST = {};
QB.onReset(function () { Object.keys(ST).forEach(function (k) { delete ST[k]; }); Object.assign(ST, fresh()); });
/* Shared with other modules: cleared status of a transaction ('C' cleared, 'R' reconciled). */
QB.accounting = { state: ST, cleared: function (id) { return ST.cleared[id] || ''; } };

/* ───────────── plumbing ───────────── */
export const ACT = {};
QB.on('qba', function (arg, el) {
  var p = String(arg).split('|'), fn = ACT[p[0]];
  if (fn) return fn(p.slice(1), el);
  if (window.console) console.warn('qba: no action', arg);
});
export const CUR = { el: null, draw: null };
QB.onReset(function () { CUR.el = null; CUR.draw = null; });
export function redraw() { if (CUR.el && CUR.el.isConnected !== false && CUR.draw) CUR.draw(); }
export function changed(why) { S.changed(why || 'accounting'); }
export function ic(n, c) { return UI.icon(n, c); }

/* the screen of a view, drawn anew by redraw() */
function Drawn({ draw }) {
  const [v, bump] = useReducer((x) => x + 1, 0);
  const gone = useRef(false);
  CUR.draw = function () { if (!gone.current) now(bump); };
  const out = useMemo(() => draw() || {}, [v]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    var el = document.querySelector('#qbMain > .qb-page');
    CUR.el = el;
    if (out.wire) out.wire(el);
  }, [v]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => { gone.current = true; }, []);
  return <Fragment key={v}>{out.jsx}</Fragment>;
}
export function view(name, pre, draw) {
  QB.view(name, function AccountingView({ params }) {
    const [res] = useState(() => (pre ? pre(params) : undefined) || {});
    if (res.static) return res.static;
    return <Drawn draw={() => draw(params)} />;
  });
}

/* An element whose classes or attributes the plain page changed in place. */
var LIVE = new WeakMap();
export function Live({ as, className, children, ...rest }) {
  const Tag = as || 'div';
  const [x, set] = useState(null);
  var cls = className;
  if (x && x.cls.length) cls = (cls ? cls + ' ' : '') + x.cls.join(' ');
  return <Tag {...rest} {...(x ? x.props : {})} className={cls} ref={(n) => { if (n) LIVE.set(n, set); }}>{x && x.text != null ? x.text : children}</Tag>;
}
export function live(el) {
  var set = el && LIVE.get(el);
  var up = function (fn) { if (set) now(function () { set(function (o) { o = o || { cls: [], props: {}, text: null }; var c = { cls: o.cls.slice(), props: Object.assign({}, o.props), text: o.text }; fn(c); return c; }); }); };
  return {
    add: function (c) { up(function (o) { if (o.cls.indexOf(c) < 0) o.cls.push(c); }); },
    remove: function (c) { up(function (o) { o.cls = o.cls.filter(function (x) { return x !== c; }); }); },
    prop: function (k, v) { up(function (o) { o.props[k] = v; }); },
    text: function (t) { up(function (o) { o.text = t; }); }
  };
}

/* Split button, with its id taken when it is drawn (the plain UI.split). */
export function split(label, items, opts) {
  opts = opts || {};
  var id = U.uid('sp'), kind = opts.kind || 'primary';
  return (
    <span className={'qb-split qb-split-' + kind} id={id}>
      <button type="button" className={'qb-btn qb-btn-' + kind} data-act={opts.act || ''}>{label}</button>
      <button type="button" className={'qb-btn qb-btn-' + kind + ' qb-split-caret'} data-menu={JSON.stringify(items || [])} aria-label="More options">{UI.icon('caretDown')}</button>
    </span>
  );
}

export function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
export function uniq(a) { var o = [], seen = {}; (a || []).forEach(function (x) { if (!seen[x]) { seen[x] = 1; o.push(x); } }); return o; }
export function inRange(iso, key) { if (!key || key === 'all') return true; var r = U.range(key); return iso >= r[0] && iso <= r[1]; }
export function isCC(id) { var a = S.acct[id]; return !!a && a.type === 'Credit Card'; }
export function payeeLabel(id) { if (!id) return ''; if (S.vend[id]) return S.vend[id].name; if (S.cust[id]) return S.custName(id); return ''; }
export function acctByLabel(txt) {
  txt = String(txt || '').trim().toLowerCase(); if (!txt) return null;
  return S.accounts.filter(function (a) { return S.fullName(a.id).toLowerCase() === txt; })[0] ||
    S.accounts.filter(function (a) { return a.name.toLowerCase() === txt; })[0] || null;
}
export function payeeByLabel(txt) {
  txt = String(txt || '').trim().toLowerCase(); if (!txt) return '';
  var v = S.vendors.filter(function (x) { return x.name.toLowerCase() === txt; })[0];
  if (v) return v.id;
  var c = S.customers.filter(function (x) { return S.custName(x.id).toLowerCase() === txt || x.name.toLowerCase() === txt; })[0];
  return c ? c.id : '';
}
export function custByName(n) { n = String(n || '').toLowerCase(); return S.customers.filter(function (c) { return c.name.toLowerCase() === n || S.custName(c.id).toLowerCase() === n; })[0]; }
export function vendByName(n) { n = String(n || '').toLowerCase(); return S.vendors.filter(function (v) { return v.name.toLowerCase() === n; })[0]; }
export function refocus(root, sel) {
  var i = root.querySelector(sel); if (!i) return;
  i.focus(); var v = i.value || '';
  try { i.setSelectionRange(v.length, v.length); } catch (e) { /* not a text field */ }
}
export function downloadCsv(name, rows) {
  var s = rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
  try {
    var b = new Blob([s], { type: 'text/csv' }), url = URL.createObjectURL(b);
    var a = addItem('end', function (it) { return <a href={url} download={name} ref={it.ref}></a>; });
    a.el.click();
    setTimeout(function () { URL.revokeObjectURL(url); removeItem(a); }, 500);
    UI.toast('Your file was exported.');
  } catch (e) { UI.toast('Export is not available in this browser.', 'err'); }
}
export function pickFiles(multiple, accept, fn) {
  var it = addItem('end', function (it) {
    return <input type="file" multiple={multiple ? true : undefined} accept={accept || undefined} style={{ display: 'none' }} ref={it.ref} />;
  });
  var inp = it.el;
  inp.addEventListener('change', function () { var names = [].slice.call(inp.files || []); removeItem(it); if (names.length) fn(names); });
  inp.click();
}
export function iconBtn(icon, act, label) { return <button type="button" className="qb-icon-btn" data-act={'qba:' + act} aria-label={label} title={label}>{ic(icon)}</button>; }
export function tick(on, label) { return (on ? '✓ ' : '  ') + label; }

/* Postings for one account, chronological, each with a stable key and its
   signed effect in the account's natural direction (inc > 0 increases it). */
export function acctEntries(acct) {
  var out = [], debit = S.isDebit(acct);
  S.txns.forEach(function (t) {
    L.postings(t).forEach(function (p, i) {
      if (p.acct !== acct) return;
      out.push({ t: t, p: p, key: t.id + ':' + i, inc: U.r2(debit ? p.amt : -p.amt) });
    });
  });
  out.sort(function (a, b) { return a.t.date < b.t.date ? -1 : a.t.date > b.t.date ? 1 : (a.t.created || 0) - (b.t.created || 0); });
  return out;
}
/* The other side of a posting: one account name or -Split-. */
export function otherSide(t, acct) {
  var ids = uniq(L.postings(t).filter(function (p) { return p.acct !== acct; }).map(function (p) { return p.acct; }));
  return !ids.length ? '' : ids.length === 1 ? S.fullName(ids[0]) : '-Split-';
}
export function amtIn(t, acct) { var s = 0; L.postings(t).forEach(function (p) { if (p.acct === acct) s += p.amt; }); return U.r2(s); }
export function removeTxnSilent(id) {
  var t = S.txn[id]; if (!t) return;
  S.txns.splice(S.txns.indexOf(t), 1); delete S.txn[id];
  S.txns.forEach(function (o) { o.applied = (o.applied || []).filter(function (a) { return a.id !== id; }); });
  S.log('Deleted', t);
}

/* Combobox lists. */
var LISTS = {
  pout: function () { return QB.lists.vendors().concat(QB.lists.customers().map(function (c) { return { value: c.value, label: c.label, sub: 'Customer' }; })); },
  pin: function () { return QB.lists.customers().map(function (c) { return { value: c.value, label: c.label, sub: 'Customer' }; }).concat(QB.lists.vendors()); },
  cat: function () { return QB.lists.categories(); },
  cust: function () { return QB.lists.customers(); },
  vend: function () { return QB.lists.vendors(); }
};
export function cbx(name, kind, ref, label, ph) {
  return UI.comboHtml(name, label || '', ph || '', { 'data-cb': kind + '|' + ref, 'data-label': label || '' });
}
export function bindCombos(root, onPick) {
  [].slice.call(root.querySelectorAll('input[data-cb]')).forEach(function (inp) {
    var kind = inp.getAttribute('data-cb').split('|')[0];
    UI.combo(inp, LISTS[kind] || LISTS.cat, {
      selectedLabel: function () { return inp.getAttribute('data-label') || ''; },
      addNew: '+ Add new',
      onNew: function (txt) {
        var form = kind === 'cat' ? 'Account' : (kind === 'pin' || kind === 'cust') ? 'Customer' : 'Vendor';
        QB.openForm(form, { name: txt });
      },
      onPick: function (v, o) { inp.setAttribute('data-label', o ? o.label : ''); onPick(inp, v, o); }
    });
  });
}
export function lookupFor(kind, txt) {
  if (kind === 'cat') { var a = acctByLabel(txt); return a ? a.id : null; }
  var p = payeeByLabel(txt); return p || null;
}

/* ═════════════════ Rules engine ═════════════════ */
export function ruleNorm(r) {
  if (r._n) return r;
  r._n = true;
  r.id = r.id || U.uid('rule');
  r.status = r.status || 'Active';
  if (!r.conds) {
    var ap = String(r.applied || 'Money out');
    r.dir = /money in/i.test(ap) ? 'in' : 'out';
    var acc = String(r.accounts || '');
    if (!acc || /all/i.test(acc)) r.acctIds = 'all';
    else r.acctIds = acc.split(/\s*,\s*/).map(function (n) { var a = acctByLabel(n); return a ? a.id : null; }).filter(Boolean);
    r.match = / or /.test(r.conditions || '') ? 'any' : 'all';
    r.conds = [];
    var re = /(?:(Description|Bank text|Amount)\s+(contains|doesn't contain|is exactly|equals|is greater than|is less than)\s+)?"([^"]*)"/gi, m, lf = 'Description', lo = 'contains';
    while ((m = re.exec(r.conditions || ''))) { if (m[1]) { lf = m[1]; lo = m[2]; } r.conds.push({ field: lf, op: lo, value: m[3] }); }
    var set = String(r.settings || ''), cm = /Category:\s*([^;]+)/i.exec(set), pm = /Payee:\s*([^;]+)/i.exec(set), mm = /Memo:\s*([^;]+)/i.exec(set);
    var ca = cm ? acctByLabel(cm[1]) : null;
    r.assign = { type: r.dir === 'in' ? 'Deposit' : 'Expense', payee: pm ? payeeByLabel(pm[1]) : '', category: ca ? ca.id : '', transfer: '', memo: mm ? mm[1].trim() : '' };
  }
  r.assign = r.assign || { type: 'Expense', payee: '', category: '', transfer: '', memo: '' };
  return r;
}
export function ruleTexts(r) {
  r.applied = r.dir === 'in' ? 'Money in' : 'Money out';
  r.accounts = (r.acctIds === 'all' || !r.acctIds || !r.acctIds.length) ? 'All bank accounts' : r.acctIds.map(function (id) { return S.acct[id] ? S.acct[id].name : ''; }).filter(Boolean).join(', ');
  r.conditions = r.conds.map(function (c) { return c.field + ' ' + c.op + ' "' + c.value + '"'; }).join(r.match === 'any' ? ' or ' : ' and ');
  var s = [];
  if (r.assign.type === 'Transfer') { if (r.assign.transfer) s.push('Transfer account: ' + S.fullName(r.assign.transfer)); }
  else {
    if (r.assign.type && r.assign.type !== 'Expense' && r.assign.type !== 'Deposit') s.push('Type: ' + r.assign.type);
    if (r.assign.payee) s.push('Payee: ' + payeeLabel(r.assign.payee));
    if (r.assign.category) s.push('Category: ' + S.fullName(r.assign.category));
  }
  if (r.assign.memo) s.push('Memo: ' + r.assign.memo);
  r.settings = s.join('; ');
  return r;
}
function condTest(c, f) {
  if (c.field === 'Amount') {
    var amt = f.spent || f.received, v = U.parseMoney(c.value);
    if (/greater/i.test(c.op)) return amt > v;
    if (/less/i.test(c.op)) return amt < v;
    return Math.abs(amt - v) < 0.005;
  }
  var hay = String(f.desc || '').toLowerCase(), q = String(c.value || '').toLowerCase();
  if (!q) return false;
  if (c.op === "doesn't contain") return hay.indexOf(q) < 0;
  if (c.op === 'is exactly') return hay === q;
  return hay.indexOf(q) >= 0;
}
export function ruleMatches(r, f) {
  if (r.status !== 'Active' || !r.conds || !r.conds.length) return false;
  if ((r.dir === 'in') !== !!f.received) return false;
  if (r.acctIds !== 'all' && r.acctIds && r.acctIds.length && r.acctIds.indexOf(f.account) < 0) return false;
  var res = r.conds.map(function (c) { return condTest(c, f); });
  return r.match === 'any' ? res.some(Boolean) : res.every(Boolean);
}
export function rulesSorted() { return S.rules.map(ruleNorm).slice().sort(function (a, b) { return (a.priority || 0) - (b.priority || 0); }); }
export function ruleFor(f) {
  if (f.kind !== 'cat') return null;
  var rs = rulesSorted();
  for (var i = 0; i < rs.length; i++) if (ruleMatches(rs[i], f)) return rs[i];
  return null;
}

/* ═════════════════ Bank feed logic ═════════════════ */
export function eachFeed(fn) { Object.keys(S.bankFeed).forEach(function (k) { (S.bankFeed[k] || []).forEach(fn); }); }
export function feedRow(id) { var hit = null; eachFeed(function (f) { if (f.id === id) hit = f; }); return hit; }
export function feedAccts() { return S.ordered().filter(function (a) { return S.bankFeed[a.id] && a.active !== false; }).map(function (a) { return a.id; }); }
export function pendingCount(id) { return (S.bankFeed[id] || []).filter(function (f) { return f.state === 'pending'; }).length; }
export function bankAmt(f) { return U.r2((f.received || 0) - (f.spent || 0)); }

function guessPayee(f) {
  if (f.side === 'c_none') return '';
  var d = norm(f.desc); if (d.length < 3) return '';
  var pool = f.spent ? S.vendors : S.customers;
  var hit = pool.filter(function (x) {
    if (x.active === false) return false;
    var n = norm(x.name);
    return n === d || (d.length >= 4 && (n.indexOf(d) === 0 || d.indexOf(n) === 0));
  })[0];
  return hit ? hit.id : '';
}
export function lastCategory(vendId) {
  var last = S.txns.filter(function (t) {
    return !t.hidden && t.payee === vendId && t.lines && t.lines.length && t.lines[0].acct &&
      ['Expense', 'Check', 'Bill', 'Cash Expense', 'Credit Card Expense'].indexOf(t.type) >= 0;
  }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
  return last ? last.lines[0].acct : '';
}
function guessCat(f, payee) {
  var d = String(f.desc || '');
  if (/interest/i.test(d)) return f.received ? 'a_int' : 'a_bank';
  if (/rent/i.test(d)) return f.spent ? 'a_rent' : 'a_uncI';
  if (f.spent && payee && S.vend[payee]) { var c = lastCategory(payee); if (c) return c; }
  return f.spent ? 'a_uncE' : 'a_uncI';
}
/* Effective payee/category for a pending row: user choice, then rule, then guess. */
export function eff(f) {
  var r = ruleFor(f);
  var payee = f.payeeSet ? f.payee : ((r && r.assign.payee) || f.payee || guessPayee(f));
  var cat = f.catSet ? f.category : ((r && r.assign.category) || f.category || guessCat(f, payee));
  return { payee: payee || '', cat: cat || '', rule: r && !f.catSet ? r : null };
}
export function modeOf(f) {
  var m = ST.bank.mode[f.id];
  if (m) return m;
  if (f.kind === 'match') return 'match';
  var r = ruleFor(f);
  return r && r.assign.type === 'Transfer' ? 'transfer' : 'cat';
}
export function usedIds(except) {
  var u = {};
  eachFeed(function (f) {
    if (f === except || f.state !== 'posted') return;
    (f.matchedIds || []).forEach(function (id) { u[id] = 1; });
    if (f.created) u[f.created] = 1;
  });
  return u;
}
/* Customer payments and sales receipts waiting in Undeposited Funds can match a
   bank deposit too; matching moves them into the bank account, like QBO does. */
export function undepOk(t) { return (t.type === 'Payment' || t.type === 'Sales Receipt') && t.account === 'a_undep'; }
export function candAmt(t, acct) { var a = amtIn(t, acct); if (!a && undepOk(t)) a = amtIn(t, 'a_undep'); return a; }
export function hintCands(f) {
  var used = usedIds(f), target = bankAmt(f);
  return uniq(f.matches).filter(function (id) { return S.txn[id] && !used[id] && Math.abs(candAmt(S.txn[id], f.account) - target) < 0.005; }).sort(function (a, b) {
    return Math.abs(U.diffDays(S.txn[a].date, f.date)) - Math.abs(U.diffDays(S.txn[b].date, f.date));
  });
}
export function otherCands(f, q) {
  var used = usedIds(f), target = bankAmt(f);
  q = String(q || '').toLowerCase();
  var list = S.txns.filter(function (t) {
    if (t.hidden || used[t.id]) return false;
    var a = candAmt(t, f.account); if (!a) return false;
    if ((a > 0) !== (target > 0)) return false;
    if (Math.abs(U.diffDays(t.date, f.date)) > 180) return false;
    if (q && ((t.type + ' ' + (t.no || '') + ' ' + S.payeeName(t) + ' ' + U.num(Math.abs(a)) + ' ' + U.fmtDate(t.date)).toLowerCase().indexOf(q) < 0)) return false;
    return true;
  });
  list.sort(function (a, b) {
    var da = Math.abs(Math.abs(candAmt(a, f.account)) - Math.abs(target)), db = Math.abs(Math.abs(candAmt(b, f.account)) - Math.abs(target));
    return da - db || Math.abs(U.diffDays(a.date, f.date)) - Math.abs(U.diffDays(b.date, f.date));
  });
  return list.slice(0, 25).map(function (t) { return t.id; });
}
export var TLBL = { 'Refund': 'Refund Receipt', 'Payment': 'Payment' };
export function matchText(t, acct) {
  var a = candAmt(t, acct), pay = S.payeeName(t);
  return (TLBL[t.type] || t.type) + (t.no ? ' ' + t.no : '') + ' - ' + U.fmtDate(t.date) + (pay ? ' ' + pay : '') + ' ' + U.money(a);
}
export function mcState(f) { return ST.bank.mc[f.id] || (ST.bank.mc[f.id] = { sel: {}, touched: false, q: '', all: false }); }
export function selectedMatches(f) {
  var mc = ST.bank.mc[f.id];
  if (mc && mc.touched) return Object.keys(mc.sel).filter(function (k) { return mc.sel[k] && S.txn[k]; });
  var c = hintCands(f); return c.length ? [c[0]] : [];
}

function buildTxn(f, mode) {
  var acct = f.account, out = !!f.spent, amt = U.r2(f.spent || f.received), e = eff(f), memo = f.memo || '';
  if (mode === 'transfer') {
    var other = f.transfer || (e.rule && e.rule.assign.transfer) || '';
    if (!other || !S.acct[other]) return { err: 'Choose the account for this transfer.' };
    if (other === acct) return { err: "You can't transfer money to the same account." };
    return { t: { type: 'Transfer', no: '', date: f.date, account: out ? acct : other, toAccount: out ? other : acct, total: amt, memo: memo, lines: [] }, how: 'Transfer ' + (out ? 'to ' : 'from ') + S.fullName(other) };
  }
  var lines;
  if (f.split && f.split.length) {
    var ls = f.split.filter(function (l) { return l.acct || U.parseMoney(l.amount); });
    if (!ls.length || ls.some(function (l) { return !l.acct || !S.acct[l.acct]; })) return { err: 'Choose a category for every split line.' };
    var sum = U.r2(ls.reduce(function (s, l) { return s + U.parseMoney(l.amount); }, 0));
    if (Math.abs(sum - amt) > 0.004) return { err: 'The split lines add up to ' + U.money(sum) + '. They need to equal ' + U.money(amt) + '.' };
    lines = ls.map(function (l) { return { acct: l.acct, amount: U.r2(U.parseMoney(l.amount)), desc: l.desc || memo, cust: l.cust || '' }; });
  } else {
    if (!e.cat || !S.acct[e.cat]) return { err: 'Choose a category before you post.' };
    lines = [{ acct: e.cat, amount: amt, desc: memo, cust: out ? (f.cust || '') : (S.cust[e.payee] ? e.payee : '') }];
  }
  var payee = e.payee, t;
  if (out) t = { type: 'Expense', no: '', date: f.date, payee: payee, account: acct, total: amt, memo: memo, lines: lines, method: '' };
  else if (isCC(acct)) t = { type: 'Credit Card Credit', no: '', date: f.date, payee: payee, account: acct, total: amt, memo: memo, lines: lines };
  else t = { type: 'Deposit', no: '', date: f.date, account: acct, total: amt, memo: memo, lines: lines, cust: S.cust[payee] ? payee : '', payee: S.vend[payee] ? payee : '' };
  if (f.attach) t.attachments = [f.attach];
  return { t: t, how: lines.length > 1 ? '--Split--' : S.fullName(lines[0].acct) };
}
function matchRow(f, ids) {
  ids = uniq(ids).filter(function (id) { return S.txn[id]; });
  if (!ids.length) return 'Select a record to match, or categorize this transaction instead.';
  var sum = U.r2(ids.reduce(function (s, id) { return s + candAmt(S.txn[id], f.account); }, 0));
  if (Math.abs(sum - bankAmt(f)) > 0.004) return 'The selected records add up to ' + U.money(sum) + '. They need to match the bank amount of ' + U.money(bankAmt(f)) + '.';
  f.state = 'posted'; f.matched = ids[0]; f.matchedIds = ids; f.postedOn = U.today();
  ids.forEach(function (id) {
    var t = S.txn[id];
    if (!amtIn(t, f.account) && undepOk(t)) { t.account = f.account; (f.moved = f.moved || []).push(id); }
    if (ST.cleared[id] !== 'R') ST.cleared[id] = 'C';
  });
  return '';
}
/* Post one pending row. Returns an error message, or '' when it worked. Store change is up to the caller. */
export function postRow(f) {
  if (f.state !== 'pending') return '';
  var mode = modeOf(f);
  if (mode === 'match') return matchRow(f, selectedMatches(f));
  var b = buildTxn(f, mode); if (b.err) return b.err;
  var t = b.t; t.id = U.uid('t'); t.fromBank = f.id;
  S.add(t, true); S.log('Added', t);
  ST.cleared[t.id] = 'C';
  f.state = 'posted'; f.created = t.id; f.how = b.how; f.postedOn = U.today();
  return '';
}
export function undoRow(f) {
  if (f.created && ST.cleared[f.created] === 'R') return 'This transaction is reconciled, so it can\'t be undone here.';
  if (f.matchedIds && f.matchedIds.some(function (id) { return ST.cleared[id] === 'R'; })) return 'The matched record is reconciled, so it can\'t be undone here.';
  var rm = f.created || null;
  (f.matchedIds || []).forEach(function (id) { if (ST.cleared[id] === 'C') delete ST.cleared[id]; });
  (f.moved || []).forEach(function (id) { if (S.txn[id]) S.txn[id].account = 'a_undep'; });
  f.state = 'pending'; delete f.created; delete f.matched; delete f.matchedIds; delete f.how; delete f.postedOn; delete f.moved; delete f.byRule;
  if (rm) { delete ST.cleared[rm]; removeTxnSilent(rm); }
  return '';
}
export function autoAdd() {
  var n = 0;
  eachFeed(function (f) {
    if (f.state !== 'pending' || f.kind !== 'cat') return;
    var r = ruleFor(f);
    if (r && r.auto && !postRow(f)) { f.byRule = r.name; n++; }
  });
  return n;
}
