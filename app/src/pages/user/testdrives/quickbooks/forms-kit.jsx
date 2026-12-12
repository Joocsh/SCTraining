/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: what every transaction form shares
   (was the first part of QuickBooks/qbo-forms.js, plus UI.formFrame of
   qbo-core.js), drawn by React.

   A form is a frame: frame(o) puts it in #qbLayer at once and returns its
   ctx, as before. o.body, o.right, o.tabsRight and the footer parts are
   functions of nothing that return JSX; the frame calls them again each
   time it is drawn (ctx.redraw()), so what they show follows the form's
   own state. Inputs keep the values typed in them (they are uncontrolled:
   their first value is fixed when they are made).
   - ctx.out(k, x): what the plain page wrote in [data-o="k"]; the body
     shows it with ctx.O(k, first).
   - showErrors(): the red banner, the red fields and the messages under
     them, kept as data (ctx.errs: a field's name, or grid:row:column).
   ══════════════════════════════════════════════════════════ */
import { Children, Fragment, cloneElement, isValidElement } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, H, on, refs, now, addItem, removeItem } from './ui.jsx';

export { QB, U, S, L, UI, H, on, refs, now, addItem, removeItem };
export const money = U.money, num = U.parseMoney, r2 = U.r2;
/* what the other form files hand back (the grid, the list drawers' helpers) */
export const KIT = {};

