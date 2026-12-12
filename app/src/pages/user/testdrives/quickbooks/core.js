/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the logic (was the first half of
   QuickBooks/qbo-core.js), with no DOM in it.
   - QB.util     money, dates, escaping
   - QB.store    the company file in memory (customers, vendors,
                 items, accounts, transactions). Nothing persists:
                 like the real test drive, a reload starts fresh.
   - QB.ledger   double-entry postings, balances, open balances
   - load        the sample company (data.js), dates shifted to today
   - the registries (views, forms, reports, action verbs), the apps
     and routes, the lists the comboboxes offer.
   The plain page started all of this fresh on every page load; here
   QB.resetAll() does the same each time the page is opened, running
   what each module registered with QB.onReset.
   ══════════════════════════════════════════════════════════ */
import { D } from './data.js';

export const QB = {};
const RESETS = [];
QB.onReset = function (fn) { RESETS.push(fn); fn(); };
QB.resetAll = function () { RESETS.forEach(function (fn) { fn(); }); };

/* ───────────── util ───────────── */
var U = QB.util = {};
U.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
U.r2 = function (n) { return Math.round((+n || 0) * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100; };
/* 1234.5 -> "1,234.50"; money(x, true) -> "$1,234.50"; negatives "-$1,234.50" */
U.num = function (n) {
  n = U.r2(n);
  var neg = n < 0, s = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + s;
};
U.money = function (n, sign) {
  n = U.r2(n);
  var s = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '-' : '') + '$' + s;
};
U.money0 = function (n) {
  n = Math.round(+n || 0);
  return (n < 0 ? '-' : '') + '$' + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};
U.parseMoney = function (s) { var v = parseFloat(String(s == null ? '' : s).replace(/[$,\s]/g, '')); return isNaN(v) ? 0 : v; };

/* Dates are ISO strings "YYYY-MM-DD" everywhere inside the store. */
U.today = function () {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
U.toDate = function (iso) { var p = String(iso).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
U.iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
U.addDays = function (iso, n) { var d = U.toDate(iso); d.setDate(d.getDate() + n); return U.iso(d); };
U.addMonths = function (iso, n) { var d = U.toDate(iso); d.setMonth(d.getMonth() + n); return U.iso(d); };
U.diffDays = function (a, b) { return Math.round((U.toDate(a) - U.toDate(b)) / 864e5); };
/* 2026-10-03 -> 10/03/2026 ; short -> 10/3/26 */
U.fmtDate = function (iso, style) {
  if (!iso) return '';
  var p = iso.split('-');
  if (style === 'short') return (+p[1]) + '/' + (+p[2]) + '/' + p[0].slice(2);
  if (style === 'long') return U.MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0];
  if (style === 'mon') return U.MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0];
  return p[1] + '/' + p[2] + '/' + p[0];
};
U.parseDate = function (s) {
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  var m = String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return '';
  var y = +m[3]; if (y < 100) y += 2000;
  return y + '-' + String(+m[1]).padStart(2, '0') + '-' + String(+m[2]).padStart(2, '0');
};
U.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
U.MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/* (the counter starts again on every fresh page load) */
var UID = 1000;
U.uid = function (p) { return (p || 'x') + '_' + (++UID); };
QB.onReset(function () { UID = 1000; });
U.greeting = function () { var h = new Date().getHours(); return h < 12 ? 'Good morning!' : h < 18 ? 'Good afternoon!' : 'Good evening!'; };
U.qs = function (obj) {
  var a = []; for (var k in obj) if (obj[k] != null && obj[k] !== '') a.push(encodeURIComponent(k) + '=' + encodeURIComponent(obj[k]));
  return a.length ? '?' + a.join('&') : '';
};
U.termsDays = function (t) {
  return { 'Due on receipt': 0, 'Net 10': 10, 'Net 15': 15, 'Net 30': 30, 'Net 60': 60 }[t] != null
    ? { 'Due on receipt': 0, 'Net 10': 10, 'Net 15': 15, 'Net 30': 30, 'Net 60': 60 }[t] : 30;
};
U.TERMS = ['Due on receipt', 'Net 10', 'Net 15', 'Net 30', 'Net 60'];
U.METHODS = ['Cash', 'Check', 'Credit Card', 'Debit Card', 'Direct Debit', 'Venmo', 'PayPal'];
/* the list dialogs add to these; a fresh page starts from the lists above */
QB.onReset(function () { U.TERMS.length = 5; U.METHODS.length = 7; });
U.$ = function (s, r) { return (r || document).querySelector(s); };
U.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

/* Range presets used by list filters and reports. Returns [from, to] ISO. */
U.range = function (key, today) {
  today = today || U.today();
  var t = U.toDate(today), y = t.getFullYear(), m = t.getMonth();
  var q = Math.floor(m / 3);
  function d(yy, mm, dd) { return U.iso(new Date(yy, mm, dd)); }
  switch (key) {
    case 'today': return [today, today];
    case 'this-week': { var s = U.addDays(today, -t.getDay()); return [s, U.addDays(s, 6)]; }
    case 'this-month': return [d(y, m, 1), d(y, m + 1, 0)];
    case 'this-month-to-date': return [d(y, m, 1), today];
    case 'last-month': return [d(y, m - 1, 1), d(y, m, 0)];
    case 'this-quarter': return [d(y, q * 3, 1), d(y, q * 3 + 3, 0)];
    case 'this-quarter-to-date': return [d(y, q * 3, 1), today];
    case 'last-quarter': return [d(y, q * 3 - 3, 1), d(y, q * 3, 0)];
    case 'this-year': return [d(y, 0, 1), d(y, 11, 31)];
    case 'this-year-to-date': return [d(y, 0, 1), today];
    case 'last-year': return [d(y - 1, 0, 1), d(y - 1, 11, 31)];
    case 'last-30': return [U.addDays(today, -30), today];
    case 'last-90': case 'last-3-months': return [U.addDays(today, -90), today];
    case 'last-6-months': return [U.addMonths(today, -6), today];
    case 'last-12-months': case 'last-365': return [U.addDays(today, -365), today];
    default: return ['1900-01-01', '2999-12-31'];
  }
};
U.RANGES = [
  ['all', 'All dates'], ['today', 'Today'], ['this-week', 'This week'], ['this-month', 'This month'],
  ['last-month', 'Last month'], ['this-quarter', 'This quarter'], ['last-quarter', 'Last quarter'],
  ['last-30', 'Last 30 days'], ['last-3-months', 'Last 3 months'], ['last-6-months', 'Last 6 months'],
  ['last-12-months', 'Last 12 months'], ['this-year', 'This year'], ['this-year-to-date', 'This year to date'],
  ['last-year', 'Last year']
];

