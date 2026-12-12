/* QuickBooks Online test drive, Accounting app: Recurring transactions and
   My accountant (was the end of QuickBooks/qbo-accounting.js). */
import { QB, U, S } from './core.js';
import { UI } from './ui.jsx';
import { ST, ACT, CUR, redraw, changed, ic, view, Live, live, split, uniq, refocus, iconBtn, custByName, vendByName, bindCombos } from './accounting-base.jsx';

/* ═════════════════ Recurring transactions ═════════════════ */
var RC_TYPES = ['Bill', 'Check', 'Credit Card Credit', 'Deposit', 'Estimate', 'Expense', 'Invoice', 'Journal Entry', 'Purchase Order', 'Refund', 'Sales Receipt', 'Transfer', 'Vendor Credit'];
var RC_CUST = ['Invoice', 'Estimate', 'Sales Receipt', 'Refund', 'Credit Memo'], RC_NONE = ['Transfer', 'Journal Entry'];
function rcIds() { S.recurring.forEach(function (r) { if (!r.id) r.id = U.uid('rc'); }); }
function rcById(id) { rcIds(); return S.recurring.filter(function (r) { return r.id === id; })[0]; }
function advance(iso, interval) {
  var m = /Every\s*(\d+)?\s*(Day|Week|Month|Year)/i.exec(interval || '');
  if (!m || !iso) return iso;
  var n = +(m[1] || 1), u = m[2].toLowerCase();
  return u === 'day' ? U.addDays(iso, n) : u === 'week' ? U.addDays(iso, 7 * n) : u === 'month' ? U.addMonths(iso, n) : U.addMonths(iso, 12 * n);
}
function drawRecur() {
  var R = ST.recur, q = R.q.trim().toLowerCase();
  var all = S.recurring.slice().sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
  var ttypes = uniq(all.map(function (r) { return r.type; })).sort();
  var rows = all.filter(function (r) {
    if (R.type !== 'all' && r.txnType !== R.type) return false;
    if (R.ttype !== 'all' && r.type !== R.ttype) return false;
    return !q || (r.name + ' ' + r.payee + ' ' + r.type).toLowerCase().indexOf(q) >= 0;
  });
  var head = UI.pageHead('Recurring transactions', { crumb: 'Accounting', actions: <>{UI.btn('Reminder List', { kind: 'secondary', act: 'qba:rcr.reminders' })}{split('New', [['Run report', 'report:Recurring Template List']], { act: 'qba:rcr.new' })}</> });
  var jsx = (
    <>{head}
      <div className="qba-tools">{UI.field('Template type', UI.select('rtt', [['all', 'All'], ['Scheduled', 'Scheduled'], ['Reminder', 'Reminder'], ['Unscheduled', 'Unscheduled']], R.type, { 'data-rf': 'type' }))}
        {UI.field('Transaction type', UI.select('rtx', [['all', 'All']].concat(ttypes.map(function (t) { return [t, t]; })), R.ttype, { 'data-rf': 'ttype' }))}
        <div className="qb-search-box qba-search qba-self-end"><input className="qb-input" data-rcq="" placeholder="Filter by name" defaultValue={R.q} />{ic('search')}</div><span className="qb-grow"></span>{iconBtn('print', 'rcr.print', 'Print')}</div>
      <div className="qb-table-wrap"><table className="qb-table qba-rcr-table"><thead><tr><th>Template name</th><th>Type</th><th>Txn type</th><th>Interval</th><th>Previous date</th><th>Next date</th><th>Customer/Vendor</th><th className="ta-r">Amount</th><th className="ta-r">Action</th></tr></thead><tbody>
        {!rows.length ? <tr className="qb-empty-row"><td colSpan={9}>{all.length ? 'No templates match your filters.' : 'You don\'t have any recurring templates yet.'}</td></tr> : null}
        {rows.map(function (r) {
          return (
            <tr key={r.id} className={r.paused ? 'is-off' : ''}><td><button type="button" className="qb-link" data-act={'qba:rcr.edit|' + r.id}>{r.name}</button>{r.paused ? <>{' '}<span className="qba-status">Paused</span></> : null}</td>
              <td>{r.txnType}</td><td>{r.type}</td><td>{r.interval || ''}</td><td>{r.prev ? U.fmtDate(r.prev) : ''}</td><td>{r.next && !r.paused && r.txnType !== 'Unscheduled' ? U.fmtDate(r.next) : ''}</td>
              <td>{r.payee || ''}</td><td className="ta-r">{U.num(r.amount || 0)}</td>
              <td className="ta-r"><span className="qb-act"><button type="button" className="qb-link" data-act={'qba:rcr.edit|' + r.id}>Edit</button><button type="button" className="qb-act-caret" data-act={'qba:rcr.menu|' + r.id} aria-label="More actions">{ic('caretDown')}</button></span></td></tr>
          );
        })}
      </tbody></table></div></>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      el.oninput = function (e) { if (e.target.hasAttribute('data-rcq')) { R.q = e.target.value; redraw(); refocus(el, '[data-rcq]'); } };
      el.onchange = function (e) { var t = e.target; if (t.hasAttribute('data-rf')) { R[t.getAttribute('data-rf')] = t.value; redraw(); } };
    }
  };
}
view('recurring', function () { rcIds(); }, drawRecur);
ACT['rcr.print'] = function () { window.print(); };
ACT['rcr.menu'] = function (a, el) {
  var r = rcById(a[0]); if (!r) return;
  UI.menu(el, [['Use', 'qba:rcr.use|' + r.id], ['Duplicate', 'qba:rcr.dup|' + r.id], [r.paused ? 'Resume' : 'Pause', 'qba:rcr.pause|' + r.id], { label: 'Skip next date', act: 'qba:rcr.skip|' + r.id, disabled: r.txnType === 'Unscheduled' || r.paused }, ['Delete', 'qba:rcr.del|' + r.id]]);
};
ACT['rcr.use'] = function (a) {
  var r = rcById(a[0]); if (!r) return;
  var opts = { amount: r.amount, memo: r.memo || '', template: r }, c = custByName(r.payee), v = vendByName(r.payee);
  if (c) opts.cust = c.id;
  if (v) opts.payee = v.id;
  QB.openForm(r.type, opts);
};
ACT['rcr.dup'] = function (a) {
  var r = rcById(a[0]); if (!r) return;
  var c = JSON.parse(JSON.stringify(r)); c.id = U.uid('rc'); c.name = r.name + ' (copy)'; c.paused = false;
  S.recurring.push(c); changed('recurring'); UI.toast('Template duplicated.');
  rcEditor(c, false);
};
ACT['rcr.pause'] = function (a) {
  var r = rcById(a[0]); if (!r) return;
  r.paused = !r.paused; changed('recurring');
  UI.toast(r.paused ? r.name + ' is paused. It won\'t create transactions until you resume it.' : r.name + ' is running again.');
};
ACT['rcr.skip'] = function (a) {
  var r = rcById(a[0]); if (!r || !r.next) return;
  var was = r.next; r.next = advance(r.next, r.interval); changed('recurring');
  UI.toast('Skipped ' + U.fmtDate(was) + '. Next date is ' + U.fmtDate(r.next) + '.');
};
ACT['rcr.del'] = function (a) {
  var r = rcById(a[0]); if (!r) return;
  UI.confirm('Delete template?', 'Are you sure you want to delete "' + r.name + '"? Transactions it already created stay in your books.', 'Delete', function () {
    S.recurring.splice(S.recurring.indexOf(r), 1); changed('recurring'); UI.toast('Template deleted.');
  });
};
ACT['rcr.edit'] = function (a) { var r = rcById(a[0]); if (r) rcEditor(r, false); };
ACT['rcr.new'] = function () {
  UI.modal('Select the template type', UI.field('Transaction type', UI.select('rcnew', RC_TYPES, 'Invoice', { 'data-rcnew': '' })), {
    buttons: [['Cancel', 'secondary'], ['OK', 'primary', function (m) {
      var t = m.querySelector('[data-rcnew]').value;
      setTimeout(function () { rcEditor({ name: '', type: t, txnType: 'Scheduled', interval: 'Every Month', prev: '', next: U.today(), payee: '', amount: 0, memo: '' }, true); }, 0);
    }]]
  });
};
ACT['rcr.reminders'] = function () {
  var list = S.recurring.filter(function (r) { return r.txnType === 'Reminder' && !r.paused; });
  var m = UI.modal('Reminder List', list.length ? <table className="qb-table is-case"><thead><tr><th>Template</th><th>Txn type</th><th>Due</th><th>Customer/Vendor</th><th className="ta-r">Amount</th><th></th></tr></thead><tbody>{list.map(function (r) {
    return <tr key={r.id}><td>{r.name}</td><td>{r.type}</td><td>{r.next ? U.fmtDate(r.next) : ''}</td><td>{r.payee}</td><td className="ta-r">{U.num(r.amount)}</td><td className="ta-r"><button type="button" className="qb-link" data-ruse={r.id}>Use</button></td></tr>;
  })}</tbody></table> : <p>You don't have any reminders.</p>, { wide: true, buttons: [['Close', 'primary']] });
  m.el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ruse]'); if (!b) return;
    m.close();
    ACT['rcr.use']([b.getAttribute('data-ruse')]);
  });
};
function rcEditor(r, isNew) {
  var m = JSON.parse(JSON.stringify(r)), im = /Every\s*(\d+)?\s*(Day|Week|Month|Year)/i.exec(m.interval || '') || [null, '1', 'Month'];
  m.every = +(im[1] || 1); m.unit = im[2].charAt(0).toUpperCase() + im[2].slice(1).toLowerCase();
  m.advance = m.advance == null ? 0 : m.advance; m.endKind = m.endKind || 'None'; m.endVal = m.endVal || '';
  var side = RC_CUST.indexOf(m.type) >= 0 ? 'cust' : RC_NONE.indexOf(m.type) >= 0 ? 'none' : 'vend';
  /* what the plain page's paint() wrote in the drawer body */
  function content() {
    var lab = m.payee || '';
    return (
      <div className="qba-rd"><div className="qba-det-grid">{UI.field('Template name*', <input className="qb-input" data-tm="name" defaultValue={m.name} />)}
        {UI.field('Type', UI.select('tt', ['Scheduled', 'Reminder', 'Unscheduled'], m.txnType, { 'data-tm': 'txnType' }))}
        {m.txnType === 'Scheduled' ? UI.field('Create', <span className="qba-inline"><input className="qb-input qba-w60" data-tm="advance" defaultValue={String(m.advance)} /><span>days in advance</span></span>) : null}
        {m.txnType === 'Reminder' ? UI.field('Remind', <span className="qba-inline"><input className="qb-input qba-w60" data-tm="advance" defaultValue={String(m.advance)} /><span>days before the transaction date</span></span>) : null}
        {side !== 'none' ? UI.field(side === 'cust' ? 'Customer' : 'Payee', UI.comboHtml('tp', lab, side === 'cust' ? 'Choose a customer' : 'Choose a payee', { 'data-cb': side + '|tpl|payee', 'data-label': lab })) : null}
      </div>
        {m.txnType !== 'Unscheduled' ? (
          <div className="qba-rd-sec"><h3>Interval</h3><div className="qba-rd-row">{UI.select('tu', [['Day', 'Daily'], ['Week', 'Weekly'], ['Month', 'Monthly'], ['Year', 'Yearly']], m.unit, { 'data-tm': 'unit' })}
            <span>every</span><input className="qb-input qba-w60" data-tm="every" defaultValue={String(m.every)} /><span>{m.unit.toLowerCase() + '(s)'}</span></div>
            <div className="qba-det-grid">{UI.field('Start date', UI.dateInput('ts', U.parseDate(String(m.next || '').trim()) || U.today(), { 'data-tm': 'next' }))}
              {UI.field('End', UI.select('te', [['None', 'None'], ['By', 'By'], ['After', 'After']], m.endKind, { 'data-tm': 'endKind' }))}
              {m.endKind === 'By' ? UI.field('End date', UI.dateInput('tev', U.parseDate(String(m.endVal || '').trim()), { 'data-tm': 'endVal' })) : m.endKind === 'After' ? UI.field('Occurrences', <input className="qb-input" data-tm="endVal" defaultValue={String(m.endVal)} />) : null}</div></div>
        ) : null}
        <div className="qba-rd-sec"><h3>Details</h3><div className="qba-det-grid">{UI.field('Amount', <input className="qb-input ta-r" data-tm="amount" defaultValue={U.num(m.amount || 0).replace(/,/g, '')} inputMode="decimal" />)}
          {UI.field('Memo', <input className="qb-input" data-tm="memo" defaultValue={m.memo || ''} />)}</div>
          <p className="qba-muted">{'The full ' + m.type.toLowerCase() + ' (lines, terms, tax) opens when you select '}<b>Use</b> on the template.</p></div></div>
    );
  }
  var d = UI.drawer('Recurring ' + m.type, content, { wide: true, saveLabel: 'Save template', onSave: save });
  var body = d.el.querySelector('.qb-drawer-body');
  function combos() { bindCombos(body, function (inp, v, o) { m.payee = o ? o.label : ''; }); }
  function paint() { d.rebuild(); combos(); }
  body.addEventListener('input', function (e) { var k = e.target.getAttribute('data-tm'); if (k) m[k] = e.target.value; if (e.target.hasAttribute('data-cb')) m.payee = e.target.value.trim(); });
  body.addEventListener('change', function (e) { var k = e.target.getAttribute('data-tm'); if (!k) return; m[k] = e.target.value; if (k === 'txnType' || k === 'unit' || k === 'endKind') paint(); });
  function save() {
    if (!String(m.name).trim()) { UI.toast('Enter a template name.', 'err'); return false; }
    if (S.recurring.some(function (x) { return x !== r && x.name.toLowerCase() === String(m.name).trim().toLowerCase(); })) { UI.toast('Another template already uses that name.', 'err'); return false; }
    var n = Math.max(1, parseInt(m.every, 10) || 1), next = U.parseDate(String(m.next || '').trim()) || (m.txnType === 'Unscheduled' ? '' : U.today());
    r.name = String(m.name).trim(); r.txnType = m.txnType; r.payee = m.payee || ''; r.amount = U.r2(U.parseMoney(m.amount)); r.memo = m.memo || '';
    r.interval = m.txnType === 'Unscheduled' ? '' : 'Every ' + (n === 1 ? '' : n + ' ') + m.unit + (n === 1 ? '' : 's');
    r.next = m.txnType === 'Unscheduled' ? '' : next; r.advance = parseInt(m.advance, 10) || 0; r.endKind = m.endKind; r.endVal = m.endVal;
    if (isNew) { r.id = U.uid('rc'); r.prev = ''; S.recurring.push(r); }
    changed('recurring');
    UI.toast('Template saved.');
  }
  combos();
}

