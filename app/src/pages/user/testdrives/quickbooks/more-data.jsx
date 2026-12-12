/* QuickBooks Online test drive, gear-menu pages: Attachments, Custom fields,
   Reclassify, Import data (was QuickBooks/qbo-more.js, part B). Export,
   Audit log, Resolution center and Billing are in more-books.jsx. */
import { Fragment, useRef, useState } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, on, now } from './ui.jsx';
import { V, ACT, K, ic, head, changed, empty, err, val } from './more-kit.jsx';

/* ═════════ Attachments ═════════ */
function fmtSize(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
function Attachments() {
  const [over, setOver] = useState(false);
  function add(list) {
    var n = 0;
    [].slice.call(list || []).forEach(function (f) {
      if (f.size > 20 * 1024 * 1024) return UI.toast(f.name + ' is larger than 20 MB.', 'err');
      V.files.push({ id: U.uid('att'), name: f.name, size: f.size, ext: (f.name.split('.').pop() || '').toUpperCase().slice(0, 4), date: U.today(), file: f, note: '' }); n++;
    });
    if (n) { UI.toast(n + ' file' + (n === 1 ? '' : 's') + ' added.'); QB.render(); }
  }
  var pick = on({ change: function (e) { add(e.currentTarget.files); } });
  var drop = on({
    dragover: function (e) { e.preventDefault(); now(function () { setOver(true); }); },
    dragleave: function () { now(function () { setOver(false); }); },
    drop: function (e) { e.preventDefault(); now(function () { setOver(false); }); add(e.dataTransfer.files); }
  });
  return (
    <>{head('Attachments', <>{UI.feedbackLink()}<label className="qb-btn qb-btn-primary">{ic('upload')}<span>Add attachment</span><input type="file" multiple hidden data-files="" ref={pick} /></label></>)}
      <div className={'qbm-drop' + (over ? ' is-over' : '')} data-drop="" ref={drop}>{ic('attach')}<div><b>Drag and drop files here</b>{' or '}<label className="qb-link">select files<input type="file" multiple hidden data-files="" ref={pick} /></label></div><div className="qb-muted qbm-small">Max file size: 20 MB</div></div>
      {V.files.length ? UI.table({ className: 'qbm-tbl' }, [
        { key: 'ext', label: 'Type', render: function (f) { return <span className="qbm-ext">{f.ext}</span>; } },
        { key: 'name', label: 'Name', render: function (f) { return <b>{f.name}</b>; } },
        { key: 'size', label: 'Size', align: 'right', render: function (f) { return fmtSize(f.size); } },
        { key: 'date', label: 'Uploaded', render: function (f) { return U.fmtDate(f.date); } },
        { key: 'links', label: 'Links', render: function () { return <span className="qb-muted">Unlinked</span>; } },
        { key: 'note', label: 'Note', render: function (f) { return <button type="button" className="qb-link" data-act={'qbm:attnote:' + f.id}>{f.note ? f.note : 'Add note'}</button>; } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (f) { return <span className="qb-act"><button type="button" className="qb-link" data-act={'qbm:attview:' + f.id}>View</button><span className="qb-sep">|</span><button type="button" className="qb-link" data-act={'qbm:attdel:' + f.id}>Delete</button></span>; } }
      ], V.files, { sortKey: 'date', sortDir: 'desc' }) : empty({ title: 'No attachments yet', text: 'Add receipts, contracts, and other files here, then link them to transactions and contacts.' })}
    </>
  );
}
QB.view('attachments', Attachments);
function att(id) { return V.files.filter(function (f) { return f.id === id; })[0]; }
ACT.attview = function (a) { var f = att(a[0]); if (!f || !f.file) return; var url = URL.createObjectURL(f.file); window.open(url, '_blank'); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); };
ACT.attdel = function (a) { var f = att(a[0]); UI.confirm('Delete attachment?', 'Delete ' + f.name + '?', 'Delete', function () { V.files.splice(V.files.indexOf(f), 1); QB.render(); }); };
ACT.attnote = function (a) { var f = att(a[0]); UI.modal('Note', UI.field('Note', UI.input('note', f.note)), { buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) { f.note = val(m, 'note'); QB.render(); }]] }); };

