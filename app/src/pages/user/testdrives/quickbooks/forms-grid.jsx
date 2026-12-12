/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the editable line grid of the forms and
   the document previews (Email, Payor and PDF views; print; send).
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useReducer, useRef } from 'react';
import { QB, U, S, UI, H, now, money, num, KIT, ic, clone, q4, fmtQty, amt, lc, fmtHours, parseHours, custAddress, combo, hasErr, errMsg, ferr, br } from './forms-kit.jsx';

/* ───────── editable line grid ─────────
   grid(ctx, slot, o): the body shows it where it calls ctx.G(slot).
   o: { lines, blank(), cols: [{ key, label, kind: combo|text|num|money|check|static, list, onNew, addNew,
        pick(line, value), calc(line, key), render(line) -> JSX, width, hours, dis(line) }],
        min, onChange(), foot() -> JSX (<tr>s), cls, copy, drag } */
var GSEQ = 0;
export function grid(ctx, slot, o) {
  var api = { lines: o.lines, o: o, ctx: ctx, gid: 'g' + (++GSEQ), ver: 0, fver: 0, shown: o.lines.length, rows: {}, drag: {}, cls: {}, host: null };
  function colOf(k) { return o.cols.filter(function (c) { return c.key === k; })[0]; }
  api.colOf = colOf;
  function rowOf(tr) { return api.rows[tr.getAttribute('data-i')]; }
  api.staticOf = function (c, l) { return c.render ? c.render(l) : (l[c.key] == null ? '' : String(l[c.key])); };
  function sync(tr, l) {
    var rs = rowOf(tr); if (!rs) return;
    o.cols.forEach(function (c) {
      if (c.kind === 'combo') { var cb = rs.cb[c.key]; if (cb && cb.get() !== (l[c.key] || '')) cb.set(l[c.key], true); return; }
      if (c.kind === 'static') { rs.stat[c.key] = api.staticOf(c, l); rs.sv[c.key] = (rs.sv[c.key] || 0) + 1; return; }
      var e = tr.querySelector('[data-f="' + c.key + '"]'); if (!e || e === document.activeElement) return;
      if (c.kind === 'check') { e.checked = !!l[c.key]; if (c.dis) rs.dis[c.key] = !!c.dis(l); }
      else e.value = c.kind === 'money' ? amt(l[c.key]) : c.kind === 'num' ? (c.hours ? fmtHours(l[c.key]) : fmtQty(l[c.key])) : (l[c.key] == null ? '' : l[c.key]);
    });
    if (rs.redraw) rs.redraw();
  }
  api.sync = sync;
  function changed() { if (o.onChange) o.onChange(); api.refreshFoot(); }
  api.changed = changed;
  api.redraw = function () { if (api._bump) now(api._bump); else ctx.redraw(); };
  function render() { api.ver++; api.shown = o.lines.length; api.rows = {}; api.drag = {}; api.cls = {}; api.fver++; api.redraw(); }
  function add(l) { o.lines.push(l || o.blank()); api.shown++; api.redraw(); }
  api.bindRow = function (tr) {
    var rs = rowOf(tr);
    o.cols.forEach(function (c) {
      if (c.kind !== 'combo') return;
      var input = tr.querySelector('[name="g_' + c.key + '"]');
      var i0 = +tr.getAttribute('data-i');
      rs.cb[c.key] = combo(input, c.list, {
        value: o.lines[i0][c.key], minWidth: c.minWidth || 280, addNew: c.addNew, onNew: c.onNew,
        onPick: function (v, item) {
          var idx = +tr.getAttribute('data-i'), l = o.lines[idx]; if (!l) return;
          if ((l[c.key] || '') === (v || '') && item) { sync(tr, l); return; }
          l[c.key] = v || '';
          if (c.pick) c.pick(l, v, item);
          sync(tr, l);
          if (v && idx === o.lines.length - 1 && o.autoAdd !== false) add();
          changed();
        }
      });
    });
  };
  api.listen = function (host) {
    api.host = host;
    var dragFrom = -1;
    host.addEventListener('input', function (e) {
      var tr = e.target.closest('tr[data-i]'), f = e.target.getAttribute('data-f'); if (!tr || !f) return;
      var c = colOf(f); if (!c || c.kind === 'combo' || c.kind === 'check') return;
      var l = o.lines[+tr.getAttribute('data-i')], raw = e.target.value;
      l[f] = c.kind === 'text' ? raw : (raw.trim() === '' ? '' : (c.hours ? parseHours(raw) : num(raw)));
      if (c.calc) c.calc(l, f);
      sync(tr, l); changed();
    });
    host.addEventListener('change', function (e) {
      var tr = e.target.closest('tr[data-i]'), f = e.target.getAttribute('data-f'); if (!tr || !f) return;
      var c = colOf(f); if (!c || c.kind !== 'check') return;
      var l = o.lines[+tr.getAttribute('data-i')];
      l[f] = e.target.checked;
      if (c.calc) c.calc(l, f);
      sync(tr, l); changed();
    });
    host.addEventListener('focusout', function (e) {
      var tr = e.target.closest('tr[data-i]'), f = e.target.getAttribute('data-f'); if (!tr || !f) return;
      var c = colOf(f); if (!c) return;
      var l = o.lines[+tr.getAttribute('data-i')]; if (!l) return;
      if (c.kind === 'money') e.target.value = amt(l[f]);
      if (c.kind === 'num' && c.hours) e.target.value = fmtHours(l[f]);
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g]'); if (!b) return;
      var i = +b.closest('tr').getAttribute('data-i');
      if (b.getAttribute('data-g') === 'del') {
        o.lines.splice(i, 1);
        while (o.lines.length < (o.min || 1)) o.lines.push(o.blank());
      } else {
        var cp = clone(o.lines[i]); delete cp.src; o.lines.splice(i + 1, 0, cp);
      }
      render(); changed();
    });
    host.addEventListener('mousedown', function (e) { var h = e.target.closest('[data-drag]'); if (h) { api.drag[h.parentNode.getAttribute('data-i')] = true; api.redraw(); } });
    host.addEventListener('dragstart', function (e) {
      var tr = e.target.closest && e.target.closest('tr[data-i]'); if (!tr) return;
      dragFrom = +tr.getAttribute('data-i'); var c = api.cls[dragFrom] || (api.cls[dragFrom] = {}); c.drag = true; api.redraw();
      try { e.dataTransfer.setData('text/plain', String(dragFrom)); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* as before */ }
    });
    host.addEventListener('dragover', function (e) {
      if (dragFrom < 0) return;
      var tr = e.target.closest('tr[data-i]'); if (!tr) return;
      e.preventDefault();
      Object.keys(api.cls).forEach(function (k) { api.cls[k].over = false; });
      var i = tr.getAttribute('data-i'); (api.cls[i] || (api.cls[i] = {})).over = true; api.redraw();
    });
    host.addEventListener('drop', function (e) {
      var tr = e.target.closest('tr[data-i]'); if (!tr || dragFrom < 0) return;
      e.preventDefault();
      var to = +tr.getAttribute('data-i'), mv = o.lines.splice(dragFrom, 1)[0];
      o.lines.splice(to, 0, mv); dragFrom = -1;
      render(); changed();
    });
    host.addEventListener('dragend', function () {
      dragFrom = -1;
      for (var i = 0; i < Math.min(api.shown, o.lines.length); i++) api.drag[i] = false;
      api.cls = {}; api.redraw();
    });
  };
  api.render = render;
  api.add = function (l) { add(l); changed(); };
  api.clear = function () { o.lines.length = 0; for (var k = 0; k < (o.min || 2); k++) o.lines.push(o.blank()); render(); changed(); };
  api.refreshFoot = function () { api.fver++; api.redraw(); };
  api.rowEl = function (i) { return api.host && api.host.querySelector('tr[data-i="' + i + '"]'); };
  api.field = function (i, key) { var tr = api.rowEl(i); return tr && tr.querySelector('[data-f="' + key + '"]'); };
  api.syncAll = function () { U.$$('tbody tr', api.host).forEach(function (tr) { var l = o.lines[+tr.getAttribute('data-i')]; if (l) sync(tr, l); }); api.refreshFoot(); };
  ctx.grids[slot] = api;
  ctx.redraw();
  return api;
}

