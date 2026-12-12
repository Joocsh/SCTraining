/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Expenses & Bills app, first views
   (was part of QuickBooks/qbo-expenses.js): expense-overview,
   expenses, vendors, vendordetail.
   ══════════════════════════════════════════════════════════ */
import { useReducer } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, on, now } from './ui.jsx';
import { usePageOn } from './shell.jsx';
import {
  st, setCur, ic, isBP, inR, sum, plural, rangeLabel, keep, rerender, tbl, signed, catText, catEditable, lastPayDate, isOverdue,
  trend, kfmt, actLinks, iconBtn, moneyBar, download, csv, payeeOptions, catOptionsList, spendTxns, txnMenu, MENUS, vendMenu, COLORS, LIST_TYPES, PAIDT
} from './expenses-lib.jsx';

/* ═════════════ Overview ═════════════ */
function Overview() {
  usePageOn({
    change: function (e) {
      if (e.target.matches('[data-qbe="spend"]')) { st.spendRange = e.target.value; rerender(); }
    }
  });
  var today = U.today();
  var pills = [['upload', 'Upload multiple bills', 'qbe:upload'], ['doc', 'Create bill', 'form:Bill'], ['calendar', 'Schedule online payment', 'form:Pay Bills'], ['bank', 'Pay bills', 'form:Pay Bills'], ['card', 'Record expense', 'form:Expense']];
  var head = (
    <>
      {UI.pageHead('Expenses & Pay Bills', { actions: UI.feedbackLink() })}
      <div className="qbe-create"><span className="qbe-create-lbl">Create actions</span>{pills.map(function (p) {
        return <button key={p[1]} type="button" className="qbe-pill" data-act={p[2]}>{ic(p[0])}<span>{p[1]}</span></button>;
      })}<button type="button" className="qbe-pill qbe-pill-more" data-act="qbe:menu:showall"><span>Show all</span>{ic('caretDown')}</button></div>
      <div className="qbe-glance-head"><h2>Expenses at a glance</h2>{iconBtn('customize', 'qbe:cards', 'Customize')}{iconBtn('eyeOff', 'qbe:glance', st.glanceHidden ? 'Show' : 'Hide')}</div>
    </>
  );
  if (st.glanceHidden) {
    return <>{head}<div className="qbe-hidden-note">Expenses at a glance is hidden. <button type="button" className="qb-link" data-act="qbe:glance">Show</button></div></>;
  }
  /* BILLS FUNNEL (last 30 days) */
  var funnel = null;
  if (!st.hideCards.funnel) {
    var since = U.addDays(today, -30);
    var unpaid = S.find(function (t) { return t.type === 'Bill' && L.openBalance(t) > 0.004 && t.due >= since; });
    var over = unpaid.filter(isOverdue).length;
    var paid = S.find(function (t) { return t.type === 'Bill' && t.total > 0 && L.openBalance(t) <= 0.004 && lastPayDate(t) >= since; });
    var step = function (color, title, body, act) {
      return <div className={'qbe-fstep' + (act ? ' is-click' : '')} data-act={act || undefined}><div className="qbe-fbar" style={{ background: color }}></div><div className="qbe-ftitle">{title}</div>{body}</div>;
    };
    var chev = function () { return <div className="qbe-fchev">{ic('caretRight')}</div>; };
    funnel = (
      <section className="qbe-card"><div className="qbe-card-head"><span className="qb-card-title">Bills funnel</span><span className="qbe-card-sub">Last 30 days</span><span className="qb-grow"></span>{iconBtn('eyeOff', 'qbe:card:funnel', 'Hide')}</div>
        <div className="qbe-funnel">
          {step('#babec5', 'Auto-create bills', <><p className="qbe-fp">Create bills by uploading vendor invoices.</p><button type="button" className="qb-btn qb-btn-secondary qb-btn-sm" data-act="qbe:upload">Upload</button></>)}{chev()}
          {step('#0077c5', 'For review', <><div className="qbe-famt">$0.00</div><div className="qbe-fsub">{plural(st.review.length, 'bill')}</div></>, 'go:bills?tab=review')}{chev()}
          {step('#d4d7dc', 'Set up bill approval', <><div className="qbe-famt">--</div><button type="button" className="qb-link qbe-fsub" data-act="qbe:approval:bill">Set up</button></>)}{chev()}
          {step('#ff8000', 'Unpaid', <><div className="qbe-famt">{U.money(sum(unpaid, L.openBalance))}</div>{over ? <span className="qbe-ochip">{over + ' overdue'}</span> : <div className="qbe-fsub">{plural(unpaid.length, 'bill')}</div>}</>, 'go:bills?tab=unpaid')}{chev()}
          {step('#d4d7dc', 'Set up payment approval', <><div className="qbe-famt">--</div><button type="button" className="qb-link qbe-fsub" data-act="qbe:approval:pay">Set up</button></>)}{chev()}
          {step('#2ca01c', 'Paid', <><div className="qbe-famt">{U.money(sum(paid, function (t) { return t.total; }))}</div><div className="qbe-fsub">{plural(paid.length, 'bill')}</div></>, 'go:bills?tab=paid')}
        </div></section>
    );
  }
  /* SPEND OVER TIME (this quarter, by month, this year vs last year) */
  var sot = null;
  if (!st.hideCards.sot) {
    var q = U.range('this-quarter', today), y = +today.slice(0, 4);
    var qn = Math.floor((+today.slice(5, 7) - 1) / 3) + 1;
    var months = [0, 1, 2].map(function (i) { return U.addMonths(q[0], i); });
    var mval = function (iso, yy) {
      var s = yy + iso.slice(4, 8) + '01', e = U.iso(new Date(yy, +iso.slice(5, 7), 0));
      return sum(spendTxns([s, e]), function (t) { return t.total; });
    };
    var cur = months.map(function (m) { return mval(m, y); }), prev = months.map(function (m) { return mval(m, y - 1); });
    var qTotal = sum(spendTxns(q), function (t) { return t.total; });
    var elapsed = U.diffDays(today, q[0]);
    var lq0 = U.addMonths(q[0], -3);
    var cmpNow = sum(spendTxns([q[0], today]), function (t) { return t.total; });
    var cmpPrev = sum(spendTxns([lq0, U.addDays(lq0, elapsed)]), function (t) { return t.total; });
    sot = (
      <section className="qbe-card"><div className="qbe-card-head"><span className="qb-card-title">Spend over time</span><span className="qbe-card-sub">This quarter</span><span className="qb-grow"></span>{iconBtn('eyeOff', 'qbe:card:sot', 'Hide')}</div>
        <div className="qbe-kpi-lbl">{'Spending for Q' + qn + ' ' + y}</div><div className="qbe-kpi">{U.money(qTotal)}</div>
        <div className="qbe-kpi-sub">{trend(cmpNow, cmpPrev, 'from this time last quarter')}</div>
        {barChart(months.map(function (m) { return U.MON[+m.slice(5, 7) - 1]; }), [prev, cur], ['#2ca01c', '#00a6a4'], [String(y - 1), String(y)])}
        <div className="qbe-legend"><span><i style={{ background: '#2ca01c' }}></i>{y - 1}</span><span><i style={{ background: '#00a6a4' }}></i>{y}</span></div>
        <div className="qbe-card-foot"><a href="#/expenses">View expense transactions</a></div></section>
    );
  }
  /* SPEND INSIGHTS (donut by payee + top expenses) */
  var ins = null;
  if (!st.hideCards.insights) {
    var rk = st.spendRange, rr = U.range(rk, today);
    var mName = U.MONTHS[+rr[0].slice(5, 7) - 1];
    var title = rk === 'this-month' || rk === 'last-month' ? 'Spending for ' + mName : rk === 'this-quarter' ? 'Spending for this quarter' : 'Spending for the last 30 days';
    var txs = spendTxns(rr);
    var total = sum(txs, function (t) { return Math.abs(t.total); });
    var p0 = U.addDays(rr[0], -30), p1 = U.addDays(rr[0], -1);
    var prevTotal = sum(spendTxns([p0, p1]), function (t) { return Math.abs(t.total); });
    var by = {};
    txs.forEach(function (t) { var k = S.payeeName(t) || 'No payee'; by[k] = U.r2((by[k] || 0) + Math.abs(t.total)); });
    var slices = Object.keys(by).map(function (k) { return { label: k, value: by[k] }; }).sort(function (a, b) { return b.value - a.value; });
    if (slices.length > 5) {
      var rest = slices.slice(4);
      slices = slices.slice(0, 4).concat([{ label: 'Other', value: sum(rest, function (s) { return s.value; }) }]);
    }
    var top = txs.slice().sort(function (a, b) { return Math.abs(b.total) - Math.abs(a.total); }).slice(0, 5);
    ins = (
      <section className="qbe-card"><div className="qbe-card-head"><span className="qb-card-title">Spend insights</span><span className="qb-grow"></span>
        <span className="qbe-mini-sel">{UI.select('qbeSpendRange', [['this-month', 'This month'], ['last-month', 'Last month'], ['last-30', 'Last 30 days'], ['this-quarter', 'This quarter']], rk, { 'data-qbe': 'spend' })}</span>{iconBtn('eyeOff', 'qbe:card:insights', 'Hide')}</div>
        <div className="qbe-kpi-lbl">{title}</div><div className="qbe-kpi">{U.money(total)}</div>
        <div className="qbe-kpi-sub">{trend(total, prevTotal, 'from last 30 days')}</div>
        <div className="qbe-donut-row">{donut(slices)}<ul className="qbe-dlegend">{slices.length ? slices.map(function (s, i) {
          return <li key={i}><i style={{ background: COLORS[i % COLORS.length] }}></i><span className="qbe-dl-name">{s.label}</span><b>{U.money(s.value)}</b></li>;
        }) : <li className="qb-muted">No spending in this period.</li>}</ul></div>
        <div className="qbe-top"><div className="qbe-top-head"><span>Top expenses</span><span>Amount</span></div>{top.length ? top.map(function (t) {
          return <button key={t.id} type="button" className="qbe-top-row" data-act={'txn:' + t.id}><span>{S.payeeName(t) || 'No payee'}<em>{t.type + ' · ' + U.fmtDate(t.date)}</em></span><b>{U.num(t.total)}</b></button>;
        }) : <div className="qb-muted qbe-top-none">Nothing to show yet.</div>}</div></section>
    );
  }
  return <>{head}{funnel}<div className="qbe-cards2">{sot}{ins}</div></>;
}
QB.view('expense-overview', Overview);