/* ═════════ Custom fields ═════════ */
var CF_FORMS = ['Customers', 'Vendors', 'Invoices', 'Estimates', 'Sales receipts', 'Purchase orders', 'Bills', 'Expenses'];
function CustomFields() {
  var list = S.settings.customFields = S.settings.customFields || [];
  return (
    <>{head('Custom fields', <>{UI.feedbackLink()}{UI.btn('Add field', { kind: 'primary', act: 'qbm:cf:new' })}</>)}
      <p className="qb-muted">Track the details that matter to your business. Custom fields show up on the forms and records you choose.</p>
      {list.length ? UI.table({ className: 'qbm-tbl' }, [
        { key: 'name', label: 'Name', render: function (f) { return <b>{f.name}</b>; } },
        { key: 'type', label: 'Data type' }, { key: 'forms', label: 'Added to', render: function (f) { return f.forms.join(', '); } },
        { key: 'print', label: 'Print on form', render: function (f) { return f.print ? 'Yes' : 'No'; } },
        { key: 'status', label: 'Status', render: function (f) { return f.active === false ? 'Inactive' : 'Active'; } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (f) { return <span className="qb-act"><button type="button" className="qb-link" data-act={'qbm:cf:edit:' + f.id}>Edit</button><span className="qb-sep">|</span><button type="button" className="qb-link" data-act={'qbm:cf:del:' + f.id}>Delete</button></span>; } }
      ], list, {}) : empty({ art: QB.art('docs'), title: 'Add your first custom field', text: 'For example, a PO number on invoices or a crew lead on estimates.', actions: UI.btn('Add field', { kind: 'primary', act: 'qbm:cf:new' }) })}
    </>
  );
}
QB.view('customfields', CustomFields);
ACT.cf = function (a) {
  var list = S.settings.customFields = S.settings.customFields || [];
  var f = a[1] ? list.filter(function (x) { return x.id === a[1]; })[0] : null;
  if (a[0] === 'del') return UI.confirm('Delete custom field?', 'Delete ' + f.name + '? It will be removed from all forms.', 'Delete', function () { list.splice(list.indexOf(f), 1); changed('settings'); });
  var d = UI.drawer(f ? 'Edit custom field' : 'Add custom field', function (d) {
    return (
      <div className="qbm-form">{UI.field('Field name *', UI.input('name', f ? f.name : '', { maxLength: 31 }))}
        {UI.field('Data type', UI.select('type', ['Text and number', 'Number', 'Date', 'Dropdown list'], f ? f.type : 'Text and number'))}
        <div className="qbm-cf-opts" hidden={d.st.opts ? undefined : true}>{UI.field('Dropdown options (one per line)', <textarea className="qb-input" name="opts" rows="4" defaultValue={f && f.opts ? f.opts.join('\n') : ''}></textarea>)}</div>
        <h4 className="qbm-sub">Add this field to</h4><div className="qbm-chkgrid">{CF_FORMS.map(function (x) { return <label key={x} className="qbm-chk"><input type="checkbox" name={'form_' + x} defaultChecked={f ? f.forms.indexOf(x) >= 0 : x === 'Invoices'} />{' ' + x}</label>; })}</div>
        <label className="qbm-chk qbm-chk-row">{UI.toggle('print', f ? f.print : true)}{' Print on form'}</label></div>
    );
  }, {
    on: { change: function (e) { if (e.target.name === 'type') { d.st.opts = e.target.value === 'Dropdown list'; d.redraw(); } } },
    onSave: function (dr) {
      var n = val(dr, 'name'); if (!err(dr.querySelector('[name=name]'), !n)) return false;
      if (list.some(function (x) { return x !== f && x.name.toLowerCase() === n.toLowerCase(); })) { UI.toast('A custom field with that name already exists.', 'err'); return false; }
      var forms = CF_FORMS.filter(function (x) { return val(dr, 'form_' + x); });
      if (!forms.length) { UI.toast('Choose at least one form or record.', 'err'); return false; }
      var o = f || { id: U.uid('cf'), active: true };
      o.name = n; o.type = val(dr, 'type'); o.forms = forms; o.print = val(dr, 'print');
      o.opts = o.type === 'Dropdown list' ? val(dr, 'opts').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean) : null;
      if (!f) list.push(o);
      UI.toast(f ? 'Custom field saved.' : n + ' was added.'); changed('settings');
    }
  });
  d.st.opts = !!(f && f.type === 'Dropdown list'); d.redraw();
};

