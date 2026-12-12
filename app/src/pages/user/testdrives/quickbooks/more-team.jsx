/* QuickBooks Online test drive, more apps: Payroll, Team (employees,
   contractors), Time and Schedule (was QuickBooks/qbo-more.js, part A). */
import { QB, U, S, L } from './core.js';
import { UI } from './ui.jsx';
import { V, ACT, ic, money, head, changed, miniTable, hoursOf, hm, openFormOr, custOptions, err, val } from './more-kit.jsx';

/* ═════════ Payroll ═════════ */
var PLANS = [
  { name: 'Core', price: 50, per: 6.5, bullets: ['Full-service payroll with automated taxes and forms', 'Next-day direct deposit', 'Employee self-service portal', 'Health benefits and 401(k) plans', 'Pay contractors and e-file 1099s'] },
  { name: 'Premium', price: 88, per: 10, tag: 'Most popular', bullets: ['Everything in Core, plus:', 'Same-day direct deposit', 'Time tracking with QuickBooks Time', 'HR support center', 'Expert review of your payroll setup', "Workers' comp administration"] },
  { name: 'Elite', price: 134, per: 12, bullets: ['Everything in Premium, plus:', 'Tax penalty protection up to $25,000', 'Personal HR advisor', 'Project tracking and mileage tracking', '24/7 expert product support'] }
];
function PayrollSignup() {
  return (
    <div className="qbm-pay">
      <div className="qbm-pay-hero"><div><span className="qbm-kicker">{ic('diamond')}{' QuickBooks Payroll'}</span><h1>Payroll that runs itself, so you can run your business</h1>
        <p>Pay your team, file payroll taxes automatically, and offer benefits, all in the same place you keep your books.</p></div>{QB.art('sitting')}</div>
      <div className="qbm-plans">{PLANS.map(function (pl) {
        return (
          <div key={pl.name} className={'qbm-plan' + (pl.tag ? ' is-pop' : '')}>{pl.tag ? <span className="qbm-plan-tag">{pl.tag}</span> : null}
            <h2>{pl.name}</h2><div className="qbm-plan-price"><b>{'$' + pl.price}</b><span>/mo</span></div><div className="qbm-plan-per">{'plus $' + pl.per.toFixed(2) + '/employee per month'}</div>
            {UI.btn('Try it free', { kind: 'primary', act: 'qbm:paytry:' + pl.name, cls: 'qbm-plan-btn' })}{UI.btn('Buy now', { kind: 'secondary', act: 'qbm:paytry:' + pl.name, cls: 'qbm-plan-btn' })}
            <ul>{pl.bullets.map(function (b, i) { return <li key={i}>{ic('check')}<span>{b}</span></li>; })}</ul></div>
        );
      })}</div>
      <h2 className="qbm-sec-title">Compare plans</h2>
      {miniTable([['Feature'], ['Core'], ['Premium'], ['Elite']], [
        ['Automated payroll taxes and forms', ic('check'), ic('check'), ic('check')],
        ['Direct deposit', 'Next-day', 'Same-day', 'Same-day'],
        ['Time tracking', '—', ic('check'), ic('check')],
        ['HR support', '—', 'HR support center', 'Personal HR advisor'],
        ['Tax penalty protection', '—', '—', 'Up to $25,000'],
        ['Expert setup review', '—', ic('check'), ic('check')]
      ])}
      <p className="qb-muted qbm-fine">Prices are shown for practice only. Payroll is not available in the test drive.</p></div>
  );
}
QB.view('payroll-signup', PayrollSignup);
ACT.paytry = function (a) {
  UI.modal('Payroll isn\'t available in the test drive', <><p>{'The sample company can\'t run payroll. In your own QuickBooks company you can start a free 30-day trial of QuickBooks Payroll ' + (a[0] || '') + ' and run your first payroll in minutes.'}</p><p className="qb-muted">Meanwhile you can still add employees under Team and track their time.</p></>,
    { buttons: [['Go to Employees', 'secondary', function () { QB.go('employees'); }], ['Got it', 'primary']] });
};

