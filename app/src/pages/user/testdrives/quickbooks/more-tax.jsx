/* QuickBooks Online test drive, more apps: Sales tax, Business tax and
   its Schedule C summary, Lending and Marketing (was QuickBooks/qbo-more.js, part A). */
import { Fragment } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, H, on, refs, addItem, removeItem } from './ui.jsx';
import { V, ACT, ic, money, head, card, miniTable, plTotals, openFormOr, err, val } from './more-kit.jsx';

/* ═════════ Sales Tax ═════════ */
var AGENCIES = [
  { key: 'ca', name: 'California Department of Tax and Fee Administration', short: 'CDTFA', acct: 'a_boe', state: 'CA', rate: 'California (8%)' },
  { key: 'az', name: 'Arizona Department of Revenue', short: 'ADOR', acct: 'a_azrev', state: 'AZ', rate: 'Arizona (7.1%)' }
];
function quarterOf(iso) { var d = U.toDate(iso), q = Math.floor(d.getMonth() / 3); return [U.iso(new Date(d.getFullYear(), q * 3, 1)), U.iso(new Date(d.getFullYear(), q * 3 + 3, 0))]; }
function taxPaidAfter(ag, after) {
  if (ag.acct !== 'a_boe') return 0; /* core posts every Sales Tax Payment against a_boe */
  return S.txns.filter(function (t) { return t.type === 'Sales Tax Payment' && t.date > after; }).reduce(function (s, t) { return s + t.total; }, 0);
}
function returnsFor(ag) {
  var today = U.today(), cur = quarterOf(today), prev = quarterOf(U.addDays(cur[0], -1)), old = quarterOf(U.addDays(prev[0], -1));
  var bal = L.balance(ag.acct);
  var prevDue = Math.max(0, U.r2(L.balance(ag.acct, { to: prev[1] }) - taxPaidAfter(ag, prev[1])));
  prevDue = Math.min(prevDue, Math.max(0, bal));
  var curDue = Math.max(0, U.r2(bal - prevDue));
  function dueDate(q) { var d = U.toDate(q[1]); return U.iso(new Date(d.getFullYear(), d.getMonth() + 2, 0)); }
  var out = [];
  out.push({ ag: ag, from: old[0], to: old[1], due: dueDate(old), amount: 0, status: 'Paid', filed: true });
  var pd = dueDate(prev);
  out.push({ ag: ag, from: prev[0], to: prev[1], due: pd, amount: U.r2(prevDue), status: prevDue <= 0.004 ? 'Paid' : (today > pd ? 'Overdue' : 'Due') });
  out.push({ ag: ag, from: cur[0], to: cur[1], due: dueDate(cur), amount: U.r2(curDue), status: 'Open' });
  return out.reverse();
}
function periodLabel(r) { return U.fmtDate(r.from, 'mon').replace(/, \d{4}$/, '') + ' – ' + U.fmtDate(r.to, 'mon'); }
function salesFor(ag, from, to) {
  var o = { gross: 0, taxable: 0, tax: 0 };
  S.find(function (t) { return ['Invoice', 'Sales Receipt', 'Credit Memo', 'Refund'].indexOf(t.type) >= 0 && t.date >= from && t.date <= to; }).forEach(function (t) {
    var c = S.cust[t.cust], st = c ? c.state : '';
    if (ag.state === 'AZ' ? st !== 'AZ' : st === 'AZ') return;
    var sign = t.type === 'Credit Memo' || t.type === 'Refund' ? -1 : 1;
    o.gross += sign * ((t.subtotal || 0) - (t.discount || 0)); o.taxable += sign * (t.taxableSubtotal || 0); o.tax += sign * (t.tax || 0);
  });
  o.gross = U.r2(o.gross); o.taxable = U.r2(o.taxable); o.tax = U.r2(o.tax);
  return o;
}
var TAX_ART = '<rect x="30" y="30" width="120" height="140" rx="8" fill="#fff" stroke="#c9ced4" stroke-width="3"/><rect x="48" y="52" width="60" height="12" rx="3" fill="#2ca01c"/><path d="M48 84h84M48 102h84M48 120h60" stroke="#d7dbe0" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="70" r="34" fill="#e7f6e5"/><path d="M170 46c-13 0-22 9-22 21 0 16 22 37 22 37s22-21 22-37c0-12-9-21-22-21z" fill="#108000"/><circle cx="170" cy="67" r="8" fill="#fff"/><path d="M150 150l20-20 30 30" stroke="#0077c5" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="208" cy="132" r="10" fill="#ffc400"/>';
function TaxView() {
  if (!V.taxSetup) {
    return (
      <div className="qbm-taxsetup"><div className="qbm-taxsetup-copy"><h1>Let's set up your new and improved sales tax centre</h1><p className="qbm-lead">You're just 2 steps away from an awesome experience</p>
        <ol className="qbm-steps"><li><span>1</span><div><b>Double-check your business address</b><p>It provides the most accurate rates and reports.</p></div></li>
          <li><span>2</span><div><b>Tell us who collects your tax</b><p>Connect your old tax centre agencies to their new agencies.</p></div></li></ol>
        <div className="qbm-acts">{UI.btn('Do it later', { kind: 'secondary', act: 'qbm:taxsetup:later' })}{UI.btn('Get started', { kind: 'primary', act: 'qbm:taxsetup:start' })}</div></div>
        <div className="qbm-taxsetup-art"><svg viewBox="0 0 240 180" className="qbm-tax-art" {...H(TAX_ART)} /></div></div>
    );
  }
  if (V.taxReturn) return taxReturnView();
  var rets = [];
  AGENCIES.forEach(function (ag) { rets = rets.concat(returnsFor(ag)); });
  var pays = S.find(function (t) { return t.type === 'Sales Tax Payment'; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var table;
  if (V.taxTab === 'returns') {
    table = UI.table({ className: 'qbm-tbl' }, [
      { key: 'agency', label: 'Agency', render: function (r) { return r.ag.name; } },
      { key: 'from', label: 'Period', render: periodLabel },
      { key: 'due', label: 'Due date', render: function (r) { return U.fmtDate(r.due); } },
      { key: 'amount', label: 'Tax due', align: 'right', render: function (r) { return r.filed ? '—' : U.num(r.amount); } },
      { key: 'status', label: 'Status', render: function (r) { var t = r.status === 'Overdue' ? 'overdue' : r.status === 'Paid' ? 'paid' : r.status === 'Due' ? 'due' : 'open'; return UI.statusHtml({ text: r.filed ? 'Filed' : r.status, tone: r.filed ? 'closed' : t, sub: r.status === 'Overdue' ? U.diffDays(U.today(), r.due) + ' days late' : '' }); } },
      { key: 'act', label: 'Action', sort: false, align: 'right', render: function (r) { return <button type="button" className="qb-link" data-act={'qbm:taxview:' + r.ag.key + ':' + r.from + ':' + r.to}>View return</button>; } }
    ], rets.map(function (r, i) { r.id = 'rt' + i; return r; }), {});
  } else {
    table = UI.table({ className: 'qbm-tbl' }, [
      { key: 'date', label: 'Payment date', render: function (t) { return U.fmtDate(t.date); } },
      { key: 'agency', label: 'Agency', sort: false, render: function () { return AGENCIES[0].name; } },
      { key: 'account', label: 'Bank account', render: function (t) { return S.fullName(t.account || 'a_chk'); } },
      { key: 'memo', label: 'Memo' },
      { key: 'total', label: 'Amount', align: 'right', render: function (t) { return U.num(t.total); } }
    ], pays, { rowAct: function (t) { return 'txn:' + t.id; }, empty: 'No sales tax payments yet.' });
  }
  return (
    <>{head('Sales tax', <>{UI.feedbackLink()}{UI.btn('Manage sales tax', { kind: 'secondary', act: 'qbm:taxmanage' })}{UI.btn('Record payment', { kind: 'primary', act: 'qbm:taxpay:-1' })}</>)}
      <div className="qbm-agencies">{AGENCIES.map(function (ag) {
        var r = returnsFor(ag), next = r.filter(function (x) { return x.status !== 'Paid'; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0];
        return (
          <div key={ag.key} className="qbm-agency"><div className="qbm-agency-ic">{ic('bank')}</div><div className="qbm-agency-body"><b>{ag.name}</b><span>{V.taxFreq[ag.key] + ' · ' + ag.rate}</span></div>
            <div className="qbm-agency-amt"><span>Sales tax owed</span><b>{money(L.balance(ag.acct))}</b>{next ? <em>{'Next return due ' + U.fmtDate(next.due, 'mon')}</em> : null}</div></div>
        );
      })}</div>
      <div className="qb-tabs"><button type="button" className={V.taxTab === 'returns' ? 'on' : ''} data-act="qbm:taxtab:returns">Returns</button><button type="button" className={V.taxTab === 'history' ? 'on' : ''} data-act="qbm:taxtab:history">Payment history</button></div>
      {table}
    </>
  );
}
QB.view('tax', TaxView);
ACT.taxsetup = function (a) { V.taxSetup = true; if (a[0] === 'later') UI.toast('You can finish setup any time from Manage sales tax.'); QB.render(); };
ACT.taxtab = function (a) { V.taxTab = a[0]; QB.render(); };
ACT.taxview = function (a) { V.taxReturn = { ag: a[0], from: a[1], to: a[2] }; QB.render(); };
ACT.taxback = function () { V.taxReturn = null; QB.render(); };
function taxReturnView() {
  var ag = AGENCIES.filter(function (x) { return x.key === V.taxReturn.ag; })[0];
  var r = returnsFor(ag).filter(function (x) { return x.from === V.taxReturn.from; })[0] || { from: V.taxReturn.from, to: V.taxReturn.to, due: V.taxReturn.to, amount: 0, status: 'Filed', filed: true, ag: ag };
  var s = salesFor(ag, r.from, r.to);
  var paid = S.txns.filter(function (t) { return t.type === 'Sales Tax Payment' && ag.acct === 'a_boe' && t.date >= r.from && t.date <= r.to; }).reduce(function (x, t) { return x + t.total; }, 0);
  return (
    <><div className="qb-crumb"><button type="button" className="qb-link" data-act="qbm:taxback">{ic('caretLeft')}{' Back to sales tax'}</button></div>
      {head('Review your sales tax return', UI.btn('Sales tax liability report', { kind: 'tertiary', act: 'report:Sales Tax Liability Report' }))}
      <div className="qbm-return"><div className="qbm-return-main">
        <div className="qbm-return-top"><div><b>{ag.name}</b><div className="qb-muted">{'Tax period: ' + periodLabel(r) + ' · Due ' + U.fmtDate(r.due, 'mon')}</div></div>{UI.statusHtml({ text: r.filed ? 'Filed' : r.status, tone: r.status === 'Overdue' ? 'overdue' : r.filed || r.status === 'Paid' ? 'closed' : 'open' })}</div>
        <table className="qbm-rtable"><tbody>
          <tr><td>Gross sales</td><td className="ta-r">{money(s.gross)}</td></tr>
          <tr><td>Non-taxable sales</td><td className="ta-r">{money(s.gross - s.taxable)}</td></tr>
          <tr><td>Taxable sales</td><td className="ta-r">{money(s.taxable)}</td></tr>
          <tr><td>Tax collected</td><td className="ta-r">{money(s.tax)}</td></tr>
          <tr><td>Payments made in this period</td><td className="ta-r">{money(-paid)}</td></tr>
          <tr className="qbm-rtotal"><td>Tax due</td><td className="ta-r">{r.filed ? money(0) : money(r.amount)}</td></tr>
        </tbody></table>
        <p className="qb-muted qbm-small">{'Tax due is the balance of ' + S.fullName(ag.acct) + ' for this period after payments. File the return with the agency, then record the payment here.'}</p>
        <div className="qbm-acts">{UI.btn('Back', { kind: 'secondary', act: 'qbm:taxback' })}{r.filed || r.amount <= 0.004 ? null : UI.btn('Record payment', { kind: 'primary', act: 'qbm:taxpay:' + r.amount + ':' + ag.key })}</div></div>
        <aside className="qbm-return-side">{card('NEED TO FILE?', <p>Go to the agency's website to file. When you're done, record the payment so your books show the tax as paid.</p>)}</aside></div>
    </>
  );
}
ACT.taxpay = function (a) {
  var amt = +a[0] >= 0 ? +a[0] : L.balance('a_boe');
  var agKey = a[1] || 'ca';
  openFormOr('Sales Tax Payment', { amount: U.r2(amt), agency: agKey }, function () {
    UI.modal('Record payment', <div className="qbm-form">{UI.field('Agency', <div className="qbm-static">{AGENCIES.filter(function (x) { return x.key === agKey; })[0].name}</div>)}
      {UI.field('Payment date', UI.dateInput('date', U.today()))}
      {UI.field('Bank account', UI.select('account', QB.lists.payFrom().map(function (o) { return [o.value, o.label]; }), 'a_chk'))}
      {UI.field('Payment amount', UI.input('amount', U.num(amt)))}{UI.field('Memo', UI.input('memo', ''))}</div>, {
      buttons: [['Cancel', 'secondary'], ['Record payment', 'primary', function (m) {
        var v = U.parseMoney(val(m, 'amount')), d = U.parseDate(val(m, 'date'));
        if (!err(m.querySelector('[name=amount]'), !(v > 0)) | !err(m.querySelector('[name=date]'), !d)) return false;
        S.add({ type: 'Sales Tax Payment', no: '', date: d, account: val(m, 'account'), total: U.r2(v), memo: val(m, 'memo'), lines: [] });
        V.taxReturn = null; UI.toast('Sales tax payment recorded.');
      }]]
    });
  });
};
ACT.taxmanage = function () {
  UI.modal('Manage sales tax', <><p>Agencies you collect tax for, and how often you file.</p>{AGENCIES.map(function (ag) {
    return <div key={ag.key} className="qbm-manage-row"><div><b>{ag.name}</b><div className="qb-muted qbm-small">{'Rate: ' + ag.rate + ' · Liability account: ' + S.fullName(ag.acct)}</div></div>{UI.select('freq_' + ag.key, ['Monthly', 'Quarterly', 'Annually'], V.taxFreq[ag.key])}</div>;
  })}<h4 className="qbm-sub">Tax rates</h4>{(S.company.taxRates || []).map(function (r, i) { return <div key={i} className="qbm-kvrow"><span>{r.name}</span><b>{(r.rate * 100).toFixed(2).replace(/0$/, '') + '%'}</b></div>; })}</>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) { AGENCIES.forEach(function (ag) { V.taxFreq[ag.key] = val(m, 'freq_' + ag.key); }); UI.toast('Sales tax settings saved.'); QB.render(); }]]
  });
};

