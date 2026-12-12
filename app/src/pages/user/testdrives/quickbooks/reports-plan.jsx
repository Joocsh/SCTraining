/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: KPIs, the Cash flow planner and Budgets
   (was the end of QuickBooks/qbo-reports.js). Where the plain page set
   the page's innerHTML again (draw(), list()), it is drawn anew.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useReducer, useRef } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, now } from './ui.jsx';
import { usePageOn } from './shell.jsx';
import { R, r2, sums, netIncome, bsMap, typeSum, fyStart, prevRange, rangeText, periodSpecs, vendName, acache, T, PL_TYPES } from './reports-engine.js';
import { niceMax, sparkSvg } from './reports-paper.jsx';

/* ══════════════════ KPIs ══════════════════ */
var CA_T = ['Bank', 'Accounts receivable (A/R)', 'Other Current Assets'], CL_T = ['Accounts payable (A/P)', 'Credit Card', 'Other Current Liabilities'];
function kpis(from, to) {
  to = to || U.today(); from = from || fyStart(to);
  var m = sums({ from: from, to: to }), bs = bsMap(to).map;
  var inc = typeSum(T.inc, m), cogs = typeSum(T.cogs, m), ni = netIncome(m), days = U.diffDays(to, from) + 1;
  var ar = typeSum(['Accounts receivable (A/R)'], bs), ca = typeSum(CA_T, bs), cl = typeSum(CL_T, bs);
  return {
    gpm: inc ? (inc - cogs) / inc * 100 : null, npm: inc ? ni / inc * 100 : null, cr: cl ? ca / cl : null,
    dso: inc > 0 ? ar / (inc / days) : null, ar: ar, ap: typeSum(['Accounts payable (A/P)'], bs), cash: typeSum(['Bank'], bs)
  };
}
R.kpis = kpis;
var KPI_DEF = [
  ['gpm', 'Gross profit margin', 'pct', '(Income - Cost of goods sold) / Income'],
  ['npm', 'Net profit margin', 'pct', 'Net income / Income'],
  ['cr', 'Current ratio', 'ratio', 'Current assets / Current liabilities'],
  ['dso', 'Days sales outstanding', 'days', 'Accounts receivable / Average daily income'],
  ['ar', 'Accounts receivable (A/R)', 'money', 'What customers owe you, as of the end of the period'],
  ['ap', 'Accounts payable (A/P)', 'money', 'What you owe vendors, as of the end of the period'],
  ['cash', 'Cash', 'money', 'Balance of your bank accounts in QuickBooks']
];
var kpiUI, cfUI;
QB.onReset(function () { kpiUI = { period: 'this-year-to-date' }; cfUI = { mode: 'balance' }; R.planned = []; });
function kfmt(v, t) {
  if (v == null || isNaN(v)) return '--';
  if (t === 'pct') return (Math.round(v * 10) / 10).toFixed(1) + '%';
  if (t === 'ratio') return (Math.round(v * 100) / 100).toFixed(2);
  if (t === 'days') return Math.round(v) + ' days';
  return U.money(v);
}
function Kpis() {
  const [ver, bump] = useReducer((x) => x + 1, 0);
  usePageOn({ change: function (e) { if (e.target.matches('[data-r-kper]')) { kpiUI.period = e.target.value; now(bump); } } });
  var rg = U.range(kpiUI.period), cur = kpis(rg[0], rg[1]), pr = prevRange(rg[0], rg[1], 'pp'), prev = kpis(pr[0], pr[1]);
  var months = periodSpecs(U.addMonths(U.iso(new Date(U.toDate(U.today()).getFullYear(), U.toDate(U.today()).getMonth(), 1)), -5), U.today(), 'months').map(function (s) { return kpis(s.from, s.to); });
  return (
    <Fragment key={ver}>{UI.pageHead('KPIs', { actions: UI.feedbackLink() })}
      <div className="qbr-kpi-bar"><label className="qbr-f"><span>Report period</span>{UI.select('kper', U.RANGES.filter(function (r) { return r[0] !== 'all'; }), kpiUI.period, { 'data-r-kper': '' })}</label><span className="qb-muted">{rangeText(rg[0], rg[1]) + ' compared with ' + rangeText(pr[0], pr[1])}</span></div>
      <div className="qbr-kpis">{KPI_DEF.map(function (k) {
        var v = cur[k[0]], pv = prev[k[0]], d = v != null && pv != null ? v - pv : null;
        var trend = months.map(function (x) { return x[k[0]] == null ? 0 : x[k[0]]; });
        return (
          <div key={k[0]} className="qbr-kpi"><div className="qbr-kpi-t">{k[1]}</div><div className="qbr-kpi-v">{kfmt(v, k[2])}</div>
            {d != null && Math.abs(d) > 0.0001 ? <div className={'qbr-kpi-d ' + (d > 0 ? 'up' : 'down')}>{UI.icon(d > 0 ? 'arrowUp' : 'arrowDown')}<span>{kfmt(Math.abs(d), k[2] === 'money' ? 'money' : k[2]) + ' vs. previous period'}</span></div> : <div className="qbr-kpi-d">No change vs. previous period</div>}
            {sparkSvg(trend)}<div className="qbr-kpi-f">{k[3]}</div></div>
        );
      })}</div></Fragment>
  );
}
QB.view('kpis', Kpis, { cls: 'qbr-listpage' });