/* ───────────── store ───────────── */
var S = QB.store = {
  company: null, accounts: [], acct: {}, customers: [], cust: {}, vendors: [], vend: {},
  items: [], item: {}, txns: [], txn: {}, bankFeed: {}, rules: [], recurring: [], tasks: [],
  employees: [], contractors: [], bookmarks: [], audit: [], users: [], tags: [], favorites: {},
  settings: {}, listeners: []
};
var SHIFT = 0;
function sh(iso) { return iso ? U.addDays(iso, SHIFT) : iso; }

/* Account helpers. */
var BS_TYPES = ['Bank', 'Accounts receivable (A/R)', 'Other Current Assets', 'Fixed Assets', 'Other Assets',
  'Accounts payable (A/P)', 'Credit Card', 'Other Current Liabilities', 'Long Term Liabilities', 'Equity'];
var DEBIT_TYPES = ['Bank', 'Accounts receivable (A/R)', 'Other Current Assets', 'Fixed Assets', 'Other Assets',
  'Cost of Goods Sold', 'Expenses', 'Other Expense'];
QB.ACCOUNT_TYPES = BS_TYPES.concat(['Income', 'Other Income', 'Cost of Goods Sold', 'Expenses', 'Other Expense']);
S.isBS = function (a) { a = typeof a === 'string' ? S.acct[a] : a; return a && BS_TYPES.indexOf(a.type) >= 0; };
S.isDebit = function (a) { a = typeof a === 'string' ? S.acct[a] : a; return a && DEBIT_TYPES.indexOf(a.type) >= 0; };
/* "Job Expenses:Job Materials:Decks and Patios" */
S.fullName = function (id) {
  var a = S.acct[id]; if (!a) return '';
  return a.parent ? S.fullName(a.parent) + ':' + a.name : a.name;
};
S.depth = function (id) { var a = S.acct[id], n = 0; while (a && a.parent) { n++; a = S.acct[a.parent]; } return n; };
S.children = function (id) { return S.accounts.filter(function (a) { return a.parent === id && a.active !== false; }); };
S.custName = function (id) {
  var c = S.cust[id]; if (!c) return '';
  return c.parent ? S.custName(c.parent) + ':' + c.name : c.name;
};
S.payeeName = function (t) {
  if (!t) return '';
  if (t.cust) return S.custName(t.cust);
  if (t.payee && S.vend[t.payee]) return S.vend[t.payee].name;
  if (t.payee && S.cust[t.payee]) return S.custName(t.payee);
  return t.payeeName || '';
};
S.accountsBy = function (types) {
  return S.ordered().filter(function (a) { return types.indexOf(a.type) >= 0 && a.active !== false; });
};
/* Accounts in chart order: by type order, then name, children right under the parent. */
S.ordered = function () {
  var order = QB.ACCOUNT_TYPES, out = [];
  function walk(list) {
    list.forEach(function (a) { out.push(a); walk(S.accounts.filter(function (c) { return c.parent === a.id; })); });
  }
  var roots = S.accounts.filter(function (a) { return !a.parent; });
  roots.sort(function (a, b) {
    var d = order.indexOf(a.type) - order.indexOf(b.type);
    return d || 0;
  });
  walk(roots);
  return out;
};

/* Listeners: views re-render when the store changes. */
S.on = function (fn) { S.listeners.push(fn); };
S.changed = function (why) { S.listeners.forEach(function (fn) { try { fn(why); } catch (e) { console.error(e); } }); };

/* ───────────── transactions ─────────────
   Normalized transaction:
   { id, type, no, date, due, terms, cust, payee, account (bank/cc paid from or deposited to),
     lines: [{ item, acct, desc, qty, rate, amount, taxable, cust, billable }],
     subtotal, discount, taxRate, tax, total, memo, status, applied: [{ id, amount }],
     method, ref, hidden, created }                                                      */
function lineFromSale(l) {
  var it = S.item[l[0]];
  return { item: l[0], acct: it ? it.incomeAcct : 'a_serv', desc: l[4] != null ? l[4] : (it ? it.desc : ''), qty: l[1], rate: l[2], amount: U.r2(l[1] * l[2]), taxable: !!l[3] };
}
/* Settles a document onto its observed total: tax first, then any gap
   lands on the last untaxed line, the way the original sample data does. */
function settle(t, target) {
  QB.ledger.totals(t);
  if (target == null) return;
  var gap = U.r2(target - t.total);
  if (Math.abs(gap) < 0.005) return;
  var ln = null;
  for (var i = t.lines.length - 1; i >= 0; i--) if (!t.lines[i].taxable) { ln = t.lines[i]; break; }
  if (!ln) ln = t.lines[t.lines.length - 1];
  if (ln.taxable && t.taxRate) gap = U.r2(gap / (1 + t.taxRate));
  ln.amount = U.r2(ln.amount + gap);
  ln.rate = ln.qty ? U.r2(ln.amount / ln.qty) : ln.amount;
  QB.ledger.totals(t);
  if (Math.abs(target - t.total) >= 0.005) { t.tax = U.r2(t.tax + (target - t.total)); t.total = target; }
}
S.add = function (t, silent) {
  t.id = t.id || U.uid('t');
  t.created = t.created || Date.now();
  t.lines = t.lines || [];
  t.applied = t.applied || [];
  S.txns.push(t); S.txn[t.id] = t;
  if (!silent) {
    var sign = { 'Invoice': -1, 'Sales Receipt': -1, 'Credit Memo': 1, 'Refund': 1 }[t.type];
    if (sign) t.lines.forEach(function (l) { var it = S.item[l.item]; if (it && it.type === 'Inventory' && it.qty != null) it.qty = U.r2(it.qty + sign * (l.qty || 0)); });
    S.log('Added', t); S.changed('add');
  }
  return t;
};
S.update = function (t) { S.log('Edited', t); S.changed('update'); return t; };
S.remove = function (id) {
  var t = S.txn[id]; if (!t) return;
  S.txns.splice(S.txns.indexOf(t), 1); delete S.txn[id];
  S.txns.forEach(function (o) { o.applied = (o.applied || []).filter(function (a) { return a.id !== id; }); });
  S.log('Deleted', t); S.changed('remove');
};
S.log = function (what, t) {
  S.audit.unshift({ when: new Date(), user: 'Craig Carlson', event: what + ' ' + t.type + (t.no ? ' ' + t.no : ''), name: S.payeeName(t), date: t.date, amount: t.total });
};
S.find = function (pred) { return S.txns.filter(function (t) { return !t.hidden && pred(t); }); };
S.byNo = function (type, no, cust) {
  return S.txns.filter(function (t) { return t.type === type && t.no === no && (!cust || t.cust === cust); })[0];
};
S.nextNo = function (type) {
  var nums = S.txns.filter(function (t) { return t.type === type && /^\d+$/.test(t.no || ''); }).map(function (t) { return +t.no; });
  return String(nums.length ? Math.max.apply(null, nums) + 1 : 1001);
};