/* ═════════ Reclassify transactions ═════════ */
export var PL_TYPES = ['Income', 'Other Income', 'Cost of Goods Sold', 'Expenses', 'Other Expense'];
function rcAccounts() { return S.ordered().filter(function (a) { return a.active !== false && (V.rcType === 'pl' ? PL_TYPES.indexOf(a.type) >= 0 : PL_TYPES.indexOf(a.type) < 0); }); }
function rcLines(acct, r) {
  var out = [];
  S.find(function (t) { return !t.system && t.date >= r[0] && t.date <= r[1]; }).forEach(function (t) {
    (t.lines || []).forEach(function (l, i) {
      if (l.acct !== acct) return;
      var amt = l.amount != null ? l.amount : (l.debit || 0) - (l.credit || 0);
      out.push({ id: t.id + '~' + i, t: t, i: i, date: t.date, type: t.type, no: t.no || '', name: S.payeeName(t) || S.custName(l.cust), memo: l.desc || t.memo || '', amount: amt });
    });
  });
  return out;
}
/* the Reclassify button turns on once lines and an account are picked */
function RcGo({ ctl }) {
  const [dis, setDis] = useState(true);
  ctl.set = function (v) { now(function () { setDis(v); }); };
  return UI.btn('Reclassify', { kind: 'primary', act: 'qbm:rcgo', disabled: dis, id: 'qbmRcGo' });
}
function Reclassify() {
  const ctl = useRef({}).current;
  const toRef = useRef(null);
  var r = U.range(V.rcRange), accts = rcAccounts();
  if (!V.rcAcct || !accts.some(function (a) { return a.id === V.rcAcct; })) {
    var first = accts.filter(function (a) { return rcLines(a.id, r).length; })[0] || accts[0]; V.rcAcct = first ? first.id : null;
  }
  var lines = V.rcAcct ? rcLines(V.rcAcct, r) : [];
  var targets = rcAccounts().filter(function (a) { return a.id !== V.rcAcct; }).map(function (a) { return [a.id, S.fullName(a.id)]; });
  var setter = function (n) { return function (e) { V[n] = e.target.value; if (n === 'rcType') V.rcAcct = null; QB.render(); }; };
  var tb = {};
  function sync() { ctl.set(!(tb.checked().length && toRef.current.value)); }
  K.rc = { table: tb, lines: lines };
  return (
    <>{head('Reclassify transactions', UI.feedbackLink())}
      <div className="qb-filters">{UI.field('Basis', UI.select('rcBasis', ['Accrual', 'Cash'], V.rcBasis || 'Accrual', { onChange: setter('rcBasis') }))}{UI.field('Dates', UI.select('rcRange', U.RANGES, V.rcRange, { onChange: setter('rcRange') }))}
        {UI.field('Account types', UI.select('rcType', [['pl', 'Profit and loss'], ['bs', 'Balance sheet']], V.rcType, { onChange: setter('rcType') }))}</div>
      <div className="qbm-rc"><aside className="qbm-rc-accts"><div className="qbm-rc-h"><span>Account</span><span>Balance</span></div>{accts.map(function (a) {
        var b = L.balance(a.id, { from: r[0], to: r[1], children: false, cash: V.rcBasis === 'Cash' });
        return <button key={a.id} type="button" className={'qbm-rc-acct' + (a.id === V.rcAcct ? ' on' : '')} data-act={'qbm:rcacct:' + a.id} style={{ paddingLeft: (10 + S.depth(a.id) * 14) + 'px' }}><span>{a.name}</span><b>{U.num(b)}</b></button>;
      })}</aside>
        <div className="qbm-rc-main"><div className="qbm-rc-top"><h3>{V.rcAcct ? S.fullName(V.rcAcct) : ''}</h3><span className="qb-muted qbm-small">{lines.length + ' line' + (lines.length === 1 ? '' : 's') + ' · ' + U.fmtDate(r[0], 'mon') + ' – ' + U.fmtDate(r[1], 'mon')}</span></div>
          <div className="qbm-rc-mod"><b>Modify selected</b>{UI.field('Change account to', UI.select('rcTo', [['', 'Select an account']].concat(targets), '', { ref: toRef, onChange: sync }))}<RcGo ctl={ctl} /></div>
          {UI.table({ className: 'qbm-tbl' }, [
            { key: 'date', label: 'Date', render: function (x) { return U.fmtDate(x.date); } }, { key: 'type', label: 'Type' }, { key: 'no', label: 'No.' },
            { key: 'name', label: 'Name' }, { key: 'memo', label: 'Memo' },
            { key: 'acct', label: 'Account', sort: false, render: function () { return S.fullName(V.rcAcct); } },
            { key: 'amount', label: 'Amount', align: 'right', render: function (x) { return U.num(x.amount); } }
          ], lines, { check: true, sortKey: 'date', sortDir: 'desc', empty: 'No transactions use this account in these dates.', onCheck: sync, api: tb })}</div></div>
    </>
  );
}
QB.view('reclassify', Reclassify);
ACT.rcacct = function (a) { V.rcAcct = a[0]; QB.render(); };
ACT.rcgo = function () {
  var to = U.$('.qbm-rc-mod [name=rcTo]').value, sel = K.rc.table.checked(); if (!to || !sel.length) return;
  var touched = [];
  sel.forEach(function (rid) {
    var x = K.rc.lines.filter(function (l) { return l.id === rid; })[0]; if (!x) return;
    x.t.lines[x.i].acct = to; if (touched.indexOf(x.t) < 0) touched.push(x.t);
  });
  touched.forEach(function (t) { S.log('Edited', t); });
  UI.toast(sel.length + ' line' + (sel.length === 1 ? '' : 's') + ' moved to ' + S.fullName(to) + '.');
  changed('update');
};

