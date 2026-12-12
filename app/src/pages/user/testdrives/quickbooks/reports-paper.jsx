/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: drawing a report (was the "formatting &
   charts" part of QuickBooks/qbo-reports.js and the report paper):
   number formats, the small charts, the rows, the paper with its header,
   table, note and footer, the insights and the CSV export.
   ══════════════════════════════════════════════════════════ */
import { Fragment, memo } from 'react';
import { QB, U, S, L } from './core.js';
import { UI } from './ui.jsx';
import {
  R, ext, r2, posts, sums, netIncome, typeSum, fyStart, prevRange, rangeText, hrs,
  acache, T, META, EXP_T, arOpen, apOpen, pastDue
} from './reports-engine.js';

export function czDefaults() { return { neg: '-100', red: false, k: false, nocents: false, rows: 'active', company: true, title: true, period: true, date: true, time: true, basis: true }; }
/* a value as the report shows it: text, or a red span for negatives */
export function fmtVal(v, type, cz, sign) {
  if (v == null || v === '') return '';
  if (typeof v !== 'number') return String(v);
  if (type === 'pct') return (Math.round(v * 100) / 100).toFixed(2) + '%';
  if (type === 'hrs') return hrs(v);
  if (type === 'num') { var nn = Math.round(v * 100) / 100; return String(nn).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  cz = cz || czDefaults();
  var n = cz.k ? v / 1000 : v, dec = cz.nocents ? 0 : 2;
  var neg = n < 0 && Math.abs(n) >= (dec ? 0.005 : 0.5);
  var s = Math.abs(n).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cz.k ? 'K' : '');
  if (sign) s = '$' + s;
  if (neg) s = cz.neg === '(100)' ? '(' + s + ')' : cz.neg === '100-' ? s + '-' : '-' + s;
  return neg && cz.red ? <span className="qbr-neg">{s}</span> : s;
}
export function stampNow() {
  var d = new Date(), h = d.getHours(), off = -d.getTimezoneOffset(), ao = Math.abs(off);
  var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return {
    date: days[d.getDay()] + ', ' + U.MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(),
    time: ((h % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM') + ' GMT' + (off < 0 ? '-' : '+') + String(Math.floor(ao / 60)).padStart(2, '0') + ':' + String(ao % 60).padStart(2, '0')
  };
}
export var PALETTE = ['#2ca01c', '#0077c5', '#00a6a4', '#ff8000', '#8d63c9', '#d52b1e', '#8d9096'];
export function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
function barsSvg(series, keys) {
  var W = 320, H = 150, pl = 40, pb = 20, pt = 8, max = 0, g = [], n = 0;
  series.forEach(function (s) { keys.forEach(function (k) { max = Math.max(max, Math.abs(s[k[0]] || 0)); }); });
  max = niceMax(max);
  var bw = (W - pl - 6) / Math.max(1, series.length);
  for (var i = 0; i <= 2; i++) { var y = pt + (H - pt - pb) * i / 2; g.push(<line key={n++} x1={pl} x2={W} y1={y} y2={y} stroke="#e3e5e8" />, <text key={n++} x={pl - 4} y={y + 3} textAnchor="end">{U.money0(max * (1 - i / 2))}</text>); }
  series.forEach(function (s, i) {
    var x0 = pl + i * bw + bw * 0.15, w = bw * 0.7 / keys.length;
    keys.forEach(function (k, j) {
      var v = Math.max(0, s[k[0]] || 0), h = (H - pt - pb) * v / max;
      g.push(<rect key={n++} x={(x0 + j * w).toFixed(1)} y={(H - pb - h).toFixed(1)} width={Math.max(1, w - 1).toFixed(1)} height={h.toFixed(1)} fill={PALETTE[j]}><title>{k[1] + ' ' + s.label + ': ' + U.money(s[k[0]] || 0)}</title></rect>);
    });
    g.push(<text key={n++} x={(pl + i * bw + bw / 2).toFixed(1)} y={H - 6} textAnchor="middle">{s.label}</text>);
  });
  return (
    <><svg className="qbr-chart" viewBox={'0 0 ' + W + ' ' + H}>{g}</svg><div className="qbr-legend">{keys.map(function (k, j) { return <span key={j}><i style={{ background: PALETTE[j] }}></i>{k[1]}</span>; })}</div></>
  );
}
function donutSvg(data) {
  var tot = data.reduce(function (s, x) { return s + Math.max(0, x.value); }, 0), a0 = -Math.PI / 2, g = [];
  if (tot <= 0) return <div className="qbr-nochart">No expenses for this period</div>;
  data.forEach(function (x, i) {
    var a1 = a0 + 2 * Math.PI * Math.max(0, x.value) / tot, large = a1 - a0 > Math.PI ? 1 : 0;
    if (a1 - a0 >= 2 * Math.PI - 0.0001) a1 = a0 + 2 * Math.PI - 0.0001;
    var p = function (a, r) { return (60 + r * Math.cos(a)).toFixed(2) + ' ' + (60 + r * Math.sin(a)).toFixed(2); };
    g.push(<path key={i} d={'M' + p(a0, 52) + ' A52 52 0 ' + large + ' 1 ' + p(a1, 52) + ' L' + p(a1, 32) + ' A32 32 0 ' + large + ' 0 ' + p(a0, 32) + 'Z'} fill={PALETTE[i % PALETTE.length]}><title>{x.label + ': ' + U.money(x.value)}</title></path>);
    a0 = a1;
  });
  return (
    <div className="qbr-donut"><svg viewBox="0 0 120 120">{g}<text x="60" y="58" textAnchor="middle" className="qbr-d-t">{U.money0(tot)}</text><text x="60" y="72" textAnchor="middle" className="qbr-d-s">Total</text></svg><ul>
      {data.map(function (x, i) { return <li key={i}><i style={{ background: PALETTE[i % PALETTE.length] }}></i><span>{x.label}</span><b>{U.money(x.value)}</b></li>; })}</ul></div>
  );
}
export function sparkSvg(vals) {
  var n = vals.length; if (n < 2) return null;
  var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), sp = hi - lo || 1;
  var pts = vals.map(function (v, i) { return (i * 100 / (n - 1)).toFixed(1) + ',' + (28 - (v - lo) / sp * 24).toFixed(1); }).join(' ');
  return <svg className="qbr-spark" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points={pts} fill="none" stroke="#2ca01c" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
}

/* ══════════════════ report viewer state ══════════════════ */
export var VS = {};
QB.onReset(function () { VS = {}; R.custom = []; });
export function vstate(key) { return VS[key] = VS[key] || { collapsed: {}, sort: null, compact: false, zoom: 100, cz: czDefaults(), note: '', noteOpen: false, insights: false, bar: true }; }
export function setVS(key, v) { VS[key] = v; }
export var PERIODS = [['custom', 'Custom']].concat(U.RANGES);
export var COLS_L = { total: 'Total', days: 'Days', months: 'Months', quarters: 'Quarters', years: 'Years', customers: 'Customers', vendors: 'Vendors', products: 'Products/Services' };
export function viewOpts(p, st) {
  var meta = META[p.name] || {};
  var period = meta.period === 'none' && !p.period ? 'none' : p.period || (p.from || p.to ? 'custom' : meta.period || 'this-year-to-date');
  var from = '', to = '';
  if (period === 'custom') { from = p.from || ''; to = p.to || ''; }
  else if (period !== 'none' && period !== 'all') { var r = U.range(period); from = r[0]; to = r[1]; }
  if (meta.aging || from <= '1900-01-01') from = '';
  if (to >= '2999-12-31') to = '';
  return {
    name: p.name, period: period, from: from, to: to,
    method: p.method || String(S.settings && S.settings.method || 'Accrual').toLowerCase(),
    cols: p.cols || meta.defCols || 'total',
    compare: p.compare === 'none' ? '' : p.compare || meta.defCompare || '',
    acct: p.acct, own: p.own, cust: p.cust, vend: p.vend, item: p.item, budget: p.budget,
    allRows: st.cz.rows === 'all'
  };
}
export function setHash(params) { try { history.replaceState(null, '', '#/report' + U.qs(params)); } catch (e) { /* file:// or sandboxed */ } }

/* Rows that are hidden under collapsed groups are skipped; data rows sort within their group. */
function sortedRows(rows, st) {
  if (!st.sort) return rows;
  var out = [], run = [], key = null, j = st.sort.col, dir = st.sort.dir === 'desc' ? -1 : 1;
  function flush() {
    run.sort(function (a, b) {
      var x = a.values[j], y = b.values[j];
      if (typeof x === 'number' || typeof y === 'number') return ((+x || 0) - (+y || 0)) * dir;
      if (j < 0) { x = a.label; y = b.label; }
      return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y)) * dir;
    });
    out = out.concat(run); run = [];
  }
  rows.forEach(function (r) {
    var plain = !r.header && !r.total && !r.net && !r.sys && r.label !== 'Beginning Balance';
    var k = r.path.join('|');
    if (plain && (key === null || k === key)) { run.push(r); key = k; return; }
    flush(); key = null;
    if (plain) { run.push(r); key = k; } else out.push(r);
  });
  flush();
  return out;
}
/* The table rows. still: drawn for a management report, where the plain page
   turned the buttons (section arrows, amounts, links) into plain spans. */