/* ═════════════════ My accountant ═════════════════ */
function drawAcctnt() {
  var list = ST.acctnt.list;
  var jsx = (
    <>{UI.pageHead('My accountant', { crumb: 'Accounting' })}
      <div className="qba-inv"><div className="qba-inv-copy"><h2>Invite your accountant</h2><p>Give your accountant access to your books. They can review your work, fix mistakes, and help you at tax time. Accountants don't count toward your user limit.</p>
        <div className="qba-inv-form">{UI.field('Accountant\'s email', <Live as="input" className="qb-input" type="email" data-ae="" placeholder="name@accountingfirm.com" />)}{UI.btn('Invite', { kind: 'primary', act: 'qba:acct.invite' })}</div>
        <p className="qba-muted qba-small">We'll email them an invite. Once they accept, they'll show up in the list below.</p></div><div className="qba-inv-art">{QB.art('docs')}</div></div>
      <h3 className="qba-h3">Accounting firm users</h3><div className="qb-table-wrap"><table className="qb-table qba-acct-table"><thead><tr><th>Name</th><th>Email</th><th>Access</th><th>Status</th><th>Invited</th><th className="ta-r">Action</th></tr></thead><tbody>
        {!list.length ? <tr className="qb-empty-row"><td colSpan={6}>You haven't invited an accountant yet.</td></tr> : null}
        {list.map(function (u, i) {
          return (
            <tr key={i}><td>{u.name ? u.name : <span className="qba-muted">--</span>}</td><td>{u.email}</td><td>Accountant</td><td><span className={'qba-status' + (u.status === 'Active' ? ' on' : ' pend')}>{u.status}</span></td><td>{U.fmtDate(u.date)}</td>
              <td className="ta-r"><span className="qb-act">{u.status === 'Invited' ? <button type="button" className="qb-link" data-act={'qba:acct.resend|' + i}>Resend invite</button> : <button type="button" className="qb-link" data-act={'qba:acct.view|' + i}>View</button>}
                <button type="button" className="qb-act-caret" data-act={'qba:acct.menu|' + i} aria-label="More actions">{ic('caretDown')}</button></span></td></tr>
          );
        })}
      </tbody></table></div>
      <div className="qba-pro">{ic('users')}<div><b>Don't have an accountant?</b><span>Find a QuickBooks ProAdvisor who knows your industry.</span></div><button type="button" className="qb-link" data-act="qba:acct.find">Find an accountant</button></div></>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      var inp = el.querySelector('[data-ae]');
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ACT['acct.invite']([]); });
    }
  };
}
view('my-accountant', null, drawAcctnt);
ACT['acct.invite'] = function () {
  var inp = CUR.el && CUR.el.querySelector('[data-ae]'), v = inp ? inp.value.trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { if (inp) live(inp).add('is-err'); return UI.toast('Enter a valid email address.', 'err'); }
  if (ST.acctnt.list.some(function (u) { return u.email.toLowerCase() === v.toLowerCase(); })) return UI.toast(v + ' was already invited.', 'err');
  ST.acctnt.list.push({ email: v, name: '', status: 'Invited', date: U.today() });
  UI.toast('Your invite was sent to ' + v + '.');
  redraw();
};
ACT['acct.resend'] = function (a) { var u = ST.acctnt.list[+a[0]]; if (u) { u.date = U.today(); UI.toast('We sent the invite to ' + u.email + ' again.'); redraw(); } };
ACT['acct.view'] = function (a) {
  var u = ST.acctnt.list[+a[0]]; if (!u) return;
  UI.modal(u.name || u.email, <><p>{u.email}</p><p>Access: Accountant. They can see and change everything except billing and subscriptions.</p></>, { buttons: [['Close', 'primary']] });
};
ACT['acct.menu'] = function (a, el) {
  var u = ST.acctnt.list[+a[0]]; if (!u) return;
  var items = [];
  if (u.status === 'Invited') items.push(['Mark as accepted (practice)', 'qba:acct.accept|' + a[0]]);
  items.push(['Delete', 'qba:acct.del|' + a[0]]);
  UI.menu(el, items);
};
ACT['acct.accept'] = function (a) {
  var u = ST.acctnt.list[+a[0]]; if (!u) return;
  u.status = 'Active'; u.name = u.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  UI.toast(u.email + ' accepted your invite.'); redraw();
};
ACT['acct.del'] = function (a) {
  var u = ST.acctnt.list[+a[0]]; if (!u) return;
  UI.confirm('Remove accountant?', u.email + ' will lose access to your books.', 'Remove', function () { ST.acctnt.list.splice(+a[0], 1); redraw(); UI.toast('Accountant removed.'); });
};
ACT['acct.find'] = function () {
  UI.modal('Find a ProAdvisor', <p>QuickBooks ProAdvisors are accountants and bookkeepers certified in QuickBooks. In QuickBooks Online this opens the ProAdvisor directory, where you can search by location and industry.</p>, { buttons: [['Got it', 'primary']] });
};
