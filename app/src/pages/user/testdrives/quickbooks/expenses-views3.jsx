/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Expenses & Bills app, last views
   (was the end of QuickBooks/qbo-expenses.js): mileage, contractors,
   1099FilingDetails, and the trip, W-9 and 1099 dialogs.
   ══════════════════════════════════════════════════════════ */
import { useReducer } from 'react';
import { QB, U, S } from './core.js';
import { UI, H, on, now } from './ui.jsx';
import {
  st, ic, sum, plural, rerender, actLinks, iconBtn, modalK, vendorIdByName, paidAccrual, lines1099, amount1099, MILE_RATE
} from './expenses-lib.jsx';

/* ═════════════ Mileage ═════════════ */
export function tripDeduction(t) { return t.purpose === 'Business' ? U.r2(t.miles * MILE_RATE) : 0; }
var CAR = '<path d="M10 150h220" stroke="#d4d7dc" stroke-width="4" stroke-linecap="round"/><path d="M30 150c0-8 0-20 6-28l18-26c4-6 10-10 18-10h70c8 0 14 3 19 9l22 27h24c10 0 18 8 18 18v10z" fill="#2ca01c"/>' +
  '<path d="M62 100l12-16c2-3 5-4 8-4h26v20zM118 80h24c4 0 7 2 9 4l13 16h-46z" fill="#d9f2d4"/><circle cx="70" cy="150" r="17" fill="#393a3d"/><circle cx="70" cy="150" r="7" fill="#d4d7dc"/><circle cx="176" cy="150" r="17" fill="#393a3d"/><circle cx="176" cy="150" r="7" fill="#d4d7dc"/>' +
  '<path d="M150 30c0-11 9-20 20-20s20 9 20 20c0 15-20 34-20 34s-20-19-20-34z" fill="#0077c5"/><circle cx="170" cy="30" r="7" fill="#fff"/><path d="M40 40h60M40 54h40" stroke="#eceef1" stroke-width="6" stroke-linecap="round"/>';
