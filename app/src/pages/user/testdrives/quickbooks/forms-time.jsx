/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Single time activity, Weekly timesheet,
   Task, Create Statements and the Recurring payment template, as in
   QuickBooks/qbo-forms.js.
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import {
  QB, U, S, L, UI, money, num, r2, ic, clone, q4, plural, later, label, custAddress, assign, fmtHours, parseHours,
  frame, showErrors, combo, newCustomer, newVendor, newItem, privacyLink, stdPrivacy, stdMore, moreItems, moreBtn, bindMore,
  headRight, stdHead, printPreview, fld, inp, area, check, reg, br, byName
} from './forms-kit.jsx';
import { grid } from './forms-grid.jsx';
import { custIds } from './forms-sales.jsx';

var NBSP = ' ';
function saveFooter(left) {
  return {
    left: left,
    center: function () { return null; },
    right: function () { return <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and close', [['Save and new', 'qbf:savenew']], { kind: 'primary', act: 'qbf:saveclose' })}</>; }
  };
}

/* ───────── time ───────── */
function workerList() {
  var out = [];
  (S.employees || []).forEach(function (e) { out.push({ value: 'e:' + (e.id || e.name), label: e.name, sub: 'Employee' }); });
  (S.users || []).forEach(function (u) { if (!out.some(function (o) { return o.label === u.name; })) out.push({ value: 'u:' + u.name, label: u.name, sub: 'Employee' }); });
  return out.concat(QB.lists.vendors());
}
function workerName(v) { var m = workerList().filter(function (o) { return o.value === v; })[0]; return m ? m.label : ''; }
function serviceList() { return S.items.filter(function (i) { return i.active && i.type !== 'Inventory' && i.type !== 'Bundle'; }).map(function (i) { return { value: i.id, label: i.name, sub: i.category || i.type }; }); }
function timeTxn(o) {
  /* o: { worker, cust, item, date, hours, billable, rate, taxable, desc, start, end, brk } */
  var it = S.item[o.item], bill = !!(o.billable && o.cust);
  var t = { type: bill ? 'Time Charge' : 'Time Activity', no: '', date: o.date, cust: o.cust || '', worker: o.worker, workerName: workerName(o.worker), hours: q4(o.hours), billable: bill,
    memo: o.desc || (it ? it.desc || it.name : ''), start: o.start || '', end: o.end || '', brk: o.brk || '', taxRate: 0,
    lines: [{ item: o.item || '', acct: it ? it.incomeAcct || 'a_serv' : 'a_serv', desc: o.desc || (it ? it.desc || it.name : ''), qty: q4(o.hours), rate: bill ? r2(o.rate) : 0, amount: bill ? r2(o.hours * o.rate) : 0, taxable: bill && !!o.taxable }] };
  L.totals(t);
  return t;
}
function parseClock(s) {
  var m = String(s || '').trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)?$/);
  if (!m) return null;
  var h = +m[1], mi = +(m[2] || 0);
  if (m[3]) { if (h === 12) h = 0; if (m[3].charAt(0) === 'p') h += 12; }
  return h > 23 || mi > 59 ? null : h + mi / 60;
}
reg('Single time activity', function (opts) {
  var t0 = opts.txn || null, l0 = t0 && t0.lines[0] ? t0.lines[0] : {};
  var it0 = S.item[l0.item];
  var ui = { times: !!(t0 && t0.start), rateOff: false };
  var conv = t0 && t0.status === 'Converted' ? <div className="qbf-strip">{UI.statusHtml({ text: 'Converted', tone: 'closed' })}{t0.invoiceId && S.txn[t0.invoiceId] ? <button type="button" className="qb-link" data-q="openinv">{'Added to invoice ' + S.txn[t0.invoiceId].no}</button> : null}</div> : null;
  var rate0 = t0 ? U.num(l0.rate || 0) : (it0 ? U.num(it0.price) : '');
  var ctx;
  function body() {
    return (
      <div className="qbf-time"><div className="qb-paper qbf-pad">{conv}
        <div className="qbf-time-grid"><div className="qbf-time-l">
          {fld('Date', UI.dateInput('date', t0 ? t0.date : U.today()))}
          {fld('Name', UI.comboHtml('worker', '', 'Choose an employee or vendor'))}
          {fld('Customer/project', UI.comboHtml('cust', '', 'Choose a customer'))}
          {fld('Service', UI.comboHtml('item', '', 'Choose a service'))}
          <div className="qbf-billrow">{check('billable', t0 ? !!t0.billable : true, 'Billable (/hr)')}{inp('rate', rate0, 'qbf-money qbf-rate', { inputMode: 'decimal', 'aria-label': 'Rate per hour', disabled: ui.rateOff ? true : undefined })}{check('taxable', !!l0.taxable, 'Taxable')}</div>
        </div><div className="qbf-time-r">
          {check('times', t0 && t0.start, 'Enter Start and End Times')}
          <div className="qbf-times" hidden={ui.times ? undefined : true}><div className="qbf-grid3">{fld('Start time', inp('start', t0 ? t0.start : '', '', { placeholder: '9:00 am' }))}{fld('End time', inp('end', t0 ? t0.end : '', '', { placeholder: '5:00 pm' }))}{fld('Break', inp('brk', t0 ? t0.brk : '', '', { placeholder: '0:30' }))}</div></div>
          {fld('Time', inp('hours', t0 ? fmtHours(t0.hours) : '', 'qbf-hours', { placeholder: 'hh:mm', inputMode: 'decimal', readOnly: ui.times ? true : undefined }))}
          {fld('Description', area('desc', t0 ? t0.memo : '', 4))}
          <div className="qbf-summary"><b>Summary</b><span data-o="summary">{ctx.O('summary', '')}</span></div></div></div>{privacyLink()}</div></div>
    );
  }
  var footer = saveFooter(function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{t0 ? moreBtn() : null}</>; });
  frame({ bind: function (c) { ctx = c; }, title: 'Single time activity', body: body, footer: footer, right: headRight(), cls: 'qbf-time-form', hist: ['Time Charge', 'Time Activity'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var wC = combo(ctx.el('worker'), workerList, { value: t0 ? t0.worker : (opts.worker || ''), onNew: newVendor, onPick: summary });
  var cC = combo(ctx.el('cust'), QB.lists.customers, { value: t0 ? t0.cust : (opts.cust || ''), onNew: newCustomer, onPick: summary });
  var iC = combo(ctx.el('item'), serviceList, { value: l0.item || '', onNew: newItem, onPick: function (v) { var it = S.item[v]; if (it) { ctx.set('rate', U.num(it.price || 0)); ctx.set('taxable', !!it.taxable); } summary(); } });
  function hours() {
    if (ctx.v('times')) {
      var a = parseClock(ctx.v('start')), b = parseClock(ctx.v('end')), brk = parseHours(ctx.v('brk'));
      if (a == null || b == null) return 0;
      var h = b - a; if (h < 0) h += 24;
      return q4(Math.max(0, h - brk));
    }
    return parseHours(ctx.v('hours'));
  }
  function summary() {
    var h = hours(), rate = num(ctx.v('rate')), bill = ctx.v('billable');
    ui.rateOff = !bill;
    if (ctx.v('times')) ctx.set('hours', fmtHours(h));
    ctx.out('summary', h ? fmtHours(h) + ' hours' + (bill ? ' at ' + money(rate) + ' per hour = ' + money(r2(h * rate)) : '') : 'Enter the time worked');
  }
  ['rate', 'hours', 'start', 'end', 'brk'].forEach(function (n) { ctx.el(n).addEventListener('input', summary); });
  ['billable', 'taxable'].forEach(function (n) { ctx.el(n).addEventListener('change', summary); });
  ctx.el('times').addEventListener('change', function () { ui.times = !!ctx.v('times'); summary(); });
  ctx.on('openinv', function () { if (ctx.close()) QB.openTxn(t0.invoiceId); });
  function save() {
    var o = { worker: wC.get(), cust: cC.get(), item: iC.get(), date: ctx.date('date'), hours: hours(), billable: !!ctx.v('billable'), rate: num(ctx.v('rate')), taxable: !!ctx.v('taxable'), desc: ctx.v('desc'),
      start: ctx.v('times') ? ctx.v('start') : '', end: ctx.v('times') ? ctx.v('end') : '', brk: ctx.v('times') ? ctx.v('brk') : '' };
    var errs = [];
    if (!o.worker) errs.push({ el: ctx.el('worker'), msg: 'Select a name' });
    if (!o.date) errs.push({ el: ctx.el('date'), msg: 'Enter a valid date (mm/dd/yyyy)' });
    if (ctx.v('times') && (parseClock(o.start) == null || parseClock(o.end) == null)) errs.push({ el: ctx.el('start'), msg: 'Enter start and end times like 9:00 am' });
    if (o.hours <= 0) errs.push({ el: ctx.el('hours'), msg: 'Enter the time worked' });
    if (o.billable && !o.cust) errs.push({ el: ctx.el('cust'), msg: 'Select a customer for billable time' });
    if (showErrors(ctx, errs)) return null;
    var t = timeTxn(o), target;
    if (t0) { t.status = t.type === 'Time Charge' ? (t0.type === 'Time Charge' ? t0.status || 'Open' : 'Open') : undefined; target = assign(t0, t); if (!t.status) delete t0.status; S.update(t0); }
    else { if (t.type === 'Time Charge') t.status = 'Open'; target = S.add(t); }
    UI.toast('Time activity saved');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('save', function () { var t = save(); if (t && ctx.close(true)) QB.openForm('Single time activity', { txn: t }); });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { var t = save(); if (t) { ctx.close(true); QB.openForm('Single time activity', { worker: t.worker }); } });
  if (t0) {
    bindMore(ctx, moreItems({ copy: true }));
    stdMore(ctx, t0);
    ctx.on('copy', function () { if (ctx.close()) QB.openForm('Single time activity', { worker: t0.worker, cust: t0.cust }); });
  }
  summary();
  return ctx;
});
reg('Time Activity', function (opts) { return QB.forms['Single time activity'](opts); });
reg('Time Charge', function (opts) { return QB.forms['Single time activity'](opts); });

reg('Weekly timesheet', function (opts) {
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var today = U.today(), sun0 = U.addDays(today, -U.toDate(today).getDay());
  var weeks = [];
  for (var w = -4; w <= 1; w++) { var s = U.addDays(sun0, w * 7), e = U.addDays(s, 6); weeks.push([s, U.fmtDate(s, 'mon').replace(/, \d{4}$/, '') + ' to ' + U.fmtDate(e, 'mon')]); }
  var st = { week: sun0, lines: [] };
  var blank = function () { return { cust: '', item: '', billable: false, rate: '', desc: '', d0: '', d1: '', d2: '', d3: '', d4: '', d5: '', d6: '' }; };
  st.lines.push(blank(), blank(), blank());
  var ctx;
  function body() {
    return (
      <div className="qbf-ts"><div className="qb-paper qbf-pad"><div className="qbf-toprow"><div className="qbf-toprow-l"><div className="qbf-grid3">
        {fld('Name', UI.comboHtml('worker', '', 'Choose an employee or vendor'))}
        {fld('Week of', UI.select('week', weeks, sun0))}</div></div>
        <div className="qbf-big"><small>TOTAL HOURS</small><b data-o="big">{ctx.O('big', '0:00')}</b></div></div>
        <div className="qbf-ts-host">{ctx.G('ts')}</div><div className="qb-lines-acts"><button type="button" className="qb-btn" data-q="addl">Add lines</button><button type="button" className="qb-btn" data-q="clrl">Clear all lines</button><button type="button" className="qb-btn" data-q="copylast">Copy last timesheet</button></div>{privacyLink()}</div></div>
    );
  }
  var footer = saveFooter(function () { return UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } }); });
  frame({ bind: function (c) { ctx = c; }, title: 'Weekly Timesheet', body: body, footer: footer, right: headRight(), cls: 'qbf-ts-form', hist: ['Time Charge', 'Time Activity'] });
  stdHead(ctx); stdPrivacy(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var wC = combo(ctx.el('worker'), workerList, { value: opts.worker || '', onNew: newVendor });
  function rowHours(l) { var h = 0; for (var d = 0; d < 7; d++) h += num(l['d' + d]); return q4(h); }
  var dayCols = DAYS.map(function (d, i) { return { key: 'd' + i, label: d, kind: 'num', hours: true, width: '64px' }; });
  function labelDays() { dayCols.forEach(function (c, i) { c.label = DAYS[i] + ' ' + U.toDate(U.addDays(st.week, i)).getDate(); }); }
  labelDays();
  var g = grid(ctx, 'ts', {
    lines: st.lines, blank: blank, min: 3, drag: false, cls: 'qbf-ts-lines',
    onChange: function () { ctx.f.dirty = true; totals(); },
    foot: function () {
      var cells = [], all = 0;
      for (var d = 0; d < 7; d++) { var h = st.lines.reduce(function (a, l) { return a + num(l['d' + d]); }, 0); all += h; cells.push(<td key={d} className="ta-r">{fmtHours(h) || '0:00'}</td>); }
      return <tr><td></td><td colSpan="5" className="ta-r">Total</td>{cells}<td className="ta-r">{fmtHours(all) || '0:00'}</td><td></td></tr>;
    },
    cols: [
      { key: 'cust', label: 'Customer/project', kind: 'combo', list: QB.lists.customers, onNew: newCustomer, width: '16%', pick: function (l, v) { if (v) l.billable = true; } },
      { key: 'item', label: 'Service', kind: 'combo', list: serviceList, onNew: newItem, width: '13%', pick: function (l, v) { var it = S.item[v]; if (it) { l.rate = it.price || 0; if (!l.desc) l.desc = it.desc || ''; } } },
      { key: 'billable', label: 'Billable', kind: 'check', width: '56px' },
      { key: 'rate', label: 'Rate', kind: 'money', width: '80px' },
      { key: 'desc', label: 'Description', kind: 'text' }
    ].concat(dayCols).concat([{ key: 'tot', label: 'Total', kind: 'static', align: 'right', width: '64px', render: function (l) { return fmtHours(rowHours(l)) || ''; } }])
  });
  function totals() { var all = st.lines.reduce(function (a, l) { return a + rowHours(l); }, 0); ctx.out('big', fmtHours(all) || '0:00'); g.syncAll(); }
  ctx.el('week').addEventListener('change', function () { st.week = ctx.v('week'); labelDays(); g.render(); totals(); });
  ctx.on('addl', function () { g.add(); });
  ctx.on('clrl', function () { g.clear(); });
  ctx.on('copylast', function () {
    var wk = wC.get(); if (!wk) return showErrors(ctx, [{ el: ctx.el('worker'), msg: 'Select a name first' }]);
    var prevStart = U.addDays(st.week, -7), prevEnd = U.addDays(st.week, -1);
    var acts = S.txns.filter(function (t) { return (t.type === 'Time Charge' || t.type === 'Time Activity') && t.worker === wk && t.date >= prevStart && t.date <= prevEnd; });
    if (!acts.length) return UI.toast('There is no timesheet for the week before.', 'err');
    st.lines.length = 0;
    acts.forEach(function (t) {
      var a0 = t.lines[0] || {}, key = (t.cust || '') + '|' + (a0.item || '') + '|' + (t.billable ? 1 : 0);
      var row = st.lines.filter(function (x) { return x._k === key; })[0];
      if (!row) { row = blank(); row._k = key; row.cust = t.cust || ''; row.item = a0.item || ''; row.billable = !!t.billable; row.rate = a0.rate || ''; row.desc = t.memo || ''; st.lines.push(row); }
      var d = U.diffDays(t.date, prevStart); row['d' + d] = q4(num(row['d' + d]) + t.hours);
    });
    while (st.lines.length < 3) st.lines.push(blank());
    g.render(); totals();
  });
  function save() {
    var wk = wC.get(), errs = [], made = [];
    if (!wk) errs.push({ el: ctx.el('worker'), msg: 'Select a name' });
    var any = st.lines.some(function (l) { return rowHours(l) > 0; });
    if (!any) errs.push({ el: null, msg: 'Enter hours for at least one day' });
    st.lines.forEach(function (l, i) { if (rowHours(l) > 0 && l.billable && !l.cust) errs.push({ el: g.field(i, 'cust'), msg: 'Select a customer for billable line ' + (i + 1) }); });
    if (showErrors(ctx, errs)) return null;
    st.lines.forEach(function (l) {
      for (var d = 0; d < 7; d++) {
        var h = num(l['d' + d]); if (!h) continue;
        var t = timeTxn({ worker: wk, cust: l.cust, item: l.item, date: U.addDays(st.week, d), hours: h, billable: l.billable, rate: num(l.rate), desc: l.desc });
        if (t.type === 'Time Charge') t.status = 'Open';
        S.add(t, true); S.log('Added', t); made.push(t);
      }
    });
    S.changed('add');
    UI.toast('Timesheet saved (' + plural(made.length, 'time activity').replace('activitys', 'activities') + ')');
    return made;
  }
  ctx.on('save', function () { if (save()) { var wk = wC.get(); if (ctx.close(true)) QB.openForm('Weekly timesheet', { worker: wk }); } });
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Weekly timesheet', {}); } });
  totals();
  return ctx;
});

