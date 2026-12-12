/* QuickBooks Online test drive, Accounting app: Bank transactions
   (was the bank feed part of QuickBooks/qbo-accounting.js). */
import { useReducer } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, now } from './ui.jsx';
import {
  ST, ACT, redraw, changed, ic, view, Live, live, split, inRange, isCC, payeeLabel, refocus, downloadCsv, pickFiles, iconBtn, tick,
  cbx, bindCombos, lookupFor, ruleFor, feedRow, feedAccts, pendingCount, bankAmt, eff, modeOf, usedIds, undepOk, candAmt,
  hintCands, otherCands, TLBL, matchText, mcState, selectedMatches, postRow, undoRow, autoAdd, amtIn
} from './accounting-base.jsx';
import { openRule } from './accounting-rules.jsx';

var PAGE = 50;
var KINDS = [['all', 'All transactions'], ['in', 'Money in'], ['out', 'Money out'], ['cat', 'Categorized'], ['match', 'Matched'], ['rule', 'Rule applied'], ['review', 'Needs review']];
function kindOk(f, k) {
  switch (k) {
    case 'in': return !!f.received;
    case 'out': return !!f.spent;
    case 'cat': return f.state === 'pending' ? modeOf(f) !== 'match' : !!f.created;
    case 'match': return f.state === 'pending' ? modeOf(f) === 'match' : !!f.matchedIds;
    case 'rule': return !!ruleFor(f) || !!f.byRule;
    case 'review': return !!f.warn;
    default: return true;
  }
}
function searchOk(f, q) {
  if (!q) return true;
  var hay = [f.desc, U.fmtDate(f.date), f.spent ? U.num(f.spent) : '', f.received ? U.num(f.received) : '', String(f.spent || f.received || ''), f.memo, payeeLabel(eff(f).payee)].join(' ').toLowerCase();
  return hay.indexOf(q.toLowerCase()) >= 0;
}
function sortFeed(rows) {
  var B = ST.bank, k = B.sort, dir = B.dir === 'asc' ? 1 : -1;
  var idx = rows.map(function (f, i) { return { f: f, i: i }; });
  idx.sort(function (a, b) {
    var x, y;
    if (k === 'desc') { x = String(a.f.desc || '').toLowerCase(); y = String(b.f.desc || '').toLowerCase(); }
    else if (k === 'spent') { x = a.f.spent || 0; y = b.f.spent || 0; }
    else if (k === 'received') { x = a.f.received || 0; y = b.f.received || 0; }
    else { x = a.f.date; y = b.f.date; }
    return (x < y ? -1 : x > y ? 1 : 0) * dir || a.i - b.i;
  });
  return idx.map(function (o) { return o.f; });
}
function card(id) {
  var a = S.acct[id], B = ST.bank, n = pendingCount(id), cc = isCC(id);
  var bank = a.bankBalance == null ? null : (cc ? -a.bankBalance : a.bankBalance);
  var mins = Math.max(0, Math.floor((Date.now() - B.updated) / 60000));
  return (
    <div key={id} className={'qba-card' + (id === B.acct ? ' on' : '')} data-act={'qba:bank.acct|' + id} role="button" tabIndex={0}>
      <div className="qba-card-top"><span className="qba-card-ic">{ic(cc ? 'card' : 'bank')}</span><span className="qba-card-name">{a.name}</span>{n ? <span className="qba-count">{n}</span> : null}</div>
      <div className="qba-card-row"><span>Bank balance</span><b>{bank == null ? '--' : U.money(bank)}</b></div>
      <div className="qba-card-row"><span>Posted</span><b>{U.money(L.balance(id))}</b></div>
      <div className="qba-card-foot"><Live as="button" type="button" className="qba-refresh" data-act={'qba:bank.refresh|' + id} title="Update" aria-label="Update">{ic('refresh')}</Live><span>{mins + 'm'}</span></div></div>
  );
}
function sortTh(key, label, cls) {
  var B = ST.bank, on = B.sort === key;
  return <th key={key} className={'is-sort ' + (cls || '')} data-act={'qba:bank.sort|' + key}><span>{label}</span>{on ? ic(B.dir === 'asc' ? 'caretUp' : 'caretDown', 'qb-sort-ic') : null}</th>;
}
function mcCell(f, e, mode) {
  if (mode === 'match') {
    var c = hintCands(f), mc = ST.bank.mc[f.id], txt;
    var multi = f.hint && f.hint.multi && (f.matches || []).length > 1;
    if (mc && mc.touched) {
      var sel = selectedMatches(f);
      txt = !sel.length ? <span className="qba-muted">Select a record</span> : sel.length > 1 ? sel.length + ' records selected' : matchText(S.txn[sel[0]], f.account);
    } else if (!c.length) txt = <button type="button" className="qb-link" data-act={'qba:bank.findmatch|' + f.id}>No matches found. Find other match</button>;
    else if (multi || c.length > 1) txt = <button type="button" className="qb-link" data-act={'qba:bank.open|' + f.id}>{(multi ? f.matches.length : c.length) + ' matches found'}</button>;
    else txt = matchText(S.txn[c[0]], f.account);
    return <div className="qba-mcell"><span className="qba-badge-match">MATCH</span><span className="qba-mtext">{txt}</span></div>;
  }
  if (mode === 'transfer') {
    var other = f.transfer || (e.rule && e.rule.assign.transfer) || '';
    return <div className="qba-mcell"><span className="qba-badge-xfer">TRANSFER</span><span className="qba-mtext">{other ? (f.spent ? 'To ' : 'From ') + S.fullName(other) : <span className="qba-muted">Select an account</span>}</span></div>;
  }
  if (f.split && f.split.length) return <div className="qba-mcell"><span className="qba-split-tag">--Split--</span></div>;
  var warn = f.warn && !f.catSet ? <span className="qba-warn" title="QuickBooks isn't sure about this category. Review it before you post.">!</span> : null;
  var rule = e.rule ? <span className="qba-rule-tag" title={'Rule: ' + e.rule.name}>{ic('sparkle')}Rule</span> : null;
  return <div className="qba-catcell">{warn}{cbx('rc', 'cat', f.id + '|cat', S.fullName(e.cat), 'Select category')}{rule}</div>;
}
function actionSplit(f, mode) {
  var items = [['Exclude', 'qba:bank.exclude|' + f.id], ['Split', 'qba:bank.split|' + f.id], ['Find other match', 'qba:bank.findmatch|' + f.id], ['Create rule', 'qba:bank.rule|' + f.id]];
  return <span className="qba-sm">{split(mode === 'match' ? 'Match' : 'Post', items, { act: 'qba:bank.post|' + f.id, kind: 'secondary' })}</span>;
}
/* the split totals, drawn again as the amounts are typed */
var SDIFF = {};
function SDiff({ f }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  SDIFF[f.id] = bump;
  return splitDiff(f);
}
function splitTable(f) {
  return (
    <>
      <table className="qba-split"><thead><tr><th className="qba-w30">#</th><th>Category</th><th>Description</th>{f.spent ? <th>Customer</th> : null}<th className="ta-r qba-w120">Amount</th><th className="qba-w30"></th></tr></thead><tbody>
        {f.split.map(function (l, i) {
          return (
            <tr key={i}><td className="ta-c qba-muted">{i + 1}</td><td>{cbx('sa', 'cat', f.id + '|split|' + i, S.fullName(l.acct), 'Select category')}</td>
              <td><input className="qb-input" data-split={f.id + '|' + i + '|desc'} defaultValue={l.desc || ''} /></td>
              {f.spent ? <td>{cbx('sc', 'cust', f.id + '|splitcust|' + i, payeeLabel(l.cust), 'Select customer')}</td> : null}
              <td><input className="qb-input ta-r" data-split={f.id + '|' + i + '|amount'} defaultValue={l.amount == null ? '' : String(l.amount)} inputMode="decimal" /></td>
              <td className="ta-c"><button type="button" className="qb-icon-btn" data-act={'qba:bank.delSplit|' + f.id + '|' + i} aria-label="Delete line">{ic('trash')}</button></td></tr>
          );
        })}
      </tbody></table><div className="qba-split-foot"><button type="button" className="qb-link" data-act={'qba:bank.addSplit|' + f.id}>{ic('plus')}Add line</button><span className="qb-grow"></span><span data-sdiff={f.id}><SDiff f={f} /></span></div>
    </>
  );
}
function splitDiff(f) {
  var amt = U.r2(f.spent || f.received), sum = U.r2((f.split || []).reduce(function (s, l) { return s + U.parseMoney(l.amount); }, 0)), d = U.r2(amt - sum);
  return <>Original amount <b>{U.money(amt)}</b><span className="qba-dot-sep"></span>Total <b>{U.money(sum)}</b><span className="qba-dot-sep"></span><span className={Math.abs(d) > 0.004 ? 'qba-bad' : 'qba-good'}>Difference <b>{U.money(d)}</b></span></>;
}
function detail(f) {
  var mode = modeOf(f), e = eff(f), out = !!f.spent, id = f.id;
  var radios = [['cat', 'Categorize'], ['match', 'Match'], ['transfer', 'Record as transfer']].map(function (m) {
    return <label key={m[0]} className="qba-radio"><input type="radio" name={'bm_' + id} data-bmode={id} value={m[0]} defaultChecked={mode === m[0]} /><span>{m[1]}</span></label>;
  });
  var body, foot;
  var memo = UI.field('Memo', <textarea className="qb-input" rows={2} data-dmemo={id} placeholder="Add a memo" defaultValue={f.memo || ''} />, 'qba-f-memo');
  var bankDet = <div className="qba-det-bank"><span>BANK DETAIL</span>{f.desc ? f.desc : <i className="qba-muted">No description from the bank</i>}</div>;
  var attach = <button type="button" className="qb-link" data-act={'qba:bank.attach|' + id}>{ic('attach')}{f.attach ? f.attach : 'Add attachment'}</button>;
  if (mode === 'cat') {
    var payPh = out ? 'Select vendor' : f.side === 'c_none' ? 'Select payee' : 'Select customer';
    body = (
      <>
        <div className="qba-det-grid">{UI.field(out ? 'Vendor' : 'Customer', cbx('dp', out ? 'pout' : 'pin', id + '|payee', payeeLabel(e.payee), payPh))}
          {!f.split ? UI.field('Category', cbx('dc', 'cat', id + '|cat', S.fullName(e.cat), 'Select category')) : null}
          {!f.split && out ? UI.field('Customer', cbx('dcu', 'cust', id + '|cust', payeeLabel(f.cust), 'Select customer')) : null}
          {memo}</div>
        {f.split ? splitTable(f) : null}
        {bankDet}
      </>
    );
    foot = (
      <>{attach}{f.split ? <button type="button" className="qb-link" data-act={'qba:bank.unsplit|' + id}>Revert split</button> : <button type="button" className="qb-link" data-act={'qba:bank.split|' + id}>{ic('copy')}Split</button>}
        <button type="button" className="qb-link" data-act={'qba:bank.rule|' + id}>Create a rule</button><span className="qb-grow"></span>{UI.btn('Post', { kind: 'primary', act: 'qba:bank.post|' + id })}</>
    );
  } else if (mode === 'match') {
    var mc = mcState(f), hints = hintCands(f), ids = mc.all ? otherCands(f, mc.q) : hints, sel = selectedMatches(f), selMap = {};
    sel.forEach(function (k) { selMap[k] = 1; if (ids.indexOf(k) < 0) ids.unshift(k); });
    var sum = U.r2(sel.reduce(function (s, k) { return s + candAmt(S.txn[k], f.account); }, 0)), dif = U.r2(bankAmt(f) - sum);
    body = (
      <>
        <div className="qba-mhead"><b>{mc.all ? 'Find other records' : 'Records found'}</b>
          {mc.all ? <div className="qb-search-box qba-msearch"><input className="qb-input" data-mq={id} placeholder="Search by payee, amount or ref no." defaultValue={mc.q} />{ic('search')}</div> : null}</div>
        {!ids.length ? <div className="qba-mnone">We didn't find a record that matches this bank transaction. Try <button type="button" className="qb-link" data-act={'qba:bank.findmatch|' + id}>Find other records</button>, or categorize it instead.</div> : (
          <table className="qba-mtable"><thead><tr><th className="qba-w30"></th><th>Date</th><th>Type</th><th>Ref no.</th><th>Payee</th><th className="ta-r">Amount</th></tr></thead><tbody>{ids.map(function (tid) {
            var t = S.txn[tid];
            return <tr key={tid}><td><input type="checkbox" data-dm={id + '|' + tid} defaultChecked={!!selMap[tid]} /></td><td>{U.fmtDate(t.date)}</td><td>{TLBL[t.type] || t.type}</td><td>{t.no || ''}</td><td>{S.payeeName(t)}{undepOk(t) ? <>{' '}<span className="qba-sub">(Undeposited Funds)</span></> : null}</td><td className="ta-r">{U.money(candAmt(t, f.account))}</td></tr>;
          })}</tbody></table>
        )}
        <div className="qba-msum">Bank amount <b>{U.money(bankAmt(f))}</b><span className="qba-dot-sep"></span>Selected <b>{U.money(sum)}</b><span className="qba-dot-sep"></span><span className={Math.abs(dif) > 0.004 ? 'qba-bad' : 'qba-good'}>Difference <b>{U.money(dif)}</b></span></div>{bankDet}
      </>
    );
    foot = (
      <>{mc.all ? <button type="button" className="qb-link" data-act={'qba:bank.hints|' + id}>Show suggested matches</button> : <button type="button" className="qb-link" data-act={'qba:bank.findmatch|' + id}>Find other records</button>}
        <span className="qb-grow"></span>{UI.btn('Match', { kind: 'primary', act: 'qba:bank.post|' + id, disabled: !sel.length || Math.abs(dif) > 0.004 })}</>
    );
  } else {
    var other = f.transfer || (e.rule && e.rule.assign.transfer) || '';
    var opts = [['', 'Select account']].concat(S.accountsBy(['Bank', 'Credit Card', 'Other Current Assets', 'Fixed Assets', 'Other Assets', 'Other Current Liabilities', 'Long Term Liabilities', 'Equity']).filter(function (a) { return a.id !== f.account; }).map(function (a) { return [a.id, S.fullName(a.id)]; }));
    body = <><div className="qba-det-grid">{UI.field(out ? 'Transfer to' : 'Transfer from', UI.select('dx', opts, other, { 'data-dx': id }))}{memo}</div>{bankDet}</>;
    foot = <>{attach}<span className="qb-grow"></span>{UI.btn('Post', { kind: 'primary', act: 'qba:bank.post|' + id })}</>;
  }
  return <div className="qba-det"><div className="qba-det-modes">{radios}</div>{body}<div className="qba-det-foot">{foot}</div></div>;
}
function postedText(f) {
  if (f.created) {
    var t = S.txn[f.created];
    if (!t) return <><span className="qba-posted-k">Added</span>{' '}<span className="qba-muted">(record deleted)</span></>;
    return <><span className="qba-posted-k">Added</span>{' ' + t.type + ': ' + (f.how || '')}{f.byRule ? <>{' '}<span className="qba-rule-tag">{ic('sparkle')}Rule</span></> : null}</>;
  }
  if (f.matchedIds) {
    return <><span className="qba-posted-k">Matched</span>{' '}{f.matchedIds.map(function (id, i) {
      return [i ? <br key={'b' + i} /> : null, S.txn[id] ? matchText(S.txn[id], f.account) : <span key={'m' + i} className="qba-muted">Record deleted</span>];
    })}</>;
  }
  return null;
}
/* the same, as the plain page's text of it (for the export) */
function postedPlain(f) {
  if (f.created) {
    var t = S.txn[f.created];
    if (!t) return 'Added (record deleted)';
    return 'Added ' + U.esc(t.type + ': ' + (f.how || '')) + (f.byRule ? ' Rule' : '');
  }
  if (f.matchedIds) return 'Matched ' + f.matchedIds.map(function (id) { return S.txn[id] ? U.esc(matchText(S.txn[id], f.account)) : 'Record deleted'; }).join('');
  return '';
}
function drawBank() {
  var B = ST.bank;
  var head = UI.pageHead('Bank transactions', {
    crumb: 'Accounting',
    actions: <><Live as="button" type="button" className="qb-btn qb-btn-tertiary qba-update" data-act="qba:bank.update">{UI.icon('refresh')}<span>Update</span></Live>
      {split('Link account', [['Upload from file', 'qba:bank.upload'], ['Manage connections', 'qba:bank.manage']], { act: 'qba:bank.link' })}</>
  });
  if (!B.acct) {
    return { jsx: <>{head}<div className="qba-empty">{QB.art('phone')}<h2>Connect your bank to get started</h2><p>Link an account and QuickBooks brings in your transactions so you can categorize them.</p>{UI.btn('Link account', { kind: 'primary', act: 'qba:bank.link' })}</div></> };
  }
  var a = S.acct[B.acct], feed = S.bankFeed[B.acct] || [], cnt = { pending: 0, posted: 0, excluded: 0 };
  feed.forEach(function (f) { cnt[f.state] = (cnt[f.state] || 0) + 1; });
  var tabRows = feed.filter(function (f) { return f.state === B.tab; });
  var rows = sortFeed(tabRows.filter(function (f) { return inRange(f.date, B.range) && kindOk(f, B.kind) && searchOk(f, B.q); }));
  var total = rows.length, pages = Math.max(1, Math.ceil(total / PAGE));
  if (B.page >= pages) B.page = pages - 1; if (B.page < 0) B.page = 0;
  var shown = rows.slice(B.page * PAGE, B.page * PAGE + PAGE);
  var from = total ? B.page * PAGE + 1 : 0, to = Math.min(total, (B.page + 1) * PAGE);
  var checked = Object.keys(B.checked).filter(function (k) { return B.checked[k] && tabRows.some(function (f) { return f.id === k; }); });

  var top = <div className="qba-bk-top"><button type="button" className="qba-acct-dd" data-act="qba:bank.acctMenu">{ic(isCC(B.acct) ? 'card' : 'bank')}<span>{a.name}</span>{ic('caretDown')}</button></div>;
  var cards = <div className="qba-cards">{feedAccts().map(card)}</div>;
  var tabrow = (
    <div className="qba-tabrow"><div className="qb-tabs qba-tabs">
      <button type="button" className={B.tab === 'pending' ? 'on' : ''} data-act="qba:bank.tab|pending">{'Pending (' + cnt.pending + ')'}</button>
      <button type="button" className={B.tab === 'posted' ? 'on' : ''} data-act="qba:bank.tab|posted">Posted</button>
      <button type="button" className={B.tab === 'excluded' ? 'on' : ''} data-act="qba:bank.tab|excluded">Excluded</button></div><span className="qb-grow"></span>
      <button type="button" className="qb-link" data-act="qba:bank.prev">Switch to previous version</button><span className="qba-vsep"></span><button type="button" className="qb-link" data-act="qba:bank.register">Go to bank register</button></div>
  );
  var kindOpts = KINDS.map(function (k) { return [k[0], k[1] + ' (' + tabRows.filter(function (f) { return kindOk(f, k[0]); }).length + ')']; });
  var tools = (
    <div className="qba-tools"><div className="qb-search-box qba-search"><input className="qb-input" data-bq="" placeholder="Search by description, check number, or amount" defaultValue={B.q} />{ic('search')}</div>
      {UI.select('bkrange', U.RANGES, B.range, { 'data-bf': 'range', 'aria-label': 'Date' })}{UI.select('bkkind', kindOpts, B.kind, { 'data-bf': 'kind', 'aria-label': 'Filter' })}
      <span className="qb-grow"></span><span className="qba-pg"><button type="button" className="qb-icon-btn" data-act="qba:bank.page|-1" disabled={B.page ? undefined : true} aria-label="Previous page">{ic('caretLeft')}</button><span>{from + '-' + to + ' of ' + total}</span>
        <button type="button" className="qb-icon-btn" data-act="qba:bank.page|1" disabled={B.page < pages - 1 ? undefined : true} aria-label="Next page">{ic('caretRight')}</button><span className="qba-muted">{'Page ' + (B.page + 1) + ' of ' + pages}</span></span>
      {iconBtn('print', 'bank.print', 'Print')}{iconBtn('export', 'bank.export', 'Export')}{iconBtn('gear', 'bank.gear', 'Settings')}</div>
  );
  var batch = null;
  if (checked.length) {
    batch = (
      <div className="qba-batch"><b>{checked.length + ' selected'}</b>
        {B.tab === 'pending' ? <>{UI.btn('Post', { kind: 'primary', cls: 'qb-btn-sm', act: 'qba:bank.batch|post' })}{UI.btn('Categorize', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:bank.batch|categorize' })}{UI.btn('Exclude', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:bank.batch|exclude' })}</>
          : B.tab === 'posted' ? UI.btn('Undo', { kind: 'primary', cls: 'qb-btn-sm', act: 'qba:bank.batch|undo' })
            : <>{UI.btn('Restore', { kind: 'primary', cls: 'qb-btn-sm', act: 'qba:bank.batch|restore' })}{UI.btn('Delete', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:bank.batch|delete' })}</>}
        <button type="button" className="qb-link" data-act="qba:bank.clearsel">Clear selection</button></div>
    );
  }
  var allOn = shown.length && shown.every(function (f) { return B.checked[f.id]; });
  var heads = [<th key="chk" className="qb-col-chk"><input type="checkbox" data-bchk="all" defaultChecked={!!allOn} aria-label="Select all" /></th>, sortTh('date', 'Date'), sortTh('desc', 'Bank description'), sortTh('spent', 'Spent', 'ta-r'), sortTh('received', 'Received', 'ta-r')];
  if (B.tab === 'pending') {
    if (!B.hide.attach) heads.push(<th key="at" className="ta-c qba-w40" title="Attachments">{ic('attach', 'qba-th-ic')}</th>);
    if (!B.hide.memo) heads.push(<th key="me" className="ta-c qba-w40" title="Memo">{ic('comment', 'qba-th-ic')}</th>);
    if (!B.hide.payee) heads.push(<th key="ft">From/To</th>);
    heads.push(<th key="mc">Match/Categorize</th>, <th key="ac" className="ta-r">Action</th>);
  } else if (B.tab === 'posted') heads.push(<th key="ft">From/To</th>, <th key="cm">Categorized or matched</th>, <th key="ac" className="ta-r">Action</th>);
  else heads.push(<th key="ex">Excluded on</th>, <th key="ac" className="ta-r">Action</th>);
  var body = [];
  if (!shown.length) body.push(<tr key="empty" className="qb-empty-row"><td colSpan={heads.length}>{B.tab === 'pending' ? (tabRows.length ? 'No transactions match your filters.' : 'You\'re all caught up. There are no transactions to review.') : B.tab === 'posted' ? 'No posted transactions yet.' : 'No excluded transactions.'}</td></tr>);
  shown.forEach(function (f) {
    var chk = <td className="qb-col-chk"><input type="checkbox" data-bchk={f.id} defaultChecked={!!B.checked[f.id]} /></td>;
    var base = <><td className="qba-nowrap">{U.fmtDate(f.date)}</td><td className="qba-bk-desc">{f.desc ? f.desc : <span className="qba-muted">{' '}</span>}</td><td className="ta-r">{f.spent ? U.num(f.spent) : ''}</td><td className="ta-r">{f.received ? U.num(f.received) : ''}</td></>;
    if (B.tab === 'pending') {
      var e = eff(f), mode = modeOf(f), open = B.open === f.id, out = !!f.spent;
      var ft = null;
      if (!B.hide.payee) {
        if (mode === 'match') {
          var sm = selectedMatches(f), touched = (ST.bank.mc[f.id] || {}).touched, many = !touched && ((f.hint && f.hint.multi) || hintCands(f).length > 1);
          if (sm.length === 1 && !many) ft = <span className="qba-bk-payee">{S.payeeName(S.txn[sm[0]])}</span>;
        }
        else if (mode === 'cat') ft = cbx('rp', out ? 'pout' : 'pin', f.id + '|payee', payeeLabel(e.payee), out ? 'Select vendor' : f.side === 'c_none' ? 'Select payee' : 'Select customer');
      }
      var mcc = mcCell(f, e, mode), act = actionSplit(f, mode);
      body.push(
        <tr key={f.id} className={'qba-bk-row is-click' + (open ? ' is-open' : '') + (B.checked[f.id] ? ' is-chk' : '')} data-act={'qba:bank.toggle|' + f.id}>{chk}{base}
          {!B.hide.attach ? <td className="ta-c"><button type="button" className={'qba-plus' + (f.attach ? ' has' : '')} data-act={'qba:bank.attach|' + f.id} title={f.attach || 'Add attachment'} aria-label="Add attachment">{ic(f.attach ? 'attach' : 'plus')}</button></td> : null}
          {!B.hide.memo ? <td className="ta-c"><button type="button" className={'qba-plus' + (f.memo ? ' has' : '')} data-act={'qba:bank.memo|' + f.id} title={f.memo || 'Add memo'} aria-label="Add memo">{ic(f.memo ? 'comment' : 'plus')}</button></td> : null}
          {!B.hide.payee ? <td className="qba-bk-ft">{ft}</td> : null}
          <td className="qba-bk-mc">{mcc}</td><td className="ta-r qba-bk-act">{act}</td></tr>
      );
      if (open) body.push(<tr key={f.id + '-det'} className="qba-bk-detrow"><td colSpan={heads.length}>{detail(f)}</td></tr>);
    } else if (B.tab === 'posted') {
      var pt = f.created ? S.txn[f.created] : f.matched ? S.txn[f.matched] : null;
      body.push(
        <tr key={f.id} className={pt ? 'is-click' : undefined} data-act={pt ? 'txn:' + pt.id : undefined}>{chk}{base}<td>{pt ? S.payeeName(pt) : ''}</td><td className="qba-posted">{postedText(f)}</td>
          <td className="ta-r"><span className="qba-sm">{UI.btn('Undo', { kind: 'secondary', act: 'qba:bank.undo|' + f.id })}</span></td></tr>
      );
    } else {
      body.push(
        <tr key={f.id}>{chk}{base}<td className="qba-muted">{f.excludedOn ? U.fmtDate(f.excludedOn) : ''}</td><td className="ta-r">
          <span className="qba-sm">{split('Restore', [['Delete', 'qba:bank.delete|' + f.id]], { act: 'qba:bank.restore|' + f.id, kind: 'secondary' })}</span></td></tr>
      );
    }
  });
  var pager = total > PAGE ? <div className="qb-pager"><button type="button" data-act="qba:bank.page|-1" disabled={B.page ? undefined : true}>Previous</button><span>{from + '-' + to + ' of ' + total}</span><button type="button" data-act="qba:bank.page|1" disabled={B.page < pages - 1 ? undefined : true}>Next</button></div> : null;
  var jsx = (
    <>{head}{top}{cards}{tabrow}{tools}{batch}
      <div className="qb-table-wrap"><table className="qb-table is-case qba-bk-table"><thead><tr>{heads}</tr></thead><tbody>{body}</tbody></table></div>{pager}</>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      bindCombos(el, function (inp, v) {
        var p = inp.getAttribute('data-cb').split('|'), f = feedRow(p[1]);
        if (!f) return;
        setBankField(f, p[2], +p[3], v);
        redraw();
      });
      el.onchange = function (ev) {
        var t = ev.target, f;
        if (t.hasAttribute('data-bchk')) {
          var k = t.getAttribute('data-bchk');
          if (k === 'all') shown.forEach(function (r) { B.checked[r.id] = t.checked; }); else B.checked[k] = t.checked;
          return redraw();
        }
        if (t.hasAttribute('data-bf')) { B[t.getAttribute('data-bf')] = t.value; B.page = 0; return redraw(); }
        if (t.hasAttribute('data-bmode')) { B.mode[t.getAttribute('data-bmode')] = t.value; return redraw(); }
        if (t.hasAttribute('data-dm')) {
          var dp = t.getAttribute('data-dm').split('|'); f = feedRow(dp[0]); if (!f) return;
          var mc = mcState(f);
          if (!mc.touched) { mc.sel = {}; selectedMatches(f).forEach(function (x) { mc.sel[x] = true; }); mc.touched = true; }
          mc.sel[dp[1]] = t.checked;
          return redraw();
        }
        if (t.hasAttribute('data-dx')) { f = feedRow(t.getAttribute('data-dx')); if (f) { f.transfer = t.value; redraw(); } return; }
        if (t.hasAttribute('data-cb')) {
          var cp = t.getAttribute('data-cb').split('|'); f = feedRow(cp[1]); if (!f) return;
          var txt = t.value.trim();
          if (txt === (t.getAttribute('data-label') || '')) return;
          var id = txt ? lookupFor(cp[0], txt) : '';
          if (id === null) { UI.toast('We couldn\'t find "' + txt + '". Pick one from the list or add it.', 'err'); return redraw(); }
          setBankField(f, cp[2], +cp[3], id);
          redraw();
        }
      };
      el.oninput = function (ev) {
        var t = ev.target, f;
        if (t.hasAttribute('data-bq')) { B.q = t.value; B.page = 0; redraw(); refocus(el, '[data-bq]'); return; }
        if (t.hasAttribute('data-dmemo')) { f = feedRow(t.getAttribute('data-dmemo')); if (f) f.memo = t.value; return; }
        if (t.hasAttribute('data-mq')) { f = feedRow(t.getAttribute('data-mq')); if (f) { mcState(f).q = t.value; redraw(); refocus(el, '[data-mq="' + f.id + '"]'); } return; }
        if (t.hasAttribute('data-split')) {
          var sp = t.getAttribute('data-split').split('|'); f = feedRow(sp[0]); if (!f || !f.split || !f.split[+sp[1]]) return;
          f.split[+sp[1]][sp[2]] = t.value;
          var d = el.querySelector('[data-sdiff="' + f.id + '"]'); if (d && SDIFF[f.id]) now(SDIFF[f.id]);
        }
      };
    }
  };
}
function setBankField(f, field, i, v) {
  if (field === 'payee') { f.payee = v; f.payeeSet = true; }
  else if (field === 'cat') { f.category = v; f.catSet = true; }
  else if (field === 'cust') f.cust = v;
  else if (field === 'split' && f.split && f.split[i]) f.split[i].acct = v;
  else if (field === 'splitcust' && f.split && f.split[i]) f.split[i].cust = v;
}

view('banking', function (params) {
  var B = ST.bank, accts = feedAccts();
  if (params.acct && params.acct !== B.param) { B.param = params.acct; if (S.bankFeed[params.acct]) { B.acct = params.acct; B.tab = 'pending'; B.open = null; } }
  if (!B.acct || !S.bankFeed[B.acct]) B.acct = accts[0] || null;
}, drawBank);

ACT['bank.acct'] = function (a) { var B = ST.bank; if (S.bankFeed[a[0]]) { B.acct = a[0]; B.open = null; B.checked = {}; B.page = 0; } redraw(); };
ACT['bank.acctMenu'] = function (a, el) { UI.menu(el, feedAccts().map(function (id) { return [S.acct[id].name + ' (' + pendingCount(id) + ')', 'qba:bank.acct|' + id]; }), { alignLeft: true }); };
ACT['bank.tab'] = function (a) { var B = ST.bank; B.tab = a[0]; B.checked = {}; B.open = null; B.page = 0; redraw(); };
ACT['bank.toggle'] = function (a) { var B = ST.bank; B.open = B.open === a[0] ? null : a[0]; redraw(); };
ACT['bank.open'] = function (a) { ST.bank.open = a[0]; redraw(); };
ACT['bank.sort'] = function (a) { var B = ST.bank; if (B.sort === a[0]) B.dir = B.dir === 'asc' ? 'desc' : 'asc'; else { B.sort = a[0]; B.dir = a[0] === 'date' ? 'desc' : 'asc'; } redraw(); };
ACT['bank.page'] = function (a) { ST.bank.page += +a[0]; ST.bank.open = null; redraw(); };
ACT['bank.clearsel'] = function () { ST.bank.checked = {}; redraw(); };
ACT['bank.post'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  var err = postRow(f);
  if (err) { ST.bank.open = f.id; redraw(); return UI.toast(err, 'err'); }
  if (ST.bank.open === f.id) ST.bank.open = null;
  delete ST.bank.checked[f.id];
  changed('bankfeed');
};
ACT['bank.exclude'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  f.state = 'excluded'; f.excludedOn = U.today();
  if (ST.bank.open === f.id) ST.bank.open = null;
  delete ST.bank.checked[f.id];
  changed('bankfeed');
};
ACT['bank.restore'] = function (a) { var f = feedRow(a[0]); if (!f) return; f.state = 'pending'; delete f.excludedOn; delete ST.bank.checked[f.id]; changed('bankfeed'); };
ACT['bank.undo'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  var err = undoRow(f); if (err) return UI.toast(err, 'err');
  delete ST.bank.checked[f.id];
  changed('bankfeed');
};
ACT['bank.delete'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  UI.confirm('Delete this transaction?', 'It will be removed from the bank feed for good. You can\'t undo this.', 'Delete', function () {
    var list = S.bankFeed[f.account]; list.splice(list.indexOf(f), 1); changed('bankfeed');
  });
};
ACT['bank.split'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  var e = eff(f), amt = U.r2(f.spent || f.received);
  ST.bank.mode[f.id] = 'cat'; ST.bank.open = f.id;
  if (!f.split) f.split = [{ acct: e.cat, amount: amt.toFixed(2), desc: '', cust: '' }, { acct: '', amount: '', desc: '', cust: '' }];
  redraw();
};
ACT['bank.unsplit'] = function (a) { var f = feedRow(a[0]); if (!f) return; delete f.split; redraw(); };
ACT['bank.addSplit'] = function (a) { var f = feedRow(a[0]); if (!f || !f.split) return; f.split.push({ acct: '', amount: '', desc: '', cust: '' }); redraw(); };
ACT['bank.delSplit'] = function (a) {
  var f = feedRow(a[0]); if (!f || !f.split) return;
  f.split.splice(+a[1], 1);
  if (!f.split.length) delete f.split;
  redraw();
};
ACT['bank.findmatch'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  ST.bank.mode[f.id] = 'match'; ST.bank.open = f.id; mcState(f).all = true;
  redraw();
};
ACT['bank.hints'] = function (a) { var f = feedRow(a[0]); if (!f) return; var mc = mcState(f); mc.all = false; mc.q = ''; redraw(); };
ACT['bank.rule'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  var e = eff(f);
  openRule(null, { name: f.desc || '', dir: f.received ? 'in' : 'out', acct: f.account, conds: [{ field: 'Description', op: 'contains', value: f.desc || '' }], payee: e.payee, category: e.cat });
};
ACT['bank.attach'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  pickFiles(false, 'image/*,.pdf', function (files) { f.attach = files[0].name; UI.toast('Attached ' + f.attach + '.'); redraw(); });
};
ACT['bank.memo'] = function (a) {
  var f = feedRow(a[0]); if (!f) return;
  UI.modal('Memo', <><p className="qba-muted">{U.fmtDate(f.date) + ' · ' + (f.desc || 'Bank transaction') + ' · ' + U.money(f.spent || f.received)}</p><textarea className="qb-input" rows={3} data-memo-in="" style={{ width: '100%' }} defaultValue={f.memo || ''} /></>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) { f.memo = m.querySelector('[data-memo-in]').value; redraw(); }]]
  });
};
ACT['bank.update'] = function (a, el) {
  var b = el && el.closest ? el.closest('button') : null;
  if (b) { live(b).add('is-busy'); live(b).prop('disabled', true); }
  setTimeout(function () {
    ST.bank.updated = Date.now();
    var n = autoAdd();
    UI.toast('Your accounts are up to date');
    if (n) UI.toast(n + ' transaction' + (n === 1 ? ' was' : 's were') + ' added by your rules.');
    changed('bankfeed');
  }, 1300);
};
ACT['bank.refresh'] = function (a, el) {
  if (el) live(el).add('is-busy');
  setTimeout(function () { ST.bank.updated = Date.now(); UI.toast(S.acct[a[0]].name + ' is up to date'); redraw(); }, 900);
};
ACT['bank.prev'] = function () {
  UI.modal('Switch to the previous version?', <p>The previous version of Bank transactions shows the classic For review, Categorized and Excluded tabs. This practice copy only has the current version, so you'll stay here.</p>, { buttons: [['Stay on this version', 'primary']] });
};
ACT['bank.register'] = function () { QB.go('register', { id: ST.bank.acct }); };
ACT['bank.print'] = function () { window.print(); };
ACT['bank.export'] = function () {
  var B = ST.bank, rows = [['Date', 'Bank description', 'Spent', 'Received', 'Status', 'Payee', 'Category or match']];
  (S.bankFeed[B.acct] || []).forEach(function (f) {
    var e = eff(f), t = f.created ? S.txn[f.created] : f.matched ? S.txn[f.matched] : null;
    rows.push([U.fmtDate(f.date), f.desc, f.spent ? U.num(f.spent) : '', f.received ? U.num(f.received) : '', f.state, t ? S.payeeName(t) : payeeLabel(e.payee), f.state === 'posted' ? postedPlain(f) : S.fullName(e.cat)]);
  });
  downloadCsv('Bank transactions - ' + S.acct[B.acct].name + '.csv', rows);
};
ACT['bank.gear'] = function (a, el) {
  var H = ST.bank.hide;
  UI.menu(el, [{ head: 'Columns' }, [tick(!H.attach, 'Attachments'), 'qba:bank.col|attach'], [tick(!H.memo, 'Memo'), 'qba:bank.col|memo'], [tick(!H.payee, 'From/To'), 'qba:bank.col|payee']]);
};
ACT['bank.col'] = function (a) { ST.bank.hide[a[0]] = !ST.bank.hide[a[0]]; redraw(); };
ACT['bank.manage'] = function () {
  UI.modal('Manage connections', <><p>These accounts are linked to bank feeds in the sample company.</p>{feedAccts().map(function (id) {
    return <div key={id} className="qb-cust-row">{ic(isCC(id) ? 'card' : 'bank')}<span>{S.acct[id].name}</span><span className="qb-grow"></span><span className="qba-muted">{'Connected · Updated ' + Math.floor((Date.now() - ST.bank.updated) / 60000) + 'm ago'}</span></div>;
  })}</>, { buttons: [['Done', 'primary']] });
};
ACT['bank.link'] = function () {
  var banks = ['Chase', 'Bank of America', 'Wells Fargo', 'Citi', 'Capital One', 'U.S. Bank', 'PNC Bank', 'American Express', 'PayPal', 'Discover', 'TD Bank', 'Truist'];
  var m = UI.modal('Connect your bank', function (m) {
    var q = m.st.q;
    return (
      <><p>Search for your bank, or pick it from the list.</p><div className="qb-search-box"><input className="qb-input" data-lbq="" placeholder="Enter your bank name or URL" />{ic('search')}</div>
        <div className="qba-banks">{banks.map(function (b) {
          var hide = q != null && b.toLowerCase().indexOf(q) < 0;
          return <button key={b} type="button" className="qba-bank-tile" data-bank={b} style={hide ? { display: 'none' } : undefined}><span className="qba-bank-av">{b.charAt(0)}</span><span>{b}</span></button>;
        })}</div>
        <p className="qba-muted">Bank connections aren't available in this practice copy. Use <b>Upload from file</b> to bring transactions in from a CSV file.</p></>
    );
  }, { wide: true, buttons: [['Cancel', 'secondary'], ['Upload from file', 'primary', function () { setTimeout(function () { ACT['bank.upload']([]); }, 0); }]] });
  m.el.addEventListener('click', function (e) { var t = e.target.closest('[data-bank]'); if (t) UI.toast(t.getAttribute('data-bank') + ' can\'t be connected in the practice copy. Try Upload from file.', 'err'); });
  m.el.addEventListener('input', function (e) { m.st.q = String(e.target.value || '').toLowerCase(); m.redraw(); });
};
/* Upload from file: reads a simple bank CSV and adds the rows to Pending. */
function parseCsv(text) {
  var lines = String(text || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
  function cells(line) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line.charAt(i);
      if (q) { if (c === '"' && line.charAt(i + 1) === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true; else if (c === ',') { out.push(cur.trim()); cur = ''; } else cur += c;
    }
    out.push(cur.trim()); return out;
  }
  if (!lines.length) return [];
  var head = cells(lines[0]).map(function (s) { return s.toLowerCase(); }), hasHead = head.some(function (s) { return /date/.test(s); });
  function find(re) { for (var i = 0; i < head.length; i++) if (re.test(head[i])) return i; return -1; }
  var di = hasHead ? find(/date/) : 0, ni = hasHead ? find(/desc|payee|name|memo|detail/) : 1, ai = hasHead ? find(/^amount$|amount/) : 2;
  var oi = hasHead ? find(/debit|withdraw|spent|money out|payment/) : -1, ii = hasHead ? find(/credit|deposit|received|money in/) : -1;
  var out = [];
  lines.slice(hasHead ? 1 : 0).forEach(function (l) {
    var c = cells(l), d = c[di] || '', iso = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : U.parseDate(d);
    if (!iso) return;
    var amt;
    if (oi >= 0 || ii >= 0) amt = U.parseMoney(c[ii]) - Math.abs(U.parseMoney(c[oi]));
    else amt = U.parseMoney(c[ai]);
    if (!amt) return;
    out.push({ date: iso, desc: ni >= 0 ? c[ni] || '' : '', amount: U.r2(amt) });
  });
  return out;
}
ACT['bank.upload'] = function () {
  var text = '', fname = '';
  var m = UI.modal('Upload transactions', function (m) {
    return (
      <><p>Upload a CSV file from your bank. It needs a date, a description, and an amount (or separate money in and money out columns).</p>
        {UI.field('Bank account', UI.select('uacct', feedAccts().map(function (id) { return [id, S.acct[id].name]; }), ST.bank.acct))}
        <Live as="label" className="qba-drop qba-drop-sm" data-udrop=""><input type="file" accept=".csv,.txt" hidden data-ufile="" />{ic('upload')}<b>Drag and drop or select files</b><span>CSV files</span></Live><div className="qba-ufile" data-uname="">{m.st.fname}</div></>
    );
  }, { buttons: [['Cancel', 'secondary'], ['Continue', 'primary', function (mm) {
    if (!text) { UI.toast('Select a CSV file first.', 'err'); return false; }
    var to = mm.querySelector('[name=uacct]').value, rows = parseCsv(text);
    if (!rows.length) { UI.toast('We couldn\'t find any transactions in ' + fname + '.', 'err'); return false; }
    var feed = S.bankFeed[to] = S.bankFeed[to] || [];
    rows.forEach(function (r) {
      var f = { id: U.uid('bf'), account: to, date: r.date, desc: r.desc, spent: r.amount < 0 ? -r.amount : 0, received: r.amount > 0 ? r.amount : 0, kind: 'cat', hint: null, side: r.amount < 0 ? 'vendor' : 'customer', warn: false, state: 'pending', payee: '', category: '', memo: '', matches: [] };
      var used = usedIds(null);
      var hit = S.txns.filter(function (t) { return !t.hidden && !used[t.id] && Math.abs(amtIn(t, to) - r.amount) < 0.005 && Math.abs(U.diffDays(t.date, r.date)) <= 5; })[0];
      if (hit) { f.kind = 'match'; f.matches = [hit.id]; }
      feed.unshift(f);
    });
    ST.bank.acct = to; ST.bank.tab = 'pending'; ST.bank.page = 0;
    UI.toast(rows.length + ' transaction' + (rows.length === 1 ? ' was' : 's were') + ' added to Pending.');
    changed('bankfeed');
  }]] });
  function take(file) {
    if (!file) return;
    fname = file.name; m.st.fname = file.name; m.redraw();
    try { var r = new FileReader(); r.onload = function () { text = String(r.result || ''); }; r.readAsText(file); } catch (e) { text = ''; }
  }
  m.el.querySelector('[data-ufile]').addEventListener('change', function (e) { take(e.target.files[0]); });
  var dz = m.el.querySelector('[data-udrop]');
  dz.addEventListener('dragover', function (e) { e.preventDefault(); live(dz).add('is-over'); });
  dz.addEventListener('dragleave', function () { live(dz).remove('is-over'); });
  dz.addEventListener('drop', function (e) { e.preventDefault(); live(dz).remove('is-over'); take(e.dataTransfer.files[0]); });
};
ACT['bank.batch'] = function (a) {
  var B = ST.bank, what = a[0];
  var rows = Object.keys(B.checked).filter(function (k) { return B.checked[k]; }).map(feedRow).filter(function (f) { return f && f.account === B.acct; });
  if (!rows.length) return;
  var n = 0, errs = [];
  if (what === 'post') {
    rows.forEach(function (f) { if (f.state !== 'pending') return; var e = postRow(f); if (e) errs.push(e); else n++; });
    B.checked = {}; B.open = null; changed('bankfeed');
    if (n) UI.toast(n + ' transaction' + (n === 1 ? '' : 's') + ' posted.');
    if (errs.length) UI.toast(errs.length + ' couldn\'t be posted. Open them to finish: ' + errs[0], 'err');
    return;
  }
  if (what === 'exclude') { rows.forEach(function (f) { if (f.state === 'pending') { f.state = 'excluded'; f.excludedOn = U.today(); n++; } }); B.checked = {}; changed('bankfeed'); return UI.toast(n + ' transaction' + (n === 1 ? '' : 's') + ' excluded.'); }
  if (what === 'restore') { rows.forEach(function (f) { if (f.state === 'excluded') { f.state = 'pending'; n++; } }); B.checked = {}; changed('bankfeed'); return UI.toast(n + ' transaction' + (n === 1 ? '' : 's') + ' restored to Pending.'); }
  if (what === 'undo') {
    rows.forEach(function (f) { if (f.state !== 'posted') return; var e = undoRow(f); if (e) errs.push(e); else n++; });
    B.checked = {}; changed('bankfeed');
    if (n) UI.toast(n + ' transaction' + (n === 1 ? '' : 's') + ' moved back to Pending.');
    if (errs.length) UI.toast(errs[0], 'err');
    return;
  }
  if (what === 'delete') {
    return UI.confirm('Delete ' + rows.length + ' transaction' + (rows.length === 1 ? '' : 's') + '?', 'They will be removed from the bank feed for good. You can\'t undo this.', 'Delete', function () {
      rows.forEach(function (f) { var list = S.bankFeed[f.account]; list.splice(list.indexOf(f), 1); });
      B.checked = {}; changed('bankfeed');
    });
  }
  if (what === 'categorize') {
    var out = rows.every(function (f) { return f.spent; }), inn = rows.every(function (f) { return f.received; });
    var pay = '', cat = '';
    var m = UI.modal('Categorize ' + rows.length + ' transaction' + (rows.length === 1 ? '' : 's'), <><p className="qba-muted">Pick a payee and category for the selected transactions. Then we'll post them.</p><div className="qba-det-grid qba-one">
      {UI.field('Payee', cbx('bp', inn ? 'pin' : 'pout', 'batch|payee', '', 'Select payee'))}{UI.field('Category', cbx('bc', 'cat', 'batch|cat', '', 'Select category'))}</div>{out || inn ? null : <p className="qba-muted">Your selection has money in and money out.</p>}</>,
    { buttons: [['Cancel', 'secondary'], ['Post', 'primary', function () {
      if (!cat) { UI.toast('Choose a category.', 'err'); return false; }
      rows.forEach(function (f) {
        if (f.state !== 'pending') return;
        if (pay) { f.payee = pay; f.payeeSet = true; }
        f.category = cat; f.catSet = true; ST.bank.mode[f.id] = 'cat'; delete f.split;
        if (!postRow(f)) n++;
      });
      B.checked = {}; changed('bankfeed');
      UI.toast(n + ' transaction' + (n === 1 ? '' : 's') + ' posted.');
    }]] });
    bindCombos(m.el, function (inp, v) { if (inp.getAttribute('data-cb').indexOf('|payee') > 0) pay = v; else cat = v; });
  }
};