function carArt() { return <svg viewBox="0 0 240 170" {...H(CAR)} />; }
export function tripModal() {
  modalK('Add trip', <div className="qbe-mform qbe-mgrid">
    {UI.field('Trip date', UI.dateInput('tdate', U.today()))}
    {UI.field('Miles', UI.input('miles', '', { inputMode: 'decimal', placeholder: '0.0' }))}
    {UI.field('Start location', UI.input('start', '', { placeholder: 'Address or place' }))}
    {UI.field('End location', UI.input('end', '', { placeholder: 'Address or place' }))}
    {UI.field('Trip purpose', UI.select('purpose', ['Business', 'Personal'], 'Business'))}
    {UI.field('Vehicle', UI.select('vehicle', ['Truck', 'Add a vehicle later'], 'Truck'))}
    <label className="qb-field qbe-span2"><span className="qb-label">Notes</span><textarea className="qb-input" name="notes" rows="2" placeholder="Client visit, supply run..."></textarea></label>
    <p className="qb-muted qbe-small qbe-span2">{'Business trips are deducted at ' + (MILE_RATE * 100) + '¢ per mile.'}</p></div>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
      var g = function (n) { return m.querySelector('[name=' + n + ']').value.trim(); };
      var d = U.parseDate(g('tdate')), mi = U.parseMoney(g('miles'));
      if (!d) { UI.toast('Enter the trip date as mm/dd/yyyy.', 'err'); return false; }
      if (!(mi > 0)) { UI.toast('Enter the miles for this trip.', 'err'); return false; }
      st.trips.push({ id: U.uid('trip'), date: d, miles: U.r2(mi), start: g('start'), end: g('end'), purpose: g('purpose'), vehicle: g('vehicle'), notes: g('notes') });
      st.trips.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      UI.toast('Trip added.'); rerender();
    }]]
  });
}
function Mileage() {
  var trips = st.trips;
  var head = UI.pageHead('Mileage', { actions: <>{UI.feedbackLink()}{trips.length ? iconBtn('export', 'qbe:mileexport', 'Export') : null}{UI.btn('Add trip', { kind: 'primary', act: 'qbe:addtrip', icon: 'plus' })}</> });
  if (!trips.length) {
    return <>{head}{UI.hero({ grey: true, title: 'Track your mileage', lead: 'Every business mile you drive could lower your tax bill.',
      body: <ul className="qbe-ticks"><li>{ic('check')}Add trips by hand, or turn on automatic tracking in the QuickBooks mobile app.</li><li>{ic('check')}Sort trips into business and personal with a tap.</li><li>{ic('check')}{'We work out your deduction at the standard rate of ' + (MILE_RATE * 100) + '¢ per mile.'}</li></ul>,
      actions: <>{UI.btn('Add trip', { kind: 'primary', act: 'qbe:addtrip' })}{UI.btn('Get the mobile app', { kind: 'tertiary', act: 'info:mobile' })}</>, art: carArt() })}</>;
  }
  var biz = trips.filter(function (t) { return t.purpose === 'Business'; });
  var miles = sum(trips, function (t) { return t.miles; }), bmiles = sum(biz, function (t) { return t.miles; }), ded = sum(trips, tripDeduction);
  return (
    <>
      {head}
      <div className="qbe-stats">
        <div className="qbe-stat"><span>Business miles</span><b>{U.num(bmiles)}</b></div>
        <div className="qbe-stat"><span>Total miles</span><b>{U.num(miles)}</b></div>
        <div className="qbe-stat is-green"><span>Potential deduction</span><b>{U.money(ded)}</b></div>
        <div className="qbe-stat"><span>Trips</span><b>{trips.length}</b></div></div>
      {UI.table({ className: 'qbe-tbl' }, [
        { key: 'date', label: 'Date', render: function (t) { return U.fmtDate(t.date); } },
        { key: 'route', label: 'Trip', sort: false, render: function (t) { return <>{(t.start || 'Start') + ' '}{ic('caretRight', 'qbe-tiny')}{' ' + (t.end || 'End')}{t.notes ? <div className="qb-muted qbe-small">{t.notes}</div> : null}</>; } },
        { key: 'purpose', label: 'Purpose', render: function (t) { return <button type="button" className={'qbe-tag ' + (t.purpose === 'Business' ? 'is-green' : '')} data-act={'qbe:tripkind:' + t.id} title="Switch purpose">{t.purpose}</button>; } },
        { key: 'miles', label: 'Miles', align: 'right', render: function (t) { return U.num(t.miles); } },
        { key: 'ded', label: 'Deduction', align: 'right', sort: function (t) { return tripDeduction(t); }, render: function (t) { return U.money(tripDeduction(t)); } },
        { key: 'act', label: 'Action', align: 'right', sort: false, render: function (t) { return <button type="button" className="qb-link" data-act={'qbe:deltrip:' + t.id}>Delete</button>; } }
      ], trips, { sortKey: 'date', sortDir: 'desc', footer: <tr><td colSpan="3">Total</td><td className="ta-r">{U.num(miles)}</td><td className="ta-r">{U.money(ded)}</td><td></td></tr> })}
    </>
  );
}
QB.view('mileage', Mileage);