/* ───────── Task ───────── */
reg('Task', function (opts) {
  var k0 = opts.task || null;
  var users = (S.users || []).map(function (u) { return [u.name, u.name]; });
  if (!users.length) users = [['Craig Carlson', 'Craig Carlson']];
  function body() {
    return (
      <div className="qbf-task"><div className="qb-paper qbf-pad qbf-narrow">
        {fld('Task name', inp('title', k0 ? k0.title : (opts.title || ''), '', { placeholder: 'What needs to be done?', maxLength: 120 }))}
        <div className="qbf-grid2">{fld('Due date', UI.dateInput('due', k0 ? k0.due : U.addDays(U.today(), 7)))}{fld('Assign to', UI.select('assignee', users, k0 ? k0.assignee : users[0][0]))}</div>
        <div className="qbf-grid2">{fld('Customer', UI.comboHtml('cust', '', 'Choose a customer (optional)'))}{fld('Status', UI.select('status', ['Open', 'Done'], k0 && k0.done ? 'Done' : 'Open'))}</div>
        {fld('Notes', area('notes', k0 ? k0.notes : '', 5, 'Add details for this task'))}</div></div>
    );
  }
  var footer = {
    left: function () { return <>{UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } })}{k0 ? UI.btn('Delete', { kind: 'tertiary', attrs: { 'data-q': 'del' } }) : null}</>; },
    center: function () { return null; },
    right: function () { return <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'savenew' } })}{UI.btn('Save and close', { kind: 'primary', attrs: { 'data-q': 'saveclose' } })}</>; }
  };
  var ctx = frame({ title: k0 ? 'Edit task' : 'Task', body: body, footer: footer, right: headRight(), cls: 'qbf-task-form' });
  stdHead(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var cC = combo(ctx.el('cust'), QB.lists.customers, { value: k0 ? k0.cust : (opts.cust || ''), onNew: newCustomer });
  function save() {
    var t = { title: String(ctx.v('title')).trim(), due: ctx.date('due'), assignee: ctx.v('assignee'), cust: cC.get(), notes: ctx.v('notes'), done: ctx.v('status') === 'Done' };
    var errs = [];
    if (!t.title) errs.push({ el: ctx.el('title'), msg: 'Enter a task name' });
    if (String(ctx.v('due')).trim() && !t.due) errs.push({ el: ctx.el('due'), msg: 'Enter a valid due date (mm/dd/yyyy)' });
    if (showErrors(ctx, errs)) return null;
    var target;
    if (k0) target = assign(k0, t);
    else { target = assign({ id: U.uid('task'), created: Date.now() }, t); S.tasks.push(target); }
    S.changed('task');
    UI.toast(k0 ? 'Task updated' : 'Task created');
    if (opts.onSaved) opts.onSaved(target);
    return target;
  }
  ctx.on('saveclose', function () { if (save()) ctx.close(true); });
  ctx.on('savenew', function () { if (save()) { ctx.close(true); QB.openForm('Task', {}); } });
  ctx.on('del', function () {
    UI.confirm('Delete task?', 'Are you sure you want to delete this task?', 'Yes', function () {
      S.tasks.splice(S.tasks.indexOf(k0), 1); S.changed('task'); UI.toast('Task deleted'); ctx.close(true);
    });
  });
  later(function () { var e = ctx.el('title'); if (e) e.focus(); });
  return ctx;
});

