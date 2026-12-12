/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the shared widgets (was QB.ui in
   QuickBooks/qbo-core.js), drawn by React.

   - small markup helpers that return JSX: UI.icon, UI.btn, UI.split,
     UI.select, UI.field, UI.input, UI.dateInput, UI.toggle, UI.chip,
     UI.statusHtml, UI.moneyBar, UI.pageHead, UI.feedbackLink, UI.hero,
     QB.art, QB.appIcon, UI.comboHtml
   - UI.table: the data table, with its sort, pages and checkboxes
   - the things the plain page appended to the document and removed
     again: modals, drawers and form frames (in #qbLayer), menus,
     combobox panels and date pickers (at the end of the page), the
     shell's flyouts (in #qbShell) and toasts (in #qbToasts). Each one is
     an "item": a render function plus its own state (item.st), drawn
     again with item.redraw() (in place, as the plain page changed it in
     place) or item.rebuild() (anew, as when it set innerHTML again).
     They are added and removed at once (flushSync), as the plain page
     did, so the code that opened one can use its DOM right away.

   Listeners: an element the plain page gave an onclick property gets
   React's onClick (the explorer counts both as the same thing); a
   listener the plain page added with addEventListener on an element that
   holds other controls stays a listener on that element (on() below), so
   the element is not a control of its own and the listeners run in the
   same order as before.
   ══════════════════════════════════════════════════════════ */
import { Fragment, memo, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { QB, U } from './core.js';

export const UI = QB.ui = {};
/* markup that is itself HTML (svg path strings, data written with entities) */
export const H = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

/* Native listeners on an element, bound once: ref={on({ click: fn })}.
   The latest functions are used, so it can be given anew on every render. */
export function on(map, slot) {
  slot = slot || 'on';
  return function (node) {
    if (!node) return;
    var all = node.__qbOn || (node.__qbOn = {});
    all[slot] = map;
    var bound = node.__qbBound || (node.__qbBound = {});
    Object.keys(map).forEach(function (t) {
      var k = slot + '|' + t;
      if (bound[k]) return;
      bound[k] = true;
      node.addEventListener(t, function (e) { var m = node.__qbOn[slot], f = m && m[t]; if (f) return f(e); });
    });
  };
}
/* several refs on one element */
export function refs() {
  var list = [].slice.call(arguments).filter(Boolean);
  return function (node) { list.forEach(function (r) { if (typeof r === 'function') r(node); else r.current = node; }); };
}
/* Run fn so React draws at once; inside a render it is drawn right after. */
export function now(fn) {
  try { flushSync(fn); } catch (e) { fn(); }
}

/* ───────────── items: what the plain page appended and removed ───────────── */
var R = { layer: [], end: [], fly: [], toasts: [] };
var HOST = {};
var SEQ = 0;
QB.onReset(function () { R.layer = []; R.end = []; R.fly = []; R.toasts = []; SEQ = 0; });
function flushHost(where) { var b = HOST[where]; if (b) now(b); }

const Item = memo(function Item({ it }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  it._bump = bump;
  return it.render(it);
});
function bindItem(it) {
  it.redraw = function () { if (!it.gone && it._bump) now(it._bump); };
  it.rebuild = function () { it.ver++; it.redraw(); };
  it.remove = function () { removeItem(it); };
  return it;
}
/* where: 'layer' (#qbLayer), 'end' (end of the page), 'fly' (#qbShell), 'toasts' */
export function addItem(where, render, extra) {
  var it = bindItem(Object.assign({ id: ++SEQ, where: where, render: render, st: {}, ver: 0, el: null }, extra || {}));
  it.ref = function (n) { if (n) it.el = n; };
  R[where].push(it);
  flushHost(where);
  return it;
}
export function removeItem(it) {
  var a = R[it.where], i = a.indexOf(it);
  if (i < 0) return;
  a.splice(i, 1);
  it.gone = true;
  flushHost(it.where);
}
export function items(where) { return R[where]; }

export function LayerHost() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.layer = bump;
  return <div id="qbLayer">{R.layer.map((it) => <Item key={it.id} it={it} />)}</div>;
}
export function EndHost() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.end = bump;
  return <>{R.end.map((it) => <Item key={it.id} it={it} />)}</>;
}
export function FlyHost() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.fly = bump;
  return <>{R.fly.map((it) => <Item key={it.id} it={it} />)}</>;
}
export function ToastHost() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.toasts = bump;
  return <div className="qb-toasts" id="qbToasts" role="status" aria-live="polite">{R.toasts.map((it) => <Item key={it.id} it={it} />)}</div>;
}

