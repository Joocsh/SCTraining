/* QuickBooks Online test drive, gear-menu pages: Settings, Manage users,
   Custom form styles, Workers' comp and All lists (was QuickBooks/qbo-more.js, part B). */
import { Fragment, useReducer, useRef } from 'react';
import { QB, U, S } from './core.js';
import { UI, on, refs, now } from './ui.jsx';
import { V, ACT, ic, money, head, changed, empty, err, val } from './more-kit.jsx';

/* ═════════ Settings ═════════ */
var MONTHS = U.MONTHS.slice();
var YN = function (k, label, def) { return { k: k, label: label, type: 'toggle', def: def }; };
var SEC = {
  cinfo: { title: 'Company info', desc: 'This info may be connected to the Business Network or used for billing purposes.', rows: [
    { k: 'name', src: 'c', label: 'Name', req: true }, { k: 'addr', src: 'c', label: 'Address', type: 'addr' }, { k: 'email', src: 'c', label: 'Email', type: 'email' },
    { k: 'phone', src: 'c', label: 'Phone' }, { k: 'website', src: 'c', label: 'Website' },
    { k: 'industry', src: 'c', label: 'Industry', type: 'select', opts: [['', 'None listed'], 'Landscaping services', 'Construction', 'Design services', 'Retail', 'Professional services', 'Other'] }] },
  legal: { title: 'Legal info', desc: 'This is the info your business uses for tax purposes.', rows: [
    { k: 'legalName', src: 'c', label: 'Legal business name' }, { k: 'ein', src: 'c', label: 'EIN / SSN' },
    { k: 'businessType', src: 'c', label: 'Business type', type: 'select', opts: ['Not sure/Other/None', 'Sole proprietor (Form 1040)', 'Partnership or limited liability company (Form 1065)', 'Small business corporation, two or more owners (Form 1120S)', 'Corporation, one or more shareholders (Form 1120)', 'Nonprofit organization (Form 990)'] },
    { k: 'legalAddr', src: 'c', label: 'Legal address', type: 'addr' }] },
  contact: { title: 'Customer contact info', desc: 'This is how customers get in touch with you.', rows: [
    { k: 'custEmail', src: 'c', label: 'Customer email', type: 'email', defFn: function () { return S.company.email; } }, { k: 'custAddr', src: 'c', label: 'Customer address', type: 'addr' }] },
  rpt: { title: 'Report and graph settings', rows: [
    { k: 'reportMethod', label: 'Default accounting method', type: 'select', opts: ['Accrual', 'Cash'], def: 'Accrual' },
    { k: 'reportRange', label: 'Default date range', type: 'select', opts: ['This year to date', 'This month to date', 'This quarter to date', 'Last month', 'Last year'], def: 'This year to date' },
    { k: 'agingMethod', label: 'Aging method', type: 'select', opts: ['Current', 'Report date'], def: 'Current' },
    { k: 'negFormat', label: 'Negative numbers', type: 'select', opts: ['-100', '(100)', '100-'], def: '-100' },
    YN('divide1000', 'Divide by 1000', false), YN('hideZero', 'Hide zero amounts', false)] },
  rpthead: { title: 'Header and footer', rows: [YN('rptCompanyName', 'Show company name', true), YN('rptDatePrepared', 'Show date prepared', true), YN('rptTimePrepared', 'Show time prepared', true), YN('rptBasis', 'Show report basis', true)] },
  lend: { title: 'QuickBooks Capital', desc: 'Get financing offers based on the data in your books.', rows: [YN('lendShare', 'Share my QuickBooks data with lending partners', true), YN('lendOffers', 'Show financing offers in QuickBooks', true)] },
  acct: { title: 'Accounting', rows: [
    { k: 'fiscalMonth', label: 'First month of fiscal year', type: 'select', opts: MONTHS }, { k: 'taxYear', label: 'First month of tax year', type: 'select', opts: ['Same as fiscal year', 'January'] },
    { k: 'method', label: 'Accounting method', type: 'select', opts: ['Accrual', 'Cash'] }, YN('closeBooks', 'Close the books')] },
  coa: { title: 'Chart of accounts', rows: [YN('acctNumbers', 'Enable account numbers'),
    { k: 'discAcct', label: 'Discount account', type: 'select', optsFn: function () { return S.accountsBy(['Income', 'Expenses']).map(function (a) { return S.fullName(a.id); }); }, def: 'Discounts given' },
    { k: 'tipsAcct', label: 'Tips account', type: 'select', optsFn: function () { return [['', 'None listed']].concat(S.accountsBy(['Income', 'Other Current Liabilities']).map(function (a) { return S.fullName(a.id); })); }, def: '' },
    { k: 'billableAcct', label: 'Billable expense income account', type: 'select', optsFn: function () { return S.accountsBy(['Income']).map(function (a) { return S.fullName(a.id); }); }, def: 'Billable Expense Income' }] },
  cats: { title: 'Categories', rows: [YN('classes', 'Track classes'), YN('locations', 'Track locations')] },
  automation: { title: 'Automation', rows: [YN('prefill', 'Pre-fill forms with previously entered content'), YN('autoCredits', 'Automatically apply credits'), YN('autoInvoiceUnbilled', 'Automatically invoice unbilled activity'), YN('autoBillPayments', 'Automatically apply bill payments')] },
  projects: { title: 'Projects', rows: [YN('projects', 'Organize all job-related activity in one place')] },
  currency: { title: 'Currency', rows: [{ k: 'currency', label: 'Home Currency', type: 'note' }, YN('multicurrency', 'Multicurrency')] },
  network: { title: 'Business Network', rows: [YN('network', 'Allow members to find me')] },
  other: { title: 'Other preferences', rows: [
    { k: 'dateFormat', label: 'Date format', type: 'select', opts: ['mm/dd/yyyy', 'dd/mm/yyyy', 'yyyy-mm-dd'] },
    { k: 'numberFormat', label: 'Number format', type: 'select', opts: ['123,456.00', '123.456,00', '123 456,00'] },
    { k: 'customerLabel', label: 'Customer label', type: 'select', opts: ['Customers', 'Clients', 'Donors', 'Guests', 'Members', 'Patients', 'Tenants'] },
    YN('warnDuplicateCheck', 'Warn if duplicate check number is used'), YN('warnDuplicateBill', 'Warn if duplicate bill number is used'),
    { k: 'signOutAfter', label: 'Sign me out if inactive for', type: 'select', opts: ['1 hour', '2 hours', '3 hours'] }] },
  salesform: { title: 'Sales form content', rows: [
    { k: 'preferredTerms', label: 'Preferred invoice terms', type: 'select', opts: U.TERMS }, { k: 'deliveryMethod', label: 'Preferred delivery method', type: 'select', opts: ['Print later', 'Send later', 'None'] },
    YN('shipping', 'Shipping'), { k: 'cfNote', label: 'Custom fields', type: 'note', text: 'Go to Settings > Lists > Custom Fields to add or edit custom fields.', link: 'customfields' },
    YN('customTxnNumbers', 'Custom transaction numbers'), YN('serviceDate', 'Service date'), YN('discount', 'Discount'), YN('deposit', 'Deposit'), YN('tips', 'Accept tips'), YN('tags', 'Tags')] },
  financing: { title: 'Financing', noEdit: true, rows: [{ k: 'affirm', label: 'Customer financing with affirm', type: 'note', text: 'Customers can pay over time, right from your invoices and estimates. You\'re paid in full upfront, minus the transaction fee (2.99%).', linkText: 'See how it works' }] },
  prodsvc: { title: 'Products and services', rows: [YN('showProductColumn', 'Show Product/Service column on sales forms'), YN('showSku', 'Show SKU column'), YN('priceRules', 'Turn on price rules'),
    YN('trackQty', 'Track quantity and price/rate'), YN('trackInventory', 'Track inventory quantity on hand'),
    { k: 'invReceiving', label: 'Inventory receiving method', badge: 'NEW', type: 'select', opts: ['Bills and expenses', 'Item receipts'], def: 'Bills and expenses' }] },
  latefees: { title: 'Late fees', rows: [YN('lateFees', 'Default charge applied to overdue invoices')] },
  invalerts: { title: 'Inventory alerts', rows: [YN('lowStockAlerts', 'Show low stock alerts', true), { k: 'defaultReorder', label: 'Default reorder point for new products', def: '' }] },
  bills: { title: 'Bills and expenses', rows: [YN('itemsOnExpense', 'Show Items table on expense and purchase forms'), YN('tagsOnExpense', 'Show Tags field'), YN('trackByCustomer', 'Track expenses and items by customer'), YN('billable', 'Make expenses and items billable'),
    { k: 'billTerms', label: 'Default bill payment terms', type: 'select', opts: [['', 'None listed']].concat(U.TERMS), def: '' }] },
  po: { title: 'Purchase orders', rows: [YN('usePO', 'Use purchase orders')] },
  msgs: { title: 'Messages', rows: [{ k: 'poMessage', label: 'Default email message sent with purchase orders', def: 'Please find our purchase order attached to this email. Thank you.' }] },
  timesheet: { title: 'Timesheet', rows: [{ k: 'weekStart', label: 'First day of work week', type: 'select', opts: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], def: 'Sunday' },
    YN('serviceRequired', 'Service field required', false), YN('timeBillable', 'Allow time to be billable', true), YN('showRate', 'Show billing rate to users entering time', false)] },
  inbox: { title: 'Receipt and bill forwarding', desc: 'Anyone can autofill multiple receipts or create bills and expenses by sending files to this address.', rows: [
    { k: 'fwd', label: 'Forwarding email', type: 'note', text: 'craigs-design+expenses@assist.intuit.com' }, YN('autoBills', 'Automatically create bills from forwarded files', true), YN('inboxNotify', 'Email me when new files arrive', false)] },
  wallet: { title: 'Wallet', desc: 'Payment methods you use to pay bills and vendors from QuickBooks.', rows: [
    { k: 'walletDefault', label: 'Default payment method', type: 'select', opts: [['', 'None listed'], 'Checking (bank account)', 'Mastercard'], def: '' }, YN('walletAutopay', 'Autopay bills from Wallet', false)] }
};
var TABS = [['company', 'Company', ['cinfo', 'legal', 'contact']], ['usage', 'Usage', []], ['reports', 'Reports', ['rpt', 'rpthead']], ['lending', 'Lending', ['lend']],
  ['accounting', 'Accounting', ['acct', 'coa', 'cats']], ['sales', 'Sales', ['salesform', 'financing', 'prodsvc', 'latefees']], ['inventory', 'Inventory', ['prodsvc', 'invalerts']],
  ['expenses', 'Expenses', ['bills', 'po', 'msgs']], ['time', 'Time', ['timesheet']], ['inbox', 'Inbox', ['inbox']], ['wallet', 'Wallet', ['wallet']],
  ['advanced', 'Advanced', ['acct', 'coa', 'cats', 'automation', 'projects', 'currency', 'network', 'other']]];