function niceStep(v) {
  if (v <= 0) return 250;
  var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
function barChart(labels, series, colors, names) {
  var W = 440, Hh = 220, pl = 52, pr = 8, pt = 12, pb = 28, ch = Hh - pt - pb;
  var max = 0; series.forEach(function (s) { s.forEach(function (v) { if (v > max) max = v; }); });
  var step = niceStep(max / 4), topV = step * 4, out = [], k = 0;
  for (var i = 0; i <= 4; i++) {
    var y = pt + ch * (1 - i / 4);
    out.push(<line key={k++} x1={pl} x2={W - pr} y1={y} y2={y} stroke="#e3e5e8" />, <text key={k++} x={pl - 8} y={y + 4} textAnchor="end">{kfmt(step * i)}</text>);
  }
  var gw = (W - pl - pr) / labels.length, ns = series.length, bw = Math.min(34, gw / (ns + 1.6)), gap = 6;
  labels.forEach(function (lab, li) {
    var x0 = pl + gw * li + (gw - (bw * ns + gap * (ns - 1))) / 2;
    series.forEach(function (s, si) {
      var v = Math.max(0, s[li]), hh = topV ? v / topV * ch : 0, x = x0 + si * (bw + gap);
      out.push(<rect key={k++} x={x.toFixed(1)} y={(pt + ch - hh).toFixed(1)} width={bw.toFixed(1)} height={Math.max(hh, v ? 1 : 0).toFixed(1)} rx="2" fill={colors[si]}><title>{lab + ' ' + names[si] + ': ' + U.money(s[li])}</title></rect>);
    });
    out.push(<text key={k++} x={pl + gw * li + gw / 2} y={Hh - 8} textAnchor="middle">{lab}</text>);
  });
  return <svg className="qbe-bars" viewBox={'0 0 ' + W + ' ' + Hh} role="img" aria-label="Spending by month">{out}</svg>;
}
function donut(slices) {
  var R = 58, C = 2 * Math.PI * R, total = sum(slices, function (s) { return s.value; }), off = 0, out = [];
  if (total > 0) slices.forEach(function (s, i) {
    var len = s.value / total * C;
    out.push(<circle key={i} cx="80" cy="80" r={R} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="24" strokeDasharray={len.toFixed(2) + ' ' + (C - len).toFixed(2)} strokeDashoffset={(-off).toFixed(2)} transform="rotate(-90 80 80)"><title>{s.label + ': ' + U.money(s.value)}</title></circle>);
    off += len;
  });
  return <svg className="qbe-donut" viewBox="0 0 160 160" role="img" aria-label="Spending by payee"><circle cx="80" cy="80" r={R} fill="none" stroke="#eceef1" strokeWidth="24" />{out}</svg>;
}

/* ═════════════ Expense transactions ═════════════ */
var EXP_TYPES = [['all', 'All transactions'], ['expenses', 'Expenses'], ['bills', 'Bills'], ['openbills', 'Open bills'], ['overdue', 'Overdue bills'], ['billpay', 'Bill payments'],
  ['checks', 'Checks'], ['po', 'Purchase orders'], ['recent', 'Recently paid'], ['vcredit', 'Vendor credits'], ['cccredit', 'Credit card credits'], ['ccpay', 'Credit card payments'], ['tax', 'Sales tax payments']];
export function typeMatch(t, k) {
  switch (k) {
    case 'expenses': return ['Expense', 'Cash Expense', 'Credit Card Expense'].indexOf(t.type) >= 0;
    case 'bills': return t.type === 'Bill';
    case 'openbills': return t.type === 'Bill' && L.openBalance(t) > 0.004;
    case 'overdue': return isOverdue(t);
    case 'billpay': return isBP(t);
    case 'checks': return t.type === 'Check';
    case 'po': return t.type === 'Purchase Order';
    case 'recent': return (PAIDT.indexOf(t.type) >= 0 || (t.type === 'Bill' && t.total > 0 && L.openBalance(t) <= 0.004)) && t.date >= U.addDays(U.today(), -30);
    case 'vcredit': return t.type === 'Vendor Credit';
    case 'cccredit': return t.type === 'Credit Card Credit';
    case 'ccpay': return t.type === 'Credit Card Payment';
    case 'tax': return t.type === 'Sales Tax Payment';
    default: return true;
  }
}
function statusMatch(t, s) {
  if (!s) return true;
  var bill = t.type === 'Bill', po = t.type === 'Purchase Order';
  if (s === 'open') return (bill && L.openBalance(t) > 0.004) || (po && (t.status || 'Open') !== 'Closed');
  if (s === 'overdue') return isOverdue(t);
  if (s === 'paid') return (bill && L.openBalance(t) <= 0.004) || PAIDT.indexOf(t.type) >= 0;
  if (s === 'closed') return po && t.status === 'Closed';
  return true;
}
function expDateRange() {
  var f = st.exp;
  if (f.date === 'custom') return [f.from || '1900-01-01', f.to || '2999-12-31'];
  return U.range(f.date);
}
function expRows() {
  var f = st.exp, r = expDateRange();
  return S.find(function (t) {
    if (LIST_TYPES.indexOf(t.type) < 0) return false;
    if (!inR(t.date, r)) return false;
    if (!typeMatch(t, f.type) || !statusMatch(t, f.status)) return false;
    if (f.payee && t.payee !== f.payee) return false;
    if (f.cat && !(t.lines || []).some(function (l) { return l.acct === f.cat; })) return false;
    if (f.delivery === 'print' && !t.printLater) return false;
    if (f.delivery === 'send' && !t.sendLater) return false;
    return true;
  }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.created - a.created; }).map(function (t) {
    return { id: t.id, date: t.date, type: t.type, no: t.no || '', payee: S.payeeName(t), cat: catText(t), total: signed(t), memo: t.memo || '', t: t };
  });
}
export function applyExpFilter(pop) {
  if (!pop) return;
  var g = function (n) { var x = pop.querySelector('[name=' + n + ']'); return x ? x.value : ''; };
  st.exp.status = g('qbeFStatus'); st.exp.delivery = g('qbeFDel'); st.exp.payee = g('qbeFPayee'); st.exp.cat = g('qbeFCat');
  st.exp.date = g('qbeFDate') || 'all';
  if (st.exp.date === 'custom') {
    st.exp.from = U.parseDate(g('qbeFFrom')); st.exp.to = U.parseDate(g('qbeFTo'));
    if (!st.exp.from && !st.exp.to) st.exp.date = 'all';
  }
  st.expPop = false; rerender();
}
export function exportExpenses() {
  var rows = expRows();
  download('ExpenseTransactions.csv', csv([['Date', 'Type', 'No.', 'Payee', 'Category', 'Memo', 'Total']].concat(rows.map(function (r) { return [U.fmtDate(r.date), r.type, r.no, r.payee, r.cat, r.memo, U.r2(r.total).toFixed(2)]; }))));
}

