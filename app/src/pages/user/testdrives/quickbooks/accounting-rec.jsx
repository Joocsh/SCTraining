/* QuickBooks Online test drive, Accounting app: Integration transactions,
   Receipts and Reconcile (was that part of QuickBooks/qbo-accounting.js). */
import { Fragment } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, on, refs, addItem, removeItem } from './ui.jsx';
import {
  ST, ACT, redraw, ic, view, Live, live, split, isCC, pickFiles, iconBtn, tick, lastCategory, pendingCount, acctEntries, otherSide
} from './accounting-base.jsx';

/* ═════════════════ Integration transactions ═════════════════ */
view('apptransactions', null, function () {
  var apps = [['Shopify', 'Sales, refunds and payouts from your online store'], ['PayPal', 'Payments, fees and transfers'], ['Amazon', 'Orders, fees and settlements'], ['Square', 'In-person sales and deposits'], ['Etsy', 'Orders and listing fees'], ['eBay', 'Orders, fees and payouts']];
  return {
    jsx: (
      <>{UI.pageHead('Integration transactions', { crumb: 'Accounting', actions: UI.btn('Connect an app', { kind: 'primary', act: 'qba:apps.connect|' }) })}
        <div className="qb-tabs qba-tabs"><button type="button" className={ST.appsTab !== 'posted' ? 'on' : ''} data-act="qba:apps.tab|review">For review (0)</button><button type="button" className={ST.appsTab === 'posted' ? 'on' : ''} data-act="qba:apps.tab|posted">Posted</button></div>
        <div className="qba-empty qba-empty-left"><div className="qba-empty-art">{QB.art('phone')}</div><div><h2>No integration transactions yet</h2>
          <p>When you connect apps like Shopify, PayPal, Amazon or Square, their sales, refunds, fees and payouts sync here. Review them in one place, then post them to your books.</p>
          <div className="qb-hero-acts">{UI.btn('Connect an app', { kind: 'primary', act: 'qba:apps.connect|' })}{UI.btn('Learn more', { kind: 'tertiary', act: 'qba:apps.learn' })}</div></div></div>
        <h3 className="qba-h3">Popular apps</h3><div className="qba-apps">{apps.map(function (p) {
          return <div key={p[0]} className="qba-app"><span className="qba-app-av">{p[0].charAt(0)}</span><div><b>{p[0]}</b><span>{p[1]}</span></div>{UI.btn('Connect', { kind: 'secondary', cls: 'qb-btn-sm', act: 'qba:apps.connect|' + p[0] })}</div>;
        })}</div></>
    )
  };
});
ACT['apps.tab'] = function (a) { ST.appsTab = a[0]; redraw(); };
ACT['apps.connect'] = function (a) {
  var n = a[0] || 'an app';
  UI.modal('Connect ' + n, <><p>{'In QuickBooks Online, connecting ' + n + ' opens the app\'s sign-in page so you can approve access. Once it\'s connected, its transactions show up on this page for review.'}</p><p className="qba-muted">App connections aren't part of this practice copy.</p></>, { buttons: [['Got it', 'primary']] });
};
ACT['apps.learn'] = function () {
  UI.modal('Integration transactions', <><p>Apps you connect send their activity here instead of straight to your books. You can review each one, change its category, and then post it.</p><p>Posted transactions show on the Posted tab. You can undo them there.</p></>, { buttons: [['Got it', 'primary']] });
};

/* ═════════════════ Receipts ═════════════════ */
var FWD = 'craigs-design-landscaping-6832@qbodocs.com';
function guessVendor(fname) {
  var base = String(fname || '').replace(/\.[^.]+$/, '').replace(/[_\-.+]+/g, ' ').replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim();
  var toks = base.toLowerCase().split(' ').filter(function (w) { return w.length >= 3 && ['receipt', 'scan', 'img', 'image', 'photo', 'invoice', 'bill', 'the', 'and', 'pdf'].indexOf(w) < 0; });
  var best = null, score = 0;
  S.vendors.forEach(function (v) {
    var n = v.name.toLowerCase(), s = 0;
    toks.forEach(function (w) { if (n.indexOf(w) >= 0) s++; });
    if (s > score) { score = s; best = v; }
  });
  if (best) return { id: best.id, name: best.name };
  var nm = toks.map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  return { id: '', name: nm };
}
function addReceipts(files) {
  files.forEach(function (file) {
    var g = guessVendor(file.name);
    ST.receipts.list.unshift({ id: U.uid('rcpt'), file: file.name, date: U.today(), vendor: g.id, vendorName: g.name, amount: 0, cat: g.id ? lastCategory(g.id) : '', state: 'review' });
  });
  ST.receipts.tab = 'review';
  UI.toast(files.length + ' receipt' + (files.length === 1 ? '' : 's') + ' uploaded. ' + (files.length === 1 ? 'It\'s' : 'They\'re') + ' ready for review.');
  redraw();
}
function drawReceipts() {
  var R = ST.receipts, review = R.list.filter(function (r) { return r.state === 'review'; }), done = R.list.filter(function (r) { return r.state === 'reviewed'; });
  var rows = R.tab === 'review' ? review : done;
  var checked = rows.filter(function (r) { return R.checked[r.id]; });
  var jsx = (
    <>{UI.pageHead('Receipts', { crumb: 'Accounting', actions: UI.btn('Upload from computer', { kind: 'primary', icon: 'upload', act: 'qba:rc.upload' }) })}
      <div className="qba-rc-top"><Live as="label" className="qba-drop" data-rdrop=""><input type="file" multiple accept="image/*,.pdf,.heic" hidden data-rfile="" />{ic('upload', 'qba-drop-ic')}
        <b>Drag and drop receipts here or <u>select files</u></b><span>Supported formats: PDF, PNG, JPEG, HEIC</span></Live>
        <div className="qba-rc-side"><div className="qba-rc-card">{ic('mail')}<div><b>{'Forward receipts to ' + FWD}</b><span>Email receipts and bills from any address and they land here for review.</span>
          <div className="qba-rc-links"><button type="button" className="qb-link" data-act="qba:rc.copy">Copy email</button><span className="qba-vsep"></span><button type="button" className="qb-link" data-act="qba:rc.manage">Manage email address</button></div></div></div>
          <div className="qba-rc-card">{ic('phoneDev')}<div><b>Snap receipts on the go</b><span>Take a photo with the QuickBooks mobile app. We'll pull out the vendor, date and amount.</span>
            <div className="qba-rc-links"><button type="button" className="qb-link" data-act="info:mobile">Get the mobile app</button></div></div></div></div></div>
      <div className="qb-tabs qba-tabs"><button type="button" className={R.tab === 'review' ? 'on' : ''} data-act="qba:rc.tab|review">{'For review (' + review.length + ')'}</button><button type="button" className={R.tab === 'reviewed' ? 'on' : ''} data-act="qba:rc.tab|reviewed">{'Reviewed (' + done.length + ')'}</button></div>
      {checked.length ? <div className="qba-batch"><b>{checked.length + ' selected'}</b>{UI.btn('Delete', { kind: 'tertiary', cls: 'qb-btn-sm', act: 'qba:rc.delsel' })}<button type="button" className="qb-link" data-act="qba:rc.clearsel">Clear selection</button></div> : null}
      <div className="qb-table-wrap"><table className="qb-table qba-rc-table"><thead><tr><th className="qb-col-chk"><input type="checkbox" data-rchk="all" defaultChecked={!!(rows.length && checked.length === rows.length)} /></th><th>Receipt date</th><th>Description</th><th>Payee</th><th className="ta-r">Amount</th><th>{R.tab === 'review' ? 'Category' : 'Added as'}</th><th className="ta-r">Action</th></tr></thead><tbody>
        {!rows.length ? <tr className="qb-empty-row"><td colSpan={7}>{R.tab === 'review' ? 'No receipts to review. Upload one above, or forward it by email.' : 'Receipts you review show up here.'}</td></tr> : null}
        {rows.map(function (r) {
          var t = r.txn ? S.txn[r.txn] : null;
          return (
            <tr key={r.id}><td className="qb-col-chk"><input type="checkbox" data-rchk={r.id} defaultChecked={!!R.checked[r.id]} /></td><td>{U.fmtDate(r.date)}</td>
              <td><span className="qba-file">{ic('doc')}{r.file}</span></td><td>{r.vendorName || ''}{r.vendor ? null : r.vendorName ? <>{' '}<span className="qba-new-tag">New</span></> : null}</td><td className="ta-r">{U.num(t ? t.total : r.amount)}</td>
              <td>{R.tab === 'review' ? (r.cat ? S.fullName(r.cat) : 'Uncategorized Expense') : t ? t.type + (t.no ? ' ' + t.no : '') : <span className="qba-muted">Record deleted</span>}</td><td className="ta-r">
                {R.tab === 'review' ? <span className="qb-act"><button type="button" className="qb-link" data-act={'qba:rc.review|' + r.id}>Review</button><button type="button" className="qb-act-caret" data-act={'qba:rc.menu|' + r.id} aria-label="More">{ic('caretDown')}</button></span>
                  : (t ? <button type="button" className="qb-link" data-act={'txn:' + t.id}>View</button> : null)}</td></tr>
          );
        })}
      </tbody></table></div></>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      var dz = el.querySelector('[data-rdrop]');
      dz.addEventListener('dragover', function (e) { e.preventDefault(); live(dz).add('is-over'); });
      dz.addEventListener('dragleave', function () { live(dz).remove('is-over'); });
      dz.addEventListener('drop', function (e) { e.preventDefault(); live(dz).remove('is-over'); var fs = [].slice.call(e.dataTransfer.files || []); if (fs.length) addReceipts(fs); });
      el.onchange = function (e) {
        var t = e.target;
        if (t.hasAttribute('data-rfile')) { var fs = [].slice.call(t.files || []); if (fs.length) addReceipts(fs); return; }
        if (t.hasAttribute('data-rchk')) { var k = t.getAttribute('data-rchk'); if (k === 'all') rows.forEach(function (r) { R.checked[r.id] = t.checked; }); else R.checked[k] = t.checked; redraw(); }
      };
    }
  };
}
view('receipts', function () {
  if (!document.querySelector('.qb-form-ov')) ST.receipts.pending = null;
}, drawReceipts);
ACT['rc.upload'] = function () { pickFiles(true, 'image/*,.pdf,.heic', addReceipts); };
ACT['rc.tab'] = function (a) { ST.receipts.tab = a[0]; ST.receipts.checked = {}; redraw(); };
ACT['rc.clearsel'] = function () { ST.receipts.checked = {}; redraw(); };
ACT['rc.copy'] = function () {
  try { navigator.clipboard.writeText(FWD); } catch (e) { /* clipboard blocked */ }
  UI.toast('Email address copied.');
};
ACT['rc.manage'] = function () {
  UI.modal('Manage email address', <><p>Receipts and bills you forward to this address are added for review:</p><p><b>{FWD}</b></p><p className="qba-muted">You can change the first part of the address in QuickBooks Online. It stays the same in this practice copy.</p></>, { buttons: [['Done', 'primary']] });
};
ACT['rc.menu'] = function (a, el) { UI.menu(el, [['Review', 'qba:rc.review|' + a[0]], ['Delete', 'qba:rc.del|' + a[0]]]); };
ACT['rc.del'] = function (a) {
  UI.confirm('Delete this receipt?', 'The file is removed from Receipts. You can\'t undo this.', 'Delete', function () {
    ST.receipts.list = ST.receipts.list.filter(function (r) { return r.id !== a[0]; }); redraw();
  });
};
ACT['rc.delsel'] = function () {
  var R = ST.receipts, n = Object.keys(R.checked).filter(function (k) { return R.checked[k]; }).length;
  UI.confirm('Delete ' + n + ' receipt' + (n === 1 ? '' : 's') + '?', 'The files are removed from Receipts. You can\'t undo this.', 'Delete', function () {
    R.list = R.list.filter(function (r) { return !R.checked[r.id]; }); R.checked = {}; redraw();
  });
};
ACT['rc.review'] = function (a) {
  var r = ST.receipts.list.filter(function (x) { return x.id === a[0]; })[0]; if (!r) return;
  ST.receipts.pending = r.id;
  QB.openForm('Expense', { payee: r.vendor || '', payeeName: r.vendor ? '' : r.vendorName, date: r.date, amount: r.amount, account: 'a_chk', category: r.cat || '', memo: 'Receipt: ' + r.file, attachments: [r.file], receipt: r });
};
/* Link a receipt under review to the expense saved from it. */
S.on(function (why) {
  var pid = ST.receipts.pending; if (why !== 'add' || !pid) return;
  var t = S.txns[S.txns.length - 1];
  if (!t || ['Expense', 'Check', 'Bill', 'Cash Expense', 'Credit Card Expense'].indexOf(t.type) < 0) return;
  ST.receipts.list.forEach(function (r) { if (r.id === pid) { r.state = 'reviewed'; r.txn = t.id; } });
  ST.receipts.pending = null;
});