function tgt(r) { return r.src === 'c' ? S.company : S.settings; }
function rawVal(r) {
  var o = tgt(r), v = o[r.k];
  if (v === undefined) v = r.defFn ? r.defFn() : r.def;
  if (v === undefined && r.type === 'toggle') v = false;
  return v;
}
function addrOf(r) { var o = tgt(r); return { street: o[r.k + 'Street'] || '', city: o[r.k + 'City'] || '', state: o[r.k + 'State'] || '', zip: o[r.k + 'Zip'] || '' }; }
function txt(v) { return v == null ? '' : String(v); }
function shown(r) {
  if (r.type === 'note') {
    var t = r.text != null ? r.text : rawVal(r);
    return <><span className="qbm-set-note">{txt(t)}</span>{r.link ? <>{' '}<button type="button" className="qb-link" data-act={'go:' + r.link}>Custom fields</button></> : null}{r.linkText ? <div><button type="button" className="qb-link" data-act="qbm:affirm">{r.linkText}</button></div> : null}</>;
  }
  if (r.type === 'toggle') return rawVal(r) ? 'On' : 'Off';
  if (r.type === 'addr') { var a = addrOf(r), s = [a.street, [a.city, a.state].filter(Boolean).join(', '), a.zip].filter(Boolean).join(' '); return s ? s : <span className="qb-muted">None listed</span>; }
  var v = rawVal(r);
  if (r.type === 'select' && Array.isArray(r.opts)) { var hit = r.opts.filter(function (o) { return Array.isArray(o) && String(o[0]) === String(v); })[0]; if (hit) v = hit[1]; }
  return v === '' || v == null || v === 'None listed' ? <span className="qb-muted">None listed</span> : txt(v);
}
function editor(r) {
  var n = 'f_' + r.k;
  if (r.type === 'note') return shown(r);
  if (r.type === 'toggle') return UI.toggle(n, !!rawVal(r));
  if (r.type === 'select') { var opts = r.optsFn ? r.optsFn() : r.opts, v = rawVal(r); if (v && !opts.some(function (o) { return (Array.isArray(o) ? o[0] : o) === v; })) opts = [v].concat(opts); return UI.select(n, opts, v == null ? '' : v); }
  if (r.type === 'addr') { var a = addrOf(r); return <div className="qbm-addr">{UI.input(n + '_street', a.street, { placeholder: 'Street address' })}<div className="qbm-row3">{UI.input(n + '_city', a.city, { placeholder: 'City' })}{UI.input(n + '_state', a.state, { placeholder: 'State' })}{UI.input(n + '_zip', a.zip, { placeholder: 'ZIP code' })}</div></div>; }
  return UI.input(n, rawVal(r) == null ? '' : rawVal(r), r.type === 'email' ? { type: 'email' } : undefined);
}
function secHtml(id, tab) {
  var s = SEC[id], key = tab + ':' + id, editing = V.setEdit === key;
  return (
    <section key={id} className={'qbm-set-card' + (editing ? ' is-edit' : '')} data-sec={id}><div className="qbm-set-card-head"><div><h3>{s.title}</h3>{s.desc ? <p>{s.desc}</p> : null}</div><span className="qb-grow"></span>
      {s.noEdit || editing ? null : <button type="button" className="qb-link qbm-set-edit" data-act={'qbm:setedit:' + key}>{ic('pencil')}Edit</button>}</div>
      <div className="qbm-set-rows">{s.rows.map(function (r) {
        var click = !editing && !s.noEdit && r.type !== 'note';
        return (
          <div key={r.k} className={'qbm-set-row' + (click ? ' is-click' : '')} data-act={click ? 'qbm:setedit:' + key : undefined}><div className="qbm-set-lbl">{r.label}{r.badge ? <>{' '}<span className="qb-badge">{r.badge}</span></> : null}</div><div className="qbm-set-val">{editing ? editor(r) : shown(r)}</div>
            {click ? <div className="qbm-set-pen">{ic('pencil')}</div> : <div></div>}</div>
        );
      })}</div>
      {editing ? <div className="qbm-set-foot">{UI.btn('Cancel', { kind: 'secondary', act: 'qbm:setcancel' })}{UI.btn('Save', { kind: 'primary', act: 'qbm:setsave:' + id })}</div> : null}</section>
  );
}
function usageHtml() {
  var billable = S.users.filter(function (u) { return u.status !== 'Deleted' && ['Reports only', 'Time tracking only'].indexOf(u.role) < 0; }).length;
  var coa = S.accounts.filter(function (a) { return a.active !== false; }).length;
  var cl = (S.settings.classList || []).length + (S.settings.locationList || []).length;
  function bar(label, n, max, note) {
    var pct = Math.min(100, n / max * 100);
    return <div className="qbm-usage-row"><div className="qbm-usage-top"><b>{label}</b><span className="qb-grow"></span><span><b>{n}</b>{' of ' + max}</span></div><div className="qbm-usage-bar"><i style={{ width: pct.toFixed(1) + '%' }} className={pct > 80 ? 'is-hi' : undefined}></i></div><div className="qb-muted qbm-small">{note}</div></div>;
  }
  return (
    <section className="qbm-set-card"><div className="qbm-set-card-head"><div><h3>Usage limits</h3><p>Your plan, QuickBooks Online Plus, includes these limits. Upgrade when you need more room.</p></div></div>
      {bar('Billable users', billable, 5, 'Reports only and time tracking only users don\'t count toward this limit.')}
      {bar('Chart of accounts', coa, 250, 'Active accounts. Inactive accounts don\'t count.')}
      {bar('Classes and locations', cl, 40, 'Classes and locations combined.')}
      <div className="qbm-set-foot"><button type="button" className="qb-link" data-act="go:billing">Upgrade to QuickBooks Online Advanced</button></div></section>
  );
}
function Settings({ params }) {
  var tab = (params.tab || 'company').toLowerCase(), t = TABS.filter(function (x) { return x[0] === tab; })[0] || TABS[0];
  tab = t[0];
  var logo = S.company.logo ? <img src={S.company.logo} alt="Company logo" /> : ic('store');
  var pick = function (e) {
    var f = e.currentTarget, file = f.files[0]; if (!file) return;
    if (file.size > 10 * 1024 * 1024) return UI.toast('Logo must be smaller than 10 MB.', 'err');
    var rd = new FileReader();
    rd.onload = function () { S.company.logo = rd.result; UI.toast('Logo updated.'); changed('settings'); };
    rd.readAsDataURL(file);
  };
  return (
    <div className="qbm-set">
      <header className="qbm-set-head"><h1>Settings</h1><span className="qb-grow"></span>{UI.feedbackLink()}
        <button type="button" className="qb-icon-btn" data-act="shell:help" aria-label="Help">{ic('help')}</button><button type="button" className="qb-icon-btn qbm-set-ai" data-act="shell:chat" aria-label="Assistant">{ic('sparkle')}</button>
        <button type="button" className="qb-icon-btn" data-act="qbm:setclose" aria-label="Close">{ic('close')}</button></header>
      <div className="qbm-set-body"><nav className="qbm-set-tabs">{TABS.map(function (x) { return <button key={x[0]} type="button" className={x[0] === tab ? 'on' : ''} data-act={'go:settings?tab=' + x[0]}>{x[1]}</button>; })}</nav>
        <div className="qbm-set-main">
          {tab === 'company' ? <div className="qbm-logo"><div className="qbm-logo-box">{logo}<label className="qbm-logo-pen" title="Change logo">{ic('pencil')}<input type="file" accept="image/*" hidden data-logo="" ref={on({ change: pick })} /></label></div>{S.company.logo ? <button type="button" className="qb-link qbm-small" data-act="qbm:logodel">Remove logo</button> : null}</div> : null}
          {tab === 'usage' ? usageHtml() : t[2].map(function (id) { return secHtml(id, tab); })}
        </div></div></div>
  );
}
QB.view('settings', Settings);
ACT.setedit = function (a) {
  if (V.setEdit && V.setEdit !== a.join(':')) UI.toast('Save or cancel your other changes first.', 'err');
  else V.setEdit = a.join(':');
  QB.render();
  var c = U.$('.qbm-set-card.is-edit'); if (c) { c.scrollIntoView({ block: 'nearest' }); var i = c.querySelector('input:not([type=checkbox]),select'); if (i) i.focus(); }
};
ACT.setcancel = function () { V.setEdit = null; QB.render(); };
ACT.setclose = function () { V.setEdit = null; QB.go('home'); };
ACT.logodel = function () { delete S.company.logo; changed('settings'); };
ACT.affirm = function () { UI.modal('Customer financing', <><p>When financing is on, customers see a pay-over-time option on invoices and estimates. You get paid in full upfront, and the financing partner collects from the customer.</p><p className="qb-muted">Not available in the test drive.</p></>, { buttons: [['Got it', 'primary']] }); };
ACT.setsave = function (a) {
  var id = a[0], s = SEC[id], c = U.$('.qbm-set-card.is-edit'); if (!c) return;
  var bad = false;
  s.rows.forEach(function (r) {
    if (r.type === 'note') return;
    var n = 'f_' + r.k, inp = c.querySelector('[name="' + n + '"]');
    if (r.req && inp && !err(inp, !inp.value.trim())) bad = true;
    if (r.type === 'email' && inp && inp.value.trim() && !err(inp, !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim()))) bad = true;
  });
  if (bad) return UI.toast('Check the highlighted fields.', 'err');
  var nameChanged = false;
  s.rows.forEach(function (r) {
    if (r.type === 'note') return;
    var o = tgt(r), n = 'f_' + r.k;
    if (r.type === 'addr') {
      ['street', 'city', 'state', 'zip'].forEach(function (part) { var i = c.querySelector('[name="' + n + '_' + part + '"]'); o[r.k + part.charAt(0).toUpperCase() + part.slice(1)] = i ? i.value.trim() : ''; });
      if (r.k === 'addr' && o.addrStreet) { S.company.street = o.addrStreet; S.company.city = o.addrCity; S.company.state = o.addrState; S.company.zip = o.addrZip; }
      return;
    }
    var inp = c.querySelector('[name="' + n + '"]'); if (!inp) return;
    var v = r.type === 'toggle' ? inp.checked : inp.value.trim();
    if (r.k === 'name' && r.src === 'c' && v !== S.company.name) nameChanged = true;
    o[r.k] = v;
  });
  V.setEdit = null;
  UI.toast(nameChanged ? 'Company name updated to ' + S.company.name + '.' : 'Your changes were saved.');
  changed('settings');
};