/* ───────────── marks: a class the plain page added to whatever was clicked ─────────────
   (the shell marks the element that opened a flyout "flying"). A component
   that can be such an element takes useMark(): its class list then shows
   the mark until it is drawn anew, as the plain element kept it. */
var MARKS = new WeakMap();
export function useMark() {
  const [m, set] = useState('');
  const cb = (n) => {
    if (n) MARKS.set(n, {
      add: (c) => set((old) => (old.split(' ').indexOf(c) >= 0 ? old : (old + ' ' + c).trim())),
      remove: (c) => set((old) => old.split(' ').filter((x) => x && x !== c).join(' '))
    });
  };
  return [m ? ' ' + m : '', cb];
}
export function mark(el, cls) { var f = el && MARKS.get(el); if (f) now(() => f.add(cls)); }
export function unmark(el, cls) { var f = el && MARKS.get(el); if (f) now(() => f.remove(cls)); }

/* ───────────── icons ───────────── */
UI.icon = function (name, cls) {
  var p = QB.ICONS[name] || QB.ICONS.dot;
  return <svg className={'qb-ic ' + (cls || '')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...H(p)} />;
};

/* Buttons. kind: primary | secondary | tertiary | link. attrs: extra props ({ 'data-close': '' }) */
UI.btn = function (label, opts) {
  opts = opts || {};
  var cls = 'qb-btn qb-btn-' + (opts.kind || 'secondary') + (opts.cls ? ' ' + opts.cls : '');
  return <button type="button" className={cls} id={opts.id || undefined} data-act={opts.act || undefined} disabled={opts.disabled ? true : undefined} {...(opts.attrs || {})}>{opts.icon ? UI.icon(opts.icon) : null}<span>{label}</span></button>;
};
/* Split button: [ Label | v ]  menu items: [[label, act]]. Its id is taken when it is drawn. */
function Split({ label, items: list, opts }) {
  const [id] = useState(() => U.uid('sp'));
  var kind = opts.kind || 'primary';
  return (
    <span className={'qb-split qb-split-' + kind} id={id}>
      <button type="button" className={'qb-btn qb-btn-' + kind} data-act={opts.act || ''}>{label}</button>
      <button type="button" className={'qb-btn qb-btn-' + kind + ' qb-split-caret'} data-menu={JSON.stringify(list || [])} aria-label="More options">{UI.icon('caretDown')}</button>
    </span>
  );
}
UI.split = function (label, list, opts) { return <Split label={label} items={list} opts={opts || {}} />; };

/* Dropdown-looking select. options: [[value,label]] or strings. attrs: extra props for <select> */
export function selValue(options, value) {
  var v;
  options.forEach(function (o) { if (typeof o === 'string') o = [o, o]; if (String(o[0]) === String(value)) v = String(o[0]); });
  return v;
}
export function optionList(options) {
  return options.map(function (o, i) {
    if (typeof o === 'string') o = [o, o];
    return <option key={i} value={o[0]}>{o[1]}</option>;
  });
}
UI.select = function (name, options, value, attrs) {
  return <span className="qb-select"><select name={name} defaultValue={selValue(options, value)} {...(attrs || {})}>{optionList(options)}</select>{UI.icon('caretDown', 'qb-select-caret')}</span>;
};
UI.field = function (label, inner, cls) {
  return <label className={'qb-field ' + (cls || '')}><span className="qb-label">{label}</span>{inner}</label>;
};
UI.input = function (name, value, attrs) {
  return <input className="qb-input" name={name} defaultValue={value == null ? '' : value} {...(attrs || {})} />;
};
UI.dateInput = function (name, iso, attrs) {
  return <span className="qb-date"><input className="qb-input" name={name} defaultValue={iso ? U.fmtDate(iso) : ''} placeholder="mm/dd/yyyy" {...(attrs || {})} />{UI.icon('calendar')}</span>;
};
UI.toggle = function (name, isOn) {
  return <label className="qb-toggle"><input type="checkbox" name={name} defaultChecked={!!isOn} /><i></i></label>;
};
UI.chip = function (label, act) { return <span className="qb-chip">{label}{act ? <button type="button" data-act={act} aria-label="Remove">{UI.icon('close')}</button> : null}</span>; };
UI.statusHtml = function (s) {
  if (!s || !s.text) return null;
  var ic = s.tone === 'overdue' ? <span className="qb-st-ic qb-st-over">!</span> :
    s.tone === 'paid' || s.tone === 'closed' || s.tone === 'deposited' ? <span className="qb-st-ic qb-st-ok">{UI.icon('check')}</span> :
    s.tone === 'due' && /soon/i.test(s.text) ? <span className="qb-st-ic qb-st-clock">{UI.icon('clock')}</span> : null;
  return <div className={'qb-status qb-status-' + s.tone}>{ic}<div><div>{s.text}</div>{s.sub ? <div className="qb-status-sub">{s.sub}</div> : null}</div></div>;
};