/* ───────────── ledger ───────────── */
var L = QB.ledger = {};
L.SALES = ['Invoice', 'Sales Receipt', 'Credit Memo', 'Refund', 'Estimate', 'Payment', 'Charge', 'Credit', 'Time Charge', 'Billable Expense Charge', 'Statement', 'Sales Order'];
L.EXPENSE = ['Expense', 'Check', 'Cash Expense', 'Credit Card Expense', 'Credit Card Credit', 'Bill', 'Bill Payment', 'Bill Payment (Check)', 'Bill Payment (Credit Card)', 'Vendor Credit', 'Purchase Order', 'Sales Tax Payment'];
L.NONPOSTING = ['Delayed Charge', 'Delayed Credit', 'Estimate', 'Purchase Order', 'Charge', 'Credit', 'Time Charge', 'Billable Expense Charge', 'Statement', 'Sales Order', 'Time Activity'];

L.totals = function (t) {
  var sub = 0, taxable = 0;
  (t.lines || []).forEach(function (l) {
    l.amount = U.r2(l.amount != null ? l.amount : (l.qty || 0) * (l.rate || 0));
    sub += l.amount; if (l.taxable) taxable += l.amount;
  });
  sub = U.r2(sub);
  var disc = 0;
  if (t.discountPct) disc = U.r2(sub * t.discountPct / 100);
  else if (t.discountAmt) disc = U.r2(t.discountAmt);
  var taxBase = sub ? U.r2(taxable - (sub ? disc * taxable / sub : 0)) : 0;
  var rate = t.taxRate != null ? t.taxRate : 0;
  t.subtotal = sub; t.discount = disc; t.taxableSubtotal = U.r2(taxable);
  t.tax = t.taxOverride != null ? t.taxOverride : U.r2(taxBase * rate);
  t.total = U.r2(sub - disc + t.tax + (t.shipping || 0) - (t.depositAmt || 0) * 0);
  return t;
};

/* Postings: [{ acct, amt, cust, vend, desc }] with amt > 0 a debit. */
L.postings = function (t) {
  var P = [], ty = t.type;
  function dr(acct, amt, extra) { if (Math.abs(amt) > 0.0001) P.push(Object.assign({ acct: acct, amt: U.r2(amt) }, extra || {})); }
  function cr(acct, amt, extra) { dr(acct, -amt, extra); }
  if (L.NONPOSTING.indexOf(ty) >= 0) return P;
  var name = { cust: t.cust, vend: t.payee };
  if (ty === 'Invoice' || ty === 'Sales Receipt' || ty === 'Credit Memo' || ty === 'Refund') {
    var sign = (ty === 'Credit Memo' || ty === 'Refund') ? -1 : 1;
    var target = ty === 'Invoice' ? 'a_ar' : ty === 'Credit Memo' ? 'a_ar' : ty === 'Refund' ? (t.account || 'a_chk') : (t.account || 'a_undep');
    dr(target, sign * t.total, name);
    t.lines.forEach(function (l) { cr(l.acct || 'a_serv', sign * l.amount, { cust: t.cust, desc: l.desc, item: l.item }); });
    if (t.discount) dr('a_disc', sign * t.discount, name);
    if (t.tax) cr('a_boe', sign * t.tax, name);
    /* Inventory: relieve the asset into COGS at cost. */
    t.lines.forEach(function (l) {
      var it = S.item[l.item];
      if (it && it.type === 'Inventory' && it.cost) { dr('a_cogs', sign * it.cost * l.qty); cr('a_inv', sign * it.cost * l.qty); }
    });
    return P;
  }
  if (ty === 'Payment') {
    dr(t.account || 'a_undep', t.total, name);
    cr('a_ar', t.total, name);
    return P;
  }
  if (ty === 'Deposit') {
    dr(t.account || 'a_chk', t.total);
    t.lines.forEach(function (l) { cr(l.acct || 'a_undep', l.amount, { cust: l.cust, desc: l.desc }); });
    return P;
  }
  if (ty === 'Expense' || ty === 'Check' || ty === 'Cash Expense' || ty === 'Credit Card Expense') {
    cr(t.account || 'a_chk', t.total, name);
    t.lines.forEach(function (l) { dr(l.acct || 'a_uncE', l.amount, { cust: l.cust, vend: t.payee, desc: l.desc }); });
    return P;
  }
  if (ty === 'Credit Card Credit') {
    dr(t.account || 'a_mc', t.total, name);
    t.lines.forEach(function (l) { cr(l.acct || 'a_uncE', l.amount, { desc: l.desc }); });
    return P;
  }
  if (ty === 'Bill') {
    cr('a_ap', t.total, name);
    t.lines.forEach(function (l) { dr(l.acct || 'a_uncE', l.amount, { cust: l.cust, vend: t.payee, desc: l.desc }); });
    return P;
  }
  if (ty === 'Vendor Credit') {
    dr('a_ap', t.total, name);
    t.lines.forEach(function (l) { cr(l.acct || 'a_uncE', l.amount, { vend: t.payee, desc: l.desc }); });
    return P;
  }
  if (/^Bill Payment/.test(ty)) {
    dr('a_ap', t.total, name);
    cr(t.account || 'a_chk', t.total, name);
    return P;
  }
  if (ty === 'Sales Tax Payment') {
    dr('a_boe', t.total); cr(t.account || 'a_chk', t.total);
    return P;
  }
  if (ty === 'Transfer') {
    dr(t.toAccount, t.total); cr(t.account, t.total);
    return P;
  }
  if (ty === 'Journal Entry' || ty === 'Inventory Qty Adjust') {
    t.lines.forEach(function (l) { if (l.debit) dr(l.acct, l.debit, { cust: l.cust, vend: l.vend, desc: l.desc }); if (l.credit) cr(l.acct, l.credit, { cust: l.cust, vend: l.vend, desc: l.desc }); });
    return P;
  }
  if (ty === 'Credit Card Payment') {
    dr(t.toAccount || 'a_mc', t.total); cr(t.account || 'a_chk', t.total);
    return P;
  }
  return P;
};

/* Balance of an account in its natural sign (assets/expenses debit-positive,
   liabilities/equity/income credit-positive). opts: {from, to, cust, vend, children} */