/* ═════════ Business Tax ═════════ */
function estimate() {
  var today = U.today(), y = +today.slice(0, 4), ytd = plTotals(y + '-01-01', today);
  var day = U.diffDays(today, y + '-01-01') + 1, proj = U.r2(ytd.net / day * 365);
  var base = Math.max(0, proj);
  var se = U.r2(base * 0.9235 * 0.153), inc = U.r2(Math.max(0, base - se / 2 - 15000) * 0.12);
  return { y: y, ytd: ytd, proj: proj, se: se, inc: inc, total: U.r2(se + inc) };
}
function BusinessTax() {
  var e = estimate(), y = e.y;
  var qs = [['Q1', 'Jan 1 – Mar 31', y + '-04-15'], ['Q2', 'Apr 1 – May 31', y + '-06-15'], ['Q3', 'Jun 1 – Aug 31', y + '-09-15'], ['Q4', 'Sep 1 – Dec 31', (y + 1) + '-01-15']];
  var nextShown = false;
  var rows = qs.map(function (q) {
    var paid = V.btPaid[y + q[0]], st;
    if (paid) st = { text: 'Paid', tone: 'paid' };
    else if (q[2] < U.today()) st = { text: 'Past due', tone: 'overdue' };
    else if (!nextShown) { nextShown = true; st = { text: 'Due next', tone: 'due', sub: 'in ' + U.diffDays(q[2], U.today()) + ' days' }; }
    else st = { text: 'Upcoming', tone: 'open' };
    return { id: q[0], q: q, st: st, amount: U.r2(e.total / 4) };
  });
  return (
    <>{head('Business tax', <>{UI.feedbackLink()}{UI.btn('Tax summary', { kind: 'secondary', act: 'go:tax-se' })}</>)}
      <div className="qbm-grid2">
        {card('ESTIMATED TAX FOR ' + y, <><div className="qbm-amt-xl">{money(e.total)}</div><div className="qbm-card-sub">Estimated federal income and self-employment tax</div>
          <div className="qbm-kvrow"><span>Year-to-date net profit</span><b>{money(e.ytd.net)}</b></div>
          <div className="qbm-kvrow"><span>{'Projected net profit for ' + y}</span><b>{money(e.proj)}</b></div>
          <div className="qbm-kvrow"><span>Self-employment tax (15.3% of 92.35%)</span><b>{money(e.se)}</b></div>
          <div className="qbm-kvrow"><span>Income tax (12% after deductions)</span><b>{money(e.inc)}</b></div>
          <div className="qbm-card-foot"><button type="button" className="qb-link" data-act="report:Profit and Loss">View Profit and Loss</button></div></>)}
        {card('HOW WE ESTIMATE', <><p>We take your year-to-date net profit from your books, project it to a full year, and apply simple self-employment and income tax rates.</p><p className="qb-muted">Estimates are for practice and planning only, not tax advice. Your accountant can fine-tune them.</p>
          <div className="qbm-kvrow"><span>Income</span><b>{money(e.ytd.inc + e.ytd.oinc)}</b></div><div className="qbm-kvrow"><span>Cost of goods and expenses</span><b>{money(e.ytd.cogs + e.ytd.exp + e.ytd.oexp)}</b></div></>)}
      </div><h2 className="qbm-sec-title">Quarterly estimated payments</h2>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'id', label: 'Quarter' }, { key: 'period', label: 'Income period', sort: false, render: function (r) { return r.q[1]; } },
        { key: 'due', label: 'Due date', sort: false, render: function (r) { return U.fmtDate(r.q[2], 'mon'); } },
        { key: 'amount', label: 'Estimated payment', align: 'right', render: function (r) { return U.num(r.amount); } },
        { key: 'st', label: 'Status', sort: false, render: function (r) { return UI.statusHtml(r.st); } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (r) { return <button type="button" className="qb-link" data-act={'qbm:btpaid:' + y + r.id}>{V.btPaid[y + r.id] ? 'Mark as unpaid' : 'Mark as paid'}</button>; } }
      ], rows, {})}
    </>
  );
}
QB.view('business-tax', BusinessTax);
ACT.btpaid = function (a) { V.btPaid[a[0]] = !V.btPaid[a[0]]; QB.render(); };