/* Money bar: blocks [{ title, segs: [{ label, amount, color, flex, act }] }] */
UI.moneyBar = function (blocks, variant) {
  return (
    <div className={'qb-mbar ' + (variant || '')}>{blocks.map(function (b, bi) {
      return (
        <div key={bi} className="qb-mbar-block" style={{ flex: String(b.flex || 1) }}>{b.title ? <div className="qb-mbar-title">{b.title}</div> : null}
          <div className="qb-mbar-row">{b.segs.map(function (s, si) {
            return (
              <div key={si} className={'qb-mbar-seg' + (s.act ? ' is-click' : '')} style={{ flex: String(s.flex || 1), '--seg': s.color }} data-act={s.act || undefined}>
                <div className="qb-mbar-amt">{s.amount}</div><div className="qb-mbar-lbl">{s.label}</div>
                <div className="qb-mbar-bar" style={{ background: s.color }}></div></div>
            );
          })}</div></div>
      );
    })}</div>
  );
};

/* ───────────── data table ─────────────
   UI.table(host, cols, rows, opts): host is the element the plain page
   filled ({ className, ...props }, a <div>); cols: [{ key, label, align,
   width, sort: fn|key|false, render: fn(row) -> JSX, cls }]; opts: { check,
   rowAct: fn(row) -> act, empty, sortKey, sortDir, footer (<tr>s), pageSize,
   pager, cls, key, onCheck, state (a kept state object, as el._qbt was
   seeded), api (an object that gets redraw, state and checked) }.
   Each time it is drawn (by its page or by its own sort, page and "all"
   checkbox) its content is made anew, as the plain table set innerHTML. */
