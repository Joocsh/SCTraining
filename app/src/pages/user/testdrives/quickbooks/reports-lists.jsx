/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the report lists (was part of
   QuickBooks/qbo-reports.js): Standard reports, Custom reports and
   Management reports. Where the plain page set a region's innerHTML
   again (draw()), that region is drawn anew (a new key).
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useReducer, useRef } from 'react';
import { QB, U, S } from './core.js';
import { UI, now } from './ui.jsx';
import { usePageOn } from './shell.jsx';
import { R, ext, byName, rangeText, META } from './reports-engine.js';
import { vstate, viewOpts, csvOf, download, copyLink, czDefaults, headText, reportRows } from './reports-paper.jsx';

/* ══════════════════ Standard reports ══════════════════ */
var CATS = [
  ['Favorites', null],
  ['Business overview', ['Audit Log', 'Balance Sheet', 'Balance Sheet Comparison', 'Balance Sheet Detail', 'Balance Sheet Summary', 'Statement of Cash Flows', 'Business Snapshot', 'Profit and Loss', 'Profit and Loss by Customer', 'Profit and Loss by Month', 'Profit and Loss by Tag Group', 'Profit and Loss Comparison', 'Profit and Loss Detail', 'Profit and Loss as % of total income', 'Profit and Loss year-to-date comparison', 'Quarterly Profit and Loss Summary']],
  ['Who owes you', ['Accounts receivable aging summary', 'Accounts receivable aging detail', 'Collections Report', 'Customer Balance Summary', 'Customer Balance Detail', 'Invoice List', 'Invoices and Received Payments', 'Open Invoices', 'Statement List', 'Terms List', 'Unbilled charges', 'Unbilled time']],
  ['Inventory', ['Inventory Valuation Detail', 'Inventory Valuation Summary', 'Open Purchase Order Detail', 'Open Purchase Order List', 'Physical Inventory Worksheet', 'Inventory Status']],
  ['Sales and customers', ['Cashflow Payment Transactions', 'Sales by Customer Type Detail', 'Estimates & Progress Invoicing Summary by Customer', 'Customer Contact List', 'Income by Customer Summary', 'Customer Phone List', 'Sales by Customer Summary', 'Sales by Customer Detail', 'Deposit Detail', 'Estimates by Customer', 'Product/Service List', 'Sales by Product/Service Summary', 'Sales by Product/Service Detail', 'Payment Method List', 'Time Activities by Customer Detail', 'Transaction List by Customer', 'Transaction List by Tag Group']],
  ['What you owe', ['Accounts payable aging summary', 'Accounts payable aging detail', 'Bills and Applied Payments', 'Bill Payment List', '1099 Contractor Balance Detail', '1099 Contractor Balance Summary', 'Unpaid Bills', 'Vendor Balance Summary', 'Vendor Balance Detail']],
  ['Sales tax', ['Sales Tax Liability Report', 'Taxable Sales Summary', 'Taxable Sales Detail']],
  ['Employees', ['Employee Contact List', 'Recent/Edited Time Activities', 'Time Activities by Employee Detail']],
  ['For my accountant', ['Account List', 'Recent Automatic Transactions', 'Balance Sheet', 'Balance Sheet Comparison', 'Balance Sheet Detail', 'Balance Sheet Summary', 'Statement of Cash Flows', 'Invalid Journal Transactions', 'General Ledger', 'General Ledger List', 'Journal', 'Recurring Template List', 'Profit and Loss', 'Profit and Loss by Tag Group', 'Profit and Loss Comparison', 'Recent Transactions', 'Reconciliation Reports', 'Trial Balance', 'Adjusted Trial Balance', 'Transaction Detail by Account', 'Transaction List by Date', 'Transaction List with Splits']],
  ['Payroll', ['Employee Contact List', 'Recent/Edited Time Activities', 'Time Activities by Employee Detail'], 'premium'],
  ['Time', ['Timesheet Detail by Employee', 'Time Summary by Pay Type'], 'new']
];
R.CATS = CATS;
var stdUI;
QB.onReset(function () { stdUI = { closed: {}, banner: true, q: '' }; });
function allNames() { var s = {}, out = []; CATS.forEach(function (c) { (c[1] || []).forEach(function (n) { if (!s[n]) { s[n] = 1; out.push(n); } }); }); return out; }
function li(n) {
  var fav = !!S.favorites[n];
  return (
    <li key={n} className="qbr-rep"><a className="qbr-rep-name" href={'#/report' + U.qs({ name: n })}>{n}</a>
      <button type="button" className={'qbr-star' + (fav ? ' on' : '')} data-r-star={n} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}>{UI.icon('star')}</button>
      <button type="button" className="qbr-keb" data-r-keb={n} aria-label="More">{UI.icon('kebab')}</button></li>
  );
}
function StdCards() {
  var q = stdUI.q.trim().toLowerCase();
  var out = CATS.map(function (c) {
    var list = c[1] || Object.keys(S.favorites).filter(function (n) { return S.favorites[n]; }).sort(byName);
    var shown = q ? list.filter(function (n) { return n.toLowerCase().indexOf(q) >= 0; }) : list;
    if (q && !shown.length) return null;
    var closed = !q && stdUI.closed[c[0]];
    var extra = c[2] === 'premium' ? <>{UI.icon('diamond', 'qbr-prem')}<a className="qbr-learn" href="#/payroll-signup">Learn more about QuickBooks Payroll</a></> : c[2] === 'new' ? <span className="qbr-new">NEW</span> : null;
    return (
      <section key={c[0]} className={'qbr-card' + (closed ? ' is-closed' : '')}><div className="qbr-card-h"><button type="button" className="qbr-card-t" data-r-card={c[0]}>{UI.icon(closed ? 'caretRight' : 'caretDown')}<h2>{c[0]}</h2></button>{extra}</div>
        {closed ? null : <div className="qbr-card-b">{shown.length ? <ul className="qbr-grid">{shown.map(li)}</ul> : <p className="qbr-empty">Add a report to Favorites by selecting the star next to its name.</p>}</div>}</section>
    );
  }).filter(Boolean);
  return out.length ? <>{out}</> : <div className="qbr-nores">{'No reports match “' + stdUI.q + '”.'}</div>;
}
function StandardReports() {
  const [, bump] = useReducer((x) => x + 1, 0);
  const ver = useRef(0);
  const find = useRef(null);
  const cards = useRef(null);
  var draw = function () { ver.current++; now(bump); };
  useLayoutEffect(() => {
    var input = find.current.querySelector('[name=qbrFind]');
    UI.combo(input, function () { return allNames().sort(byName).map(function (n) { return { value: n, label: n }; }); }, { onPick: function (v) { stdUI.q = ''; QB.go('report', { name: v }); } });
    input.addEventListener('input', function () { stdUI.q = input.value; draw(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.defaultPrevented) { var f = cards.current.querySelector('.qbr-rep-name'); if (f && stdUI.q) location.hash = f.getAttribute('href'); } });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  usePageOn({
    click: function (e) {
      var b;
      if (e.target.closest('[data-r-ask]')) { QB.assistant(); return; }
      if (e.target.closest('[data-r-banner]')) { stdUI.banner = false; now(bump); return; }
      if ((b = e.target.closest('[data-r-card]'))) { var k = b.dataset.rCard; stdUI.closed[k] = !stdUI.closed[k]; draw(); return; }
      if ((b = e.target.closest('[data-r-star]'))) { var n = b.dataset.rStar; if (S.favorites[n]) delete S.favorites[n]; else S.favorites[n] = true; draw(); return; }
      if ((b = e.target.closest('[data-r-keb]'))) {
        e.stopPropagation();
        var nm = b.dataset.rKeb, list = [['Customize', 'cz'], ['Copy link', 'link']];
        if (S.favorites[nm]) list.push(['Remove from favorites', 'unfav']); else list.push(['Add to favorites', 'fav']);
        UI.menu(b, list, { onPick: function (a) {
          if (a === 'cz') QB.go('report', { name: nm, customize: '1' });
          if (a === 'link') copyLink(location.href.split('#')[0] + '#/report' + U.qs({ name: nm }));
          if (a === 'unfav') { delete S.favorites[nm]; draw(); UI.toast(nm + ' was removed from Favorites.'); }
          if (a === 'fav') { S.favorites[nm] = true; draw(); UI.toast(nm + ' was added to Favorites.'); }
        } });
      }
    }
  });
  return (
    <div className="qbr-std">
      <div className="qbr-std-top"><div className="qbr-find" ref={find}>{UI.comboHtml('qbrFind', stdUI.q, 'Type report name here', { 'aria-label': 'Find a report' })}</div>
        <button type="button" className="qbr-ask" data-r-ask="">{UI.icon('sparkle')}<span>Ask a question</span><em>BETA</em></button></div>
      {stdUI.banner ? <div className="qbr-banner">{UI.icon('reports')}<span>See projected financial performance based on your recent business activity.</span><a href="#/cashflow">View forecast</a><button type="button" className="qb-x" data-r-banner="" aria-label="Close">{UI.icon('close')}</button></div> : null}
      <div className="qbr-cards" ref={cards}><StdCards key={ver.current} /></div></div>
  );
}
QB.view('standardreports', StandardReports, { cls: 'qbr-stdpage' });

/* ══════════════════ Custom reports ══════════════════ */
function CustomReports() {
  const [ver, bump] = useReducer((x) => x + 1, 0);
  var draw = function () { now(bump); };
  function find(id) { return R.custom.filter(function (x) { return x.id === id; })[0]; }
  usePageOn({
    click: function (e) {
      var b;
      if ((b = e.target.closest('[data-r-cedit]'))) { var x = find(b.dataset.rCedit); QB.go('report', ext(ext({}, x.params), { cr: x.id, customize: '1' })); return; }
      if ((b = e.target.closest('[data-r-cmenu]'))) {
        e.stopPropagation();
        var cr = find(b.dataset.rCmenu);
        UI.menu(b, [['Run report', 'run'], ['Export as CSV', 'csv'], ['Delete', 'del']], { onPick: function (a) {
          if (a === 'run') QB.go('report', ext(ext({}, cr.params), { cr: cr.id }));
          if (a === 'csv') { var st = vstate(cr.base + '#' + cr.id), o = viewOpts(ext(ext({}, cr.params), { name: cr.base }), st); download(cr.name, csvOf(R.run(cr.base, o), o, cr.name)); }
          if (a === 'del') UI.confirm('Delete report', 'Delete "' + cr.name + '"? You can\'t undo this.', 'Delete', function () { R.custom.splice(R.custom.indexOf(cr), 1); draw(); UI.toast('Report deleted.'); });
        } });
      }
    }
  });
  if (!R.custom.length) {
    return (
      <Fragment key={ver}>{UI.pageHead('Custom reports')}<div className="qbr-emptystate">{QB.art('docs')}<h2>Save your customized reports here</h2><p>Open any report, change it the way you need it, then select <b>Save As</b>. It shows up in this list so you can run it again any time.</p>{UI.btn('Go to standard reports', { kind: 'primary', act: 'go:standardreports' })}</div></Fragment>
    );
  }
  return (
    <Fragment key={ver}>{UI.pageHead('Custom reports')}{UI.table({ className: 'qbr-tblhost' }, [
      { key: 'name', label: 'NAME', render: function (r) { return <a href={'#/report' + U.qs(ext(ext({}, r.params), { cr: r.id }))} className="qbr-lnk">{r.name}</a>; } },
      { key: 'user', label: 'CREATED BY' },
      { key: 'created', label: 'DATE CREATED', render: function (r) { return U.fmtDate(r.created); } },
      { key: 'period', label: 'REPORT PERIOD' },
      { key: 'base', label: 'REPORT TYPE' },
      { key: 'act', label: 'ACTION', sort: false, align: 'right', render: function (r) { return <span className="qbr-act"><button type="button" className="qbr-lnk" data-r-cedit={r.id}>Edit</button><button type="button" className="qbr-caret" data-r-cmenu={r.id} aria-label="More">{UI.icon('caretDown')}</button></span>; } }
    ], R.custom.map(function (x) { return x; }), {})}</Fragment>
  );
}
QB.view('customreports', CustomReports, { cls: 'qbr-listpage' });

/* ══════════════════ Management reports ══════════════════ */
QB.onReset(function () {
  R.mgmt = [
    { id: 'm1', name: 'Company Overview', by: 'QuickBooks', modified: '', period: 'this-year-to-date', reports: ['Profit and Loss', 'Balance Sheet'] },
    { id: 'm2', name: 'Sales Performance', by: 'QuickBooks', modified: '', period: 'this-year-to-date', reports: ['Profit and Loss', 'Accounts receivable aging summary', 'Sales by Customer Summary'] },
    { id: 'm3', name: 'Expenses Performance', by: 'QuickBooks', modified: '', period: 'this-year-to-date', reports: ['Profit and Loss', 'Accounts payable aging summary', 'Expenses by Vendor Summary'] }
  ];
});
function rangeLabel(k) { return (U.RANGES.filter(function (r) { return r[0] === k; })[0] || ['', 'Custom'])[1]; }
/* a report as the management report prints it: no buttons */
function staticReport(name, o, key) {
  var r = R.run(name, o), st = { collapsed: {}, cz: czDefaults() };
  return (
    <div key={key} className="qbr-doc qbr-mg-rep"><div className="qbr-hdr"><div className="qbr-co">{S.company.name}</div><div className="qbr-ti">{name}</div><div className="qbr-dr">{headText(r, o, META[name] || {})}</div></div>
      <table className="qbr-tbl"><thead><tr>{r.columns.map(function (c, j) { return <th key={j} className={j ? 'ta-r' : 'qbr-c0'}>{c.label}</th>; })}</tr></thead><tbody>{reportRows(r, st, true)}</tbody></table></div>
  );
}
function ManagementReports() {
  const [ver, bump] = useReducer((x) => x + 1, 0);
  var draw = function () { now(bump); };
  function find(id) { return R.mgmt.filter(function (x) { return x.id === id; })[0]; }
  function view(m) {
    var rg = U.range(m.period), o = { from: rg[0], to: rg[1], method: 'accrual' };
    var body = (
      <div className="qbr-mg"><div className="qbr-mg-cover"><div className="qbr-mg-co">{S.company.name}</div><h2>{m.name}</h2><div>{rangeText(o.from, o.to)}</div></div>
        <div className="qbr-mg-toc"><h3>Table of contents</h3><ol>{m.reports.map(function (n, i) { return <li key={i}>{n}</li>; })}</ol></div>
        {m.reports.map(function (n, i) { return staticReport(n, ext({ name: n }, o), i); })}</div>
    );
    UI.modal(m.name, body, { wide: true, cls: 'qbr-mg-modal', buttons: [['Close', 'secondary'], ['Print', 'primary', function () {
      document.body.classList.add('qbr-print-mg');
      setTimeout(function () { window.print(); document.body.classList.remove('qbr-print-mg'); }, 30);
      return false;
    }]] });
  }
  function edit(m) {
    UI.modal('Edit report', <>{UI.field('Report name', <input className="qb-input" name="nm" defaultValue={m.name} />)}<div style={{ height: '12px' }}></div>
      {UI.field('Report period', UI.select('per', U.RANGES.filter(function (r) { return r[0] !== 'all'; }), m.period))}
      <p className="qb-muted" style={{ marginTop: '12px' }}>{'Included reports: ' + m.reports.join(', ')}</p></>, {
      buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (d) {
        var nm = d.querySelector('[name=nm]'); if (!nm.value.trim()) { nm.classList.add('is-err'); return false; }
        m.name = nm.value.trim(); m.period = d.querySelector('[name=per]').value; m.modified = U.today(); m.by = m.by === 'QuickBooks' ? 'Craig Carlson' : m.by;
        draw(); UI.toast('Report saved.');
      }]]
    });
  }
  usePageOn({
    click: function (e) {
      var b;
      if ((b = e.target.closest('[data-r-mview]'))) { view(find(b.dataset.rMview)); return; }
      if ((b = e.target.closest('[data-r-mmenu]'))) {
        e.stopPropagation();
        var m = find(b.dataset.rMmenu), list = [['Edit', 'edit'], ['Copy', 'copy']];
        if (m.copy) list.push(['Delete', 'del']);
        UI.menu(b, list, { onPick: function (a) {
          if (a === 'edit') edit(m);
          if (a === 'copy') { var c = ext(ext({}, m), { id: U.uid('m'), name: m.name + ' - Copy', by: 'Craig Carlson', modified: U.today(), copy: true, reports: m.reports.slice() }); R.mgmt.push(c); draw(); UI.toast('Report copied.'); }
          if (a === 'del') UI.confirm('Delete report', 'Delete "' + m.name + '"? You can\'t undo this.', 'Delete', function () { R.mgmt.splice(R.mgmt.indexOf(m), 1); draw(); });
        } });
      }
    }
  });
  return (
    <Fragment key={ver}>{UI.pageHead('Management reports')}{UI.table({ className: 'qbr-tblhost' }, [
      { key: 'name', label: 'NAME', render: function (r) { return <button type="button" className="qbr-lnk" data-r-mview={r.id}>{r.name}</button>; } },
      { key: 'by', label: 'CREATED BY' },
      { key: 'modified', label: 'LAST MODIFIED', render: function (r) { return r.modified ? U.fmtDate(r.modified) : ''; } },
      { key: 'period', label: 'REPORT PERIOD', render: function (r) { return rangeLabel(r.period); } },
      { key: 'act', label: 'ACTION', sort: false, align: 'right', render: function (r) { return <span className="qbr-act"><button type="button" className="qbr-lnk" data-r-mview={r.id}>View</button><button type="button" className="qbr-caret" data-r-mmenu={r.id} aria-label="More">{UI.icon('caretDown')}</button></span>; } }
    ], R.mgmt.slice(), {})}</Fragment>
  );
}
QB.view('managementreports', ManagementReports, { cls: 'qbr-listpage' });