var SCHED_C = [
  ['8', 'Advertising', ['a_adv', 'a_promo']], ['9', 'Car and truck expenses', ['a_auto']], ['10', 'Commissions and fees', ['a_comm']],
  ['11', 'Contract labor', ['a_jcl']], ['13', 'Depreciation', ['a_depr']], ['15', 'Insurance (other than health)', ['a_ins']],
  ['17', 'Legal and professional services', ['a_legal']], ['18', 'Office expense', ['a_office', 'a_stat']],
  ['20a', 'Rent or lease: vehicles, machinery, and equipment', ['a_eqr', 'a_jeqr']], ['20b', 'Rent or lease: other business property', ['a_rent']],
  ['21', 'Repairs and maintenance', ['a_mr']], ['22', 'Supplies', ['a_supp', 'a_jjm', 'a_purch']], ['23', 'Taxes and licenses', ['a_taxlic', 'a_jperm']],
  ['24a', 'Travel', ['a_travel']], ['24b', 'Deductible meals (50%)', ['a_meals', 'a_tmeals']], ['25', 'Utilities', ['a_util']], ['27a', 'Other expenses', []]
];
function schedLine(id) {
  var a = S.acct[id];
  while (a) { for (var i = 0; i < SCHED_C.length; i++) if (SCHED_C[i][2].indexOf(a.id) >= 0) return SCHED_C[i][0]; a = S.acct[a.parent]; }
  return '27a';
}
function TaxSummary() {
  var r = U.range(V.tsRange), o = { from: r[0], to: r[1], children: false }, lines = {}, accts = {};
  SCHED_C.forEach(function (l) { lines[l[0]] = 0; accts[l[0]] = []; });
  var gross = 0, ret = 0, oinc = 0, cogs = 0;
  S.accounts.forEach(function (a) {
    if (['Income', 'Other Income', 'Cost of Goods Sold', 'Expenses', 'Other Expense'].indexOf(a.type) < 0) return;
    var b = L.balance(a.id, o); if (Math.abs(b) < 0.005) return;
    if (a.type === 'Income') { if (a.detail === 'Discounts/Refunds Given') ret -= b; else gross += b; return; }
    if (a.type === 'Other Income') { oinc += b; return; }
    if (a.type === 'Cost of Goods Sold') { cogs += b; return; }
    var ln = schedLine(a.id), amt = ln === '24b' ? U.r2(b * 0.5) : b;
    lines[ln] += amt; accts[ln].push([S.fullName(a.id), b]);
  });
  var totalExp = SCHED_C.reduce(function (s, l) { return s + lines[l[0]]; }, 0);
  var gp = gross - ret - cogs, gi = gp + oinc, net = gi - totalExp;
  function row(no, label, amt, cls, key) {
    var open = key && V.tsOpen[key], has = key && accts[key] && accts[key].length;
    return (
      <Fragment key={no}>
        <tr className={(cls || '') + (has ? ' is-click' : '')} data-act={has ? 'qbm:tsopen:' + key : undefined}><td className="qbm-ts-no">{no}</td><td>{has ? ic(open ? 'caretDown' : 'caretRight', 'qbm-ts-car') : null}{label}</td><td className="ta-r">{money(amt)}</td></tr>
        {open ? accts[key].map(function (x, i) { return <tr key={i} className="qbm-ts-sub"><td></td><td>{x[0]}</td><td className="ta-r">{U.num(x[1])}</td></tr>; }) : null}
      </Fragment>
    );
  }
  return (
    <>{head('Tax summary', <>{UI.feedbackLink()}{UI.btn('Business tax overview', { kind: 'secondary', act: 'go:business-tax' })}</>)}
      <div className="qb-filters">{UI.field('Tax year', UI.select('tsRange', [['this-year-to-date', 'This year to date'], ['last-year', 'Last year'], ['this-quarter', 'This quarter']], V.tsRange, { onChange: function (e) { V.tsRange = e.target.value; QB.render(); } }))}<span className="qb-muted qbm-small">{U.fmtDate(r[0], 'mon') + ' – ' + U.fmtDate(r[1], 'mon') + ' · Schedule C (Form 1040) view of your books'}</span></div>
      <div className="qbm-ts"><table className="qbm-tstable"><tbody>
        <tr className="qbm-ts-part"><td colSpan="3">Part I · Income</td></tr>
        {row('1', 'Gross receipts or sales', gross)}{row('2', 'Returns and allowances', ret)}{row('4', 'Cost of goods sold', cogs)}
        {row('5', 'Gross profit', gp, 'qbm-ts-tot')}{row('6', 'Other income', oinc)}{row('7', 'Gross income', gi, 'qbm-ts-tot')}
        <tr className="qbm-ts-part"><td colSpan="3">Part II · Expenses</td></tr>
        {SCHED_C.map(function (l) { return row(l[0], l[1], lines[l[0]], '', l[0]); })}
        {row('28', 'Total expenses', totalExp, 'qbm-ts-tot')}{row('31', 'Net profit or (loss)', net, 'qbm-ts-net')}
      </tbody></table></div><p className="qb-muted qbm-small">Categories map from your chart of accounts. Click a line to see the accounts in it. For practice only; not tax advice.</p>
    </>
  );
}
QB.view('tax-se', TaxSummary);
ACT.tsopen = function (a) { V.tsOpen[a[0]] = !V.tsOpen[a[0]]; QB.render(); };