/* ═════════ Team: Employees ═════════ */
function payText(e) { var r = +e.rate || 0; return e.payType === 'Salary' ? money(r) + '/yr' : e.payType === 'Commission only' ? 'Commission only' : money(r) + '/hr'; }
function Employees() {
  var fb = <button type="button" className="qb-feedback" data-act="shell:feedback">{ic('comment')}<span>Give Feedback</span></button>;
  if (!S.employees.length) {
    return (
      <>{head('Employees', fb)}
        <div className="qbm-team-empty"><div className="qbm-team-art">{QB.art('laptop')}</div><h2>Ready to build your team?</h2>
          <p>Everything you need to manage your team—from onboarding to offboarding—is right here. Add your first team member to get started.</p>
          {UI.btn('Get started', { kind: 'primary', act: 'qbm:emp:new' })}</div></>
    );
  }
  var list = S.employees.filter(function (e) { return V.empFilter === 'all' || e.status === 'Active'; });
  return (
    <>{head('Employees', <>{fb}{UI.btn('Add employee', { kind: 'primary', act: 'qbm:emp:new' })}</>)}
      <div className="qb-filters">{UI.field('Show', UI.select('empFilter', [['active', 'Active employees'], ['all', 'All employees']], V.empFilter, { onChange: function (e) { V.empFilter = e.target.value; QB.render(); } }))}</div>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'name', label: 'Name', render: function (e) { return <button type="button" className="qb-link" data-act={'qbm:emp:edit:' + e.id}>{e.name}</button>; } },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'payType', label: 'Pay type' },
        { key: 'rate', label: 'Pay rate', align: 'right', render: payText },
        { key: 'hire', label: 'Hire date', render: function (e) { return U.fmtDate(e.hire); } },
        { key: 'status', label: 'Status' },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (e) { return <span className="qb-act"><button type="button" className="qb-link" data-act={'qbm:emp:edit:' + e.id}>Edit</button><button type="button" className="qb-act-caret" data-act={'qbm:emp:menu:' + e.id} aria-label="More">{ic('caretDown')}</button></span>; } }
      ], list, { sortKey: 'name', empty: 'No employees match this filter.' })}
    </>
  );
}
QB.view('employees', Employees);
ACT.emp = function (a, el) {
  var e = a[1] ? S.employees.filter(function (x) { return x.id === a[1]; })[0] : null;
  if (a[0] === 'menu') return UI.menu(el, [[e.status === 'Active' ? 'Make inactive' : 'Make active', 'qbm:emp:toggle:' + e.id], ['Delete', 'qbm:emp:del:' + e.id]]);
  if (a[0] === 'toggle') { e.status = e.status === 'Active' ? 'Inactive' : 'Active'; UI.toast(e.name + ' is now ' + e.status.toLowerCase() + '.'); return changed(); }
  if (a[0] === 'del') return UI.confirm('Delete employee?', 'Delete ' + e.name + '? This can\'t be undone in the test drive.', 'Delete', function () { S.employees.splice(S.employees.indexOf(e), 1); UI.toast('Employee deleted.'); changed(); });
  var d = UI.drawer(e ? 'Edit employee' : 'Add employee',
    <div className="qbm-form">
      <div className="qbm-row2">{UI.field('First name *', UI.input('first', e && e.first))}{UI.field('Last name *', UI.input('last', e && e.last))}</div>
      {UI.field('Email', UI.input('email', e && e.email, { type: 'email', placeholder: 'name@example.com' }))}
      {UI.field('Phone', UI.input('phone', e && e.phone))}
      {UI.field('Hire date', UI.dateInput('hire', e ? e.hire : U.today()))}
      <h4 className="qbm-sub">Pay</h4><div className="qbm-row2">{UI.field('Pay type', UI.select('payType', ['Hourly', 'Salary', 'Commission only'], e ? e.payType : 'Hourly'))}
        {UI.field('Rate', UI.input('rate', e ? e.rate : '', { inputMode: 'decimal', placeholder: '0.00' }))}</div>
      <p className="qb-muted">Running payroll needs a QuickBooks Payroll subscription. You can still track time for this employee.</p></div>,
    {
      onSave: function (dr) {
        var f = val(dr, 'first'), l = val(dr, 'last'), em = val(dr, 'email');
        var ok = err(dr.querySelector('[name=first]'), !f) & err(dr.querySelector('[name=last]'), !l) & err(dr.querySelector('[name=email]'), em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em));
        if (!ok) { UI.toast('Fill in the required fields.', 'err'); return false; }
        var o = e || { id: U.uid('emp'), status: 'Active' };
        o.first = f; o.last = l; o.name = f + ' ' + l; o.email = em; o.phone = val(dr, 'phone');
        o.hire = U.parseDate(val(dr, 'hire')) || U.today(); o.payType = val(dr, 'payType'); o.rate = U.parseMoney(val(dr, 'rate'));
        if (!e) S.employees.push(o);
        UI.toast(e ? 'Employee saved.' : o.name + ' was added to your team.');
        changed();
      }
    });
  return d;
};