/* ───────── small helpers ───────── */
export function ic(n, c) { return UI.icon(n, c); }
export function later(fn) { setTimeout(fn, 0); }
export function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
export function q4(n) { return Math.round((+n || 0) * 10000) / 10000; }
export function fmtQty(q) { if (q === '' || q == null) return ''; var n = +q; return isNaN(n) ? '' : String(q4(n)); }
export function amt(v) { return v === '' || v == null ? '' : U.num(v); }
export function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
export function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
export function fmtSize(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
export function lc(s) { return String(s).charAt(0).toLowerCase() + String(s).slice(1); }
var NAMES = {
  'Charge': 'Delayed charge', 'Credit': 'Delayed credit', 'Refund': 'Refund receipt', 'Inventory Qty Adjust': 'Inventory adjustment',
  'Credit Card Payment': 'Credit card payment', 'Time Charge': 'Time activity', 'Time Activity': 'Time activity', 'Deposit': 'Deposit'
};
export function typeName(type) { return NAMES[type] || type; }
export function label(t) { return typeName(t.type) + (t.no && /^[\w-]+$/.test(t.no) ? ' ' + t.no : ''); }
export function custAddress(c) {
  if (!c) return '';
  var a = [], nm = [c.first, c.last].filter(Boolean).join(' ');
  if (nm) a.push(nm);
  if (c.company && c.company !== nm) a.push(c.company); else if (!nm) a.push(c.name);
  if (c.street) a.push(c.street);
  var cs = [c.city, [c.state, c.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  if (cs) a.push(cs);
  return a.join('\n');
}
export function vendAddress(v) {
  if (!v) return '';
  var a = [v.company || v.name];
  if (v.street) a.push(v.street);
  var cs = [v.city, [v.state, v.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  if (cs) a.push(cs);
  return a.join('\n');
}
export function payeeAddress(id) { return S.vend[id] ? vendAddress(S.vend[id]) : S.cust[id] ? custAddress(S.cust[id]) : ''; }
export function nameOf(id) { return S.vend[id] ? S.vend[id].name : S.cust[id] ? S.custName(id) : ''; }
export function taxRates() { return S.company.taxRates || []; }
export function taxById(id) { return taxRates().filter(function (r) { return r.id === id; })[0]; }
export function taxIdFor(t) {
  if (t && t.taxId && taxById(t.taxId)) return t.taxId;
  if (t && t.taxRate != null) {
    var m = taxRates().filter(function (r) { return Math.abs(r.rate - t.taxRate) < 1e-9; })[0];
    if (m) return m.id;
  }
  return S.company.defaultTax || (taxRates()[0] || {}).id;
}
/* Invoices, sales receipts, credit memos and refunds share one number sequence. */
var SALES_SEQ = ['Invoice', 'Sales Receipt', 'Credit Memo', 'Refund'];
export function nextSalesNo() { return String(Math.max.apply(null, SALES_SEQ.map(function (ty) { return +S.nextNo(ty); }))); }
export function acctOpts(types, extra) {
  return S.ordered().filter(function (a) { return a.active !== false && (types.indexOf(a.type) >= 0 || (extra || []).indexOf(a.id) >= 0); })
    .map(function (a) { return [a.id, S.fullName(a.id)]; });
}
export function balText(id) { return S.acct[id] ? 'Balance ' + money(L.balance(id)) : ''; }
export function isCC(id) { return S.acct[id] && S.acct[id].type === 'Credit Card'; }
/* Inventory quantity on hand moves with sales and purchases. */
var QTY_DIR = { 'Invoice': -1, 'Sales Receipt': -1, 'Credit Memo': 1, 'Refund': 1, 'Expense': 1, 'Check': 1, 'Cash Expense': 1, 'Credit Card Expense': 1, 'Bill': 1, 'Vendor Credit': -1, 'Credit Card Credit': -1 };
export function applyQty(type, lines, sign) {
  var d = QTY_DIR[type]; if (!d) return;
  (lines || []).forEach(function (l) {
    var it = S.item[l.item];
    if (it && it.type === 'Inventory') it.qty = q4((+it.qty || 0) + d * sign * (+l.qty || 0));
  });
}
export function assign(target, src) { Object.keys(src).forEach(function (k) { target[k] = src[k]; }); return target; }
/* <option>s (the plain selOpts); the <select> takes the value as defaultValue (selValue) */
export function selOpts(list) {
  return list.map(function (o, i) {
    if (typeof o === 'string') o = [o, o];
    return <option key={i} value={o[0]}>{o[1]}</option>;
  });
}
export function selValue(list, value) {
  var v;
  list.forEach(function (o) { if (typeof o === 'string') o = [o, o]; if (v === undefined && String(o[0]) === String(value)) v = String(o[0]); });
  return v;
}
export function hoursText(h) { h = +h || 0; var hh = Math.floor(h), mm = Math.round((h - hh) * 60); if (mm === 60) { hh++; mm = 0; } return hh + ' hrs ' + (mm < 10 ? '0' : '') + mm + ' mins'; }
export function parseHours(s) {
  s = String(s || '').trim(); if (!s) return 0;
  var m = s.match(/^(\d+):(\d{1,2})$/);
  if (m) return q4(+m[1] + (+m[2]) / 60);
  var v = parseFloat(s); return isNaN(v) ? 0 : q4(v);
}
export function fmtHours(h) { h = +h || 0; if (!h) return ''; var hh = Math.floor(h), mm = Math.round((h - hh) * 60); if (mm === 60) { hh++; mm = 0; } return hh + ':' + (mm < 10 ? '0' : '') + mm; }
/* text with line breaks, as the plain page wrote it (escaped, \n -> <br>) */
export function br(s) {
  var parts = String(s).split('\n'), out = [];
  parts.forEach(function (p, i) { if (i) out.push(<br key={'b' + i} />); if (p) out.push(p); });
  return out;
}
function R(x) { return typeof x === 'function' ? x() : x; }

/* ───────── the form frame (UI.formFrame) ─────────
   opts: { title, tabs: [label], tabsRight, right, body, footer: { left, center, right }, cls }
   (all but title, tabs and cls: JSX or a function returning it).
   Returns the frame element; f.close() asks before discarding changes. */
UI.formFrame = function (opts) {
  var it = addItem('layer', function (it) {
    var ft = opts.footer || {};
    return (
      <div className="qb-form-ov">
        <div className={'qb-form' + (opts.cls ? ' ' + opts.cls : '')} ref={it.ref}>
          <header className="qb-form-head"><span className="qb-form-hist" title="Recent transactions" role="button" tabIndex={0}>{UI.icon('history')}</span><h1>{opts.title}</h1><span className="qb-grow"></span>{R(opts.right) || null}<button type="button" className="qb-form-ic" data-fact="help" aria-label="Help">{UI.icon('help')}</button><button type="button" className="qb-form-ic qb-ai-btn" data-fact="ai" aria-label="Assistant">{UI.icon('sparkle')}</button><button type="button" className="qb-form-ic" data-fact="close" aria-label="Close">{UI.icon('close')}</button></header>
          {opts.tabs ? <nav className="qb-form-tabs">{opts.tabs.map(function (t, i) { return <button key={i} type="button" className={(it.st.tab || 0) === i ? 'on' : ''} data-ftab={i}>{t}</button>; })}<span className="qb-grow"></span>{R(opts.tabsRight) || null}</nav> : null}
          <div className="qb-form-body">{it.st.top ? it.st.top() : null}<Fragment key="b">{R(opts.body)}</Fragment></div>
          <footer className="qb-form-foot"><div className="qb-form-foot-l">{R(ft.left) || null}</div><div className="qb-form-foot-c">{R(ft.center) || null}</div><div className="qb-form-foot-r">{R(ft.right) || null}</div></footer>
        </div>
      </div>
    );
  });
  var f = it.el;
  f._it = it;
  f.dirty = false;
  f.addEventListener('input', function () { f.dirty = true; });
  f.addEventListener('change', function () { f.dirty = true; });
  f.close = function (force) {
    if (f.dirty && !force) {
      UI.modal('Do you want to leave without saving?', <p>You have unsaved changes. If you leave now, they will be lost.</p>, {
        buttons: [['Stay', 'secondary'], ['Leave', 'primary', function () { removeItem(it); }]]
      });
      return;
    }
    removeItem(it);
  };
  f.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fact]'); if (!b) return;
    if (b.dataset.fact === 'close') f.close();
    else if (b.dataset.fact === 'help') QB.help();
    else if (b.dataset.fact === 'ai') QB.assistant();
  });
  return f;
};

/* ───────── frames ───────── */
var stack = [];
QB.onReset(function () { stack = []; });
export function topCtx() {
  for (var i = stack.length - 1; i >= 0; i--) { if (stack[i].f.isConnected) return stack[i]; stack.splice(i, 1); }
  return null;
}
QB.on('qbf', function (arg) { var c = topCtx(); if (c) c.fire(arg); });

/* The form being drawn: fld() and field() look up its errors. */
var RC = null;
export function drawing(ctx, fn) { var p = RC; RC = ctx; try { return fn(); } finally { RC = p; } }
export function rc() { return RC; }

/* errors as data */
function errKey(ctx, el) {
  var gs = ctx.grids || {};
  for (var k in gs) {
    var g = gs[k];
    if (g.host && g.host.contains(el)) {
      var tr = el.closest('tr[data-i]'), f = el.getAttribute('data-f');
      if (tr && f) return g.gid + ':' + tr.getAttribute('data-i') + ':' + f;
    }
  }
  return 'n:' + (el.getAttribute('name') || '');
}
export function hasErr(ctx, k) { return !!(ctx && ctx.errs && ctx.errs.some(function (e) { return e.k === k; })); }
export function errMsg(ctx, keys) {
  var e = ctx && ctx.errs && ctx.errs.filter(function (x) { return keys.indexOf(x.k) >= 0; })[0];
  return e ? e.msg : null;
}
export function ferr(msg) { return msg == null ? null : <div className="qbf-ferr">{ic('alert')}<span>{msg}</span></div>; }
function namesIn(node, out) {
  out = out || [];
  Children.forEach(node, function (c) {
    if (!isValidElement(c)) return;
    if (c.props.name) out.push('n:' + c.props.name);
    if (c.props.children) namesIn(c.props.children, out);
  });
  return out;
}
/* the named controls in node that have an error get is-err */
export function markErr(node, ctx) {
  ctx = ctx || RC;
  if (!ctx || !ctx.errs || !ctx.errs.length) return node;
  var walk = function (c) {
    if (Array.isArray(c)) return c.map(walk);
    if (!isValidElement(c)) return c;
    var p = {};
    if (c.props.name && hasErr(ctx, 'n:' + c.props.name)) p.className = (c.props.className ? c.props.className + ' ' : '') + 'is-err';
    if (c.props.children != null && typeof c.type === 'string') p.children = walk(c.props.children);
    else if (c.props.children != null && c.type === Fragment) p.children = walk(c.props.children);
    return Object.keys(p).length ? cloneElement(c, p) : c;
  };
  return walk(node);
}
export function errsFor(inner, ctx) {
  ctx = ctx || RC;
  if (!ctx || !ctx.errs || !ctx.errs.length) return null;
  return ferr(errMsg(ctx, namesIn(inner)));
}

export function clearFieldErr(ctx, e) {
  var t = e.target; if (!t || !t.classList || !t.classList.contains('is-err')) return;
  var k = errKey(ctx, t);
  ctx.errs = (ctx.errs || []).filter(function (x) { return x.k !== k; });
  ctx.redraw();
}
/* o.bind(ctx) is called first, so the form's draw functions can use ctx
   when the frame is drawn the first time (in frame() itself). */
export function frame(o) {
  var ctx = { h: {}, o: {}, ov: {}, errs: [], grids: {}, st: {} };
  ctx.redraw = function () { if (ctx.it) ctx.it.redraw(); };
  ctx.on = function (k, fn) { ctx.h[k] = fn; return ctx; };
  ctx.fire = function (k, el) {
    var i = k.indexOf(':'), n = i < 0 ? k : k.slice(0, i), a = i < 0 ? '' : k.slice(i + 1);
    if (ctx.h[n]) return ctx.h[n](a, el);
  };
  ctx.$ = function (s) { return ctx.f.querySelector(s); };
  ctx.$$ = function (s) { return U.$$(s, ctx.f); };
  ctx.el = function (n) { return ctx.f.querySelector('[name="' + n + '"]'); };
  ctx.v = function (n) { var e = ctx.el(n); if (!e) return ''; return e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value; };
  ctx.set = function (n, v) { var e = ctx.el(n); if (!e) return; if (e.type === 'checkbox') e.checked = !!v; else e.value = v == null ? '' : v; };
  ctx.date = function (n) { return U.parseDate(String(ctx.v(n)).trim()); };
  ctx.money = function (n) { return num(ctx.v(n)); };
  ctx.put = function (k, x) { ctx.o[k] = x; ctx.ov[k] = (ctx.ov[k] || 0) + 1; };
  ctx.out = function (k, x) { ctx.put(k, x); ctx.redraw(); };
  /* what [data-o="k"] holds: the last ctx.out(k), else first */
  ctx.O = function (k, first) { return <Fragment key={'o' + (ctx.ov[k] || 0)}>{k in ctx.o ? ctx.o[k] : first}</Fragment>; };
  ctx.G = function (slot) { var g = ctx.grids[slot]; var GV = KIT.GridView; return g ? <GV key={g.gid} api={g} /> : null; };
  ctx.close = function (force) { ctx.f.close(force); return !ctx.f.isConnected; };
  if (o.bind) o.bind(ctx);
  var f = UI.formFrame({
    title: o.title, tabs: o.tabs, cls: 'qbf ' + (o.cls || ''),
    tabsRight: function () { return drawing(ctx, function () { return R(o.tabsRight); }); },
    right: function () { return drawing(ctx, function () { return R(o.right); }); },
    body: function () { return drawing(ctx, function () { return R(o.body); }); },
    footer: {
      left: function () { return drawing(ctx, function () { return R(o.footer && o.footer.left); }); },
      center: function () { return drawing(ctx, function () { return R(o.footer && o.footer.center); }); },
      right: function () { return drawing(ctx, function () { return R(o.footer && o.footer.right); }); }
    }
  });
  var it = f._it;
  ctx.f = f; ctx.it = it;
  ctx.on('errclose', function () { ctx.errbar = null; ctx.redraw(); });
  it.st.top = function () { return errBar(ctx); };
  f.addEventListener('click', function (e) {
    var tb = e.target.closest('[data-ftab]');
    if (tb && f.contains(tb)) {
      it.st.tab = +tb.getAttribute('data-ftab'); ctx.redraw();
      ctx.fire('tab:' + tb.getAttribute('data-ftab'));
      return;
    }
    var b = e.target.closest('[data-q]');
    if (b && f.contains(b)) ctx.fire(b.getAttribute('data-q'), b);
  });
  f.addEventListener('input', function (e) { clearFieldErr(ctx, e); });
  f.addEventListener('change', function (e) { clearFieldErr(ctx, e); });
  f.addEventListener('focusout', function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains('qbf-money') && String(t.value).trim() !== '') t.value = U.num(num(t.value));
  });
  datePickers(f);
  var hist = f.querySelector('.qb-form-hist');
  if (hist) hist.addEventListener('click', function () { later(function () { recentMenu(ctx, hist, o.hist || []); }); });
  stack.push(ctx);
  return ctx;
}
function errBar(ctx) {
  var b = ctx.errbar; if (!b) return null;
  return (
    <div key={'eb' + b.n} className="qbf-errbar" role="alert">{ic('alert')}<div><b>Something's not quite right</b><ul>{b.msgs.map(function (m, i) { return <li key={i}>{m}</li>; })}</ul></div><button type="button" className="qb-x" data-q="errclose" aria-label="Close">{ic('close')}</button></div>
  );
}
function recentMenu(ctx, anchor, types) {
  var list = S.txns.filter(function (t) { return !t.hidden && (!types.length || types.indexOf(t.type) >= 0); })
    .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.created - a.created; }).slice(0, 10);
  var items = [{ head: 'Recent ' + (types.length === 1 ? lc(typeName(types[0])) + 's' : 'transactions') }];
  list.forEach(function (t) { items.push({ label: label(t) + '   ' + (S.payeeName(t) || '') + '   ' + money(t.total) + '   ' + U.fmtDate(t.date), act: t.id }); });
  if (!list.length) items.push({ label: 'No recent transactions', act: '', disabled: true });
  UI.menu(anchor, items, { alignLeft: true, cls: 'qbf-recent', onPick: function (id) { if (!id) return; if (ctx.close()) QB.openTxn(id); } });
}
export function menuAt(anchor, items, onPick, alignLeft) {
  later(function () { UI.menu(anchor, items, { alignLeft: alignLeft !== false, onPick: onPick }); });
}