/* ═════════ Lending ═════════ */
function avgMonthlySales() { var t = U.today(), r = [U.addMonths(t, -6), t]; return Math.max(0, plTotals(r[0], r[1]).inc / 6); }
function Lending() {
  var avg = avgMonthlySales();
  return (
    <>{head('Lending', UI.feedbackLink())}
      <div className="qbm-lend-offer"><div className="qbm-lend-copy"><span className="qbm-kicker">{ic('lock')}{' QuickBooks Capital'}</span><h2>Get the funds to grow your business</h2>
        <p>Apply in minutes with no impact to your credit score. Loans from $1,000 to $200,000 with terms from 6 to 24 months, and no prepayment fees.</p>
        <div className="qbm-acts">{UI.btn('Check eligibility', { kind: 'primary', act: 'qbm:lendcheck' })}{UI.btn('How it works', { kind: 'secondary', act: 'qbm:lendhow' })}</div></div>
        <div className="qbm-lend-side"><span>Based on your QuickBooks activity</span><b>{money(avg)}</b><em>average monthly sales, last 6 months</em></div></div>
      <h2 className="qbm-sec-title">Financing options</h2><div className="qbm-grid3">
        {[['Term loan', 'A lump sum you pay back in fixed monthly payments.', 'Up to $200,000'], ['Line of credit', 'Draw funds when you need them and pay interest only on what you use.', 'Up to $100,000'], ['Invoice financing', 'Get paid now for invoices your customers will pay later.', 'Up to 90% of open invoices']].map(function (o) {
          return <Fragment key={o[0]}>{card(o[0].toUpperCase(), <><p>{o[1]}</p><div className="qbm-amt">{o[2]}</div><div className="qbm-card-foot"><button type="button" className="qb-link" data-act="qbm:lendcheck">Check eligibility</button></div></>)}</Fragment>;
        })}</div><p className="qb-muted qbm-fine">Practice copy: no application is sent and no credit check is run.</p>
    </>
  );
}
QB.view('lending', Lending);
ACT.lendhow = function () { UI.modal('How QuickBooks Capital works', <ol className="qbm-ol"><li>Check eligibility using the data already in QuickBooks.</li><li>Pick the offer and term that fit your plans.</li><li>Get funds as soon as the next business day, and repay automatically.</li></ol>, { buttons: [['Close', 'primary']] }); };
/* The eligibility dialog: the same markup as UI.modal, but its answer
   takes the form's place and the buttons become one Done (as the plain
   page rewrote them). */