/* ══════════════════ Cash flow planner ══════════════════ */
function cashItems(days) {
  var today = U.today(), end = U.addDays(today, days), out = [];
  S.txns.forEach(function (t) {
    if (t.hidden) return;
    if (t.type === 'Invoice') { var ob = L.openBalance(t); if (ob > 0.004) { var d = t.due && t.due > today ? t.due : today; if (d <= end) out.push({ date: d, kind: 'in', name: S.custName(t.cust), what: 'Invoice ' + (t.no || ''), amount: ob, txn: t.id, overdue: t.due < today }); } }
    if (t.type === 'Bill') { var ob2 = L.openBalance(t); if (ob2 > 0.004) { var d2 = t.due && t.due > today ? t.due : today; if (d2 <= end) out.push({ date: d2, kind: 'out', name: vendName(t.payee), what: 'Bill' + (t.no ? ' ' + t.no : ''), amount: ob2, txn: t.id, overdue: t.due < today }); } }
  });
  (S.recurring || []).forEach(function (r) {
    if (r.txnType !== 'Scheduled' || !r.next) return;
    var d = r.next, step = /Week/.test(r.interval) ? 7 : 0, n = 0;
    while (d && d <= end && n++ < 30) {
      if (d >= today) out.push({ date: d, kind: r.type === 'Invoice' ? 'in' : 'out', name: r.payee, what: 'Recurring ' + r.type.toLowerCase() + ': ' + r.name, amount: r.amount });
      d = step ? U.addDays(d, step) : U.addMonths(d, 1);
    }
  });
  R.planned.forEach(function (x) { if (x.date >= today && x.date <= end) out.push(Object.assign(Object.assign({}, x), { planned: true })); });
  out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  return out;
}
R.cashItems = cashItems;
function cashChart(start, items, days, mode) {
  var W = 900, H = 260, pl = 64, pr = 16, pt = 16, pb = 30, today = U.today();
  var inner = W - pl - pr, ih = H - pt - pb, g = [], n = 0;
  if (mode === 'inout') {
    var weeks = [], wk = Math.ceil(days / 7);
    for (var w = 0; w < wk; w++) weeks.push({ from: U.addDays(today, w * 7), to: U.addDays(today, w * 7 + 6), inn: 0, out: 0 });
    items.forEach(function (x) { var i = Math.min(wk - 1, Math.floor(U.diffDays(x.date, today) / 7)); if (x.kind === 'in') weeks[i].inn += x.amount; else weeks[i].out += x.amount; });
    var mx = niceMax(Math.max.apply(null, weeks.map(function (x) { return Math.max(x.inn, x.out); }).concat([1])));
    var mid = pt + ih / 2, bw = inner / wk;
    [-1, -0.5, 0, 0.5, 1].forEach(function (f) { var y = mid - f * ih / 2; g.push(<line key={n++} x1={pl} x2={W - pr} y1={y} y2={y} stroke={f ? '#e3e5e8' : '#8d9096'} />, <text key={n++} x={pl - 6} y={y + 4} textAnchor="end">{U.money0(f * mx)}</text>); });
    weeks.forEach(function (x, i) {
      var x0 = pl + i * bw + bw * 0.2, bwid = bw * 0.6, hi = x.inn / mx * ih / 2, ho = x.out / mx * ih / 2;
      g.push(<rect key={n++} x={x0.toFixed(1)} y={(mid - hi).toFixed(1)} width={bwid.toFixed(1)} height={hi.toFixed(1)} fill="#2ca01c"><title>{'Money in ' + U.fmtDate(x.from, 'mon') + ': ' + U.money(x.inn)}</title></rect>);
      g.push(<rect key={n++} x={x0.toFixed(1)} y={mid.toFixed(1)} width={bwid.toFixed(1)} height={ho.toFixed(1)} fill="#0077c5"><title>{'Money out ' + U.fmtDate(x.from, 'mon') + ': ' + U.money(x.out)}</title></rect>);
      if (i % 2 === 0) g.push(<text key={n++} x={(pl + i * bw + bw / 2).toFixed(1)} y={H - 8} textAnchor="middle">{U.MON[U.toDate(x.from).getMonth()] + ' ' + U.toDate(x.from).getDate()}</text>);
    });
    return <svg className="qbr-cf-svg" viewBox={'0 0 ' + W + ' ' + H}>{g}</svg>;
  }
  var bal = [], b = start, idx = 0;
  for (var d = 0; d <= days; d++) {
    var day = U.addDays(today, d);
    while (idx < items.length && items[idx].date <= day) { b += items[idx].kind === 'in' ? items[idx].amount : -items[idx].amount; idx++; }
    bal.push(r2(b));
  }
  var lo = Math.min(0, Math.min.apply(null, bal)), hi2 = Math.max(0, Math.max.apply(null, bal));
  var top = niceMax(Math.max(Math.abs(lo), Math.abs(hi2))), bot = lo < 0 ? -top : 0;
  if (hi2 <= 0) { top = 0; bot = -niceMax(-lo); }
  var sy = function (v) { return pt + (top - v) / ((top - bot) || 1) * ih; }, sx = function (i) { return pl + i / days * inner; };
  for (var k = 0; k <= 4; k++) { var v = top - (top - bot) * k / 4, y = sy(v); g.push(<line key={n++} x1={pl} x2={W - pr} y1={y.toFixed(1)} y2={y.toFixed(1)} stroke={Math.abs(v) < 0.01 ? '#8d9096' : '#e3e5e8'} />, <text key={n++} x={pl - 6} y={(y + 4).toFixed(1)} textAnchor="end">{U.money0(v)}</text>); }
  var line = bal.map(function (v, i) { return (i ? 'L' : 'M') + sx(i).toFixed(1) + ' ' + sy(v).toFixed(1); }).join(' ');
  g.push(<path key={n++} d={line + ' L' + sx(days).toFixed(1) + ' ' + sy(Math.max(bot, Math.min(top, 0))).toFixed(1) + ' L' + sx(0).toFixed(1) + ' ' + sy(Math.max(bot, Math.min(top, 0))).toFixed(1) + 'Z'} fill="url(#qbrHatch)" opacity=".9" />);
  g.push(<path key={n++} d={line} fill="none" stroke="#2ca01c" strokeWidth="2.5" />);
  for (var mth = 0; mth <= days; mth++) { var dd = U.addDays(today, mth); if (mth === 0 || dd.slice(8) === '01') g.push(<text key={n++} x={sx(mth).toFixed(1)} y={H - 8} textAnchor={mth ? 'middle' : 'start'}>{mth ? U.MON[U.toDate(dd).getMonth()] + ' 1' : 'Today'}</text>); }
  g.push(<circle key={n++} cx={sx(0)} cy={sy(bal[0]).toFixed(1)} r="4.5" fill="#2ca01c" />);
  var minI = bal.indexOf(Math.min.apply(null, bal));
  if (bal[minI] < 0) g.push(<circle key={n++} cx={sx(minI).toFixed(1)} cy={sy(bal[minI]).toFixed(1)} r="4" fill="#d52b1e"><title>{'Lowest balance ' + U.money(bal[minI])}</title></circle>);
  return (
    <svg className="qbr-cf-svg" viewBox={'0 0 ' + W + ' ' + H}><defs><pattern id="qbrHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#e7f6e5" /><line x1="0" y1="0" x2="0" y2="6" stroke="#bfe5b9" strokeWidth="2" /></pattern></defs>{g}</svg>
  );
}
function CashFlow() {
  const [ver, bump] = useReducer((x) => x + 1, 0);
  var days = 90;
  var draw = function () { now(bump); };
  usePageOn({
    click: function (e) {
      var b;
      if ((b = e.target.closest('[data-r-cfmode] button'))) { cfUI.mode = b.dataset.v; draw(); return; }
      if ((b = e.target.closest('[data-r-cftx]'))) { QB.openTxn(b.dataset.rCftx); return; }
      if ((b = e.target.closest('[data-r-cfdel]'))) { var id = b.dataset.rCfdel; R.planned = R.planned.filter(function (x) { return x.id !== id; }); draw(); return; }
      if (e.target.closest('[data-r-cfadd]')) {
        UI.modal('Add item', <>{UI.field('Description', <input className="qb-input" name="what" placeholder="For example: Equipment loan payment" />)}<div style={{ height: '10px' }}></div>
          <div className="qbr-2col">{UI.field('Type', UI.select('kind', [['in', 'Money in'], ['out', 'Money out']], 'out'))}{UI.field('Date', UI.dateInput('date', U.addDays(U.today(), 7)))}</div><div style={{ height: '10px' }}></div>
          {UI.field('Amount', <input className="qb-input" name="amt" placeholder="0.00" />)}<div style={{ height: '10px' }}></div>{UI.field('Name', <input className="qb-input" name="nm" />)}</>, {
          buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
            var amt = U.parseMoney(m.querySelector('[name=amt]').value), d = U.parseDate(m.querySelector('[name=date]').value.trim()), w = m.querySelector('[name=what]').value.trim();
            if (!amt || amt < 0) { m.querySelector('[name=amt]').classList.add('is-err'); return false; }
            if (!d) { m.querySelector('[name=date]').classList.add('is-err'); return false; }
            R.planned.push({ id: U.uid('pl'), date: d, kind: m.querySelector('[name=kind]').value, amount: r2(amt), what: w || 'Planned item', name: m.querySelector('[name=nm]').value.trim() });
            draw(); UI.toast('Item added to your cash flow.');
          }]]
        });
      }
    }
  });
  var start = typeSum(['Bank'], bsMap(U.today()).map), items = cashItems(days);
  var tin = 0, tout = 0; items.forEach(function (x) { if (x.kind === 'in') tin += x.amount; else tout += x.amount; });
  var end = r2(start + tin - tout);
  return (
    <Fragment key={ver}>{UI.pageHead('Cash flow planner', { actions: <>{UI.feedbackLink()}{UI.btn('Add item', { kind: 'primary', attrs: { 'data-r-cfadd': '' } })}</> })}
      <div className="qbr-cf"><div className="qbr-cf-top"><div><div className="qbr-cf-big">{U.money(start)}</div><div className="qb-muted">Today's cash balance</div></div>
        <div><div className="qbr-cf-mid">{U.money(end)}</div><div className="qb-muted">{'Projected in ' + days + ' days'}</div></div>
        <div><div className="qbr-cf-mid qbr-in">{U.money(tin)}</div><div className="qb-muted">Money in</div></div>
        <div><div className="qbr-cf-mid qbr-out">{U.money(tout)}</div><div className="qb-muted">Money out</div></div><span className="qb-grow"></span>
        <div className="qb-seg" data-r-cfmode=""><button type="button" data-v="balance" className={cfUI.mode === 'balance' ? 'on' : undefined}>Cash balance</button><button type="button" data-v="inout" className={cfUI.mode === 'inout' ? 'on' : undefined}>Money in/out</button></div></div>
        <div className="qbr-cf-chart">{cashChart(start, items, days, cfUI.mode)}</div>
        <div className="qbr-legend">{cfUI.mode === 'balance' ? <span><i style={{ background: '#2ca01c' }}></i>Projected cash balance</span> : <><span><i style={{ background: '#2ca01c' }}></i>Money in</span><span><i style={{ background: '#0077c5' }}></i>Money out</span></>}<span className="qb-muted">Based on open invoices, unpaid bills, scheduled recurring transactions and items you add.</span></div></div>
      <h2 className="qbr-h2">Upcoming money in and out</h2>
      {UI.table({ className: 'qbr-tblhost' }, [
        { key: 'date', label: 'DATE', render: function (x) { return <>{U.fmtDate(x.date)}{x.overdue ? <>{' '}<span className="qbr-tag">Overdue</span></> : null}</>; } },
        { key: 'kind', label: 'TYPE', render: function (x) { return x.kind === 'in' ? 'Money in' : 'Money out'; } },
        { key: 'name', label: 'NAME', render: function (x) { return x.name || ''; } },
        { key: 'what', label: 'DETAILS', render: function (x) { return x.txn ? <button type="button" className="qbr-lnk" data-r-cftx={x.txn}>{x.what}</button> : <>{x.what}{x.planned ? <>{' '}<button type="button" className="qbr-lnk" data-r-cfdel={x.id}>Delete</button></> : null}</>; } },
        { key: 'amount', label: 'AMOUNT', align: 'right', render: function (x) { return <span className={x.kind === 'in' ? 'qbr-in' : 'qbr-out'}>{(x.kind === 'in' ? '' : '-') + U.money(x.amount)}</span>; } }
      ], items, { empty: 'Nothing is due in the next ' + days + ' days.', pageSize: 25 })}</Fragment>
  );
}
QB.view('cashflow', CashFlow, { cls: 'qbr-listpage' });