/* ═════════ Team: Contractors ═════════ */
function Contractors() {
  var rows = S.contractors.map(function (c, i) { return Object.assign({ id: 'ct' + i, idx: i }, c); });
  var paid = rows.reduce(function (s, c) { return s + (+c.paid || 0); }, 0);
  return (
    <>{head('Contractors', <>{UI.feedbackLink()}{UI.btn('Prepare 1099s', { kind: 'secondary', act: 'go:1099FilingDetails' })}{UI.btn('Add contractor', { kind: 'primary', act: 'qbm:ctr:new' })}</>)}
      <div className="qbm-statrow"><div><b>{rows.length}</b><span>Contractors</span></div><div><b>{money(paid)}</b><span>Paid this year</span></div><div><b>{rows.filter(function (c) { return c.w9 !== 'Received'; }).length}</b><span>Missing W-9 info</span></div></div>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'name', label: 'Contractor', render: function (c) { return <b>{c.name}</b>; } },
        { key: 'email', label: 'Email', render: function (c) { return c.email ? c.email : <span className="qb-muted">Not provided</span>; } },
        { key: 'w9', label: 'W-9 info', render: function (c) { return <span className={'qbm-tag qbm-tag-' + (c.w9 === 'Received' ? 'ok' : c.w9 === 'Requested' ? 'info' : 'warn')}>{c.w9 || 'Not requested'}</span>; } },
        { key: 'paid', label: 'Paid this year', align: 'right', render: function (c) { return money(c.paid || 0); } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (c) { return <span className="qb-act"><button type="button" className="qb-link" data-act="form:Check">Pay</button><button type="button" className="qb-act-caret" data-act={'qbm:ctr:menu:' + c.idx} aria-label="More">{ic('caretDown')}</button></span>; } }
      ], rows, { sortKey: 'name', empty: 'No contractors yet. Add one to pay them and prepare 1099s.' })}
    </>
  );
}
QB.view('team-contractors', Contractors);
ACT.ctr = function (a, el) {
  var c = S.contractors[+a[1]];
  if (a[0] === 'new') return openFormOr('Contractor', {}, function () { contractorDrawer(); });
  if (a[0] === 'menu') return UI.menu(el, [['Request W-9 info', 'qbm:ctr:w9:' + a[1]], ['Edit', 'qbm:ctr:edit:' + a[1]], ['Delete', 'qbm:ctr:del:' + a[1]]]);
  if (a[0] === 'w9') { if (c.w9 !== 'Received') c.w9 = 'Requested'; UI.toast('W-9 request recorded for ' + c.name + '. No email is sent from the test drive.'); return changed(); }
  if (a[0] === 'edit') return contractorDrawer(c);
  if (a[0] === 'del') return UI.confirm('Delete contractor?', 'Remove ' + c.name + ' from your contractors?', 'Delete', function () { S.contractors.splice(+a[1], 1); changed(); });
};
function contractorDrawer(c) {
  UI.drawer(c ? 'Edit contractor' : 'Add contractor', <div className="qbm-form">{UI.field('Name *', UI.input('name', c && c.name))}{UI.field('Email', UI.input('email', c && c.email))}
    {UI.field('W-9 info', UI.select('w9', ['Not requested', 'Requested', 'Received'], c ? c.w9 : 'Not requested'))}</div>, {
    onSave: function (d) {
      var n = val(d, 'name'); if (!err(d.querySelector('[name=name]'), !n)) return false;
      var o = c || { paid: 0 }; o.name = n; o.email = val(d, 'email'); o.w9 = val(d, 'w9');
      if (!c) S.contractors.push(o);
      UI.toast(c ? 'Contractor saved.' : 'Contractor added.'); changed();
    }
  });
}

