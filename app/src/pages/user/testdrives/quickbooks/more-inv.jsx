/* QuickBooks Online test drive, more apps: Inventory, purchase orders,
   item receipts, sales orders and shipping (was QuickBooks/qbo-more.js, part A). */
import { Fragment } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, on } from './ui.jsx';
import { V, ACT, ic, money, head, changed, empty, card, pills, miniTable, itemLabel, custOptions, err, val } from './more-kit.jsx';

/* ═════════ Inventory ═════════ */
function invItems() { return S.items.filter(function (i) { return i.type === 'Inventory' && i.active; }); }
function stockState(i) { var q = +i.qty || 0; if (q <= 0) return 'out'; if (i.reorder != null && i.reorder !== '' && q <= +i.reorder) return 'low'; return 'ok'; }
function topSelling(days) {
  var r = [U.addDays(U.today(), -days), U.today()], by = {};
  S.find(function (t) { return (t.type === 'Invoice' || t.type === 'Sales Receipt') && t.date >= r[0] && t.date <= r[1]; }).forEach(function (t) {
    t.lines.forEach(function (l) {
      var k = l.item && S.item[l.item] ? l.item : '_none';
      var o = by[k] = by[k] || { id: k, name: k === '_none' ? 'Not specified' : itemLabel(S.item[k]), qty: 0, sales: 0 };
      o.qty += +l.qty || 0; o.sales += +l.amount || 0;
    });
  });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.sales - a.sales; });
}
function InventoryOverview() {
  var items = invItems(), low = items.filter(function (i) { return stockState(i) === 'low'; }), out = items.filter(function (i) { return stockState(i) === 'out'; });
  var so = S.find(function (t) { return t.type === 'Sales Order' && (t.status || 'Open') !== 'Closed'; });
  var po = S.find(function (t) { return t.type === 'Purchase Order' && (t.status || 'Open') === 'Open'; });
  var top = topSelling(30).slice(0, 6);
  function stockRows(list) { return list.map(function (i) { return [i.name, U.num(i.qty || 0).replace(/\.00$/, ''), <button type="button" className="qb-link" data-act={'qbm:po:item:' + i.id}>Reorder</button>]; }); }
  var reports = [['Inventory valuation summary', 'Inventory Valuation Summary'], ['Inventory valuation detail', 'Inventory Valuation Detail'], ['Physical inventory worksheet', 'Physical Inventory Worksheet'], ['Products and services list', 'Product/Service List'], ['Sales by products - Summary', 'Sales by Product/Service Summary'], ['Open sales order by item', 'Open Sales Order by Item'], ['Open sales order by customer', 'Open Sales Order by Customer']];
  return (
    <div className="qbm-ov">{head('Inventory', UI.feedbackLink())}
      {pills([['Add product or service', 'new:item'], ['Create sales order', 'form:Sales Order'], ['Create purchase order', 'form:Purchase Order'], ['Adjust inventory', 'form:Inventory Qty Adjust'], ['Buy shipping label', 'qbm:label'], ['Show all', 'shell:create', true]])}
      <h2 className="qbm-glance">Inventory at a glance</h2><div className="qbm-grid3">
        {card('LOW ON STOCK', <><div className="qbm-count qbm-c-orange">{low.length}</div>{miniTable([['PRODUCT'], ['QTY', 1], ['ACTION', 1]], stockRows(low))}<div className="qbm-card-foot"><button type="button" className="qb-link" data-act="go:inventory">View all products</button></div></>)}
        {card('OUT OF STOCK', <><div className="qbm-count qbm-c-red">{out.length}</div>{miniTable([['PRODUCT'], ['QTY', 1], ['ACTION', 1]], stockRows(out))}<div className="qbm-card-foot"><button type="button" className="qb-link" data-act="go:inventory">View all products</button></div></>)}
        {card('TOP SELLING PRODUCTS', <><div className="qbm-card-sub">Last 30 days</div>{miniTable([['PRODUCT NAME'], ['QTY SOLD', 1], ['SALES', 1]], top.map(function (t) { return [t.name, U.num(t.qty), U.num(t.sales)]; }))}<div className="qbm-card-foot"><button type="button" className="qb-link" data-act="report:Sales by Product/Service Summary">View sales by products report</button></div></>)}
        {card('OPEN SALES ORDERS', <><div className="qbm-amt">{money(so.reduce(function (s, t) { return s + t.total; }, 0))}</div><div className="qbm-card-sub">{so.length + ' open sales orders'}</div>{miniTable([['SO NO.'], ['CUSTOMER'], ['AMOUNT', 1]], so.slice(0, 5).map(function (t) { return [<button type="button" className="qb-link" data-act={'txn:' + t.id}>{t.no || ''}</button>, S.custName(t.cust), money(t.total)]; }))}<div className="qbm-card-foot"><button type="button" className="qb-link" data-act="form:Sales Order">Create sales order</button></div></>)}
        {card('OPEN PURCHASE ORDERS', <><div className="qbm-amt">{money(po.reduce(function (s, t) { return s + t.total; }, 0))}</div><div className="qbm-card-sub">{po.length + ' open purchase orders'}</div>{miniTable([['PO NO.'], ['VENDOR'], ['AMOUNT', 1]], po.slice(0, 5).map(function (t) { return [<button type="button" className="qb-link" data-act={'txn:' + t.id}>{t.no || ''}</button>, S.payeeName(t), money(t.total)]; }))}<div className="qbm-card-foot"><button type="button" className="qb-link" data-act="go:purchase-orders">View all purchase orders</button></div></>)}
        {card('INVENTORY REPORTS', <><div className="qbm-replist">{reports.map(function (r, i) { return <div key={i}><span>{r[0]}</span><button type="button" className="qb-link" data-act={'report:' + r[1]}>View</button></div>; })}</div><div className="qbm-card-foot"><button type="button" className="qb-link" data-act="go:standardreports">View all reports</button></div></>)}
      </div></div>
  );
}
QB.view('inventory-overview', InventoryOverview);

