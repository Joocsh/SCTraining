/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: Expenses & Bills app (was
   QuickBooks/qbo-expenses.js).
   Routes: expense-overview, expenses, vendors, vendordetail, bills,
           bill-payments, mileage, contractors, 1099FilingDetails
   Everything is computed live from S.txns through the ledger;
   the core re-renders the page on every S.changed().
   Parts: expenses-lib.jsx (state, helpers, dialogs), expenses-views.jsx,
   expenses-views2.jsx and expenses-views3.jsx (the pages); here the
   action verbs, data-act="qbe:...".
   ══════════════════════════════════════════════════════════ */
import { QB, U, S } from './core.js';
import { UI } from './ui.jsx';
import {
  st, curTable, kept, rerender, confirmK, modalK, plural, openBills, download, csv, vendorIdByName, MENUS,
  payBill, markPaid, copyTxn, deleteTxn, voidTxn, printTxns, sendPO, poToBill, categorizeBatch, pickFiles,
  purchaseNotifications, emailVendor, toggleVendor, achModal
} from './expenses-lib.jsx';
import { applyExpFilter, exportExpenses, exportVendors } from './expenses-views.jsx';
import { autofillAddress, emailSettings, howBills, useRecurring } from './expenses-views2.jsx';
import { tripDeduction, tripModal, requestW9, about1099, prepare1099 } from './expenses-views3.jsx';