/* ═════════ Manage users ═════════ */
var ROLES = [
  ['Standard all access', 'Can see and do everything except manage users and company settings.'],
  ['Standard limited', 'Can work with customers, vendors, or both. You choose which.'],
  ['Company admin', 'Can see and do everything, including managing users, settings, and subscriptions.'],
  ['Reports only', 'Can see all reports except payroll and contact info. Doesn\'t count toward your user limit.'],
  ['Time tracking only', 'Can only enter their own time. Doesn\'t count toward your user limit.']
];
function Users() {
  var box;
  if (V.umTab === 'users') {
    var billable = S.users.filter(function (u) { return ['Reports only', 'Time tracking only'].indexOf(u.role) < 0; }).length;
    box = <><p className="qb-muted">{billable + ' of 5 billable users'}</p>{UI.table({ className: 'qbm-tbl' }, [
      { key: 'name', label: 'Name', render: function (u) { return <b>{u.name}</b>; } },
      { key: 'email', label: 'Email' }, { key: 'role', label: 'User type' },
      { key: 'status', label: 'Status', render: function (u) { return <span className={'qbm-tag qbm-tag-' + (u.status === 'Active' ? 'ok' : u.status === 'Invited' ? 'info' : 'warn')}>{u.status}</span>; } },
      { key: 'act', label: 'Action', sort: false, align: 'right', render: function (u) { return u.role === 'Primary admin' ? <span className="qb-muted qbm-small">Primary admin</span> : <span className="qb-act"><button type="button" className="qb-link" data-act={'qbm:user:edit:' + u.id}>Edit</button><button type="button" className="qb-act-caret" data-act={'qbm:user:menu:' + u.id} aria-label="More">{ic('caretDown')}</button></span>; } }
    ], S.users.map(function (u, i) { if (!u.id) u.id = 'u' + i + '_' + Date.now().toString(36); return u; }), {})}</>;
  } else if (!V.firms.length) {
    box = <div className="qbm-tbl">{empty({ art: QB.art('docs'), title: 'Invite your accountant', text: 'Give your accountant access to your books. They\'ll sign in with QuickBooks Online Accountant and won\'t count toward your user limit.', actions: UI.btn('Invite', { kind: 'primary', act: 'qbm:firm' }) })}</div>;
  } else {
    box = UI.table({ className: 'qbm-tbl' }, [{ key: 'email', label: 'Email' }, { key: 'firm', label: 'Firm' }, { key: 'status', label: 'Status' }, { key: 'date', label: 'Invited', render: function (f) { return U.fmtDate(f.date); } }], V.firms, {});
  }
  return (
    <>{head('Manage users', <>{UI.feedbackLink()}{V.umTab === 'users' ? UI.btn('Add user', { kind: 'primary', act: 'qbm:user:new' }) : UI.btn('Invite', { kind: 'primary', act: 'qbm:firm' })}</>)}
      <div className="qb-tabs"><button type="button" className={V.umTab === 'users' ? 'on' : ''} data-act="qbm:umtab:users">Users</button><button type="button" className={V.umTab === 'firms' ? 'on' : ''} data-act="qbm:umtab:firms">Accounting firms</button></div>{box}
    </>
  );
}
QB.view('usermngt', Users);
ACT.umtab = function (a) { V.umTab = a[0]; QB.render(); };
ACT.firm = function () {
  UI.modal('Invite your accountant', <div className="qbm-form">{UI.field('Email *', UI.input('email', '', { type: 'email' }))}{UI.field('First name', UI.input('first', ''))}{UI.field('Last name', UI.input('last', ''))}</div>, {
    buttons: [['Cancel', 'secondary'], ['Invite', 'primary', function (m) {
      var e = val(m, 'email'); if (!err(m.querySelector('[name=email]'), !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))) return false;
      V.firms.push({ id: U.uid('firm'), email: e, firm: (val(m, 'first') + ' ' + val(m, 'last')).trim() || '—', status: 'Invited', date: U.today() });
      UI.toast('Invite saved for ' + e + '. The test drive doesn\'t send email.'); QB.render();
    }]]
  });
};
ACT.user = function (a, el) {
  var u = a[1] ? S.users.filter(function (x) { return x.id === a[1]; })[0] : null;
  if (a[0] === 'menu') return UI.menu(el, (u.status === 'Invited' ? [['Resend invite', 'qbm:user:resend:' + u.id]] : []).concat([[u.status === 'Inactive' ? 'Make active' : 'Make inactive', 'qbm:user:toggle:' + u.id], ['Delete', 'qbm:user:del:' + u.id]]));
  if (a[0] === 'resend') return UI.toast('Invite resent to ' + u.email + ' (practice only).');
  if (a[0] === 'toggle') { u.status = u.status === 'Inactive' ? (u.wasInvited ? 'Invited' : 'Active') : 'Inactive'; return changed('users'); }
  if (a[0] === 'del') return UI.confirm('Delete user?', 'Delete ' + u.name + '? They will lose access to this company.', 'Delete', function () { S.users.splice(S.users.indexOf(u), 1); UI.toast('User deleted.'); changed('users'); });
  var role = u ? u.role : 'Standard all access';
  var d = UI.drawer(u ? 'Edit user' : 'Add a new user', function (d) {
    return (
      <div className="qbm-form">
        <div className="qbm-row2">{UI.field('First name *', UI.input('first', u ? u.first || u.name.split(' ')[0] : ''))}{UI.field('Last name', UI.input('last', u ? u.last || u.name.split(' ').slice(1).join(' ') : ''))}</div>
        {UI.field('Email *', UI.input('email', u ? u.email : '', { type: 'email' }))}
        <h4 className="qbm-sub">User type</h4>{ROLES.map(function (r) {
          return <label key={r[0]} className="qbm-role"><input type="radio" name="role" value={r[0]} defaultChecked={r[0] === role} /><span><b>{r[0]}</b><em>{r[1]}</em></span></label>;
        })}
        <div className="qbm-limited" hidden={d.st.limited ? undefined : true}><span className="qb-label">Access to</span><label className="qbm-chk"><input type="checkbox" name="accCust" defaultChecked={!u || u.accCust !== false} />{' Customers'}</label><label className="qbm-chk"><input type="checkbox" name="accVend" defaultChecked={!!(u && u.accVend)} />{' Vendors'}</label></div>
        <p className="qb-muted qbm-small">We'll save an invite. In the test drive no email is sent.</p></div>
    );
  }, {
    saveLabel: u ? 'Save' : 'Send invite',
    on: { change: function (e) { if (e.target.name === 'role') { d.st.limited = e.target.value === 'Standard limited'; d.redraw(); } } },
    onSave: function (dr) {
      var f = val(dr, 'first'), e = val(dr, 'email'), r = dr.querySelector('[name=role]:checked').value;
      var ok = err(dr.querySelector('[name=first]'), !f) & err(dr.querySelector('[name=email]'), !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
      if (!ok) return false;
      if (S.users.some(function (x) { return x !== u && x.email.toLowerCase() === e.toLowerCase(); })) { UI.toast('A user with that email already exists.', 'err'); return false; }
      var countable = ['Reports only', 'Time tracking only'].indexOf(r) < 0;
      var used = S.users.filter(function (x) { return x !== u && ['Reports only', 'Time tracking only'].indexOf(x.role) < 0; }).length;
      if (countable && used >= 5) { UI.toast('You\'ve reached the 5 billable users on your plan.', 'err'); return false; }
      var o = u || { id: U.uid('usr'), status: 'Invited', wasInvited: true };
      o.first = f; o.last = val(dr, 'last'); o.name = (f + ' ' + o.last).trim(); o.email = e; o.role = r;
      o.accCust = val(dr, 'accCust'); o.accVend = val(dr, 'accVend');
      if (!u) S.users.push(o);
      UI.toast(u ? 'User updated.' : 'Invite saved for ' + o.name + '.');
      changed('users');
    }
  });
  d.st.limited = role === 'Standard limited'; d.redraw();
};

/* ═════════ Custom form styles ═════════ */
var TEMPLATES = [['airy', 'Airy new'], ['classic', 'Airy classic'], ['modern', 'Modern'], ['fresh', 'Fresh'], ['bold', 'Bold'], ['friendly', 'Friendly']];
var SWATCHES = ['#2ca01c', '#0077c5', '#00a6a4', '#6b4fbb', '#d52b1e', '#ff8000', '#e2187a', '#393a3d', '#8d6e63', '#0d3b54'];
var FONTS = ['Helvetica', 'Arial', 'Georgia', 'Times New Roman', 'Courier New', 'Trebuchet MS', 'Verdana'];
function FormStyles() {
  if (V.designer) return <Designer />;
  return (
    <>{head('Custom form styles', <>{UI.feedbackLink()}<button type="button" className="qb-btn qb-btn-primary" data-act="qbm:newstyle"><span>New style</span>{ic('caretDown')}</button></>)}
      <p className="qb-muted">Make your invoices, estimates, and sales receipts look the way you want, then choose a default.</p>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'name', label: 'Name', render: function (s) { return <><span className="qbm-swatch-dot" style={{ background: s.color }}></span><b>{s.name}</b></>; } },
        { key: 'forms', label: 'Form type' },
        { key: 'template', label: 'Template', render: function (s) { return TEMPLATES.filter(function (t) { return t[0] === s.template; })[0][1]; } },
        { key: 'isDefault', label: 'Default', render: function (s) { return s.isDefault ? <span className="qbm-default">{ic('check')}Default</span> : ''; } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (s) { return <span className="qb-act"><button type="button" className="qb-link" data-act={'qbm:style:edit:' + s.id}>Edit</button><button type="button" className="qb-act-caret" data-act={'qbm:style:menu:' + s.id} aria-label="More">{ic('caretDown')}</button></span>; } }
      ], V.styles, {})}
    </>
  );
}
QB.view('customformstyles', FormStyles);
ACT.newstyle = function (a, el) { UI.menu(el, [['Invoice', 'qbm:style:new:Invoices'], ['Estimate', 'qbm:style:new:Estimates'], ['Sales receipt', 'qbm:style:new:Sales receipts']]); };
ACT.style = function (a, el) {
  var s = a[1] ? V.styles.filter(function (x) { return x.id === a[1]; })[0] : null;
  if (a[0] === 'new') { V.designer = { id: null, name: 'New style ' + V.styles.length, forms: a[1], template: 'airy', color: '#2ca01c', font: 'Helvetica', size: '10', logo: true, logoPos: 'left', isDefault: false }; return QB.render(); }
  if (a[0] === 'edit') { V.designer = Object.assign({}, s); return QB.render(); }
  if (a[0] === 'menu') return UI.menu(el, [['Make default', 'qbm:style:default:' + s.id], ['Duplicate', 'qbm:style:dup:' + s.id], { label: 'Delete', act: 'qbm:style:del:' + s.id, disabled: s.isDefault }]);
  if (a[0] === 'default') { V.styles.forEach(function (x) { x.isDefault = x === s; }); S.settings.formStyle = Object.assign({}, s); UI.toast(s.name + ' is now your default style.'); return changed('settings'); }
  if (a[0] === 'dup') { var c = Object.assign({}, s, { id: U.uid('st'), name: s.name + ' (copy)', isDefault: false }); V.styles.push(c); return QB.render(); }
  if (a[0] === 'del') { V.styles.splice(V.styles.indexOf(s), 1); UI.toast('Style deleted.'); return QB.render(); }
};
function preview(d) {
  var cust = S.cust.c_amy, inv = S.txns.filter(function (t) { return t.type === 'Invoice' && t.no === '1021'; })[0];
  var lines = inv ? inv.lines : [], total = inv ? inv.total : 0;
  var title = d.forms === 'Estimates' ? 'ESTIMATE' : d.forms === 'Sales receipts' ? 'SALES RECEIPT' : 'INVOICE';
  var addr = [S.company.street, [S.company.city, S.company.state].filter(Boolean).join(', ') + ' ' + (S.company.zip || '')].filter(function (x) { return x && x.trim(); });
  var logo = d.logo ? <div className={'qbm-pv-logo qbm-pv-logo-' + d.logoPos}>{S.company.logo ? <img src={S.company.logo} alt="" /> : ic('store')}</div> : null;
  return (
    <div className={'qbm-pv qbm-tpl-' + d.template} style={{ '--pv': d.color, fontFamily: d.font + ',sans-serif', fontSize: (+d.size + 2) + 'px' }}>
      <div className="qbm-pv-band"></div><div className="qbm-pv-top">{d.logoPos !== 'right' ? logo : null}<div className="qbm-pv-co"><b>{S.company.name}</b>{addr.map(function (x, i) { return <div key={i}>{x}</div>; })}<div>{S.company.email || ''}</div></div><span className="qb-grow"></span>{d.logoPos === 'right' ? logo : null}</div>
      <h2 className="qbm-pv-title">{title}</h2>
      <div className="qbm-pv-meta"><div><span>BILL TO</span><b>{cust ? cust.first + ' ' + cust.last : ''}</b><div>{cust ? txt(cust.name) : ''}</div><div>{cust ? txt(cust.street) : ''}</div><div>{cust ? cust.city + ', ' + cust.state + ' ' + cust.zip : ''}</div></div>
        <div className="qbm-pv-nums"><div><span>{title === 'INVOICE' ? 'INVOICE #' : 'NO.'}</span><b>1021</b></div><div><span>DATE</span><b>{U.fmtDate(inv ? inv.date : U.today())}</b></div>{title === 'INVOICE' ? <><div><span>DUE DATE</span><b>{U.fmtDate(inv ? inv.due : U.today())}</b></div><div><span>TERMS</span><b>Net 30</b></div></> : null}</div></div>
      <table className="qbm-pv-lines"><thead><tr><th>DATE</th><th>ACTIVITY</th><th className="ta-r">QTY</th><th className="ta-r">RATE</th><th className="ta-r">AMOUNT</th></tr></thead><tbody>
        {lines.map(function (l, i) { var it = S.item[l.item]; return <tr key={i}><td></td><td><b>{it ? it.name : ''}</b><div>{l.desc || ''}</div></td><td className="ta-r">{String(l.qty)}</td><td className="ta-r">{U.num(l.rate)}</td><td className="ta-r">{U.num(l.amount)}</td></tr>; })}
      </tbody></table><div className="qbm-pv-tot"><span>{title === 'INVOICE' ? 'BALANCE DUE' : 'TOTAL'}</span><b>{money(total)}</b></div>
      <div className="qbm-pv-foot">Thank you for your business and have a great day!</div></div>
  );
}
/* The style designer: the panel stays; the template and color marks move in
   place and the preview is drawn anew on every change (as before). */