function answerModal(title, body, buttons) {
  var m = addItem('layer', function (m) {
    var click = function (e) {
      if (e.target === m.ov) return m.close();
      if (e.target.closest('[data-close]')) return m.close();
      var b = e.target.closest('[data-mb]');
      if (b) { var fn = buttons[+b.dataset.mb][2]; if (!fn || fn(m.el, m.close, m) !== false) m.close(); }
    };
    return (
      <div className="qb-modal-ov" ref={refs((n) => { if (n) m.ov = n; }, on({ click: click }))}>
        <div className="qb-modal" role="dialog" aria-modal="true" ref={m.ref}>
          <div className="qb-modal-head"><h2>{title}</h2><button type="button" className="qb-x" data-close="" aria-label="Close">{UI.icon('close')}</button></div>
          <div className="qb-modal-body">{body(m)}</div>
          <div className="qb-modal-foot">{m.st.out ? <button key="done" type="button" className="qb-btn qb-btn-primary" data-close="">Done</button> : buttons.map(function (b, i) { return <button key={i} type="button" className={'qb-btn qb-btn-' + (b[1] || 'secondary')} data-mb={i}>{b[0]}</button>; })}</div>
        </div>
      </div>
    );
  });
  m.close = function () { removeItem(m); };
  return m;
}
ACT.lendcheck = function () {
  var m = answerModal('Check your eligibility', function (m) {
    var o = m.st.out;
    if (o) {
      return (
        <div className="qbm-modal-out qbm-lend-result">{o.ok ?
          <>{ic('checkCircle')}<h3>{'You may qualify for up to ' + U.money0(o.max)}</h3><p>{'Estimated from ' + money(o.avg) + ' in average monthly sales over the last 6 months. Final terms depend on a full review.'}</p></> :
          <>{ic('info')}<h3>Not eligible yet</h3><p>Lenders usually look for at least a year in business and steady monthly sales. Keep your books up to date and check again soon.</p></>}
          <p className="qb-muted qbm-small">This is a practice estimate. No application was sent and no credit check was run.</p></div>
      );
    }
    return (
      <div className="qbm-lend-form"><div className="qbm-form">
        {UI.field('How much do you need?', UI.select('need', ['$1,000 - $10,000', '$10,000 - $50,000', '$50,000 - $100,000', '$100,000 - $200,000'], '$1,000 - $10,000'))}
        {UI.field('What is it for?', UI.select('purpose', ['Equipment', 'Inventory', 'Hiring', 'Marketing', 'Cash flow', 'Other'], 'Equipment'))}
        {UI.field('Years in business', UI.select('years', ['Less than 1', '1-2', '3-5', 'More than 5'], '3-5'))}</div></div>
    );
  }, [['Cancel', 'secondary'], ['Check eligibility', 'primary', function (md, close, mm) {
    var avg = avgMonthlySales(), max = Math.max(1000, Math.round(avg * 1.5 / 500) * 500);
    var ok = avg >= 500 && val(md, 'years') !== 'Less than 1';
    mm.st.out = { ok: ok, max: max, avg: avg }; mm.redraw();
    return false;
  }]]);
  return m;
};