QB.on('qbe', kept(function (arg, el) {
  var p = arg.split(':'), cmd = p[0], id = p[1];
  switch (cmd) {
    case 'menu': return UI.menu(el, MENUS[id]);
    case 'paybill': return payBill(id);
    case 'markpaid': return markPaid(id);
    case 'copy': return copyTxn(id);
    case 'del': return deleteTxn(id);
    case 'void': return voidTxn(id);
    case 'print': return printTxns([id]);
    case 'sendpo': return sendPO(id);
    case 'po2bill': return poToBill(id);
    case 'closepo': { var po = S.txn[id]; if (po) { po.status = 'Closed'; S.update(po); UI.toast('Purchase order ' + (po.no || '') + ' closed.'); } return; }
    case 'batchcat': return categorizeBatch(curTable ? curTable.checked() : []);
    case 'batchprint': return printTxns(curTable ? curTable.checked() : []);
    case 'purchnotif': return purchaseNotifications();
    /* expense transactions filters */
    case 'exfilter': st.expPop = !st.expPop; st.expGear = false; return rerender();
    case 'exfclose': st.expPop = false; return rerender();
    case 'exfreset': st.exp = { type: st.exp.type, date: 'last-12-months', from: '', to: '', status: '', delivery: '', payee: '', cat: '' }; st.expPop = false; return rerender();
    case 'exfapply': return applyExpFilter(el.closest('.qbe-pop'));
    case 'exchip': if (id === 'date') st.exp.date = 'all'; else st.exp[id] = ''; return rerender();
    case 'exgear': st.expGear = !st.expGear; st.expPop = false; return rerender();
    case 'exexport': return exportExpenses();
    case 'printpage': try { window.print(); } catch (e) { /* as before */ } return;
    /* vendors */
    case 'vseg': st.vseg = st.vseg === id ? '' : id; return rerender();
    case 'vform': { var form = p[1], vid = p[2]; return QB.openForm(form, { vendor: vid, payee: vid }); }
    case 'vbill': return QB.openForm('Bill', { vendor: id, payee: id });
    case 'paybal': { var ob = openBills(id).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0]; return QB.openForm('Pay Bills', { bill: ob ? ob.id : '', vendor: id }); }
    case 'vinact': return toggleVendor(id);
    case 'ach': return achModal(id);
    case 'vmail': { var v = S.vend[id]; return v && v.email ? emailVendor(v) : UI.toast('Add an email address for this vendor first.', 'err'); }
    case 'vphone': { var vp = S.vend[id]; return UI.toast(vp && vp.phone ? 'Phone: ' + vp.phone : 'No phone number on file for this vendor.', vp && vp.phone ? 'ok' : 'err'); }
    case 'vbatchmail': {
      var sel = curTable ? curTable.checked() : [];
      var withMail = sel.filter(function (x) { return S.vend[x] && S.vend[x].email; });
      if (!sel.length) return UI.toast('Select at least one vendor.', 'err');
      return UI.toast(withMail.length ? 'Email ready for ' + plural(withMail.length, 'vendor') + '. In the real product your mail app opens here.' : 'None of the selected vendors has an email address.', withMail.length ? 'ok' : 'err');
    }
    case 'vbatchinact': {
      var sel2 = curTable ? curTable.checked() : [];
      if (!sel2.length) return UI.toast('Select at least one vendor.', 'err');
      return confirmK('Make inactive?', 'Make ' + plural(sel2.length, 'vendor') + ' inactive? You can make them active again any time.', 'Yes', function () {
        sel2.forEach(function (x) { if (S.vend[x]) S.vend[x].active = false; }); S.changed('vendor'); UI.toast(plural(sel2.length, 'vendor') + ' made inactive.');
      });
    }
    case 'vinactive': st.vInactive = !st.vInactive; return rerender();
    case 'vedit': return QB.openForm('Vendor', { vendor: id });
    case 'vnew': return UI.menu(el, [['Bill', 'qbe:vform:Bill:' + id], ['Expense', 'qbe:vform:Expense:' + id], ['Check', 'qbe:vform:Check:' + id], ['Purchase order', 'qbe:vform:Purchase Order:' + id], ['Vendor credit', 'qbe:vform:Vendor Credit:' + id], ['Bill payment', 'qbe:paybal:' + id]]);
    case 'howbills1099': return about1099();
    case 'vexport': return exportVendors();
    case 'vnotes': return QB.go('vendordetail', { id: id, tab: 'notes' });
    case 'vsavenotes': {
      var vn = S.vend[id], ta = document.querySelector('.qbe-notes-ta');
      if (vn && ta) { vn.notes = ta.value; S.changed('vendor'); UI.toast('Notes saved.'); }
      return;
    }
    case 'vdupload': return pickFiles(function (files) {
      var list = st.vendDocs[id] = st.vendDocs[id] || [];
      files.forEach(function (f) { list.push({ name: f.name, size: f.size, date: U.today() }); });
      UI.toast(plural(files.length, 'file') + ' attached.'); rerender();
    });
    case 'vddoc': { var dl = st.vendDocs[p[1]] || []; dl.splice(+p[2], 1); return rerender(); }
    /* bills */
    case 'billfilter': st.billPop = !st.billPop; st.billCust = false; return rerender();
    case 'billfapply': {
      var pop = el.closest('.qbe-pop');
      st.bill.status = pop.querySelector('[name=qbeBStatus]').value;
      st.bill.due = pop.querySelector('[name=qbeBDue]').value;
      st.billPop = false; return rerender();
    }
    case 'billfreset': st.bill.status = ''; st.bill.due = 'all'; st.billPop = false; return rerender();
    case 'billcust': st.billCust = !st.billCust; st.billPop = false; return rerender();
    case 'billchip': if (id === 'date') st.bill.date = 'all'; else if (id === 'due') st.bill.due = 'all'; else st.bill[id] = ''; return rerender();
    case 'emailset': return emailSettings();
    case 'howbills': return howBills();
    case 'copyaddr': {
      var addr = autofillAddress();
      try { navigator.clipboard.writeText(addr); } catch (e) { /* as before */ }
      return UI.toast('Email address copied.');
    }
    case 'upload': return pickFiles(function (files) {
      files.forEach(function (f) { st.review.push({ id: U.uid('rv'), name: f.name, size: f.size, date: U.today() }); });
      UI.toast(plural(files.length, 'file') + ' uploaded. ' + (files.length === 1 ? 'It is' : 'They are') + ' waiting in For review.');
      if (QB.route.name === 'bills' && QB.route.params.tab === 'review') rerender(); else QB.go('bills', { tab: 'review' });
    });
    case 'review': { var rv = st.review.filter(function (r) { return r.id === id; })[0]; if (!rv) return; st.review.splice(st.review.indexOf(rv), 1); rerender(); return QB.openForm('Bill', { memo: rv.name, attachment: rv.name }); }
    case 'reviewdel': st.review = st.review.filter(function (r) { return r.id !== id; }); return rerender();
    case 'recuse': return useRecurring(+id);
    case 'recskip': {
      var rc = st.recBills()[+id]; if (!rc) return;
      rc.prev = rc.next || U.today();
      rc.next = /Week/.test(rc.interval) ? U.addDays(rc.prev, 7) : /Year/.test(rc.interval) ? U.addMonths(rc.prev, 12) : U.addMonths(rc.prev, 1);
      S.changed('recurring'); return UI.toast('Skipped. Next date is ' + U.fmtDate(rc.next) + '.');
    }
    case 'recdel': {
      var rd = st.recBills()[+id]; if (!rd) return;
      return confirmK('Delete template?', 'Are you sure you want to delete the template "' + rd.name + '"?', 'Yes', function () { S.recurring.splice(S.recurring.indexOf(rd), 1); S.changed('recurring'); UI.toast('Template deleted.'); });
    }
    case 'approval': return modalK(id === 'pay' ? 'Set up payment approval' : 'Set up bill approval', <p>{(id === 'pay' ? 'Choose who approves bill payments before they go out.' : 'Send bills to an approver before they can be paid.') + ' Approval workflows are part of QuickBooks Online Advanced and are not available in this practice copy.'}</p>, { buttons: [['Got it', 'primary']] });
    /* overview */
    case 'card': st.hideCards[id] = !st.hideCards[id]; return rerender();
    case 'cards': return UI.menu(el, [['Bills funnel', 'funnel'], ['Spend over time', 'sot'], ['Spend insights', 'insights']].map(function (c) { return [(st.hideCards[c[1]] ? 'Show ' : 'Hide ') + c[0], 'qbe:card:' + c[1]]; }), { alignLeft: true });
    case 'glance': st.glanceHidden = !st.glanceHidden; return rerender();
    /* mileage */
    case 'addtrip': return tripModal();
    case 'deltrip': st.trips = st.trips.filter(function (t) { return t.id !== id; }); UI.toast('Trip deleted.'); return rerender();
    case 'tripkind': { var tr = st.trips.filter(function (t) { return t.id === id; })[0]; if (tr) tr.purpose = tr.purpose === 'Business' ? 'Personal' : 'Business'; return rerender(); }
    case 'mileexport': return download('Mileage.csv', csv([['Date', 'Start', 'End', 'Miles', 'Purpose', 'Deduction']].concat(st.trips.map(function (t) { return [U.fmtDate(t.date), t.start, t.end, t.miles, t.purpose, U.num(tripDeduction(t))]; }))));
    /* contractors */
    case 'addcontr': return QB.openForm('Contractor', {});
    case 'w9': return requestW9(+id);
    case 'cform': { var c = S.contractors[+p[2]]; var cv = c ? vendorIdByName(c.name) : ''; return QB.openForm(p[1], { vendor: cv, payee: cv }); }
    /* 1099s */
    case 'prep1099': return prepare1099(1);
  }
}));
