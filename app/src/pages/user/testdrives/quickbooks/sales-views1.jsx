/* QuickBooks Online test drive, Sales: Overview, Sales transactions,
   Invoices, Recurring payments, Sales orders, Sales channels, Payouts
   (from QuickBooks/qbo-sales.js). */
import { QB, U, S, L } from './core.js';
import { UI, H } from './ui.jsx';
import {
  state, money, sd, today, ic, inRange, visible, byDateDesc, plural, LIST_TYPES, RECUR_SALES, stat, statusCell, openBal, isOpenInv, isOverdue, isPaidInv,
  custIds, custOptions, takeParams, seedTable, useCtl, Drawn, Region, usePageListen, wire, popMenu, split, btn, ddBtn, lnk, iconBtn, sel, feedback, caretBtn, actionCell
} from './sales-kit.jsx';
import {
  printTxns, sendTxns, sendReminders, mbar, flexes, custBar, invBarData, txnRow, txnCols, totalRow, TYPE_FILTERS, typePred, STATUS_FILTERS, statusPred,
  downloadCsv, editRecurring, stepInterval, custByName, createPills
} from './sales-kit2.jsx';

/* ════════════ Sales & Get Paid: Overview ════════════ */
function incomeByDate() {
  var map = {};
  S.txns.forEach(function (t) {
    if (t.hidden) return;
    L.postings(t).forEach(function (p) { var a = S.acct[p.acct]; if (a && a.type === 'Income') map[t.date] = (map[t.date] || 0) - p.amt; });
  });
  return map;
}
function funnelHtml() {
  var r30 = U.range('last-30');
  var notPaid = 0, nNot = 0;
  visible(function (t) { return t.type === 'Invoice' && !t.voided && t.date >= r30[0] && t.date <= r30[1]; }).forEach(function (t) { var ob = openBal(t); if (ob > 0.004) { notPaid += ob; nNot++; } });
  var paidList = visible(function (t) { return !t.voided && (t.type === 'Payment' || t.type === 'Sales Receipt') && t.total > 0 && t.date >= r30[0] && t.date <= r30[1]; });
  var paid = paidList.reduce(function (s, t) { return s + t.total; }, 0);
  var depList = visible(function (t) { return t.type === 'Deposit' && t.date >= r30[0] && t.date <= r30[1]; });
  var dep = depList.reduce(function (s, t) { return s + t.total; }, 0);
  function stage(label, amt, sub, color, cmd) {
    return <button type="button" className="qbs-fn-stage" data-qbs={cmd}><i style={{ background: color }}></i><span className="qbs-fn-l">{label}</span><b>{money(amt)}</b><small>{sub}</small></button>;
  }
  var chev = function () { return <span className="qbs-fn-chev">{ic('caretRight')}</span>; };
  return (
    <div className="qb-card qbs-gl-card qbs-funnel-card"><div className="qbs-card-h"><span className="qb-card-title">Sales &amp; Get Paid funnel</span><span className="qb-muted qbs-small">Last 30 days</span></div><div className="qbs-funnel">
      <div className="qbs-fn-start"><span className="qbs-fn-plus">{ic('plus')}</span><b>Create a new payment request</b><p className="qb-muted">Send invoices, payment links, and more</p>{ddBtn('Request payment', 'reqpay', 'secondary')}</div>{chev()}
      {stage('Not Paid', notPaid, plural(nNot, 'unpaid invoice'), '#babec5', 'nav:invoices:status=unpaid:date=last-30')}{chev()}
      {stage('Paid', paid, paidList.length + ' paid', '#7fd36e', 'nav:sales:type=money:date=last-30')}{chev()}
      {stage('Deposited', dep, depList.length + ' deposited', '#2ca01c', 'nav:invoices:status=deposited')}
    </div></div>
  );
}
var DUR = [['this-month', 'This month'], ['last-month', 'Last month'], ['this-quarter', 'This quarter'], ['last-quarter', 'Last quarter'], ['this-year', 'This year'], ['last-year', 'Last year']];
function incomeChart(dur, cmp) {
  var r = U.range(dur), from = r[0], to = r[1], map = incomeByDate();
  var days = U.diffDays(to, from), step = days <= 31 ? 'day' : days <= 100 ? 'week' : 'month';
  var ends = [], cur = from;
  if (step === 'day') { while (cur <= to) { ends.push(cur); cur = U.addDays(cur, 1); } }
  else if (step === 'week') { cur = U.addDays(from, 6); while (cur < to) { ends.push(cur); cur = U.addDays(cur, 7); } ends.push(to); }
  else { var d0 = U.toDate(from); for (var mi = 0; mi < 12; mi++) { var e = U.iso(new Date(d0.getFullYear(), d0.getMonth() + mi + 1, 0)); if (e > to) break; ends.push(e); } }
  var keys = Object.keys(map);
  function cum(a, b) { var s = 0; keys.forEach(function (k) { if (k >= a && k <= b) s += map[k]; }); return U.r2(s); }
  var t = today();
  var cut = t < to ? t : to;
  var pts = ends.filter(function (e) { return e <= cut || e === ends[0]; }).map(function (e) { return { d: e, v: cum(from, e > cut ? cut : e) }; });
  var pFrom = U.addMonths(from, -12), pTo = U.addMonths(to, -12);
  var cpts = ends.map(function (e) { return { d: e, v: cum(pFrom, U.addMonths(e, -12)) }; });
  var total = cum(from, cut), prevTotal = cum(pFrom, U.addMonths(cut, -12) > pTo ? pTo : U.addMonths(cut, -12));
  var W = 640, Hh = 230, pl = 58, pr = 14, pt = 14, pb = 30, w = W - pl - pr, h = Hh - pt - pb;
  var max = Math.max.apply(null, pts.map(function (p) { return p.v; }).concat(cmp ? cpts.map(function (p) { return p.v; }) : []).concat([0]));
  var min = Math.min.apply(null, pts.map(function (p) { return p.v; }).concat(cmp ? cpts.map(function (p) { return p.v; }) : []).concat([0]));
  function nice(x) { if (x <= 0) return 100; var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
  var top = nice(max), bot = min < 0 ? -nice(-min) : 0, span = top - bot || 1;
  function X(iso) { return pl + (days ? U.diffDays(iso, from) / days : 0) * w; }
  function Y(v) { return pt + h - (v - bot) / span * h; }
  var g = [], key = 0;
  for (var i = 0; i <= 4; i++) {
    var v = bot + span * i / 4, y = Y(v);
    g.push(<line key={key++} x1={pl} x2={W - pr} y1={y.toFixed(1)} y2={y.toFixed(1)} className="qbs-ch-grid" />, <text key={key++} x={pl - 8} y={(y + 4).toFixed(1)} textAnchor="end" className="qbs-ch-lbl">{U.money0(v)}</text>);
  }
  var labs = step === 'month' ? ends.map(function (e) { return [e, U.MON[+e.slice(5, 7) - 1]]; }) : (function () {
    var out = [], n = step === 'day' ? 7 : 2;
    ends.forEach(function (e, k) { if (k % n === 0) out.push([e, U.MON[+e.slice(5, 7) - 1] + ' ' + (+e.slice(8))]); });
    return out;
  })();
  labs.forEach(function (l) { g.push(<text key={key++} x={X(l[0]).toFixed(1)} y={Hh - 8} textAnchor="middle" className="qbs-ch-lbl">{l[1]}</text>); });
  function path(list) { return list.map(function (p, k) { return (k ? 'L' : 'M') + X(p.d).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(''); }
  if (cmp) g.push(<path key={key++} d={path(cpts)} className="qbs-ch-cmp" />);
  if (pts.length) {
    var area = path(pts) + 'L' + X(pts[pts.length - 1].d).toFixed(1) + ' ' + Y(Math.max(bot, 0)).toFixed(1) + 'L' + X(pts[0].d).toFixed(1) + ' ' + Y(Math.max(bot, 0)).toFixed(1) + 'Z';
    g.push(<path key={key++} d={area} className="qbs-ch-area" />, <path key={key++} d={path(pts)} className="qbs-ch-line" />);
    var lp = pts[pts.length - 1];
    g.push(<circle key={key++} cx={X(lp.d).toFixed(1)} cy={Y(lp.v).toFixed(1)} r="4" className="qbs-ch-dot"><title>{U.fmtDate(lp.d, 'mon') + ': ' + money(lp.v)}</title></circle>);
  }
  var y0 = U.toDate(from).getFullYear() - 1, mo = U.toDate(from).getMonth();
  var prevLbl = dur.indexOf('month') >= 0 ? U.MON[mo] + ', ' + y0 : dur.indexOf('quarter') >= 0 ? 'Q' + (Math.floor(mo / 3) + 1) + ' ' + y0 : String(y0);
  var diff = U.r2(total - prevTotal), up = diff >= 0;
  var lbl = (DUR.filter(function (x) { return x[0] === dur; })[0] || [0, ''])[1];
  return {
    head: <><div className="qbs-io-amt">{money(total)}</div><div className="qb-muted">{lbl}</div>
      <div className={'qbs-io-cmp ' + (up ? 'is-up' : 'is-down')}>{ic(up ? 'arrowUp' : 'arrowDown')}<span>{money(Math.abs(diff)) + ' ' + (up ? 'more' : 'less') + ' than ' + prevLbl}</span></div></>,
    svg: <><svg className="qbs-chart" viewBox={'0 0 ' + W + ' ' + Hh} role="img" aria-label="Income over time">{g}</svg>
      <div className="qbs-ch-legend"><span><i className="qbs-lg-cur"></i>{lbl}</span>{cmp ? <span><i className="qbs-lg-cmp"></i>{prevLbl}</span> : null}</div></>
  };
}
function IncomeOverview() {
  const k = useCtl(function (k) {
    var s = state('incomeoverview', { dur: 'this-month', cmp: false, more: false });
    var PILLS = [['Get paid online', 'nav:paymentsdeposits'], ['Create invoice', 'form:Invoice'], ['Create payment link', 'paylink'], ['Create recurring payment', 'recurnew'],
      ['Create sales receipt', 'form:Sales Receipt'], ['Record payment', 'form:Receive Payment'], ['Create estimate', 'form:Estimate', 1], ['Create credit memo', 'form:Credit Memo', 1],
      ['Create refund receipt', 'form:Refund', 1], ['Create delayed charge', 'form:Delayed Charge', 1], ['Add customer', 'newcust', 1], ['Add product or service', 'newitem', 1]];
    k.view = function () {
      var ch = incomeChart(s.dur, s.cmp);
      return (
        <div className="qbs qbs-overview">{UI.pageHead('Sales & Get Paid', { actions: feedback() })}
          {createPills(PILLS, s.more, 'more')}
          <div className="qbs-gl-h"><h2>Sales &amp; Get Paid at a glance</h2></div>
          <div className="qbs-gl">{funnelHtml()}
            <div className="qb-card qbs-gl-card qbs-io"><div className="qbs-card-h"><span className="qb-card-title">Income over time</span><span className="qbs-info" title="Income from invoices and sales receipts, before tax">{ic('info')}</span><span className="qb-grow"></span><span className="qb-muted qbs-small">Data updated a few seconds ago</span></div>
              <div className="qbs-io-tools">{sel('dur', DUR, s.dur, 'Duration')}<label className="qbs-toggle-l">{UI.toggle('cmp', s.cmp)}<span>Compare to previous year</span></label></div>
              <div className="qbs-io-head">{ch.head}</div>{ch.svg}
              <div className="qbs-card-foot">{lnk('View sales transactions', 'nav:sales')}</div></div>
          </div></div>
      );
    };
    k.listen = [wire(k, {
      more: function () { s.more = !s.more; k.draw(); },
      reqpay: function (a, b) { popMenu(b, [['Invoice', 'form:Invoice'], ['Payment link', 'paylink'], ['Sales receipt', 'form:Sales Receipt'], ['Recurring payment', 'recurnew']]); }
    }), ['change', function (e) {
      if (e.target.name === 'dur') { s.dur = e.target.value; k.draw(); }
      if (e.target.name === 'cmp') { s.cmp = e.target.checked; k.draw(); }
    }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('incomeoverview', IncomeOverview);

/* ════════════ Sales transactions ════════════ */
function SalesList({ params }) {
  const k = useCtl(function (k) {
    var s = state('sales', { type: 'all', date: 'last-3-months', cust: '', status: 'all', delivery: 'any', errors: 'any', tbl: null, size: 100 });
    takeParams(s, params, ['type', 'date', 'cust', 'status']);
    function rows() {
      var tp = typePred(s.type), sp = statusPred(s.status), ids = s.cust ? custIds(s.cust) : null;
      return visible(function (t) { return LIST_TYPES.indexOf(t.type) >= 0; }).filter(function (t) {
        if (!inRange(t.date, s.date)) return false;
        if (ids && ids.indexOf(t.cust) < 0) return false;
        if (!tp(t) || !sp(t)) return false;
        if (s.delivery === 'print' && !t.printLater) return false;
        if (s.delivery === 'send' && !t.sendLater) return false;
        if (s.errors === 'errors' && !t.deliveryError) return false;
        return true;
      }).sort(byDateDesc).map(txnRow);
    }
    function list() {
      var data = rows();
      return UI.table({ className: 'qbs-list' }, txnCols(), data, { state: seedTable(s, { sortKey: 'date', sortDir: 'desc' }), api: k.handle, check: true, cls: 'is-case', rowAct: function (r) { return 'txn:' + r.id; }, pageSize: s.size, pager: true, footer: totalRow(data, true), empty: 'No transactions match these filters.' });
    }
    k.view = function () {
      return (
        <div className="qbs qbs-sales">{UI.pageHead('Sales transactions', {
          actions: <>{feedback()}{btn('Create invoice', 'form:Invoice', 'secondary', 'qbs-ai-btn', 'sparkle')}<span className="qb-beta qbs-beta">BETA</span>{split('New transaction', 'newtxn', 'newtxn')}</>
        })}{custBar('seg:', s.type)}
          <div className="qbs-toolbar"><div className="qb-filters">{ddBtn('Batch actions', 'batch')}{sel('type', TYPE_FILTERS, s.type, 'Type')}{sel('date', U.RANGES, s.date, 'Date')}{sel('cust', custOptions(), s.cust, 'Customer')}</div>
            <div className="qb-filters qbs-sub">{sel('status', STATUS_FILTERS, s.status)}{sel('delivery', [['any', 'Delivery method'], ['print', 'Print later'], ['send', 'Send later']], s.delivery)}{sel('errors', [['any', 'Errors'], ['errors', 'Delivery errors']], s.errors)}
              {s.type !== 'all' || s.status !== 'all' || s.cust || s.date !== 'last-3-months' || s.delivery !== 'any' || s.errors !== 'any' ? lnk('Clear filters', 'clear', 'qbs-clear') : null}
              <span className="qb-grow"></span>{iconBtn('print', 'printlist', 'Print list')}{iconBtn('export', 'export', 'Export to Excel')}{iconBtn('gear', 'settings', 'Settings')}</div></div>
          <Region k={k} name="list" render={list} /></div>
      );
    };
    function checked() { return k.handle.checked ? k.handle.checked().filter(function (id) { return S.txn[id]; }) : []; }
    k.listen = [wire(k, {
      seg: function (a) { s.type = s.type === a[0] ? 'all' : a[0]; if (s.type !== 'all') s.date = 'all'; s.tbl && (s.tbl.page = 0); k.draw(); },
      clear: function () { s.type = 'all'; s.date = 'last-3-months'; s.cust = ''; s.status = 'all'; s.delivery = 'any'; s.errors = 'any'; k.draw(); },
      newtxn: function (a, b) {
        popMenu(b, [['Invoice', 'form:Invoice'], ['Payment', 'form:Receive Payment'], ['Estimate', 'form:Estimate'], ['Payment link', 'paylink'], ['Sales receipt', 'form:Sales Receipt'],
          ['Credit memo', 'form:Credit Memo'], ['Delayed charge', 'form:Delayed Charge'], ['Time activity', 'form:Single time activity']]);
      },
      batch: function (a, b) {
        popMenu(b, [['Print transactions', function () { printTxns(checked()); }], ['Send transactions', function () { sendTxns(checked()); }], ['Send reminders', function () { sendReminders(checked()); }]], { left: true });
      },
      printlist: function () { window.print(); },
      export: function () {
        var data = rows();
        downloadCsv('SalesTransactions.csv', [['Date', 'Type', 'No.', 'Customer', 'Memo', 'Amount', 'Status']].concat(data.map(function (r) { return [U.fmtDate(r.date), r.type, r.no, r.cust, r.memo, U.r2(r.amount), r.status]; })));
      },
      settings: function (a, b) {
        popMenu(b, [{ head: 'Rows' }].concat([50, 100, 300].map(function (n) { return [(s.size === n ? '✓ ' : ' ') + n, function () { s.size = n; if (s.tbl) s.tbl.page = 0; k.draw(); }]; })));
      }
    }), ['change', function (e) {
      var f = e.target.getAttribute('data-f'); if (!f) return;
      s[f] = e.target.value; if (s.tbl) s.tbl.page = 0; k.draw();
    }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('sales', SalesList);

/* ════════════ Invoices ════════════ */
var INV_STATUS = [['all', 'All'], ['attention', 'Needs attention'], ['unpaid', 'Unpaid'], ['overdue', 'Overdue'], ['notdue', 'Not due'], ['paid', 'Paid'], ['deposited', 'Deposited'], ['notdeposited', 'Not deposited']];
function invPred(k) {
  return {
    attention: function (t) { return isOverdue(t) || !!t.deliveryError; }, unpaid: isOpenInv, overdue: isOverdue,
    notdue: function (t) { return isOpenInv(t) && !isOverdue(t); }, paid: isPaidInv,
    deposited: function (t) { return isPaidInv(t) && L.isDeposited(t); }, notdeposited: function (t) { return isPaidInv(t) && !L.isDeposited(t); }
  }[k] || function () { return true; };
}
function invRank(t) {
  var s = stat(t), rank = { overdue: 0, due: 1, paid: 2, deposited: 3 }[s.tone];
  if (rank == null) rank = 4;
  var partial = isOpenInv(t) && openBal(t) < t.total - 0.004 ? 1 : 0;
  return rank * 1e7 + partial * 1e6 + (t.due ? U.diffDays(t.due, '2000-01-01') : 0);
}
function Invoices({ params }) {
  const k = useCtl(function (k) {
    var s = state('invoices', { status: 'all', date: 'last-3-months', banner: true, tbl: null, showDue: false, showBal: false });
    if (takeParams(s, params, ['status', 'date']) && params.status && !params.date) s.date = 'all';
    function rows() {
      var p = invPred(s.status);
      return visible(function (t) { return t.type === 'Invoice' && inRange(t.date, s.date) && p(t); }).sort(byDateDesc).map(function (t) {
        return { id: t.id, t: t, date: t.date, no: t.no, cust: S.custName(t.cust), amount: t.total, due: t.due || '', bal: openBal(t), status: invRank(t) };
      });
    }
    function cols() {
      var c = [
        { key: 'date', label: 'Date', render: function (r) { return sd(r.date); } },
        { key: 'no', label: 'No.', sort: function (r) { return +r.no || 0; } },
        { key: 'cust', label: 'Customer', render: function (r) { return r.cust; } }];
      if (s.showDue) c.push({ key: 'due', label: 'Due date', render: function (r) { return sd(r.due); } });
      c.push({ key: 'amount', label: 'Amount', align: 'right', render: function (r) { return money(r.amount); } });
      if (s.showBal) c.push({ key: 'bal', label: 'Balance', align: 'right', render: function (r) { return money(r.bal); } });
      c.push({ key: 'status', label: 'Status', render: function (r) { return statusCell(r.t); } },
        { key: 'action', label: <>Action <button type="button" className="qbs-th-gear" data-qbs="cols" aria-label="Table settings">{ic('gear')}</button></>, sort: false, cls: 'qbs-col-act', render: function (r) { return actionCell(r.t); } });
      return c;
    }
    function list() {
      return UI.table({ className: 'qbs-list' }, cols(), rows(), { state: seedTable(s, { sortKey: 'status', sortDir: 'asc' }), api: k.handle, check: true, rowAct: function (r) { return 'txn:' + r.id; }, pageSize: 50, pager: true, empty: 'No invoices match these filters. Try a different status or date.' });
    }
    k.view = function () {
      var d = invBarData();
      var unpaid = U.r2(d.overdue + d.notdue), paid = U.r2(d.notDep + d.dep);
      var f1 = flexes([d.overdue, d.notdue]), f2 = flexes([d.notDep, d.dep]);
      var bar = mbar([
        { flex: 1.4, title: <><b>{money(unpaid) + ' Unpaid'}</b> <span className="qb-muted">Last 365 days</span></>, segs: [
          { key: 'overdue', amount: money(d.overdue), label: 'Overdue', color: '#ff8000', flex: f1[0], cmd: 'seg:overdue' },
          { key: 'notdue', amount: money(d.notdue), label: 'Not due yet', color: '#babec5', flex: f1[1], cmd: 'seg:notdue' }] },
        { flex: 1, title: <><b>{money(paid) + ' Paid'}</b> <span className="qb-muted">Last 30 days</span></>, segs: [
          { key: 'notdeposited', amount: money(d.notDep), label: 'Not deposited', color: '#8ed47f', flex: f2[0], cmd: 'seg:notdeposited' },
          { key: 'deposited', amount: money(d.dep), label: 'Deposited', color: '#2ca01c', flex: f2[1], cmd: 'seg:deposited' }] }
      ], s.status);
      return (
        <div className="qbs qbs-invoices">
          {s.banner ? <div className="qb-banner qbs-ai-banner">{ic('sparkle')}<span>Share a spreadsheet or files and I’ll create the invoices for you.</span>{lnk('Add files', 'addfiles')}<button type="button" className="qb-x" data-qbs="nobanner" aria-label="Close">{ic('close')}</button></div> : null}
          {UI.pageHead('Invoices', { actions: <>{feedback()}{split('Create invoice', 'form:Invoice', 'createmenu')}</> })}{bar}
          <div className="qb-tabs qbs-tabs"><button type="button" className="on">All invoices</button></div>
          <div className="qb-filters">{ddBtn('Batch actions', 'batch')}{sel('status', INV_STATUS, s.status, 'Status')}{sel('date', U.RANGES, s.date, 'Date')}
            {s.status !== 'all' || s.date !== 'last-3-months' ? lnk('Clear filters', 'clear', 'qbs-clear') : null}</div>
          <Region k={k} name="list" render={list} /></div>
      );
    };
    function checked() { return k.handle.checked ? k.handle.checked().filter(function (id) { return S.txn[id]; }) : []; }
    k.listen = [wire(k, {
      seg: function (a) { s.status = s.status === a[0] ? 'all' : a[0]; s.date = s.status === 'all' ? 'last-3-months' : 'last-12-months'; if (s.tbl) s.tbl.page = 0; k.draw(); },
      clear: function () { s.status = 'all'; s.date = 'last-3-months'; k.draw(); },
      nobanner: function () { s.banner = false; k.draw(); },
      addfiles: function () {
        var m = UI.modal('Create invoices from files', function (m) {
          return (
            <><p>Upload a spreadsheet, PDF or photo of your invoices. The assistant reads them and drafts invoices for you to review.</p><label className="qbs-drop">{ic('upload')}<span>Drag and drop or <u>select files</u></span><small className="qb-muted">PDF, CSV, XLSX, PNG or JPEG</small><input type="file" multiple hidden ref={function (n) {
              if (n && !n.__qbsOn) { n.__qbsOn = true; n.addEventListener('change', function (e) { m.st.msg = plural(e.target.files.length, 'file') + ' selected.'; m.redraw(); }); }
            }} /></label><div className="qbs-import-msg qb-muted">{m.st.msg || ''}</div></>
          );
        }, {
          buttons: [['Cancel', 'secondary'], ['Upload', 'primary', function (box) {
            var f = box.querySelector('input[type=file]').files;
            if (!f || !f.length) { m.st.msg = 'Choose at least one file.'; m.redraw(); return false; }
            UI.toast('Got it. In the real product, draft invoices from ' + plural(f.length, 'file') + ' show up for review.');
          }]]
        });
      },
      createmenu: function (a, b) { popMenu(b, [['Import invoices', function () { importInvoicesInfo(); }], ['Create recurring invoice', 'recurnew']]); },
      batch: function (a, b) {
        popMenu(b, [['Print transactions', function () { printTxns(checked()); }], ['Send transactions', function () { sendTxns(checked()); }], ['Send reminders', function () { sendReminders(checked()); }]], { left: true });
      },
      cols: function (a, b) {
        popMenu(b, [{ head: 'Columns' }, [(s.showDue ? '✓ ' : ' ') + 'Due date', function () { s.showDue = !s.showDue; k.draw(); }], [(s.showBal ? '✓ ' : ' ') + 'Balance', function () { s.showBal = !s.showBal; k.draw(); }]]);
      }
    }), ['change', function (e) {
      var f = e.target.getAttribute('data-f'); if (!f) return;
      s[f] = e.target.value; if (s.tbl) s.tbl.page = 0; k.draw();
    }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('invoices', Invoices);
function importInvoicesInfo() {
  UI.modal('Import invoices', <><p>Bring invoices in from a CSV file: invoice number, customer, invoice date, due date, product or service, quantity and rate.</p><p className="qb-muted">Importing invoices is not part of this practice copy. Create invoices with <b>Create invoice</b> instead.</p></>, { buttons: [['Got it', 'primary']] });
}

/* ════════════ Recurring payments ════════════ */
function RecurringSales() {
  const k = useCtl(function (k) {
    var s = state('recurringsales', { q: '' });
    function list() {
      var data = S.recurring.map(function (r, i) { return Object.assign({ id: 'r' + i, idx: i }, r); }).filter(function (r) {
        return RECUR_SALES.indexOf(r.type) >= 0 && (!s.q || (r.name + ' ' + r.payee).toLowerCase().indexOf(s.q.toLowerCase()) >= 0);
      });
      return UI.table({ className: 'qbs-list' }, [
        { key: 'name', label: 'Template name', render: function (r) { return <><b>{r.name}</b>{r.paused ? <>{' '}<span className="qbs-tag">Paused</span></> : null}</>; } },
        { key: 'type', label: 'Type' },
        { key: 'txnType', label: 'Txn type' },
        { key: 'interval', label: 'Interval' },
        { key: 'prev', label: 'Previous date', render: function (r) { return U.fmtDate(r.prev); } },
        { key: 'next', label: 'Next date', render: function (r) { return r.paused ? '' : U.fmtDate(r.next); } },
        { key: 'payee', label: 'Customer', render: function (r) { return r.payee; } },
        { key: 'amount', label: 'Amount', align: 'right', render: function (r) { return U.num(r.amount); } },
        { key: 'act', label: 'Action', sort: false, cls: 'qbs-col-act', render: function (r) { return <span className="qb-act">{lnk('Edit', 'redit:' + r.idx)}{caretBtn('rmenu:' + r.idx, 'More')}</span>; } }
      ], data, { state: seedTable(s, { sortKey: 'name', sortDir: 'asc' }), empty: 'No recurring payments yet.' });
    }
    k.view = function () {
      var any = S.recurring.some(function (r) { return RECUR_SALES.indexOf(r.type) >= 0; });
      return (
        <div className="qbs qbs-recur">{UI.pageHead('Recurring payments', { actions: <>{feedback()}{btn('Create recurring payment', 'recurnew', 'primary')}</> })}
          {any ? null : <div className="qbs-empty">{QB.art('docs')}<h2>Get paid on time, every time</h2><p>Set up recurring payments to send invoices or charge customers automatically on a schedule. No more reminders to yourself.</p>{btn('Create recurring payment', 'recurnew', 'primary')}</div>}
          {any ? <><div className="qb-filters"><div className="qb-search-box qbs-search"><input className="qb-input" data-q="" placeholder="Filter by name" defaultValue={s.q} />{ic('search')}</div></div><Region k={k} name="list" render={list} /></> : null}</div>
      );
    };
    function rec(i) { return S.recurring[+i]; }
    k.listen = [wire(k, {
      redit: function (a) { var r = rec(a[0]); if (r) editRecurring(r); },
      rmenu: function (a, b) {
        var r = rec(a[0]); if (!r) return;
        popMenu(b, [
          ['Use', function () { var c = custByName(r.payee); QB.openForm(r.type === 'Delayed Charge' ? 'Delayed Charge' : r.type, c ? { cust: c.id } : {}); }],
          ['Duplicate', function () { S.recurring.push(Object.assign({}, r, { name: r.name + ' (copy)' })); S.changed('recurring'); UI.toast('Template duplicated.'); }],
          [r.paused ? 'Resume' : 'Pause', function () { r.paused = !r.paused; S.changed('recurring'); UI.toast(r.paused ? 'Template paused.' : 'Template resumed.'); }],
          ['Skip next date', function () { if (!r.next) return UI.toast('This template has no schedule.', 'err'); r.prev = r.next; r.next = stepInterval(r.next, r.interval); S.changed('recurring'); UI.toast('Next date moved to ' + U.fmtDate(r.next) + '.'); }, !r.next],
          { sep: true },
          ['Delete', function () { UI.confirm('Delete template', 'Are you sure you want to delete "' + r.name + '"?', 'Yes, delete', function () { S.recurring.splice(S.recurring.indexOf(r), 1); S.changed('recurring'); UI.toast('Template deleted.'); }); }]
        ]);
      }
    }), ['input', function (e) { if (e.target.hasAttribute('data-q')) { s.q = e.target.value; k.region('list'); } }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('recurringsales', RecurringSales);

/* ════════════ Sales orders ════════════ */
function SalesOrders() {
  const k = useCtl(function (k) {
    var s = state('salesorders', {});
    var list = visible(function (t) { return t.type === 'Sales Order'; }).sort(byDateDesc);
    k.view = function () {
      return (
        <div className="qbs qbs-so">{UI.pageHead('Sales orders', { actions: <>{feedback()}{list.length ? btn('Create sales order', 'form:Sales Order', 'primary') : null}</> })}
          {list.length ? UI.table({ className: 'qbs-list' }, [
            { key: 'date', label: 'Date', render: function (r) { return sd(r.date); } }, { key: 'no', label: 'No.' },
            { key: 'cust', label: 'Customer', render: function (r) { return r.cust; } }, { key: 'amount', label: 'Amount', align: 'right', render: function (r) { return money(r.amount); } },
            { key: 'status', label: 'Status', render: function (r) { return statusCell(r.t); } }, { key: 'action', label: 'Action', sort: false, cls: 'qbs-col-act', render: function (r) { return actionCell(r.t); } }
          ], list.map(txnRow), { state: seedTable(s, { sortKey: 'date', sortDir: 'desc' }), check: true, rowAct: function (r) { return 'txn:' + r.id; } })
            : <div className="qbs-empty">{QB.art('box')}<h2>Keep track of what customers order</h2><p>Create sales orders to record what your customers want before you invoice them. When the order ships, turn it into an invoice in one click.</p>
              {btn('Create sales order', 'form:Sales Order', 'primary')}</div>}</div>
      );
    };
    k.listen = [wire(k, {})];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('salesorders', SalesOrders);

/* ════════════ Sales channels ════════════ */
var CHANNELS = [
  ['shopify', 'Shopify', 'Sync orders, payouts, fees and refunds from your Shopify store.', '<span class="qbs-logo-shopify">' + '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M3 6l7-3 7 3-1.5 14h-11z" fill="#95bf47"/><path d="M8 9c0-2 4-2 4 0 0 2-4 2-4 4s4 2 4 0" stroke="#fff" stroke-width="1.6" fill="none"/></svg>shopify</span>'],
  ['amazon', 'Amazon', 'Bring in Amazon sales, fees and settlements automatically.', '<span class="qbs-logo-amazon">amazon<svg viewBox="0 0 60 10" aria-hidden="true"><path d="M4 2c14 8 34 8 50 0" stroke="#ff9900" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M50 0l5 2-3 4" stroke="#ff9900" stroke-width="2" fill="none"/></svg></span>'],
  ['ebay', 'eBay', 'Record eBay orders and payouts without typing them in.', '<span class="qbs-logo-ebay"><i style="color:#e53238">e</i><i style="color:#0064d2">b</i><i style="color:#f5af02">a</i><i style="color:#86b817">y</i></span>'],
  ['square', 'Square', 'Import Square sales, tips, taxes and fees every day.', '<span class="qbs-logo-square"><i></i>Square</span>'],
  ['etsy', 'Etsy', 'Keep Etsy orders, shipping and fees in sync.', '<span class="qbs-logo-etsy">Etsy</span>'],
  ['woo', 'WooCommerce', 'Connect your WooCommerce shop to see sales in QuickBooks.', '<span class="qbs-logo-woo"><b>Woo</b>Commerce</span>']
];
function Channels() {
  const k = useCtl(function (k) {
    var s = state('commerce', { on: {} });
    k.view = function () {
      return (
        <div className="qbs qbs-channels">{UI.pageHead('Sales channels', { actions: feedback() })}
          <p className="qbs-lead">Connect the places you sell online. Orders, payouts and fees flow into QuickBooks automatically, so your books stay up to date without extra typing.</p>
          <h2 className="qbs-h2">Connect a channel</h2><div className="qbs-chan-grid">{CHANNELS.map(function (c) {
            var on = s.on[c[0]];
            return (
              <div key={c[0]} className="qb-card qbs-chan"><div className="qbs-chan-logo" {...H(c[3])}></div><p>{c[2]}</p>
                {on ? <><div className="qbs-chan-on">{ic('checkCircle')}<span>{'Connected ' + U.fmtDate(on, 'mon')}</span></div>{btn('Disconnect', 'off:' + c[0], 'tertiary')}</> : btn('Connect', 'on:' + c[0], 'secondary')}</div>
            );
          })}</div></div>
      );
    };
    k.listen = [wire(k, {
      on: function (a) {
        var c = CHANNELS.filter(function (x) { return x[0] === a[0]; })[0];
        UI.modal('Connect ' + c[1], <><div className="qbs-chan-logo qbs-chan-big" {...H(c[3])}></div><p>{'QuickBooks will ask ' + c[1] + ' for permission to read your orders, payouts and fees. You choose which bank account deposits go to.'}</p>
          {UI.field('Deposit payouts to', UI.select('acct', S.accountsBy(['Bank']).map(function (x) { return [x.id, x.name]; }), 'a_chk'))}
          <p className="qb-muted qbs-small">This practice copy does not leave the page. Connecting here only simulates the link.</p></>, {
          buttons: [['Cancel', 'secondary'], ['Continue', 'primary', function () { s.on[c[0]] = today(); k.draw(); UI.toast(c[1] + ' is connected.'); }]]
        });
      },
      off: function (a) {
        var c = CHANNELS.filter(function (x) { return x[0] === a[0]; })[0];
        UI.confirm('Disconnect ' + c[1], 'New ' + c[1] + ' sales will stop coming into QuickBooks. Transactions already imported stay.', 'Disconnect', function () { delete s.on[c[0]]; k.draw(); UI.toast(c[1] + ' was disconnected.'); });
      }
    })];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('commerce', Channels);

/* ════════════ QuickBooks payouts ════════════ */
function Payouts() {
  const k = useCtl(function (k) {
    var s = state('paymentsdeposits', { setup: false });
    k.view = function () {
      return (
        <div className="qbs qbs-payouts">{UI.pageHead('QuickBooks payouts', { actions: feedback() })}
          {s.setup ? <div className="qb-banner">{ic('info')}<span>Your QuickBooks Payments application is under review. Payouts appear here once customers start paying online.</span></div> :
            UI.hero({ grey: true, title: 'Get paid up to 2x faster', lead: 'Set up QuickBooks Payments to accept cards, Apple Pay and bank transfers right from your invoices.',
              body: <ul className="qbs-bullets"><li>Customers pay with one click from the invoice email</li><li>Payments match to invoices and post to your books</li><li>Standard payouts typically process in 1-5 business days</li></ul>,
              actions: <>{btn('Set up payments', 'setup', 'primary')}{btn('Learn more', 'learn', 'tertiary')}</>, art: QB.art('phone') })}
          <div className="qbs-sec-h"><h2 className="qbs-h2">Payouts</h2><span className="qb-grow"></span>{sel('pdate', U.RANGES, 'last-30')}</div>
          {UI.table({ className: 'qbs-list' }, [
            { key: 'date', label: 'Date initiated' }, { key: 'exp', label: 'Expected deposit' }, { key: 'status', label: 'Status' }, { key: 'type', label: 'Type' },
            { key: 'acct', label: 'Deposit account' }, { key: 'fees', label: 'Fees', align: 'right' }, { key: 'amt', label: 'Payout amount', align: 'right' }
          ], [], { empty: <div className="qbs-empty-row"><b>No payouts yet</b><br />Once customers pay you through QuickBooks Payments, each payout shows here with its fees and deposit date.</div> })}</div>
      );
    };
    k.listen = [wire(k, {
      setup: function () {
        UI.modal('Set up QuickBooks Payments', <><p>Tell us a bit about your business, verify your identity and pick the bank account for deposits. Approval usually takes a few minutes.</p><ol className="qbs-ol"><li>Business info</li><li>Owner info</li><li>Bank account for deposits</li></ol><p className="qb-muted qbs-small">This practice copy does not collect business or bank details.</p></>, {
          buttons: [['Cancel', 'secondary'], ['Start application', 'primary', function () { s.setup = true; k.draw(); UI.toast('Payments application started.'); }]]
        });
      },
      learn: function () { UI.modal('QuickBooks Payments', <p>Accept credit and debit cards, Apple Pay, PayPal and ACH bank transfers on invoices and payment links. Payments are deposited to your bank and recorded in QuickBooks automatically.</p>, { buttons: [['Got it', 'primary']] }); }
    })];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('paymentsdeposits', Payouts);