L.balance = function (acctId, opts) {
  opts = opts || {};
  var ids = [acctId];
  if (opts.children !== false) (function add(id) { S.accounts.forEach(function (a) { if (a.parent === id) { ids.push(a.id); add(a.id); } }); })(acctId);
  var sum = 0;
  S.txns.forEach(function (t) {
    if (opts.from && t.date < opts.from) return;
    if (opts.to && t.date > opts.to) return;
    if (opts.cash && !L.cashBasisIncluded(t)) return;
    L.postings(t).forEach(function (p) {
      if (ids.indexOf(p.acct) < 0) return;
      if (opts.cust && p.cust !== opts.cust) return;
      sum += p.amt;
    });
  });
  return U.r2(S.isDebit(acctId) ? sum : -sum);
};
L.cashBasisIncluded = function (t) { return ['Invoice', 'Bill', 'Credit Memo', 'Vendor Credit'].indexOf(t.type) < 0; };
/* All postings with their transaction, for registers and detail reports. */
L.entries = function (filter) {
  var out = [];
  S.txns.forEach(function (t) {
    L.postings(t).forEach(function (p) { if (!filter || filter(p, t)) out.push({ t: t, p: p }); });
  });
  out.sort(function (a, b) { return a.t.date < b.t.date ? -1 : a.t.date > b.t.date ? 1 : a.t.created - b.t.created; });
  return out;
};

/* Open balance of a receivable/payable document after payments and credits. */
L.applied = function (docId) {
  var sum = 0;
  S.txns.forEach(function (t) { (t.applied || []).forEach(function (a) { if (a.id === docId) sum += a.amount; }); });
  return U.r2(sum);
};
L.openBalance = function (t) {
  if (['Invoice', 'Bill'].indexOf(t.type) >= 0) return U.r2(t.total - L.applied(t.id));
  if (['Credit Memo', 'Vendor Credit'].indexOf(t.type) >= 0) return U.r2(-(t.total - L.applied(t.id)));
  if (t.type === 'Payment' || /^Bill Payment/.test(t.type)) {
    var used = (t.applied || []).reduce(function (s, a) { return s + (a.credit ? -a.amount : a.amount); }, 0);
    return U.r2(-(t.total - used));
  }
  return 0;
};
L.custBalance = function (custId, withSubs) {
  var ids = [custId];
  if (withSubs !== false) S.customers.forEach(function (c) { if (c.parent === custId) ids.push(c.id); });
  var sum = 0;
  S.txns.forEach(function (t) {
    if (ids.indexOf(t.cust) < 0 || t.hidden) return;
    if (['Invoice', 'Credit Memo', 'Payment'].indexOf(t.type) >= 0) sum += L.openBalance(t);
  });
  return U.r2(sum);
};
L.vendBalance = function (vendId) {
  var sum = 0;
  S.txns.forEach(function (t) {
    if (t.payee !== vendId || t.hidden) return;
    if (['Bill', 'Vendor Credit'].indexOf(t.type) >= 0) sum += L.openBalance(t);
  });
  return U.r2(sum);
};

/* Status text the lists show. Returns { text, sub, tone: 'overdue'|'due'|'paid'|'closed'|'open'|'deposited'|'applied' } */
L.status = function (t, today) {
  today = today || U.today();
  var ty = t.type;
  if (ty === 'Invoice') {
    var open = L.openBalance(t);
    if (open <= 0.004) {
      var deposited = L.isDeposited(t);
      return deposited ? { text: 'Deposited', tone: 'deposited' } : { text: 'Paid', tone: 'paid' };
    }
    var dd = U.diffDays(t.due, today), partial = open < t.total - 0.004;
    var sub = partial ? 'Partially paid, ' + U.money(open) + ' due' : '';
    if (dd < 0) return { text: 'Overdue ' + (-dd) + ' day' + (dd === -1 ? '' : 's'), sub: sub, tone: 'overdue' };
    if (dd === 0) return { text: 'Due today', sub: sub, tone: 'due' };
    if (dd === 1) return { text: 'Due tomorrow', sub: sub, tone: 'due' };
    return { text: 'Due in ' + dd + ' days', sub: sub, tone: 'due' };
  }
  if (ty === 'Bill') {
    var ob = L.openBalance(t);
    if (ob <= 0.004) return { text: 'Paid', tone: 'paid' };
    var d2 = U.diffDays(t.due, today);
    if (d2 < 0) return { text: 'Overdue', sub: (-d2) + ' days ago', tone: 'overdue' };
    if (d2 <= 7) return { text: 'Due soon', sub: d2 === 0 ? 'Due today' : 'Due in ' + d2 + ' day' + (d2 === 1 ? '' : 's'), tone: 'due' };
    return { text: 'Due later', sub: 'Due in ' + d2 + ' days', tone: 'open' };
  }
  if (ty === 'Payment') return { text: 'Closed', tone: 'closed' };
  if (ty === 'Sales Receipt' || ty === 'Refund') return { text: 'Paid', tone: 'paid' };
  if (ty === 'Credit Memo') return L.openBalance(t) < -0.004 ? { text: 'Unapplied', tone: 'open' } : { text: 'Applied', tone: 'closed' };
  if (ty === 'Estimate') return { text: t.status || 'Pending', tone: t.status === 'Closed' || t.status === 'Converted' || t.status === 'Rejected' ? 'closed' : 'open' };
  if (ty === 'Purchase Order') return { text: t.status || 'Open', tone: t.status === 'Closed' ? 'closed' : 'open' };
  if (['Time Charge', 'Charge', 'Credit', 'Billable Expense Charge'].indexOf(ty) >= 0) return { text: t.status || 'Open', tone: t.status === 'Open' ? 'open' : 'closed' };
  return { text: '', tone: '' };
};
/* A payment counts as deposited once it no longer sits in Undeposited Funds. */
L.isDeposited = function (inv) {
  var pays = S.txns.filter(function (t) { return t.type === 'Payment' && (t.applied || []).some(function (a) { return a.id === inv.id && a.amount > 0; }); });
  if (!pays.length) return false;
  return pays.every(function (p) { return p.account !== 'a_undep' || p.deposited; });
};

