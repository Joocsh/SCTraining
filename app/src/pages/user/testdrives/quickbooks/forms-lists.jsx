/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the list drawers (Customer, Vendor,
   Contractor, Product/Service, Account), as in QuickBooks/qbo-forms.js.
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import {
  QB, U, S, UI, KIT, num, r2, ic, clone, q4, fmtQty, fmtSize, later, assign, acctOpts, selOpts,
  drawing, clearFieldErr, datePickers, fld, inp, area, check, reg
} from './forms-kit.jsx';
import { grid } from './forms-grid.jsx';

/* ───────── drawer helpers ───────── */
function dv(d, n) { var e = d.querySelector('[name="' + n + '"]'); if (!e) return ''; return e.type === 'checkbox' ? e.checked : String(e.value).trim(); }
function dset(d, n, v) { var e = d.querySelector('[name="' + n + '"]'); if (e) { if (e.type === 'checkbox') e.checked = !!v; else e.value = v == null ? '' : v; } }
var DEB = 0;
/* A drawer whose body is drawn by render(); dc holds its errors and grids. */
function drawerForm(title, render, o) {
  var dc = { errs: [], errbar: null, grids: {}, st: {} };
  dc.G = function (slot) { var g = dc.grids[slot], GV = KIT.GridView; return g ? <GV key={g.gid} api={g} /> : null; };
  var d = UI.drawer(title, function () {
    return drawing(dc, function () {
      var b = dc.errbar;
      return <>{b ? <div key={'eb' + b.n} className="qbf-errbar" role="alert">{ic('alert')}<div><b>Something's not quite right</b><ul>{b.msgs.map(function (m, i) { return <li key={i}>{m}</li>; })}</ul></div></div> : null}{render()}</>;
    });
  }, { wide: o.wide, saveLabel: o.saveLabel, onSave: o.onSave });
  dc.d = d;
  dc.redraw = function () { d.redraw(); };
  /* the plain drawer got these classes after it was made */
  (o.cls || ['qbf-drawer']).forEach(function (c) { d.el.classList.add(c); });
  datePickers(d.el);
  d.el.addEventListener('input', function (e) { clearFieldErr(dc, e); });
  d.el.addEventListener('focusout', function (e) { var t = e.target; if (t.classList && t.classList.contains('qbf-money') && String(t.value).trim() !== '') t.value = U.num(num(t.value)); });
  return dc;
}
/* errs: [{ name, msg }]. Returns true when there are errors. */
function drawerErrs(dc, errs) {
  dc.errs = errs.map(function (e) { return { k: 'n:' + e.name, msg: e.msg }; });
  dc.errbar = errs.length ? { n: ++DEB, msgs: errs.map(function (e) { return e.msg; }) } : null;
  dc.redraw();
  if (!errs.length) return false;
  var d = dc.d.el, body = d.querySelector('.qb-drawer-body');
  body.scrollTop = 0;
  var first = d.querySelector('[name="' + errs[0].name + '"]'); if (first) first.focus();
  return true;
}
function sect(title, inner, open) {
  return <details className="qbf-dsec" open={open !== false ? true : undefined}><summary>{ic('caretDown', 'qbf-dsec-caret')}<span>{title}</span></summary><div className="qbf-dsec-b">{inner}</div></details>;
}
function fi(lbl, name, v, attrs, cls) { return fld(lbl, inp(name, v, cls || '', attrs), ''); }
function nameTaken(name, exceptId) {
  var n = String(name).trim().toLowerCase();
  return S.customers.some(function (c) { return c.id !== exceptId && c.name.toLowerCase() === n && !c.parent; }) ||
    S.vendors.some(function (v) { return v.id !== exceptId && v.name.toLowerCase() === n; }) ||
    (S.employees || []).some(function (e) { return e.id !== exceptId && String(e.name).toLowerCase() === n; });
}
var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function emailsOk(s) { return !s || s.split(/[,;]\s*/).filter(Boolean).every(function (x) { return EMAIL_RE.test(x.trim()); }); }
function addCustomer(o) {
  var name = String(o.name || '').trim(); if (!name) return null;
  if (nameTaken(name)) { UI.toast('Another customer, vendor or employee is already using this name.', 'err'); return null; }
  var c = assign({ id: U.uid('c'), name: name, company: '', parent: null, phone: '', email: '', street: '', city: '', state: '', zip: '', first: '', last: '', active: true, notes: '', terms: S.settings.preferredTerms || 'Net 30', taxable: true, type: '' }, o);
  c.name = name;
  S.customers.push(c); S.cust[c.id] = c; S.changed('customer');
  return c;
}
function addVendor(o) {
  var name = String(o.name || '').trim(); if (!name) return null;
  if (nameTaken(name)) { UI.toast('Another customer, vendor or employee is already using this name.', 'err'); return null; }
  var v = assign({ id: U.uid('v'), name: name, company: '', phone: '', email: '', street: '', city: '', state: '', zip: '', track1099: false, active: true, terms: 'Net 30', notes: '' }, o);
  v.name = name;
  S.vendors.push(v); S.vend[v.id] = v; S.changed('vendor');
  return v;
}
KIT.addCustomer = addCustomer;
KIT.addVendor = addVendor;
function nameBlock(o, kind) {
  return (
    <><div className="qbf-dgrid5">{fi('Title', 'title', o.title)}{fi('First name', 'first', o.first)}{fi('Middle name', 'middle', o.middle)}{fi('Last name', 'last', o.last)}{fi('Suffix', 'suffix', o.suffix)}</div>
      <div className="qbf-dgrid2">{fi('Company name', 'company', o.company)}{fi(kind + ' display name *', 'display', o.name)}</div>
      <div className="qbf-dgrid2">{fi('Email', 'email', o.email, { type: 'email' })}{fi('Phone number', 'phone', o.phone, { type: 'tel' })}
        {fi('Cc', 'cc', o.cc)}{fi('Bcc', 'bcc', o.bcc)}{fi('Mobile number', 'mobile', o.mobile, { type: 'tel' })}{fi('Fax', 'fax', o.fax)}
        {fi('Other', 'other', o.other)}{fi('Website', 'website', o.website)}</div>{fi('Name to print on checks', 'printname', o.printName || o.name)}</>
  );
}
function addrBlock(o, prefix, lbl) {
  return (
    <div className="qbf-daddr"><b>{lbl}</b>{fi('Street address 1', prefix + 'street', o.street)}{fi('Street address 2', prefix + 'street2', o.street2)}
      <div className="qbf-dgrid2">{fi('City', prefix + 'city', o.city)}{fi('State', prefix + 'state', o.state)}{fi('ZIP code', prefix + 'zip', o.zip)}{fi('Country', prefix + 'country', o.country || 'United States')}</div></div>
  );
}
/* Display name follows the name fields until you type one yourself. */
function autoDisplay(d, c0) {
  var touched = !!c0;
  var disp = d.querySelector('[name=display]');
  disp.addEventListener('input', function () { touched = true; });
  ['title', 'first', 'middle', 'last', 'suffix', 'company'].forEach(function (n) {
    d.querySelector('[name=' + n + ']').addEventListener('input', function () {
      if (touched) return;
      var full = [dv(d, 'title'), dv(d, 'first'), dv(d, 'middle'), dv(d, 'last'), dv(d, 'suffix')].filter(Boolean).join(' ');
      disp.value = full || dv(d, 'company');
      var pn = d.querySelector('[name=printname]'); if (pn) pn.value = disp.value;
    });
  });
}

/* ───────── Customer ───────── */
reg('Customer', function (opts) {
  var c0 = opts.customer || null, o = c0 || { name: opts.name || '' };
  var types = [];
  S.customers.forEach(function (c) { if (c.type && types.indexOf(c.type) < 0) types.push(c.type); });
  var parents = S.customers.filter(function (c) { return c.active && !c.parent && (!c0 || c.id !== c0.id); }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  var att = c0 && c0.attachments ? c0.attachments.slice() : [];
  var ui = { sub: !!o.parent, ship: o.shipSame === false };
  function body() {
    return (
      <div className="qbf-drawer-form">
        {sect('Name and contact', <>{nameBlock(o, 'Customer')}
          <div className="qbf-subcust">{check('issub', !!o.parent, 'Is a sub-customer')}
            <div className="qbf-subrow" hidden={ui.sub ? undefined : true}>{fld('Sub-customer of', UI.select('parent', [['', 'Select parent customer']].concat(parents.map(function (p) { return [p.id, p.name]; })), o.parent || ''))}
              <div className="qbf-radios"><label><input type="radio" name="billwith" value="parent" defaultChecked={!!o.billParent} /> Bill parent customer</label><label><input type="radio" name="billwith" value="self" defaultChecked={!o.billParent} /> Bill this customer</label></div></div></div></>)}
        {sect('Addresses', <>{addrBlock(o, 'b', 'Billing address')}{check('same', o.shipSame !== false, 'Same as billing address')}<div className="qbf-ship" hidden={ui.ship ? undefined : true}>{addrBlock(o.ship || {}, 's', 'Shipping address')}</div></>)}
        {sect('Notes and attachments', <>{fld('Notes', area('notes', o.notes, 3))}<label className="qbf-drop qbf-drop-d"><input type="file" hidden multiple data-dattach="" /><span className="qb-link">Add attachment</span><span className="qbf-muted">Max file size: 20 MB</span></label>
          <div className="qbf-dattach-list">{att.map(function (a, i) { return <div key={i} className="qbf-att">{ic('attach')}<span>{a.name}</span><em>{fmtSize(a.size || 0)}</em></div>; })}</div></>)}
        {sect('Payments', <div className="qbf-dgrid2">{fld('Primary payment method', UI.select('paymethod', [['', 'Select a payment method']].concat(U.METHODS), o.payMethod || ''))}
          {fld('Terms', UI.select('terms', U.TERMS, o.terms || S.settings.preferredTerms || 'Net 30'))}
          {fld('Sales form delivery options', UI.select('delivery', ['Use company default', 'Print later', 'Send later', 'None'], o.delivery || 'Use company default'))}
          {fld('Language to use when you send invoices', UI.select('lang', ['English', 'Spanish', 'French', 'Italian', 'Chinese (traditional)', 'Portuguese (Brazil)'], o.lang || 'English'))}</div>, !!c0)}
        {sect('Additional info', <div className="qbf-dgrid2">{fld('Customer type', UI.select('ctype', [['', 'Select customer type']].concat(types), o.type || ''))}
          <div className="qb-field"><span className="qb-label">Sales tax</span>{check('exempt', o.taxable === false, 'This customer is tax exempt')}</div>
          {c0 ? null : <>{fi('Opening balance', 'opening', '', { inputMode: 'decimal' }, 'qbf-money')}{fld('As of', UI.dateInput('asof', U.today()))}</>}</div>, !!c0)}</div>
    );
  }
  var dc = drawerForm(c0 ? 'Edit customer' : 'New customer', body, { wide: true, onSave: function (dd) { return save(dd); } });
  var d = dc.d.el;
  autoDisplay(d, c0);
  d.querySelector('[data-dattach]').addEventListener('change', function (e) { [].slice.call(e.target.files).forEach(function (x) { att.push({ name: x.name, size: x.size }); }); dc.redraw(); });
  d.querySelector('[name=issub]').addEventListener('change', function () { ui.sub = !!dv(d, 'issub'); dc.redraw(); });
  d.querySelector('[name=same]').addEventListener('change', function () { ui.ship = !dv(d, 'same'); dc.redraw(); });
  d.querySelector('[name=parent]').addEventListener('change', function () {
    var p = S.cust[dv(d, 'parent')]; if (!p || dv(d, 'bstreet')) return;
    dset(d, 'bstreet', p.street); dset(d, 'bcity', p.city); dset(d, 'bstate', p.state); dset(d, 'bzip', p.zip); if (!dv(d, 'company')) dset(d, 'company', p.company || p.name);
  });
  function save(dd) {
    var name = dv(dd, 'display'), errs = [], parent = dv(dd, 'issub') ? dv(dd, 'parent') : null;
    if (!name) errs.push({ name: 'display', msg: 'Enter a customer display name' });
    else if (parent ? S.customers.some(function (c) { return c.parent === parent && c.name.toLowerCase() === name.toLowerCase() && (!c0 || c.id !== c0.id); }) : nameTaken(name, c0 && c0.id)) errs.push({ name: 'display', msg: 'Another customer, vendor or employee is already using this name. Please use a different name.' });
    if (dv(dd, 'issub') && !parent) errs.push({ name: 'parent', msg: 'Select a parent customer' });
    ['email', 'cc', 'bcc'].forEach(function (n) { if (!emailsOk(dv(dd, n))) errs.push({ name: n, msg: 'Enter a valid email address' }); });
    if (!c0 && dv(dd, 'opening') && !U.parseDate(dv(dd, 'asof'))) errs.push({ name: 'asof', msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (drawerErrs(dc, errs)) return false;
    var rec = {
      name: name, company: dv(dd, 'company'), parent: parent || null, billParent: !!parent && (dd.querySelector('[name=billwith]:checked') || {}).value === 'parent',
      title: dv(dd, 'title'), first: dv(dd, 'first'), middle: dv(dd, 'middle'), last: dv(dd, 'last'), suffix: dv(dd, 'suffix'),
      email: dv(dd, 'email'), phone: dv(dd, 'phone'), cc: dv(dd, 'cc'), bcc: dv(dd, 'bcc'), mobile: dv(dd, 'mobile'), fax: dv(dd, 'fax'), other: dv(dd, 'other'), website: dv(dd, 'website'), printName: dv(dd, 'printname'),
      street: dv(dd, 'bstreet'), street2: dv(dd, 'bstreet2'), city: dv(dd, 'bcity'), state: dv(dd, 'bstate'), zip: dv(dd, 'bzip'), country: dv(dd, 'bcountry'),
      shipSame: !!dv(dd, 'same'), ship: dv(dd, 'same') ? null : { street: dv(dd, 'sstreet'), street2: dv(dd, 'sstreet2'), city: dv(dd, 'scity'), state: dv(dd, 'sstate'), zip: dv(dd, 'szip'), country: dv(dd, 'scountry') },
      notes: dv(dd, 'notes'), payMethod: dv(dd, 'paymethod'), terms: dv(dd, 'terms'), delivery: dv(dd, 'delivery'), lang: dv(dd, 'lang'), type: dv(dd, 'ctype'), taxable: !dv(dd, 'exempt'), attachments: att
    };
    var c;
    if (c0) { c = assign(c0, rec); S.changed('customer'); }
    else {
      c = assign({ id: U.uid('c'), active: true }, rec);
      S.customers.push(c); S.cust[c.id] = c;
      var ob = r2(num(dv(dd, 'opening')));
      if (ob) S.add({ type: 'Invoice', no: '', date: U.parseDate(dv(dd, 'asof')), due: U.parseDate(dv(dd, 'asof')), terms: 'Due on receipt', cust: c.id, memo: 'Opening Balance', taxRate: 0, lines: [{ item: '', acct: 'a_obe', desc: 'Opening Balance', qty: 1, rate: ob, amount: ob, taxable: false }], subtotal: ob, total: ob, tax: 0, discount: 0 }, true);
      S.changed('customer');
    }
    UI.toast(c.name + (c0 ? ' updated' : ' saved'));
    if (opts.onSaved) later(function () { opts.onSaved(c); });
    return true;
  }
  later(function () { var e = d.querySelector(c0 ? '[name=display]' : '[name=first]'); if (e) e.focus(); });
  return d;
});

/* ───────── Vendor ───────── */
reg('Vendor', function (opts) {
  var v0 = (opts.vendor && S.vend[opts.vendor]) || null, o = v0 || { name: opts.name || '' };
  function body() {
    return (
      <div className="qbf-drawer-form">
        {sect('Name and contact', nameBlock(o, 'Vendor'))}
        {sect('Address', addrBlock(o, 'b', 'Address'))}
        {sect('Notes and attachments', fld('Notes', area('notes', o.notes, 3)))}
        {sect('Additional info', <div className="qbf-dgrid2">{fi('Business ID No. / Social Security No.', 'taxid', o.taxId)}
          <div className="qb-field"><span className="qb-label">1099 tracking</span>{check('t1099', o.track1099, 'Track payments for 1099')}</div>
          {fi('Billing rate (/hr)', 'rate', o.billRate ? U.num(o.billRate) : '', { inputMode: 'decimal' }, 'qbf-money')}
          {fld('Terms', UI.select('terms', U.TERMS, o.terms || 'Net 30'))}{fi('Account no.', 'acctno', o.acctNo)}
          {fld('Default expense category', UI.select('defcat', [['', 'Choose a category']].concat(acctOpts(['Expenses', 'Cost of Goods Sold', 'Other Expense'])), o.defCat || ''))}
          {v0 ? null : <>{fi('Opening balance', 'opening', '', { inputMode: 'decimal' }, 'qbf-money')}{fld('As of', UI.dateInput('asof', U.today()))}</>}</div>)}</div>
    );
  }
  var dc = drawerForm(v0 ? 'Edit vendor' : 'New vendor', body, { wide: true, onSave: function (dd) { return save(dd); } });
  var d = dc.d.el;
  autoDisplay(d, v0);
  function save(dd) {
    var name = dv(dd, 'display'), errs = [];
    if (!name) errs.push({ name: 'display', msg: 'Enter a vendor display name' });
    else if (nameTaken(name, v0 && v0.id)) errs.push({ name: 'display', msg: 'Another customer, vendor or employee is already using this name. Please use a different name.' });
    ['email', 'cc', 'bcc'].forEach(function (n) { if (!emailsOk(dv(dd, n))) errs.push({ name: n, msg: 'Enter a valid email address' }); });
    if (!v0 && dv(dd, 'opening') && !U.parseDate(dv(dd, 'asof'))) errs.push({ name: 'asof', msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (drawerErrs(dc, errs)) return false;
    var rec = {
      name: name, company: dv(dd, 'company'), title: dv(dd, 'title'), first: dv(dd, 'first'), middle: dv(dd, 'middle'), last: dv(dd, 'last'), suffix: dv(dd, 'suffix'),
      email: dv(dd, 'email'), phone: dv(dd, 'phone'), cc: dv(dd, 'cc'), bcc: dv(dd, 'bcc'), mobile: dv(dd, 'mobile'), fax: dv(dd, 'fax'), other: dv(dd, 'other'), website: dv(dd, 'website'), printName: dv(dd, 'printname'),
      street: dv(dd, 'bstreet'), street2: dv(dd, 'bstreet2'), city: dv(dd, 'bcity'), state: dv(dd, 'bstate'), zip: dv(dd, 'bzip'), country: dv(dd, 'bcountry'),
      notes: dv(dd, 'notes'), taxId: dv(dd, 'taxid'), track1099: !!dv(dd, 't1099'), billRate: num(dv(dd, 'rate')), terms: dv(dd, 'terms'), acctNo: dv(dd, 'acctno'), defCat: dv(dd, 'defcat')
    };
    var v;
    if (v0) { v = assign(v0, rec); S.changed('vendor'); }
    else {
      v = assign({ id: U.uid('v'), active: true }, rec);
      S.vendors.push(v); S.vend[v.id] = v;
      var ob = r2(num(dv(dd, 'opening')));
      if (ob) { var dt = U.parseDate(dv(dd, 'asof')); S.add({ type: 'Bill', no: '', date: dt, due: dt, terms: 'Due on receipt', payee: v.id, memo: 'Opening Balance', total: ob, lines: [{ acct: 'a_obe', amount: ob, desc: 'Opening Balance' }] }, true); }
      S.changed('vendor');
    }
    UI.toast(v.name + (v0 ? ' updated' : ' saved'));
    if (opts.onSaved) later(function () { opts.onSaved(v); });
    return true;
  }
  later(function () { var e = d.querySelector(v0 ? '[name=display]' : '[name=first]'); if (e) e.focus(); });
  return d;
});

/* ───────── Contractor ───────── */
reg('Contractor', function (opts) {
  function body() {
    return (
      <div className="qbf-drawer-form"><p className="qb-muted">Add a contractor to track payments for 1099s. They show up on your vendor list too.</p>
        <div className="qbf-radios"><label><input type="radio" name="ctype" value="ind" defaultChecked /> Individual</label><label><input type="radio" name="ctype" value="biz" /> Business</label></div>
        {fi('Contractor\'s name *', 'cname', opts.name || '')}{fi('Email', 'cemail', '', { type: 'email' })}
        {check('w9', true, 'Invite this contractor to fill out their W-9 and enter their info')}
        <p className="qbf-muted">We'll email them a secure link. In this practice company no email is sent.</p></div>
    );
  }
  var dc = drawerForm('Add a contractor', body, { onSave: function (dd) {
    var name = dv(dd, 'cname'), email = dv(dd, 'cemail'), errs = [];
    if (!name) errs.push({ name: 'cname', msg: 'Enter the contractor\'s name' });
    else if (nameTaken(name)) errs.push({ name: 'cname', msg: 'Another customer, vendor or employee is already using this name. Please use a different name.' });
    if (!emailsOk(email)) errs.push({ name: 'cemail', msg: 'Enter a valid email address' });
    if (dv(dd, 'w9') && !email) errs.push({ name: 'cemail', msg: 'Enter an email address to send the W-9 invite' });
    if (drawerErrs(dc, errs)) return false;
    var biz = (dd.querySelector('[name=ctype]:checked') || {}).value === 'biz';
    var v = { id: U.uid('v'), name: name, company: biz ? name : '', email: email, phone: '', street: '', city: '', state: '', zip: '', track1099: true, active: true, terms: 'Net 30', notes: '', contractor: true };
    S.vendors.push(v); S.vend[v.id] = v;
    S.contractors.push({ name: name, email: email, w9: dv(dd, 'w9') ? 'Requested' : 'Not requested', paid: 0, vendor: v.id });
    S.changed('contractor');
    UI.toast(dv(dd, 'w9') ? 'Contractor added. W-9 invite ready to send.' : 'Contractor added');
    if (opts.onSaved) later(function () { opts.onSaved(v); });
    return true;
  } });
  return dc.d.el;
});

/* ───────── Product/Service: choose a type, then fill in the details. ───────── */
var ITEM_TYPES = [
  ['Inventory', 'Products you buy and/or sell and that you track quantities of.', 'box'],
  ['Non-inventory', 'Products you buy and/or sell but don\'t need to (or can\'t) track quantities of, for example, nuts and bolts used in an installation.', 'tag'],
  ['Service', 'Services that you provide to customers, for example, landscaping or tax preparation services.', 'users'],
  ['Bundle', 'A collection of products and/or services that you sell together, for example, a gift basket of fruit, cheese, and wine.', 'copy']
];
reg('Product/Service', function (opts) {
  var it0 = (opts.item && S.item[opts.item]) || null, st = { type: it0 ? it0.type : opts.type || '', bundle: [] };
  var cats = [];
  S.items.forEach(function (i) { if (i.category && cats.indexOf(i.category) < 0) cats.push(i.category); });
  cats.sort();
  var ui = { form: false, ver: 0, sells: true, buys: false };
  var dc;
  function pickerView() {
    return (
      <div className="qbf-itypes">{ITEM_TYPES.map(function (t) {
        return <button key={t[0]} type="button" className="qbf-itype" data-itype={t[0]}><span className="qbf-itype-ic">{ic(t[2])}</span><span><b>{t[0]}</b><em>{t[1]}</em></span>{ic('caretRight', 'qbf-itype-go')}</button>;
      })}</div>
    );
  }
  function formView() {
    var o = it0 || { name: opts.name || '', taxable: true }, ty = st.type, inv = ty === 'Inventory', bun = ty === 'Bundle';
    var incomeDef = inv ? 'a_sop' : 'a_serv', expDef = inv ? 'a_cogs' : 'a_purch';
    var noun = ty === 'Service' ? 'service' : 'product';
    var img = st.img || o.img;
    var head = <div className="qbf-ihead"><span className="qbf-itype-ic">{ic((ITEM_TYPES.filter(function (t) { return t[0] === ty; })[0] || [])[2] || 'tag')}</span><b>{ty}</b>{it0 ? null : <button type="button" className="qb-link" data-ichange="">Change type</button>}</div>;
    var top = (
      <div className="qbf-dgrid-img"><div>{fi('Name *', 'iname', o.name)}{fi('SKU', 'isku', o.sku)}
        {fld('Category', UI.select('icat', [['', 'Choose a category']].concat(cats).concat([['__new', '+ Add new']]), o.category || ''))}</div>
        <label className="qbf-iimg"><input type="file" accept="image/*" hidden data-iimg="" /><span data-iimgv=""><Fragment key={img || ''}>{img ? <img src={img} alt="" /> : <>{ic('camera')}<em>Add image</em></>}</Fragment></span></label></div>
    );
    return (
      <div className="qbf-drawer-form">{head}{top}
        {inv ? <div className="qbf-dgrid2">{it0 ? fld('Quantity on hand', <span className="qbf-inline">{inp('iqty', fmtQty(o.qty), '', { readOnly: true })}<button type="button" className="qb-link" data-iadj="">Adjust quantity</button></span>) : <>{fi('Initial quantity on hand *', 'iqty', '', { inputMode: 'decimal' })}{fld('As of date *', UI.dateInput('iasof', U.today()))}</>}
          {fi('Reorder point', 'ireorder', o.reorder != null ? o.reorder : '', { inputMode: 'decimal' })}
          {fld('Inventory asset account', UI.select('iinvacct', acctOpts(['Other Current Assets']), o.invAcct || 'a_inv'))}</div> : null}
        {bun ? <>{fld('Description', area('idesc', o.desc, 3))}{check('ishowcomp', o.showComponents, 'Display bundle components when printing or sending transactions')}
          <h4 className="qbf-dsub">Products/services included in the bundle</h4><div className="qbf-bundle-host">{dc.G('bundle')}</div><div className="qb-lines-acts"><button type="button" className="qb-btn" data-ibadd="">Add lines</button></div></> : <>
          <h4 className="qbf-dsub">Sales information</h4>{inv ? null : check('isells', ui.sells0, 'I sell this ' + noun + ' to my customers.')}
          <div className="qbf-isales" hidden={ui.sells ? undefined : true}>{fld('Description', area('idesc', o.desc, 3, 'Description on sales forms'))}
            <div className="qbf-dgrid2">{fi('Sales price/rate', 'iprice', o.price ? U.num(o.price) : '', { inputMode: 'decimal' }, 'qbf-money')}
              {fld('Income account', UI.select('iincome', acctOpts(['Income', 'Other Income']), o.incomeAcct || incomeDef))}</div>
            {check('itax', o.taxable !== false, 'Taxable. Charge sales tax on this ' + noun)}</div>
          <h4 className="qbf-dsub">Purchasing information</h4>{inv ? null : check('ibuys', ui.buys0, 'I purchase this ' + noun + ' from a vendor.')}
          <div className="qbf-ibuy" hidden={ui.buys ? undefined : true}>{fld('Description on purchase forms', area('ipdesc', o.purchDesc, 2))}
            <div className="qbf-dgrid2">{fi('Cost', 'icost', o.cost ? U.num(o.cost) : '', { inputMode: 'decimal' }, 'qbf-money')}
              {fld('Expense account', UI.select('iexp', acctOpts(['Cost of Goods Sold', 'Expenses', 'Other Expense']), o.expenseAcct || expDef))}
              {fld('Preferred vendor', UI.select('ivendor', [['', 'Select a preferred vendor']].concat(S.vendors.filter(function (v) { return v.active; }).map(function (v) { return [v.id, v.name]; })), o.vendor || ''))}</div></div></>}</div>
    );
  }
  function body() { return <Fragment key={ui.ver}>{ui.form ? formView() : pickerView()}</Fragment>; }
  dc = drawerForm('Product/Service information', body, { wide: true, saveLabel: 'Save and close', cls: ['qbf-drawer', 'qbf-item-drawer'], onSave: function (dd) { return save(dd); } });
  var d = dc.d.el, bodyEl = d.querySelector('.qb-drawer-body'), saveBtn = d.querySelector('[data-save]');
  function show(isForm) { dc.errs = []; dc.errbar = null; dc.grids = {}; ui.form = isForm; ui.ver++; }
  function picker() {
    /* the save button is drawn by UI.drawer: the plain page hid it here */
    saveBtn.hidden = true;
    show(false); dc.redraw();
  }
  function form() {
    saveBtn.hidden = false;
    var o = it0 || {}, ty = st.type, inv = ty === 'Inventory';
    ui.sells0 = it0 ? o.sells !== false : true; ui.buys0 = inv || (it0 ? !!(o.cost || o.expenseAcct) : false);
    ui.sells = ui.sells0; ui.buys = ui.buys0;
    show(true);
    if (ty === 'Bundle') {
      st.bundle = it0 && it0.bundle ? clone(it0.bundle) : [];
      while (st.bundle.length < 2) st.bundle.push({ item: '', qty: '' });
      st.bg = grid(dc, 'bundle', {
        lines: st.bundle, blank: function () { return { item: '', qty: '' }; }, min: 2, drag: false, cls: 'is-case',
        cols: [{ key: 'item', label: 'Product/service', kind: 'combo', addNew: false, list: function () { return QB.lists.items().filter(function (x) { return S.item[x.value].type !== 'Bundle' && (!it0 || x.value !== it0.id); }); }, pick: function (l) { if (l.qty === '') l.qty = 1; } },
          { key: 'qty', label: 'Qty', kind: 'num', width: '90px' }]
      });
    }
    dc.redraw();
    var sc = bodyEl.querySelector('[name=isells]'); if (sc) sc.addEventListener('change', function () { ui.sells = sc.checked; dc.redraw(); });
    var bc = bodyEl.querySelector('[name=ibuys]'); if (bc) bc.addEventListener('change', function () { ui.buys = bc.checked; dc.redraw(); });
    var cs = bodyEl.querySelector('[name=icat]');
    cs.addEventListener('change', function () {
      if (cs.value !== '__new') return;
      var n = (window.prompt ? window.prompt('Name of the new category') : '') || '';
      n = n.trim();
      if (n) { cats.push(n); dc.redraw(); cs.value = n; } else cs.value = '';
    });
    var img = bodyEl.querySelector('[data-iimg]');
    img.addEventListener('change', function () {
      var file = img.files && img.files[0]; if (!file) return;
      var rd = new FileReader(); rd.onload = function () { st.img = rd.result; dc.redraw(); }; rd.readAsDataURL(file);
    });
    var nm = bodyEl.querySelector('[name=iname]');
    later(function () { nm.focus(); });
  }
  bodyEl.addEventListener('click', function (e) {
    var t = e.target.closest('[data-itype]');
    if (t) { st.type = t.getAttribute('data-itype'); form(); return; }
    if (e.target.closest('[data-ichange]')) { picker(); return; }
    if (e.target.closest('[data-ibadd]')) { st.bg.add(); return; }
    if (e.target.closest('[data-iadj]')) { dc.d.close(); later(function () { QB.openForm('Inventory Qty Adjust', { item: it0.id }); }); }
  });
  function save(dd) {
    if (!st.type) return false;
    var ty = st.type, inv = ty === 'Inventory', bun = ty === 'Bundle', errs = [], name = dv(dd, 'iname');
    if (!name) errs.push({ name: 'iname', msg: 'Enter a name' });
    else if (S.items.some(function (i) { return i.name.toLowerCase() === name.toLowerCase() && (!it0 || i.id !== it0.id); })) errs.push({ name: 'iname', msg: 'Another product or service is already using this name. Please use a different name.' });
    if (inv && !it0) {
      if (dv(dd, 'iqty') === '' || isNaN(parseFloat(dv(dd, 'iqty')))) errs.push({ name: 'iqty', msg: 'Enter the quantity on hand' });
      if (!U.parseDate(dv(dd, 'iasof'))) errs.push({ name: 'iasof', msg: 'Enter a valid as of date (mm/dd/yyyy)' });
    }
    if (bun && !st.bundle.some(function (b) { return b.item; })) errs.push({ name: 'iname', msg: 'Add at least one product or service to the bundle' });
    if (drawerErrs(dc, errs)) return false;
    var sc = dd.querySelector('[name=isells]'), sells = bun ? false : (sc ? sc.checked : true);
    var buys = inv || !!dv(dd, 'ibuys');
    var rec = { name: name, sku: dv(dd, 'isku'), category: dv(dd, 'icat') === '__new' ? '' : dv(dd, 'icat'), type: ty, desc: dv(dd, 'idesc'), img: st.img || (it0 && it0.img) || '' };
    if (bun) assign(rec, { price: 0, cost: 0, qty: null, incomeAcct: null, expenseAcct: null, taxable: false, showComponents: !!dv(dd, 'ishowcomp'), bundle: st.bundle.filter(function (b) { return b.item; }).map(function (b) { return { item: b.item, qty: num(b.qty) || 1 }; }) });
    else assign(rec, {
      sells: !!sells, price: sells ? num(dv(dd, 'iprice')) : 0, incomeAcct: sells ? dv(dd, 'iincome') : (inv ? 'a_sop' : 'a_serv'), taxable: sells ? !!dv(dd, 'itax') : false,
      purchDesc: buys ? dv(dd, 'ipdesc') : '', cost: buys ? num(dv(dd, 'icost')) : 0, expenseAcct: buys ? dv(dd, 'iexp') : null, vendor: buys ? dv(dd, 'ivendor') : ''
    });
    if (inv) { rec.reorder = dv(dd, 'ireorder') === '' ? null : num(dv(dd, 'ireorder')); rec.invAcct = dv(dd, 'iinvacct') || 'a_inv'; }
    var it;
    if (it0) { it = assign(it0, rec); if (!inv) it.qty = null; }
    else {
      it = assign({ id: U.uid('i'), active: true, qty: null, reorder: null, purchDesc: '' }, rec);
      S.items.push(it); S.item[it.id] = it;
      if (inv) {
        var q = q4(num(dv(dd, 'iqty'))), asof = U.parseDate(dv(dd, 'iasof'));
        it.qty = q;
        var val = r2(q * (it.cost || 0));
        if (q) S.add({ type: 'Inventory Qty Adjust', no: 'START', date: asof, memo: 'Inventory starting value for ' + it.name, adjAcct: 'a_obe', total: val,
          adjust: [{ item: it.id, desc: it.desc, prev: 0, qty: q, diff: q }],
          lines: val ? [{ acct: it.invAcct || 'a_inv', debit: val, credit: 0, desc: it.name, item: it.id }, { acct: 'a_obe', debit: 0, credit: val, desc: it.name }] : [] }, true);
      }
    }
    S.changed('item');
    UI.toast(it.name + (it0 ? ' updated' : ' saved'));
    if (opts.onSaved) later(function () { opts.onSaved(it); });
    return true;
  }
  if (st.type) form(); else picker();
  return d;
});

/* ───────── Account: type, detail type, name, number, description, sub-account, opening balance. ───────── */
var DETAIL = {
  'Bank': ['Cash on hand', 'Checking', 'Money Market', 'Rents Held in Trust', 'Savings', 'Trust account'],
  'Accounts receivable (A/R)': ['Accounts Receivable (A/R)'],
  'Other Current Assets': ['Allowance for Bad Debts', 'Development Costs', 'Employee Cash Advances', 'Inventory', 'Investment - Mortgage/Real Estate Loans', 'Investment - Tax-Exempt Securities', 'Investment - U.S. Government Obligations', 'Investments - Other', 'Loans To Officers', 'Loans to Others', 'Loans to Stockholders', 'Other Current Assets', 'Prepaid Expenses', 'Retainage', 'Undeposited Funds'],
  'Fixed Assets': ['Accumulated Amortization', 'Accumulated Depletion', 'Accumulated Depreciation', 'Buildings', 'Depletable Assets', 'Furniture & Fixtures', 'Intangible Assets', 'Land', 'Leasehold Improvements', 'Machinery & Equipment', 'Other fixed assets', 'Vehicles'],
  'Other Assets': ['Accumulated Amortization of Other Assets', 'Goodwill', 'Lease Buyout', 'Licenses', 'Organizational Costs', 'Other Long-term Assets', 'Security Deposits'],
  'Accounts payable (A/P)': ['Accounts Payable (A/P)'],
  'Credit Card': ['Credit Card'],
  'Other Current Liabilities': ['Federal Income Tax Payable', 'Global Tax Payable', 'Insurance Payable', 'Line of Credit', 'Loan Payable', 'Other Current Liabilities', 'Payroll Clearing', 'Payroll Tax Payable', 'Prepaid Expenses Payable', 'Rents in trust - Liability', 'Sales Tax Payable', 'State/Local Income Tax Payable', 'Trust Accounts - Liabilities'],
  'Long Term Liabilities': ['Notes Payable', 'Other Long Term Liabilities', 'Shareholder Notes Payable'],
  'Equity': ['Accumulated Adjustment', 'Common Stock', 'Estimated Taxes', 'Healthcare', 'Opening Balance Equity', 'Owner\'s Equity', 'Paid-In Capital or Surplus', 'Partner Contributions', 'Partner Distributions', 'Partner\'s Equity', 'Personal Expense', 'Personal Income', 'Preferred Stock', 'Retained Earnings', 'Treasury Stock'],
  'Income': ['Discounts/Refunds Given', 'Non-Profit Income', 'Other Primary Income', 'Sales of Product Income', 'Service/Fee Income', 'Unapplied Cash Payment Income'],
  'Other Income': ['Dividend Income', 'Interest Earned', 'Other Investment Income', 'Other Miscellaneous Income', 'Tax-Exempt Interest'],
  'Cost of Goods Sold': ['Cost of labor - COS', 'Equipment Rental - COS', 'Other Costs of Services - COS', 'Shipping, Freight & Delivery - COS', 'Supplies & Materials - COGS'],
  'Expenses': ['Advertising/Promotional', 'Auto', 'Bad Debts', 'Bank Charges', 'Charitable Contributions', 'Communication', 'Cost of Labor', 'Dues & subscriptions', 'Entertainment', 'Entertainment Meals', 'Equipment Rental', 'Finance costs', 'Insurance', 'Interest Paid', 'Legal & Professional Fees', 'Office/General Administrative Expenses', 'Other Business Expenses', 'Other Miscellaneous Service Cost', 'Payroll Expenses', 'Promotional Meals', 'Rent or Lease of Buildings', 'Repair & Maintenance', 'Shipping, Freight & Delivery', 'Supplies & Materials', 'Taxes Paid', 'Travel', 'Travel Meals', 'Unapplied Cash Bill Payment Expense', 'Utilities'],
  'Other Expense': ['Amortization', 'Depreciation', 'Exchange Gain or Loss', 'Other Miscellaneous Expense', 'Penalties & Settlements']
};
var TYPE_HELP = {
  'Bank': 'Use Bank accounts to track the money in your checking, savings and other bank accounts.',
  'Credit Card': 'Credit card accounts track the balance due on your business credit cards.',
  'Income': 'Income accounts track money coming in from the sale of products and services.',
  'Expenses': 'Expense accounts track money going out for running the business.',
  'Cost of Goods Sold': 'Cost of Goods Sold accounts track the direct cost of the products and services you sell.',
  'Equity': 'Equity accounts track what the owners put in and take out of the business.'
};
reg('Account', function (opts) {
  var a0 = opts.account || null, o = a0 || { name: opts.name || '', type: opts.type && DETAIL[opts.type] ? opts.type : 'Expenses' };
  var ui = { type: o.type, help: '', noOb: false, sub: !!o.parent, parents: [] };
  function body() {
    return (
      <div className="qbf-drawer-form">{fi('Account name *', 'aname', o.name)}{fi('Account number', 'anum', o.number || '')}
        {fld('Account type *', UI.select('atype', QB.ACCOUNT_TYPES, o.type))}{fld('Detail type *', UI.select('adetail', DETAIL[ui.type].map(function (x) { return [x, x]; }), o.detail || DETAIL[o.type][0]))}
        <p className="qbf-muted qbf-typehelp" data-help="">{ui.help}</p>
        {fld('Description', area('adesc', o.desc, 2))}
        {check('asub', !!o.parent, 'Make this a subaccount')}
        <div className="qbf-asub" hidden={ui.sub ? undefined : true}>{fld('Parent account', <span className="qb-select"><select name="aparent">{selOpts(ui.parents)}</select>{ic('caretDown', 'qb-select-caret')}</span>)}</div>
        {a0 ? null : <div className="qbf-aob" hidden={ui.noOb ? true : undefined}><div className="qbf-dgrid2">{fi('Opening balance', 'aob', '', { inputMode: 'decimal' }, 'qbf-money')}{fld('As of', UI.dateInput('aasof', U.today()))}</div><p className="qbf-muted">Enter the balance from your statement on the as of date. It posts against Opening Balance Equity.</p></div>}</div>
    );
  }
  var dc = drawerForm(a0 ? 'Edit account' : 'New account', body, { onSave: function (dd) { return save(dd); } });
  var d = dc.d.el;
  var ts = d.querySelector('[name=atype]'), ds = d.querySelector('[name=adetail]'), ps = d.querySelector('[name=aparent]');
  function fillParents() {
    var ty = ts.value, cur = ps.value || o.parent || '';
    ui.parents = [['', 'Select parent account']].concat(S.ordered().filter(function (a) { return a.type === ty && a.active !== false && (!a0 || a.id !== a0.id); }).map(function (a) { return [a.id, S.fullName(a.id)]; }));
    return cur;
  }
  function onType() {
    var ty = ts.value, keep = DETAIL[ty].indexOf(ds.value) >= 0 ? ds.value : DETAIL[ty][0];
    ui.type = ty;
    ui.help = TYPE_HELP[ty] || 'Detail types help QuickBooks place the account in the right spot on your reports.';
    ui.noOb = !S.isBS({ type: ty });
    var cur = fillParents();
    dc.redraw();
    ds.value = keep;
    ps.value = ui.parents.some(function (p) { return p[0] === cur; }) ? cur : '';
  }
  ts.addEventListener('change', onType);
  d.querySelector('[name=asub]').addEventListener('change', function () { ui.sub = !!dv(d, 'asub'); dc.redraw(); });
  onType();
  if (a0) ds.value = a0.detail;
  function save(dd) {
    var name = dv(dd, 'aname'), ty = dv(dd, 'atype'), parent = dv(dd, 'asub') ? dv(dd, 'aparent') : null, errs = [];
    if (!name) errs.push({ name: 'aname', msg: 'Enter an account name' });
    else if (name.indexOf(':') >= 0) errs.push({ name: 'aname', msg: 'Account names can\'t include a colon (:)' });
    else if (S.accounts.some(function (a) { return a.name.toLowerCase() === name.toLowerCase() && (a.parent || null) === (parent || null) && (!a0 || a.id !== a0.id); })) errs.push({ name: 'aname', msg: 'Another account is already using this name. Please use a different name.' });
    if (dv(dd, 'asub') && !parent) errs.push({ name: 'aparent', msg: 'Select a parent account' });
    if (dv(dd, 'anum') && S.accounts.some(function (a) { return a.number === dv(dd, 'anum') && (!a0 || a.id !== a0.id); })) errs.push({ name: 'anum', msg: 'Another account is already using this number' });
    var ob = a0 ? 0 : r2(num(dv(dd, 'aob')));
    if (ob && !U.parseDate(dv(dd, 'aasof'))) errs.push({ name: 'aasof', msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (drawerErrs(dc, errs)) return false;
    var rec = { name: name, type: ty, detail: dv(dd, 'adetail'), desc: dv(dd, 'adesc'), number: dv(dd, 'anum'), parent: parent || null };
    var a;
    if (a0) a = assign(a0, rec);
    else {
      a = assign({ id: U.uid('a'), target: null, active: true }, rec);
      S.accounts.push(a); S.acct[a.id] = a;
      if (ob && S.isBS(a)) {
        var debit = S.isDebit(a), amt = Math.abs(ob), pos = ob > 0;
        var dr = debit === pos;
        S.add({ type: 'Journal Entry', no: '', date: U.parseDate(dv(dd, 'aasof')), memo: 'Opening Balance', total: amt,
          lines: [{ acct: a.id, debit: dr ? amt : 0, credit: dr ? 0 : amt, desc: 'Opening Balance' }, { acct: 'a_obe', debit: dr ? 0 : amt, credit: dr ? amt : 0, desc: 'Opening Balance' }] }, true);
      }
    }
    S.changed('account');
    UI.toast(S.fullName(a.id) + (a0 ? ' updated' : ' saved'));
    if (opts.onSaved) later(function () { opts.onSaved(a); });
    return true;
  }
  later(function () { var e = d.querySelector('[name=aname]'); if (e) e.focus(); });
  return d;
});
