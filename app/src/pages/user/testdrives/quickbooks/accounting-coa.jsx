/* QuickBooks Online test drive, Accounting app: Chart of accounts and the
   account registers (was that part of QuickBooks/qbo-accounting.js). */
import { QB, U, S, L } from './core.js';
import { UI } from './ui.jsx';
import {
  ST, ACT, redraw, changed, ic, view, split, uniq, inRange, refocus, downloadCsv, iconBtn, tick,
  acctEntries, otherSide, ruleNorm, ruleTexts, eachFeed
} from './accounting-base.jsx';

/* ═════════════════ Chart of accounts ═════════════════ */
var COA_PAGE = 75;
var SYS = { a_ar: 1, a_ap: 1, a_undep: 1, a_re: 1, a_obe: 1, a_uncA: 1, a_uncE: 1, a_uncI: 1, a_inv: 1 };
function coaRows() {
  var C = ST.coa, q = C.q.trim().toLowerCase(), order = QB.ACCOUNT_TYPES;
  var list = S.ordered().filter(function (a) {
    if (!C.inactive && a.active === false) return false;
    if (q && S.fullName(a.id).toLowerCase().indexOf(q) < 0 && String(a.number || '').toLowerCase().indexOf(q) < 0) return false;
    if (C.type === 'bs') return S.isBS(a);
    if (C.type === 'pl') return !S.isBS(a);
    if (C.type !== 'all') return a.type === C.type;
    return true;
  });
  var idx = list.map(function (a, i) { return { a: a, i: i }; });
  if (C.sort === 'name') idx.sort(function (x, y) { return S.fullName(x.a.id).toLowerCase().localeCompare(S.fullName(y.a.id).toLowerCase()) * (C.dir === 'asc' ? 1 : -1); });
  else if (C.sort === 'detail') idx.sort(function (x, y) { return String(x.a.detail || '').localeCompare(String(y.a.detail || '')) * (C.dir === 'asc' ? 1 : -1) || x.i - y.i; });
  else if (C.dir === 'desc') idx.sort(function (x, y) { return order.indexOf(y.a.type) - order.indexOf(x.a.type) || x.i - y.i; });
  return idx.map(function (o) { return o.a; });
}
function coaBal(a) {
  if (!S.isBS(a) || a.detail === 'Retained Earnings') return '';
  return U.num(a.parent ? L.balance(a.id, { children: false }) : L.balance(a.id));
}
function coaTh(key, label, cls) {
  var C = ST.coa, on = C.sort === key;
  return <th className={'is-sort ' + (cls || '')} data-act={'qba:coa.sort|' + key}><span>{label}</span>{on ? ic(C.dir === 'asc' ? 'caretUp' : 'caretDown', 'qb-sort-ic') : null}</th>;
}
function drawCoa() {
  var C = ST.coa, rows = coaRows(), total = rows.length, pages = Math.max(1, Math.ceil(total / COA_PAGE));
  if (C.page >= pages) C.page = pages - 1; if (C.page < 0) C.page = 0;
  var shown = rows.slice(C.page * COA_PAGE, (C.page + 1) * COA_PAGE);
  var from = total ? C.page * COA_PAGE + 1 : 0, to = Math.min(total, (C.page + 1) * COA_PAGE);
  var nChecked = Object.keys(C.checked).filter(function (k) { return C.checked[k]; }).length;
  var typeOpts = [['all', 'All'], ['bs', 'Balance sheet'], ['pl', 'Profit and loss']].concat(QB.ACCOUNT_TYPES.map(function (t) { return [t, t]; }));
  var pager = function () { return <span className="qba-pg"><button type="button" className="qb-link" data-act="qba:coa.page|-1" disabled={C.page ? undefined : true}>Previous</button><span>{from + ' - ' + to}</span><button type="button" className="qb-link" data-act="qba:coa.page|1" disabled={C.page < pages - 1 ? undefined : true}>Next</button></span>; };
  var head = UI.pageHead('Chart of accounts', {
    crumb: 'Accounting',
    actions: <><button type="button" className="qb-btn qb-btn-secondary" data-act="qba:coa.cleanup"><span>Clean up</span>{ic('caretDown')}</button>
      {UI.btn('Run report', { kind: 'secondary', act: 'qba:coa.runreport' })}{split('New account', [['Import', 'go:importdata']], { act: 'qba:coa.new' })}</>
  });
  var allOn = shown.length && shown.every(function (a) { return C.checked[a.id]; });
  var jsx = (
    <>{head}
      <div className="qba-tools"><div className="qb-search-box qba-search"><input className="qb-input" data-cq="" placeholder="Filter by name or number" defaultValue={C.q} />{ic('search')}</div>
        {UI.select('ctype', typeOpts, C.type, { 'data-ctype': '', 'aria-label': 'Account type' })}{nChecked ? <><span className="qba-muted">{nChecked + ' selected'}</span><button type="button" className="qb-link" data-act="qba:coa.clearsel">Clear</button></> : null}
        <span className="qb-grow"></span>{pager()}{iconBtn('export', 'coa.export', 'Export')}{iconBtn('print', 'coa.print', 'Print')}{iconBtn('gear', 'coa.gear', 'Settings')}</div>
      <div className="qb-table-wrap"><table className="qb-table qba-coa-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-cchk="all" defaultChecked={!!allOn} aria-label="Select all" /></th>
        {coaTh('name', 'Name')}{coaTh('type', 'Account type')}{C.hide.detail ? null : coaTh('detail', 'Detail type')}<th className="ta-r">QuickBooks balance</th>{C.hide.bank ? null : <th className="ta-r">Bank balance</th>}<th className="ta-r">Action</th></tr></thead><tbody>
        {!shown.length ? <tr className="qb-empty-row"><td colSpan={7}>No accounts match your filter.</td></tr> : null}
        {shown.map(function (a) {
          var dep = S.depth(a.id), bs = S.isBS(a), icn = a.type === 'Bank' ? ic('bank', 'qba-type-ic') : a.type === 'Credit Card' ? ic('card', 'qba-type-ic') : null;
          return (
            <tr key={a.id} className={a.active === false ? 'is-inactive' : ''}><td className="qb-col-chk"><input type="checkbox" data-cchk={a.id} defaultChecked={!!C.checked[a.id]} /></td>
              <td className="qba-coa-name"><span style={{ paddingLeft: (dep * 18) + 'px' }}>{dep ? <span className="qba-sub-arrow">↳</span> : null}{a.name}{a.active === false ? <>{' '}<span className="qba-muted">(deleted)</span></> : null}</span>{a.desc ? <div className="qba-sub" style={{ paddingLeft: (dep * 18) + 'px' }}>{a.desc}</div> : null}</td>
              <td><span className="qba-type">{icn}<span>{a.type}</span><span className={'qba-tag ' + (bs ? 'qba-tag-bal' : 'qba-tag-pl')}>{bs ? 'BAL' : 'P&L'}</span></span></td>
              {C.hide.detail ? null : <td>{a.detail || ''}</td>}<td className="ta-r">{coaBal(a)}</td>{C.hide.bank ? null : <td className="ta-r">{a.bankBalance != null ? U.num(a.bankBalance) : ''}</td>}
              <td className="ta-r">{coaAction(a)}</td></tr>
          );
        })}
      </tbody></table></div><div className="qba-pager-b">{pager()}</div></>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      el.oninput = function (e) { if (e.target.hasAttribute('data-cq')) { C.q = e.target.value; C.page = 0; redraw(); refocus(el, '[data-cq]'); } };
      el.onchange = function (e) {
        var t = e.target;
        if (t.hasAttribute('data-ctype')) { C.type = t.value; C.page = 0; return redraw(); }
        if (t.hasAttribute('data-cchk')) { var k = t.getAttribute('data-cchk'); if (k === 'all') shown.forEach(function (a) { C.checked[a.id] = t.checked; }); else C.checked[k] = t.checked; redraw(); }
      };
    }
  };
}
view('chartofaccounts', null, drawCoa);
function coaAction(a) {
  if (a.active === false) return <button type="button" className="qb-link" data-act={'qba:coa.activate|' + a.id}>Make active</button>;
  var bs = S.isBS(a);
  return (
    <span className="qb-act">{bs ? <button type="button" className="qb-link" data-act={'qba:coa.reg|' + a.id}>View register</button> : <button type="button" className="qb-link" data-act={'qba:coa.report|' + a.id}>Run report</button>}
      <button type="button" className="qb-act-caret" data-act={'qba:coa.menu|' + a.id} aria-label="More actions">{ic('caretDown')}</button></span>
  );
}
function setActive(id, on) {
  var a = S.acct[id]; if (!a) return;
  a.active = on;
  if (!on) S.accounts.forEach(function (c) { if (c.parent === id) setActive(c.id, false); });
  else if (a.parent && S.acct[a.parent] && S.acct[a.parent].active === false) setActive(a.parent, true);
}
function inactiveBlock(a) {
  if (!S.isBS(a)) return '';
  var bal = L.balance(a.id);
  return Math.abs(bal) > 0.004 ? bal : '';
}
ACT['coa.sort'] = function (a) { var C = ST.coa; if (C.sort === a[0]) C.dir = C.dir === 'asc' ? 'desc' : 'asc'; else { C.sort = a[0]; C.dir = 'asc'; } redraw(); };
ACT['coa.page'] = function (a) { ST.coa.page += +a[0]; redraw(); };
ACT['coa.clearsel'] = function () { ST.coa.checked = {}; redraw(); };
ACT['coa.new'] = function () { QB.openForm('Account', {}); };
ACT['coa.runreport'] = function () { QB.go('report', { name: 'Account List' }); };
ACT['coa.reg'] = function (a) { QB.go('register', { id: a[0] }); };
ACT['coa.report'] = function (a) { QB.go('report', { name: 'Account QuickReport', acct: a[0] }); };
ACT['coa.edit'] = function (a) { var acc = S.acct[a[0]]; if (acc) QB.openForm('Account', { account: acc }); };
ACT['coa.reconcile'] = function (a) { QB.go('reconcile', { acct: a[0] }); };
ACT['coa.print'] = function () { window.print(); };
ACT['coa.menu'] = function (a, el) {
  var acc = S.acct[a[0]]; if (!acc) return;
  var bs = S.isBS(acc), items = [['Edit', 'qba:coa.edit|' + acc.id], ['Make inactive (reduces usage)', 'qba:coa.inactive|' + acc.id]];
  if (bs) items.push(['Run report', 'qba:coa.report|' + acc.id]);
  if (acc.type === 'Bank' || acc.type === 'Credit Card') items.push(['Reconcile', 'qba:coa.reconcile|' + acc.id]);
  UI.menu(el, items);
};
ACT['coa.inactive'] = function (a) {
  var acc = S.acct[a[0]]; if (!acc) return;
  var bal = inactiveBlock(acc);
  if (bal !== '') {
    return UI.modal('You can\'t make this account inactive', <><p><b>{S.fullName(acc.id)}</b>{' has a balance of ' + U.money(bal) + '.'}</p><p>Move the balance to another account with a transfer or a journal entry first. Then you can make it inactive.</p></>, { buttons: [['OK', 'primary']] });
  }
  if (SYS[acc.id]) return UI.modal('This account can\'t be made inactive', <p>QuickBooks uses <b>{acc.name}</b> behind the scenes, so it has to stay active.</p>, { buttons: [['OK', 'primary']] });
  var kids = S.children(acc.id);
  UI.confirm('Make account inactive?', 'Are you sure you want to make ' + S.fullName(acc.id) + ' inactive?' + (kids.length ? ' Its sub-accounts will be made inactive too.' : '') + ' You can make it active again any time.', 'Yes, make inactive', function () {
    setActive(acc.id, false); changed('account'); UI.toast(acc.name + ' is now inactive.');
  });
};
ACT['coa.activate'] = function (a) { var acc = S.acct[a[0]]; if (!acc) return; setActive(acc.id, true); changed('account'); UI.toast(acc.name + ' is active again.'); };
ACT['coa.cleanup'] = function (a, el) { UI.menu(el, [['Merge accounts', 'qba:coa.merge'], ['Make inactive', 'qba:coa.bulkinactive'], ['Reclassify transactions', 'go:reclassify']], { alignLeft: true }); };
ACT['coa.bulkinactive'] = function () {
  var C = ST.coa, ids = Object.keys(C.checked).filter(function (k) { return C.checked[k] && S.acct[k] && S.acct[k].active !== false; });
  if (!ids.length) return UI.toast('Select the accounts you want to make inactive first.', 'err');
  var blocked = ids.filter(function (id) { return inactiveBlock(S.acct[id]) !== '' || SYS[id]; }), ok = ids.filter(function (id) { return blocked.indexOf(id) < 0; });
  var body = (
    <>{ok.length ? <><p>These accounts will be made inactive:</p><ul className="qba-ul">{ok.map(function (id) { return <li key={id}>{S.fullName(id)}</li>; })}</ul></> : null}
      {blocked.length ? <><p>These have a balance or are used by QuickBooks, so they'll stay active:</p><ul className="qba-ul">{blocked.map(function (id) { var b = inactiveBlock(S.acct[id]); return <li key={id}>{S.fullName(id) + (b !== '' ? ' (' + U.money(b) + ')' : '')}</li>; })}</ul></> : null}</>
  );
  UI.modal('Make accounts inactive', body, { buttons: ok.length ? [['Cancel', 'secondary'], ['Make inactive', 'primary', function () { ok.forEach(function (id) { setActive(id, false); }); C.checked = {}; changed('account'); UI.toast(ok.length + ' account' + (ok.length === 1 ? ' is' : 's are') + ' now inactive.'); }]] : [['OK', 'primary']] });
};
function isUnder(id, anc) { var a = S.acct[id]; while (a && a.parent) { if (a.parent === anc) return true; a = S.acct[a.parent]; } return false; }
ACT['coa.merge'] = function () {
  var all = S.ordered().filter(function (a) { return a.active !== false; });
  var fromOpts = [['', 'Select account']].concat(all.filter(function (a) { return !SYS[a.id] && !S.bankFeed[a.id]; }).map(function (a) { return [a.id, S.fullName(a.id) + ' (' + a.type + ')']; }));
  var toOpts = [['', 'Select account']].concat(all.map(function (a) { return [a.id, S.fullName(a.id) + ' (' + a.type + ')']; }));
  UI.modal('Merge accounts', <><p>Move every transaction from one account into another. The first account goes away after the merge. Both accounts need the same account type.</p><div className="qba-det-grid qba-one">
    {UI.field('Merge this account', UI.select('mfrom', fromOpts, ''))}{UI.field('Into this account', UI.select('mto', toOpts, ''))}</div><p className="qba-muted">You can't undo a merge.</p></>, {
    buttons: [['Cancel', 'secondary'], ['Merge', 'primary', function (m) {
      var from = m.querySelector('[name=mfrom]').value, to = m.querySelector('[name=mto]').value;
      if (!from || !to) { UI.toast('Choose both accounts.', 'err'); return false; }
      if (from === to) { UI.toast('Choose two different accounts.', 'err'); return false; }
      if (S.acct[from].type !== S.acct[to].type) { UI.toast('Both accounts need the same account type.', 'err'); return false; }
      if (isUnder(to, from)) { UI.toast('You can\'t merge an account into one of its own sub-accounts.', 'err'); return false; }
      S.txns.forEach(function (t) {
        if (t.account === from) t.account = to; if (t.toAccount === from) t.toAccount = to;
        (t.lines || []).forEach(function (l) { if (l.acct === from) l.acct = to; });
      });
      S.items.forEach(function (it) { if (it.incomeAcct === from) it.incomeAcct = to; if (it.expenseAcct === from) it.expenseAcct = to; });
      S.accounts.forEach(function (c) { if (c.parent === from) c.parent = to; });
      S.rules.forEach(function (r) { ruleNorm(r); if (r.assign.category === from) { r.assign.category = to; ruleTexts(r); } if (r.assign.transfer === from) { r.assign.transfer = to; ruleTexts(r); } });
      eachFeed(function (f) { if (f.category === from) f.category = to; if (f.transfer === from) f.transfer = to; });
      var name = S.fullName(from), into = S.fullName(to);
      S.accounts.splice(S.accounts.indexOf(S.acct[from]), 1); delete S.acct[from];
      delete ST.coa.checked[from];
      changed('account');
      UI.toast(name + ' was merged into ' + into + '.');
    }]]
  });
};
ACT['coa.export'] = function () {
  var rows = [['Name', 'Full name', 'Account type', 'Detail type', 'QuickBooks balance', 'Bank balance']];
  coaRows().forEach(function (a) { rows.push([a.name, S.fullName(a.id), a.type, a.detail || '', coaBal(a), a.bankBalance != null ? U.num(a.bankBalance) : '']); });
  downloadCsv('Chart of accounts.csv', rows);
};
ACT['coa.gear'] = function (a, el) {
  var C = ST.coa;
  UI.menu(el, [{ head: 'Columns' }, [tick(!C.hide.detail, 'Detail type'), 'qba:coa.col|detail'], [tick(!C.hide.bank, 'Bank balance'), 'qba:coa.col|bank'], { sep: true }, { head: 'Other' }, [tick(C.inactive, 'Include inactive'), 'qba:coa.col|inactive']]);
};
ACT['coa.col'] = function (a) { var C = ST.coa; if (a[0] === 'inactive') C.inactive = !C.inactive; else C.hide[a[0]] = !C.hide[a[0]]; redraw(); };