function Expenses({ params }) {
  usePageOn({
    change: function (e) {
      var t = e.target;
      if (t.matches('[data-qbe="type"]')) { st.exp.type = t.value; return rerender(); }
      if (t.matches('[data-qbe-cat]')) {
        var tx = S.txn[t.dataset.qbeCat]; if (!tx || !tx.lines[0]) return;
        tx.lines[0].acct = t.value;
        keep(function () { S.update(tx); });
        UI.toast('Category updated to ' + S.fullName(t.value) + '.');
        return;
      }
      /* the custom dates turn on and off in place, as before */
      if (t.matches('[name=qbeFDate]')) { U.$$('.qbe-pop [name=qbeFFrom], .qbe-pop [name=qbeFTo]', t.closest('.qb-page')).forEach(function (i) { i.disabled = t.value !== 'custom'; }); return; }
      if (t.matches('[data-qbe-col]')) { st.expCols[t.dataset.qbeCol] = t.checked; return rerender(); }
      if (t.matches('[data-qbe="page"]')) { st.expPage = +t.value; return rerender(); }
    }
  });
  var f = st.exp;
  if (params.type && EXP_TYPES.some(function (x) { return x[0] === params.type; }) && st._lastTypeParam !== params.type) { f.type = params.type; st._lastTypeParam = params.type; }
  var rows = expRows();
  var actions = <>{UI.btn('Purchase notifications', { kind: 'tertiary', act: 'qbe:purchnotif' })}
    {UI.split('Print Checks', [['Print checks', 'form:Print Checks'], ['Order checks', 'info:checks']], { kind: 'secondary', act: 'form:Print Checks' })}
    {UI.split('New transaction', MENUS.newtxn, { kind: 'primary', act: 'qbe:menu:newtxn' })}</>;
  /* chips */
  var chips = [];
  if (f.date !== 'all') chips.push(UI.chip('Dates: ' + (f.date === 'custom' ? (U.fmtDate(f.from) || '...') + ' - ' + (U.fmtDate(f.to) || '...') : rangeLabel(f.date)), 'qbe:exchip:date'));
  if (f.status) chips.push(UI.chip('Status: ' + { open: 'Open', overdue: 'Overdue', paid: 'Paid', closed: 'Closed' }[f.status], 'qbe:exchip:status'));
  if (f.delivery) chips.push(UI.chip('Delivery method: ' + (f.delivery === 'print' ? 'Print later' : 'Send later'), 'qbe:exchip:delivery'));
  if (f.payee) chips.push(UI.chip('Payee: ' + (S.vend[f.payee] ? S.vend[f.payee].name : ''), 'qbe:exchip:payee'));
  if (f.cat) chips.push(UI.chip('Category: ' + S.fullName(f.cat), 'qbe:exchip:cat'));

  /* Inline category select per row. */
  var catList = catOptionsList();
  function catCell(r) {
    if (!catEditable(r.t)) return r.cat;
    var a = r.t.lines[0].acct || 'a_uncE';
    var opts = catList.some(function (o) { return String(o[0]) === a; }) ? catList : [[a, S.fullName(a)]].concat(catList);
    return <span className="qb-select qb-cat-sel"><select data-qbe-cat={r.id} aria-label="Category" defaultValue={a}>{opts.map(function (o, i) { return <option key={i} value={o[0]}>{o[1]}</option>; })}</select>{ic('caretDown', 'qb-select-caret')}</span>;
  }
  var c = st.expCols;
  var cols = [
    { key: 'date', label: 'Date', render: function (r) { return U.fmtDate(r.date); } },
    { key: 'type', label: 'Type' }
  ];
  if (c.no) cols.push({ key: 'no', label: 'No.' });
  if (c.payee) cols.push({ key: 'payee', label: 'Payee' });
  if (c.cat) cols.push({ key: 'cat', label: 'Category', render: catCell, cls: 'qbe-col-cat' });
  if (c.memo) cols.push({ key: 'memo', label: 'Memo', cls: 'qbe-col-memo' });
  cols.push({ key: 'total', label: 'Total', align: 'right', render: function (r) { return U.num(r.total); } });
  cols.push({ key: 'act', label: 'Action', align: 'right', sort: false, render: function (r) { return txnMenu(r.t); } });
  var t = tbl({ className: 'qbe-tbl' }, 'expenses', cols, rows, { check: true, rowAct: function (r) { return 'txn:' + r.id; }, sortKey: 'date', sortDir: 'desc', pageSize: st.expPage || 50, pager: true, empty: 'No transactions match these filters.' });
  setCur(t.api);
  return (
    <>
      {UI.pageHead('Expense transactions', { actions: actions })}
      <div className="qbe-bar">
        <button type="button" className="qb-btn qb-btn-tertiary qbe-batch" data-act="qbe:menu:batch"><span>Batch actions</span>{ic('caretDown')}</button>
        <span className="qbe-type">{UI.select('qbeType', EXP_TYPES, f.type, { 'data-qbe': 'type', 'aria-label': 'Type' })}</span>
        <span className="qbe-pop-wrap"><button type="button" className={'qbe-filter-btn' + (st.expPop ? ' on' : '')} data-act="qbe:exfilter">{ic('filter')}<span>Filter</span></button>{st.expPop ? expFilterPop() : null}</span>
        {chips}<span className="qb-grow"></span>
        {iconBtn('export', 'qbe:exexport', 'Export to Excel')}{iconBtn('print', 'qbe:printpage', 'Print list')}
        <span className="qbe-pop-wrap">{iconBtn('gear', 'qbe:exgear', 'Settings')}{st.expGear ? expGearPop() : null}</span></div>
      {t.el}
    </>
  );
}
QB.view('expenses', Expenses);
function expFilterPop() {
  var f = st.exp;
  var dates = [['all', 'All dates']].concat(U.RANGES.filter(function (r) { return r[0] !== 'all'; })).concat([['custom', 'Custom dates']]);
  return (
    <div className="qbe-pop" role="dialog" aria-label="Filter"><div className="qbe-pop-head"><b>Filter</b><button type="button" className="qb-x" data-act="qbe:exfclose" aria-label="Close">{ic('close')}</button></div><div className="qbe-pop-grid">
      {UI.field('Status', UI.select('qbeFStatus', [['', 'All statuses'], ['open', 'Open'], ['overdue', 'Overdue'], ['paid', 'Paid'], ['closed', 'Closed']], f.status))}
      {UI.field('Delivery method', UI.select('qbeFDel', [['', 'Any'], ['print', 'Print later'], ['send', 'Send later']], f.delivery))}
      {UI.field('Payee', UI.select('qbeFPayee', payeeOptions(), f.payee))}
      {UI.field('Category', UI.select('qbeFCat', [['', 'All']].concat(catOptionsList()), f.cat))}
      {UI.field('Date', UI.select('qbeFDate', dates, f.date))}
      <div className="qbe-pop-dates">{UI.field('From', UI.dateInput('qbeFFrom', f.from, f.date === 'custom' ? null : { disabled: true }))}{UI.field('To', UI.dateInput('qbeFTo', f.to, f.date === 'custom' ? null : { disabled: true }))}</div>
    </div><div className="qbe-pop-foot"><button type="button" className="qb-btn qb-btn-tertiary" data-act="qbe:exfreset">Reset</button><button type="button" className="qb-btn qb-btn-primary" data-act="qbe:exfapply">Apply</button></div></div>
  );
}
function expGearPop() {
  var c = st.expCols;
  var box = function (k, label) { return <label className="qbe-chk"><input type="checkbox" data-qbe-col={k} defaultChecked={!!c[k]} /><span>{label}</span></label>; };
  return (
    <div className="qbe-pop qbe-pop-r qbe-pop-sm"><div className="qbe-pop-head"><b>Columns</b><button type="button" className="qb-x" data-act="qbe:exgear" aria-label="Close">{ic('close')}</button></div>
      {box('no', 'No.')}{box('payee', 'Payee')}{box('cat', 'Category')}{box('memo', 'Memo')}
      <div className="qbe-pop-sub">Rows</div>{UI.select('qbeRows', [['50', '50'], ['75', '75'], ['100', '100'], ['300', '300']], String(st.expPage || 50), { 'data-qbe': 'page' })}</div>
  );
}

