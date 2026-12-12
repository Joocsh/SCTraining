/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: the report viewer (#/report?name=...),
   was QB.view('report') in QuickBooks/qbo-reports.js.
   The toolbar is drawn once; the paper below it is drawn anew each time
   the plain page set its innerHTML again (draw()).
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useReducer, useState } from 'react';
import { QB, U, S } from './core.js';
import { UI, now } from './ui.jsx';
import { usePage, usePageOn } from './shell.jsx';
import { R, ext, fyStart, META } from './reports-engine.js';
import { Paper, vstate, setVS, viewOpts, setHash, csvOf, download, seg, copyLink, czDefaults, PERIODS, COLS_L } from './reports-paper.jsx';

function ReportView({ params: p }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const [c] = useState(() => {
    var params = ext({}, p); params.name = params.name || 'Profit and Loss';
    var name = params.name, meta = META[name] || {};
    var cr = params.cr ? R.custom.filter(function (x) { return x.id === params.cr; })[0] : null;
    var st = vstate(name + (cr ? '#' + cr.id : ''));
    var c = { params: params, name: name, meta: meta, cr: cr, st: st, title: cr ? cr.name : name, last: null, ver: 0, czOn: false };
    c.O = function () { return viewOpts(params, st); };
    c.o0 = c.O();
    c.method = c.o0.method;
    c.o = c.o0;
    c.last = R.run(name, c.o0);
    return c;
  });
  var params = c.params, name = c.name, meta = c.meta, st = c.st, title = c.title, O = c.O, o0 = c.o0;
  var periodVis = !(meta.period === 'none' && o0.period === 'none');
  var colsOpts = (meta.cols || []).map(function (k) { return [k, COLS_L[k]]; });
  const pg = usePage();
  function el() { return pg.el; }
  function sync() { setHash(params); }
  function draw() { c.o = O(); c.last = R.run(name, c.o); c.ver++; now(bump); }
  function refreshInputs() {
    var o = O(), root = el();
    var f = root.querySelector('[data-r-in="from"]'), t = root.querySelector('[data-r-in="to"]'), ps = root.querySelector('[data-r-in="period"]');
    if (f) f.value = o.from ? U.fmtDate(o.from) : '';
    if (t) t.value = o.to ? U.fmtDate(o.to) : (meta.asof ? U.fmtDate(U.today()) : '');
    if (ps) ps.value = o.period === 'none' ? 'all' : o.period;
  }
  function drill(spec) {
    var last = c.last, ij = spec.split(':'), r = last.rows[+ij[0]], col = last.columns[+ij[1]], o = O();
    if (!r) return;
    var id = r.acct;
    if (r.quick) { QB.go('report', { name: 'Account QuickReport', acct: id, own: r.own ? '1' : '' }); return; }
    var dp = { name: 'Transaction Detail by Account', acct: id, own: r.own ? '1' : '', period: 'custom', method: o.method };
    if (col.asofCol) { dp.from = ''; dp.to = col.to || o.to || U.today(); }
    else { dp.from = col.from != null ? col.from : o.from; dp.to = col.to != null ? col.to : o.to; }
    if (!dp.from) dp.from = '1900-01-01';
    if (!dp.to) dp.to = U.today();
    if (col.cust) dp.cust = col.cust; if (col.vend) dp.vend = col.vend; if (col.item) dp.item = col.item;
    QB.go('report', dp);
  }
  function tool(k, anchor) {
    var o = O();
    if (k === 'refresh') { draw(); UI.toast('Report refreshed.'); return; }
    if (k === 'print') { window.print(); return; }
    if (k === 'export') {
      UI.menu(anchor, [['Export to CSV', 'csv'], ['Export to PDF', 'pdf']], { onPick: function (a) {
        if (a === 'csv') { download(title, csvOf(c.last, o, title)); UI.toast('Your report was exported.'); }
        else window.print();
      } });
      return;
    }
    if (k === 'email') {
      UI.modal('Email report', <>{UI.field('To', <input className="qb-input" name="to" placeholder="Separate multiple emails with commas" />)}<div style={{ height: '10px' }}></div>
        {UI.field('Subject', <input className="qb-input" name="subj" defaultValue={title + ' report from ' + S.company.name} />)}<div style={{ height: '10px' }}></div>
        {UI.field('Message', <textarea className="qb-input" rows="4" name="msg" defaultValue={'Hello,\n\nAttached is the ' + title + ' report for ' + S.company.name + '.\n\nRegards,\nCraig Carlson'}></textarea>)}
        <p className="qb-muted" style={{ marginTop: '10px' }}>In the practice copy, nothing leaves your browser.</p></>, {
        buttons: [['Cancel', 'secondary'], ['Send', 'primary', function (m) {
          var to = m.querySelector('[name=to]');
          if (!/\S+@\S+\.\S+/.test(to.value)) { to.classList.add('is-err'); return false; }
          UI.toast('Your report was emailed.');
        }]]
      });
      return;
    }
    if (k === 'more') {
      UI.menu(anchor, [['Expand all', 'expand'], ['Collapse all', 'collapse'], { sep: true }, ['Copy link', 'link'], ['Reset to default', 'reset']], { onPick: function (a) {
        if (a === 'expand') st.collapsed = {};
        if (a === 'collapse') c.last.rows.forEach(function (r) { if (r.header) st.collapsed[r.gid] = true; });
        if (a === 'link') copyLink(location.href);
        if (a === 'reset') { st.cz = czDefaults(); st.collapsed = {}; st.sort = null; st.zoom = 100; st.compact = false; }
        draw();
      } });
    }
  }
  function customize() {
    var cz = st.cz, o = O();
    function chk(k, lbl) { return <label className="qbr-ck"><input type="checkbox" name={k} defaultChecked={!!cz[k]} /><span>{lbl}</span></label>; }
    function sw(k, lbl) { return <label className="qbr-sw"><span>{lbl}</span>{UI.toggle(k, cz[k])}</label>; }
    var d = UI.drawer('Customize report',
      <div className="qbr-cz">
        <details open><summary>General</summary>
          {UI.field('Negative numbers', UI.select('neg', [['-100', '-100'], ['(100)', '(100)'], ['100-', '100-']], cz.neg))}{chk('red', 'Show in red')}
          <div className="qbr-cz-h">Number format</div>{chk('k', 'Divide by 1000')}{chk('nocents', 'Without cents')}</details>
        <details open><summary>Rows/Columns</summary>
          {UI.field('Show non-zero or active only', UI.select('rows', [['active', 'Active rows only'], ['nonzero', 'Non-zero rows only'], ['all', 'All rows']], cz.rows))}
          {meta.cols ? <><div style={{ height: '10px' }}></div>{UI.field('Columns', UI.select('cols', colsOpts, o.cols))}</> : null}</details>
        <details open><summary>Header/Footer</summary>
          <div className="qbr-cz-h">Header</div>{sw('company', 'Company name')}{sw('title', 'Report title')}{sw('period', 'Report period')}
          <div className="qbr-cz-h">Footer</div>{sw('date', 'Date prepared')}{sw('time', 'Time prepared')}{sw('basis', 'Report basis (cash vs. accrual)')}</details></div>,
      {
        saveLabel: 'Apply', onSave: function (dr) {
          var g = function (n) { return dr.querySelector('[name="' + n + '"]'); };
          cz.neg = g('neg').value; cz.rows = g('rows').value;
          ['red', 'k', 'nocents', 'company', 'title', 'period', 'date', 'time', 'basis'].forEach(function (k) { cz[k] = g(k).checked; });
          if (g('cols')) { params.cols = g('cols').value; var cs = el().querySelector('[data-r-in="cols"]'); if (cs) cs.value = params.cols; sync(); }
          c.czOn = true;
          draw();
        }
      });
    return d;
  }
  function saveAs() {
    UI.modal('Save report', <>{UI.field('Custom report name', <input className="qb-input" name="nm" defaultValue={title} />)}<div style={{ height: '12px' }}></div>
      {UI.field('Add this report to a group', UI.select('grp', [['', 'None']], ''))}<div style={{ height: '12px' }}></div>
      {UI.field('Share with', UI.select('share', [['me', 'Only me'], ['all', 'All']], 'me'))}</>, {
      buttons: [['Cancel', 'secondary'], ['Save', 'primary', function (m) {
        var nm = m.querySelector('[name=nm]');
        if (!nm.value.trim()) { nm.classList.add('is-err'); return false; }
        var pr = ext({}, params); delete pr.cr; delete pr.customize;
        var o = O();
        var x = { id: U.uid('cr'), name: nm.value.trim(), base: name, params: pr, cz: ext({}, st.cz), created: U.today(), user: 'Craig Carlson', period: (PERIODS.filter(function (q) { return q[0] === o.period; })[0] || ['', 'Custom'])[1], share: m.querySelector('[name=share]').value };
        R.custom.push(x);
        setVS(name + '#' + x.id, ext(ext({}, st), { cz: ext({}, st.cz), collapsed: ext({}, st.collapsed) }));
        UI.toast('Report saved. You can find it under Custom reports.');
      }]]
    });
  }

  usePageOn({
    change: function (e) {
      var inp = e.target.closest('[data-r-in]');
      if (inp) {
        var k = inp.dataset.rIn;
        if (k === 'period') {
          params.period = inp.value;
          if (inp.value === 'custom') { var cur = O(); params.from = cur.from; params.to = cur.to; params.period = 'custom'; }
          else { delete params.from; delete params.to; }
          refreshInputs();
        } else if (k === 'from' || k === 'to') {
          var iso = U.parseDate(inp.value.trim());
          if (inp.value.trim() && !iso) { inp.classList.add('is-err'); return; }
          inp.classList.remove('is-err');
          var c2 = O(); params.from = c2.from; params.to = c2.to; params[k] = iso; params.period = 'custom';
          if (params.from && params.to && params.from > params.to) { if (k === 'from') params.to = params.from; else params.from = params.to; }
          refreshInputs();
        } else params[k] = inp.value;
        sync(); draw(); return;
      }
      if (e.target.matches('[data-r-zoom]')) { st.zoom = +e.target.value; draw(); return; }
    },
    focusout: function (e) {
      if (e.target.matches('[data-r-notetext]')) { st.note = e.target.value.trim(); st.noteOpen = false; draw(); }
    },
    click: function (e) {
      var b;
      if ((b = e.target.closest('[data-r-seg] button'))) { params.method = b.dataset.v; c.method = b.dataset.v; sync(); draw(); return; }
      if ((b = e.target.closest('[data-r-tog]'))) { var g = b.dataset.rTog; st.collapsed[g] = !st.collapsed[g]; draw(); return; }
      if ((b = e.target.closest('[data-r-sort]'))) {
        var col = +b.dataset.rSort;
        st.sort = !st.sort || st.sort.col !== col ? { col: col, dir: 'desc' } : st.sort.dir === 'desc' ? { col: col, dir: 'asc' } : null;
        draw(); return;
      }
      if ((b = e.target.closest('[data-r-drill]'))) { drill(b.dataset.rDrill); return; }
      if ((b = e.target.closest('[data-r-link]'))) {
        var o = O(), lr = c.last.rows[+b.dataset.rLink], to = o.to || U.today();
        var lp = { name: lr.link, period: 'custom', from: (c.last.asof ? fyStart(to) : o.from), to: to, method: o.method };
        QB.go('report', lp); return;
      }
      if (e.target.closest('[data-r-compact]')) { st.compact = !st.compact; draw(); return; }
      if (e.target.closest('[data-r-ins]')) { st.insights = !st.insights; draw(); return; }
      if (e.target.closest('[data-r-ask]')) { QB.assistant(); return; }
      if (e.target.closest('[data-r-note]')) { st.noteOpen = true; draw(); var ta = el().querySelector('.qbr-paper [data-r-notetext]'); if (ta) ta.focus(); return; }
      if (e.target.closest('[data-r-bar]')) { st.bar = !st.bar; now(bump); return; }
      if ((b = e.target.closest('[data-r-fav]'))) { if (S.favorites[name]) delete S.favorites[name]; else S.favorites[name] = true; now(bump); UI.toast(S.favorites[name] ? name + ' was added to Favorites.' : name + ' was removed from Favorites.'); return; }
      if (e.target.closest('[data-r-cz]')) { customize(); return; }
      if (e.target.closest('[data-r-save]')) { saveAs(); return; }
      if ((b = e.target.closest('[data-r-top]'))) {
        e.stopPropagation();
        if (b.dataset.rTop === 'updates') UI.modal('New updates', <><p>Reports now open in the modern view: change the period, accounting method and columns right above the report and it updates as you go.</p><p>Use Customize for rows, number formats and the header and footer, and Save As to keep your version under Custom reports.</p></>, { buttons: [['Got it', 'primary']] });
        else UI.modal('Learn more', <p>Select any amount to see the transactions behind it. Select a section name to collapse or expand it, and use Export to download the rows you see.</p>, { buttons: [['Close', 'secondary']] });
        return;
      }
      if ((b = e.target.closest('[data-r-tool]'))) { e.stopPropagation(); tool(b.dataset.rTool, b); return; }
      var tr = e.target.closest('tr[data-r-txn]');
      if (tr && !e.target.closest('a,button,input,select,textarea')) { QB.openTxn(tr.dataset.rTxn); }
    }
  });
  useLayoutEffect(() => {
    if (params.customize === '1') { delete params.customize; sync(); setTimeout(customize, 0); }
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="qbr-vhead"><a className="qbr-back" href="#/standardreports">{UI.icon('caretLeft')}<span>Back to standard reports</span></a><span className="qb-grow"></span>
        <span className="qbr-toplinks"><button type="button" className="qbr-lnk" data-r-top="updates">New updates</button><span className="qbr-sep">|</span><button type="button" className="qbr-lnk" data-r-top="learn">Learn more</button><span className="qbr-sep">|</span><button type="button" className="qbr-lnk" data-act="shell:feedback">Give feedback</button></span></div>
      <div className="qbr-titlebar"><h1>{title}</h1><button type="button" className={'qbr-star' + (S.favorites[name] ? ' on' : '')} data-r-fav="" title="Favorite">{UI.icon('star')}</button></div>
      <div className={'qbr-toolbar' + (st.bar ? '' : ' is-collapsed')}><div className="qbr-tb">
        {periodVis ? <>
          <label className="qbr-f"><span>{meta.aging ? 'As of' : 'Report period'}</span>{UI.select('period', PERIODS, o0.period, { 'data-r-in': 'period' })}</label>
          {meta.aging ? null : <label className="qbr-f qbr-f-d"><span>From</span>{UI.dateInput('from', o0.from, { 'data-r-in': 'from' })}</label>}
          <label className="qbr-f qbr-f-d"><span>{meta.aging ? 'Date' : 'To'}</span>{UI.dateInput('to', o0.to || (meta.asof ? U.today() : ''), { 'data-r-in': 'to' })}</label></> : null}
        {meta.quick ? <label className="qbr-f qbr-f-acct"><span>Account</span>{UI.select('acct', QB.lists.accounts().map(function (a) { return [a.value, a.label]; }), params.acct || 'a_chk', { 'data-r-in': 'acct' })}</label> : null}
        {meta.method ? <div className="qbr-f"><span>Accounting method</span>{seg('method', [['cash', 'Cash'], ['accrual', 'Accrual']], c.method)}</div> : null}
        {colsOpts.length ? <label className="qbr-f"><span>Display columns by</span>{UI.select('cols', colsOpts, o0.cols, { 'data-r-in': 'cols' })}</label> : null}
        {meta.compare ? <label className="qbr-f"><span>Compare to</span>{UI.select('compare', [['none', 'Select period'], ['pp', 'Previous period (PP)'], ['py', 'Previous year (PY)']], o0.compare || 'none', { 'data-r-in': 'compare' })}</label> : null}
        <span className="qb-grow"></span><div className="qbr-tb-acts">
          <button type="button" className={'qb-btn qb-btn-secondary qbr-cz-btn' + (c.czOn ? ' is-on' : '')} data-r-cz="">Customize<i className="qbr-dotg"></i></button>
          <button type="button" className="qb-btn qb-btn-primary" data-r-save="">Save As</button>
          <button type="button" className="qbr-ib qbr-collapse" data-r-bar="" aria-label="Collapse">{UI.icon(st.bar ? 'caretUp' : 'caretDown')}</button></div></div></div>
      <div className="qbr-stage"><div className="qbr-paper"><Fragment key={c.ver}><Paper res2={c.last} o={c.o} st={st} meta={meta} title={title} /></Fragment></div></div>
    </>
  );
}
QB.view('report', ReportView, { cls: 'qbr-vpage' });