function Designer() {
  var d = V.designer;
  const [, bump] = useReducer((x) => x + 1, 0);
  const st = useRef(null);
  if (!st.current) st.current = { init: Object.assign({}, d), tpl: d.template, sw: d.color, pv: 0 };
  var s = st.current, i0 = s.init;
  const panel = useRef(null);
  function upd() {
    var p = panel.current;
    d.name = val(p, 'name'); d.logo = p.querySelector('[name=logo]').checked; d.logoPos = val(p, 'logoPos'); d.font = val(p, 'font'); d.size = val(p, 'size');
    s.pv++; now(bump);
  }
  var listen = on({
    input: function (e) { if (e.target.name === 'color') { d.color = e.target.value; s.sw = null; } upd(); },
    change: upd,
    click: function (e) {
      var t = e.target.closest('[data-tpl]'), c = e.target.closest('[data-color]');
      if (t) { d.template = t.dataset.tpl; s.tpl = t.dataset.tpl; upd(); }
      if (c) { d.color = c.dataset.color; s.sw = c.dataset.color; panel.current.querySelector('[name=color]').value = d.color; upd(); }
    }
  });
  return (
    <div className="qbm-des"><div className="qbm-des-head"><button type="button" className="qb-link" data-act="qbm:descancel">{ic('caretLeft')}{' Custom form styles'}</button><span className="qb-grow"></span>{UI.btn('Cancel', { kind: 'secondary', act: 'qbm:descancel' })}{UI.btn('Done', { kind: 'primary', act: 'qbm:dessave' })}</div>
      <div className="qbm-des-body"><aside className="qbm-des-panel" ref={refs(panel, listen)}>
        {UI.field('Style name', UI.input('name', i0.name))}
        <h4 className="qbm-sub">Choose a template</h4><div className="qbm-tpls">{TEMPLATES.map(function (t) { return <button key={t[0]} type="button" className={'qbm-tpl' + (s.tpl === t[0] ? ' on' : '')} data-tpl={t[0]}><span className={'qbm-tpl-thumb qbm-tpl-' + t[0]}><i></i><i></i><i></i></span>{t[1]}</button>; })}</div>
        <h4 className="qbm-sub">Make logo edits</h4><label className="qbm-chk qbm-chk-row">{UI.toggle('logo', i0.logo)}{' Show logo'}</label>
        {UI.field('Logo placement', UI.select('logoPos', [['left', 'Left'], ['center', 'Center'], ['right', 'Right']], i0.logoPos))}
        <h4 className="qbm-sub">Splash on some color</h4><div className="qbm-swatches">{SWATCHES.map(function (c) { return <button key={c} type="button" className={'qbm-sw' + (s.sw === c ? ' on' : '')} data-color={c} style={{ background: c }} aria-label={'Color ' + c}></button>; })}
          <label className="qbm-sw qbm-sw-custom" title="Custom color"><input type="color" name="color" defaultValue={i0.color} /></label></div>
        <h4 className="qbm-sub">Get choosy with your font</h4><div className="qbm-row2">{UI.field('Font', UI.select('font', FONTS, i0.font))}{UI.field('Size', UI.select('size', ['8', '9', '10', '11', '12'], i0.size))}</div>
      </aside><div className="qbm-des-preview"><div className="qbm-des-pvlbl">{'Preview: ' + d.forms.replace(/s$/, '')}</div><div className="qbm-pv-host"><Fragment key={s.pv}>{preview(d)}</Fragment></div></div></div></div>
  );
}
ACT.descancel = function () { V.designer = null; QB.render(); };
ACT.dessave = function () {
  var d = V.designer, n = U.$('.qbm-des-panel [name=name]');
  if (n && !err(n, !n.value.trim())) return UI.toast('Give your style a name.', 'err');
  if (d.id) { var s = V.styles.filter(function (x) { return x.id === d.id; })[0]; Object.assign(s, d); if (s.isDefault) S.settings.formStyle = Object.assign({}, s); }
  else { d.id = U.uid('st'); V.styles.push(d); }
  V.designer = null; UI.toast('Style saved.'); changed('settings');
};

