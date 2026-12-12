/* QuickBooks Online test drive, Accounting app: bank Rules and the rule
   drawer (was the Rules part of QuickBooks/qbo-accounting.js). */
import { U, S } from './core.js';
import { UI } from './ui.jsx';
import {
  ST, ACT, redraw, changed, ic, view, Live, live, split, payeeLabel, refocus, downloadCsv, iconBtn,
  cbx, bindCombos, lookupFor, ruleNorm, ruleTexts, ruleMatches, rulesSorted, eachFeed
} from './accounting-base.jsx';

function drawRules() {
  var R = ST.rules, q = R.q.trim().toLowerCase();
  var all = rulesSorted();
  var rows = all.filter(function (r) {
    if (R.status !== 'all' && r.status !== R.status) return false;
    return !q || (r.name + ' ' + r.conditions + ' ' + r.settings + ' ' + r.accounts).toLowerCase().indexOf(q) >= 0;
  });
  var checked = rows.filter(function (r) { return R.checked[r.id]; });
  var head = UI.pageHead('Rules', { crumb: 'Accounting', actions: split('New rule', [['Import rules', 'qba:rules.import'], ['Export rules', 'qba:rules.export']], { act: 'qba:rules.new' }) });
  var jsx = (
    <>{head}
      <p className="qba-lead">Rules save you time by automatically categorizing your bank transactions. Drag rules to change their priority.</p>
      <div className="qba-tools"><div className="qb-search-box qba-search"><input className="qb-input" data-rq="" placeholder="Search by name or conditions" defaultValue={R.q} />{ic('search')}</div>
        {UI.select('rstatus', [['all', 'All statuses'], ['Active', 'Active'], ['Inactive', 'Inactive']], R.status, { 'data-rstatus': '' })}<span className="qb-grow"></span>{iconBtn('print', 'rules.print', 'Print')}</div>
      {checked.length ? <div className="qba-batch"><b>{checked.length + ' selected'}</b>{UI.btn('Disable', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:rules.batch|Inactive' })}{UI.btn('Enable', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:rules.batch|Active' })}{UI.btn('Delete', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:rules.batch|delete' })}<button type="button" className="qb-link" data-act="qba:rules.clearsel">Clear selection</button></div> : null}
      <div className="qb-table-wrap"><table className="qb-table qba-rules-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-rchk="all" defaultChecked={!!(rows.length && checked.length === rows.length)} /></th><th className="qba-w30"></th><th>Priority</th><th>Rule name</th><th>Applied to</th><th>Conditions</th><th>Settings</th><th className="ta-c">Auto-add</th><th>Status</th><th className="ta-r">Action</th></tr></thead><tbody>
        {!rows.length ? <tr className="qb-empty-row"><td colSpan={10}>{all.length ? 'No rules match your search.' : 'You don\'t have any rules yet. Select New rule to create one.'}</td></tr> : null}
        {rows.map(function (r) {
          return (
            <Live as="tr" key={r.id} draggable="true" data-rid={r.id} className={r.status !== 'Active' ? 'is-off' : ''}><td className="qb-col-chk"><input type="checkbox" data-rchk={r.id} defaultChecked={!!R.checked[r.id]} /></td>
              <td className="qba-drag" title="Drag to change priority">{ic('drag')}</td><td>{r.priority || ''}</td><td><b>{r.name}</b></td>
              <td>{r.applied}<div className="qba-sub">{r.accounts}</div></td><td className="qba-wrap">{r.conditions}</td><td className="qba-wrap">{r.settings}</td>
              <td className="ta-c">{r.auto ? <span className="qba-auto">{ic('check')}</span> : null}</td><td><span className={'qba-status ' + (r.status === 'Active' ? 'on' : '')}>{r.status}</span></td>
              <td className="ta-r"><span className="qb-act"><button type="button" className="qb-link" data-act={'qba:rules.edit|' + r.id}>Edit</button><button type="button" className="qb-act-caret" data-act={'qba:rules.menu|' + r.id} aria-label="More actions">{ic('caretDown')}</button></span></td></Live>
          );
        })}
      </tbody></table></div></>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      el.oninput = function (e) { if (e.target.hasAttribute('data-rq')) { R.q = e.target.value; redraw(); refocus(el, '[data-rq]'); } };
      el.onchange = function (e) {
        var t = e.target;
        if (t.hasAttribute('data-rstatus')) { R.status = t.value; return redraw(); }
        if (t.hasAttribute('data-rchk')) { var k = t.getAttribute('data-rchk'); if (k === 'all') rows.forEach(function (r) { R.checked[r.id] = t.checked; }); else R.checked[k] = t.checked; redraw(); }
      };
      var drag = null;
      el.ondragstart = function (e) { var tr = e.target.closest && e.target.closest('tr[data-rid]'); if (!tr) return; drag = tr.getAttribute('data-rid'); live(tr).add('is-drag'); try { e.dataTransfer.setData('text/plain', drag); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* old browsers */ } };
      el.ondragover = function (e) { var tr = e.target.closest && e.target.closest('tr[data-rid]'); if (!tr || !drag) return; e.preventDefault(); [].slice.call(el.querySelectorAll('tr.is-over')).forEach(function (x) { live(x).remove('is-over'); }); live(tr).add('is-over'); };
      el.ondragend = function () { drag = null; [].slice.call(el.querySelectorAll('tr.is-over,tr.is-drag')).forEach(function (x) { live(x).remove('is-over'); live(x).remove('is-drag'); }); };
      el.ondrop = function (e) {
        var tr = e.target.closest && e.target.closest('tr[data-rid]'); if (!tr || !drag) return;
        e.preventDefault();
        var target = tr.getAttribute('data-rid'); if (target === drag) return;
        var order = rulesSorted(), src = order.filter(function (r) { return r.id === drag; })[0];
        order.splice(order.indexOf(src), 1);
        var ti = order.map(function (r) { return r.id; }).indexOf(target);
        order.splice(ti, 0, src);
        order.forEach(function (r, i) { r.priority = i + 1; });
        drag = null;
        changed('rules');
        UI.toast('Rule priority updated.');
      };
    }
  };
}
view('olbrules', null, drawRules);

function ruleById(id) { return S.rules.filter(function (r) { return ruleNorm(r).id === id; })[0]; }
ACT['rules.new'] = function () { openRule(null, null); };
ACT['rules.edit'] = function (a) { var r = ruleById(a[0]); if (r) openRule(r, null); };
ACT['rules.clearsel'] = function () { ST.rules.checked = {}; redraw(); };
ACT['rules.print'] = function () { window.print(); };
ACT['rules.menu'] = function (a, el) {
  var r = ruleById(a[0]); if (!r) return;
  UI.menu(el, [['Copy', 'qba:rules.copy|' + r.id], ['Delete', 'qba:rules.del|' + r.id], [r.status === 'Active' ? 'Disable' : 'Enable', 'qba:rules.toggle|' + r.id]]);
};
ACT['rules.copy'] = function (a) {
  var r = ruleById(a[0]); if (!r) return;
  var c = JSON.parse(JSON.stringify(r));
  c.id = U.uid('rule'); c.name = 'Copy of ' + r.name; c.priority = S.rules.length + 1; c._n = true;
  S.rules.push(c); changed('rules');
  UI.toast('Rule copied.');
  openRule(c, null);
};
ACT['rules.del'] = function (a) {
  var r = ruleById(a[0]); if (!r) return;
  UI.confirm('Delete rule?', 'Are you sure you want to delete "' + r.name + '"? Transactions it already categorized won\'t change.', 'Delete', function () {
    S.rules.splice(S.rules.indexOf(r), 1); rulesSorted().forEach(function (x, i) { x.priority = i + 1; }); changed('rules'); UI.toast('Rule deleted.');
  });
};
ACT['rules.toggle'] = function (a) { var r = ruleById(a[0]); if (!r) return; r.status = r.status === 'Active' ? 'Inactive' : 'Active'; changed('rules'); UI.toast('Rule ' + (r.status === 'Active' ? 'enabled' : 'disabled') + '.'); };
ACT['rules.batch'] = function (a) {
  var R = ST.rules, sel = S.rules.filter(function (r) { return R.checked[ruleNorm(r).id]; });
  if (!sel.length) return;
  if (a[0] === 'delete') {
    return UI.confirm('Delete ' + sel.length + ' rule' + (sel.length === 1 ? '' : 's') + '?', 'Transactions they already categorized won\'t change.', 'Delete', function () {
      S.rules = S.rules.filter(function (r) { return sel.indexOf(r) < 0; }); rulesSorted().forEach(function (x, i) { x.priority = i + 1; }); R.checked = {}; changed('rules');
    });
  }
  sel.forEach(function (r) { r.status = a[0]; }); R.checked = {}; changed('rules');
};
ACT['rules.import'] = function () {
  var m = UI.modal('Import rules', function (m) {
    return <><p>Import rules from another QuickBooks Online company. Upload the Excel file you exported from that company.</p><label className="qba-drop qba-drop-sm"><input type="file" accept=".xls,.xlsx,.csv" hidden data-imp="" />{ic('upload')}<b>Drag and drop or select files</b><span>Excel or CSV</span></label><div className="qba-ufile" data-impname="">{m.st.name}</div></>;
  }, {
    buttons: [['Cancel', 'secondary'], ['Next', 'primary', function (mm) {
      var n = mm.querySelector('[data-impname]').textContent;
      if (!n) { UI.toast('Select a file to import.', 'err'); return false; }
      UI.toast(n + ' was uploaded. It doesn\'t have any new rules for this company.');
    }]]
  });
  m.el.querySelector('[data-imp]').addEventListener('change', function (e) { var f = e.target.files[0]; if (f) { m.st.name = f.name; m.redraw(); } });
};
ACT['rules.export'] = function () {
  var rows = [['Priority', 'Rule name', 'Applied to', 'Accounts', 'Conditions', 'Settings', 'Auto-add', 'Status']];
  rulesSorted().forEach(function (r) { rows.push([r.priority, r.name, r.applied, r.accounts, r.conditions, r.settings, r.auto ? 'Yes' : 'No', r.status]); });
  downloadCsv('Rules.csv', rows);
};

var TEXT_OPS = ['contains', "doesn't contain", 'is exactly'], AMT_OPS = ['equals', 'is greater than', 'is less than'];
export function openRule(rule, pre) {
  var r = rule ? ruleNorm(rule) : null;
  var m = {
    name: r ? r.name : (pre && pre.name) || '',
    dir: r ? r.dir : (pre && pre.dir) || 'out',
    acct: r ? (r.acctIds === 'all' || !r.acctIds || !r.acctIds.length ? 'all' : r.acctIds.length > 1 ? 'keep' : r.acctIds[0]) : (pre && pre.acct) || 'all',
    match: r ? r.match : 'all',
    conds: r ? r.conds.map(function (c) { return { field: c.field, op: c.op, value: c.value }; }) : (pre && pre.conds) || [{ field: 'Description', op: 'contains', value: '' }],
    type: r ? r.assign.type : (pre && pre.dir === 'in' ? 'Deposit' : 'Expense'),
    payee: r ? r.assign.payee || '' : (pre && pre.payee) || '',
    category: r ? r.assign.category || '' : (pre && pre.category) || '',
    transfer: r ? r.assign.transfer || '' : '',
    memo: r ? r.assign.memo || '' : '',
    auto: r ? !!r.auto : false
  };
  var keepIds = r && r.acctIds !== 'all' && r.acctIds && r.acctIds.length > 1 ? r.acctIds.slice() : null;
  function temp() {
    return { status: 'Active', dir: m.dir, acctIds: m.acct === 'all' ? 'all' : m.acct === 'keep' ? keepIds : [m.acct], match: m.match, conds: m.conds.filter(function (c) { return String(c.value).trim(); }) };
  }
  /* what the plain page's paint() wrote in the drawer body */
  function content(d) {
    var accOpts = [['all', 'All bank accounts']];
    if (keepIds) accOpts.push(['keep', keepIds.map(function (id) { return S.acct[id] ? S.acct[id].name : ''; }).join(', ')]);
    accOpts = accOpts.concat(S.accountsBy(['Bank', 'Credit Card']).map(function (a) { return [a.id, a.name]; }));
    var types = m.dir === 'in' ? ['Deposit', 'Transfer'] : ['Expense', 'Check', 'Transfer'];
    if (types.indexOf(m.type) < 0) m.type = types[0];
    return (
      <div className="qba-rd">{UI.field('Rule name*', <input className="qb-input" data-rm="name" defaultValue={m.name} placeholder="Give your rule a name" />)}
        <div className="qba-rd-sec"><h3>Apply this to transactions that are</h3><div className="qba-rd-row">{UI.select('rdir', [['out', 'Money out'], ['in', 'Money in']], m.dir, { 'data-rm': 'dir' })}<span>in</span>{UI.select('racc', accOpts, m.acct, { 'data-rm': 'acct' })}</div></div>
        <div className="qba-rd-sec"><h3>and include the following:</h3><div className="qba-rd-row">{UI.select('rmatch', [['all', 'All'], ['any', 'Any']], m.match, { 'data-rm': 'match' })}<span>of these conditions</span></div><div className="qba-rd-conds">
          {m.conds.map(function (c, i) {
            var ops = c.field === 'Amount' ? AMT_OPS : TEXT_OPS;
            if (ops.indexOf(c.op) < 0) c.op = ops[0];
            return (
              <div key={i} className="qba-rd-cond">{UI.select('cf' + i, ['Description', 'Bank text', 'Amount'], c.field, { 'data-rc': i + '|field' })}{UI.select('co' + i, ops, c.op, { 'data-rc': i + '|op' })}
                <input className="qb-input" data-rc={i + '|value'} defaultValue={c.value} placeholder={c.field === 'Amount' ? '0.00' : 'Enter text'} />
                <button type="button" className="qb-icon-btn" data-rd={'del|' + i} aria-label="Remove condition" disabled={m.conds.length < 2 ? true : undefined}>{ic('trash')}</button></div>
            );
          })}</div><div className="qba-rd-row"><button type="button" className="qb-link" data-rd="add">{ic('plus')}Add a condition</button><span className="qb-grow"></span>
          <button type="button" className="qb-btn qb-btn-tertiary qb-btn-sm" data-rd="test">Test rule</button><span className="qba-rd-test" data-rtest="">{d.st.test || null}</span></div></div>
        <div className="qba-rd-sec"><h3>Then</h3><div className="qba-rd-row"><span className="qba-rd-lbl">Assign</span>{UI.select('rtype', types.map(function (t) { return [t, 'Transaction type: ' + t]; }), m.type, { 'data-rm': 'type' })}</div>
          {m.type === 'Transfer'
            ? UI.field('Transfer account', UI.select('rxfer', [['', 'Select account']].concat(S.accountsBy(['Bank', 'Credit Card', 'Other Current Assets', 'Other Current Liabilities', 'Long Term Liabilities', 'Equity']).map(function (a) { return [a.id, S.fullName(a.id)]; })), m.transfer, { 'data-rm': 'transfer' }))
            : <div className="qba-det-grid">{UI.field('Payee', cbx('rpay', m.dir === 'in' ? 'pin' : 'pout', 'rule|payee', payeeLabel(m.payee), 'Select payee'))}
              {UI.field('Category', cbx('rcat', 'cat', 'rule|category', S.fullName(m.category), 'Select category'))}</div>}
          {UI.field('Memo', <input className="qb-input" data-rm="memo" defaultValue={m.memo} placeholder="Add to memo" />)}</div>
        <div className="qba-rd-sec qba-rd-auto"><label className="qb-toggle"><input type="checkbox" data-rm="auto" defaultChecked={m.auto} /><i></i></label><div><b>Automatically confirm transactions this rule applies to</b><p>Transactions that match go straight to the Posted tab when you select Update. You can undo them there.</p></div></div></div>
    );
  }
  var d = UI.drawer(rule ? 'Edit rule' : 'Create rule', content, { wide: true, saveLabel: 'Save', onSave: save });
  var body = d.el.querySelector('.qb-drawer-body');
  function paint() {
    d.st.test = ''; d.rebuild();
    bindCombos(body, function (inp, v) { m[inp.getAttribute('data-cb').split('|')[2]] = v; });
  }
  function sync(t) {
    var k = t.getAttribute('data-rm');
    if (k) {
      if (k === 'auto') m.auto = t.checked; else m[k] = t.value;
      if (k === 'dir') { m.payee = ''; m.type = m.dir === 'in' ? 'Deposit' : 'Expense'; }
      return k === 'dir' || k === 'type';
    }
    var c = t.getAttribute('data-rc');
    if (c) { var p = c.split('|'); m.conds[+p[0]][p[1]] = t.value; return p[1] === 'field'; }
    if (t.hasAttribute('data-cb')) {
      var cp = t.getAttribute('data-cb').split('|'), txt = t.value.trim();
      if (txt === (t.getAttribute('data-label') || '')) return false;
      var id = txt ? lookupFor(cp[0], txt) : '';
      if (id !== null) m[cp[2]] = id;
    }
    return false;
  }
  body.addEventListener('input', function (e) { sync(e.target); });
  body.addEventListener('change', function (e) { if (sync(e.target)) paint(); });
  body.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rd]'); if (!b) return;
    var p = b.getAttribute('data-rd').split('|');
    if (p[0] === 'add') { m.conds.push({ field: 'Description', op: 'contains', value: '' }); paint(); }
    else if (p[0] === 'del') { m.conds.splice(+p[1], 1); paint(); }
    else if (p[0] === 'test') {
      var tr = temp(), n = 0;
      if (!tr.conds.length) { d.st.test = 'Add a condition first.'; d.redraw(); return; }
      eachFeed(function (f) { if (f.state === 'pending' && ruleMatches(tr, f)) n++; });
      d.st.test = n + ' pending transaction' + (n === 1 ? '' : 's') + ' match' + (n === 1 ? 'es' : '') + ' this rule.'; d.redraw();
    }
  });
  function save() {
    if (!String(m.name).trim()) { UI.toast('Give your rule a name.', 'err'); return false; }
    var tr = temp();
    if (!tr.conds.length) { UI.toast('Add at least one condition.', 'err'); return false; }
    if (m.type === 'Transfer' && !m.transfer) { UI.toast('Choose the transfer account.', 'err'); return false; }
    if (m.type !== 'Transfer' && !m.category && !m.payee) { UI.toast('Assign a payee or a category.', 'err'); return false; }
    var target = r || { id: U.uid('rule'), priority: S.rules.length + 1, status: 'Active', _n: true };
    target.name = String(m.name).trim(); target.dir = m.dir; target.acctIds = tr.acctIds; target.match = m.match; target.conds = tr.conds;
    target.assign = { type: m.type, payee: m.type === 'Transfer' ? '' : m.payee, category: m.type === 'Transfer' ? '' : m.category, transfer: m.type === 'Transfer' ? m.transfer : '', memo: m.memo };
    target.auto = m.auto;
    ruleTexts(target);
    if (!r) S.rules.push(target);
    changed('rules');
    UI.toast('Your rule was saved.');
  }
  bindCombos(body, function (inp, v) { m[inp.getAttribute('data-cb').split('|')[2]] = v; });
  return d;
}