export function reportRows(res2, st, still) {
  var cols = res2.columns, rows = sortedRows(res2.rows, st), out = [], multi = cols.length > 2;
  rows.forEach(function (r, ri) {
    for (var q = 0; q < r.path.length; q++) if (st.collapsed[r.path[q]]) return;
    var i = res2.rows.indexOf(r);
    var closed = r.header && st.collapsed[r.gid];
    var vals = closed && r.collapsedValues ? r.collapsedValues : (r.values || []);
    var rich = r.header || r.total || r.net;
    var cls = ['qbr-r'];
    if (r.header) cls.push('is-head'); if (r.section) cls.push('is-sec'); if (r.total) cls.push('is-total');
    if (r.net) cls.push('is-net'); if (r.bold) cls.push('is-bold'); if (r.grand) cls.push('is-grand'); if (r.final) cls.push('is-final');
    if (r.sub) cls.push('is-sub'); if (r.sys) cls.push('is-sys'); if (r.txn) cls.push('is-txn'); if (closed) cls.push('is-closed');
    var span = 1;
    if ((rich || !vals.length) && r.label) {
      while (span <= cols.length - 1 && (vals[span - 1] == null || vals[span - 1] === '') && cols[span].type !== 'money') span++;
      if (span > cols.length) span = cols.length;
    }
    var pad = 10 + ((r.depth || 0) + (r.indent || 0)) * 16 + (!r.header && (r.path.length || r.total) ? 20 : 0);
    var lab = r.label == null ? '' : String(r.label);
    if (r.go) lab = <a href={'#/' + r.go[0] + U.qs(r.go[1])} className="qbr-lnk">{lab}</a>;
    else if (r.link) lab = still ? <span className="qbr-lnk">{lab}</span> : <button type="button" className="qbr-lnk" data-r-link={i}>{lab}</button>;
    var chev = !r.header ? null : still ? <span className="qbr-chev">{UI.icon(closed ? 'caretRight' : 'caretDown')}</span>
      : <button type="button" className="qbr-chev" data-r-tog={r.gid} aria-label={closed ? 'Expand' : 'Collapse'}>{UI.icon(closed ? 'caretRight' : 'caretDown')}</button>;
    var tds = [];
    for (var j = span; j < cols.length; j++) {
      var c = cols[j], v = vals[j - 1], t = c.type;
      var txt = (multi && !rich && typeof v === 'number' && Math.abs(v) < 0.005 && t === 'money' && !r.sys) ? '' : fmtVal(v, t, st.cz, rich && t === 'money');
      var right = t === 'money' || t === 'num' || t === 'pct' || t === 'hrs';
      if (txt && t === 'money' && typeof v === 'number' && (r.acct || r.quick) && !c.calc && !c.nodrill && !c.noLink) txt = still ? <span className="qbr-amt">{txt}</span> : <button type="button" className="qbr-amt" data-r-drill={i + ':' + j}>{txt}</button>;
      tds.push(<td key={j} className={right ? 'ta-r' : ''}>{txt}</td>);
    }
    out.push(<tr key={ri} className={cls.join(' ')} data-r-txn={r.txn ? r.txn : undefined}><td className="qbr-c0" colSpan={span} style={{ paddingLeft: pad + 'px' }}>{chev}<span className="qbr-lab">{lab}</span></td>{tds}</tr>);
  });
  if (!out.length) out.push(<tr key="none" className="qbr-r qbr-none"><td colSpan={cols.length}>No data to display for the selected report period.</td></tr>);
  return out;
}
export function headText(res2, o, meta) {
  if (meta.period === 'none' && o.period === 'none') return '';
  if (res2.asof || meta.asof) return rangeText('', o.to || U.today(), true);
  return rangeText(o.from, o.to);
}
var RIGHT = ['money', 'num', 'pct', 'hrs'];
/* The paper: zoom and tools, insights, the report itself and its footer. */
export const Paper = memo(function Paper({ res2, o, st, meta, title }) {
  var cz = st.cz, cols = res2.columns, ts = stampNow();
  var width = Math.max(660, Math.min(1400, 280 + (cols.length - 1) * (cols.length > 6 ? 120 : 140)));
  var sortIc = function (j) {
    var on = st.sort && st.sort.col === j - 1;
    return <button type="button" className={'qbr-sort' + (on ? ' on' : '')} data-r-sort={j - 1} aria-label="Sort">{UI.icon(on ? (st.sort.dir === 'asc' ? 'arrowUp' : 'arrowDown') : 'arrowDown')}</button>;
  };
  var basis = res2.basis && cz.basis ? (o.method === 'cash' ? 'Cash basis' : 'Accrual basis') : '';
  var foot = [st.note ? '' : <button type="button" className="qbr-lnk" data-r-note="">Add note</button>, basis, (cz.date ? ts.date : '') + (cz.time ? ' ' + ts.time : '')].filter(Boolean);
  return (
    <>
      {res2.error ? <div className="qb-banner qb-banner-warn">{UI.icon('alert')}<span>This report could not be built for these settings, so a transaction list is shown instead.</span></div> : null}
      <div className="qbr-pbar">
        <div className="qbr-zoom"><button type="button" className={'qbr-compact' + (st.compact ? ' on' : '')} data-r-compact="">Compact</button><span className="qbr-sep">|</span>
          <span className="qbr-zsel"><select data-r-zoom="" aria-label="Zoom" defaultValue={String(st.zoom)}>{[50, 75, 90, 100, 110, 125, 150].map(function (z) { return <option key={z} value={z}>{z + '%'}</option>; })}</select>{UI.icon('caretDown')}</span></div>
        <span className="qb-grow"></span>
        <button type="button" className="qbr-ib" data-r-tool="refresh" title="Refresh">{UI.icon('refresh')}</button>
        <button type="button" className="qbr-ib" data-r-tool="email" title="Email">{UI.icon('mail')}</button>
        <button type="button" className="qbr-ib" data-r-tool="print" title="Print">{UI.icon('print')}</button>
        <button type="button" className="qbr-ib" data-r-tool="export" title="Export">{UI.icon('export')}</button>
        <button type="button" className="qbr-ib" data-r-tool="more" title="More">{UI.icon('kebab')}</button></div>
      <div className="qbr-pbar2"><button type="button" className={'qbr-insbtn' + (st.insights ? ' on' : '')} data-r-ins="">{UI.icon('sparkle')}<span>3 Insights</span></button>
        <button type="button" className="qbr-ask qbr-ask-sm" data-r-ask="">{UI.icon('sparkle')}<span>Ask a question</span><em>BETA</em></button></div>
      {st.insights ? <Insights o={o} /> : null}
      <div className={'qbr-doc' + (st.compact ? ' is-compact' : '')} style={{ zoom: String(st.zoom / 100) }}>
        <div className="qbr-hdr">{cz.company ? <div className="qbr-co">{S.company.name}</div> : null}
          {cz.title ? <div className="qbr-ti">{title}</div> : null}{res2.subtitle ? <div className="qbr-sub">{res2.subtitle}</div> : null}
          {cz.period ? <div className="qbr-dr">{headText(res2, o, META[o.name] || {})}</div> : null}</div>
        {res2.charts ? <div className="qbr-charts">{res2.charts.map(function (c, i) {
          return <div key={i} className="qbr-chartbox"><h4>{c.title}</h4>{c.kind === 'donut' ? donutSvg(c.data) : barsSvg(c.series, c.keys)}</div>;
        })}</div> : null}
        <div className="qbr-tblwrap"><table className="qbr-tbl" style={{ minWidth: Math.min(width, 1400) + 'px' }}><thead><tr>{cols.map(function (c, j) {
          var right = RIGHT.indexOf(c.type) >= 0;
          return <th key={j} className={j ? (right ? 'ta-r' : '') : 'qbr-c0'}>{j && right ? sortIc(j) : null}<span>{c.label}</span>{j && !right ? sortIc(j) : null}</th>;
        })}</tr></thead><tbody>{reportRows(res2, st)}</tbody></table></div>
        {st.note || st.noteOpen ? <div className="qbr-note">{st.noteOpen ? <textarea className="qb-input" data-r-notetext="" rows="2" placeholder="Add a note to this report" defaultValue={st.note}></textarea> : <div className="qbr-note-t" data-r-note="">{st.note}</div>}</div> : null}
        <div className="qbr-foot">{foot.map(function (x, i) { return <Fragment key={i}>{i ? <>{' '}<span className="qbr-sep">|</span>{' '}</> : null}{x}</Fragment>; })}</div></div>
    </>
  );
});