/* ═════════ Time ═════════ */
function TimeView() {
  if (!V.timeLaunched) {
    return (
      <div className="qbm-time-hero">{UI.hero({
        grey: true, title: 'Supercharge your time', lead: 'Get ready to track time, manage projects, and so much more with QuickBooks Time.',
        body: <div className="qbm-feats">
          <div><b>View your team's location</b><p>Use the mobile app with GPS to see where workers are, no matter where they roam.</p></div>
          <div><b>Manage time for projects</b><p>Create tasks within projects, assign them to workers, and track time against them.</p></div>
          <div><b>Track time from any device</b><p>Trust automated time tracking to keep your timesheets accurate and payroll painless.</p></div></div>,
        actions: UI.btn('Launch QuickBooks Time', { kind: 'primary', act: 'qbm:timelaunch' }), art: QB.art('phone')
      })}</div>
    );
  }
  var r = U.range(V.timeRange);
  var rows = S.find(function (t) { return (t.type === 'Time Charge' || t.type === 'Time Activity') && t.date >= r[0] && t.date <= r[1]; }).map(function (t) {
    var ln = t.lines[0] || {}, it = S.item[ln.item], emp = t.employee && S.employees.filter(function (e) { return e.id === t.employee; })[0];
    return { id: t.id, t: t, date: t.date, emp: emp ? emp.name : (t.employeeName || t.payeeName || 'Craig Carlson'), cust: S.custName(t.cust), service: it ? it.name : '', desc: ln.desc || t.memo || '', hours: hoursOf(t), billable: t.billable !== false && !!t.cust, rate: ln.rate || 0, amount: t.total || 0, status: L.status(t).text || t.status || '' };
  });
  var hrs = rows.reduce(function (s, x) { return s + x.hours; }, 0), amt = rows.reduce(function (s, x) { return s + x.amount; }, 0);
  return (
    <>{head('Time entries', <>{UI.btn('QuickBooks Time overview', { kind: 'tertiary', act: 'qbm:timeback' })}{UI.split('Add time', [['Single time activity', 'form:Single time activity'], ['Weekly timesheet', 'form:Weekly timesheet']], { act: 'form:Single time activity' })}</>)}
      <div className="qbm-statrow"><div><b>{hm(hrs)}</b><span>Hours</span></div><div><b>{money(amt)}</b><span>Billable amount</span></div><div><b>{rows.filter(function (x) { return x.status === 'Open'; }).length}</b><span>Not yet invoiced</span></div></div>
      <div className="qb-filters">{UI.field('Date', UI.select('timeRange', U.RANGES, V.timeRange, { onChange: function (e) { V.timeRange = e.target.value; QB.render(); } }))}</div>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'date', label: 'Date', render: function (x) { return U.fmtDate(x.date); } },
        { key: 'emp', label: 'Name' }, { key: 'cust', label: 'Customer' }, { key: 'service', label: 'Service' },
        { key: 'desc', label: 'Description' },
        { key: 'hours', label: 'Duration', align: 'right', render: function (x) { return hm(x.hours); } },
        { key: 'billable', label: 'Billable', render: function (x) { return x.billable ? 'Yes' : 'No'; } },
        { key: 'rate', label: 'Rate', align: 'right', render: function (x) { return U.num(x.rate); } },
        { key: 'amount', label: 'Amount', align: 'right', render: function (x) { return U.num(x.amount); } },
        { key: 'status', label: 'Status' }
      ], rows, { sortKey: 'date', sortDir: 'desc', rowAct: function (x) { return 'txn:' + x.id; }, empty: 'No time entries for these dates.', footer: <tr><td colSpan="5">Total</td><td className="ta-r">{hm(hrs)}</td><td></td><td></td><td className="ta-r">{U.num(amt)}</td><td></td></tr> })}
    </>
  );
}
QB.view('time', TimeView);
ACT.timelaunch = function () { V.timeLaunched = true; QB.render(); };
ACT.timeback = function () { V.timeLaunched = false; QB.render(); };