/* ═════════ Marketing ═════════ */
function audience() {
  var seen = {}, out = [];
  S.customers.forEach(function (c) {
    if (!c.active || !c.email) return;
    c.email.split(/[,;]\s*/).forEach(function (e) { e = e.trim().toLowerCase(); if (e && !seen[e]) { seen[e] = 1; out.push({ id: c.id, name: S.custName(c.id), email: e, open: L.custBalance(c.id, false) }); } });
  });
  return out;
}
function Marketing() {
  var aud = audience(), owing = aud.filter(function (a) { return a.open > 0.004; }).length;
  var kinds = [['Email campaign', 'Design an email and send it to your customer list.', 'mail'], ['Promotion', 'Offer a discount to bring customers back.', 'tag'], ['Review request', 'Ask happy customers to leave a review.', 'star'], ['New service announcement', 'Tell customers about something new.', 'sparkle']];
  return (
    <>{head('Marketing', <>{UI.feedbackLink()}{UI.btn('Create campaign', { kind: 'primary', act: 'qbm:camp:Email campaign' })}</>)}
      <div className="qbm-mkt-hero"><div><h2>Turn customers into regulars</h2><p>Your QuickBooks customers sync to your email audience automatically, so you can reach the right people with the right message.</p></div>
        <div className="qbm-mkt-aud"><b>{aud.length}</b><span>contacts in your audience</span><em>{owing + ' with open balances · ' + (S.customers.filter(function (c) { return c.active; }).length - aud.length) + ' customers without an email'}</em></div></div>
      <h2 className="qbm-sec-title">Create a campaign</h2><div className="qbm-grid4">{kinds.map(function (k) {
        return <button key={k[0]} type="button" className="qbm-camp-card" data-act={'qbm:camp:' + k[0]}><span className="qbm-camp-ic">{ic(k[2])}</span><b>{k[0]}</b><span>{k[1]}</span></button>;
      })}</div>
      <div className="qbm-grid2">
        {card('CAMPAIGNS', V.campaigns.length ? miniTable([['NAME'], ['AUDIENCE'], ['RECIPIENTS', 1], ['STATUS']], V.campaigns.slice().reverse().map(function (c) { return [c.name, c.audience, String(c.count), <span className={'qbm-tag qbm-tag-' + (c.status === 'Draft' ? 'info' : 'ok')}>{c.status}</span>]; })) : <p className="qb-muted">No campaigns yet. Pick a campaign type above to get started.</p>)}
        {card('AUDIENCE', <>{miniTable([['NAME'], ['EMAIL']], aud.slice(0, 8).map(function (a) { return [a.name, a.email]; }))}{aud.length > 8 ? <div className="qbm-card-foot"><span className="qb-muted">{'and ' + (aud.length - 8) + ' more'}</span><span className="qb-grow"></span><button type="button" className="qb-link" data-act="go:customers">Manage customers</button></div> : null}</>)}
      </div>
    </>
  );
}
QB.view('marketing', Marketing);
ACT.camp = function (a) {
  var kind = a[0] || 'Email campaign', aud = audience();
  var groups = [['all', 'All customers with email', aud.length], ['open', 'Customers with open balances', aud.filter(function (x) { return x.open > 0.004; }).length], ['paid', 'Customers who are paid up', aud.filter(function (x) { return x.open <= 0.004; }).length]];
  UI.modal('New ' + kind.toLowerCase(), <div className="qbm-form">{UI.field('Campaign name', UI.input('name', kind + ' ' + U.fmtDate(U.today(), 'mon')))}
    {UI.field('Audience', UI.select('aud', groups.map(function (g) { return [g[0], g[1] + ' (' + g[2] + ')']; }), 'all'))}
    {UI.field('Subject line', UI.input('subject', kind === 'Promotion' ? '15% off your next visit' : kind === 'Review request' ? 'How did we do?' : 'News from ' + S.company.name))}
    {UI.field('Message', <textarea className="qb-input" name="msg" rows="5" defaultValue={'Hi there,\n\nThanks for choosing ' + S.company.name + '.\n'}></textarea>)}</div>, {
    wide: true,
    buttons: [['Cancel', 'secondary'], ['Save as draft', 'secondary', function (m) { save(m, 'Draft'); }], ['Schedule', 'primary', function (m) { save(m, 'Scheduled'); }]]
  });
  function save(m, status) {
    var g = groups.filter(function (x) { return x[0] === val(m, 'aud'); })[0];
    V.campaigns.push({ name: val(m, 'name') || kind, audience: g[1], count: g[2], status: status, subject: val(m, 'subject') });
    UI.toast(status === 'Draft' ? 'Campaign saved as a draft.' : 'Campaign scheduled (practice only, nothing is sent).');
    QB.render();
  }
};