/* ═════════════════ Register ═════════════════ */
function regCols(a) {
  if (a.type === 'Bank') return { c1: 'PAYMENT', c2: 'DEPOSIT', c1inc: false };
  if (a.type === 'Credit Card') return { c1: 'CHARGE', c2: 'PAYMENT', c1inc: true };
  if (a.type === 'Accounts receivable (A/R)') return { c1: 'CHARGE', c2: 'PAYMENT', c1inc: true };
  if (a.type === 'Accounts payable (A/P)') return { c1: 'BILLED', c2: 'PAID', c1inc: true };
  return { c1: 'DECREASE', c2: 'INCREASE', c1inc: false };
}
function regKind(a) {
  return { 'Bank': 'Bank Register', 'Credit Card': 'Credit Card Register', 'Accounts receivable (A/R)': 'Accounts Receivable Register', 'Accounts payable (A/P)': 'Accounts Payable Register' }[a.type] || a.type + ' Register';
}
function regAddTypes(a) {
  if (a.type === 'Bank') return ['Check', 'Deposit', 'Sales Receipt', 'Receive Payment', 'Bill Payment', 'Refund', 'Expense', 'Transfer', 'Journal Entry'];
  if (a.type === 'Credit Card') return ['Expense', 'Credit Card Credit', 'Bill Payment', 'Transfer', 'Journal Entry'];
  if (a.type === 'Accounts receivable (A/R)') return ['Invoice', 'Receive Payment', 'Credit Memo', 'Journal Entry'];
  if (a.type === 'Accounts payable (A/P)') return ['Bill', 'Bill Payment', 'Vendor Credit', 'Journal Entry'];
  return ['Journal Entry', 'Transfer'];
}
view('register', function (params) {
  var id = params.id || params.acct;
  if (!S.acct[id]) id = 'a_chk';
  if (ST.reg.id !== id) ST.reg = { id: id, q: '', range: 'all', status: 'all', type: 'all', dir: 'asc' };
}, function (params) {
  var id = params.id || params.acct;
  if (!S.acct[id]) id = 'a_chk';
  return drawReg(id);
});
function drawReg(id) {
  var G = ST.reg, a = S.acct[id], cols = regCols(a), all = acctEntries(id), open = 0, hasHidden = false, openDate = '';
  all.forEach(function (e) { if (e.t.hidden) { open = U.r2(open + e.inc); hasHidden = true; if (!openDate || e.t.date < openDate) openDate = e.t.date; } });
  var bal = open, vis = all.filter(function (e) { return !e.t.hidden; });
  vis.forEach(function (e) { bal = U.r2(bal + e.inc); e.bal = bal; });
  var q = G.q.trim().toLowerCase();
  var types = uniq(vis.map(function (e) { return e.t.type; })).sort();
  var rows = vis.filter(function (e) {
    if (!inRange(e.t.date, G.range)) return false;
    if (G.type !== 'all' && e.t.type !== G.type) return false;
    var c = ST.cleared[e.t.id] || '';
    if (G.status === 'cleared' && c !== 'C') return false;
    if (G.status === 'reconciled' && c !== 'R') return false;
    if (G.status === 'none' && c) return false;
    if (q && ([e.t.no, e.t.type, S.payeeName(e.t), otherSide(e.t, id), e.t.memo, e.p.desc, U.num(Math.abs(e.inc))].join(' ').toLowerCase().indexOf(q) < 0)) return false;
    return true;
  });
  var filtered = q || G.range !== 'all' || G.type !== 'all' || G.status !== 'all';
  if (G.dir === 'desc') rows = rows.slice().reverse();
  var addT = regAddTypes(a);
  function amtCells(inc) {
    var v = U.num(Math.abs(inc)), first = cols.c1inc ? inc > 0 : inc < 0;
    return <><td className="ta-r">{first ? v : ''}</td><td className="ta-r">{first ? '' : v}</td></>;
  }
  var head = (
    <>
      <div className="qb-crumb"><a href="#/chartofaccounts">{ic('caretLeft', 'qba-crumb-ic')}Back to Chart of accounts</a></div>
      <div className="qba-reg-head"><div><div className="qba-reg-kind">{regKind(a)}</div><button type="button" className="qba-acct-dd" data-act="qba:reg.acctMenu">{a.type === 'Bank' ? ic('bank') : a.type === 'Credit Card' ? ic('card') : null}<span>{S.fullName(id)}</span>{ic('caretDown')}</button></div><span className="qb-grow"></span>
        {(a.type === 'Bank' || a.type === 'Credit Card') ? UI.btn('Reconcile', { kind: 'tertiary', act: 'qba:coa.reconcile|' + id }) : null}
        <div className="qba-reg-end"><small>ENDING BALANCE</small><b>{U.money(bal)}</b></div></div>
    </>
  );
  var tools = (
    <div className="qba-tools"><span className="qba-sm">{split('Add ' + addT[0].toLowerCase(), addT.map(function (t) { return [t, 'qba:reg.add|' + t]; }), { act: 'qba:reg.add|' + addT[0], kind: 'secondary' })}</span>
      <div className="qb-search-box qba-search"><input className="qb-input" data-gq="" placeholder="Find by memo, ref no., payee or amount" defaultValue={G.q} />{ic('search')}</div>
      {UI.select('grange', U.RANGES, G.range, { 'data-gf': 'range', 'aria-label': 'Date' })}
      {UI.select('gstatus', [['all', 'All statuses'], ['cleared', 'Cleared'], ['reconciled', 'Reconciled'], ['none', 'No status']], G.status, { 'data-gf': 'status', 'aria-label': 'Reconcile status' })}
      {UI.select('gtype', [['all', 'All transaction types']].concat(types.map(function (t) { return [t, t]; })), G.type, { 'data-gf': 'type', 'aria-label': 'Transaction type' })}
      {filtered ? <button type="button" className="qb-link" data-act="qba:reg.reset">Reset</button> : null}<span className="qb-grow"></span>
      {iconBtn('print', 'reg.print', 'Print')}{iconBtn('export', 'reg.export|' + id, 'Export')}</div>
  );
  var openRow = hasHidden && !filtered ? <tr key="open" className="qba-reg-open"><td>{U.fmtDate(openDate)}</td><td><div className="qba-sub">Journal Entry</div></td><td><div>Opening balance</div></td><td></td>{amtCells(open)}<td className="ta-c"><span className="qba-clr r">R</span></td><td className="ta-r">{U.num(open)}</td></tr> : null;
  var jsx = (
    <>{head}{tools}
      <div className="qb-table-wrap"><table className="qb-table qba-reg-table"><thead><tr><th className="is-sort" data-act="qba:reg.sort"><span>DATE</span>{ic(G.dir === 'asc' ? 'caretUp' : 'caretDown', 'qb-sort-ic')}</th>
        <th>REF NO.<div className="qba-th2">TYPE</div></th><th>PAYEE<div className="qba-th2">ACCOUNT</div></th><th>MEMO</th><th className="ta-r">{cols.c1}</th><th className="ta-r">{cols.c2}</th><th className="ta-c qba-w40">✓</th><th className="ta-r">BALANCE</th></tr></thead><tbody>
        <tr className="qba-reg-add"><td colSpan={8}><button type="button" className="qb-link" data-act={'qba:reg.add|' + addT[0]}>{ic('plus')}{'Add ' + addT[0].toLowerCase()}</button></td></tr>
        {G.dir === 'asc' ? openRow : null}
        {!rows.length && !openRow ? <tr className="qb-empty-row"><td colSpan={8}>No transactions match your filters.</td></tr> : null}
        {rows.map(function (e) {
          var t = e.t, c = ST.cleared[t.id] || '';
          return (
            <tr key={e.key} className="is-click" data-act={'txn:' + t.id}><td className="qba-nowrap">{U.fmtDate(t.date)}</td><td><div>{t.no || ''}</div><div className="qba-sub">{t.type}</div></td>
              <td><div>{S.payeeName(t)}</div><div className="qba-sub qba-ellip">{otherSide(t, id)}</div></td><td className="qba-ellip">{t.memo || e.p.desc || ''}</td>{amtCells(e.inc)}
              <td className="ta-c"><button type="button" className={'qba-clr ' + c.toLowerCase()} data-act={'qba:reg.clr|' + t.id} title={c === 'R' ? 'Reconciled' : c === 'C' ? 'Cleared' : 'Not cleared'}>{c || ' '}</button></td><td className="ta-r">{U.num(e.bal)}</td></tr>
          );
        })}
        {G.dir === 'desc' ? openRow : null}
      </tbody></table></div><div className="qba-reg-foot qba-muted">{rows.length + ' transaction' + (rows.length === 1 ? '' : 's') + (filtered ? ' match your filters' : '')}</div></>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      el.oninput = function (ev) { if (ev.target.hasAttribute('data-gq')) { G.q = ev.target.value; redraw(); refocus(el, '[data-gq]'); } };
      el.onchange = function (ev) { var t = ev.target; if (t.hasAttribute('data-gf')) { G[t.getAttribute('data-gf')] = t.value; redraw(); } };
    }
  };
}
ACT['reg.sort'] = function () { ST.reg.dir = ST.reg.dir === 'asc' ? 'desc' : 'asc'; redraw(); };
ACT['reg.reset'] = function () { var G = ST.reg; G.q = ''; G.range = 'all'; G.status = 'all'; G.type = 'all'; redraw(); };
ACT['reg.print'] = function () { window.print(); };
ACT['reg.acctMenu'] = function (a, el) {
  UI.menu(el, S.ordered().filter(function (x) { return S.isBS(x) && x.active !== false; }).map(function (x) { return [S.fullName(x.id), 'qba:reg.go|' + x.id]; }), { alignLeft: true });
};
ACT['reg.go'] = function (a) { QB.go('register', { id: a[0] }); };
ACT['reg.add'] = function (a) { var id = ST.reg.id; QB.openForm(a[0], { account: id, acct: id }); };
ACT['reg.clr'] = function (a) {
  var c = ST.cleared[a[0]];
  if (c === 'R') return UI.toast('This transaction is reconciled. Change it from the reconciliation instead.', 'err');
  if (c === 'C') delete ST.cleared[a[0]]; else ST.cleared[a[0]] = 'C';
  redraw();
};
ACT['reg.export'] = function (a) {
  var id = a[0], acc = S.acct[id], cols = regCols(acc), bal = 0, rows = [['Date', 'Ref no.', 'Type', 'Payee', 'Account', 'Memo', cols.c1, cols.c2, 'Status', 'Balance']];
  acctEntries(id).forEach(function (e) {
    bal = U.r2(bal + e.inc);
    if (e.t.hidden) return;
    var first = cols.c1inc ? e.inc > 0 : e.inc < 0, v = U.num(Math.abs(e.inc));
    rows.push([U.fmtDate(e.t.date), e.t.no || '', e.t.type, S.payeeName(e.t), otherSide(e.t, id), e.t.memo || '', first ? v : '', first ? '' : v, ST.cleared[e.t.id] || '', U.num(bal)]);
  });
  downloadCsv(acc.name + ' register.csv', rows);
};