function GridRow({ api, i }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const tr = useRef(null);
  var o = api.o, l = o.lines[i], ctx = api.ctx;
  var rs = api.rows[i];
  if (!rs) {
    rs = api.rows[i] = { cb: {}, stat: {}, sv: {}, dis: {}, init: {} };
    o.cols.forEach(function (c) {
      var v = l[c.key];
      if (c.kind === 'static') rs.stat[c.key] = api.staticOf(c, l);
      else if (c.kind === 'check') { rs.init[c.key] = !!v; rs.dis[c.key] = !!(c.dis && c.dis(l)); }
      else if (c.kind !== 'combo') rs.init[c.key] = c.kind === 'money' ? amt(v) : c.kind === 'num' ? (c.hours ? fmtHours(v) : fmtQty(v)) : (v == null ? '' : v);
    });
  }
  rs.redraw = function () { now(bump); };
  useLayoutEffect(() => { api.bindRow(tr.current); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  var ek = function (k) { return api.gid + ':' + i + ':' + k; };
  var dc = api.cls[i] || {};
  var cls = [l && l.src ? 'is-linked' : '', dc.drag ? 'is-drag' : '', dc.over ? 'is-over' : ''].filter(Boolean).join(' ');
  return (
    <tr ref={tr} data-i={i} className={cls || undefined} title={l && l.src ? 'Added from a linked transaction' : undefined} draggable={api.drag[i]}>
      {o.drag !== false ? <td className="qb-ln-drag" data-drag="" title="Drag to reorder">{ic('drag')}</td> : null}
      <td className="qb-ln-no">{i + 1}</td>
      {o.cols.map(function (c) {
        var bad = hasErr(ctx, ek(c.key)), msg = bad ? ferr(errMsg(ctx, [ek(c.key)])) : null;
        if (c.kind === 'combo') return <td key={c.key} className={'qbf-cell qbf-c-' + c.key}>{UI.comboHtml('g_' + c.key, '', c.ph || '', { 'data-f': c.key, 'aria-label': c.label, className: 'qb-input' + (bad ? ' is-err' : '') })}{msg}</td>;
        if (c.kind === 'check') return <td key={c.key} className={'c qbf-c-' + c.key}><input type="checkbox" data-f={c.key} defaultChecked={rs.init[c.key]} disabled={rs.dis[c.key] ? true : undefined} aria-label={c.label} className={bad ? 'is-err' : undefined} />{msg}</td>;
        if (c.kind === 'static') return <td key={c.key} className={'qbf-static' + (c.align === 'right' ? ' ta-r' : '')} data-s={c.key}><Fragment key={rs.sv[c.key] || 0}>{rs.stat[c.key]}</Fragment>{msg}</td>;
        return <td key={c.key} className={'qbf-cell' + (c.kind === 'money' || c.kind === 'num' ? ' num' : '') + ' qbf-c-' + c.key}><input data-f={c.key} defaultValue={rs.init[c.key]} inputMode={c.kind !== 'text' ? 'decimal' : undefined} placeholder={c.ph || undefined} aria-label={c.label} className={bad ? 'is-err' : undefined} />{msg}</td>;
      })}
      <td className="qb-ln-del">{o.copy ? <button type="button" data-g="copy" aria-label="Copy line">{ic('copy')}</button> : null}<button type="button" data-g="del" aria-label="Delete line">{ic('trash')}</button></td>
    </tr>
  );
}
function GridView({ api }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const tb = useRef(null);
  api._bump = bump;
  useLayoutEffect(() => { api.listen(tb.current.parentNode); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  var o = api.o, rows = [];
  for (var i = 0; i < Math.min(api.shown, o.lines.length); i++) rows.push(<GridRow key={api.ver + ':' + i} api={api} i={i} />);
  return (
    <table key={api.ver} ref={tb} className={'qb-lines qbf-lines' + (o.cls ? ' ' + o.cls : '')}><thead><tr>{o.drag !== false ? <th className="qb-ln-drag"></th> : null}<th className="qb-ln-no">#</th>
      {o.cols.map(function (c) {
        return <th key={c.key} className={c.kind === 'money' || c.kind === 'num' || c.align === 'right' ? 'ta-r' : c.kind === 'check' ? 'ta-c' : ''} style={c.width ? { width: c.width } : undefined}>{c.label}</th>;
      })}<th className="qb-ln-del"></th></tr></thead><tbody>{rows}</tbody>{o.foot ? <tfoot key={'f' + api.fver}>{o.foot()}</tfoot> : null}</table>
  );
}
KIT.GridView = GridView;

/* ───────── document previews (Email, Payor and PDF views; print) ───────── */
export function docView(t, o) {
  o = o || {};
  var co = S.company, c = S.cust[t.cust];
  var to = t.billTo != null && t.billTo !== '' ? t.billTo : custAddress(c);
  var lines = (t.lines || []).filter(function (l) { return l.item || l.desc || l.amount; });
  var meta = [[o.noLbl || 'NO.', t.no], ['DATE', U.fmtDate(t.date)]];
  if (t.due && o.due !== false) meta.push(['DUE DATE', U.fmtDate(t.due)]);
  if (t.terms) meta.push(['TERMS', t.terms]);
  if (t.expires) meta.push(['EXPIRATION DATE', U.fmtDate(t.expires)]);
  if (t.method) meta.push(['PAYMENT METHOD', t.method]);
  var rows = lines.map(function (l, i) {
    var it = S.item[l.item];
    return <tr key={i}><td>{it ? it.name : ''}</td><td>{l.desc || ''}</td><td className="ta-r">{fmtQty(l.qty)}</td><td className="ta-r">{l.item || l.rate ? U.num(l.rate) : ''}</td><td className="ta-r">{U.num(l.amount)}</td></tr>;
  });
  var tot = [['SUBTOTAL', money(t.subtotal || 0)]];
  if (t.discount) tot.push(['DISCOUNT', '-' + money(t.discount)]);
  if (t.tax || t.taxableSubtotal) tot.push(['TAX', money(t.tax || 0)]);
  tot.push(['TOTAL', money(t.total || 0)]);
  if (t.depositAmt) tot.push(['DEPOSIT', '-' + money(t.depositAmt)]);
  var big = o.bigLbl ? <div className="qbf-doc-bigrow"><span>{o.bigLbl}</span><b>{money(o.big != null ? o.big : t.total || 0)}</b></div> : null;
  return (
    <div className="qbf-doc">
      <div className="qbf-doc-top"><div><div className="qbf-doc-co">{co.name}</div><div className="qbf-doc-addr">{co.street}<br />{co.city + ', ' + co.state + ' ' + co.zip}<br />{co.email}</div></div>{co.logo ? <img className="qbf-doc-logo" src={co.logo} alt="" /> : null}</div>
      <div className="qbf-doc-title">{o.head || String(t.type).toUpperCase()}</div>
      <div className="qbf-doc-meta"><div><div className="qbf-doc-lbl">{o.toLbl || 'BILL TO'}</div><div>{to ? br(to) : ' '}</div></div><div className="qbf-doc-kv">{meta.map(function (m, i) { return <div key={i}><span>{m[0]}</span><b>{m[1] || ''}</b></div>; })}</div></div>
      {o.table !== false ? <table className="qbf-doc-lines"><thead><tr><th>PRODUCT/SERVICE</th><th>DESCRIPTION</th><th className="ta-r">QTY</th><th className="ta-r">RATE</th><th className="ta-r">AMOUNT</th></tr></thead><tbody>{rows.length ? rows : <tr><td colSpan="5" className="qbf-muted">No line items</td></tr>}</tbody></table> : (o.custom || null)}
      <div className="qbf-doc-foot"><div className="qbf-doc-note">{br(t.note || '')}</div><div className="qbf-doc-tot">{tot.map(function (x, i) { return <div key={i}><span>{x[0]}</span><b>{x[1]}</b></div>; })}{big}</div></div></div>
  );
}
export function emailView(t, o) {
  var co = S.company, c = S.cust[t.cust];
  return (
    <div className="qbf-mail"><div className="qbf-mail-hdr"><div><span>From</span>{co.name + ' <' + co.email + '>'}</div><div><span>To</span>{t.email || (c && c.email) || ''}</div><div><span>Subject</span>{o.typeLabel + ' ' + t.no + ' from ' + co.name}</div></div>
      <div className="qbf-mail-card"><div className="qbf-mail-co">{co.name}</div>{o.dueText ? <div className="qbf-mail-due">{o.dueText}</div> : null}<div className="qbf-mail-amt">{money(o.big != null ? o.big : t.total || 0)}</div>
        {o.payBtn ? <button type="button" className="qb-btn qb-btn-primary" disabled>Review and pay</button> : <button type="button" className="qb-btn qb-btn-primary" disabled>{'View ' + lc(o.typeLabel)}</button>}</div>
      <div className="qbf-mail-body">{'Dear ' + (c ? c.name : 'customer') + ','}<br /><br />{'We appreciate your business. Please find your ' + lc(o.typeLabel) + ' details here. Feel free to contact us if you have any questions.'}<br /><br />Have a great day!<br />{co.name}</div>
      <div className="qbf-mail-doc">{docView(t, o)}</div></div>
  );
}
export function payorView(t, o) {
  var co = S.company;
  return (
    <div className="qbf-payor"><div className="qbf-payor-bar">{co.name}</div><div className="qbf-payor-wrap"><div className="qbf-payor-pay">
      <div className="qbf-payor-lbl">{o.typeLabel + ' ' + t.no}</div><div className="qbf-payor-amt">{money(o.big != null ? o.big : t.total || 0)}</div>
      {o.dueText ? <div className="qbf-muted">{o.dueText}</div> : null}
      <div className="qbf-payor-opts"><label><input type="radio" disabled defaultChecked /> Bank transfer (ACH)</label><label><input type="radio" disabled /> Card</label></div>
      <button type="button" className="qb-btn qb-btn-primary" disabled>{'Pay ' + money(o.big != null ? o.big : t.total || 0)}</button>
      <p className="qbf-muted">Online payments are turned off for this practice company. This is what your customer sees when they open the link.</p>
      <div className="qbf-payor-links"><span>{ic('print')}Print</span><span>{ic('upload')}Download</span></div></div>
      <div className="qbf-payor-doc">{docView(t, o)}</div></div></div>
  );
}

/* Review and send: To / Cc / Bcc / Subject / Body, then Send. */
export function sendDialog(t, typeLabel, onSend) {
  var c = S.cust[t.cust] || S.vend[t.payee], co = S.company;
  var subject = typeLabel + ' ' + t.no + ' from ' + co.name;
  var body = 'Dear ' + (c ? c.name : 'customer') + ',\n\nWe appreciate your business. Please find your ' + lc(typeLabel) + ' details here. Feel free to contact us if you have any questions.\n\nHave a great day!\n' + co.name;
  UI.modal('Send ' + lc(typeLabel), function (m) {
    return (
      <div className="qbf-send"><div className="qbf-send-form">
        {UI.field('From', UI.input('sfrom', co.email, { readOnly: true }))}
        {UI.field('To', <>{UI.input('sto', t.email || (c && c.email) || '', m.st.err ? { className: 'qb-input is-err' } : undefined)}{m.st.err ? <div className="qbf-ferr">{ic('alert')}<span>Enter a valid email address</span></div> : null}</>)}
        <div className="qbf-grid2">{UI.field('Cc', UI.input('scc', t.cc || ''))}{UI.field('Bcc', UI.input('sbcc', t.bcc || ''))}</div>
        {UI.field('Subject', UI.input('ssub', subject))}
        {UI.field('Body', <textarea className="qb-input" name="sbody" rows="8" defaultValue={body} />)}
        <label className="qbf-check"><input type="checkbox" name="scopy" /> Send me a copy</label>
        <label className="qbf-check"><input type="checkbox" name="spdf" defaultChecked />{' Attach ' + lc(typeLabel) + ' as PDF'}</label>
      </div><div className="qbf-send-prev">{docView(t, { head: typeLabel.toUpperCase() })}</div></div>
    );
  }, {
    wide: true, cls: 'qbf-send-modal', buttons: [['Cancel', 'secondary'], ['Send', 'primary', function (el, close, m) {
      var to = el.querySelector('[name=sto]');
      var ok = to.value.split(/[,;]\s*/).filter(Boolean).every(function (x) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.trim()); });
      if (!to.value.trim() || !ok) { m.st.err = true; m.redraw(); return false; }
      onSend({ to: to.value.trim(), cc: el.querySelector('[name=scc]').value.trim(), bcc: el.querySelector('[name=sbcc]').value.trim(), subject: el.querySelector('[name=ssub]').value, body: el.querySelector('[name=sbody]').value });
    }]]
  });
}

export function payLogos(small) {
  function card(inner, bg, k) { return <svg key={k} className="qbf-card-logo" viewBox="0 0 46 28" aria-hidden="true" {...H('<rect x=".5" y=".5" width="45" height="27" rx="4" fill="' + bg + '" stroke="#d4d7dc"/>' + inner)} />; }
  function txt(s, fill, size) { return '<text x="23" y="18" text-anchor="middle" font-size="' + (size || 9) + '" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="' + fill + '">' + s + '</text>'; }
  return (
    <div className={'qbf-paylogos' + (small ? ' is-small' : '')}>
      {card('<circle cx="15" cy="14" r="4" fill="#fff"/>' + '<text x="29" y="18" text-anchor="middle" font-size="9" font-weight="700" font-family="Arial,sans-serif" fill="#fff">Pay</text>', '#111', 1)}
      {card(txt('VISA', '#1a1f71', 10), '#fff', 2)}
      {card('<circle cx="19" cy="14" r="7" fill="#eb001b"/><circle cx="27" cy="14" r="7" fill="#f79e1b" fill-opacity=".85"/>', '#fff', 3)}
      {card(txt('DISCOVER', '#e55c00', 7), '#fff', 4)}
      {card(txt('AMEX', '#fff', 9), '#2e77bc', 5)}
      {card(txt('BANK', '#393a3d', 8), '#fff', 6)}</div>
  );
}
QB.onReset(function () { GSEQ = 0; });
