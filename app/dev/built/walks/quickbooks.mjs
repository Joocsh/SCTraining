/* The QuickBooks Online test drive (see ../walk.mjs). */
export const page = '/QuickBooks/testdrive-quickbooks.html';

/* a page of the open app's nav, an app in the nav, a gear menu item */
const NAV = (r) => 'a\\.qb-nav-sub[^ ]* [^\\]]*href=[^ \\]]*#/' + r + '\\]';
const APP = (k) => 'qb-nav-app [^\\]]*data-act=shell:expand:' + k + ' ';
const GEAR = (text) => ['qb-top-ic [^\\]]*data-act=shell:gear', 'qb-gear-col>button.*\\] ' + text + '$'];

/* forms: a field by name, a line cell by data-f, a combo item, a modal button, the footer's save buttons */
const F = (name, value) => ({ do: 'fill .*\\[[^\\]]*name=' + name + '[ \\]]', value });
const FL = (f, value) => ({ do: 'fill .*\\[[^\\]]*data-f=' + f + '[ \\]]', value });
const PICK = (text) => 'qb-combo-panel>button.qb-combo-item .*\\] ' + text;
const MB = (i) => 'qb-modal-foot>button[^ ]* \\[data-mb=' + i + ' ';
const SAVE = 'qb-form-foot-r>.*\\[data-act=qbf:save type=button\\]';
/* save and close a form (a button, or the split's menu), then close it if it is still open (Leave) */
const X = (cls) => ['?' + cls + '[^>]*>header.*data-fact=close', '?qb-modal-foot>button[^ ]* \\[data-mb=1 [^\\]]*\\] Leave'];
const C = (cls) => [cls + '[^>]*>footer.*(data-act=qbf:saveclose type=button\\]|qb-split-caret .*Save and close)', '?qb-menu-item \\[data-act=qbf:saveclose ', ['?qb-modal-foot.*\\] (OK|Got it)$', 200]];
const C2 = (cls) => [...C(cls), ...X(cls)];
const DSAVE = 'qb-drawer-foot>button.qb-btn.qb-btn-primary';
const NEW = (text) => ['qb-rail-item [^\\]]*data-act=shell:create', 'qb-create-col>button.*\\] ' + text + '$'];