/* ═════════ Schedule ═════════ */
var TIMES = (function () { var o = []; for (var m = 6 * 60; m <= 22 * 60; m += 30) { var h = Math.floor(m / 60), mm = m % 60; o.push([String(m), ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM')]); } return o; })();
function tLabel(m) { var t = TIMES.filter(function (x) { return x[0] === String(m); })[0]; return t ? t[1] : ''; }
function team() { return [{ id: 'me', name: 'Craig Carlson' }].concat(S.employees.filter(function (e) { return e.status === 'Active'; }).map(function (e) { return { id: e.id, name: e.name }; })); }
function weekStart() { var t = U.today(), d = U.toDate(t); return U.addDays(t, -d.getDay() + 7 * V.weekOffset); }
function Schedule() {
  var ws = weekStart(), days = [], i;
  for (i = 0; i < 7; i++) days.push(U.addDays(ws, i));
  var inWeek = V.shifts.filter(function (s) { return s.date >= days[0] && s.date <= days[6]; });
  var mem = team();
  var hrs = inWeek.reduce(function (s, x) { return s + (x.end - x.start) / 60; }, 0);
  var grid = (
    <div className="qbm-sched"><div className="qbm-sched-row qbm-sched-head"><div className="qbm-sched-name">Team member</div>{days.map(function (d) {
      var dt = U.toDate(d);
      return <div key={d} className={'qbm-sched-day' + (d === U.today() ? ' is-today' : '')}><span>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()]}</span><b>{dt.getDate()}</b></div>;
    })}</div>{mem.map(function (m) {
      return (
        <div key={m.id} className="qbm-sched-row"><div className="qbm-sched-name"><span className="qbm-av">{m.name.charAt(0)}</span>{m.name}</div>{days.map(function (d) {
          var ss = inWeek.filter(function (s) { return s.member === m.id && s.date === d; });
          return (
            <div key={d} className="qbm-sched-cell" data-act={'qbm:shift:new:' + m.id + ':' + d}>{ss.map(function (s) {
              return <button key={s.id} type="button" className="qbm-shift" style={{ background: s.color }} data-act={'qbm:shift:edit:' + s.id}><b>{tLabel(s.start) + ' - ' + tLabel(s.end)}</b><span>{s.cust ? S.custName(s.cust) : s.title || 'Shift'}</span></button>;
            })}</div>
          );
        })}</div>
      );
    })}{inWeek.length ? null : <div className="qbm-sched-empty"><div>{ic('calendar')}<h3>No shifts scheduled for this week</h3><p>Add a shift to let your team know when and where to work.</p>{UI.btn('Add shift', { kind: 'primary', act: 'qbm:shift:new' })}</div></div>}</div>
  );
  return (
    <>{head('Schedule', <>{UI.feedbackLink()}{UI.btn('Add shift', { kind: 'primary', act: 'qbm:shift:new' })}</>)}
      <div className="qbm-weekbar"><button type="button" className="qb-icon-btn" data-act="qbm:week:-1" aria-label="Previous week">{ic('caretLeft')}</button>
        <button type="button" className="qb-btn qb-btn-tertiary qb-btn-sm" data-act="qbm:week:0">Today</button>
        <button type="button" className="qb-icon-btn" data-act="qbm:week:1" aria-label="Next week">{ic('caretRight')}</button>
        <b>{U.fmtDate(days[0], 'mon') + ' – ' + U.fmtDate(days[6], 'mon')}</b><span className="qb-grow"></span><span className="qb-muted">{inWeek.length + ' shift' + (inWeek.length === 1 ? '' : 's') + ' · ' + hm(hrs) + ' hours scheduled'}</span></div>{grid}
    </>
  );
}
QB.view('schedule', Schedule);
ACT.week = function (a) { V.weekOffset = +a[0] === 0 ? 0 : V.weekOffset + (+a[0]); QB.render(); };
var SHIFT_COLORS = ['#d7f0d1', '#d6ebfb', '#efe3fb', '#fde8cf', '#d4f3ef'];
ACT.shift = function (a) {
  var s = a[0] === 'edit' ? V.shifts.filter(function (x) { return x.id === a[1]; })[0] : null;
  var mem = team();
  var m = UI.modal(s ? 'Edit shift' : 'Add shift', <div className="qbm-form">
    {UI.field('Team member', UI.select('member', mem.map(function (x) { return [x.id, x.name]; }), s ? s.member : (a[1] || 'me')))}
    {UI.field('Date', UI.dateInput('date', s ? s.date : (a[2] || U.today())))}
    <div className="qbm-row2">{UI.field('Start time', UI.select('start', TIMES, s ? String(s.start) : '540'))}{UI.field('End time', UI.select('end', TIMES, s ? String(s.end) : '1020'))}</div>
    {UI.field('Customer (optional)', UI.select('cust', custOptions('No customer'), s ? s.cust : ''))}
    {UI.field('Title', UI.input('title', s ? s.title : '', { placeholder: 'e.g. Weekly gardening' }))}
    {UI.field('Notes', <textarea className="qb-input" name="notes" rows="3" defaultValue={s ? (s.notes == null ? '' : s.notes) : ''}></textarea>)}</div>,
  {
    buttons: (s ? [['Delete', 'tertiary', function () { V.shifts.splice(V.shifts.indexOf(s), 1); UI.toast('Shift deleted.'); QB.render(); }]] : []).concat([['Cancel', 'secondary'], ['Save', 'primary', function (md) {
      var date = U.parseDate(val(md, 'date')), st = +val(md, 'start'), en = +val(md, 'end');
      if (!err(md.querySelector('[name=date]'), !date)) return false;
      if (en <= st) { UI.toast('End time must be after start time.', 'err'); return false; }
      var o = s || { id: U.uid('sh'), color: SHIFT_COLORS[V.shifts.length % SHIFT_COLORS.length] };
      o.member = val(md, 'member'); o.date = date; o.start = st; o.end = en; o.cust = val(md, 'cust'); o.title = val(md, 'title'); o.notes = val(md, 'notes');
      if (!s) V.shifts.push(o);
      var ws = weekStart(); if (date < ws || date > U.addDays(ws, 6)) V.weekOffset += Math.floor(U.diffDays(date, ws) / 7);
      UI.toast(s ? 'Shift updated.' : 'Shift added.');
      QB.render();
    }]])
  });
  return m;
};