/* ═════════════ Contractors ═════════════ */
function contractorPaid(c) {
  var vid = vendorIdByName(c.name);
  return vid ? paidAccrual(vid) : (+c.paid || 0);
}
export function requestW9(i) {
  var c = S.contractors[i]; if (!c) return;
  if (!c.email) {
    modalK('Request W-9', <><p>{'Add an email address for ' + c.name + ' so we can send the W-9 request.'}</p>{UI.field('Email', UI.input('email', '', { type: 'email' }))}</>, {
      buttons: [['Cancel', 'secondary'], ['Send request', 'primary', function (m) {
        var e = m.querySelector('[name=email]').value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { UI.toast('Enter a valid email address.', 'err'); return false; }
        c.email = e; c.w9 = 'Requested'; S.changed('contractors'); UI.toast('W-9 request sent to ' + e + '.');
      }]]
    });
    return;
  }
  c.w9 = 'Requested'; S.changed('contractors');
  UI.toast('W-9 request sent to ' + c.email + '.');
}
/* the contractors table, drawn again as the search changes */
var contrDraw = null;
function ContrTable({ cols }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  contrDraw = bump;
  var q = st.cq.trim().toLowerCase();
  var rows = S.contractors.map(function (c, i) { return { id: 'ct' + i, i: i, name: c.name || '', email: c.email || '', w9: c.w9 || 'Not requested', paid: contractorPaid(c) }; })
    .filter(function (r) { return !q || (r.name + ' ' + r.email).toLowerCase().indexOf(q) >= 0; });
  return UI.table({ className: 'qbe-tbl' }, cols, rows, { sortKey: 'name', sortDir: 'asc', empty: 'No contractors yet. Add one to start tracking 1099 payments.' });
}
function Contractors() {
  var need = S.contractors.filter(function (c) { return c.w9 !== 'Received'; }).length;
  var cols = [
    { key: 'name', label: 'Name', render: function (r) { var vid = vendorIdByName(r.name); return vid ? <a className="qb-name-link" href={'#/vendordetail?id=' + vid}>{r.name}</a> : <b>{r.name}</b>; } },
    { key: 'email', label: 'Email', render: function (r) { return r.email ? r.email : <span className="qb-muted">Missing</span>; } },
    { key: 'w9', label: 'W-9 status', render: function (r) { return <span className={'qbe-w9 is-' + r.w9.replace(/\s+/g, '-').toLowerCase()}>{r.w9}</span>; } },
    { key: 'paid', label: 'Paid this year', align: 'right', render: function (r) { return U.money(r.paid); } },
    { key: 'act', label: 'Action', align: 'right', sort: false, render: function (r) {
      var menu = [['Write check', 'qbe:cform:Check:' + r.i], ['Create expense', 'qbe:cform:Expense:' + r.i], ['Create bill', 'qbe:cform:Bill:' + r.i]];
      return r.w9 === 'Received' ? actLinks('Write check', 'qbe:cform:Check:' + r.i, [['Request W-9 again', 'qbe:w9:' + r.i], ['Create expense', 'qbe:cform:Expense:' + r.i], ['Create bill', 'qbe:cform:Bill:' + r.i]]) : actLinks(r.w9 === 'Requested' ? 'Resend W-9 request' : 'Request W-9', 'qbe:w9:' + r.i, menu);
    } }
  ];
  return (
    <>
      {UI.pageHead('Contractors', { actions: <>{UI.feedbackLink()}{UI.btn('Prepare 1099s', { kind: 'secondary', act: 'go:1099FilingDetails' })}{UI.btn('Add a contractor', { kind: 'primary', act: 'qbe:addcontr' })}</> })}
      {need ? <div className="qb-banner">{ic('info')}<span>{plural(need, 'contractor') + ' still ' + (need === 1 ? 'needs' : 'need') + ' to send a W-9. Request W-9 info now so you are ready to file 1099s in January.'}</span></div> : null}
      <div className="qbe-bar"><span className="qb-search-box qbe-search"><input className="qb-input" data-qbe="cq" placeholder="Find a contractor" defaultValue={st.cq} ref={on({
        input: function (e) { st.cq = e.target.value; if (contrDraw) now(contrDraw); }
      })} />{ic('search')}</span><span className="qb-grow"></span>{iconBtn('print', 'qbe:printpage', 'Print')}</div>
      <ContrTable cols={cols} />
    </>
  );
}
QB.view('contractors', Contractors);