/* Three computed insights for the period. */
export function insights(o) {
  var to = o.to || U.today(), from = o.from || fyStart(to), out = [];
  var cur = sums({ from: from, to: to, method: o.method }), pr = prevRange(from, to, 'pp'), prev = sums({ from: pr[0], to: pr[1], method: o.method });
  var inc = typeSum(T.inc, cur) + typeSum(T.oi, cur), ni = netIncome(cur), niP = netIncome(prev);
  if (/receivable|Collections|Open Invoices|Customer Balance/i.test(o.name)) {
    var od = arOpen(to).filter(function (t) { return t.type === 'Invoice' && pastDue(t, to) > 0; });
    out.push({ t: 'Overdue invoices', x: od.length + ' invoice' + (od.length === 1 ? ' is' : 's are') + ' past due, totaling ' + U.money(od.reduce(function (s, t) { return s + L.openBalance(t); }, 0)) + '.' });
  }
  if (/payable|Unpaid Bills|Vendor Balance/i.test(o.name)) {
    var ob = apOpen(to).filter(function (t) { return t.type === 'Bill' && pastDue(t, to) > 0; });
    out.push({ t: 'Overdue bills', x: ob.length + ' bill' + (ob.length === 1 ? ' is' : 's are') + ' past due, totaling ' + U.money(ob.reduce(function (s, t) { return s + L.openBalance(t); }, 0)) + '.' });
  }
  out.push({ t: 'Net income', x: 'Net income for ' + rangeText(from, to) + ' is ' + U.money(ni) + (inc ? ', ' + Math.round(ni / inc * 100) + '% of total income' : '') + '. ' + (Math.abs(niP) > 0.004 ? (ni >= niP ? 'Up ' : 'Down ') + Math.abs(Math.round((ni - niP) / Math.abs(niP) * 100)) + '% from the previous period.' : 'There was no net income in the previous period to compare.') });
  var leaf = acache().ord.filter(function (a) { return EXP_T.indexOf(a.type) >= 0; }).map(function (a) { return { a: a, v: r2(cur[a.id] || 0) }; }).sort(function (a, b) { return b.v - a.v; })[0];
  var texp = typeSum(T.cogs, cur) + typeSum(T.exp, cur) + typeSum(T.oe, cur);
  if (leaf && leaf.v > 0) out.push({ t: 'Top expense', x: 'Your biggest expense was ' + S.fullName(leaf.a.id) + ' at ' + U.money(leaf.v) + (texp ? ', ' + Math.round(leaf.v / texp * 100) + '% of total expenses.' : '.') });
  var cm = {};
  posts({ from: from, to: to, method: o.method }, function (e) { var a = S.acct[e.acct]; return a && a.type === 'Income'; }).forEach(function (e) { var c = e.p.cust || e.t.cust; if (c) cm[c] = (cm[c] || 0) - e.amt; });
  var topC = Object.keys(cm).sort(function (a, b) { return cm[b] - cm[a]; })[0];
  if (topC) out.push({ t: 'Top customer', x: S.custName(topC) + ' brought in the most income: ' + U.money(cm[topC]) + '.' });
  return out.slice(0, 3);
}
function Insights({ o }) {
  return <div className="qbr-ins">{insights(o).map(function (x, i) { return <div key={i} className="qbr-ins-card">{UI.icon('sparkle')}<div><b>{x.t}</b><p>{x.x}</p></div></div>; })}</div>;
}
R.insights = insights;