/* ───────────── load the sample company ───────────── */
function load() {
  SHIFT = U.diffDays(U.today(), D.BASE_DATE);
  S.company = Object.assign({}, D.company);
  S.accounts = []; S.acct = {};
  D.accounts.forEach(function (r) {
    var a = { id: r[0], name: r[1], parent: r[2], type: r[3], detail: r[4], target: r[5], bankBalance: r[6], active: true, desc: '' };
    S.accounts.push(a); S.acct[a.id] = a;
  });
  S.customers = []; S.cust = {};
  D.customers.forEach(function (r) {
    var c = { id: r[0], name: r[1], company: r[2], parent: r[3], phone: r[4], email: r[5], street: r[6], city: r[7], state: { c_pye: 'NJ', c_sushi: 'NJ', c_dukes: 'AZ', c_video: 'AZ' }[r[0]] || (r[6] ? 'CA' : ''), zip: r[8], first: r[9], last: r[10], active: true, notes: '', terms: 'Net 30', taxable: true, type: '' };
    S.customers.push(c); S.cust[c.id] = c;
  });
  S.vendors = []; S.vend = {};
  D.vendors.forEach(function (r) {
    var v = { id: r[0], name: r[1], company: r[2], phone: r[3], email: r[4], street: r[5], city: r[6], state: r[5] ? 'CA' : '', zip: r[7], track1099: r[8], active: true, terms: 'Net 30', notes: '' };
    S.vendors.push(v); S.vend[v.id] = v;
  });
  S.items = []; S.item = {};
  D.items.forEach(function (r) {
    var it = { id: r[0], name: r[1], desc: r[2], category: r[3], sku: r[4], type: r[5], price: r[6], cost: r[7], qty: r[8], incomeAcct: r[9], expenseAcct: r[10], taxable: r[11], active: true, reorder: null, purchDesc: '' };
    S.items.push(it); S.item[it.id] = it;
  });
  S.txns = []; S.txn = {};
  var tax = D.company.taxRates[0].rate;
  var invByKey = {};

  D.sales.forEach(function (s) {
    var t = { type: s.type, no: s.no, date: sh(s.date), cust: s.cust, memo: s.memo || '', status: s.status, terms: s.terms, lines: s.lines.map(lineFromSale), taxRate: tax, account: s.depositTo || s.payFrom, hours: s.hours };
    if (t.type === 'Refund') t.account = s.payFrom;
    if (t.terms) t.due = U.addDays(t.date, U.termsDays(t.terms));
    if (t.type === 'Estimate') t.expires = U.addDays(t.date, 30);
    settle(t, s.total);
    S.add(t, true);
    if (t.type === 'Invoice' || t.type === 'Credit Memo') invByKey[t.type + t.no] = t;
  });
  D.payments.forEach(function (p) {
    var t = { type: 'Payment', no: p.no, date: sh(p.date), cust: p.cust, total: p.amount, account: p.depositTo, memo: p.memo || '', method: p.no ? 'Check' : '', lines: [], applied: [] };
    p.apply.forEach(function (a) {
      var doc = invByKey['Invoice' + a[0]] || invByKey['Credit Memo' + a[0]];
      if (doc) t.applied.push(a[1] < 0 ? { id: doc.id, amount: Math.abs(a[1]), credit: true } : { id: doc.id, amount: a[1] });
    });
    S.add(t, true);
  });
  /* Mark payments that sit in deposits as deposited, by amount. */
  D.deposits.forEach(function (d) {
    var t = { type: 'Deposit', no: '', date: sh(d.date), account: d.account, total: d.total, memo: d.memo, lines: d.lines.map(function (l) { return { acct: l[0], amount: l[1], desc: l[2] }; }) };
    S.add(t, true);
  });
  S.txns.forEach(function (t) {
    if ((t.type === 'Payment' || t.type === 'Sales Receipt') && t.account === 'a_undep' && U.diffDays(U.today(), t.date) > 26) t.deposited = true;
  });
  D.expenses.forEach(function (e) {
    var t = { type: e.type, no: e.no, date: sh(e.date), payee: e.payee, account: e.payFrom, memo: e.memo || '', lines: e.lines.map(function (l) { return { acct: l[0], amount: l[1], desc: l[2] || '', cust: l[3] || '' }; }), method: e.type === 'Check' ? 'Check' : '' };
    t.total = U.r2(t.lines.reduce(function (s, l) { return s + l.amount; }, 0));
    if (e.type === 'Credit Card Credit') t.lines = [{ acct: 'a_chk', amount: e.total, desc: 'Payment' }];
    S.add(t, true);
  });
  var billsByVend = {};
  D.bills.forEach(function (b) {
    var t = { type: 'Bill', no: b.no, date: sh(b.date), due: sh(b.dueDate), terms: b.terms, payee: b.payee, memo: '', lines: b.lines.map(function (l) { return { acct: l[0], amount: l[1], desc: l[2] || '', cust: l[3] || '', billable: !!l[3] }; }) };
    t.total = b.total;
    S.add(t, true);
    (billsByVend[b.payee] = billsByVend[b.payee] || []).push(t);
  });
  D.billPayments.forEach(function (p) {
    var t = { type: p.cc ? 'Bill Payment (Credit Card)' : 'Bill Payment', no: p.no, date: sh(p.date), payee: p.payee, account: p.payFrom, total: p.amount, lines: [], applied: [] };
    p.apply.forEach(function (a) {
      var bill = (billsByVend[a[0]] || []).filter(function (b) { return Math.abs(b.total - a[1]) < 0.005 && L.applied(b.id) < 0.005; })[0];
      if (bill) t.applied.push({ id: bill.id, amount: a[1] });
    });
    S.add(t, true);
  });
  D.purchaseOrders.forEach(function (p) {
    S.add({ type: 'Purchase Order', no: p.no, date: sh(p.date), payee: p.payee, total: p.total, status: p.status, lines: p.lines.map(function (l) { return { acct: l[0], amount: l[1], desc: l[2] || '' }; }) }, true);
  });
  D.taxPayments.forEach(function (p) {
    S.add({ type: 'Sales Tax Payment', no: '', date: sh(p.date), account: p.payFrom, total: p.total, memo: p.memo, lines: [] }, true);
  });

  /* Month-level calibration (hidden), so the Home P&L card opens on the observed month. */
  (D.calTargets || []).forEach(function (c, ci) {
    var from = sh(c.from), to = sh(c.to);
    var mj = { type: 'Journal Entry', no: 'CAL-' + (ci + 1), date: from, memo: 'Period calibration', hidden: true, system: true, lines: [] };
    var types = c.group === 'income' ? ['Income', 'Other Income'] : ['Expenses', 'Cost of Goods Sold', 'Other Expense'];
    var accs = S.accounts.filter(function (a) { return types.indexOf(a.type) >= 0; });
    var vals = accs.map(function (a) { return L.balance(a.id, { from: from, to: to, children: false }); });
    var cur = U.r2(vals.reduce(function (x, y) { return x + y; }, 0));
    if (Math.abs(cur) < 0.01) return;
    var k = c.target / cur, off = 0, sum = 0;
    function post(a, gap) {
      if (Math.abs(gap) < 0.005) return;
      sum += gap;
      if (S.isDebit(a)) { mj.lines.push({ acct: a.id, debit: gap > 0 ? gap : 0, credit: gap < 0 ? -gap : 0 }); off -= gap; }
      else { mj.lines.push({ acct: a.id, credit: gap > 0 ? gap : 0, debit: gap < 0 ? -gap : 0 }); off += gap; }
    }
    accs.forEach(function (a, i) { post(a, U.r2(vals[i] * k - vals[i])); });
    var big = accs[vals.indexOf(Math.max.apply(null, vals))];
    post(big, U.r2(c.target - (cur + sum)));
    off = U.r2(off);
    if (Math.abs(off) > 0.004) mj.lines.push(off > 0 ? { acct: 'a_chk', debit: off, credit: 0 } : { acct: 'a_chk', debit: 0, credit: -off });
    if (mj.lines.length) S.add(mj, true);
  });

  /* Summarized January to June activity so YTD P&L opens on the observed numbers. */
  var yStart = U.toDate(U.today()).getFullYear() + '-01-01';
  var sumDate = U.toDate(U.today()).getFullYear() + '-06-30';
  var je = { type: 'Journal Entry', no: 'SUM-1', date: sumDate, memo: 'Summarized activity, January to June', hidden: true, lines: [], system: true };
  var plOffset = 0;
  S.accounts.filter(function (a) { return !S.isBS(a); }).forEach(function (a) {
    var id = a.id;
    var now = L.balance(id, { from: yStart, children: false });
    var gap = U.r2((D.ytdTargets[id] || 0) - now);
    if (Math.abs(gap) < 0.005) return;
    if (S.isDebit(id)) { je.lines.push({ acct: id, debit: gap > 0 ? gap : 0, credit: gap < 0 ? -gap : 0 }); plOffset -= gap; }
    else { je.lines.push({ acct: id, credit: gap > 0 ? gap : 0, debit: gap < 0 ? -gap : 0 }); plOffset += gap; }
  });
  plOffset = U.r2(plOffset);
  if (Math.abs(plOffset) > 0.004) je.lines.push(plOffset > 0 ? { acct: 'a_chk', debit: plOffset, credit: 0 } : { acct: 'a_chk', debit: 0, credit: -plOffset });
  S.add(je, true);

  /* Opening balances so every balance sheet account lands on the observed number. */
  var ob = { type: 'Journal Entry', no: 'OB-1', date: (U.toDate(U.today()).getFullYear() - 1) + '-12-31', memo: 'Opening balances', hidden: true, lines: [], system: true };
  var off = 0;
  S.accounts.forEach(function (a) {
    if (a.target == null || !S.isBS(a)) return;
    var now = L.balance(a.id, { children: false });
    var gap = U.r2(a.target - now);
    if (Math.abs(gap) < 0.005) return;
    if (S.isDebit(a)) { ob.lines.push({ acct: a.id, debit: gap > 0 ? gap : 0, credit: gap < 0 ? -gap : 0 }); off -= gap; }
    else { ob.lines.push({ acct: a.id, credit: gap > 0 ? gap : 0, debit: gap < 0 ? -gap : 0 }); off += gap; }
  });
  off = U.r2(off);
  if (Math.abs(off) > 0.004) ob.lines.push(off > 0 ? { acct: 'a_re', debit: off, credit: 0 } : { acct: 'a_re', debit: 0, credit: -off });
  S.add(ob, true);

  /* Bank feed. */
  S.bankFeed = {};
  Object.keys(D.bankFeed).forEach(function (acc) {
    S.bankFeed[acc] = D.bankFeed[acc].map(function (r, i) {
      var f = { id: 'bf_' + acc + i, account: acc, date: sh(r[0]), desc: r[1], spent: r[2], received: r[3], kind: r[4], hint: r[5], side: r[6] || (r[2] ? 'vendor' : 'customer'), warn: r[7] === 'warn', state: 'pending', payee: '', category: '', memo: '' };
      if (f.hint) {
        var h = f.hint;
        var cands = S.txns.filter(function (t) {
          if (t.hidden || t.type !== h.type) return false;
          if (Math.abs(t.total - h.amount) > 0.005) return false;
          if (h.no && t.no !== h.no) return false;
          return true;
        });
        f.matches = cands.map(function (t) { return t.id; });
        if (h.multi && f.matches.length < h.multi) f.matches = f.matches.concat(f.matches);
      }
      return f;
    });
  });
  S.rules = JSON.parse(JSON.stringify(D.rules));
  S.recurring = D.recurring.map(function (r) { return Object.assign({}, r, { prev: sh(r.prev), next: sh(r.next) }); });
  S.contractors = JSON.parse(JSON.stringify(D.contractors));
  S.employees = [];
  S.tasks = [];
  S.bookmarks = [
    { label: 'Invoices', route: 'invoices' }, { label: 'Expense transactions', route: 'expenses' },
    { label: 'Bank transactions', route: 'banking' }, { label: 'Reports', route: 'standardreports' }
  ];
  S.users = [{ name: 'Craig Carlson', email: 'craig@craigsdesign.example', role: 'Primary admin', status: 'Active' }];
  S.favorites = { 'Accounts receivable aging summary': true, 'Balance Sheet': true, 'Profit and Loss': true };
  S.settings = {
    preferredTerms: 'Net 30', deliveryMethod: 'Print later', shipping: false, customTxnNumbers: false, serviceDate: false,
    discount: true, deposit: false, tips: false, tags: true, showProductColumn: true, showSku: false, priceRules: false,
    trackQty: true, trackInventory: true, lateFees: false, itemsOnExpense: true, tagsOnExpense: true, trackByCustomer: true,
    billable: true, usePO: true, fiscalMonth: 'January', taxYear: 'Same as fiscal year', method: 'Accrual', closeBooks: false,
    acctNumbers: false, classes: false, locations: false, prefill: true, autoCredits: true, autoInvoiceUnbilled: false,
    autoBillPayments: true, projects: false, currency: 'United States Dollar', multicurrency: false, network: true,
    dateFormat: 'mm/dd/yyyy', numberFormat: '123,456.00', customerLabel: 'Customers', warnDuplicateCheck: true,
    warnDuplicateBill: false, signOutAfter: '3 hours'
  };
  S.audit = [];
}