/* ══════════════════ Budgets ══════════════════ */
function budgetAccts() { return acache().ord.filter(function (a) { return PL_TYPES.indexOf(a.type) >= 0 && a.active !== false; }); }
function prefill(bud, year) {
  budgetAccts().forEach(function (a) {
    var arr = [];
    for (var i = 0; i < 12; i++) { var m = sums({ from: U.iso(new Date(year, i, 1)), to: U.iso(new Date(year, i + 1, 0)) }); arr.push(r2(m[a.id] || 0)); }
    if (arr.some(function (v) { return Math.abs(v) > 0.004; })) bud.data[a.id] = arr;
  });
}
R.prefill = prefill;
function runBva(x) { QB.go('report', { name: 'Budget vs. Actuals', budget: x.id, period: 'custom', from: x.year + '-01-01', to: x.year === U.toDate(U.today()).getFullYear() ? U.today() : x.year + '-12-31' }); }
function addBudget() {
  var y = U.toDate(U.today()).getFullYear();
  UI.modal('Add budget', <>{UI.field('Name', <input className="qb-input" name="nm" defaultValue={'Budget_FY' + String(y).slice(2) + '_P&L'} />)}<div style={{ height: '10px' }}></div>
    <div className="qbr-2col">{UI.field('Financial year', UI.select('yr', [y - 1, y, y + 1].map(function (v) { return [String(v), 'FY' + v + ' (Jan ' + v + ' - Dec ' + v + ')']; }), String(y)))}
      {UI.field('Interval', UI.select('iv', [['Monthly', 'Monthly'], ['Quarterly', 'Quarterly'], ['Yearly', 'Yearly']], 'Monthly'))}</div><div style={{ height: '10px' }}></div>
    {UI.field('Pre-fill data?', UI.select('pf', [['', 'No pre-fill'], [String(y - 1), 'Actual data - ' + (y - 1)], [String(y), 'Actual data - ' + y]], ''))}<div style={{ height: '10px' }}></div>
    {UI.field('Subdivide by', UI.select('sd', [['', "Don't subdivide"]], ''))}</>, {
    buttons: [['Cancel', 'secondary'], ['Create budget', 'primary', function (m) {
      var nm = m.querySelector('[name=nm]'); if (!nm.value.trim()) { nm.classList.add('is-err'); return false; }
      var x = { id: U.uid('bud'), name: nm.value.trim(), year: +m.querySelector('[name=yr]').value, interval: m.querySelector('[name=iv]').value, data: {} };
      var pf = m.querySelector('[name=pf]').value; if (pf) prefill(x, +pf);
      R.budgets.push(x);
      setTimeout(function () { QB.go('budgets', { id: x.id }); }, 0);
    }]]
  });
}
function BudgetList() {
  const [ver, bump] = useReducer((x) => x + 1, 0);
  var list = function () { now(bump); };
  usePageOn({
    click: function (e) {
      var b;
      if (e.target.closest('[data-r-badd]')) { addBudget(); return; }
      if ((b = e.target.closest('[data-r-bmenu]'))) {
        e.stopPropagation();
        var x = R.budgets.filter(function (y) { return y.id === b.dataset.rBmenu; })[0];
        UI.menu(b, [['Run Budgets vs. Actuals report', 'run'], ['Copy', 'copy'], ['Delete', 'del']], { onPick: function (a) {
          if (a === 'run') runBva(x);
          if (a === 'copy') { var c = { id: U.uid('bud'), name: x.name + ' - Copy', year: x.year, interval: x.interval, data: JSON.parse(JSON.stringify(x.data)) }; R.budgets.push(c); list(); UI.toast('Budget copied.'); }
          if (a === 'del') UI.confirm('Delete budget', 'Delete "' + x.name + '"? You can\'t undo this.', 'Delete', function () { R.budgets.splice(R.budgets.indexOf(x), 1); list(); UI.toast('Budget deleted.'); });
        } });
      }
    }
  });
  var add = UI.btn('Add budget', { kind: 'primary', attrs: { 'data-r-badd': '' } });
  if (!R.budgets.length) {
    return (
      <Fragment key={ver}>{UI.pageHead('Budgets')}{UI.hero({ grey: true, title: 'Plan ahead with a budget', lead: 'Set targets for income and expenses, then see how you\'re doing.', body: <p>Create a monthly budget for your Profit and Loss accounts. Start from scratch or prefill it with last year's actuals, then run Budgets vs. Actuals to see where you are over or under.</p>, actions: add, art: QB.art('docs') })}</Fragment>
    );
  }
  return (
    <Fragment key={ver}>{UI.pageHead('Budgets', { actions: add })}{UI.table({ className: 'qbr-tblhost' }, [
      { key: 'name', label: 'NAME', render: function (x) { return <a className="qbr-lnk" href={'#/budgets?id=' + x.id}>{x.name}</a>; } },
      { key: 'type', label: 'TYPE', render: function () { return 'Profit and Loss'; } },
      { key: 'year', label: 'FINANCIAL YEAR', render: function (x) { return 'FY' + x.year + ' (Jan ' + x.year + ' - Dec ' + x.year + ')'; } },
      { key: 'interval', label: 'INTERVAL' },
      { key: 'act', label: 'ACTION', sort: false, align: 'right', render: function (x) { return <span className="qbr-act"><a className="qbr-lnk" href={'#/budgets?id=' + x.id}>Edit</a><button type="button" className="qbr-caret" data-r-bmenu={x.id} aria-label="More">{UI.icon('caretDown')}</button></span>; } }
    ], R.budgets.slice(), {})}</Fragment>
  );
}
/* a row total, written again when one of its months changes */
function BudgetTot({ x, id, tots }) {
  const [, bump] = useReducer((n) => n + 1, 0);
  tots[id] = bump;
  return <td className="ta-r qbr-btot" data-tot={id}>{U.num(r2((x.data[id] || []).reduce(function (s, v) { return s + (+v || 0); }, 0)))}</td>;
}
function BudgetEditor({ x }) {
  const tots = useRef({}).current;
  var accts = budgetAccts(), groups = [['Income', T.inc], ['Cost of Goods Sold', T.cogs], ['Expenses', T.exp], ['Other Income', T.oi], ['Other Expenses', T.oe]];
  usePageOn({
    change: function (e) {
      var inp = e.target.closest('.qbr-bin'); if (!inp) return;
      var id = inp.dataset.a, i = +inp.dataset.m, v = U.parseMoney(inp.value);
      x.data[id] = x.data[id] || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      x.data[id][i] = r2(v); inp.value = v ? U.num(v) : '';
      if (tots[id]) now(tots[id]);
    },
    click: function (e) {
      if (e.target.closest('[data-r-bsave]')) { UI.toast('Budget saved.'); return; }
      if (e.target.closest('[data-r-bclose]')) { UI.toast('Budget saved.'); QB.go('budgets'); return; }
      if (e.target.closest('[data-r-brun]')) runBva(x);
    }
  });
  var rows = [];
  groups.forEach(function (g) {
    var list = accts.filter(function (a) { return g[1].indexOf(a.type) >= 0; });
    if (!list.length) return;
    rows.push(<tr key={g[0]} className="qbr-bsec"><td className="qbr-c0" colSpan="14">{g[0]}</td></tr>);
    list.forEach(function (a) {
      rows.push(
        <tr key={a.id}><td className="qbr-c0" style={{ paddingLeft: (12 + S.depth(a.id) * 14) + 'px' }}>{a.name}</td>{U.MON.map(function (m, i) {
          var v = (x.data[a.id] || [])[i];
          return <td key={i}><input className="qbr-bin" data-a={a.id} data-m={i} defaultValue={v ? U.num(v) : ''} inputMode="decimal" aria-label={a.name + ' ' + m} /></td>;
        })}<BudgetTot x={x} id={a.id} tots={tots} /></tr>
      );
    });
  });
  return (
    <>
      <div className="qbr-vhead"><a className="qbr-back" href="#/budgets">{UI.icon('caretLeft')}<span>Back to budgets</span></a></div>
      {UI.pageHead(x.name, { actions: <>{UI.btn('Run Budgets vs. Actuals report', { kind: 'secondary', attrs: { 'data-r-brun': '' } })}{UI.btn('Save', { kind: 'secondary', attrs: { 'data-r-bsave': '' } })}{UI.btn('Save and close', { kind: 'primary', attrs: { 'data-r-bclose': '' } })}</> })}
      <p className="qb-muted">{'FY' + x.year + ' · ' + x.interval + ' · Profit and Loss accounts. Type an amount in any month; totals update as you go.'}</p>
      <div className="qbr-bwrap"><table className="qbr-bgrid"><thead><tr><th className="qbr-c0">Accounts</th>{U.MON.map(function (m) { return <th key={m}>{m + ' ' + x.year}</th>; })}<th>Total</th></tr></thead><tbody>{rows}</tbody></table></div>
    </>
  );
}
function Budgets({ params: p }) {
  var bud = p.id ? R.budgets.filter(function (x) { return x.id === p.id; })[0] : null;
  return bud ? <BudgetEditor x={bud} /> : <BudgetList />;
}
QB.view('budgets', Budgets, { cls: 'qbr-listpage' });