function Inventory() {
  var items = invItems();
  var value = items.reduce(function (s, i) { return s + (+i.qty || 0) * (+i.cost || 0); }, 0);
  var rows = items.map(function (i) { return { id: i.id, it: i, name: i.name, sku: i.sku, qty: +i.qty || 0, reorder: i.reorder, cost: +i.cost || 0, value: U.r2((+i.qty || 0) * (+i.cost || 0)), state: stockState(i) }; });
  return (
    <>{head('Inventory', <>{UI.feedbackLink()}{UI.btn('Adjust inventory', { kind: 'secondary', act: 'form:Inventory Qty Adjust' })}{UI.btn('New product', { kind: 'primary', act: 'new:item' })}</>)}
      <div className="qbm-statrow"><div><b>{money(value)}</b><span>Inventory value</span></div><div><b>{U.num(items.reduce(function (s, i) { return s + (+i.qty || 0); }, 0)).replace(/\.00$/, '')}</b><span>Units on hand</span></div>
        <div className="qbm-st-orange"><b>{rows.filter(function (r) { return r.state === 'low'; }).length}</b><span>Low on stock</span></div><div className="qbm-st-red"><b>{rows.filter(function (r) { return r.state === 'out'; }).length}</b><span>Out of stock</span></div></div>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'name', label: 'Name', render: function (r) { return <><b>{r.name}</b><div className="qb-muted qbm-small">{r.it.desc || ''}</div></>; } },
        { key: 'sku', label: 'SKU' },
        { key: 'qty', label: 'Qty on hand', align: 'right', render: function (r) { return <span className={'qbm-qty qbm-qty-' + r.state}>{U.num(r.qty).replace(/\.00$/, '')}</span>; } },
        { key: 'reorder', label: 'Reorder point', align: 'right', render: function (r) { return r.reorder == null || r.reorder === '' ? <button type="button" className="qb-link" data-act={'qbm:reorder:' + r.id}>Set</button> : <>{String(r.reorder) + ' '}<button type="button" className="qb-icon-btn qbm-tiny" data-act={'qbm:reorder:' + r.id} aria-label="Edit reorder point">{ic('pencil')}</button></>; } },
        { key: 'cost', label: 'Cost', align: 'right', render: function (r) { return U.num(r.cost); } },
        { key: 'value', label: 'Value', align: 'right', render: function (r) { return U.num(r.value); } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (r) { return <span className="qb-act"><button type="button" className="qb-link" data-act={'qbm:adjust:' + r.id}>Adjust quantity</button><button type="button" className="qb-act-caret" data-act={'qbm:invmenu:' + r.id} aria-label="More">{ic('caretDown')}</button></span>; } }
      ], rows, { sortKey: 'name', empty: 'No inventory products. Add a product with the Inventory type to track quantities.', footer: <tr><td colSpan="5">Total</td><td className="ta-r">{U.num(value)}</td><td></td></tr> })}
    </>
  );
}
QB.view('inventory', Inventory);
ACT.adjust = function (a) { QB.openForm('Inventory Qty Adjust', { item: a[0] }); };
ACT.invmenu = function (a, el) { UI.menu(el, [['Set reorder point', 'qbm:reorder:' + a[0]], ['Create purchase order', 'qbm:po:item:' + a[0]], ['Edit product', 'qbm:itemedit:' + a[0]], ['Run inventory valuation', 'report:Inventory Valuation Detail']]); };
ACT.itemedit = function (a) { QB.openForm('Product/Service', { item: a[0], id: a[0] }); };
ACT.reorder = function (a) {
  var it = S.item[a[0]];
  UI.modal('Reorder point for ' + it.name, <><p>QuickBooks shows this product as low on stock when the quantity on hand drops to this number.</p>{UI.field('Reorder point', UI.input('reorder', it.reorder == null ? '' : it.reorder, { inputMode: 'numeric' }))}</>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
      var v = val(m, 'reorder'); it.reorder = v === '' ? null : +v || 0;
      UI.toast('Reorder point saved.'); changed();
    }]]
  });
};
ACT.po = function (a) { QB.openForm('Purchase Order', a[0] === 'item' ? { item: a[1] } : {}); };