/* ───────────── icons (svg path strings) ───────────── */
var ICONS = {
  dot: '<circle cx="12" cy="12" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  bookmark: '<path d="M7 4h10v16l-5-3.5L7 20z"/>',
  home: '<path d="M4 11.5 12 5l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  feed: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  reports: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-5 3 3 5-6"/>',
  apps: '<circle cx="6" cy="6" r="1.3"/><circle cx="12" cy="6" r="1.3"/><circle cx="18" cy="6" r="1.3"/><circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/><circle cx="6" cy="18" r="1.3"/><circle cx="12" cy="18" r="1.3"/><circle cx="18" cy="18" r="1.3"/>',
  customize: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  caretDown: '<path d="m6 9 6 6 6-6"/>',
  caretUp: '<path d="m6 15 6-6 6 6"/>',
  caretRight: '<path d="m9 6 6 6-6 6"/>',
  caretLeft: '<path d="m15 6-6 6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6"/><circle cx="12" cy="16.5" r=".6" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/>',
  export: '<path d="M14 3h7v7"/><path d="M21 3 11 13"/><path d="M19 14v6H4V5h6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  filter: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  kebab: '<circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M5 3v5h5M19 21v-5h-5"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  attach: '<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
  comment: '<path d="M4 5h16v11H8l-4 4z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8l1.2 2.8L16 12l-2.8 1.2L12 16l-1.2-2.8L8 12l2.8-1.2z"/>',
  bank: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.3 1.9A3 3 0 0 1 12 14a3 3 0 0 1-2.7-1.1A3 3 0 0 1 4 11z"/><path d="M5 13v7h14v-7"/><path d="M10 20v-4h4v4"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3.2 3.7M6.6 6.6A15 15 0 0 0 3 12s4 6 9 6a9 9 0 0 0 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  drag: '<circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  phoneDev: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 4 6"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>',
  diamond: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  collapse: '<path d="M4 6h16M4 12h10M4 18h16"/><path d="m20 10-3 2 3 2"/>',
  chat: '<path d="M5 5h14v10H9l-4 4z"/><path d="M9 10h6"/>',
  truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  box: '<path d="M3 8 12 3l9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
};
QB.ICONS = ICONS;