/* ═════════════════ Reconcile ═════════════════ */
function recAccts() { return S.accountsBy(['Bank', 'Credit Card']); }
function recState(id) {
  return ST.rec.state[id] || (ST.rec.state[id] = { begin: id === 'a_chk' ? 5000 : 0, done: {}, history: [], lastDate: '' });
}
function recLabels(id) {
  return isCC(id)
    ? { inc: 'CHARGES', dec: 'PAYMENTS', incCol: 'CHARGE (USD)', decCol: 'PAYMENT (USD)', incTab: 'Charges', decTab: 'Payments', ccFirst: true, incRep: 'Charges and cash advances cleared', decRep: 'Payments and credits cleared' }
    : { inc: 'DEPOSITS', dec: 'PAYMENTS', incCol: 'DEPOSIT (USD)', decCol: 'PAYMENT (USD)', incTab: 'Deposits', decTab: 'Payments', ccFirst: false, incRep: 'Deposits and other credits cleared', decRep: 'Checks and payments cleared' };
}
view('reconcile', function (params) {
  var R = ST.rec;
  if (params.acct && params.acct !== R.param) { R.param = params.acct; if (S.acct[params.acct]) { R.acct = params.acct; R.landing = false; } }
  if (!R.acct || !S.acct[R.acct]) R.acct = (recAccts()[0] || {}).id;
}, function () { return ST.rec.landing ? drawRecLanding() : drawRecSetup(); });
function drawRecLanding() {
  return {
    jsx: (
      <>{UI.pageHead('Reconcile', { crumb: 'Accounting' })}
        <div className="qba-rec-hero"><div className="qba-rec-hero-copy"><h2>Match the books to the bank records</h2>
          <p>Connected accounts are easier to reconcile. <button type="button" className="qb-link" data-act="qba:rec.connect">Connect now</button></p>
          <p><button type="button" className="qb-link qba-video" data-act="info:videos">{ic('play')}<span>Video tutorials (7:48)</span></button></p>
          <ul className="qba-rec-bullets"><li>{ic('check')}<span>Keep yourself on track</span></li><li>{ic('check')}<span>Find holes in your accounting</span></li><li>{ic('check')}<span>Get things tidy for tax time</span></li></ul>
          <div className="qb-hero-acts">{UI.btn('Get started', { kind: 'primary', act: 'qba:rec.start' })}</div></div><div className="qba-rec-hero-art">{QB.art('box')}</div></div></>
    )
  };
}
ACT['rec.connect'] = function () { QB.go('banking'); setTimeout(function () { ACT['bank.link']([]); }, 50); };
ACT['rec.start'] = function () {
  UI.modal(<>{'Try AI-powered reconciliation?'}{' '}<span className="qb-beta">BETA</span></>, <><p>You can go back to the current experience after you try this out.</p><p><b>What's new:</b></p><ul className="qba-ul">
    <li>Get AI-powered issue detection and explanations from the Accounting Agent</li><li>Collapse and expand your summary table</li><li>See your statement and QuickBooks transactions all in the same view</li></ul></>, {
    cls: 'qba-ai-modal',
    buttons: [['No, use the existing experience', 'secondary', function () { ST.rec.landing = false; ST.rec.newExp = false; redraw(); }],
      ['Great, try the new experience', 'primary', function () { ST.rec.landing = false; ST.rec.newExp = true; redraw(); UI.toast('You\'re trying the new reconciliation experience.'); }]]
  });
};
function drawRecSetup() {
  var R = ST.rec, id = R.acct;
  if (!id) return { jsx: <>{UI.pageHead('Reconcile', { crumb: 'Accounting' })}<p>Add a bank or credit card account to reconcile.</p></> };
  var st = recState(id), sess = R.sessions[id], form = R.form[id] || (R.form[id] = { end: '', date: '' });
  var pend = pendingCount(id);
  var jsx = (
    <>
      <div className="qba-rec-toplinks">{R.newExp ? <><span className="qb-beta">BETA</span><button type="button" className="qb-link" data-act="qba:rec.exp|0">Switch to the current experience</button></> : <button type="button" className="qb-link" data-act="qba:rec.exp|1">Try the new experience</button>}
        <span className="qba-vsep"></span><button type="button" className="qb-link" data-act="qba:rec.learn">Learn more</button></div>
      <div className="qb-crumb qba-rec-crumb"><a href="#/chartofaccounts">Chart of accounts</a><span>/</span><a href={'#/register?id=' + id}>Register</a></div>
      <div className="qb-ph-row qba-rec-title"><h1>Reconcile</h1><span className="qb-grow"></span>{UI.btn('Summary', { kind: 'tertiary', act: 'qba:rec.summary' })}{UI.btn('History by account', { kind: 'tertiary', act: 'qba:rec.history' })}</div>
      {pend && R.banner ? <div className="qba-warnbar"><span className="qba-warnbar-ic">!</span><div><b>Categorize transactions before you reconcile</b><div>You have some bank transactions that need to be sorted before you reconcile. <button type="button" className="qb-link" data-act="qba:rec.cat">Categorize now</button></div></div><button type="button" className="qb-x" data-act="qba:rec.banner" aria-label="Close">{ic('close')}</button></div> : null}
      <div className="qba-rec-setup"><h3>Which account do you want to reconcile?</h3>
        {UI.field('Account', UI.select('racct', recAccts().map(function (x) { return [x.id, x.name]; }), id, { 'data-racct': '' }), 'qba-rec-acct')}
        {st.lastDate ? <p className="qba-muted qba-rec-last">{'Last statement ending date ' + U.fmtDate(st.lastDate)}</p> : null}
        {sess ? <div className="qba-resume">{ic('info')}<div><b>{'You\'re partway through reconciling ' + S.acct[id].name + '.'}</b><div>{'Statement ending date ' + U.fmtDate(sess.date) + ' · Statement ending balance ' + U.money(sess.end)}</div></div>
          {UI.btn('Resume reconciling', { kind: 'primary', act: 'qba:rec.resume' })}</div> : null}
        <h3>Add the following information<span className="qba-req">*</span></h3><div className="qba-rec-fields">
          <div className="qb-field"><span className="qb-label">Beginning balance</span><div className="qba-rec-begin">{U.num(st.begin)}</div></div>
          {UI.field('Statement ending balance*', <input className={'qb-input' + (R.err === 'end' ? ' is-err' : '')} data-rend="" placeholder="0.00" inputMode="decimal" defaultValue={form.end} />)}
          {UI.field('Statement ending date*', UI.dateInput('rdate', '', { 'data-rdate': '', defaultValue: form.date, className: 'qb-input' + (R.err === 'date' ? ' is-err' : '') }))}</div>
        {R.errMsg ? <p className="qba-err-msg">{ic('alert')}{R.errMsg}</p> : null}
        <div className="qba-rec-go">{UI.btn(sess ? 'Start over' : 'Start reconciling', { kind: sess ? 'secondary' : 'primary', act: 'qba:rec.go' })}</div></div>
    </>
  );
  return {
    jsx: jsx,
    wire: function (el) {
      el.onchange = function (e) {
        if (e.target.hasAttribute('data-racct')) { R.acct = e.target.value; R.err = ''; R.errMsg = ''; R.banner = true; redraw(); }
      };
      el.oninput = function (e) {
        var t = e.target;
        if (t.hasAttribute('data-rend')) form.end = t.value;
        if (t.hasAttribute('data-rdate')) form.date = t.value;
      };
    }
  };
}
ACT['rec.exp'] = function (a) { ST.rec.newExp = a[0] === '1'; UI.toast(ST.rec.newExp ? 'You\'re trying the new reconciliation experience.' : 'You\'re back on the current experience.'); redraw(); };
ACT['rec.learn'] = function () {
  UI.modal('Reconcile an account', <><p>Reconciling makes sure your QuickBooks records match your bank and credit card statements.</p><ol className="qba-ul"><li>Pick the account and enter the ending balance and date from your statement.</li><li>Select each transaction that appears on the statement.</li><li>When the difference is 0.00, select Finish now.</li></ol></>, { buttons: [['Got it', 'primary']] });
};
ACT['rec.cat'] = function () { QB.go('banking', { acct: ST.rec.acct }); };
ACT['rec.banner'] = function () { ST.rec.banner = false; redraw(); };
ACT['rec.resume'] = function () { var id = ST.rec.acct, s = ST.rec.sessions[id]; if (s) QB.go('reconcileAccount', { id: id, end: s.end, date: s.date }); };
ACT['rec.go'] = function () {
  var R = ST.rec, id = R.acct, form = R.form[id] || {}, st = recState(id);
  var endTxt = String(form.end || '').trim(), date = U.parseDate(String(form.date || '').trim());
  R.err = ''; R.errMsg = '';
  if (!endTxt || isNaN(parseFloat(endTxt.replace(/[$,\s]/g, '')))) { R.err = 'end'; R.errMsg = 'Enter the ending balance from your statement.'; return redraw(); }
  if (!date) { R.err = 'date'; R.errMsg = 'Enter the statement ending date (mm/dd/yyyy).'; return redraw(); }
  if (st.lastDate && date <= st.lastDate) { R.err = 'date'; R.errMsg = 'The statement ending date needs to be after your last reconciliation (' + U.fmtDate(st.lastDate) + ').'; return redraw(); }
  var go = function () {
    R.sessions[id] = newSession(U.parseMoney(endTxt), date);
    QB.go('reconcileAccount', { id: id, end: U.r2(U.parseMoney(endTxt)), date: date });
  };
  if (R.sessions[id]) return UI.confirm('Start over?', 'You\'ll lose the work you saved for this account.', 'Start over', go);
  go();
};
ACT['rec.summary'] = function () {
  var rows = recAccts().map(function (a) {
    var st = recState(a.id), last = st.history[0];
    return <tr key={a.id}><td>{a.name}</td><td>{last ? U.fmtDate(last.date) : <span className="qba-muted">Never reconciled</span>}</td><td className="ta-r">{U.num(st.begin)}</td><td className="ta-r">{U.num(L.balance(a.id))}</td><td>{ST.rec.sessions[a.id] ? 'In progress' : ''}</td></tr>;
  });
  UI.modal('Reconciliation summary', <table className="qb-table is-case"><thead><tr><th>Account</th><th>Last reconciled</th><th className="ta-r">Reconciled balance</th><th className="ta-r">QuickBooks balance</th><th>Status</th></tr></thead><tbody>{rows}</tbody></table>, { wide: true, buttons: [['Close', 'primary']] });
};
ACT['rec.history'] = function () {
  var id = ST.rec.acct, st = recState(id);
  var m = UI.modal('History by account', function (m) {
    var aid = m.st.aid || id, s = recState(aid);
    return (
      <>{UI.field('Account', UI.select('hacct', recAccts().map(function (x) { return [x.id, x.name]; }), id, { 'data-hacct': '' }))}<div data-hlist=""><Fragment key={m.st.pv || 0}>
        <table className="qb-table is-case qba-mt"><thead><tr><th>Statement ending date</th><th>Reconciled on</th><th className="ta-r">Ending balance</th><th className="ta-r">Changes</th><th className="ta-r">Auto adjustment</th><th className="ta-r">Action</th></tr></thead><tbody>
          {s.history.length ? s.history.map(function (r, i) {
            return <tr key={i}><td>{U.fmtDate(r.date)}</td><td>{U.fmtDate(r.on)}</td><td className="ta-r">{U.num(r.end)}</td><td className="ta-r">{U.num(r.end - r.begin)}</td><td className="ta-r">{r.adj ? U.num(r.adj) : '0.00'}</td><td className="ta-r"><button type="button" className="qb-link" data-hrep={aid + '|' + i}>View report</button></td></tr>;
          }) : <tr className="qb-empty-row"><td colSpan={6}>You haven't reconciled this account yet.</td></tr>}</tbody></table></Fragment></div></>
    );
  }, { wide: true, buttons: [['Close', 'primary']] });
  m.el.addEventListener('change', function (e) { if (e.target.hasAttribute('data-hacct')) { m.st.aid = e.target.value; m.st.pv = (m.st.pv || 0) + 1; m.redraw(); } });
  m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-hrep]'); if (!b) return; var p = b.getAttribute('data-hrep').split('|'); reportModal(recState(p[0]).history[+p[1]]); });
  return st;
};