/* ═════════ Workers' comp ═════════ */
function WorkersComp() {
  return (
    <>{head("Workers' comp", UI.feedbackLink())}{UI.hero({
      title: "Protect your team with pay-as-you-go workers' comp",
      lead: 'Premiums are based on your actual payroll, so you pay for what you use instead of a big upfront estimate.',
      body: <ul className="qbm-bul"><li>{ic('check')}No large down payment</li><li>{ic('check')}Payments sync with each payroll you run</li><li>{ic('check')}Fewer surprises at audit time</li></ul>,
      actions: <>{UI.btn('Get a quote', { kind: 'primary', act: 'qbm:wcquote' })}{UI.btn('Learn about Payroll', { kind: 'secondary', act: 'go:payroll-signup' })}</>, art: QB.art('sitting')
    })}</>
  );
}
QB.view('workerscomp', WorkersComp);
ACT.wcquote = function () { UI.modal("Workers' comp quotes", <p>Workers' comp quotes need an active QuickBooks Payroll subscription, which isn't part of the test drive.</p>, { buttons: [['Close', 'secondary'], ['See Payroll plans', 'primary', function () { QB.go('payroll-signup'); }]] }); };

/* ═════════ All lists ═════════ */
function Lists() {
  var L2 = [
    ['Chart of Accounts', 'Displays your accounts. Balance sheet accounts track assets and liabilities, and income and expense accounts categorize your transactions.', 'go:chartofaccounts'],
    ['Recurring Transactions', 'Displays transactions saved for reuse. Schedule them to happen automatically, send reminders, or keep them as templates.', 'go:recurring'],
    ['Products and Services', 'Displays the products and services you sell. Edit descriptions, prices, and quantities on hand.', 'go:items'],
    ['Product Categories', 'Group products and services into categories so they are easy to find and summarize on reports.', 'qbm:listm:cats'],
    ['Payment Methods', 'Displays Cash, Check, and other ways customers pay you, so you can group deposits.', 'qbm:listm:methods'],
    ['Terms', 'Displays the terms that set due dates for payments from customers and to vendors.', 'qbm:listm:terms'],
    ['Attachments', 'Displays all the files you have uploaded.', 'go:attachments'],
    ['Tags', 'Displays your tags and tag groups. Tags let you track transactions however you want.', 'qbm:listm:tags'],
    ['Custom fields', 'Add fields of your own to sales forms, purchase forms, customers, and vendors.', 'go:customfields'],
    ['Rules', 'Rules categorize bank transactions automatically so you review less.', 'go:olbrules']
  ];
  return (
    <>{head('All lists', UI.feedbackLink())}<div className="qbm-lists">{L2.map(function (x) {
      return <div key={x[0]} className="qbm-list-tile"><button type="button" className="qb-link qbm-list-name" data-act={x[2]}>{x[0]}</button><p>{x[1]}</p></div>;
    })}</div></>
  );
}
QB.view('lists', Lists);
ACT.listm = function (a) {
  var kind = a[0], titles = { cats: 'Product categories', methods: 'Payment methods', terms: 'Terms', tags: 'Tags' };
  function items() {
    if (kind === 'cats') { var seen = {}; S.items.forEach(function (i) { if (i.category) i.category.split(':').reduce(function (acc, part) { var k = acc ? acc + ':' + part : part; seen[k] = 1; return k; }, ''); }); (V.extraCats || []).forEach(function (c) { seen[c] = 1; }); return Object.keys(seen).sort(); }
    if (kind === 'methods') return U.METHODS;
    if (kind === 'terms') return U.TERMS;
    return S.tags.map(function (t) { return typeof t === 'string' ? t : t.name; });
  }
  /* the list is drawn anew after each Add */
  var ver = 0;
  function list() {
    var l = items();
    return l.length ? l.map(function (x, i) {
      var c = kind === 'cats' ? S.items.filter(function (it) { return it.category === x; }).length : kind === 'terms' ? U.termsDays(x) + ' days' : '';
      return <div key={i} className="qbm-listm-row" style={{ paddingLeft: (kind === 'cats' ? 8 + (x.split(':').length - 1) * 18 : 8) + 'px' }}><span>{kind === 'cats' ? x.split(':').pop() : x}</span><span className="qb-grow"></span><span className="qb-muted qbm-small">{kind === 'cats' ? c + ' item' + (c === 1 ? '' : 's') : c}</span></div>;
    }) : <p className="qb-muted">Nothing here yet.</p>;
  }
  var m = UI.modal(titles[kind], function () {
    return <><div className="qbm-listm"><Fragment key={ver}>{list()}</Fragment></div><div className="qbm-listm-add">{UI.input('newItem', '', { placeholder: 'Add a new ' + titles[kind].toLowerCase().replace(/s$/, '').replace(/ie$/, 'y') })}{UI.btn('Add', { kind: 'secondary', attrs: { 'data-add': '' } })}</div></>;
  }, {
    buttons: [['Done', 'primary']],
    on: {
      click: function (e) {
        if (!e.target.closest('[data-add]')) return;
        var inp = m.el.querySelector('[name=newItem]'), v = inp.value.trim(); if (!v) return;
        if (items().some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) return UI.toast('That name is already on the list.', 'err');
        if (kind === 'cats') (V.extraCats = V.extraCats || []).push(v);
        else if (kind === 'methods') U.METHODS.push(v);
        else if (kind === 'terms') U.TERMS.push(v);
        else S.tags.push({ id: U.uid('tag'), name: v, group: '' });
        inp.value = ''; ver++; m.redraw(); UI.toast(v + ' added.');
      }
    }
  });
};
