/* QuickBooks Online test drive, Sales: Products & services, Customer Hub
   overview, Customers & leads (from QuickBooks/qbo-sales.js). */
import { QB, U, S } from './core.js';
import { UI } from './ui.jsx';
import {
  CMD, state, money, sd, today, ic, visible, byName, byDateDesc, plural, num, openBal, isOverdue, isOpenEst, isOpenInv, isOpenCredit, isUnbilled, isRecentlyPaid,
  custIds, custBal, addr, takeParams, seedTable, useCtl, Drawn, Region, usePageListen, wire, popMenu, split, btn, ddBtn, lnk, iconBtn, sel, feedback, caretBtn, sep,
  errAttrs, markErr
} from './sales-kit.jsx';
import { custBar, downloadCsv, importModal } from './sales-kit2.jsx';

var LEADS, CUST_TYPES, extraCats;
QB.onReset(function () { LEADS = []; CUST_TYPES = []; extraCats = []; });

/* ════════════ Products & services ════════════ */
var ITEM_TYPES = ['Inventory', 'Non-inventory', 'Service', 'Bundle'];
function isLow(it) { return it.type === 'Inventory' && it.qty > 0 && it.reorder != null && it.qty <= it.reorder; }
function isOut(it) { return it.type === 'Inventory' && (it.qty || 0) <= 0; }
function priceTxt(v) { return v ? num(v) : ''; }
function itemMenu(it, a) {
  if (!it) return;
  var inv = it.type === 'Inventory';
  popMenu(a, [
    [it.active === false ? 'Make active' : 'Make inactive', function () {
      if (it.active === false) { it.active = true; S.changed('item'); UI.toast(it.name + ' is active again.'); return; }
      UI.confirm('Make inactive', 'Are you sure you want to make ' + it.name + ' inactive?' + (inv && it.qty ? ' It still has ' + num(it.qty) + ' on hand.' : ''), 'Yes, make inactive', function () { it.active = false; S.changed('item'); UI.toast(it.name + ' is now inactive.'); });
    }],
    ['Run report', function () { QB.go('report', { name: inv ? 'Inventory Valuation Detail' : 'Sales by Product/Service Detail', item: it.id }); }],
    ['Duplicate', function () {
      var c = Object.assign({}, it, { id: U.uid('i'), name: it.name + ' (copy)', sku: '', qty: inv ? 0 : it.qty });
      S.items.push(c); S.item[c.id] = c; S.changed('item');
      QB.openForm('Product/Service', { item: c, type: c.type });
    }],
    ['Adjust quantity', function () { QB.openForm('Inventory Qty Adjust', { item: it }); }, !inv],
    ['Reorder', function () { QB.openForm('Purchase Order', { item: it }); }, !inv]
  ]);
}
CMD.itemmenu = function (a, el) { itemMenu(S.item[a[0]], el); };
function Items({ params }) {
  const k = useCtl(function (k) {
    var s = state('items', { q: '', type: 'all', stock: 'any', cat: '', active: 'active', tbl: null, compact: false, updated: Date.now(), hide: {} });
    takeParams(s, params, ['type', 'stock']);
    function rows() {
      var q = s.q.trim().toLowerCase();
      return S.items.filter(function (it) {
        if (s.active === 'active' && it.active === false) return false;
        if (s.active === 'inactive' && it.active !== false) return false;
        if (s.type !== 'all' && it.type !== s.type) return false;
        if (s.stock === 'low' && !isLow(it)) return false;
        if (s.stock === 'out' && !isOut(it)) return false;
        if (s.cat && (it.category || '').indexOf(s.cat) !== 0) return false;
        if (q && (it.name + ' ' + (it.sku || '') + ' ' + (it.category || '')).toLowerCase().indexOf(q) < 0) return false;
        return true;
      }).map(function (it) { return { id: it.id, it: it, name: it.name, desc: it.desc || '', qty: it.type === 'Inventory' ? +it.qty || 0 : -1e9, category: it.category || '', sku: it.sku || '', type: it.type, price: +it.price || 0, cost: +it.cost || 0 }; });
    }
    function cols() {
      var all = [
        { key: 'img', label: '', sort: false, cls: 'qbs-col-img', render: function () { return <span className="qbs-img">{ic('camera')}</span>; } },
        { key: 'name', label: 'Name', render: function (r) { return <><button type="button" className="qb-link qbs-iname" data-qbs={'itemedit:' + r.id}>{r.name}</button>{r.it.active === false ? <>{' '}<span className="qbs-tag">Inactive</span></> : null}</>; } },
        { key: 'desc', label: 'Sales description', render: function (r) { return <span className="qbs-memo">{r.desc}</span>; } },
        { key: 'qty', label: 'Qty on hand', align: 'right', render: function (r) { return r.it.type === 'Inventory' ? <span className={isOut(r.it) ? 'qbs-out' : isLow(r.it) ? 'qbs-low' : ''}>{num(r.it.qty)}</span> : ''; } },
        { key: 'category', label: 'Category' },
        { key: 'sku', label: 'SKU' },
        { key: 'type', label: 'Type' },
        { key: 'price', label: 'Price', align: 'right', render: function (r) { return priceTxt(r.price); } },
        { key: 'cost', label: 'Cost', align: 'right', render: function (r) { return priceTxt(r.cost); } },
        { key: 'act', label: 'Actions', sort: false, cls: 'qbs-col-act', render: function (r) { return <span className="qb-act">{lnk('Edit', 'itemedit:' + r.id)}{caretBtn('itemmenu:' + r.id, 'More')}</span>; } }
      ];
      return all.filter(function (c) { return !s.hide[c.key]; });
    }
    function list() {
      return UI.table({ className: 'qbs-list' }, cols(), rows(), { state: seedTable(s, { sortKey: 'name', sortDir: 'asc' }), api: k.handle, check: true, cls: s.compact ? 'qbs-compact' : '', pageSize: 50, pager: true, empty: 'No products or services match. Try a different search or filter.' });
    }
    k.view = function () {
      var invs = S.items.filter(function (i) { return i.active !== false && i.type === 'Inventory'; });
      var low = invs.filter(isLow).length, out = invs.filter(isOut).length;
      var mins = Math.round((Date.now() - s.updated) / 60000);
      return (
        <div className="qbs qbs-items">{UI.pageHead('Products & services', {
          actions: <>{feedback()}{ddBtn('More', 'more', 'secondary')}{split('New product/service', 'newitem', 'newmenu')}</>
        })}
          <div className="qbs-tiles"><button type="button" className={'qbs-tile' + (s.stock === 'low' ? ' on' : '')} data-qbs="stock:low"><span className="qbs-tile-ic is-low">{ic('box')}</span><span><b>{low}</b><small>LOW STOCK</small></span></button>
            <button type="button" className={'qbs-tile' + (s.stock === 'out' ? ' on' : '')} data-qbs="stock:out"><span className="qbs-tile-ic is-out">{ic('alert')}</span><span><b>{out}</b><small>OUT OF STOCK</small></span></button></div>
          <div className="qbs-updated qb-muted">{'Updated ' + (mins < 1 ? 'less than a minute ago' : plural(mins, 'minute') + ' ago')}</div>
          <div className="qbs-toolbar"><div className="qb-filters">
            <label className="qb-field qbs-fld"><span className="qb-label">Search</span><span className="qb-search-box qbs-search"><input className="qb-input" data-q="" placeholder="Search by name, SKU or category" defaultValue={s.q} />{ic('search')}</span></label>
            {sel('type', [['all', 'All']].concat(ITEM_TYPES.map(function (t) { return [t, t]; })), s.type, 'Type')}
            {sel('stock', [['any', 'Any'], ['low', 'Low stock'], ['out', 'Out of stock']], s.stock, 'Stock status')}
            <button type="button" className="qb-btn qb-btn-tertiary qbs-filter-btn" data-qbs="filters">{ic('filter')}<span>{'Filters' + (s.cat || s.active !== 'active' ? ' (' + ((s.cat ? 1 : 0) + (s.active !== 'active' ? 1 : 0)) + ')' : '')}</span></button>
            {s.q || s.type !== 'all' || s.stock !== 'any' || s.cat || s.active !== 'active' ? lnk('Clear filters', 'clear', 'qbs-clear') : null}</div>
            <div className="qb-filters qbs-sub"><span className="qb-grow"></span>{lnk('Customize', 'customize')}{iconBtn('pencil', 'batch', 'Batch edit')}{iconBtn('expand', 'compact', s.compact ? 'Comfortable rows' : 'Compact rows')}
              {iconBtn('refresh', 'refresh', 'Refresh')}{iconBtn('print', 'printlist', 'Print')}{iconBtn('export', 'export', 'Export')}</div></div>
          <Region k={k} name="list" render={list} /></div>
      );
    };
    function checkedItems() { return k.handle.checked ? k.handle.checked().map(function (id) { return S.item[id]; }).filter(Boolean) : []; }
    function exportItems() {
      downloadCsv('ProductServiceList.csv', [['Product/Service Name', 'Sales Description', 'SKU', 'Type', 'Sales Price / Rate', 'Purchase Cost', 'Qty On Hand', 'Category']].concat(rows().map(function (r) {
        return [r.name, r.desc, r.sku, r.type, r.price || '', r.cost || '', r.it.type === 'Inventory' ? r.it.qty : '', r.category];
      })));
    }
    k.listen = [wire(k, {
      stock: function (a) { s.stock = s.stock === a[0] ? 'any' : a[0]; if (s.stock !== 'any') s.type = 'all'; k.draw(); },
      clear: function () { s.q = ''; s.type = 'all'; s.stock = 'any'; s.cat = ''; s.active = 'active'; k.draw(); },
      newmenu: function (a, b) { popMenu(b, ITEM_TYPES.map(function (t) { return [t, 'newitem:' + t]; })); },
      more: function (a, b) {
        popMenu(b, [['Run report', function () { QB.go('report', { name: 'Product/Service List' }); }], ['Manage categories', manageCategories], ['Import', function () { importModal('items'); }], ['Export', exportItems]]);
      },
      filters: function () {
        var cats = categories();
        UI.modal('Filters', <div className="qbs-send">{UI.field('Category', UI.select('cat', [['', 'All categories']].concat(cats.map(function (c) { return [c, c]; })), s.cat))}
          {UI.field('Status', UI.select('active', [['active', 'Active'], ['inactive', 'Inactive'], ['all', 'All']], s.active))}</div>, {
          buttons: [['Reset', 'secondary', function () { s.cat = ''; s.active = 'active'; k.draw(); }], ['Apply', 'primary', function (box) { s.cat = box.querySelector('[name=cat]').value; s.active = box.querySelector('[name=active]').value; k.draw(); }]]
        });
      },
      customize: function (a, b) {
        var names = { desc: 'Sales description', qty: 'Qty on hand', category: 'Category', sku: 'SKU', type: 'Type', price: 'Price', cost: 'Cost' };
        popMenu(b, [{ head: 'Columns' }].concat(Object.keys(names).map(function (n) { return [(s.hide[n] ? ' ' : '✓ ') + names[n], function () { s.hide[n] = !s.hide[n]; k.draw(); }]; })));
      },
      batch: function (a, b) {
        popMenu(b, [['Make inactive', function () {
          var list = checkedItems(); if (!list.length) return UI.toast('Select products or services first.', 'err');
          UI.confirm('Make inactive', 'Make ' + plural(list.length, 'item') + ' inactive?', 'Yes', function () { list.forEach(function (i) { i.active = false; }); s.tbl.checked = {}; S.changed('item'); UI.toast(plural(list.length, 'item') + ' made inactive.'); });
        }], ['Assign category', function () {
          var list = checkedItems(); if (!list.length) return UI.toast('Select products or services first.', 'err');
          UI.modal('Assign category', UI.field('Category', UI.select('cat', categories().map(function (c) { return [c, c]; }), categories()[0])), {
            buttons: [['Cancel', 'secondary'], ['Apply', 'primary', function (box) { var c = box.querySelector('[name=cat]').value; list.forEach(function (i) { i.category = c; }); s.tbl.checked = {}; S.changed('item'); UI.toast('Category updated.'); }]]
          });
        }]]);
      },
      compact: function () { s.compact = !s.compact; k.draw(); },
      refresh: function () { s.updated = Date.now(); k.draw(); UI.toast('Products and services are up to date.'); },
      printlist: function () { window.print(); },
      export: function () { exportItems(); }
    }), ['change', function (e) {
      var f = e.target.getAttribute('data-f'); if (!f) return;
      s[f] = e.target.value; if (s.tbl) s.tbl.page = 0; k.draw();
    }], ['input', function (e) { if (e.target.hasAttribute('data-q')) { s.q = e.target.value; if (s.tbl) s.tbl.page = 0; k.region('list'); } }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('items', Items);
function categories() {
  var set = {};
  S.items.concat(extraCats.map(function (c) { return { category: c }; })).forEach(function (i) {
    var c = i.category || ''; if (!c) return;
    var parts = c.split(':');
    for (var n = 1; n <= parts.length; n++) set[parts.slice(0, n).join(':')] = true;
  });
  return Object.keys(set).sort();
}
function manageCategories() {
  UI.modal('Manage categories', function (m) {
    return (
      <><div className="qbs-cats">{categories().map(function (c) {
        var n = S.items.filter(function (i) { return (i.category || '') === c || (i.category || '').indexOf(c + ':') === 0; }).length;
        var depth = c.split(':').length - 1;
        return <div key={c} className="qbs-cat-row" style={{ paddingLeft: (depth * 18) + 'px' }}><span>{c.split(':').pop()}</span><span className="qb-muted">{plural(n, 'item')}</span></div>;
      })}</div><div className="qbs-cat-new">{UI.field('New category', UI.input('newcat', '', errAttrs(m, 'newcat', { placeholder: 'Name, use : for a subcategory' })))}</div></>
    );
  }, {
    buttons: [['Close', 'secondary'], ['Add category', 'primary', function (el, close, m) {
      var i = el.querySelector('[name=newcat]'), v = i.value.trim();
      if (!v) { markErr(m, 'newcat'); return false; }
      if (categories().indexOf(v) < 0) extraCats.push(v);
      m.st.err = {}; m.rebuild();
      UI.toast('Category ' + v + ' added.');
      return false;
    }]]
  });
}

/* ════════════ Customer Hub: Overview ════════════ */
function CustomersOverview() {
  const k = useCtl(function (k) {
    var od = visible(isOverdue).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    var odTotal = U.r2(od.reduce(function (s, t) { return s + openBal(t); }, 0));
    var est = visible(isOpenEst).sort(byDateDesc);
    var tasks = (S.tasks || []).filter(function (t) { return !(t.done || t.completed || t.status === 'Done' || t.status === 'Completed'); });
    function taskF(t, n) { return { title: t.title || t.name || t.subject || 'Task', who: t.assignee || t.assignedTo || 'Craig Carlson', due: t.due || t.dueDate || '' }[n]; }
    k.view = function () {
      return (
        <div className="qbs qbs-hub">{UI.pageHead('Customer Hub', { actions: feedback() })}
          <div className="qbs-gl-h"><h2>Customers at a glance</h2></div><div className="qbs-hub-grid">
            <div className="qb-card qbs-gl-card"><div className="qbs-card-h"><span className="qb-card-title">Overdue invoices</span><span className="qb-muted qbs-small">As of today</span></div>
              <div className="qbs-big">{money(odTotal)}</div><div className="qb-muted qbs-small">Total of overdue invoices</div>
              {od.length ? <table className="qbs-mini"><thead><tr><th>Client</th><th>Date</th><th className="ta-r">Amount</th></tr></thead><tbody>{od.slice(0, 4).map(function (t) {
                var c = S.cust[t.cust] || {};
                return <tr key={t.id} className="is-click" data-qbs={'open:' + t.id}><td>{c.name}</td><td>{sd(t.due)}</td><td className="ta-r">{U.num(openBal(t))}</td></tr>;
              })}</tbody></table> : <p className="qb-muted">No overdue invoices. Nice work!</p>}
              <div className="qbs-card-foot">{lnk('View invoices', 'nav:invoices:status=overdue')}</div></div>
            <div className="qb-card qbs-gl-card"><div className="qbs-card-h"><span className="qb-card-title">Open estimates</span></div>
              {est.length ? <><div className="qbs-big">{money(est.reduce(function (s, t) { return s + t.total; }, 0))}</div><div className="qb-muted qbs-small">{plural(est.length, 'open estimate')}</div><table className="qbs-mini"><thead><tr><th>Client</th><th>Date</th><th className="ta-r">Amount</th></tr></thead><tbody>{est.slice(0, 4).map(function (t) {
                return <tr key={t.id} className="is-click" data-qbs={'open:' + t.id}><td>{(S.cust[t.cust] || {}).name}</td><td>{sd(t.date)}</td><td className="ta-r">{U.num(t.total)}</td></tr>;
              })}</tbody></table><div className="qbs-card-foot">{lnk('View estimates', 'nav:estimates')}</div></>
                : <div className="qbs-card-empty">{QB.art('docs')}<b>You have no open estimates.</b><p className="qb-muted">Create an estimate to win more jobs!</p>{btn('Create an estimate', 'form:Estimate', 'secondary')}</div>}</div>
            <div className="qb-card qbs-gl-card qbs-hub-wide"><div className="qbs-card-h"><span className="qb-card-title">Needs attention</span><span className="qb-grow"></span>{lnk('Create task', 'form:Task')}</div>
              <table className="qbs-mini"><thead><tr><th>Task</th><th>Assigned To</th><th>Due Date</th><th className="ta-r">Actions</th></tr></thead><tbody>
                {tasks.length ? tasks.map(function (t, i) {
                  return <tr key={i}><td>{taskF(t, 'title')}</td><td>{taskF(t, 'who')}</td><td>{sd(taskF(t, 'due'))}</td><td className="ta-r"><span className="qb-act">{lnk('Mark complete', 'taskdone:' + i)}</span></td></tr>;
                }) : <tr><td colSpan="4" className="qbs-mini-empty">{ic('checkCircle')}{' You’re all caught up. No tasks need your attention.'}</td></tr>}</tbody></table></div>
            <div className="qb-card qbs-gl-card qbs-hub-wide"><div className="qbs-card-h"><span className="qb-card-title">Shortcuts</span></div><div className="qbs-shortcuts">
              {[['New Customer', 'newcust', 'user'], ['Import Customers', 'importcust', 'upload'], ['Create Invoice', 'form:Invoice', 'doc'], ['Add estimate', 'form:Estimate', 'pencil']].map(function (x) {
                return <button key={x[1]} type="button" className="qbs-short" data-qbs={x[1]}><span className="qbs-short-ic">{ic(x[2])}</span><span>{x[0]}</span></button>;
              })}</div></div></div></div>
      );
    };
    k.listen = [wire(k, {
      taskdone: function (a) { var t = tasks[+a[0]]; if (!t) return; t.done = true; t.status = 'Completed'; S.changed('task'); UI.toast('Task completed.'); }
    })];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('customers-overview', CustomersOverview);

/* ════════════ Customers & leads ════════════ */
var SEG_PRED = { estimates: isOpenEst, unbilled: isUnbilled, overdue: isOverdue, opencredits: function (t) { return isOpenInv(t) || isOpenCredit(t); }, paid: isRecentlyPaid };
var SEG_LABEL = { estimates: 'Estimates', unbilled: 'Unbilled income', overdue: 'Overdue invoices', opencredits: 'Open invoices and credits', paid: 'Recently paid' };
function Customers({ params }) {
  const k = useCtl(function (k) {
    var s = state('customers', { tab: 'customers', q: '', seg: '', tbl: null, cols: { company: true, phone: true, email: false, address: false, ctype: false }, inactive: false, rows: 50, collapsed: false });
    takeParams(s, params, ['tab', 'seg']);
    function matchSeg(c) {
      if (!s.seg) return true;
      var p = SEG_PRED[s.seg];
      return visible(function (t) { return t.cust === c.id && p(t); }).length > 0;
    }
    function rows() {
      var q = s.q.trim().toLowerCase(), out = [];
      function ok(c) {
        if (!s.inactive && c.active === false) return false;
        if (q && (c.name + ' ' + (c.company || '') + ' ' + (c.phone || '') + ' ' + (c.email || '') + ' ' + (c.first || '') + ' ' + (c.last || '')).toLowerCase().indexOf(q) < 0) return false;
        return matchSeg(c);
      }
      function walk(parent, depth) {
        S.customers.filter(function (c) { return (c.parent || null) === parent; }).sort(byName).forEach(function (c) {
          var kids = custIds(c.id).slice(1).map(function (id) { return S.cust[id]; });
          var self = ok(c), anyKid = kids.some(ok);
          if (self || anyKid) out.push({ id: c.id, c: c, depth: depth, name: S.custName(c.id).toLowerCase(), company: c.company || '', phone: c.phone || '', email: c.email || '', bal: custBal(c), dim: !self });
          walk(c.id, depth + 1);
        });
      }
      walk(null, 0);
      return out;
    }
    function cols() {
      var c = [{ key: 'name', label: 'Name', render: function (r) {
        return <div className="qbs-cname" style={{ paddingLeft: (r.depth * 20) + 'px' }}>{r.depth ? <span className="qbs-sub-ic">↳</span> : null}<button type="button" className="qb-link" data-qbs={'cust:' + r.id}>{r.c.name}</button>{r.c.active === false ? <>{' '}<span className="qbs-tag">Inactive</span></> : null}</div>;
      } }];
      if (s.cols.company) c.push({ key: 'company', label: 'Company name' });
      if (s.cols.phone) c.push({ key: 'phone', label: 'Phone' });
      if (s.cols.email) c.push({ key: 'email', label: 'Email' });
      if (s.cols.address) c.push({ key: 'addr', label: 'Billing address', sort: false, render: function (r) { return addr(r.c); } });
      if (s.cols.ctype) c.push({ key: 'ctype', label: 'Customer type', sort: false, render: function (r) { return r.c.type || ''; } });
      c.push({ key: 'bal', label: 'Open balance', align: 'right', render: function (r) { return U.num(r.bal); } },
        { key: 'act', label: 'Action', sort: false, cls: 'qbs-col-act', render: function (r) {
          var main = r.bal > 0.004 ? lnk('Receive payment', 'recvc:' + r.id) : lnk('Create invoice', 'form:Invoice:' + r.id);
          return <span className="qb-act">{main}{caretBtn('custmenu:' + r.id, 'More')}</span>;
        } });
      return c;
    }
    function list() {
      return UI.table({ className: 'qbs-list' }, cols(), rows(), { state: seedTable(s, { sortKey: 'name', sortDir: 'asc' }), api: k.handle, check: true, rowAct: function (r) { return 'go:customerdetail?id=' + r.id; }, pageSize: s.rows, pager: true, empty: s.q || s.seg ? 'No customers match. Try a different search.' : 'No customers yet.' });
    }
    function leadsHtml() {
      return (
        <><div className="qbs-sec-h"><span className="qb-grow"></span>{btn('New lead', 'newlead', 'primary')}</div>{LEADS.length ? drawLeads() :
          <div className="qbs-empty">{QB.art('sitting')}<h2>Keep track of your leads</h2><p>Add people who might become customers. Follow up, then turn them into customers when they say yes.</p>{btn('New lead', 'newlead', 'primary')}</div>}</>
      );
    }
    function drawLeads() {
      return UI.table({ className: 'qbs-leads' }, [
        { key: 'name', label: 'Name', render: function (r) { return <b>{r.name}</b>; } }, { key: 'company', label: 'Company name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
        { key: 'source', label: 'Source' }, { key: 'status', label: 'Status' }, { key: 'created', label: 'Added', render: function (r) { return sd(r.created); } },
        { key: 'act', label: 'Action', sort: false, cls: 'qbs-col-act', render: function (r) { return r.status === 'Converted' ? <span className="qb-muted">Converted</span> : <span className="qb-act">{lnk('Convert to customer', 'convert:' + r.id)}{sep()}{lnk('Delete', 'dellead:' + r.id)}</span>; } }
      ], LEADS.slice(), {});
    }
    k.view = function () {
      var tabs = <div className="qb-tabs qbs-tabs"><button type="button" data-qbs="tab:customers" className={s.tab === 'customers' ? 'on' : ''}>Customers</button><button type="button" data-qbs="tab:leads" className={s.tab === 'leads' ? 'on' : ''}>Leads</button><span className="qb-grow"></span>{lnk('Check out the new view with filters', 'newview', 'qbs-newview')}</div>;
      var head = UI.pageHead('Customers & leads', { actions: <>{feedback()}{btn('Customer types', 'ctypes', 'secondary')}{split('New customer', 'newcust', 'newcustmenu')}</> });
      if (s.tab === 'leads') return <div className="qbs qbs-customers">{head}{tabs}{leadsHtml()}</div>;
      return (
        <div className="qbs qbs-customers">{head}{tabs}
          {s.collapsed ? <div className="qbs-mbar-collapsed">{lnk('Show money bar', 'collapse')}</div> : <div className="qbs-mbar-wrap">{custBar('seg:', s.seg)}<button type="button" className="qbs-mbar-toggle" data-qbs="collapse" aria-label="Collapse">{ic('caretUp')}</button></div>}
          {s.seg ? <div className="qbs-chips">{UI.chip('Filter: ' + SEG_LABEL[s.seg])}{lnk('Clear filter / View all', 'seg:' + s.seg)}</div> : null}
          <div className="qb-filters qbs-ctools"><span className="qb-search-box qbs-search"><input className="qb-input" data-q="" placeholder="Search" defaultValue={s.q} />{ic('search')}</span><span className="qb-grow"></span>
            {ddBtn('Batch actions', 'batch')}{iconBtn('print', 'printlist', 'Print')}{iconBtn('export', 'export', 'Export to Excel')}{iconBtn('gear', 'settings', 'Settings')}</div>
          <Region k={k} name="list" render={list} /></div>
      );
    };
    function checkedCust() { return k.handle.checked ? k.handle.checked().map(function (id) { return S.cust[id]; }).filter(Boolean) : []; }
    k.listen = [wire(k, {
      tab: function (a) { s.tab = a[0]; k.draw(); },
      seg: function (a) { s.seg = s.seg === a[0] ? '' : a[0]; if (s.tbl) s.tbl.page = 0; k.draw(); },
      collapse: function () { s.collapsed = !s.collapsed; k.draw(); },
      newview: function () { UI.toast('The new customer list view is not part of this practice copy.'); },
      newcustmenu: function (a, b) { popMenu(b, [['New customer', 'newcust'], ['Import customers', 'importcust']]); },
      ctypes: function () { customerTypes(); },
      newlead: function () { newLead(function () { k.draw(); }); },
      convert: function (a) {
        var ld = LEADS.filter(function (x) { return x.id === a[0]; })[0]; if (!ld) return;
        var c = { id: U.uid('c'), name: ld.name, company: ld.company, parent: null, phone: ld.phone, email: ld.email, street: '', city: '', state: '', zip: '', first: ld.first, last: ld.last, active: true, notes: ld.notes || '', terms: 'Net 30', taxable: true, type: '' };
        S.customers.push(c); S.cust[c.id] = c; ld.status = 'Converted';
        S.changed('customer');
        UI.toast(ld.name + ' is now a customer.');
      },
      dellead: function (a) { UI.confirm('Delete lead', 'Are you sure you want to delete this lead?', 'Yes, delete', function () { LEADS = LEADS.filter(function (x) { return x.id !== a[0]; }); k.draw(); }); },
      batch: function (a, b) {
        popMenu(b, [['Send statements', function () {
          var list = checkedCust(); if (!list.length) return UI.toast('Select customers first.', 'err');
          QB.openForm('Statement', { custs: list.map(function (c) { return c.id; }), cust: list[0].id });
        }], ['Email', function () {
          var list = checkedCust().filter(function (c) { return c.email; }); if (!list.length) return UI.toast('Select customers with an email address.', 'err');
          emailModal(list);
        }], ['Make inactive', function () {
          var list = checkedCust(); if (!list.length) return UI.toast('Select customers first.', 'err');
          UI.confirm('Make inactive', 'Make ' + plural(list.length, 'customer') + ' inactive?', 'Yes', function () { list.forEach(function (c) { c.active = false; }); s.tbl.checked = {}; S.changed('customer'); UI.toast(plural(list.length, 'customer') + ' made inactive.'); });
        }]], { left: true });
      },
      printlist: function () { window.print(); },
      export: function () {
        downloadCsv('Customers.csv', [['Name', 'Company name', 'Phone', 'Email', 'Billing address', 'Open balance']].concat(rows().map(function (r) { return [S.custName(r.id), r.company, r.phone, r.email, addr(r.c), r.bal]; })));
      },
      settings: function (a, b) {
        var names = { company: 'Company name', phone: 'Phone', email: 'Email', address: 'Billing address', ctype: 'Customer type' };
        var items = [{ head: 'Columns' }].concat(Object.keys(names).map(function (n) { return [(s.cols[n] ? '✓ ' : ' ') + names[n], function () { s.cols[n] = !s.cols[n]; k.draw(); }]; }));
        items.push({ sep: true }, { head: 'Other' }, [(s.inactive ? '✓ ' : ' ') + 'Include inactive', function () { s.inactive = !s.inactive; k.draw(); }], { sep: true }, { head: 'Rows' });
        [25, 50, 100, 300].forEach(function (n) { items.push([(s.rows === n ? '✓ ' : ' ') + n, function () { s.rows = n; s.tbl.page = 0; k.draw(); }]); });
        popMenu(b, items);
      }
    }), ['input', function (e) { if (e.target.hasAttribute('data-q')) { s.q = e.target.value; if (s.tbl) s.tbl.page = 0; k.region('list'); } }]];
  });
  usePageListen(k);
  return <Drawn k={k} />;
}
QB.view('customers', Customers);
function customerTypes() {
  UI.modal('Customer types', function (m) {
    return (
      <>{CUST_TYPES.length ? <div className="qbs-cats">{CUST_TYPES.map(function (t) {
        var n = S.customers.filter(function (c) { return c.type === t; }).length;
        return <div key={t} className="qbs-cat-row"><span>{t}</span><span className="qb-muted">{plural(n, 'customer')}</span></div>;
      })}</div> : <p className="qb-muted">Group customers by type, such as Retail or Wholesale, so you can run reports by type.</p>}
        {UI.field('New customer type', UI.input('ctype', '', errAttrs(m, 'ctype', { placeholder: 'Type name' })))}</>
    );
  }, {
    buttons: [['Close', 'secondary'], ['Add type', 'primary', function (el, close, m) {
      var i = el.querySelector('[name=ctype]'), v = i.value.trim();
      if (!v) { markErr(m, 'ctype'); return false; }
      if (CUST_TYPES.indexOf(v) < 0) CUST_TYPES.push(v);
      m.st.err = {}; m.rebuild();
      UI.toast('Customer type ' + v + ' added.');
      return false;
    }]]
  });
}
function newLead(done) {
  UI.drawer('New lead', function (d) {
    return (
      <div className="qbs-form2">{UI.field('First name', UI.input('first', '', errAttrs(d, 'first')))}{UI.field('Last name', UI.input('last', ''))}{UI.field('Company name', UI.input('company', ''))}
        {UI.field('Email', UI.input('email', '', { type: 'email' }))}{UI.field('Phone', UI.input('phone', ''))}
        {UI.field('Source', UI.select('source', ['Referral', 'Website', 'Social media', 'Event', 'Other'], 'Referral'))}
        {UI.field('Notes', <textarea className="qb-input" name="notes" rows="3"></textarea>, 'qbs-span2')}</div>
    );
  }, {
    onSave: function (el, d) {
      function v(n) { return el.querySelector('[name=' + n + ']').value.trim(); }
      var name = (v('first') + ' ' + v('last')).trim() || v('company');
      if (!name) { markErr(d, 'first'); return false; }
      LEADS.push({ id: U.uid('lead'), name: name, first: v('first'), last: v('last'), company: v('company'), email: v('email'), phone: v('phone'), source: v('source'), notes: v('notes'), status: 'New', created: today() });
      UI.toast('Lead added.');
      if (done) done();
    }
  });
}
export function emailModal(list) {
  UI.modal('Email ' + (list.length === 1 ? list[0].name : plural(list.length, 'customer')), <div className="qbs-send">
    {UI.field('To', UI.input('to', list.map(function (c) { return c.email; }).join(', ')))}{UI.field('Subject', UI.input('subj', 'A message from ' + S.company.name))}
    {UI.field('Message', <textarea className="qb-input" name="body" rows="6"></textarea>)}<p className="qb-muted qbs-small">This practice copy does not send email.</p></div>, {
    buttons: [['Cancel', 'secondary'], ['Send', 'primary', function () { UI.toast('Email sent to ' + plural(list.length, 'customer') + '.'); }]]
  });
}