/* Searchable combobox bound to a list. Keeps the picked id; reverts
   free text that matches nothing, the way QuickBooks does on blur. */
export function combo(input, listFn, o) {
  o = o || {};
  var cur = { value: '', label: '' };
  function labelOf(v) { var m = listFn().filter(function (x) { return x.value === v; })[0]; return m ? m.label : ''; }
  function set(v, silent) {
    cur.value = v || ''; cur.label = v ? labelOf(v) : '';
    input.value = cur.label;
    if (!silent && o.onPick) o.onPick(cur.value, null);
  }
  var c = UI.combo(input, listFn, {
    addNew: o.addNew === false ? null : (o.addNew || 'Add new'),
    minWidth: o.minWidth || 260,
    selectedLabel: function () { return cur.label; },
    onPick: function (v, item) { cur.value = v; cur.label = item.label; if (o.onPick) o.onPick(v, item); },
    onNew: function (text) {
      if (!o.onNew) return;
      o.onNew(text === cur.label ? '' : text, function (v) { set(v); input.dispatchEvent(new Event('change', { bubbles: true })); });
    }
  });
  input.addEventListener('blur', function () {
    setTimeout(function () {
      if (!input.isConnected || input.value === cur.label) return;
      var txt = input.value.trim();
      if (!txt) { if (cur.value) { cur.value = ''; cur.label = ''; if (o.onPick) o.onPick('', null); } return; }
      var m = listFn().filter(function (x) { return x.label.toLowerCase() === txt.toLowerCase(); })[0];
      if (m) { cur.value = m.value; cur.label = m.label; input.value = m.label; if (o.onPick) o.onPick(m.value, m); }
      else input.value = cur.label;
    }, 160);
  });
  if (o.value) { cur.value = o.value; cur.label = labelOf(o.value) || o.text || ''; input.value = cur.label; }
  return { get: function () { return cur.value; }, set: set, input: input, open: c.open };
}
/* "+ Add new" handlers that open the matching drawer and hand back the new id. */
export function newCustomer(text, done) { QB.openForm('Customer', { name: text, onSaved: function (c) { done(c.id); } }); }
export function newVendor(text, done) { QB.openForm('Vendor', { name: text, onSaved: function (v) { done(v.id); } }); }
export function newItem(text, done) { QB.openForm('Product/Service', { name: text, onSaved: function (it) { done(it.id); } }); }
export function newAccount(text, done) { QB.openForm('Account', { name: text, onSaved: function (a) { done(a.id); } }); }
export function newPayee(text, done) {
  var m = UI.modal('New name', function (m) {
    return (
      <><p className="qb-muted">Who are you adding?</p>{UI.field('Name', UI.input('pn', text, m.st.err ? { className: 'qb-input is-err' } : undefined))}<div className="qbf-radios"><label><input type="radio" name="pt" value="v" defaultChecked /> Vendor</label><label><input type="radio" name="pt" value="c" /> Customer</label></div></>
    );
  }, {
    buttons: [['Cancel', 'secondary'], ['Details', 'secondary', function (el) {
      var nm = el.querySelector('[name=pn]').value.trim(), isC = el.querySelector('[name=pt]:checked').value === 'c';
      later(function () { (isC ? newCustomer : newVendor)(nm, done); });
    }], ['Save', 'primary', function (el, close, m) {
      var nm = el.querySelector('[name=pn]').value.trim();
      if (!nm) { m.st.err = true; m.redraw(); return false; }
      var isC = el.querySelector('[name=pt]:checked').value === 'c';
      var rec = isC ? KIT.addCustomer({ name: nm }) : KIT.addVendor({ name: nm });
      if (!rec) return false;
      UI.toast(nm + ' saved');
      done(rec.id);
    }]]
  });
  return m;
}