var TABLE_STATE = {};
QB.onReset(function () { TABLE_STATE = {}; });
function Table({ host, cols, rows, opts }) {
  opts = opts || {};
  const own = useRef(null);
  const [, redraw] = useReducer((x) => x + 1, 0);
  const draws = useRef({ n: 0, key: undefined });
  /* drawn anew each time, unless opts.drawKey says it is the same drawing */
  if (opts.drawKey === undefined || opts.drawKey !== draws.current.key) draws.current.n++;
  draws.current.key = opts.drawKey;
  var tkey = opts.key || ((QB.route && QB.route.name) + '|' + cols.map(function (c) { return c.key; }).join(','));
  var state = opts.state || own.current || TABLE_STATE[tkey] || { sortKey: opts.sortKey, sortDir: opts.sortDir || 'asc', page: 0, checked: {} };
  own.current = state; TABLE_STATE[tkey] = state;
  var data = rows.slice();
  if (state.sortKey) {
    var col = cols.filter(function (c) { return c.key === state.sortKey; })[0];
    if (col) {
      var get = typeof col.sort === 'function' ? col.sort : function (r) { var v = r[col.sort || col.key]; return v == null ? '' : v; };
      data.sort(function (a, b) {
        var x = get(a), y = get(b);
        if (typeof x === 'string') x = x.toLowerCase(); if (typeof y === 'string') y = y.toLowerCase();
        return (x < y ? -1 : x > y ? 1 : 0) * (state.sortDir === 'asc' ? 1 : -1);
      });
    }
  }
  var size = opts.pageSize || 0, total = data.length, pages = size ? Math.max(1, Math.ceil(total / size)) : 1;
  if (state.page >= pages) state.page = pages - 1;
  var shown = size ? data.slice(state.page * size, state.page * size + size) : data;
  var draw = function () { draws.current.key = {}; now(redraw); };
  var checked = function () { return Object.keys(state.checked).filter(function (k) { return state.checked[k]; }); };
  if (opts.api) { opts.api.redraw = draw; opts.api.state = state; opts.api.checked = checked; }
  var onclick = function (e) {
    var th = e.target.closest('th[data-sort]');
    if (th) { var k = th.dataset.sort; if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc'; else { state.sortKey = k; state.sortDir = 'asc'; } draw(); return; }
    var pg = e.target.closest('[data-pg]');
    if (pg) { var p = pg.dataset.pg; state.page = p === 'first' ? 0 : p === 'prev' ? state.page - 1 : p === 'next' ? state.page + 1 : pages - 1; draw(); return; }
    var chk = e.target.closest('[data-chk]');
    if (chk) {
      e.stopPropagation();
      if (chk.dataset.chk === 'all') { shown.forEach(function (r, i) { state.checked[r.id || ('r' + i)] = chk.checked; }); draw(); }
      else state.checked[chk.dataset.chk] = chk.checked;
      if (opts.onCheck) opts.onCheck(checked());
    }
  };
  var span = cols.length + (opts.check ? 1 : 0);
  var a = total ? state.page * size + 1 : 0, b = Math.min(total, (state.page + 1) * (size || total));
  var hostProps = Object.assign({}, host);
  return (
    <div {...hostProps} ref={(n) => { if (n) n.onclick = onclick; }}>
      <Fragment key={draws.current.n}>
        <div className="qb-table-wrap"><table className={'qb-table' + (opts.cls ? ' ' + opts.cls : '')}><thead><tr>
          {opts.check ? <th className="qb-col-chk"><input type="checkbox" data-chk="all" aria-label="Select all" /></th> : null}
          {cols.map(function (c, ci) {
            var sorted = state.sortKey === c.key, can = c.sort !== false && c.label;
            return (
              <th key={ci} className={(c.align === 'right' ? 'ta-r ' : c.align === 'center' ? 'ta-c ' : '') + (can ? 'is-sort ' : '') + (c.cls || '')} style={c.width ? { width: c.width } : undefined} data-sort={can ? c.key : undefined}>
                <span>{c.label}</span>{sorted ? UI.icon(state.sortDir === 'asc' ? 'arrowUp' : 'arrowDown', 'qb-sort-ic') : null}</th>
            );
          })}
        </tr></thead><tbody>
          {!shown.length ? <tr className="qb-empty-row"><td colSpan={span}>{opts.empty || 'No transactions found'}</td></tr> : null}
          {shown.map(function (r, i) {
            var rid = r.id || ('r' + i);
            var cls = (opts.rowAct || r._cls) ? (opts.rowAct ? 'is-click ' : '') + (r._cls || '') : undefined;
            return (
              <tr key={i} data-rid={rid} className={cls} data-act={opts.rowAct ? opts.rowAct(r) : undefined}>
                {opts.check ? <td className="qb-col-chk"><input type="checkbox" data-chk={rid} defaultChecked={!!state.checked[rid]} /></td> : null}
                {cols.map(function (c, ci) {
                  var v = c.render ? c.render(r) : (r[c.key] == null ? '' : String(r[c.key]));
                  return <td key={ci} className={(c.align === 'right' ? 'ta-r ' : c.align === 'center' ? 'ta-c ' : '') + (c.cls || '')}>{v}</td>;
                })}
              </tr>
            );
          })}
        </tbody>{opts.footer ? <tfoot>{opts.footer}</tfoot> : null}</table></div>
        {(size && total > size) || opts.pager ? (
          <div className="qb-pager"><button type="button" data-pg="first" disabled={state.page ? undefined : true}>First</button><button type="button" data-pg="prev" disabled={state.page ? undefined : true}>Previous</button><span>{a + '-' + b + ' of ' + total}</span><button type="button" data-pg="next" disabled={state.page < pages - 1 ? undefined : true}>Next</button><button type="button" data-pg="last" disabled={state.page < pages - 1 ? undefined : true}>Last</button></div>
        ) : null}
      </Fragment>
    </div>
  );
}
UI.table = function (host, cols, rows, opts) {
  if (typeof host === 'string') host = { className: host };
  return <Table host={host || {}} cols={cols} rows={rows} opts={opts} />;
};

/* ───────────── popover menu ─────────────
   anchor: the element it opens from; items: [[label, act]] or
   [{ label, act, sep, head, disabled, badge }]. At the end of the page. */
var openMenu = null;
QB.onReset(function () { openMenu = null; });
UI.openMenu = function () { return openMenu; };
UI.closeMenus = function () { if (openMenu) { var m = openMenu; openMenu = null; removeItem(m); } };
function MenuView({ m }) {
  var opts = m.opts;
  useLayoutEffect(() => {
    var el = m.el, r = m.anchor.getBoundingClientRect();
    var w = el.offsetWidth, top = r.bottom + 4, left = opts.alignLeft ? r.left : r.right - w;
    if (left < 8) left = 8; if (left + w > innerWidth - 8) left = innerWidth - w - 8;
    if (top + el.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - el.offsetHeight - 4);
    m.st.pos = { top: top + 'px', left: left + 'px' };
    m._bump();
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  var click = function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    UI.closeMenus();
    if (opts.onPick) opts.onPick(b.dataset.act); else QB.act(b.dataset.act, b);
  };
  return (
    <div className={'qb-menu' + (opts.cls ? ' ' + opts.cls : '')} style={m.st.pos} ref={refs(m.ref, on({ click: click }))}>
      {m.items.map(function (it, i) {
        if (Array.isArray(it)) it = { label: it[0], act: it[1] };
        if (it.sep) return <div key={i} className="qb-menu-sep"></div>;
        if (it.head) return <div key={i} className="qb-menu-head">{it.head}</div>;
        return <button key={i} type="button" className="qb-menu-item" disabled={it.disabled ? true : undefined} data-act={it.act || ''}>{it.label}{it.badge ? <>{' '}<span className="qb-badge">{it.badge}</span></> : null}</button>;
      })}
    </div>
  );
}
UI.menu = function (anchor, list, opts) {
  UI.closeMenus();
  var m = addItem('end', function (m) { return <MenuView m={m} />; }, { anchor: anchor, items: list, opts: opts || {}, _born: Date.now() });
  openMenu = m;
  return m;
};

/* Toast at the top center, the way QuickBooks confirms a save. */
UI.toast = function (msg, tone) {
  var t = addItem('toasts', function (t) {
    return (
      <div className={'qb-toast qb-toast-' + (tone || 'ok') + (t.st.out ? ' out' : '')}>
        {tone === 'err' ? UI.icon('alert') : UI.icon('checkCircle')}<span>{msg}</span><button type="button" aria-label="Close" onClick={() => removeItem(t)}>{UI.icon('close')}</button>
      </div>
    );
  });
  setTimeout(function () { t.st.out = true; t.redraw(); setTimeout(function () { removeItem(t); }, 300); }, 3800);
};

/* Centered dialog. body: JSX, or fn(m) -> JSX drawn again by m.redraw().
   opts: { buttons: [[label, kind, fn(el, close, m)]], wide, cls, sticky, onClose,
   on: { click: fn } listeners added to the .qb-modal after it was made }.
   Returns m: { el (the .qb-modal), ov, close(), st, redraw(), rebuild() }. */
UI.modal = function (title, body, opts) {
  opts = opts || {};
  var m = addItem('layer', function (m) {
    var click = function (e) {
      if (e.target === m.ov && !opts.sticky) return m.close();
      if (e.target.closest('[data-close]')) return m.close();
      var b = e.target.closest('[data-mb]');
      if (b) { var fn = opts.buttons[+b.dataset.mb][2]; if (!fn || fn(m.el, m.close, m) !== false) m.close(); }
    };
    return (
      <div className={'qb-modal-ov' + (m.st.ovCls ? ' ' + m.st.ovCls : '')} ref={refs((n) => { if (n) m.ov = n; }, on({ click: click }))}>
        <div className={'qb-modal' + (opts.wide ? ' is-wide' : '') + (opts.cls ? ' ' + opts.cls : '')} role="dialog" aria-modal="true" ref={refs(m.ref, opts.on ? on(opts.on, 'x') : null)}>
          <div className="qb-modal-head"><h2>{title}</h2><button type="button" className="qb-x" data-close="" aria-label="Close">{UI.icon('close')}</button></div>
          <div className="qb-modal-body"><Fragment key={m.ver}>{typeof body === 'function' ? body(m) : body}</Fragment></div>
          {opts.buttons ? <div className="qb-modal-foot">{opts.buttons.map(function (b, i) { return <button key={i} type="button" className={'qb-btn qb-btn-' + (b[1] || 'secondary')} data-mb={i}>{b[0]}</button>; })}</div> : null}
        </div>
      </div>
    );
  });
  m.close = function () { removeItem(m); if (opts.onClose) opts.onClose(); };
  return m;
};
UI.confirm = function (title, text, okLabel, fn) {
  return UI.modal(title, <p>{text}</p>, { buttons: [['Cancel', 'secondary'], [okLabel || 'Yes', 'primary', fn]] });
};

/* Right drawer (New customer, New vendor, Product/service, New account).
   body: JSX or fn(d) -> JSX. opts: { wide, save: false, saveLabel, onSave(el, d) -> false keeps it open,
   on: { click: fn } listeners added to the aside after it was made }.
   Returns d: { el (the aside), close(), st, redraw(), rebuild() }. */
UI.drawer = function (title, body, opts) {
  opts = opts || {};
  var d = addItem('layer', function (d) {
    var click = function (e) {
      if (e.target === d.ov || e.target.closest('[data-close]')) return d.close();
      if (e.target.closest('[data-save]')) { if (!opts.onSave || opts.onSave(d.el, d) !== false) d.close(); }
    };
    return (
      <div className={'qb-drawer-ov' + (d.st.out ? ' out' : '')} ref={refs((n) => { if (n) d.ov = n; }, on({ click: click }))}>
        <aside className={'qb-drawer' + (opts.wide ? ' is-wide' : '')} ref={refs(d.ref, opts.on ? on(opts.on, 'x') : null)}><div className="qb-drawer-head"><h2>{title}</h2><button type="button" className="qb-x" data-close="" aria-label="Close">{UI.icon('close')}</button></div>
          <div className="qb-drawer-body"><Fragment key={d.ver}>{typeof body === 'function' ? body(d) : body}</Fragment></div>
          <div className="qb-drawer-foot">{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-close': '' } })}{opts.save !== false ? UI.btn(opts.saveLabel || 'Save', { kind: 'primary', attrs: { 'data-save': '' } }) : null}</div></aside>
      </div>
    );
  });
  d.close = function () { d.st.out = true; d.redraw(); setTimeout(function () { removeItem(d); }, 180); };
  return d;
};

/* ───────────── searchable combobox ─────────────
   Markup only (the plain page's UI.comboHtml): */
UI.comboHtml = function (name, value, placeholder, attrs) {
  return <span className="qb-combo"><input className="qb-input" name={name} defaultValue={value || ''} placeholder={placeholder || ''} {...(attrs || {})} /><button type="button" className="qb-combo-caret" tabIndex={-1} aria-label="Open list">{UI.icon('caretDown')}</button></span>;
};
/* Markup and behaviour (UI.comboHtml + UI.combo): list(): [{ value, label, sub, depth }];
   opts: { addNew, minWidth, selectedLabel(), onPick(value, item), onNew(text) };
   api: an object that gets open(), close() and input (the <input>).
   inputProps: more props for the <input> (handlers too). */
function ComboPanel({ p }) {
  var c = p.c, opts = c.opts;
  useLayoutEffect(() => {
    var r = c.input.getBoundingClientRect(), s = { left: r.left + 'px', top: (r.bottom + 2) + 'px', minWidth: Math.max(r.width, opts.minWidth || 240) + 'px' };
    if (r.bottom + 320 > innerHeight) { s = { left: s.left, minWidth: s.minWidth, bottom: (innerHeight - r.top + 2) + 'px' }; }
    p.st.pos = s; p._bump();
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  var list = p.list;
  return (
    <div className="qb-combo-panel" style={p.st.pos} ref={refs(p.ref, on({
      mousedown: function (e) { e.preventDefault(); },
      click: function (e) {
        if (e.target.closest('[data-new]')) { c.close(); if (opts.onNew) opts.onNew(c.input.value); return; }
        var b = e.target.closest('[data-i]'); if (!b) return;
        c.pick(list[+b.dataset.i]);
      }
    }))}>
      {opts.addNew ? <button type="button" className="qb-combo-add" data-new="">{UI.icon('plus')}<span>{opts.addNew}</span></button> : null}
      {list.map(function (o, i) {
        return <button key={i} type="button" className={'qb-combo-item' + (p.st.active === i ? ' on' : '')} data-i={i} style={{ paddingLeft: (12 + (o.depth || 0) * 14) + 'px' }}><span>{o.label}</span>{o.sub ? <em>{o.sub}</em> : null}</button>;
      })}
      {!list.length && !opts.addNew ? <div className="qb-combo-none">No results</div> : null}
    </div>
  );
}
export function bindCombo(c) {
  /* c: { input, list(), opts }; returns c with open/close/pick/keydown */
  c.panel = null; c.active = -1;
  c.close = function () { if (c.panel) { var p = c.panel; c.panel = null; removeItem(p); } };
  c.open = function () {
    c.close();
    var q = c.input.value.trim().toLowerCase();
    if (c.opts.selectedLabel && c.input.value === c.opts.selectedLabel()) q = '';
    var list = c.list().filter(function (o) { return !q || o.label.toLowerCase().indexOf(q) >= 0; }).slice(0, 200);
    c.panel = addItem('end', function (p) { return <ComboPanel p={p} />; }, { c: c, list: list });
  };
  c.pick = function (o) {
    c.input.value = o.label; c.close();
    if (c.opts.onPick) c.opts.onPick(o.value, o);
    c.input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  c.keydown = function (e) {
    if (!c.panel) return;
    var list = c.panel.list, n = list.length;
    if (e.key === 'ArrowDown') { c.active = Math.min(n - 1, c.active + 1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { c.active = Math.max(0, c.active - 1); e.preventDefault(); }
    else if (e.key === 'Enter') { if (c.active >= 0 && list[c.active]) { c.pick(list[c.active]); e.preventDefault(); } return; }
    else if (e.key === 'Escape') { c.close(); return; }
    c.panel.st.active = c.active; c.panel.redraw();
    var bs = c.panel.el ? c.panel.el.querySelectorAll('[data-i]') : [];
    if (bs[c.active]) bs[c.active].scrollIntoView({ block: 'nearest' });
  };
  return c;
}
/* UI.combo(input, list, opts): the plain page's call, on an <input> drawn with
   UI.comboHtml (call it from a ref; a second call on the same input only
   takes the new list and opts). Returns { open, close }. */
var COMBOS = new WeakMap();
UI.combo = function (input, list, opts) {
  var c = COMBOS.get(input);
  if (c) { c.list = list; c.opts = opts || {}; return c.api; }
  c = bindCombo({ input: input, list: list, opts: opts || {} });
  c.api = { open: function () { c.open(); }, close: function () { c.close(); } };
  COMBOS.set(input, c);
  input.setAttribute('autocomplete', 'off');
  input.addEventListener('focus', function () { c.open(); });
  input.addEventListener('input', function () { c.open(); });
  input.addEventListener('blur', function () { setTimeout(c.close, 120); });
  input.addEventListener('keydown', function (e) { c.keydown(e); });
  var btn = input.parentNode.querySelector('.qb-combo-caret');
  if (btn) btn.addEventListener('mousedown', function (e) { e.preventDefault(); if (c.panel) c.close(); else { input.focus(); c.open(); } });
  return c.api;
};
function Combo({ name, value, placeholder, attrs, list, opts, api, inputProps }) {
  const c = useRef(null);
  if (!c.current) c.current = bindCombo({ input: null, list: list, opts: opts || {} });
  var cb = c.current;
  cb.list = list; cb.opts = opts || {};
  if (api) { api.open = cb.open; api.close = cb.close; api.combo = cb; }
  var ip = inputProps || {};
  return (
    <span className="qb-combo"><input className="qb-input" name={name} defaultValue={value || ''} placeholder={placeholder || ''} {...(attrs || {})} autoComplete="off"
      ref={(n) => { if (n) { cb.input = n; if (api) api.input = n; } }}
      onFocus={(e) => { cb.open(); if (ip.onFocus) ip.onFocus(e); }}
      onInput={(e) => { cb.open(); if (ip.onInput) ip.onInput(e); }}
      onBlur={(e) => { setTimeout(cb.close, 120); if (ip.onBlur) ip.onBlur(e); }}
      onKeyDown={(e) => { cb.keydown(e); if (ip.onKeyDown) ip.onKeyDown(e); }} />
    <button type="button" className="qb-combo-caret" tabIndex={-1} aria-label="Open list" onMouseDown={(e) => { e.preventDefault(); if (cb.panel) cb.close(); else { cb.input.focus(); cb.open(); } }}>{UI.icon('caretDown')}</button></span>
  );
}
UI.Combo = Combo;

/* Shared page header: breadcrumb, title, actions (all JSX). */
UI.pageHead = function (title, opts) {
  opts = opts || {};
  return (
    <div className="qb-ph">{opts.crumb ? <div className="qb-crumb">{opts.crumb}</div> : null}
      <div className="qb-ph-row"><h1>{title}</h1><span className="qb-grow"></span>{opts.actions || null}</div>
      {opts.tools ? <div className="qb-ph-tools">{opts.tools}</div> : null}</div>
  );
};
UI.feedbackLink = function () { return <button type="button" className="qb-feedback" data-act="shell:feedback">{UI.icon('comment')}<span>Give feedback</span></button>; };
/* Empty marketing-style state used by Payroll, Time, Employees, etc. (title, lead, body, actions, art: JSX) */
UI.hero = function (o) {
  return (
    <div className={'qb-hero' + (o.grey ? ' is-grey' : '')}><div className="qb-hero-copy"><h2>{o.title}</h2>{o.lead ? <p className="qb-hero-lead">{o.lead}</p> : null}{o.body || null}
      <div className="qb-hero-acts">{o.actions || null}</div></div><div className="qb-hero-art">{o.art || QB.art('laptop')}</div></div>
  );
};
/* Simple line illustrations, drawn here so nothing is copied from the product. */
QB.art = function (kind) {
  var skin = '#f2b48c', hair = '#e1663b';
  var arts = {
    laptop: ['0 0 220 170', '<rect x="70" y="70" width="120" height="78" rx="6" fill="#b8c2cc" transform="rotate(-8 130 110)"/><circle cx="70" cy="58" r="26" fill="' + hair + '"/><circle cx="72" cy="66" r="18" fill="' + skin + '"/><path d="M40 160c4-40 20-60 34-60s34 14 40 60z" fill="#0d3b54"/><path d="M96 120l40-6" stroke="' + skin + '" stroke-width="9" stroke-linecap="round"/>'],
    box: ['0 0 220 200', '<rect x="40" y="40" width="90" height="110" rx="10" fill="#d7dbe0"/><rect x="40" y="40" width="90" height="22" rx="6" fill="#c3c8cf"/><rect x="92" y="26" width="26" height="30" rx="3" fill="#37d67a"/><circle cx="150" cy="44" r="16" fill="' + skin + '"/><path d="M150 26c22 0 30 18 18 30" stroke="#9c2b1d" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M120 190l20-80h30l20 80z" fill="#ff8a1f"/><path d="M132 190h16M170 190h16" stroke="#2d2d2d" stroke-width="9"/>'],
    sitting: ['0 0 220 200', '<rect x="40" y="60" width="80" height="54" rx="6" fill="#6e7378" transform="rotate(-14 80 87)"/><circle cx="150" cy="40" r="18" fill="' + skin + '"/><path d="M134 30c8-18 32-14 34 2" fill="' + hair + '"/><path d="M120 120c0-40 14-60 30-60s22 20 22 60z" fill="#3a3a3a"/><path d="M110 150c40-20 70-20 90 10l-20 20c-20-14-40-14-60-6z" fill="#2f7fc8"/><path d="M96 180l20-34" stroke="#2f7fc8" stroke-width="16" stroke-linecap="round"/>'],
    phone: ['0 0 240 160', '<rect x="10" y="20" width="150" height="100" rx="4" fill="#e6eaee"/><path d="M20 40h130M20 60h80" stroke="#c9ced4" stroke-width="6"/><circle cx="60" cy="80" r="7" fill="#2f7fc8"/><circle cx="100" cy="64" r="7" fill="#2f7fc8"/><rect x="150" y="10" width="44" height="90" rx="8" fill="#fff" stroke="#c9ced4" stroke-width="3"/><rect x="180" y="20" width="48" height="100" rx="8" fill="#fff" stroke="#c9ced4" stroke-width="3"/><circle cx="204" cy="56" r="14" fill="none" stroke="#37b24d" stroke-width="5"/>'],
    docs: ['0 0 200 160', '<rect x="40" y="30" width="90" height="110" rx="4" fill="#fff" stroke="#c9ced4" stroke-width="3" transform="rotate(-8 85 85)"/><rect x="70" y="24" width="90" height="110" rx="4" fill="#fff" stroke="#c9ced4" stroke-width="3" transform="rotate(6 115 79)"/><rect x="84" y="36" width="40" height="14" fill="#0d6d5a"/><path d="M84 70h56M84 84h56M84 98h40" stroke="#d7dbe0" stroke-width="5"/>'],
    empty: ['0 0 160 120', '<rect x="30" y="30" width="100" height="70" rx="8" fill="#eef1f4"/><path d="M50 55h60M50 70h40" stroke="#d1d6dc" stroke-width="6" stroke-linecap="round"/>']
  };
  var a = arts[kind] || arts.empty;
  return <svg viewBox={a[0]} {...H(a[1])} />;
};
QB.appIcon = function (key, size) {
  var app = QB.APPS.filter(function (a) { return a.key === key; })[0];
  var color = app ? app.color : '#2ca01c';
  var glyph = {
    acc: '<path d="M7 8l5 4-5 4zM17 8l-5 4 5 4z" fill="' + color + '"/>',
    exp: '<path d="M9 7l6 5-6 5" stroke="' + color + '" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sal: '<path d="M7 17V13M11 17V10M15 17V7" stroke="' + color + '" stroke-width="2.6" stroke-linecap="round"/>',
    cus: '<path d="M12 6c2 2.5 2 3.5 0 6-2-2.5-2-3.5 0-6zM12 12c2 2.5 2 3.5 0 6-2-2.5-2-3.5 0-6zM6 12c2.5-2 3.5-2 6 0-2.5 2-3.5 2-6 0zM12 12c2.5-2 3.5-2 6 0-2.5 2-3.5 2-6 0z" fill="' + color + '"/>',
    pay: '<path d="M8 6h4a6 6 0 0 1 0 12H8z" fill="' + color + '"/>',
    team: '<circle cx="12" cy="9" r="3" fill="' + color + '"/><circle cx="8" cy="15" r="3" fill="' + color + '"/><circle cx="16" cy="15" r="3" fill="' + color + '"/>',
    time: '<path d="M12 6a6 6 0 1 1-6 6h6z" fill="' + color + '"/>',
    inv: '<rect x="7" y="7" width="10" height="10" rx="2.5" fill="' + color + '"/>',
    tax: '<path d="M7 9l5-3 5 3v6l-5 3-5-3z" fill="' + color + '"/>',
    btax: '<path d="M7 9l5-3 5 3v6l-5 3-5-3z" fill="' + color + '"/>',
    lend: '<circle cx="12" cy="12" r="5" fill="' + color + '"/>',
    mkt: '<path d="M7 10h4l5-3v10l-5-3H7z" fill="' + color + '"/>'
  }[app ? app.icon : 'acc'] || '';
  return <span className="qb-appic" style={{ width: (size || 22) + 'px', height: (size || 22) + 'px' }}><svg viewBox="0 0 24 24" {...H(glyph)} /></span>;
};