export function csvOf(res2, o, title) {
  function q(s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  var lines = [[S.company.name], [title], [headText(res2, o, META[o.name] || {})], []];
  lines.push(res2.columns.map(function (c) { return c.label; }));
  res2.rows.forEach(function (r) {
    var line = [new Array(((r.depth || 0) + (r.indent || 0)) * 3 + 1).join(' ') + r.label];
    res2.columns.slice(1).forEach(function (c, j) {
      var v = (r.values || [])[j];
      line.push(typeof v === 'number' ? (c.type === 'hrs' ? hrs(v) : c.type === 'pct' ? v.toFixed(2) + '%' : v.toFixed(c.type === 'num' ? (Math.round(v) === v ? 0 : 2) : 2)) : v == null ? '' : v);
    });
    lines.push(line);
  });
  var ts = stampNow(); lines.push([]); lines.push([(res2.basis ? (o.method === 'cash' ? 'Cash basis ' : 'Accrual basis ') : '') + ts.date + ' ' + ts.time]);
  return lines.map(function (l) { return l.map(q).join(','); }).join('\r\n');
}
R.csvOf = csvOf;
/* the file download, as before: a link made for the click and removed after */
export function download(name, text) {
  var blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.replace(/[\\/:*?"<>|]+/g, '-') + '.csv';
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
export function seg(name, opts, val) {
  return <div className="qb-seg qbr-seg" data-r-seg={name}>{opts.map(function (x) { return <button key={x[0]} type="button" data-v={x[0]} className={x[0] === val ? 'on' : undefined}>{x[1]}</button>; })}</div>;
}
export function copyLink(href) {
  try { navigator.clipboard.writeText(href).then(function () { UI.toast('Link copied.'); }, function () { UI.toast('Link copied.'); }); }
  catch (e) { UI.toast('Link copied.'); }
}
export { ext };