/* ───────── Statements ───────── */
function arRows(custId, from, to) {
  var ids = custIds(custId);
  return S.txns.filter(function (t) { return !t.hidden && ids.indexOf(t.cust) >= 0 && ['Invoice', 'Payment', 'Credit Memo'].indexOf(t.type) >= 0 && (!from || t.date >= from) && (!to || t.date <= to); })
    .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.created - b.created; });
}
function arAmt(t) { return t.type === 'Invoice' ? t.total : -t.total; }
function aging(custId, asOf) {
  var b = [0, 0, 0, 0, 0];
  S.txns.forEach(function (t) {
    if (t.hidden || custIds(custId).indexOf(t.cust) < 0 || t.date > asOf) return;
    var ob = ['Invoice', 'Credit Memo', 'Payment'].indexOf(t.type) >= 0 ? L.openBalance(t) : 0;
    if (Math.abs(ob) < 0.005) return;
    var late = U.diffDays(asOf, t.due || t.date);
    b[late <= 0 ? 0 : late <= 30 ? 1 : late <= 60 ? 2 : late <= 90 ? 3 : 4] += ob;
  });
  return b.map(r2);
}
function statementView(custId, o) {
  var c = S.cust[custId], co = S.company, rows = [], bal = 0;
  if (o.type === 'Open Item') {
    S.txns.filter(function (t) { return !t.hidden && custIds(custId).indexOf(t.cust) >= 0 && ['Invoice', 'Credit Memo'].indexOf(t.type) >= 0 && Math.abs(L.openBalance(t)) > 0.004 && t.date <= o.date; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (t) {
        var ob = L.openBalance(t); bal += ob;
        rows.push(<tr key={rows.length}><td>{U.fmtDate(t.date)}</td><td>{label(t) + (t.due ? ': Due ' + U.fmtDate(t.due) : '')}</td><td className="ta-r">{U.num(arAmt(t))}</td><td className="ta-r">{U.num(ob)}</td></tr>);
      });
  } else {
    var fwd = o.type === 'Balance Forward' ? arRows(custId, null, U.addDays(o.from, -1)).reduce(function (s, t) { return s + arAmt(t); }, 0) : 0;
    bal = r2(fwd);
    if (o.type === 'Balance Forward') rows.push(<tr key="fwd"><td>{U.fmtDate(o.from)}</td><td>Balance Forward</td><td className="ta-r"></td><td className="ta-r">{U.num(bal)}</td></tr>);
    arRows(custId, o.from, o.to).forEach(function (t) {
      bal = r2(bal + arAmt(t));
      rows.push(<tr key={rows.length}><td>{U.fmtDate(t.date)}</td><td>{label(t) + (t.type === 'Invoice' && t.due ? ': Due ' + U.fmtDate(t.due) : '')}</td><td className="ta-r">{U.num(arAmt(t))}</td><td className="ta-r">{U.num(bal)}</td></tr>);
    });
  }
  var ag = aging(custId, o.date), due = o.type === 'Transaction Statement' ? bal : L.custBalance(custId);
  return (
    <div className="qbf-doc qbf-stmt"><div className="qbf-doc-top"><div><div className="qbf-doc-co">{co.name}</div><div className="qbf-doc-addr">{co.street}<br />{co.city + ', ' + co.state + ' ' + co.zip}<br />{co.email}</div></div></div>
      <div className="qbf-doc-title">STATEMENT</div><div className="qbf-doc-meta"><div><div className="qbf-doc-lbl">TO</div>{br(custAddress(c))}</div><div className="qbf-doc-kv">
        <div><span>STATEMENT NO.</span><b>{o.no}</b></div><div><span>DATE</span><b>{U.fmtDate(o.date)}</b></div><div><span>TOTAL DUE</span><b>{money(due)}</b></div><div><span>ENCLOSED</span><b></b></div></div></div>
      <table className="qbf-doc-lines"><thead><tr><th>DATE</th><th>DESCRIPTION</th><th className="ta-r">AMOUNT</th><th className="ta-r">{o.type === 'Open Item' ? 'OPEN AMOUNT' : 'BALANCE'}</th></tr></thead><tbody>{rows.length ? rows : <tr><td colSpan="4" className="qbf-muted">No activity for this period</td></tr>}</tbody></table>
      <table className="qbf-doc-aging"><thead><tr><th>CURRENT DUE</th><th>1-30 DAYS PAST DUE</th><th>31-60 DAYS PAST DUE</th><th>61-90 DAYS PAST DUE</th><th>90+ DAYS PAST DUE</th><th>AMOUNT DUE</th></tr></thead><tbody><tr>
        {ag.map(function (x, i) { return <td key={i}>{money(x)}</td>; })}<td><b>{money(due)}</b></td></tr></tbody></table></div>
  );
}
reg('Statement', function (opts) {
  var st = { checked: {}, rows: [] };
  if (opts.cust) st.checked[opts.cust] = true;
  var r365 = U.range('last-365');
  var ui = { noPeriod: false, ver: 0, tbl: null };
  var ctx;
  function body() {
    return (
      <div className="qbf-stmtform"><div className="qb-paper qbf-pad"><div className="qbf-grid4">
        {fld('Statement Type', UI.select('stype', [['Balance Forward', 'Balance Forward'], ['Open Item', 'Open Item (last 365 days)'], ['Transaction Statement', 'Transaction Statement']], 'Balance Forward'))}
        {fld('Statement Date', UI.dateInput('sdate', U.today()))}
        {fld('Customer Balance Status', UI.select('status', ['Open', 'Overdue', 'All'], opts.cust ? 'All' : 'Open'))}</div>
        <div className="qbf-grid4 qbf-period" hidden={ui.noPeriod ? true : undefined}>{fld('Statement Period From', UI.dateInput('from', U.addDays(U.today(), -30)))}{fld('To', UI.dateInput('to', U.today()))}
          <div className="qb-field"><span className="qb-label">{NBSP}</span>{UI.btn('Apply', { kind: 'secondary', attrs: { 'data-q': 'apply' } })}</div></div>
        <div className="qbf-stmt-sum" data-o="sum">{ctx.O('sum', null)}</div><div className="qbf-st-host"><Fragment key={ui.ver}>{ui.tbl ? ui.tbl() : null}</Fragment></div></div></div>
    );
  }
  var footer = {
    left: function () { return UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } }); },
    center: function () { return <button type="button" className="qb-link" data-q="preview">Print or Preview</button>; },
    right: function () { return <>{UI.btn('Save', { kind: 'secondary', attrs: { 'data-q': 'save' } })}{UI.split('Save and send', [['Save and close', 'qbf:saveclose']], { kind: 'primary', act: 'qbf:send' })}</>; }
  };
  frame({ bind: function (c) { ctx = c; }, title: 'Create Statements', body: body, footer: footer, right: headRight(), cls: 'qbf-stmt-form', hist: ['Statement'] });
  stdHead(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var host = ctx.$('.qbf-st-host');
  function load() {
    var s = ctx.v('status'), d = ctx.date('sdate') || U.today();
    st.rows = S.customers.filter(function (c) { return c.active; }).map(function (c) {
      var ag = aging(c.id, d);
      return { c: c, bal: L.custBalance(c.id, false), over: r2(ag[1] + ag[2] + ag[3] + ag[4]) };
    }).filter(function (r) { return s === 'All' || (s === 'Open' ? Math.abs(r.bal) > 0.004 : r.over > 0.004) || st.checked[r.c.id]; })
      .sort(function (a, b) { return S.custName(a.c.id).localeCompare(S.custName(b.c.id)); });
    if (!Object.keys(st.checked).length && s !== 'All') st.rows.forEach(function (r) { st.checked[r.c.id] = true; });
  }
  function render() {
    var rows = st.rows, on = assign({}, st.checked);
    ui.ver++;
    ui.tbl = function () {
      return (
        <table className="qb-table qbf-st-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-sa="" aria-label="Select all" /></th><th>Recipients</th><th>Email address</th><th className="ta-r">Balance</th></tr></thead><tbody>
          {rows.length ? rows.map(function (r) {
            return <tr key={r.c.id}><td className="qb-col-chk"><input type="checkbox" data-sc={r.c.id} defaultChecked={!!on[r.c.id]} aria-label="Select" /></td><td>{S.custName(r.c.id)}</td><td>{r.c.email || ''}{r.c.email ? null : <span className="qbf-muted">Missing email</span>}</td><td className="ta-r">{U.num(r.bal)}</td></tr>;
          }) : <tr className="qb-empty-row"><td colSpan="4">No customers match this balance status.</td></tr>}</tbody></table>
      );
    };
    sum();
  }
  function selected() { return st.rows.filter(function (r) { return st.checked[r.c.id]; }); }
  function sum() { var s = selected(); ctx.out('sum', <><b>{plural(s.length, 'customer statement') + ' selected'}</b><span>{'Total balance ' + money(s.reduce(function (a, r) { return a + r.bal; }, 0))}</span></>); }
  host.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-sa')) { st.rows.forEach(function (r) { st.checked[r.c.id] = t.checked; }); render(); return; }
    var id = t.getAttribute('data-sc'); if (id) { st.checked[id] = t.checked; sum(); }
  });
  function periodVis() { ui.noPeriod = ctx.v('stype') === 'Open Item'; ctx.redraw(); }
  ctx.el('stype').addEventListener('change', periodVis);
  ctx.el('status').addEventListener('change', function () { load(); render(); });
  ctx.on('apply', function () { load(); render(); });
  function sopts() {
    var ty = ctx.v('stype');
    return { type: ty, date: ctx.date('sdate') || U.today(), from: ty === 'Open Item' ? r365[0] : ctx.date('from'), to: ty === 'Open Item' ? r365[1] : ctx.date('to'), no: S.nextNo('Statement') };
  }
  function check2(needEmail) {
    var s = selected(), errs = [];
    if (!s.length) errs.push({ el: null, msg: 'Select at least one customer' });
    if (!ctx.date('sdate')) errs.push({ el: ctx.el('sdate'), msg: 'Enter a valid statement date (mm/dd/yyyy)' });
    var o = sopts();
    if (o.type !== 'Open Item' && (!o.from || !o.to || o.from > o.to)) errs.push({ el: ctx.el('from'), msg: 'Enter a valid statement period' });
    if (needEmail) s.forEach(function (r) { if (!r.c.email) errs.push({ el: null, msg: S.custName(r.c.id) + ' doesn\'t have an email address' }); });
    return showErrors(ctx, errs) ? null : s;
  }
  function save(sent) {
    var s = check2(sent); if (!s) return null;
    var o = sopts(), no = +o.no;
    s.forEach(function (r) {
      var t = { type: 'Statement', no: String(no++), date: o.date, cust: r.c.id, total: r.bal, stmtType: o.type, from: o.from, to: o.to, lines: [], memo: o.type };
      if (sent) { t.emailStatus = 'Sent'; t.sentTo = r.c.email; }
      S.add(t, true); S.log('Added', t);
    });
    S.changed('add');
    UI.toast(plural(s.length, 'statement') + (sent ? ' sent' : ' saved'));
    return s;
  }
  ctx.on('preview', function () {
    var s = check2(false); if (!s) return;
    var o = sopts(), no = +o.no;
    printPreview('Statement preview', <>{s.slice(0, 12).map(function (r, i) {
      return <Fragment key={i}>{i ? <div className="qbf-pagebreak"></div> : null}{statementView(r.c.id, assign({}, o, { no: String(no++) }))}</Fragment>;
    })}{s.length > 12 ? <p className="qbf-muted">Showing the first 12 statements.</p> : null}</>);
  });
  ctx.on('save', function () { if (save(false)) { load(); render(); } });
  ctx.on('saveclose', function () { if (save(false)) ctx.close(true); });
  ctx.on('send', function () { if (save(true)) ctx.close(true); });
  periodVis(); load(); render();
  return ctx;
});