function PurchaseOrders() {
  var all = S.find(function (t) { return t.type === 'Purchase Order'; });
  var rows = all.filter(function (t) { return V.poStatus === 'all' || (t.status || 'Open') === V.poStatus; }).map(function (t) { return { id: t.id, t: t, date: t.date, no: t.no, vendor: S.payeeName(t), total: t.total, status: t.status || 'Open' }; });
  var open = all.filter(function (t) { return (t.status || 'Open') === 'Open'; });
  var closed = all.filter(function (t) { return t.status === 'Closed'; });
  return (
    <>{head('Purchase orders', <>{UI.feedbackLink()}{UI.btn('New purchase order', { kind: 'primary', act: 'form:Purchase Order' })}</>)}
      {UI.moneyBar([{ title: 'Open', segs: [{ amount: money(open.reduce(function (s, t) { return s + t.total; }, 0)), label: open.length + ' open purchase order' + (open.length === 1 ? '' : 's'), color: '#0077c5', act: 'qbm:postatus:Open' }] },
        { title: 'Closed', segs: [{ amount: money(closed.reduce(function (s, t) { return s + t.total; }, 0)), label: closed.length + ' closed', color: '#8d9096', act: 'qbm:postatus:Closed' }] }])}
      <div className="qb-filters">{UI.field('Status', UI.select('poStatus', [['all', 'All'], ['Open', 'Open'], ['Closed', 'Closed']], V.poStatus, { onChange: function (e) { V.poStatus = e.target.value; QB.render(); } }))}</div>
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'date', label: 'Date', render: function (r) { return U.fmtDate(r.date); } },
        { key: 'no', label: 'No.' }, { key: 'vendor', label: 'Vendor' },
        { key: 'total', label: 'Amount', align: 'right', render: function (r) { return U.num(r.total); } },
        { key: 'status', label: 'Status', render: function (r) { return UI.statusHtml(L.status(r.t)); } },
        { key: 'act', label: 'Action', sort: false, align: 'right', render: function (r) { return <span className="qb-act"><button type="button" className="qb-link" data-act={'txn:' + r.id}>View/Edit</button>{r.status === 'Open' ? <><span className="qb-sep">|</span><button type="button" className="qb-link" data-act={'qbm:poclose:' + r.id}>Close</button></> : null}</span>; } }
      ], rows, { sortKey: 'date', sortDir: 'desc', rowAct: function (r) { return 'txn:' + r.id; }, empty: 'No purchase orders match this filter.' })}
    </>
  );
}
QB.view('purchase-orders', PurchaseOrders);
ACT.postatus = function (a) { V.poStatus = a[0]; QB.render(); };
ACT.poclose = function (a) { var t = S.txn[a[0]]; t.status = 'Closed'; UI.toast('Purchase order ' + (t.no || '') + ' closed.'); S.update(t); };

function ItemReceipts() {
  return (
    <>{head('Item receipts', UI.feedbackLink())}{empty({
      art: QB.art('box'), title: 'Receive inventory before the bill arrives',
      text: 'Item receipts record products you get from vendors so your quantities stay right. When the vendor\'s bill comes in, QuickBooks links it to the receipt. To use them, set Inventory receiving method to Item receipts in Settings.',
      actions: <>{UI.btn('Go to settings', { kind: 'secondary', act: 'go:settings?tab=inventory' })}{UI.btn('Create purchase order', { kind: 'primary', act: 'form:Purchase Order' })}</>
    })}</>
  );
}
QB.view('itemreceipts', ItemReceipts);

function SalesOrders() {
  var so = S.find(function (t) { return t.type === 'Sales Order'; });
  if (!so.length) {
    return <>{head('Sales orders', UI.feedbackLink())}{empty({ art: QB.art('docs'), title: 'Track what customers order', text: 'Sales orders record what customers have asked for so you can fill orders as products come in. Turn them into invoices when you ship.', actions: UI.btn('Create sales order', { kind: 'primary', act: 'form:Sales Order' }) })}</>;
  }
  return (
    <>{head('Sales orders', <>{UI.feedbackLink()}{UI.btn('Create sales order', { kind: 'primary', act: 'form:Sales Order' })}</>)}
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'date', label: 'Date', render: function (t) { return U.fmtDate(t.date); } }, { key: 'no', label: 'No.' },
        { key: 'cust', label: 'Customer', render: function (t) { return S.custName(t.cust); } },
        { key: 'total', label: 'Amount', align: 'right', render: function (t) { return U.num(t.total); } },
        { key: 'status', label: 'Status', render: function (t) { return t.status || 'Open'; } }
      ], so, { sortKey: 'date', sortDir: 'desc', rowAct: function (t) { return 'txn:' + t.id; } })}
    </>
  );
}
QB.view('inv-salesorders', SalesOrders);