/* ═════════════ Vendors ═════════════ */
function vendorStats() {
  var since365 = U.addDays(U.today(), -365), since30 = U.addDays(U.today(), -30);
  var pos = S.find(function (t) { return t.type === 'Purchase Order' && (t.status || 'Open') !== 'Closed' && t.date >= since365; });
  var bills = S.find(function (t) { return t.type === 'Bill' && L.openBalance(t) > 0.004 && t.date >= since365; });
  var over = bills.filter(isOverdue);
  var paid = S.find(function (t) { return PAIDT.indexOf(t.type) >= 0 && t.payee && t.date >= since30 && !t.voided; });
  return { pos: pos, bills: bills, over: over, paid: paid };
}
/* the vendors table, drawn again as the search changes */
var vendDraw = null;
function VendTable({ cols, segSet }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  vendDraw = bump;
  var q = st.vq.trim().toLowerCase();
  var rows = S.vendors.filter(function (v) {
    if (v.active === false && !st.vInactive) return false;
    if (segSet && !segSet[v.id]) return false;
    if (q && (v.name + ' ' + (v.company || '') + ' ' + (v.phone || '') + ' ' + (v.email || '')).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).map(function (v) { return { id: v.id, name: v.name, company: v.company || '', phone: v.phone || '', email: v.email || '', track: v.track1099 ? 1 : 0, bal: L.vendBalance(v.id), ach: v.achInfo ? 1 : 0, v: v }; });
  var t = tbl({ className: 'qbe-tbl' }, 'vendors', cols, rows, { check: true, sortKey: 'name', sortDir: 'asc', pageSize: 50, pager: true, empty: 'No vendors match.' });
  setCur(t.api);
  return t.el;
}
function Vendors() {
  var s = vendorStats();
  var actions = <>{UI.feedbackLink()}
    {UI.split('Pay vendors', [['Pay bills', 'form:Pay Bills'], ['Write checks', 'form:Check'], ['Schedule online payments', 'form:Pay Bills'], ['Pay down credit card', 'form:Credit Card Payment']], { kind: 'secondary', act: 'form:Pay Bills' })}
    {UI.split('New vendor', [['Import vendors', 'toast:Import vendors from a CSV or Excel file in the real product.'], ['Add contractor', 'new:contractor']], { kind: 'primary', act: 'new:vendor' })}</>;
  var poAmt = sum(s.pos, function (t) { return t.total; }), billAmt = sum(s.bills, L.openBalance), overAmt = sum(s.over, L.openBalance), paidAmt = sum(s.paid, function (t) { return Math.abs(t.total); });
  var segName = { po: 'Purchase orders', overdue: 'Overdue', open: 'Open bills', paid: 'Paid last 30 days' }[st.vseg];
  /* Mark the active money bar segment. */
  var segCls = st.vseg ? function (seg) { return seg.act === 'qbe:vseg:' + st.vseg ? ' qbe-seg-on' : ' qbe-seg-off'; } : null;
  var segSet = null;
  if (st.vseg) {
    segSet = {};
    var src = st.vseg === 'po' ? s.pos : st.vseg === 'overdue' ? s.over : st.vseg === 'open' ? s.bills : s.paid;
    src.forEach(function (t) { segSet[t.payee] = true; });
  }
  var cols = [
    { key: 'name', label: 'Vendor', render: function (r) { return <><a className="qb-name-link" href={'#/vendordetail?id=' + r.id}>{r.name}</a>{r.v.active === false ? <>{' '}<span className="qb-muted">(deleted)</span></> : null}</>; } },
    { key: 'company', label: 'Company name' },
    { key: 'phone', label: 'Phone', render: function (r) { return r.phone; } },
    { key: 'email', label: 'Email', render: function (r) { return r.email ? <span className="qbe-mail"><button type="button" className="qbe-mail-ic" data-act={'qbe:vmail:' + r.id} aria-label="Send email">{ic('mail')}</button><span>{r.email}</span></span> : ''; } },
    { key: 'track', label: '1099 tracking', align: 'center', render: function (r) { return r.v.track1099 ? <span className="qbe-1099">{ic('check')}</span> : ''; } },
    { key: 'bal', label: 'Open balance', align: 'right', render: function (r) { return U.num(r.bal); } },
    { key: 'ach', label: 'Bill Pay ACH info', render: function (r) { return r.v.achInfo ? <span className="qbe-ach-ok">{ic('checkCircle')}Added</span> : <span className="qbe-ach"><span className="qbe-missing">Missing</span><button type="button" className="qb-link" data-act={'qbe:ach:' + r.id}>Add payment info</button></span>; } },
    { key: 'act', label: 'Action', align: 'right', sort: false, render: function (r) { return r.bal > 0.004 ? actLinks('Pay balance', 'qbe:paybal:' + r.id, vendMenu(r.id)) : actLinks('Create bill', 'qbe:vbill:' + r.id, vendMenu(r.id)); } }
  ];
  var search = on({ input: function (e) { st.vq = e.target.value; if (st.ts.vendors) st.ts.vendors.page = 0; if (vendDraw) now(vendDraw); } });
  return (
    <>
      {UI.pageHead('Vendors', { actions: actions })}
      <div className="qbe-vbar">{moneyBar([
        { title: 'Unbilled Last 365 Days', flex: 1, segs: [{ amount: U.money(poAmt), label: plural(s.pos.length, 'purchase order'), color: '#0077c5', act: 'qbe:vseg:po' }] },
        { title: 'Unpaid Last 365 Days', flex: 2, segs: [{ amount: U.money(overAmt), label: s.over.length + ' overdue', color: '#ff8000', act: 'qbe:vseg:overdue' }, { amount: U.money(billAmt), label: plural(s.bills.length, 'open bill'), color: '#8d9096', act: 'qbe:vseg:open' }] },
        { title: 'Paid', flex: 1, segs: [{ amount: U.money(paidAmt), label: s.paid.length + ' paid last 30 days', color: '#2ca01c', act: 'qbe:vseg:paid' }] }
      ], 'is-filled', segCls)}</div>
      <div className="qbe-bar">
        <button type="button" className="qb-btn qb-btn-tertiary qbe-batch" data-act="qbe:menu:vbatch"><span>Batch actions</span>{ic('caretDown')}</button>
        <span className="qb-search-box qbe-search"><input className="qb-input" data-qbe="vq" placeholder="Search" defaultValue={st.vq} aria-label="Search vendors" ref={search} />{ic('search')}</span>
        {segName ? UI.chip('Showing: ' + segName, 'qbe:vseg:' + st.vseg) : null}
        <span className="qb-grow"></span>{iconBtn('print', 'qbe:printpage', 'Print list')}{iconBtn('export', 'qbe:vexport', 'Export to Excel')}
        <button type="button" className="qb-icon-btn" data-menu={JSON.stringify([[st.vInactive ? 'Hide inactive vendors' : 'Include inactive vendors', 'qbe:vinactive']])} aria-label="Settings" title="Settings">{ic('gear')}</button></div>
      <VendTable cols={cols} segSet={segSet} />
    </>
  );
}
QB.view('vendors', Vendors);
export function exportVendors() {
  download('Vendors.csv', csv([['Vendor', 'Company name', 'Phone', 'Email', '1099 tracking', 'Open balance']].concat(S.vendors.filter(function (v) { return v.active !== false; }).map(function (v) {
    return [v.name, v.company, v.phone, v.email, v.track1099 ? 'Yes' : 'No', L.vendBalance(v.id).toFixed(2)];
  }))));
}

/* ═════════════ Vendor detail (the view is in expenses-views2.jsx) ═════════════ */
export var VD_TYPES = [['all', 'All transactions'], ['bills', 'Bills'], ['openbills', 'Open bills'], ['billpay', 'Bill payments'], ['expenses', 'Expenses'], ['checks', 'Checks'], ['po', 'Purchase orders'], ['vcredit', 'Vendor credits']];
export function vdStatus(t) {
  if (t.voided) return { text: 'Voided', tone: 'closed' };
  if (t.type === 'Bill') return L.status(t);
  if (isBP(t)) return L.openBalance(t) < -0.004 ? { text: 'Partially applied', tone: 'open' } : { text: 'Closed', tone: 'closed' };
  if (t.type === 'Purchase Order') return L.status(t);
  if (t.type === 'Vendor Credit') return L.openBalance(t) < -0.004 ? { text: 'Unapplied', tone: 'open' } : { text: 'Applied', tone: 'closed' };
  return { text: 'Paid', tone: 'paid' };
}
export function vdAction(t) {
  if (t.type === 'Bill' && L.openBalance(t) > 0.004) return actLinks('Make payment', 'qbe:paybill:' + t.id, [['Mark as paid', 'qbe:markpaid:' + t.id], ['View/Edit', 'txn:' + t.id], ['Copy', 'qbe:copy:' + t.id], ['Delete', 'qbe:del:' + t.id]]);
  if (t.type === 'Purchase Order' && (t.status || 'Open') !== 'Closed') return actLinks('Copy to bill', 'qbe:po2bill:' + t.id, [['Send', 'qbe:sendpo:' + t.id], ['Print', 'qbe:print:' + t.id], ['Close purchase order', 'qbe:closepo:' + t.id], ['View/Edit', 'txn:' + t.id]]);
  return txnMenu(t);
}