export const walks = {
  /* the sales forms: each one saved empty first, then filled and saved */
  forms1: [
    { wait: 600 },
    ...NEW('Invoice'), SAVE, F('cust', 'Amy'), PICK('Amy'), F('g_item', 'Design'), PICK('Design'), FL('qty', '2'), FL('rate', '75'),
    'qbf-tr-disc.*data-q=discmode:%', { do: 'fill .*name=disc\\]', value: '5' }, 'pick .*name=taxid.*=tx_az', 'data-q=math', MB(0), 'data-q=print ', MB(0),
    SAVE, ...C2('qbf-invoice'),
    ...NEW('Sales receipt'), ...C('qbf-sales-receipt'), F('cust', 'Bill'), PICK('Bill'), F('g_item', 'Pump'), PICK('Pump'), ...C2('qbf-sales-receipt'),
    ...NEW('Estimate'), ...C('qbf-estimate'), F('cust', 'Cool'), PICK('Cool'), F('g_item', 'Lighting'), PICK('Lighting'), ...C2('qbf-estimate'),
    ...NEW('Credit memo'), ...C('qbf-credit-memo'), F('cust', 'Diego'), PICK('Diego'), F('g_item', 'Hours'), PICK('Hours'), ...C2('qbf-credit-memo'),
    ...NEW('Refund receipt'), ...C('qbf-refund'), F('cust', 'Dukes'), PICK('Dukes'), F('g_item', 'Hours'), PICK('Hours'), ...C2('qbf-refund'),
    ...NEW('Delayed charge'), ...C('qb-form'), F('cust', 'Kate'), PICK('Kate'), F('g_item', 'Hours'), PICK('Hours'), ...C2('qb-form'),
    ...NEW('Delayed credit'), ...C('qb-form'), F('cust', 'Kate'), PICK('Kate'), F('g_item', 'Hours'), PICK('Hours'), ...C2('qb-form'),
    ...NEW('Receive payment'), ...C('qb-form'), F('party', 'Amy'), PICK('Amy'), '?qbf-.*tbody.*input.*type=checkbox', F('amount', '100'), ...C2('qb-form'),
    ...NEW('Statement'), ...X('qbf-stmt-form'),
    ...NEW('Recurring payment'), ...X('qbf-recur-form'),
    ...NEW('Add customer'), DSAVE, F('display', 'Walk Test Co'), DSAVE
  ],
  forms2: [
    { wait: 600 },
    ...['Expense', 'Check', 'Bill', 'Purchase order', 'Vendor credit', 'Credit card credit'].flatMap((n) => [
      ...NEW(n), ...C('qb-form'), F('payee', 'Books'), PICK('Books'), F('g_acct', 'Advertising'), PICK('Advertising'), FL('amount', '25'), ...C2('qb-form')]),
    ...NEW('Pay bills'), ...C('qbf-pb-form'), '?qbf-pb.*input.*type=checkbox', ...C2('qbf-pb-form'),
    ...NEW('Print checks'), ...X('qbf-pc-form'),
    ...NEW('Add vendor'), DSAVE, F('display', 'Walk Vendor'), DSAVE
  ],
  forms3: [
    { wait: 600 },
    ...NEW('Bank deposit'), ...C('qbf-dep-form'), '?qbf-dep-form.*input.*type=checkbox', ...C2('qbf-dep-form'),
    ...NEW('Transfer'), ...C('qbf-xfer-form'), F('amount', '50'), ...C2('qbf-xfer-form'),
    ...NEW('Journal entry'), ...C('qbf-je-form'), F('g_acct', 'Checking'), PICK('Checking'), FL('debit', '10'), ...C2('qbf-je-form'),
    ...NEW('Inventory adjustment'), ...C2('qbf-ia-form'),
    ...NEW('Pay down credit card'), ...C2('qbf-ccpay-form'),
    ...NEW('Single time activity'), ...C('qbf-time-form'), F('worker', ''), 'qb-combo-panel>button.qb-combo-item \\[data-i=0 ', F('cust', 'Amy'), PICK('Amy'), F('hours', '2'), ...C2('qbf-time-form'),
    ...NEW('Weekly timesheet'), ...C2('qbf-ts-form'),
    ...NEW('Task'), 'qbf-task-form.*data-q=saveclose', ...X('qbf-task-form'),
    ...NEW('Add product/service'), '?qbf-itype.*\\] Service', DSAVE, F('iname', 'Walk Service'), DSAVE,
    ...NEW('Add contractor'), '?data-close'
  ],
  /* sales lists and their actions */
  sales: [
    { wait: 600 },
    'shell:app:sales', 'data-qbs=reqpay', 'qb-menu.*Payment link', MB(1), { do: 'fill .*\\[name=amt', value: '125' }, MB(1), '?data-copy', '?' + MB(0),
    NAV('sales'), 'data-qbs=seg:overdue', 'data-qbs=clear', 'data-chk=all', 'data-qbs=batch', 'qb-menu.*Send reminders', '?' + MB(1), '?' + MB(0),
    NAV('invoices'), 'data-qbs=cols', 'qb-menu.*Due date', 'data-qbs=seg:notdue', 'data-qbs=txnmenu:', 'qb-menu.*Void', MB(1),
    'th[^ ]* \\[data-sort=cust', '?data-pg=next', 'data-qbs=txnmenu:', 'qb-menu.*Send', '?' + MB(0),
    NAV('recurringsales'), NAV('salesorders'), NAV('commerce'), 'data-qbs=on:shopify', MB(1), 'data-qbs=off:shopify', MB(1),
    NAV('paymentsdeposits'), NAV('items'), 'data-qbs=stock:low', 'data-qbs=clear', { do: 'fill .*Search by name', value: 'de' },
    'data-qbs=more', 'qb-menu.*Manage categories', MB(1), { do: 'fill .*name=newcat', value: 'Garden:Tools' }, MB(1), MB(0),
    'data-qbs=itemmenu:', 'qb-menu.*Duplicate', '?data-close',
    APP('customers'), NAV('customers-overview'), NAV('customers'), 'data-qbs=seg:overdue', 'data-qbs=collapse', 'data-qbs=collapse',
    'data-qbs=tab:leads', 'data-qbs=newlead', 'data-save', { do: 'fill .*qb-drawer.*name=first', value: 'Ana' }, 'data-save', '?data-qbs=convert:',
    'data-qbs=tab:customers', 'data-qbs=custmenu:', 'qb-menu.*Make inactive', '?' + MB(1), '?' + MB(0),
    'data-qbs=cust:', 'data-qbs=notesedit', 'data-qbs=notescancel', 'data-qbs=tab:statements', 'data-qbs=tab:details', 'data-qbs=newtxn', 'qb-menu.*Invoice', ...X('qbf-invoice'),
    NAV('estimates'), 'data-qbs=estmenu:|data-qbs=txnmenu:', 'qb-menu.*Mark as rejected',
    NAV('appointments'), 'data-qbs=new ', '?' + MB(1), { do: 'fill .*name=title', value: 'Visit' }, '?' + MB(1), 'data-qbs=view:day', 'data-qbs=next', 'data-qbs=today',
    NAV('reviews'), 'data-qbs=req', '?data-all', '?' + MB(1)
  ],
  /* expenses lists and their actions */
  expenses: [
    { wait: 600 },
    'shell:app:expenses', 'qbe:menu:showall', 'qbe:glance', 'qbe:glance',
    NAV('expenses'), 'pick .*qbeType.*=Bills', 'qbe:exfilter', '?pick .*qbeFDate.*=Custom dates', { do: '?fill .*name=qbeFFrom', value: '01/01/2026' }, '?qbe:exfapply', '?qbe:exchip:date', '?qbe:exfclose',
    'qbe:exgear', 'data-qbe-col=memo', 'qbe:exgear', 'data-chk=all', 'qbe:menu:batch', 'qb-menu.*Categorize selected', '?' + MB(1), '?' + MB(0), 'th[^ ]* \\[data-sort=total',
    NAV('vendors'), 'qbe:vseg:overdue', 'qbe:vseg:overdue', { do: 'fill .*data-qbe=vq', value: 'a' }, 'qb-name-link.*vendordetail',
    'tab=details', 'tab=notes', { do: 'fill .*#qbeNotes', value: 'Call first' }, 'qbe:vsavenotes', 'tab=list',
    NAV('bills'), 'tab=review', 'tab=recurring', 'tab=paid', 'tab=unpaid', 'th[^ ]* \\[data-sort=amount', 'qbe:billfilter', 'pick .*qbeBStatus.*=Overdue', 'qbe:billfapply',
    '?qbe:billchip:status', 'qbe:billcust', 'qbe:howbills', '?' + MB(0),
    NAV('bill-payments'), NAV('mileage'), 'qbe:addtrip', MB(1), { do: 'fill .*name=miles', value: '12.5' }, MB(1),
    NAV('contractors'), { do: 'fill .*data-qbe=cq', value: 'a' }, NAV('1099FilingDetails'), 'qbe:prep1099', 'data-wiz=next', '?data-wiz=next', '?data-close'
  ],
  /* accounting screens */
  accounting: [
    { wait: 600 },
    'shell:app:accounting', 'qba:bank.update', '?' + MB(0),
    NAV('apptransactions'), 'qba:apps.tab\\|posted', 'qba:apps.tab\\|review',
    NAV('receipts'), 'qba:rc.tab\\|reviewed', 'qba:rc.tab\\|review',
    NAV('reconcile'), 'qba:rec.start', '?' + MB(0),
    NAV('olbrules'), 'qba:rules.new', '?data-save|qb-drawer-foot>button.qb-btn.qb-btn-primary', '?data-close',
    NAV('chartofaccounts'), 'pick .*ctype.*=Bank', 'qba:coa.sort\\|name', 'qba:coa.reg\\|a_chk', '?qba:reg.reset',
    APP('accounting'), NAV('recurring'), NAV('my-accountant'), { do: 'fill .*data-ae', value: 'a@b.co' }, 'qba:acct.invite'
  ],
  /* reports */
  reports: [
    { wait: 600 },
    'qb-rail-item.*\\] Reports', 'qbr-rep-name.*\\] Profit and Loss$', 'pick .*data-r-in=period.*=last-month',
    '?pick .*data-r-in=cols.*=month', 'data-r-compact', 'data-r-tool=more', 'qb-menu.*Collapse all', 'data-r-cz', '?drawer-foot.*Apply', 'qbr-back',
    'qbr-rep-name.*\\] Balance Sheet$', 'qbr-back', 'qbr-rep-name.*\\] General Ledger$', 'qbr-back',
    NAV('customreports'), NAV('managementreports'), '?data-r-mview.*\\] View$', '?' + MB(0), NAV('kpis'),
    NAV('cashflow'), 'data-v=inout', 'data-pg=next', 'data-r-cfadd', MB(1), { do: 'fill .*name=amt', value: '500' }, MB(1),
    NAV('budgets'), 'data-r-badd', '?' + MB(1), '?data-close', NAV('standardreports'), { do: 'fill .*name=qbrFind', value: 'Balance' }
  ],
  /* settings, lists and tools */
  more: [
    { wait: 600 },
    ...GEAR('Account and settings'), 'qbm-set-tabs>button.*Sales', 'qbm-set-tabs>button.*Advanced', 'qbm-set-tabs>button.*Company',
    ...GEAR('Manage users'), 'qbm:user:new', 'qb-drawer-foot.*qb-btn-primary', { do: 'fill .*qb-drawer.*\\[name=first', value: 'Ana' }, { do: 'fill .*qb-drawer.*\\[name=email', value: 'ana@x.com' }, 'qb-drawer-foot.*qb-btn-primary',
    ...GEAR('Custom form styles'), 'qbm:newstyle', 'qb-menu-item.*Estimate', '?data-tpl=bold', '?qbm:dessave',
    ...GEAR('All lists'), 'qbm:listm:terms', { do: 'fill .*\\[name=newItem', value: 'Net 45' }, '\\[data-add', '?' + MB(0),
    ...GEAR('Custom fields'), 'qbm:cf:new', 'qb-drawer-foot.*qb-btn-primary', { do: 'fill .*qb-drawer.*\\[name=name', value: 'PO number' }, 'qb-drawer-foot.*qb-btn-primary',
    ...GEAR('Import data'), 'qbm:imp:customers', '?data-close',
    ...GEAR('Export data'), '?data-all', '?qbm:exgo',
    ...GEAR('Audit log'), 'qbm:auhist', '?' + MB(0),
    'shell:app:sales', APP('team'), NAV('employees'), 'qbm:emp:new', 'qb-drawer-foot.*qb-btn-primary', { do: 'fill .*qb-drawer.*\\[name=first', value: 'Jo' },
    { do: 'fill .*qb-drawer.*\\[name=last', value: 'Lee' }, 'qb-drawer-foot.*qb-btn-primary',
    APP('time'), NAV('schedule'), '?qbm:week:1',
    APP('inventory'), NAV('inventory-overview'), '?qbm:label', '?' + MB(0), APP('salestax'), NAV('tax'), '?qbm:taxtab:history', APP('lending'), NAV('lending'), '?qbm:lendhow', '?' + MB(0)
  ],
  /* the shell: search, flyouts, help, assistant, bookmarks, shortcuts */
  shell: [
    { wait: 600 },
    { do: 'fill .*#qbSearch', value: 'amy' }, 'qb-top-ic [^\\]]*data-act=shell:help', 'data-close', 'shell:chat', 'qb-assist-q.*owe me', 'data-close',
    'qb-rail-item [^\\]]*shell:bookmarks', 'shell:bm-add', 'qb-rail-item [^\\]]*shell:bookmarks', 'shell:bm-edit', 'data-bmdel', MB(0),
    'qb-rail-item [^\\]]*shell:allapps', 'qb-allapps-item.*shell:app:sales', 'shell:collapse', 'qb-rail-item.*customize', 'data-close',
    'shell:avatar', 'qb-menu.*Settings', 'shell:appsgrid', 'qb-menu.*QuickBooks Time', 'shell:experts', MB(0), 'qb-rail-item.*\\] Feed', 'shell:feedback', MB(0)
  ],
  home: [
    { wait: 600 },
    'qbh-tool.*Privacy', 'qbh-tool.*Privacy', '?qbh:scroll:1', 'shell:create', '?qbh:scroll:1', ['?qbh:scroll:1', 600], '?qbh:scroll:-1', 'shell:create', 'qbh:kebab:bank', 'qb-menu.*Hide widget', 'qbh-pill-all', 'qb-create-col>button.*\\] Invoice$'
  ],
  /* every page of every app, the reports and the gear menu */
  pages: [
    { wait: 600 },
    'shell:app:accounting', ...['apptransactions', 'receipts', 'reconcile', 'olbrules', 'chartofaccounts', 'recurring', 'my-accountant', 'banking'].map(NAV),
    APP('expenses'), ...['expense-overview', 'expenses', 'vendors', 'bills', 'bill-payments', 'mileage', 'contractors', '1099FilingDetails'].map(NAV),
    APP('sales'), ...['incomeoverview', 'sales', 'invoices', 'recurringsales', 'salesorders', 'commerce', 'paymentsdeposits', 'items'].map(NAV),
    APP('customers'), ...['customers-overview', 'customers', 'estimates', 'appointments', 'reviews'].map(NAV),
    APP('payroll'),
    'shell:app:sales', APP('team'), ...['employees', 'team-contractors'].map(NAV),
    APP('time'), ...['time', 'schedule'].map(NAV),
    APP('inventory'), ...['inventory-overview', 'inventory', 'purchase-orders', 'itemreceipts', 'inv-salesorders', 'shipping'].map(NAV),
    APP('salestax'), NAV('tax'), APP('businesstax'), ...['business-tax', 'tax-se'].map(NAV), APP('lending'), NAV('lending'), APP('marketing'),
    'qb-rail-item.*\\] Reports', ...['customreports', 'managementreports', 'kpis', 'cashflow', 'budgets', 'standardreports'].map(NAV),
    'qb-rail-item.*\\] Feed', 'qb-rail-item.*\\] Home',
    ...GEAR('Account and settings'), ...GEAR('Manage users'), ...GEAR('Custom form styles'), ...GEAR("Workers' comp"),
    ...GEAR('All lists'), ...GEAR('Attachments'), ...GEAR('Custom fields'), ...GEAR('Reclassify transactions'), ...GEAR('Import data'),
    ...GEAR('Export data'), ...GEAR('Audit log'), ...GEAR('Resolution center'), ...GEAR('Subscriptions and billing')
  ]
};