/* Ready-made lists for combos. */
QB.lists = {
  customers: function () {
    var out = [];
    S.customers.filter(function (c) { return c.active && !c.parent; }).sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (c) {
      out.push({ value: c.id, label: c.name, sub: 'Customer' });
      S.customers.filter(function (s) { return s.parent === c.id && s.active; }).forEach(function (s) { out.push({ value: s.id, label: s.name, sub: 'Sub-customer of ' + c.name, depth: 1 }); });
    });
    return out;
  },
  vendors: function () { return S.vendors.filter(function (v) { return v.active; }).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (v) { return { value: v.id, label: v.name, sub: 'Vendor' }; }); },
  payees: function () { return QB.lists.vendors().concat(QB.lists.customers().map(function (c) { return Object.assign({}, c, { sub: 'Customer', depth: 0 }); })); },
  items: function () { return S.items.filter(function (i) { return i.active; }).map(function (i) { return { value: i.id, label: i.name, sub: i.category || i.type }; }); },
  accounts: function (types) {
    return S.ordered().filter(function (a) { return a.active !== false && (!types || types.indexOf(a.type) >= 0); }).map(function (a) { return { value: a.id, label: S.fullName(a.id), sub: a.type, depth: 0 }; });
  },
  categories: function () { return QB.lists.accounts(['Expenses', 'Cost of Goods Sold', 'Other Expense', 'Other Current Assets', 'Fixed Assets', 'Other Current Liabilities', 'Income', 'Other Income', 'Equity', 'Long Term Liabilities', 'Bank', 'Credit Card']); },
  payFrom: function () { return QB.lists.accounts(['Bank', 'Credit Card']); }
};

/* ───────────── registries ───────────── */
QB.views = {}; QB.forms = {}; QB.reports = {};
QB.view = function (name, fn) { QB.views[name] = fn; };
QB.form = function (name, fn) { QB.forms[name] = fn; };
QB.report = function (name, fn) { QB.reports[name] = fn; };