/* ═════════════ 1099s ═════════════ */
var THRESHOLD = 600;
function vendors1099() { return S.vendors.filter(function (v) { return v.track1099 && v.active !== false; }).sort(function (a, b) { return a.name.localeCompare(b.name); }); }
function Filing1099() {
  var y = +U.today().slice(0, 4);
  var vs = vendors1099();
  var steps = [['Review your company info', 'Check your business name, address and tax ID.'], ['Choose the accounts you used to pay contractors', 'Map payments to 1099-NEC box 1 or leave them out.'], ['Check your contractors\' info', 'Make sure every contractor has an address and tax ID.'], ['Review and e-file', 'Send forms to the IRS and email copies to contractors.']];
  var intro = !st.p1099 ? UI.hero({ grey: true, title: 'Prepare your 1099s', lead: 'File ' + (y) + ' 1099-NEC forms for the contractors you paid ' + U.money(THRESHOLD) + ' or more.',
    body: <ol className="qbe-steps">{steps.map(function (s, i) { return <li key={i}><span className="qbe-stepno">{i + 1}</span><div><b>{s[0]}</b><div className="qb-muted">{s[1]}</div></div></li>; })}</ol>,
    actions: <>{UI.btn('Prepare 1099s', { kind: 'primary', act: 'qbe:prep1099' })}{UI.btn('Learn more', { kind: 'tertiary', act: 'qbe:howbills1099' })}</>, art: QB.art('docs') })
    : <div className="qb-banner">{ic('checkCircle')}<span>{'Your ' + y + ' 1099s were prepared on ' + U.fmtDate(st.p1099.date) + '. ' + plural(st.p1099.count, 'form') + ' ready to e-file. '}<button type="button" className="qb-link" data-act="qbe:prep1099">Review again</button></span></div>;
  var rows = vs.map(function (v) {
    var amt = amount1099(v.id);
    var addr = [v.street, v.city].filter(Boolean).join(', ');
    return { id: v.id, name: v.name, email: v.email || '', addr: addr, tin: st.taxIds[v.id] ? 'On file' : '', amount: amt, over: amt >= THRESHOLD, v: v };
  });
  var total = sum(rows, function (r) { return r.amount; }), needing = rows.filter(function (r) { return r.over; }).length;
  return (
    <>
      {UI.pageHead('1099s', { actions: <>{UI.feedbackLink()}<span className="qbe-year">{UI.select('qbeYear', [[String(y), String(y)]], String(y))}</span>{UI.btn('Prepare 1099s', { kind: 'primary', act: 'qbe:prep1099' })}</> })}
      {intro}
      <div className="qbe-stats"><div className="qbe-stat"><span>1099 contractors</span><b>{rows.length}</b></div><div className="qbe-stat"><span>Need a 1099-NEC</span><b>{needing}</b></div><div className="qbe-stat"><span>{'Total paid in ' + y + ' (1099 eligible)'}</span><b>{U.money(total)}</b></div></div>
      <h2 className="qbe-h2">Contractors you track for 1099s</h2><p className="qb-muted qbe-small">Payments by cash, check and bank transfer are included. Credit card and payment app payments are reported by the processor, so they are left out.</p>
      {UI.table({ className: 'qbe-tbl' }, [
        { key: 'name', label: 'Contractor', render: function (r) { return <a className="qb-name-link" href={'#/vendordetail?id=' + r.id}>{r.name}</a>; } },
        { key: 'email', label: 'Email', render: function (r) { return r.email ? r.email : <span className="qb-muted">Missing</span>; } },
        { key: 'addr', label: 'Address', render: function (r) { return r.addr ? r.addr : <span className="qbe-missing">Missing</span>; } },
        { key: 'tin', label: 'Tax ID', render: function (r) { return r.tin ? r.tin : <span className="qbe-missing">Missing</span>; } },
        { key: 'amount', label: 'Box 1 NEC', align: 'right', render: function (r) { return U.money(r.amount); } },
        { key: 'over', label: 'Status', render: function (r) { return r.over ? UI.statusHtml({ text: st.p1099 ? 'Ready to file' : 'Needs a 1099', tone: st.p1099 ? 'paid' : 'due' }) : <span className="qb-muted">{'Below ' + U.money0(THRESHOLD) + ' threshold'}</span>; } }
      ], rows, { sortKey: 'name', sortDir: 'asc', empty: 'No vendors are set up to track 1099 payments. Turn on "Track payments for 1099" in a vendor profile.',
        footer: rows.length ? <tr><td colSpan="4">Total</td><td className="ta-r">{U.money(total)}</td><td></td></tr> : null })}
    </>
  );
}
QB.view('1099FilingDetails', Filing1099);
export function about1099() {
  modalK('About 1099s', <><p>{'Businesses send a 1099-NEC to each independent contractor they paid ' + U.money(THRESHOLD) + ' or more during the year, and file a copy with the IRS by January 31.'}</p><p>QuickBooks totals what you paid each vendor marked "Track payments for 1099", leaves out card payments, and fills in the forms for you.</p></>, { buttons: [['Got it', 'primary']] });
}
/* The 1099 wizard: each step is drawn anew in the dialog, as before. */
export function prepare1099(step) {
  var y = +U.today().slice(0, 4), vs = vendors1099();
  var co = { name: S.company.legalName || S.company.name, street: S.company.street, city: S.company.city, state: S.company.state, zip: S.company.zip, ein: st.ein || '' };
  var cur = step || 1, m = null, box = null;
  function accts() {
    var set = {};
    vs.forEach(function (v) { lines1099(v.id).forEach(function (l) { set[l.acct] = U.r2((set[l.acct] || 0) + l.amount); }); });
    return Object.keys(set).map(function (a) { return { acct: a, amount: set[a] }; }).sort(function (a, b) { return S.fullName(a.acct).localeCompare(S.fullName(b.acct)); });
  }
  function body(n) {
    if (n === 1) {
      return <><h3>Review your company info</h3><p className="qb-muted">This appears on every 1099 you file.</p><div className="qbe-mform qbe-mgrid">
        {UI.field('Legal business name', UI.input('name', co.name))}{UI.field('Tax ID (EIN or SSN)', UI.input('ein', co.ein, { placeholder: 'XX-XXXXXXX', autoComplete: 'off' }))}
        {UI.field('Street address', UI.input('street', co.street))}{UI.field('City', UI.input('city', co.city))}{UI.field('State', UI.input('state', co.state))}{UI.field('ZIP code', UI.input('zip', co.zip))}</div></>;
    }
    if (n === 2) {
      var list = accts();
      return <><h3>Choose the accounts you used to pay contractors</h3><p className="qb-muted">Map each account to a 1099 box. Most contractor payments go in Box 1: Nonemployee compensation.</p>
        <table className="qb-table"><thead><tr><th>Account</th><th className="ta-r">{'Paid in ' + y}</th><th>1099 box</th></tr></thead><tbody>{list.length ? list.map(function (a) {
          return <tr key={a.acct}><td>{S.fullName(a.acct)}</td><td className="ta-r">{U.money(a.amount)}</td><td>{UI.select('box_' + a.acct, [['nec', 'Box 1: Nonemployee compensation (1099-NEC)'], ['rents', 'Box 1: Rents (1099-MISC)'], ['none', 'Not included']], st.box[a.acct] || 'nec', { 'data-acct': a.acct })}</td></tr>;
        }) : <tr className="qb-empty-row"><td colSpan="3">No eligible payments this year.</td></tr>}</tbody></table></>;
    }
    var rows = vs.map(function (v) { return { v: v, amt: amount1099(v.id) }; });
    return <><h3>Check your contractors' info</h3><p className="qb-muted">{'Contractors paid ' + U.money(THRESHOLD) + ' or more get a 1099-NEC.'}</p>
      <table className="qb-table"><thead><tr><th>Contractor</th><th>Address</th><th>Email</th><th className="ta-r">Box 1 total</th><th>1099</th></tr></thead><tbody>{rows.map(function (r) {
        var addr = [r.v.street, r.v.city].filter(Boolean).join(', ');
        return <tr key={r.v.id}><td>{r.v.name}</td><td>{addr ? addr : <span className="qbe-missing">Missing</span>}</td><td>{r.v.email ? r.v.email : <span className="qb-muted">—</span>}</td><td className="ta-r">{U.money(r.amt)}</td><td>{r.amt >= THRESHOLD ? <><span className="qbe-1099">{ic('check')}</span> Yes</> : <span className="qb-muted">Below threshold</span>}</td></tr>;
      })}</tbody></table></>;
  }
  function draw(n) { cur = n; m.rebuild(); }
  function save(n) {
    var g = function (nm) { var x = box.querySelector('[name=' + nm + ']'); return x ? x.value.trim() : ''; };
    if (n === 1) {
      co.name = g('name') || co.name; co.ein = g('ein'); co.street = g('street'); co.city = g('city'); co.state = g('state'); co.zip = g('zip');
      if (!co.street || !co.city || !co.zip) { UI.toast('Enter your full business address.', 'err'); return false; }
      st.ein = co.ein;
    }
    if (n === 2) U.$$('select[data-acct]', box).forEach(function (s) { st.box[s.dataset.acct] = s.value; });
    return true;
  }
  var click = function (e) {
    var b = e.target.closest('[data-wiz]'); if (!b) return;
    var n = +box.dataset.step;
    if (b.dataset.wiz === 'cancel') return m.close();
    if (b.dataset.wiz === 'back') return draw(n - 1);
    if (!save(n)) return;
    if (n < 3) return draw(n + 1);
    var count = vs.filter(function (v) { return amount1099(v.id) >= THRESHOLD; }).length;
    st.p1099 = { date: U.today(), count: count };
    m.close();
    UI.toast(plural(count, '1099-NEC form') + ' prepared. In the real product you would review and e-file them next.');
    if (QB.route.name === '1099FilingDetails') rerender(); else QB.go('1099FilingDetails');
  };
  m = modalK('Prepare ' + y + ' 1099s', function () {
    var n = cur;
    return (
      <div className="qbe-wiz" data-step={n} ref={(el) => { if (el) { box = el; on({ click: click })(el); } }}>
        <div className="qbe-wiz-steps">{['Company info', 'Accounts', 'Contractors'].map(function (s, i) { return <span key={i} className={i + 1 === n ? 'on' : i + 1 < n ? 'done' : ''}><i>{i + 1 < n ? ic('check') : i + 1}</i>{s}</span>; })}</div>
        <div className="qbe-wiz-body">{body(n)}</div><div className="qbe-wiz-foot">
          <button type="button" className="qb-btn qb-btn-tertiary" data-wiz="cancel">Cancel</button><span className="qb-grow"></span>
          {n > 1 ? <button type="button" className="qb-btn qb-btn-secondary" data-wiz="back">Back</button> : null}
          <button type="button" className="qb-btn qb-btn-primary" data-wiz="next">{n === 3 ? 'Finish preparing 1099s' : 'Next'}</button></div>
      </div>
    );
  }, { wide: true, sticky: true });
}