/* ═════════ Import data ═════════ */
var IMPORTS = {
  bank: { label: 'Bank data', icon: 'bank', fields: [['date', 'Date', 1], ['desc', 'Description', 1], ['amount', 'Amount', 1]] },
  customers: { label: 'Customers', icon: 'users', fields: [['name', 'Name', 1], ['company', 'Company'], ['email', 'Email'], ['phone', 'Phone'], ['street', 'Street'], ['city', 'City'], ['state', 'State'], ['zip', 'ZIP code']] },
  vendors: { label: 'Vendors', icon: 'store', fields: [['name', 'Name', 1], ['company', 'Company'], ['email', 'Email'], ['phone', 'Phone'], ['street', 'Street'], ['city', 'City'], ['state', 'State'], ['zip', 'ZIP code']] },
  coa: { label: 'Chart of accounts', icon: 'reports', fields: [['name', 'Account name', 1], ['type', 'Type', 1], ['detail', 'Detail type'], ['desc', 'Description']] },
  items: { label: 'Products and services', icon: 'tag', fields: [['name', 'Name', 1], ['sku', 'SKU'], ['type', 'Type'], ['desc', 'Sales description'], ['price', 'Sales price/rate'], ['cost', 'Purchase cost'], ['qty', 'Quantity on hand'], ['category', 'Category']] },
  invoices: { label: 'Invoices', icon: 'doc', fields: [['no', 'Invoice no.', 1], ['cust', 'Customer', 1], ['date', 'Invoice date'], ['due', 'Due date'], ['item', 'Product/Service'], ['amount', 'Amount', 1]] },
  bills: { label: 'Bills', icon: 'doc', fields: [['no', 'Bill no.'], ['vendor', 'Vendor', 1], ['date', 'Bill date'], ['due', 'Due date'], ['acct', 'Account'], ['amount', 'Amount', 1]] },
  je: { label: 'Journal entries', icon: 'copy', fields: [['no', 'Journal no.', 1], ['date', 'Date'], ['acct', 'Account', 1], ['debit', 'Debits'], ['credit', 'Credits'], ['desc', 'Description']] }
};
var SAMPLES = {
  bank: 'Date,Description,Amount\n11/01/2026,Coffee shop,-12.50\n11/02/2026,Customer deposit,450.00',
  customers: 'Name,Company,Email,Phone,Street,City,State,ZIP code\nRiver Rock Cafe,River Rock Cafe,hello@riverrock.example,(650) 555-0101,12 Creek Rd.,Bayshore,CA,94326\nMaria Lopez,,maria@example.com,(650) 555-0102,8 Elm St.,Middlefield,CA,94303',
  vendors: 'Name,Company,Email,Phone,Street,City,State,ZIP code\nGreen Thumb Supply,Green Thumb Supply,orders@greenthumb.example,(650) 555-0201,90 Farm Rd.,San Jose,CA,95021',
  coa: 'Account name,Type,Detail type,Description\nSmall Tools,Expenses,Supplies & Materials,Hand tools under $200',
  items: 'Name,SKU,Type,Sales description,Sales price/rate,Purchase cost,Quantity on hand,Category\nMulch,M100-01,Inventory,Bark mulch (2 cu ft),8.50,4.25,40,Landscaping\nHedge Trimming,,Service,Hedge trimming per hour,45,,,Landscaping',
  invoices: 'Invoice no.,Customer,Invoice date,Due date,Product/Service,Amount\n2001,Cool Cars,11/01/2026,12/01/2026,Gardening,120.00',
  bills: 'Bill no.,Vendor,Bill date,Due date,Account,Amount\nB-77,PG&E,11/01/2026,12/01/2026,Utilities,95.40',
  je: 'Journal no.,Date,Account,Debits,Credits,Description\nJE-9,11/01/2026,Rent or Lease,500,,Monthly rent\nJE-9,11/01/2026,Checking,,500,Monthly rent'
};
function parseCSV(text) {
  var rows = [], row = [], cur = '', q = false, i, c;
  text = String(text || '').replace(/^﻿/, '');
  for (i = 0; i < text.length; i++) {
    c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); }).map(function (r) { return r.map(function (x) { return String(x).trim(); }); });
}
/* a file to save: a link made for the click and taken away again (as before) */
export function download(name, text, type) {
  var blob = new Blob([text], { type: type || 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
}
K.parseCSV = parseCSV; K.doImport = function (k, r, a) { return doImport(k, r, a); }; K.download = download;
function ImportData() {
  return (
    <>{head('Import data', UI.feedbackLink())}<p className="qb-muted">Choose what to bring in. Use a CSV file; download a sample to see the format.</p><div className="qbm-imp-tiles">{Object.keys(IMPORTS).map(function (k) {
      return <button key={k} type="button" className="qbm-imp-tile" data-act={'qbm:imp:' + k}><span>{ic(IMPORTS[k].icon)}</span><b>{IMPORTS[k].label}</b></button>;
    })}</div><p className="qb-muted qbm-small">{'Moving from QuickBooks Desktop? '}<button type="button" className="qb-link" data-act="info:importdesktop">Import desktop data</button></p></>
  );
}
QB.view('importdata', ImportData);
function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
ACT.imp = function (a) {
  var kind = a[0], def = IMPORTS[kind], st = { step: 1, headers: [], rows: [], map: {}, file: '', acct: 'a_chk', done: null, v: 0, over: false };
  var m;
  function stepper() { return <ol className="qbm-stepper">{['Upload', 'Map data', 'Import'].map(function (s, i) { return <li key={i} className={st.step === i + 1 ? 'on' : st.step > i + 1 ? 'done' : ''}><span>{st.step > i + 1 ? ic('check') : i + 1}</span>{s}</li>; })}</ol>; }
  function mapped(r) { var o = {}; def.fields.forEach(function (f) { var j = st.map[f[0]]; o[f[0]] = j === '' || j == null ? '' : (r[+j] || ''); }); return o; }
  function content() {
    var h;
    if (st.step === 1) {
      h = (
        <div className="qbm-imp-up"><div className={'qbm-drop' + (st.over ? ' is-over' : '')} data-drop="" ref={on({
          dragover: function (e) { e.preventDefault(); if (!st.over) { st.over = true; m.redraw(); } },
          dragleave: function () { if (st.over) { st.over = false; m.redraw(); } },
          drop: function (e) { e.preventDefault(); read(e.dataTransfer.files[0]); }
        })}>{ic('upload')}<div><b>{st.file ? st.file : 'Drag and drop a CSV file'}</b>{st.file ? <div className="qb-muted qbm-small">{st.rows.length + ' row' + (st.rows.length === 1 ? '' : 's') + ' found'}</div> : null}</div><label className="qb-btn qb-btn-secondary qb-btn-sm">Browse<input type="file" accept=".csv,text/csv" hidden data-file="" ref={on({ change: function (e) { read(e.currentTarget.files[0]); } })} /></label></div>
          {kind === 'bank' ? UI.field('Bank account', UI.select('acct', QB.lists.payFrom().map(function (o) { return [o.value, o.label]; }), st.acct)) : null}
          <p className="qb-muted qbm-small">{'Don\'t have a file? '}<button type="button" className="qb-link" data-sample="">Download a sample file</button>. The first row must have column names.</p></div>
      );
    } else if (st.step === 2) {
      h = (
        <><p>Match your columns to QuickBooks fields. Fields with * are required.</p><table className="qbm-maptable"><thead><tr><th>QuickBooks Online field</th><th>Your field</th><th>Example</th></tr></thead><tbody>{def.fields.map(function (f) {
          return <tr key={f[0]}><td>{f[1] + (f[2] ? ' *' : '')}</td><td>{UI.select('map_' + f[0], [['', 'No match']].concat(st.headers.map(function (hh, i) { return [String(i), hh]; })), st.map[f[0]] == null ? '' : st.map[f[0]])}</td><td className="qb-muted">{st.rows[0] && st.map[f[0]] !== '' && st.map[f[0]] != null ? st.rows[0][+st.map[f[0]]] || '' : ''}</td></tr>;
        })}</tbody></table></>
      );
    } else if (st.done) {
      h = <div className="qbm-imp-done">{ic('checkCircle')}<h3>{st.done}</h3></div>;
    } else {
      var prev = st.rows.slice(0, 50).map(mapped), bad = prev.filter(function (o) { return def.fields.some(function (f) { return f[2] && !o[f[0]]; }); }).length;
      h = (
        <><p><b>{st.rows.length}</b>{' row' + (st.rows.length === 1 ? '' : 's') + ' ready to import'}{bad ? <>{', '}<span className="qbm-bad">{bad + ' missing required info will be skipped'}</span></> : null}.</p><div className="qbm-imp-prev"><table className="qbm-mini"><thead><tr>{def.fields.map(function (f) { return <th key={f[0]}>{f[1]}</th>; })}</tr></thead><tbody>
          {prev.slice(0, 10).map(function (o, i) { return <tr key={i}>{def.fields.map(function (f) { return <td key={f[0]} className={f[2] && !o[f[0]] ? 'qbm-bad' : undefined}>{o[f[0]] || ''}</td>; })}</tr>; })}</tbody></table></div></>
      );
    }
    return (
      <>{stepper()}{h}<div className="qbm-imp-foot">{st.done ? <><span className="qb-grow"></span>{UI.btn('Done', { kind: 'primary', attrs: { 'data-close': '' } })}</> :
        <>{UI.btn(st.step === 1 ? 'Cancel' : 'Back', { kind: 'secondary', attrs: st.step === 1 ? { 'data-close': '' } : { 'data-back': '' } })}<span className="qb-grow"></span>
          {UI.btn(st.step === 3 ? 'Import' : 'Next', { kind: 'primary', attrs: { 'data-next': '' }, disabled: st.step === 1 && !st.rows.length })}</>}</div></>
    );
  }
  function draw() { st.v++; st.over = false; m.redraw(); }
  function read(file) {
    if (!file) return;
    var rd = new FileReader();
    rd.onload = function () {
      var rows = parseCSV(rd.result);
      if (rows.length < 2) { UI.toast('That file has no data rows. Check the format and try again.', 'err'); return; }
      st.file = file.name; st.headers = rows[0]; st.rows = rows.slice(1); st.map = {};
      def.fields.forEach(function (f) { var j = st.headers.map(norm).indexOf(norm(f[1])); if (j < 0) j = st.headers.map(norm).indexOf(norm(f[0])); if (j < 0) j = st.headers.map(norm).findIndex(function (hh) { return hh && (hh.indexOf(norm(f[1])) >= 0 || norm(f[1]).indexOf(hh) >= 0); }); st.map[f[0]] = j >= 0 ? String(j) : ''; });
      draw();
    };
    rd.readAsText(file);
  }
  var click = function (e) {
    var box = e.currentTarget;
    if (e.target.closest('[data-sample]')) return download('sample-' + kind + '.csv', SAMPLES[kind]);
    if (e.target.closest('[data-back]')) { st.step--; return draw(); }
    if (e.target.closest('[data-next]')) {
      if (st.step === 1) { var ac = box.querySelector('[name=acct]'); if (ac) st.acct = ac.value; st.step = 2; return draw(); }
      if (st.step === 2) {
        def.fields.forEach(function (f) { st.map[f[0]] = box.querySelector('[name=map_' + f[0] + ']').value; });
        var miss = def.fields.filter(function (f) { return f[2] && st.map[f[0]] === ''; });
        if (miss.length) return UI.toast('Match the required fields: ' + miss.map(function (f) { return f[1]; }).join(', ') + '.', 'err');
        st.step = 3; return draw();
      }
      st.done = doImport(kind, st.rows.map(mapped), st.acct);
      UI.toast(st.done);
      draw();
      S.changed('import');
    }
  };
  var change = function (e) { if (e.target.name && e.target.name.indexOf('map_') === 0) { st.map[e.target.name.slice(4)] = e.target.value; draw(); } };
  m = UI.modal('Import ' + def.label.toLowerCase(), function () {
    return <div className="qbm-imp" ref={on({ click: click, change: change })}><Fragment key={st.v}>{content()}</Fragment></div>;
  }, { wide: true, sticky: true });
};
function doImport(kind, rows, acct) {
  var def = IMPORTS[kind], added = 0, skipped = 0;
  rows.forEach(function (o) {
    def.fields.forEach(function (f) { o[f[0]] = o[f[0]] == null ? '' : String(o[f[0]]).trim(); });
    if (def.fields.some(function (f) { return f[2] && !o[f[0]]; })) { skipped++; return; }
    if (kind === 'customers' || kind === 'vendors') {
      var list = kind === 'customers' ? S.customers : S.vendors;
      if (list.some(function (x) { return x.name.toLowerCase() === o.name.toLowerCase(); })) { skipped++; return; }
      var parts = o.name.split(' ');
      var base = { id: U.uid(kind === 'customers' ? 'c' : 'v'), name: o.name, company: o.company, phone: o.phone, email: o.email, street: o.street, city: o.city, state: o.state, zip: o.zip, active: true, terms: 'Net 30', notes: '' };
      if (kind === 'customers') { Object.assign(base, { parent: null, first: o.company ? '' : parts[0], last: o.company ? '' : parts.slice(1).join(' '), taxable: true, type: '' }); S.customers.push(base); S.cust[base.id] = base; }
      else { base.track1099 = false; S.vendors.push(base); S.vend[base.id] = base; }
      added++;
    } else if (kind === 'items') {
      if (S.items.some(function (x) { return x.name.toLowerCase() === o.name.toLowerCase(); })) { skipped++; return; }
      var ty = /inv/i.test(o.type) ? 'Inventory' : /non/i.test(o.type) ? 'Non-inventory' : 'Service';
      var it = { id: U.uid('i'), name: o.name, desc: o.desc, category: o.category, sku: o.sku, type: ty, price: U.parseMoney(o.price), cost: U.parseMoney(o.cost), qty: ty === 'Inventory' ? U.parseMoney(o.qty) : null, incomeAcct: ty === 'Service' ? 'a_serv' : 'a_sop', expenseAcct: ty === 'Inventory' ? 'a_cogs' : null, taxable: ty !== 'Service', active: true, reorder: null, purchDesc: '' };
      S.items.push(it); S.item[it.id] = it; added++;
    } else if (kind === 'coa') {
      if (S.accounts.some(function (x) { return x.name.toLowerCase() === o.name.toLowerCase() && !x.parent; })) { skipped++; return; }
      var type = QB.ACCOUNT_TYPES.filter(function (t) { return norm(t) === norm(o.type) || norm(t).indexOf(norm(o.type)) === 0; })[0] || 'Expenses';
      var ac = { id: U.uid('a'), name: o.name, parent: null, type: type, detail: o.detail || type, target: null, active: true, desc: o.desc || '' };
      S.accounts.push(ac); S.acct[ac.id] = ac; added++;
    } else if (kind === 'bank') {
      var d = U.parseDate(o.date), amt = U.parseMoney(o.amount); if (!d || !amt) { skipped++; return; }
      (S.bankFeed[acct] = S.bankFeed[acct] || []).push({ id: U.uid('bf'), account: acct, date: d, desc: o.desc, spent: amt < 0 ? -amt : 0, received: amt > 0 ? amt : 0, kind: 'cat', hint: null, side: amt < 0 ? 'vendor' : 'customer', warn: false, state: 'pending', payee: '', category: '', memo: '' });
      added++;
    } else added++;
  });
  var noun = { customers: 'customer', vendors: 'vendor', items: 'product or service', coa: 'account', bank: 'bank transaction', invoices: 'invoice row', bills: 'bill row', je: 'journal line' }[kind];
  var msg = added + ' ' + noun + (added === 1 ? '' : 's') + ' imported' + (skipped ? ', ' + skipped + ' skipped (duplicate or missing info)' : '') + '.';
  if (['invoices', 'bills', 'je'].indexOf(kind) >= 0) msg = added + ' ' + noun + (added === 1 ? '' : 's') + ' checked. In the practice copy, create these transactions with the + Create menu.';
  return msg;
}