/* ───────── Recurring payment (template) ───────── */
var UNITS = { Daily: 'day(s)', Weekly: 'week(s)', Monthly: 'month(s)', Yearly: 'year(s)' };
reg('Recurring payment', function (opts) {
  var tp = opts.template || null, st = { lines: [] };
  var blank = function () { return { item: '', desc: '', qty: '', rate: '', amount: '' }; };
  if (tp && tp.tpl && tp.tpl.lines) tp.tpl.lines.forEach(function (l) { st.lines.push(assign(blank(), l)); });
  else if (opts.amount) st.lines.push({ item: '', desc: opts.memo || '', qty: 1, rate: opts.amount, amount: opts.amount });
  while (st.lines.length < 2) st.lines.push(blank());
  var ui = { noSched: false, endOff: true, endPh: undefined };
  var ctx;
  function body() {
    return (
      <div className="qbf-recur"><div className="qb-paper qbf-pad">
        <div className="qbf-grid4">{fld('Template name', inp('name', tp ? tp.name : ''))}{fld('Type', UI.select('kind', ['Scheduled', 'Reminder', 'Unscheduled'], tp ? tp.txnType : 'Scheduled'))}
          {fld('Customer', UI.comboHtml('cust', '', 'Choose a customer'))}{fld('Transaction type', UI.select('ttype', ['Invoice', 'Sales Receipt'], tp && tp.type === 'Sales Receipt' ? 'Sales Receipt' : 'Invoice'))}</div>
        <div className="qbf-grid4 qbf-sched" hidden={ui.noSched ? true : undefined}>{fld('Interval', UI.select('interval', ['Daily', 'Weekly', 'Monthly', 'Yearly'], 'Monthly'))}
          {fld('Every', <span className="qbf-inline">{inp('every', '1', '', { style: { width: '70px' }, inputMode: 'numeric' })}<span className="qbf-muted" data-o="unit">{ctx.O('unit', 'month(s)')}</span></span>)}
          {fld('Start date', UI.dateInput('start', tp && tp.next ? tp.next : U.addDays(U.today(), 1)))}
          {fld('End', <span className="qbf-inline">{UI.select('end', ['None', 'By', 'After'], 'None')}{inp('endval', '', '', { style: { width: '120px' }, hidden: ui.endOff ? true : undefined, 'aria-label': 'End value', placeholder: ui.endPh })}</span>)}</div>
        <div className="qbf-note">{ic('info')}<span>Recurring payments charge your customer automatically on schedule once online payments are on. In this practice company the template saves to Recurring transactions.</span></div>
        <div className="qbf-grid2">{fld('Customer email', inp('email', ''))}<div className="qb-field"><span className="qb-label">{NBSP}</span>{check('autosend', true, 'Automatically send emails')}</div></div>
        <section className="qbf-sec"><div className="qbf-sec-h"><h3>Product or service</h3></div><div className="qbf-rc-host">{ctx.G('rc')}</div><div className="qb-lines-acts"><button type="button" className="qb-btn" data-q="addl">Add lines</button><button type="button" className="qb-btn" data-q="clrl">Clear all lines</button></div></section>
        <div className="qbf-pur-total"><span>Total</span><b data-o="total">{ctx.O('total', '$0.00')}</b></div>{fld('Memo', area('memo', tp ? tp.memo : '', 2))}</div></div>
    );
  }
  var footer = {
    left: function () { return UI.btn('Cancel', { kind: 'secondary', attrs: { 'data-q': 'cancel' } }); },
    center: function () { return null; },
    right: function () { return UI.btn('Save template', { kind: 'primary', attrs: { 'data-q': 'save' } }); }
  };
  frame({ bind: function (c) { ctx = c; }, title: 'Recurring payment', body: body, footer: footer, right: headRight(), cls: 'qbf-recur-form' });
  stdHead(ctx);
  ctx.on('cancel', function () { ctx.close(); });
  var hit = tp ? byName(tp.payee) : null;
  var cC = combo(ctx.el('cust'), QB.lists.customers, { value: opts.cust || (hit && hit.cust) || '', onNew: newCustomer, onPick: function (v) { var c = S.cust[v]; ctx.set('email', c ? c.email || '' : ''); if (c && !String(ctx.v('name')).trim()) ctx.set('name', c.name + ' - recurring payment'); } });
  if (S.cust[cC.get()]) ctx.set('email', S.cust[cC.get()].email || '');
  var g = grid(ctx, 'rc', {
    lines: st.lines, blank: blank, min: 2, cls: 'is-case',
    onChange: function () { ctx.f.dirty = true; totals(); },
    cols: [
      { key: 'item', label: 'Product/service', kind: 'combo', list: QB.lists.items, onNew: newItem, width: '24%', pick: function (l, v) { var it = S.item[v]; if (it) { l.desc = it.desc || ''; l.rate = it.price || 0; if (l.qty === '') l.qty = 1; l.amount = r2(num(l.qty) * num(l.rate)); } } },
      { key: 'desc', label: 'Description', kind: 'text' },
      { key: 'qty', label: 'Qty', kind: 'num', width: '80px', calc: function (l) { l.amount = r2((l.qty === '' ? 1 : num(l.qty)) * num(l.rate)); } },
      { key: 'rate', label: 'Rate', kind: 'num', width: '100px', calc: function (l) { l.amount = r2((l.qty === '' ? 1 : num(l.qty)) * num(l.rate)); } },
      { key: 'amount', label: 'Amount', kind: 'money', width: '120px', calc: function (l) { l.rate = q4(num(l.amount) / (l.qty === '' || !num(l.qty) ? 1 : num(l.qty))); } }
    ]
  });
  ctx.on('addl', function () { g.add(); });
  ctx.on('clrl', function () { g.clear(); });
  function total() { return r2(st.lines.reduce(function (s, l) { return s + num(l.amount); }, 0)); }
  function totals() { ctx.out('total', money(total())); }
  function sched() {
    ui.noSched = ctx.v('kind') === 'Unscheduled';
    ctx.put('unit', UNITS[ctx.v('interval')]);
    ui.endOff = ctx.v('end') === 'None';
    ui.endPh = ctx.v('end') === 'By' ? 'mm/dd/yyyy' : 'occurrences';
    ctx.redraw();
  }
  ['kind', 'interval', 'end'].forEach(function (n) { ctx.el(n).addEventListener('change', sched); });
  ctx.on('save', function () {
    var errs = [], name = String(ctx.v('name')).trim(), cust = cC.get(), kind = ctx.v('kind');
    if (!name) errs.push({ el: ctx.el('name'), msg: 'Enter a template name' });
    if (!cust) errs.push({ el: ctx.el('cust'), msg: 'Select a customer' });
    if (total() <= 0) errs.push({ el: g.field(0, 'item'), msg: 'Add at least one product or service with an amount' });
    if (kind !== 'Unscheduled' && !ctx.date('start')) errs.push({ el: ctx.el('start'), msg: 'Enter a valid start date (mm/dd/yyyy)' });
    if (S.recurring.some(function (r) { return r !== tp && r.name.toLowerCase() === name.toLowerCase(); })) errs.push({ el: ctx.el('name'), msg: 'Another template already uses this name' });
    if (showErrors(ctx, errs)) return;
    var every = Math.max(1, parseInt(ctx.v('every'), 10) || 1), unit = { Daily: 'Day', Weekly: 'Week', Monthly: 'Month', Yearly: 'Year' }[ctx.v('interval')];
    var rec = { name: name, type: ctx.v('ttype'), txnType: kind, interval: kind === 'Unscheduled' ? '' : 'Every ' + (every > 1 ? every + ' ' + unit + 's' : unit), prev: tp ? tp.prev : '', next: kind === 'Unscheduled' ? '' : ctx.date('start'),
      payee: S.custName(cust), cust: cust, amount: total(), memo: ctx.v('memo'), recurringPayment: true, autoSend: !!ctx.v('autosend'), email: ctx.v('email'),
      end: ctx.v('end'), endVal: ctx.v('endval'), tpl: { lines: clone(st.lines.filter(function (l) { return l.item || num(l.amount); })) } };
    if (tp) assign(tp, rec); else S.recurring.push(rec);
    S.changed('recurring');
    UI.toast('Recurring payment template saved');
    if (opts.onSaved) opts.onSaved(tp || rec);
    ctx.close(true);
  });
  sched(); totals();
  return ctx;
});