/* ───────── date picker ───────── */
var dp = null;
QB.onReset(function () { dp = null; });
function closeDp() { if (dp) { var p = dp; dp = null; removeItem(p); } }
export function datePickers(root) {
  root.addEventListener('focusin', function (e) {
    var inp = e.target;
    if (inp.tagName === 'INPUT' && inp.closest('.qb-date') && !inp.readOnly) openDp(inp);
  });
  root.addEventListener('focusout', function (e) {
    var inp = e.target;
    if (inp.tagName === 'INPUT' && inp.closest('.qb-date')) {
      var p = U.parseDate(inp.value.trim());
      if (p && U.fmtDate(p) !== inp.value) { inp.value = U.fmtDate(p); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    if (dp && dp._inp === inp) setTimeout(function () { if (dp && document.activeElement !== dp._inp) closeDp(); }, 150);
  });
}
function openDp(inp) {
  closeDp();
  var cur = U.parseDate(inp.value.trim()) || U.today(), d = U.toDate(cur);
  var view = new Date(d.getFullYear(), d.getMonth(), 1);
  var r = inp.getBoundingClientRect(), top = r.bottom + 4;
  if (top + 300 > innerHeight) top = Math.max(8, r.top - 304);
  var pos = { left: Math.min(r.left, innerWidth - 270) + 'px', top: top + 'px' };
  var click = function (e) {
    var n = e.target.closest('[data-dp]');
    if (n) { view.setMonth(view.getMonth() + (+n.getAttribute('data-dp'))); p.rebuild(); return; }
    var b = e.target.closest('[data-day]');
    if (b) {
      inp.value = U.fmtDate(b.getAttribute('data-day'));
      closeDp();
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };
  var p = addItem('end', function (p) {
    var y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    var sel = U.parseDate(inp.value.trim()), td = U.today(), cells = [];
    for (var i = 0; i < first; i++) cells.push(<span key={'e' + i}></span>);
    for (var dd = 1; dd <= days; dd++) {
      var iso = U.iso(new Date(y, m, dd));
      cells.push(<button key={iso} type="button" data-day={iso} className={(iso === sel ? 'on ' : '') + (iso === td ? 'td' : '')}>{dd}</button>);
    }
    return (
      <div className="qbf-dp" style={pos} ref={refs(p.ref, on({ mousedown: function (e) { e.preventDefault(); }, click: click }))}><Fragment key={p.ver}>
        <div className="qbf-dp-head"><button type="button" data-dp="-1" aria-label="Previous month">{ic('caretLeft')}</button><b>{U.MONTHS[m] + ' ' + y}</b><button type="button" data-dp="1" aria-label="Next month">{ic('caretRight')}</button></div><div className="qbf-dp-grid">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (x, i) { return <i key={'h' + i}>{x}</i>; })}{cells}</div><div className="qbf-dp-foot"><button type="button" data-day={td}>Today</button></div>
      </Fragment></div>
    );
  }, { _inp: inp });
  dp = p;
}

/* ───────── validation ───────── */
export function clearErrors(ctx) { ctx.errs = []; ctx.errbar = null; }
var EBN = 0;
/* errs: [{ el, msg }]. Shows the red banner plus inline messages. Returns true when there are errors. */
export function showErrors(ctx, errs) {
  clearErrors(ctx);
  if (!errs.length) { ctx.redraw(); return false; }
  errs.forEach(function (er) { if (er.el) ctx.errs.push({ k: errKey(ctx, er.el), msg: er.msg }); });
  ctx.errbar = { n: ++EBN, msgs: errs.map(function (e) { return e.msg; }) };
  ctx.redraw();
  var body = ctx.f.querySelector('.qb-form-body');
  body.scrollTop = 0;
  return true;
}

/* ───────── shared blocks ───────── */
export function attachBlock() {
  var ctx = RC, A = ctx.att || { list: [], ver: 0 };
  return (
    <div key={'ab' + (ctx.attBlock || 0)} className="qbf-attach"><div className="qbf-attach-h">Attachments</div><label className={'qbf-drop' + (A.over ? ' is-over' : '')}><input type="file" multiple hidden data-attach="" /><span className="qb-link">Add attachment</span><span className="qbf-muted">Max file size: 20 MB</span></label><div className="qbf-attach-list"><Fragment key={A.ver}>{A.list.map(function (a, i) {
      return <div key={i} className="qbf-att">{ic('attach')}<span>{a.name}</span><em>{fmtSize(a.size || 0)}</em><button type="button" className="qb-x" data-q={'rmattach:' + i} aria-label="Remove">{ic('close')}</button></div>;
    })}</Fragment></div><button type="button" className="qb-link qbf-showex" data-q="showexisting">Show existing</button></div>
  );
}
export function bindAttach(ctx, list) {
  var box = ctx.$('.qbf-attach'); if (!box) return;
  var inp = box.querySelector('[data-attach]'), drop = box.querySelector('.qbf-drop');
  var A = ctx.att = { list: list, ver: 0, over: false };
  function draw() { A.ver++; ctx.redraw(); }
  function addFiles(files) {
    [].slice.call(files || []).forEach(function (f) {
      if (f.size > 20 * 1024 * 1024) UI.toast(f.name + ' is larger than 20 MB.', 'err');
      else list.push({ name: f.name, size: f.size, type: f.type });
    });
    ctx.f.dirty = true; draw();
  }
  inp.addEventListener('change', function () { addFiles(inp.files); inp.value = ''; });
  drop.addEventListener('dragover', function (e) { e.preventDefault(); A.over = true; ctx.redraw(); });
  drop.addEventListener('dragleave', function () { A.over = false; ctx.redraw(); });
  drop.addEventListener('drop', function (e) { e.preventDefault(); A.over = false; addFiles(e.dataTransfer && e.dataTransfer.files); });
  ctx.on('rmattach', function (i) { list.splice(+i, 1); ctx.f.dirty = true; draw(); });
  ctx.on('showexisting', function () {
    var all = [];
    S.txns.forEach(function (t) { (t.attachments || []).forEach(function (a) { all.push({ a: a, t: t }); }); });
    UI.modal('Attachments', all.length ? <table className="qb-table is-case"><thead><tr><th>File</th><th>Linked to</th><th className="ta-r">Size</th></tr></thead><tbody>{all.map(function (x, i) {
      return <tr key={i}><td>{x.a.name}</td><td>{label(x.t)}</td><td className="ta-r">{fmtSize(x.a.size || 0)}</td></tr>;
    })}</tbody></table> : <p>There are no unlinked attachments yet. Files you attach to transactions show up here.</p>, { buttons: [['Close', 'primary']] });
  });
  draw();
}
/* the plain page put a new attachment block in place of the old one */
export function rebuildAttach(ctx, list) { ctx.attBlock = (ctx.attBlock || 0) + 1; ctx.att = null; ctx.redraw(); bindAttach(ctx, list); }
export function privacyLink() { return <button type="button" className="qb-link qbf-privacy" data-q="privacy">Privacy</button>; }
export function stdPrivacy(ctx) { ctx.on('privacy', function () { QB.act('info:privacy'); }); }

/* Transaction journal and audit history, shared by every More menu. */
export function journalModal(t) {
  var P = L.postings(t), dr = 0, crd = 0;
  var rows = P.map(function (p, i) {
    if (p.amt > 0) dr += p.amt; else crd -= p.amt;
    var nm = p.cust ? S.custName(p.cust) : (p.vend && S.vend[p.vend] ? S.vend[p.vend].name : '');
    return <tr key={i}><td>{S.fullName(p.acct)}</td><td className="ta-r">{p.amt > 0 ? U.num(p.amt) : ''}</td><td className="ta-r">{p.amt < 0 ? U.num(-p.amt) : ''}</td><td>{nm}</td><td>{p.desc || ''}</td></tr>;
  });
  UI.modal('Transaction journal', <><p className="qb-muted">{label(t) + ' · ' + S.payeeName(t) + ' · ' + U.fmtDate(t.date)}</p><div className="qb-table-wrap"><table className="qb-table is-case"><thead><tr><th>Account</th><th className="ta-r">Debit</th><th className="ta-r">Credit</th><th>Name</th><th>Memo/Description</th></tr></thead><tbody>
    {rows.length ? rows : <tr className="qb-empty-row"><td colSpan="5">This transaction doesn't post to any accounts.</td></tr>}</tbody>
    {rows.length ? <tfoot><tr><td>Total</td><td className="ta-r">{money(dr)}</td><td className="ta-r">{money(crd)}</td><td></td><td></td></tr></tfoot> : null}</table></div></>, { wide: true, buttons: [['Close', 'primary']] });
}
export function auditModal(t) {
  var key = t.type + (t.no ? ' ' + t.no : '');
  var ev = S.audit.filter(function (a) { return a.event.slice(a.event.indexOf(' ') + 1) === key && a.date === t.date; });
  var rows = ev.map(function (a, i) {
    return <tr key={i}><td>{a.when.toLocaleString()}</td><td>{a.user}</td><td>{a.event.split(' ')[0]}</td><td className="ta-r">{money(a.amount || 0)}</td></tr>;
  });
  rows.push(<tr key="s"><td>{U.fmtDate(t.date)}</td><td>Craig Carlson</td><td>Added (sample company)</td><td className="ta-r">{money(t.total || 0)}</td></tr>);
  UI.modal('Audit history', <><p className="qb-muted">{label(t)}</p><table className="qb-table is-case"><thead><tr><th>Date changed</th><th>Changed by</th><th>Event</th><th className="ta-r">Amount</th></tr></thead><tbody>{rows}</tbody></table></>, { wide: true, buttons: [['Close', 'primary']] });
}
export function printPreview(title, content) {
  var m = UI.modal(title, <div className="qbf-print">{content}</div>, {
    wide: true, cls: 'qbf-print-modal',
    buttons: [['Close', 'secondary'], ['Download', 'secondary', function () { doPrint(); UI.toast('Choose "Save as PDF" in the print dialog to download.'); return false; }], ['Print', 'primary', function () { doPrint(); return false; }]]
  });
  function doPrint() {
    document.body.classList.add('qbf-printing');
    m.st.ovCls = 'qbf-print-ov'; m.redraw();
    try { window.print(); } catch (e) { /* as before */ }
    setTimeout(function () { document.body.classList.remove('qbf-printing'); }, 500);
  }
  return m;
}
/* "Make recurring": saves a recurring template for the current form. */
export function makeRecurring(type, payee, amount) {
  var m = UI.modal('Recurring ' + lc(typeName(type)), function (m) {
    return (
      <div className="qbf-grid2">
        {UI.field('Template name', UI.input('rname', payee ? payee + ' - ' + type : type, m.st.err ? { className: 'qb-input is-err' } : undefined))}
        {UI.field('Type', UI.select('rtype', ['Scheduled', 'Reminder', 'Unscheduled'], 'Scheduled'))}
        {UI.field('Interval', UI.select('rint', ['Daily', 'Weekly', 'Monthly', 'Yearly'], 'Monthly'))}
        {UI.field('Every', <span className="qbf-inline">{UI.input('revery', '1', { style: { width: '80px' } })}<span className="qbf-muted">period(s)</span></span>)}
        {UI.field('Start date', UI.dateInput('rstart', U.addMonths(U.today(), 1)))}
        {UI.field('End', UI.select('rend', ['None', 'By', 'After'], 'None'))}
        {UI.field('Create', <span className="qbf-inline">{UI.input('rdays', '0', { style: { width: '80px' } })}<span className="qbf-muted">days in advance</span></span>)}
        {UI.field('Payee', UI.input('rpayee', payee || '', { readOnly: true }))}</div>
    );
  }, {
    wide: true, buttons: [['Cancel', 'secondary'], ['Save template', 'primary', function (el, close, m) {
      var nm = el.querySelector('[name=rname]'), every = Math.max(1, parseInt(el.querySelector('[name=revery]').value, 10) || 1);
      if (!nm.value.trim()) { m.st.err = true; m.redraw(); return false; }
      var unit = { Daily: 'Day', Weekly: 'Week', Monthly: 'Month', Yearly: 'Year' }[el.querySelector('[name=rint]').value];
      var kind = el.querySelector('[name=rtype]').value;
      S.recurring.push({ name: nm.value.trim(), type: type, txnType: kind, interval: kind === 'Unscheduled' ? '' : 'Every ' + (every > 1 ? every + ' ' + unit + 's' : unit), prev: '', next: kind === 'Unscheduled' ? '' : (U.parseDate(el.querySelector('[name=rstart]').value) || ''), payee: payee || '', amount: amount || 0 });
      S.changed('recurring');
      UI.toast('Recurring template saved');
    }]]
  });
  datePickers(m.el);
  return m;
}
/* More menu actions shared by most forms. hooks: { onDelete(t), onVoid(t) } */
export function stdMore(ctx, t, hooks) {
  hooks = hooks || {};
  ctx.on('journal', function () { journalModal(t); });
  ctx.on('audit', function () { auditModal(t); });
  ctx.on('delete', function () {
    UI.confirm('Delete ' + lc(typeName(t.type)) + '?', 'Are you sure you want to delete this?', 'Yes', function () {
      if (hooks.onDelete) hooks.onDelete(t);
      var lbl = label(t);
      S.remove(t.id);
      UI.toast(lbl + ' deleted');
      ctx.close(true);
    });
  });
  ctx.on('void', function () {
    UI.confirm('Void ' + lc(typeName(t.type)) + '?', 'Are you sure you want to void this?', 'Yes', function () {
      if (hooks.onVoid) hooks.onVoid(t);
      (t.lines || []).forEach(function (l) {
        l.amount = 0; if (l.rate != null) l.rate = 0;
        if (l.debit != null) l.debit = 0; if (l.credit != null) l.credit = 0;
      });
      t.discountAmt = 0; t.discountPct = 0; t.taxOverride = null; t.depositAmt = 0;
      if (t.type === 'Payment' || /^Bill Payment/.test(t.type)) t.applied = [];
      if (['Invoice', 'Sales Receipt', 'Credit Memo', 'Refund', 'Estimate', 'Sales Order', 'Charge', 'Credit'].indexOf(t.type) >= 0) L.totals(t);
      else t.total = 0;
      t.memo = 'Voided'; t.voided = true;
      S.update(t);
      UI.toast(label(t) + ' voided');
      ctx.close(true);
    });
  });
}
/* o: { copy, void, extra: [[label, verb]] } */
export function moreItems(o) {
  o = o || {};
  var items = (o.extra || []).slice();
  if (o.copy) items.push(['Copy', 'copy']);
  if (o['void']) items.push(['Void', 'void']);
  items.push(['Delete', 'delete'], { sep: true }, ['Transaction journal', 'journal'], ['Audit history', 'audit']);
  return items;
}
export function moreBtn() { return <button type="button" className="qb-btn qb-btn-tertiary qbf-more" data-q="more">More {ic('caretDown')}</button>; }
export function bindMore(ctx, items) {
  ctx.on('more', function (a, el) { menuAt(el, items, function (k) { ctx.fire(k); }); });
}
export function headRight(extra) {
  return <>{extra || null}<button type="button" className="qbf-hlink" data-q="feedback">{ic('comment')}<span>Give feedback</span></button></>;
}
export function stdHead(ctx) {
  ctx.on('feedback', function () { QB.act('shell:feedback'); });
  ctx.on('settings', function (a, el) {
    menuAt(el, [{ head: 'Form settings' }, ['Account and settings', 'acctsettings'], ['Customize form style', 'formstyle']], function (k) {
      if (k === 'acctsettings') { if (ctx.close()) QB.go('settings', { tab: 'sales' }); }
      else UI.toast('Custom form styles open in Settings in the real product.');
    }, false);
  });
}
export function bigAmount(lbl, k, sub) {
  return <div className="qbf-big"><small>{lbl}</small><b data-o={k}>{RC.O(k, '$0.00')}</b>{sub || null}</div>;
}

/* Field wrappers. fld() is a <div> so it can hold checkboxes and buttons;
   field() is UI.field, a <label> for a single control. Both show the
   form's errors for the controls they hold. */
export function fld(lbl, inner, cls) {
  return <div className={'qb-field ' + (cls || '')}><span className="qb-label">{lbl}</span>{markErr(inner)}{errsFor(inner)}</div>;
}
export function field(lbl, inner, cls) {
  return <label className={'qb-field ' + (cls || '')}><span className="qb-label">{lbl}</span>{markErr(inner)}{errsFor(inner)}</label>;
}
export function inp(name, v, cls, attrs) { return <input className={'qb-input' + (cls ? ' ' + cls : '')} name={name} defaultValue={v == null ? '' : v} {...(attrs || {})} />; }
export function area(name, v, rows, ph) { return <textarea className="qb-input" name={name} rows={rows || 3} placeholder={ph || undefined} defaultValue={v || ''} />; }
export function check(name, isOn, lbl, attrs) { return <label className="qbf-check"><input type="checkbox" name={name} defaultChecked={!!isOn} {...(attrs || {})} /><span>{lbl}</span></label>; }
export function sel(name, list, value, attrs) {
  return <span className="qb-select"><select name={name} defaultValue={selValue(list, value)} {...(attrs || {})}>{selOpts(list)}</select>{ic('caretDown', 'qb-select-caret')}</span>;
}

/* ───────── opts normalizer ─────────
   Other modules pass ids or objects; every form receives the same shape. */
function idOf(v) { return v && typeof v === 'object' ? v.id : v; }
export function byName(name) {
  if (!name) return null;
  var n = String(name).toLowerCase();
  var v = S.vendors.filter(function (x) { return x.name.toLowerCase() === n; })[0];
  if (v) return { vend: v.id };
  var c = S.customers.filter(function (x) { return x.name.toLowerCase() === n || S.custName(x.id).toLowerCase() === n; })[0];
  return c ? { cust: c.id } : null;
}
function norm(o) {
  o = assign({}, o || {});
  ['txn', 'from', 'copy'].forEach(function (k) { if (typeof o[k] === 'string') o[k] = S.txn[o[k]] || null; });
  ['cust', 'payee', 'vendor', 'item', 'invoice', 'bill'].forEach(function (k) { if (o[k] && typeof o[k] === 'object') o[k] = idOf(o[k]); });
  if (typeof o.customer === 'string') o.customer = S.cust[o.customer] || null;
  if (typeof o.account === 'string') o.account = S.acct[o.account] || null;
  if (typeof o.task === 'string') o.task = S.tasks.filter(function (t) { return t.id === o.task; })[0] || null;
  if (o.template && typeof o.template === 'object') {
    var tp = o.template, hit = byName(tp.payee);
    if (hit && hit.cust && !o.cust) o.cust = hit.cust;
    if (hit && hit.vend && !o.payee && !o.vendor) o.vendor = hit.vend;
    if (o.amount == null && tp.amount) o.amount = tp.amount;
    if (!o.memo && tp.name) o.memo = tp.name;
  }
  if (o.cust && !S.cust[o.cust]) { var h1 = byName(o.cust); o.cust = h1 && h1.cust ? h1.cust : ''; }
  if (o.amount != null) o.amount = num(o.amount);
  return o;
}
export function reg(name, fn) { QB.form(name, function (o) { return fn(norm(o)); }); }