/* Workspace. */
function newSession(end, date) { return { end: U.r2(end), date: date, ticked: {}, at: {}, tab: 'all', stmt: true, clr: 'all', dir: 'asc', hideMemo: false, hideClr: false }; }
function recCalc(id, sess) {
  var st = recState(id), list = acctEntries(id).filter(function (e) { return !e.t.hidden && !st.done[e.key]; });
  var inc = 0, dec = 0, ni = 0, nd = 0;
  list.forEach(function (e) { if (!sess.ticked[e.key]) return; if (e.inc >= 0) { inc += e.inc; ni++; } else { dec -= e.inc; nd++; } });
  inc = U.r2(inc); dec = U.r2(dec);
  var cleared = U.r2(st.begin + inc - dec);
  return { st: st, list: list, inc: inc, dec: dec, ni: ni, nd: nd, cleared: cleared, diff: U.r2(sess.end - cleared) };
}
function recRows(id, sess, c) {
  return c.list.filter(function (e) {
    if (sess.stmt && e.t.date > sess.date) return false;
    if (sess.tab === 'inc' && e.inc < 0) return false;
    if (sess.tab === 'dec' && e.inc >= 0) return false;
    if (sess.clr === 'cleared' && !sess.ticked[e.key]) return false;
    if (sess.clr === 'uncleared' && sess.ticked[e.key]) return false;
    return true;
  }).sort(function (a, b) { var d = a.t.date < b.t.date ? -1 : a.t.date > b.t.date ? 1 : 0; return sess.dir === 'asc' ? d : -d; });
}
view('reconcileAccount', function (params) {
  var id = params.id;
  if (!S.acct[id]) return { static: <div className="qb-empty-page"><h1>Reconcile</h1><p>Pick an account to reconcile first.</p>{UI.btn('Go to Reconcile', { kind: 'primary', act: 'go:reconcile' })}</div> };
  if (!ST.rec.sessions[id]) ST.rec.sessions[id] = newSession(U.parseMoney(params.end), U.parseDate(params.date) || U.today());
  ST.rec.acct = id; ST.rec.landing = false;
}, function (params) { return drawRecWork(params.id); });
function eqCell(amt, label, cls) { return <div className={'qba-eq-cell ' + (cls || '')}><b>{U.money(amt)}</b><small>{label}</small></div>; }
function drawRecWork(id) {
  var sess = ST.rec.sessions[id], a = S.acct[id], c = recCalc(id, sess), lb = recLabels(id), rows = recRows(id, sess, c);
  var ok = Math.abs(c.diff) < 0.005;
  var crumb = <div className="qb-crumb"><a href="#/chartofaccounts">Chart of accounts</a>{' / '}<a href={'#/register?id=' + id}>Register</a>{' / '}<a href="#/reconcile">Reconcile</a></div>;
  var head = (
    <div className="qba-rw-head"><div><h1>{a.name}</h1><div className="qba-muted">{'Statement ending date: ' + U.fmtDate(sess.date, 'long')}</div></div><span className="qb-grow"></span>
      <button type="button" className="qb-link" data-act="qba:rec.tour">Show me around</button>{UI.btn('Edit info', { kind: 'tertiary', act: 'qba:rec.edit|' + id })}
      {split('Save for later', [['Finish now', 'qba:rec.finish|' + id], ['Save for later', 'qba:rec.save|' + id], ['Close without saving', 'qba:rec.close|' + id]], { act: 'qba:rec.save|' + id })}</div>
  );
  var sub = lb.ccFirst
    ? <>{eqCell(c.st.begin, 'BEGINNING BALANCE', 'sm')}<span className="qba-eq-op">+</span>{eqCell(c.inc, c.ni + ' ' + lb.inc, 'sm')}<span className="qba-eq-op">-</span>{eqCell(c.dec, c.nd + ' ' + lb.dec, 'sm')}</>
    : <>{eqCell(c.st.begin, 'BEGINNING BALANCE', 'sm')}<span className="qba-eq-op">-</span>{eqCell(c.dec, c.nd + ' ' + lb.dec, 'sm')}<span className="qba-eq-op">+</span>{eqCell(c.inc, c.ni + ' ' + lb.inc, 'sm')}</>;
  var tabs = lb.ccFirst ? [['inc', lb.incTab], ['dec', lb.decTab], ['all', 'All']] : [['dec', lb.decTab], ['inc', lb.incTab], ['all', 'All']];
  var allOn = rows.length && rows.every(function (e) { return sess.ticked[e.key]; });
  var c1 = lb.ccFirst ? lb.incCol : lb.decCol, c2 = lb.ccFirst ? lb.decCol : lb.incCol;
  var ncol = 10 - (sess.hideClr ? 1 : 0) - (sess.hideMemo ? 1 : 0);
  return {
    jsx: (
      <>{crumb}{head}
        <div className="qba-eq"><div className="qba-eq-l"><div className="qba-eq-top">{eqCell(sess.end, 'STATEMENT ENDING BALANCE')}<span className="qba-eq-op">-</span>{eqCell(c.cleared, 'CLEARED BALANCE')}</div>
          <div className="qba-eq-sub">{sub}</div></div>
          <div className="qba-eq-r"><span className={'qba-diff-ic ' + (ok ? 'ok' : 'warn')}>{ok ? ic('check') : '!'}</span>{eqCell(c.diff, 'DIFFERENCE', 'diff')}</div></div>
        <div className="qb-tabs qba-tabs">{tabs.map(function (t) { return <button key={t[0]} type="button" className={sess.tab === t[0] ? 'on' : ''} data-act={'qba:rec.tab|' + id + '|' + t[0]}>{t[1]}</button>; })}</div>
        <div className="qba-tools">{iconBtn('filter', 'rec.filter|' + id, 'Filter')}
          {sess.stmt ? UI.chip('Statement ending date', 'qba:rec.stmt|' + id + '|0') : null}
          {sess.clr !== 'all' ? UI.chip(sess.clr === 'cleared' ? 'Cleared' : 'Uncleared', 'qba:rec.clr|' + id + '|all') : null}
          <button type="button" className="qb-link" data-act={'qba:rec.viewall|' + id}>Clear filter / View all</button><span className="qb-grow"></span>
          {iconBtn('print', 'rec.print', 'Print')}{iconBtn('gear', 'rec.gear|' + id, 'Settings')}</div>
        <div className="qb-table-wrap"><table className="qb-table qba-rw-table"><thead><tr><th className="is-sort" data-act={'qba:rec.sort|' + id}><span>DATE</span>{ic(sess.dir === 'asc' ? 'caretUp' : 'caretDown', 'qb-sort-ic')}</th>
          {sess.hideClr ? null : <th>CLEARED DATE</th>}<th>TYPE</th><th>REF NO.</th><th>ACCOUNT</th><th>PAYEE</th>{sess.hideMemo ? null : <th>MEMO</th>}
          <th className="ta-r">{c1}</th><th className="ta-r">{c2}</th><th className="ta-c qba-w40"><button type="button" className={'qba-circ' + (allOn ? ' on' : '')} data-act={'qba:rec.all|' + id} aria-label="Select all">{ic('check')}</button></th></tr></thead><tbody>
          {!rows.length ? <tr className="qb-empty-row"><td colSpan={ncol}>{'No transactions match. ' + (sess.stmt ? 'Transactions after the statement ending date are hidden.' : '')}</td></tr> : null}
          {rows.map(function (e) {
            var t = e.t, on = !!sess.ticked[e.key], amt = Math.abs(e.inc);
            var v1 = lb.ccFirst ? (e.inc >= 0 ? U.num(amt) : '') : (e.inc < 0 ? U.num(amt) : '');
            var v2 = lb.ccFirst ? (e.inc < 0 ? U.num(amt) : '') : (e.inc >= 0 ? U.num(amt) : '');
            return (
              <tr key={e.key} className={'is-click' + (on ? ' is-tick' : '')} data-act={'qba:rec.tick|' + id + '|' + e.key}><td>{U.fmtDate(t.date)}</td>{sess.hideClr ? null : <td>{on && sess.at[e.key] ? U.fmtDate(sess.at[e.key]) : ''}</td>}
                <td>{t.type === 'Payment' ? 'Receive Payment' : t.type}</td><td>{t.no || ''}</td><td className="qba-ellip">{otherSide(t, id)}</td><td>{S.payeeName(t)}</td>
                {sess.hideMemo ? null : <td className="qba-ellip">{t.memo || e.p.desc || ''}</td>}<td className="ta-r">{v1}</td><td className="ta-r">{v2}</td>
                <td className="ta-c"><span className={'qba-circ' + (on ? ' on' : '')}>{ic('check')}</span></td></tr>
            );
          })}
        </tbody></table></div></>
    )
  };
}
function sessOf(a) { return ST.rec.sessions[a[0]]; }
ACT['rec.tab'] = function (a) { var s = sessOf(a); if (s) { s.tab = a[1]; redraw(); } };
ACT['rec.stmt'] = function (a) { var s = sessOf(a); if (s) { s.stmt = a[1] === '1'; redraw(); } };
ACT['rec.clr'] = function (a) { var s = sessOf(a); if (s) { s.clr = a[1]; redraw(); } };
ACT['rec.viewall'] = function (a) { var s = sessOf(a); if (s) { s.stmt = false; s.clr = 'all'; s.tab = 'all'; redraw(); } };
ACT['rec.sort'] = function (a) { var s = sessOf(a); if (s) { s.dir = s.dir === 'asc' ? 'desc' : 'asc'; redraw(); } };
ACT['rec.print'] = function () { window.print(); };
ACT['rec.filter'] = function (a, el) {
  var s = sessOf(a), id = a[0]; if (!s) return;
  UI.menu(el, [{ head: 'Cleared status' }, [tick(s.clr === 'all', 'All'), 'qba:rec.clr|' + id + '|all'], [tick(s.clr === 'cleared', 'Cleared'), 'qba:rec.clr|' + id + '|cleared'], [tick(s.clr === 'uncleared', 'Uncleared'), 'qba:rec.clr|' + id + '|uncleared'],
    { sep: true }, [tick(s.stmt, 'Up to the statement ending date'), 'qba:rec.stmt|' + id + '|' + (s.stmt ? '0' : '1')]], { alignLeft: true });
};
ACT['rec.gear'] = function (a, el) {
  var s = sessOf(a), id = a[0]; if (!s) return;
  UI.menu(el, [{ head: 'Columns' }, [tick(!s.hideClr, 'Cleared date'), 'qba:rec.col|' + id + '|hideClr'], [tick(!s.hideMemo, 'Memo'), 'qba:rec.col|' + id + '|hideMemo']]);
};
ACT['rec.col'] = function (a) { var s = sessOf(a); if (s) { s[a[1]] = !s[a[1]]; redraw(); } };
ACT['rec.tick'] = function (a) {
  var s = sessOf(a); if (!s) return;
  var key = a.slice(1).join('|');
  s.ticked[key] = !s.ticked[key];
  if (s.ticked[key]) s.at[key] = U.today(); else delete s.at[key];
  redraw();
};
ACT['rec.all'] = function (a) {
  var id = a[0], s = sessOf(a); if (!s) return;
  var rows = recRows(id, s, recCalc(id, s)), all = rows.length && rows.every(function (e) { return s.ticked[e.key]; });
  rows.forEach(function (e) { if (all) { delete s.ticked[e.key]; delete s.at[e.key]; } else { s.ticked[e.key] = true; s.at[e.key] = s.at[e.key] || U.today(); } });
  redraw();
};
ACT['rec.edit'] = function (a) {
  var id = a[0], s = sessOf(a); if (!s) return;
  var st = recState(id);
  UI.modal('Edit the info from your statement', <div className="qba-det-grid qba-one">
    <div className="qb-field"><span className="qb-label">Beginning balance</span><div className="qba-rec-begin">{U.num(st.begin)}</div></div>
    {UI.field('Ending balance*', <input className="qb-input" data-e-end="" defaultValue={U.num(s.end).replace(/,/g, '')} />)}
    {UI.field('Ending date*', UI.dateInput('edate', s.date, { 'data-e-date': '' }))}</div>, {
    buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
      var end = m.querySelector('[data-e-end]').value, d = U.parseDate(m.querySelector('[data-e-date]').value.trim());
      if (!String(end).trim()) { UI.toast('Enter the ending balance.', 'err'); return false; }
      if (!d) { UI.toast('Enter the ending date (mm/dd/yyyy).', 'err'); return false; }
      if (st.lastDate && d <= st.lastDate) { UI.toast('The ending date needs to be after ' + U.fmtDate(st.lastDate) + '.', 'err'); return false; }
      s.end = U.r2(U.parseMoney(end)); s.date = d; redraw();
    }]]
  });
};
ACT['rec.save'] = function (a) { ST.rec.acct = a[0]; ST.rec.landing = false; UI.toast('Your reconciliation was saved. Pick up where you left off any time.'); QB.go('reconcile'); };
ACT['rec.close'] = function (a) {
  UI.confirm('Close without saving?', 'You\'ll lose the changes you made to this reconciliation.', 'Close without saving', function () {
    delete ST.rec.sessions[a[0]]; ST.rec.acct = a[0]; ST.rec.landing = false; QB.go('reconcile');
  });
};
ACT['rec.finish'] = function (a) {
  var id = a[0], s = sessOf(a); if (!s) return;
  var c = recCalc(id, s);
  if (Math.abs(c.diff) > 0.004) {
    return UI.modal('Hold on! Your difference isn\'t 0.00', <div className="qba-hold"><span className="qba-diff-ic warn">!</span><div><p>Your difference is <b>{U.money(c.diff)}</b>. The cleared balance should match your statement ending balance before you finish.</p>
      <p>Check that every transaction on your statement is selected, and that the ending balance and date are right. If you still can't find the problem, we can add an adjustment for the difference. It will be recorded to Reconciliation Discrepancies.</p></div></div>, {
      buttons: [['Back to reconciling', 'secondary'], ['Add adjustment and finish', 'primary', function () { addAdjustment(id, c.diff); }]]
    });
  }
  completeRec(id, 0);
};
function ensureDiscAcct() {
  var a = S.accounts.filter(function (x) { return x.name === 'Reconciliation Discrepancies'; })[0];
  if (a) { a.active = true; return a.id; }
  a = { id: 'a_recdisc', name: 'Reconciliation Discrepancies', parent: null, type: 'Expenses', detail: 'Other Miscellaneous Service Cost', target: null, bankBalance: null, active: true, desc: '' };
  S.accounts.push(a); S.acct[a.id] = a;
  return a.id;
}
function addAdjustment(id, diff) {
  var s = ST.rec.sessions[id], disc = ensureDiscAcct(), amt = U.r2(S.isDebit(id) ? diff : -diff);
  var je = { type: 'Journal Entry', no: '', date: s.date, memo: 'Reconciliation adjustment', total: Math.abs(amt), lines: [
    { acct: id, debit: amt > 0 ? amt : 0, credit: amt < 0 ? -amt : 0, desc: 'Reconciliation adjustment' },
    { acct: disc, debit: amt < 0 ? -amt : 0, credit: amt > 0 ? amt : 0, desc: 'Reconciliation adjustment' }] };
  S.add(je, true); S.log('Added', je);
  L.postings(je).forEach(function (p, i) { if (p.acct === id) { s.ticked[je.id + ':' + i] = true; s.at[je.id + ':' + i] = U.today(); } });
  completeRec(id, diff);
}
function completeRec(id, adj) {
  var s = ST.rec.sessions[id], c = recCalc(id, s), st = c.st;
  var picked = c.list.filter(function (e) { return s.ticked[e.key]; });
  var item = function (e) { return { txn: e.t.id, date: e.t.date, type: e.t.type === 'Payment' ? 'Receive Payment' : e.t.type, no: e.t.no || '', payee: S.payeeName(e.t), amt: e.inc }; };
  picked.forEach(function (e) { st.done[e.key] = true; ST.cleared[e.t.id] = 'R'; });
  var rep = {
    acct: id, date: s.date, on: U.today(), begin: st.begin, end: s.end, inc: c.inc, dec: c.dec, ni: c.ni, nd: c.nd, adj: adj || 0,
    items: picked.map(item), uncleared: c.list.filter(function (e) { return !s.ticked[e.key] && e.t.date <= s.date; }).map(item),
    register: L.balance(id, { to: s.date, children: false })
  };
  st.history.unshift(rep); st.begin = s.end; st.lastDate = s.date;
  delete ST.rec.sessions[id]; ST.rec.form[id] = { end: '', date: '' };
  ST.rec.acct = id; ST.rec.landing = false; ST.rec.err = ''; ST.rec.errMsg = '';
  QB.go('reconcile');
  var lb = recLabels(id);
  UI.modal('Success! You reconciled ' + S.acct[id].name, <div className="qba-success"><span className="qba-diff-ic ok big">{ic('check')}</span><p>{'Your books match your statement through ' + U.fmtDate(rep.date, 'long') + '.'}</p>{summaryTable(rep, lb)}</div>, {
    buttons: [['View report', 'secondary', function () { setTimeout(function () { reportModal(rep); }, 0); }], ['Done', 'primary']]
  });
}
function summaryTable(rep, lb) {
  lb = lb || recLabels(rep.acct);
  var k = 0;
  var r = function (l, v, b) { return <tr key={k++} className={b ? 'qba-tot' : undefined}><td>{l}</td><td className="ta-r">{U.num(v)}</td></tr>; };
  return (
    <table className="qba-sumtable"><tbody>{r('Statement beginning balance', rep.begin)}
      {lb.ccFirst ? [r(lb.incRep + ' (' + rep.ni + ')', rep.inc), r(lb.decRep + ' (' + rep.nd + ')', -rep.dec)] : [r(lb.decRep + ' (' + rep.nd + ')', -rep.dec), r(lb.incRep + ' (' + rep.ni + ')', rep.inc)]}
      {rep.adj ? r('Reconciliation adjustment', rep.adj) : null}{r('Statement ending balance', rep.end, true)}{r('Uncleared transactions as of ' + U.fmtDate(rep.date) + ' (' + rep.uncleared.length + ')', U.r2(rep.register - rep.end))}
      {r('Register balance as of ' + U.fmtDate(rep.date), rep.register, true)}</tbody></table>
  );
}
function reportModal(rep) {
  if (!rep) return;
  var lb = recLabels(rep.acct), a = S.acct[rep.acct];
  function list(title, items) {
    var tot = U.r2(items.reduce(function (s, i) { return s + i.amt; }, 0));
    return [
      <h4 key={title + 'h'}>{title + ' (' + items.length + ')'}</h4>,
      <table key={title + 't'} className="qb-table is-case qba-reptable"><thead><tr><th>Date</th><th>Type</th><th>Ref no.</th><th>Payee</th><th className="ta-r">Amount (USD)</th></tr></thead><tbody>
        {items.length ? items.map(function (i, n) { return <tr key={n}><td>{U.fmtDate(i.date)}</td><td>{i.type}</td><td>{i.no}</td><td>{i.payee}</td><td className="ta-r">{U.num(i.amt)}</td></tr>; }) : <tr><td colSpan={5} className="qba-muted">None</td></tr>}
      </tbody><tfoot><tr><td colSpan={4}>Total</td><td className="ta-r">{U.num(tot)}</td></tr></tfoot></table>
    ];
  }
  var inc = rep.items.filter(function (i) { return i.amt >= 0; }), dec = rep.items.filter(function (i) { return i.amt < 0; });
  UI.modal('Reconciliation report', <div className="qba-report"><div className="qba-rep-head"><b>{S.company.name}</b><div>{(a ? a.name : '') + ', Period Ending ' + U.fmtDate(rep.date)}</div>
    <div className="qba-muted">{'Reconciliation report · Reconciled on: ' + U.fmtDate(rep.on) + ' · Reconciled by: Craig Carlson'}</div>
    <div className="qba-muted qba-small">Any changes made to transactions after this date aren't included in this report.</div></div>
    <h4>Summary</h4>{summaryTable(rep, lb)}<h3 className="qba-h3">Details</h3>
    {lb.ccFirst ? [list(lb.incRep, inc), list(lb.decRep, dec)] : [list(lb.decRep, dec), list(lb.incRep, inc)]}
    {rep.uncleared.length ? list('Uncleared transactions as of ' + U.fmtDate(rep.date), rep.uncleared) : null}</div>, {
    wide: true, buttons: [['Print', 'secondary', function () { window.print(); return false; }], ['Close', 'primary']]
  });
}
/* The tour dialog: the plain page's UI.modal, whose Back button it disabled
   and whose Next button it renamed as the steps went by. */