function Shipping() {
  if (!V.labels.length) {
    return <>{head('Shipping labels', UI.feedbackLink())}{empty({ art: QB.art('box'), title: 'Ship faster with discounted labels', text: 'Buy and print shipping labels right from QuickBooks, then track every package in one place.', actions: UI.btn('Buy shipping label', { kind: 'primary', act: 'qbm:label' }) })}</>;
  }
  return (
    <>{head('Shipping labels', <>{UI.feedbackLink()}{UI.btn('Buy shipping label', { kind: 'primary', act: 'qbm:label' })}</>)}
      {UI.table({ className: 'qbm-tbl' }, [
        { key: 'date', label: 'Date', render: function (r) { return U.fmtDate(r.date); } }, { key: 'to', label: 'Ship to' }, { key: 'service', label: 'Service' },
        { key: 'weight', label: 'Weight' }, { key: 'tracking', label: 'Tracking number' },
        { key: 'cost', label: 'Cost', align: 'right', render: function (r) { return U.num(r.cost); } }, { key: 'status', label: 'Status' }
      ], V.labels, { sortKey: 'date', sortDir: 'desc' })}
    </>
  );
}
QB.view('shipping', Shipping);
var SERVICES = [['Ground Advantage', 4.85, 0.45, '2-5 business days'], ['Priority Mail', 8.6, 0.95, '1-3 business days'], ['Ground', 10.2, 1.1, '1-5 business days'], ['Priority Mail Express', 27.9, 1.6, '1-2 business days']];
ACT.label = function () {
  var addr = [S.company.street, S.company.city, S.company.state, S.company.zip].filter(Boolean).join(', ');
  /* the service list is drawn anew as the weight changes, keeping the service picked */
  var st = { v: 0, lb: U.parseMoney('2') || 0, sel: '0' };
  function rates() {
    var lb = U.parseMoney(val(m.el, 'lb')) || 0, cur = m.el.querySelector('[name=svc]:checked');
    st.lb = lb; st.sel = cur ? cur.value : '0'; st.v++; m.redraw();
  }
  var m = UI.modal('Buy shipping label', function () {
    return (
      <div className="qbm-form">
        {UI.field('Ship from', <div className="qbm-static">{S.company.name}<br />{addr || 'No address on file'}</div>)}
        {UI.field('Ship to', UI.select('to', custOptions('Choose a customer'), ''))}
        <div className="qbm-row2">{UI.field('Package', UI.select('pkg', ['Box', 'Envelope', 'Padded envelope', 'Tube'], 'Box'))}{UI.field('Weight (lb)', UI.input('lb', '2', { inputMode: 'decimal', ref: on({ input: rates }) }))}</div>
        <div className="qbm-svc"><Fragment key={st.v}><div className="qb-label">Service</div>{SERVICES.map(function (s, i) {
          return <label key={i} className="qbm-radio-row"><input type="radio" name="svc" value={String(i)} defaultChecked={String(i) === st.sel} /><span><b>{s[0]}</b><em>{s[3]}</em></span><span className="qb-grow"></span><b>{money(s[1] + s[2] * st.lb)}</b></label>;
        })}</Fragment></div><p className="qb-muted qbm-small">Practice copy: no postage is bought and no carrier is contacted.</p></div>
    );
  }, {
    wide: false,
    buttons: [['Cancel', 'secondary'], ['Buy label', 'primary', function (md) {
      var to = val(md, 'to'), lb = U.parseMoney(val(md, 'lb')), svc = md.querySelector('[name=svc]:checked');
      if (!err(md.querySelector('[name=to]'), !to) | !err(md.querySelector('[name=lb]'), !(lb > 0))) return false;
      var s = SERVICES[+(svc ? svc.value : 0)];
      V.labels.push({ id: U.uid('lbl'), date: U.today(), to: S.custName(to), service: s[0], weight: lb + ' lb', cost: U.r2(s[1] + s[2] * lb), tracking: '9400 ' + String(Math.floor(1e15 + Math.random() * 9e15)).replace(/(\d{4})(?=\d)/g, '$1 '), status: 'Label created' });
      UI.toast('Practice label created for ' + S.custName(to) + '.');
      if (QB.route.name === 'shipping') QB.render(); else QB.go('shipping');
    }]]
  });
};