/* Route table: path -> { app, title, nav (sub item key) } */
QB.APPS = [
  { key: 'accounting', label: 'Accounting', icon: 'acc', color: '#00c2b2', home: 'banking', items: [
    ['banking', 'Bank transactions'], ['apptransactions', 'Integration transactions'], ['receipts', 'Receipts'], ['reconcile', 'Reconcile'],
    ['olbrules', 'Rules'], ['chartofaccounts', 'Chart of accounts'], ['recurring', 'Recurring transactions'], ['my-accountant', 'My accountant']] },
  { key: 'expenses', label: 'Expenses & Bills', homeLabel: 'Expenses & Pay Bills', icon: 'exp', color: '#21d07a', home: 'expense-overview', items: [
    ['expense-overview', 'Overview'], ['expenses', 'Expense transactions'], ['vendors', 'Vendors'], ['bills', 'Bills'], ['bill-payments', 'Bill payments'],
    ['mileage', 'Mileage'], ['contractors', 'Contractors'], ['1099FilingDetails', '1099s']] },
  { key: 'sales', label: 'Sales & Get Paid', icon: 'sal', color: '#00d974', home: 'incomeoverview', items: [
    ['incomeoverview', 'Overview'], ['sales', 'Sales transactions'], ['invoices', 'Invoices'], ['recurringsales', 'Recurring payments'],
    ['salesorders', 'Sales orders'], ['commerce', 'Sales channels'], ['paymentsdeposits', 'QuickBooks payouts'], ['items', 'Products & services']] },
  { key: 'customers', label: 'Customer Hub', icon: 'cus', color: '#21e2c4', home: 'customers-overview', items: [
    ['customers-overview', 'Overview'], ['customers', 'Customers & leads'], ['estimates', 'Estimates'], ['appointments', 'Appointments'], ['reviews', 'Reviews']] },
  { key: 'payroll', label: 'Payroll', icon: 'pay', color: '#38b6ff', home: 'payroll-signup', premium: true, items: [] },
  { key: 'team', label: 'Team', icon: 'team', color: '#4bb4ff', home: 'employees', items: [['employees', 'Employees'], ['team-contractors', 'Contractors']] },
  { key: 'time', label: 'Time', icon: 'time', color: '#36c2ff', home: 'time', items: [['time', 'Time entries'], ['schedule', 'Schedule']] },
  { key: 'inventory', label: 'Inventory', icon: 'inv', color: '#4f7cff', home: 'inventory-overview', items: [
    ['inventory-overview', 'Overview'], ['inventory', 'Inventory'], ['purchase-orders', 'Purchase orders'], ['itemreceipts', 'Item receipts'],
    ['inv-salesorders', 'Sales orders'], ['shipping', 'Shipping labels']] },
  { key: 'salestax', label: 'Sales Tax', icon: 'tax', color: '#ff6c96', home: 'tax', items: [['tax', 'Overview']] },
  { key: 'businesstax', label: 'Business Tax', icon: 'btax', color: '#ff7a8a', home: 'business-tax', items: [['business-tax', 'Overview'], ['tax-se', 'Tax summary']] },
  { key: 'lending', label: 'Lending', icon: 'lend', color: '#19d38a', home: 'lending', items: [['lending', 'Overview']] },
  { key: 'marketing', label: 'Marketing', icon: 'mkt', color: '#ffbf00', home: 'marketing', premium: true, items: [] }
];
/* route -> app key, for routes not listed as nav items. */
var ROUTE_APP = {
  customerdetail: 'customers', vendordetail: 'expenses', register: 'accounting', reconcileAccount: 'accounting',
  'payroll-signup': 'payroll', marketing: 'marketing', 'customer-leads': 'customers', itemdetail: 'sales'
};
QB.appOf = function (route) {
  if (ROUTE_APP[route]) return ROUTE_APP[route];
  for (var i = 0; i < QB.APPS.length; i++) {
    if (QB.APPS[i].home === route) return QB.APPS[i].key;
    for (var j = 0; j < QB.APPS[i].items.length; j++) if (QB.APPS[i].items[j][0] === route) return QB.APPS[i].key;
  }
  return null;
};
QB.REPORT_ROUTES = ['standardreports', 'customreports', 'managementreports', 'kpis', 'cashflow', 'budgets', 'report'];
/* Routes that show no secondary nav. */
var BARE = ['home', 'business-feed', 'report', 'reconcileAccount', 'settings'];
function routeTitle(name) {
  for (var i = 0; i < QB.APPS.length; i++) for (var j = 0; j < QB.APPS[i].items.length; j++) if (QB.APPS[i].items[j][0] === name) return QB.APPS[i].items[j][1];
  var extra = { settings: 'Settings', usermngt: 'Manage users', customformstyles: 'Custom form styles', lists: 'All lists', auditlog: 'Audit log', importdata: 'Import data', exportdata: 'Export data', reclassify: 'Reclassify transactions', billing: 'Subscriptions and billing', 'payroll-signup': 'Payroll', marketing: 'Marketing', customreports: 'Custom reports', managementreports: 'Management reports', kpis: 'KPIs', cashflow: 'Cash flow', budgets: 'Budgets', reconcileAccount: 'Reconcile', attachments: 'Attachments', customfields: 'Custom fields', resolution: 'Resolution center', workerscomp: "Workers' comp" };
  if (extra[name]) return extra[name];
  return { home: 'Home', 'business-feed': 'Feed', standardreports: 'Standard reports', report: 'Report', customerdetail: 'Customer', vendordetail: 'Vendor', register: 'Register', settings: 'Settings' }[name] || 'QuickBooks';
}
QB.routeTitle = routeTitle;
QB.BARE = BARE;

QB.CREATE = [
  ['Customers', [['Invoice', 'form:Invoice'], ['Receive payment', 'form:Receive Payment'], ['Statement', 'form:Statement'], ['Estimate', 'form:Estimate'], ['Credit memo', 'form:Credit Memo'], ['Sales receipt', 'form:Sales Receipt'], ['Recurring payment', 'form:Recurring payment'], ['Refund receipt', 'form:Refund'], ['Delayed credit', 'form:Delayed Credit'], ['Delayed charge', 'form:Delayed Charge'], ['Add customer', 'new:customer']]],
  ['Vendors', [['Expense', 'form:Expense'], ['Check', 'form:Check'], ['Bill', 'form:Bill'], ['Pay bills', 'form:Pay Bills'], ['Purchase order', 'form:Purchase Order'], ['Vendor credit', 'form:Vendor Credit'], ['Credit card credit', 'form:Credit Card Credit'], ['Print checks', 'form:Print Checks'], ['Add vendor', 'new:vendor']]],
  ['Team', [['Payroll', 'go:payroll-signup', true], ['Single time activity', 'form:Single time activity'], ['Weekly timesheet', 'form:Weekly timesheet'], ['Add contractor', 'new:contractor']]],
  ['Other', [['Task', 'form:Task'], ['Bank deposit', 'form:Deposit'], ['Transfer', 'form:Transfer'], ['Journal entry', 'form:Journal Entry'], ['Inventory adjustment', 'form:Inventory Qty Adjust'], ['Pay down credit card', 'form:Credit Card Payment'], ['Add product/service', 'new:item'], ['New chat', 'shell:chat', false, true]]]
];
QB.GEAR = [
  ['YOUR COMPANY', [['Account and settings', 'go:settings?tab=company'], ['Manage users', 'go:usermngt'], ['Custom form styles', 'go:customformstyles'], ['Default report settings', 'go:settings?tab=reports'], ['Chart of accounts', 'go:chartofaccounts'], ['Payroll settings', 'go:payroll-signup'], ["Workers' comp", 'go:workerscomp'], ['Get the desktop app', 'info:desktop'], ['Get the mobile app', 'info:mobile'], ['Additional info', 'go:settings?tab=company', true]]],
  ['LISTS', [['All lists', 'go:lists'], ['Products and services', 'go:items'], ['Recurring transactions', 'go:recurring'], ['Attachments', 'go:attachments'], ['Custom fields', 'go:customfields'], ['Rules', 'go:olbrules']]],
  ['TOOLS', [['Reclassify transactions', 'go:reclassify'], ['Order checks', 'info:checks', false, true], ['Import data', 'go:importdata'], ['Import desktop data', 'info:importdesktop'], ['Export data', 'go:exportdata'], ['Reconcile', 'go:reconcile'], ['Budgeting', 'go:budgets'], ['Audit log', 'go:auditlog'], ['Share screen', 'info:share'], ['Resolution center', 'go:resolution']]],
  ['PROFILE', [['Subscriptions and billing', 'go:billing'], ['Feedback', 'shell:feedback'], ['Privacy', 'info:privacy'], ['Your Privacy Choices', 'info:privacy']]]
];

/* ───────────── actions ─────────────
   Every clickable thing carries data-act="verb:arg". Views can register
   their own verbs with QB.on('verb', fn(arg, el)). */
var handlers = {};
QB.on = function (verb, fn) { handlers[verb] = fn; };
QB.act = function (act, el) {
  if (!act) return;
  var i = act.indexOf(':'), verb = i < 0 ? act : act.slice(0, i), arg = i < 0 ? '' : act.slice(i + 1);
  if (handlers[verb]) return handlers[verb](arg, el);
  console.warn('No handler for', act);
};

QB.load = load;
export { U, S, L };