function stepModal(title, body, opts) {
  var m = addItem('layer', function (m) {
    var click = function (e) {
      if (e.target === m.ov) return m.close();
      if (e.target.closest('[data-close]')) return m.close();
      var b = e.target.closest('[data-mb]');
      if (b) { var fn = opts.buttons[+b.dataset.mb][2]; if (!fn || fn(m.el, m.close) !== false) m.close(); }
    };
    return (
      <div className="qb-modal-ov" ref={refs((n) => { if (n) m.ov = n; }, on({ click: click }))}>
        <div className="qb-modal" role="dialog" aria-modal="true" ref={m.ref}>
          <div className="qb-modal-head"><h2>{title}</h2><button type="button" className="qb-x" data-close="" aria-label="Close">{UI.icon('close')}</button></div>
          <div className="qb-modal-body"><Fragment key={m.ver}>{body(m)}</Fragment></div>
          <div className="qb-modal-foot">{opts.buttons.map(function (b, i) { var p = opts.state(m, i); return <button key={i} type="button" className={'qb-btn qb-btn-' + (b[1] || 'secondary')} data-mb={i} disabled={p.disabled ? true : undefined}>{p.label}</button>; })}</div>
        </div>
      </div>
    );
  });
  m.close = function () { removeItem(m); };
  return m;
}
ACT['rec.tour'] = function () {
  var steps = [
    ['Check your numbers', 'Your statement ending balance and the cleared balance sit at the top. When they match, the difference turns into a green check.'],
    ['Tick what\'s on your statement', 'Go through your statement line by line. Select the circle next to each transaction that appears on it. Use the Payments and Deposits tabs to work through one side at a time.'],
    ['Finish up', 'When the difference is 0.00, open the Save for later menu and select Finish now. You can also save your work and come back later.']
  ], i = 0;
  var m = stepModal('Show me around', function () {
    return <div className="qba-tour"><span className="qba-tour-n">{(i + 1) + ' of ' + steps.length}</span><h3>{steps[i][0]}</h3><p>{steps[i][1]}</p></div>;
  }, {
    buttons: [['Back', 'secondary', function () { if (i > 0) { i--; paint(); } return false; }], ['Next', 'primary', function () { if (i < steps.length - 1) { i++; paint(); return false; } }]],
    state: function (m, n) { return n === 0 ? { label: 'Back', disabled: i === 0 } : { label: i === steps.length - 1 ? 'Done' : 'Next' }; }
  });
  function paint() { m.rebuild(); }
};
