/* ══════════════════════════════════════════════════════════
   QuickBooks Online test drive: router and shell (was the second half
   of QuickBooks/qbo-core.js), drawn by React.
   - hash routes  #/invoices  #/customerdetail?id=c_amy
   - render(): what the plain page did on every route change and store
     change (not while a form is open; then once it closes). It draws
     the left rail, the app nav and the page anew (a new version of each,
     as the plain page set their innerHTML again).
   - shell: left rail, top bar and search, All apps / Create / Bookmarks /
     gear flyouts, Customize, Help, Intuit Assist
   - one click listener on the document for every data-act="verb:arg",
     and the keyboard shortcuts, as before.

   Views register with   QB.view('invoices', Component, { cls })
     (Component gets { params } and is drawn anew on every render();
      cls: classes the plain view added to its page element)
   Forms register with   QB.form('Invoice', fn(opts))
   Reports register with QB.report('Profit and Loss', fn(opts))
   ══════════════════════════════════════════════════════════ */
import { Component, createContext, memo, useContext, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { QB, U, S, L } from './core.js';
import { UI, on, refs, now, addItem, removeItem, items, LayerHost, EndHost, FlyHost, ToastHost, useMark, mark, unmark } from './ui.jsx';

var state, V, NAV, SP;
QB.onReset(function () {
  state = QB.shell = { app: 'home', navOpen: false, navPinned: true, expanded: {} };
  QB.route = { name: 'home', params: {} };
  QB._lastHash = undefined;
  QB.pendingRender = false;
  V = { main: 0, rail: 0, nav: 0 };
  NAV = [null, 'home'];
  SP = { ver: 0, q: '', text: '', hidden: true };
});
var HOST = {};
QB.viewOpts = {};
QB.view = function (name, fn, opts) { QB.views[name] = fn; QB.viewOpts[name] = opts || {}; };

QB.openForm = function (type, opts) {
  UI.closeMenus(); closePanels();
  var fn = QB.forms[type];
  if (!fn) { UI.toast(type + ' is not part of this practice copy yet.', 'err'); return; }
  return fn(opts || {});
};
/* Open a transaction for viewing/editing by id. */
QB.openTxn = function (id) {
  var t = S.txn[id]; if (!t) return;
  var map = { 'Payment': 'Receive Payment', 'Bill Payment (Credit Card)': 'Bill Payment', 'Bill Payment (Check)': 'Bill Payment', 'Cash Expense': 'Expense', 'Credit Card Expense': 'Expense', 'Charge': 'Delayed Charge', 'Credit': 'Delayed Credit', 'Time Charge': 'Single time activity', 'Billable Expense Charge': 'Delayed Charge' };
  QB.openForm(map[t.type] || t.type, { txn: t });
};

/* ───────────── router ───────────── */
QB.go = function (name, params) {
  var h = '#/' + name + U.qs(params || {});
  if (location.hash === h) render(); else location.hash = h;
};
function parseHash() {
  var h = location.hash.replace(/^#\/?/, '');
  var parts = h.split('?'), params = {};
  (parts[1] || '').split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); params[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
  return { name: parts[0] || 'home', params: params };
}
QB.render = function () { render(); };
function render() {
  UI.closeMenus(); closePanels();
  QB.route = parseHash();
  var name = QB.route.name;
  var main = document.getElementById('qbMain');
  var isReports = QB.REPORT_ROUTES.indexOf(name) >= 0;
  var app = QB.appOf(name);
  state.app = app || (isReports ? 'reports' : name === 'home' ? 'home' : name === 'business-feed' ? 'feed' : state.app);
  var showNav = !(QB.BARE.indexOf(name) >= 0) && (app || (isReports && name !== 'report'));
  state.navOpen = !!showNav && state.navPinned;
  if (app && app !== state.lastApp) { state.expanded = {}; state.lastApp = app; }
  V.rail++; drawNav(isReports ? 'reports' : app, name);
  state.shellOpen = !!(showNav && state.navPinned);
  var sameRoute = QB._lastHash === location.hash, keep = main.scrollTop;
  QB._lastHash = location.hash;
  V.main++;
  var all = function () { HOST.rail(); HOST.nav(); HOST.shell(); HOST.main(); };
  now(all);   /* at once, also the first time: the hashchange that follows draws it again, as before */
  main.scrollTop = sameRoute ? keep : 0;
  document.title = QB.routeTitle(name) + ' · QuickBooks Test Drive · SkillCloud Academy';
  try { sessionStorage.setItem('qbo_last', location.hash); } catch (e) { /* as before */ }
}
function drawNav(app, route) {
  NAV = [app, route];
  if (app !== 'reports' && app) state.expanded[app] = true;
  V.nav++;
}

/* ───────────── the page ───────────── */
const PageCtx = createContext(null);
/* the page element (div.qb-page), for a view that listened on it */
export function usePage() { return useContext(PageCtx); }
/* the page element; a view's first layout effect runs before the page's ref is set */
function pageEl(ctx) { return ctx.el; }
/* listeners the plain view added to its page element: usePageOn({ click: fn, change: fn }) */
export function usePageOn(map) {
  const ctx = useContext(PageCtx);
  const cur = useRef(map); cur.current = map;
  const slot = useRef('p' + Math.random().toString(36).slice(2));
  useLayoutEffect(() => {
    var wrapped = {};
    Object.keys(cur.current).forEach(function (t) { wrapped[t] = function (e) { var f = cur.current[t]; if (f) return f(e); }; });
    on(wrapped, slot.current)(pageEl(ctx));
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}
/* handlers the plain view set as properties of its page element: usePageProps({ onchange: fn, ondrop: fn }) */
export function usePageProps(map) {
  const ctx = useContext(PageCtx);
  const cur = useRef(map); cur.current = map;
  useLayoutEffect(() => {
    var el = pageEl(ctx);
    Object.keys(cur.current).forEach(function (k) { el[k] = function (e) { var f = cur.current[k]; if (f) return f.call(this, e); }; });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}
class Catch extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err: err }; }
  componentDidCatch(err) { console.error(err); }
  render() {
    if (this.state.err) return <div className="qb-empty-page"><h1>Something went wrong</h1><p>{this.state.err.message}</p></div>;
    return this.props.children;
  }
}
const View = memo(function View({ fn: Fn, params }) { return <Fn params={params} />; });
function PageDiv({ route }) {
  /* ctx.el: the page element, once it is on the page (in effects and handlers) */
  const ctx = useRef(null);
  if (!ctx.current) { var node = null; ctx.current = { set node(n) { node = n; }, get el() { return node || document.querySelector('#qbMain > .qb-page'); } }; }
  var name = route.name, fn = QB.views[name], o = QB.viewOpts[name] || {};
  return (
    <div className={'qb-page qb-page-' + name + (o.cls ? ' ' + o.cls : '')} ref={(n) => { if (n) ctx.current.node = n; }}>
      <PageCtx.Provider value={ctx.current}>
        {!fn ? <div className="qb-empty-page"><h1>{QB.routeTitle(name)}</h1><p>This page is not part of the practice copy.</p></div>
          : <Catch><View fn={fn} params={route.params} /></Catch>}
      </PageCtx.Provider>
    </div>
  );
}
const Main = memo(function Main() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.main = bump;
  return <main className="qb-main" id="qbMain">{V.main ? <PageDiv key={V.main} route={QB.route} /> : null}</main>;
});

/* ───────────── shell ───────────── */
function RailItem({ k, label, icon, act }) {
  const [m, ref] = useMark();
  return <button type="button" className={'qb-rail-item' + (state.app === k ? ' on' : '') + m} data-act={act} ref={ref}><span className="qb-rail-ic">{icon}</span><span className="qb-rail-lbl">{label}</span></button>;
}
function RailItems() {
  var pin = function (k) { return <span className="qb-pin-ic">{QB.appIcon(k, 16)}</span>; };
  return (
    <>
      <a className="qb-rail-logo" href="#/home" aria-label="QuickBooks home"><img src="img/qb-mark.svg" alt="" /></a>
      <RailItem k="create" label="Create" icon={UI.icon('plusCircle')} act="shell:create" />
      <RailItem k="bookmarks" label="Bookmarks" icon={UI.icon('bookmark')} act="shell:bookmarks" />
      <RailItem k="home" label="Home" icon={UI.icon('home')} act="go:home" />
      <RailItem k="feed" label="Feed" icon={UI.icon('feed')} act="go:business-feed" />
      <RailItem k="reports" label="Reports" icon={UI.icon('reports')} act="go:standardreports" />
      <RailItem k="allapps" label="All apps" icon={UI.icon('apps')} act="shell:allapps" />
      <div className="qb-rail-pinned">PINNED</div>
      <RailItem k="accounting" label="Accounting" icon={pin('accounting')} act="shell:app:accounting" />
      <RailItem k="expenses" label="Expenses" icon={pin('expenses')} act="shell:app:expenses" />
      <RailItem k="sales" label="Sales" icon={pin('sales')} act="shell:app:sales" />
      <span className="qb-grow"></span>
      <RailItem k="customize" label="Customize" icon={UI.icon('customize')} act="shell:customize" />
    </>
  );
}
const Rail = memo(function Rail() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.rail = bump;
  return <nav className="qb-rail" id="qbRail" aria-label="Main">{V.rail ? <RailItems key={V.rail} /> : null}</nav>;
});
function NavItems() {
  var app = NAV[0], route = NAV[1];
  var head = <div className="qb-nav-head"><span>{app === 'reports' ? 'REPORTS & ANALYTICS' : 'ALL APPS'}</span><button type="button" className="qb-nav-collapse" data-act="shell:collapse" aria-label="Collapse">{UI.icon('collapse')}</button></div>;
  if (app === 'reports') {
    var ri = [['standardreports', 'Standard reports'], ['customreports', 'Custom reports'], ['managementreports', 'Management reports'], ['kpis', 'KPIs']];
    return (
      <>{head}
        {ri.map(function (i) { return <a key={i[0]} className={'qb-nav-sub qb-nav-flat' + (route === i[0] ? ' on' : '')} href={'#/' + i[0]}>{i[1]}</a>; })}
        <button type="button" className="qb-nav-app qb-nav-flat open" data-act="shell:toggleplan"><span>Financial planning</span>{UI.icon('caretUp', 'qb-nav-caret')}</button>
        <a className={'qb-nav-sub' + (route === 'cashflow' ? ' on' : '')} href="#/cashflow">Cash flow <i className="qb-dot"></i></a>
        <a className={'qb-nav-sub' + (route === 'budgets' ? ' on' : '')} href="#/budgets">Budgets</a>
      </>
    );
  }
  return (
    <>{head}
      {QB.APPS.map(function (a) {
        var open = !!state.expanded[a.key] && a.items.length;
        return [
          <button key={a.key} type="button" className={'qb-nav-app' + (open ? ' open' : '')} data-act={'shell:expand:' + a.key}>{QB.appIcon(a.key, 20)}<span>{a.label}</span>
            {a.premium ? UI.icon('diamond', 'qb-nav-prem') : UI.icon(open ? 'caretUp' : 'caretDown', 'qb-nav-caret')}</button>,
          open ? a.items.map(function (i) { return <a key={a.key + i[0]} className={'qb-nav-sub' + (route === i[0] ? ' on' : '')} href={'#/' + i[0]}>{i[1]}</a>; }) : null
        ];
      })}
    </>
  );
}
const Nav = memo(function Nav() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.nav = bump;
  return <aside className="qb-nav" id="qbNav" aria-label="Apps">{V.nav ? <NavItems key={V.nav} /> : null}</aside>;
});

/* Flyouts: All apps, Create, Bookmarks, gear (in #qbShell, after the column). */
function closePanels() {
  items('fly').slice().forEach(function (p) { removeItem(p); });
  U.$$('.qb-rail-item.flying').forEach(function (b) { unmark(b, 'flying'); });
}
QB.closePanels = closePanels;
function fly(render, cls, anchor) {
  closePanels(); UI.closeMenus();
  var p = addItem('fly', function (p) {
    return (
      <div className={'qb-fly ' + (cls || '')} ref={refs(p.ref, on({
        click: function (e) {
          var b = e.target.closest('[data-act]'); if (b) { closePanels(); QB.act(b.dataset.act, b); }
          var l = e.target.closest('a[href^="#"]'); if (l) closePanels();
        }
      }))}>{render(p)}</div>
    );
  });
  if (anchor) mark(anchor, 'flying');
  return p;
}
function createMenu(anchor) {
  fly(function () {
    return (
      <div className="qb-create">{QB.CREATE.map(function (col) {
        return (
          <div key={col[0]} className="qb-create-col"><h3>{col[0]}</h3>{col[1].map(function (i) {
            return <button key={i[0]} type="button" data-act={i[1]}>{i[0]}{i[2] ? UI.icon('diamond', 'qb-prem') : null}{i[3] ? <i className="qb-dot qb-dot-pink"></i> : null}</button>;
          })}</div>
        );
      })}</div>
    );
  }, 'qb-fly-create', anchor);
}
function allApps(anchor) {
  fly(function () {
    return (
      <div className="qb-allapps"><div className="qb-nav-head"><span>ALL APPS</span></div>{QB.APPS.map(function (a) {
        return <button key={a.key} type="button" className={'qb-allapps-item' + (state.app === a.key ? ' on' : '')} data-act={'shell:app:' + a.key}>{QB.appIcon(a.key, 20)}<span>{a.label}</span>{a.premium ? UI.icon('diamond', 'qb-nav-prem') : UI.icon('caretRight', 'qb-nav-caret')}</button>;
      })}</div>
    );
  }, 'qb-fly-apps', anchor);
}
function bookmarks(anchor) {
  var list = S.bookmarks.slice();
  fly(function () {
    return (
      <div className="qb-bm"><div className="qb-bm-head"><h3>Bookmarks</h3><button type="button" className="qb-link" data-act="shell:bm-edit">Edit</button></div>
        {list.map(function (b, i) { return <a key={i} className="qb-bm-item" href={'#/' + b.route}>{UI.icon('bookmark')}<span>{b.label}</span></a>; })}
        <button type="button" className="qb-bm-add" data-act="shell:bm-add">{UI.icon('plus')}<span>Bookmark this page</span></button></div>
    );
  }, 'qb-fly-bm', anchor);
}
function gearMenu() {
  fly(function () {
    return (
      <div className="qb-gear"><div className="qb-gear-cols">{QB.GEAR.map(function (col, i) {
        return (
          <div key={col[0]} className={'qb-gear-col' + (i === 3 ? ' is-last' : '')}><h3>{col[0]}</h3>{col[1].map(function (it) {
            return <button key={it[0]} type="button" data-act={it[1]}>{it[0]}{it[2] ? <i className="qb-dot qb-dot-pink"></i> : null}{it[3] ? UI.icon('export', 'qb-ext') : null}</button>;
          })}</div>
        );
      })}</div><div className="qb-gear-foot"><button type="button" className="qb-link" data-act="info:videos">{UI.icon('play')}<u>Video tutorials</u></button><span className="qb-grow"></span><button type="button" className="qb-link" data-act="shell:switchview">Switch <b>from Accountant view</b> to Business view</button>{UI.icon('help', 'qb-gear-q')}</div></div>
    );
  }, 'qb-fly-gear');
}
function customize() {
  UI.drawer('Customize navigation', <><p className="qb-muted">Pin the apps you use most to the left side of the screen.</p>{QB.APPS.map(function (a) {
    var pinned = ['accounting', 'expenses', 'sales'].indexOf(a.key) >= 0;
    return <label key={a.key} className="qb-cust-row">{QB.appIcon(a.key, 20)}<span>{a.label}</span><span className="qb-grow"></span><input type="checkbox" defaultChecked={pinned} /></label>;
  })}</>, { onSave: function () { UI.toast('Your navigation was updated.'); } });
}

/* Global search in the top bar. */
function searchPanel(input) {
  SP.q = input.value.trim().toLowerCase(); SP.text = input.value;
  SP.ver++; SP.hidden = false;
  now(HOST.search);
}
const SearchRows = memo(function SearchRows() {
  var q = SP.q, res = [];
  if (!q) {
    return (
      <><div className="qb-sp-head">Recent transactions</div>{S.txns.filter(function (t) { return !t.hidden; }).slice().sort(function (a, b) { return b.created - a.created || (a.date < b.date ? 1 : -1); }).slice(0, 8).map(function (t) {
        return <button key={t.id} type="button" className="qb-sp-row" data-act={'txn:' + t.id}><span className="qb-sp-type">{t.type + (t.no ? ' ' + t.no : '')}</span><span>{S.payeeName(t)}</span><span className="qb-grow"></span><span>{U.money(t.total)}</span><span className="qb-sp-date">{U.fmtDate(t.date)}</span></button>;
      })}</>
    );
  }
  S.customers.forEach(function (c) { if (c.name.toLowerCase().indexOf(q) >= 0) res.push(['Customer', c.name, 'go:customerdetail?id=' + c.id]); });
  S.vendors.forEach(function (v) { if (v.name.toLowerCase().indexOf(q) >= 0) res.push(['Vendor', v.name, 'go:vendordetail?id=' + v.id]); });
  S.items.forEach(function (i) { if (i.name.toLowerCase().indexOf(q) >= 0) res.push(['Product/Service', i.name, 'go:items']); });
  S.txns.forEach(function (t) {
    if (t.hidden) return;
    var hay = (t.type + ' ' + (t.no || '') + ' ' + S.payeeName(t) + ' ' + U.num(t.total) + ' ' + (t.memo || '')).toLowerCase();
    if (hay.indexOf(q) >= 0) res.push([t.type, (t.no ? '#' + t.no + ' · ' : '') + S.payeeName(t) + ' · ' + U.money(t.total) + ' · ' + U.fmtDate(t.date), 'txn:' + t.id]);
  });
  Object.keys(QB.reports).forEach(function (r) { if (r.toLowerCase().indexOf(q) >= 0) res.push(['Report', r, 'report:' + r]); });
  QB.APPS.forEach(function (a) { a.items.forEach(function (i) { if (i[1].toLowerCase().indexOf(q) >= 0) res.push(['Navigate', a.label + ' › ' + i[1], 'go:' + i[0]]); }); });
  if (!res.length) return <div className="qb-sp-none">{'No results for “' + SP.text + '”'}</div>;
  return <>{res.slice(0, 40).map(function (r, i) { return <button key={i} type="button" className="qb-sp-row" data-act={r[2]}><span className="qb-sp-type">{r[0]}</span><span>{r[1]}</span></button>; })}</>;
});
const SearchPanel = memo(function SearchPanel({ inputRef }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.search = bump;
  return (
    <div className="qb-search-panel" id="qbSearchPanel" hidden={SP.hidden} ref={on({
      mousedown: function (e) {
        var b = e.target.closest('[data-act]'); var search = inputRef.current;
        if (b) { e.preventDefault(); QB.act(b.dataset.act); search.value = ''; search.blur(); }
      }
    })}>{SP.ver ? <SearchRows key={SP.ver} /> : null}</div>
  );
});
const Top = memo(function Top() {
  const search = useRef(null);
  return (
    <header className="qb-top" id="qbTop">
      <div className="qb-company">{S.company.shortName}</div>
      <div className="qb-search">{UI.icon('search')}<input id="qbSearch" placeholder="Navigate. Find transactions, contacts, help, reports, and more." autoComplete="off" ref={search}
        onFocus={() => searchPanel(search.current)} onInput={() => searchPanel(search.current)}
        onBlur={() => { setTimeout(function () { SP.hidden = true; now(HOST.search); }, 150); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { var f = document.querySelector('#qbSearchPanel .qb-sp-row'); if (f) { QB.act(f.dataset.act); search.current.blur(); } }
          if (e.key === 'Escape') search.current.blur();
        }} /><SearchPanel inputRef={search} /></div>
      <span className="qb-grow"></span>
      <button type="button" className="qb-top-experts" data-act="shell:experts"><span className="qb-expert-av"></span><span>Contact experts</span></button>
      <button type="button" className="qb-top-ic qb-top-apps" data-act="shell:appsgrid" aria-label="Apps">{UI.icon('copy')}<i className="qb-dot qb-dot-pink"></i></button>
      <button type="button" className="qb-top-ic" data-act="shell:help" aria-label="Help">{UI.icon('help')}</button>
      <button type="button" className="qb-top-ic" data-act="shell:gear" aria-label="Settings">{UI.icon('gear')}</button>
      <button type="button" className="qb-top-av" data-act="shell:avatar" aria-label="Account">C</button>
      <button type="button" className="qb-top-ai" data-act="shell:chat" aria-label="Intuit Assist">{UI.icon('sparkle')}</button>
    </header>
  );
});
const ShellDiv = memo(function ShellDiv() {
  const [, bump] = useReducer((x) => x + 1, 0);
  HOST.shell = bump;
  return (
    <div className={'qb-shell' + (state.shellOpen ? ' nav-open' : '')} id="qbShell">
      <Rail />
      <div className="qb-col">
        <Top />
        <div className="qb-work">
          <Nav />
          <Main />
        </div>
      </div>
      <FlyHost />
    </div>
  );
});

/* ───────────── actions ───────────── */
QB.on('go', function (arg) {
  var p = arg.split('?'), params = {};
  (p[1] || '').split('&').forEach(function (kv) { if (kv) { var x = kv.split('='); params[x[0]] = decodeURIComponent(x[1] || ''); } });
  QB.go(p[0], params);
});
QB.on('form', function (arg) { QB.openForm(arg); });
QB.on('txn', function (arg) { QB.openTxn(arg); });
QB.on('report', function (arg) { QB.go('report', { name: arg }); });
QB.on('toast', function (arg) { UI.toast(arg); });
QB.on('info', function (arg) {
  var msg = {
    desktop: ['Get the desktop app', 'The QuickBooks Online desktop app runs your company in its own window. In this practice copy, keep working in the browser.'],
    mobile: ['Get the mobile app', 'Snap receipts, send invoices and check your cash on the go with the QuickBooks mobile app for iOS and Android.'],
    checks: ['Order checks', 'In the real product this opens the Intuit checks and supplies store in a new tab.'],
    importdesktop: ['Import desktop data', 'Move your QuickBooks Desktop company file into QuickBooks Online. This is not available in the test drive.'],
    share: ['Share screen', 'Share your screen with a QuickBooks expert so they can see what you see.'],
    privacy: ['Privacy', 'Intuit privacy settings live in your Intuit account. The test drive does not keep any of your data.'],
    videos: ['Video tutorials', 'Short videos walk you through invoicing, expenses, banking and reports.']
  }[arg] || ['QuickBooks', 'This is not part of the practice copy.'];
  UI.modal(msg[0], <p>{msg[1]}</p>, { buttons: [['Got it', 'primary']] });
});
QB.on('new', function (arg) {
  var f = { customer: 'Customer', vendor: 'Vendor', item: 'Product/Service', contractor: 'Contractor', account: 'Account' }[arg];
  QB.openForm(f, {});
});
QB.on('shell', function (arg, el) {
  var p = arg.split(':');
  if (p[0] === 'create') return toggleFly('qb-fly-create', function () { createMenu(el); });
  if (p[0] === 'allapps') return toggleFly('qb-fly-apps', function () { allApps(el); });
  if (p[0] === 'bookmarks') return toggleFly('qb-fly-bm', function () { bookmarks(el); });
  if (p[0] === 'gear') return toggleFly('qb-fly-gear', function () { gearMenu(el); });
  if (p[0] === 'customize') return customize();
  if (p[0] === 'app') {
    var a = QB.APPS.filter(function (x) { return x.key === p[1]; })[0];
    state.navPinned = true; state.expanded = {}; state.expanded[p[1]] = true;
    return QB.go(a.home);
  }
  if (p[0] === 'expand') {
    state.expanded[p[1]] = !state.expanded[p[1]];
    if (!QB.APPS.filter(function (x) { return x.key === p[1]; })[0].items.length) { var ap = QB.APPS.filter(function (x) { return x.key === p[1]; })[0]; return QB.go(ap.home); }
    drawNav(QB.appOf(QB.route.name), QB.route.name); now(HOST.nav); return;
  }
  if (p[0] === 'collapse') { state.navPinned = false; state.shellOpen = false; now(HOST.shell); return; }
  if (p[0] === 'bm-add') {
    var r = QB.route.name;
    if (!S.bookmarks.some(function (b) { return b.route === r; })) S.bookmarks.push({ label: QB.routeTitle(r), route: r });
    return UI.toast('Bookmarked ' + QB.routeTitle(r) + '.');
  }
  if (p[0] === 'bm-edit') {
    /* the rows as they were when it opened; Remove takes that row out, and the
       bookmark at its first place out of the list (as the plain page did) */
    var rows = S.bookmarks.map(function (b, i) { return { b: b, i: i }; });
    var bm = UI.modal('Edit bookmarks', function () {
      return rows.map(function (x) { return <label key={x.i} className="qb-cust-row"><span>{x.b.label}</span><span className="qb-grow"></span><button type="button" className="qb-link" data-bmdel={x.i}>Remove</button></label>; });
    }, {
      buttons: [['Done', 'primary']],
      on: {
        click: function (e) {
          var b = e.target.closest('[data-bmdel]'); if (!b) return;
          var i = +b.dataset.bmdel; S.bookmarks.splice(i, 1);
          rows = rows.filter(function (x) { return x.i !== i; }); bm.redraw();
        }
      }
    });
    return;
  }
  if (p[0] === 'chat') return QB.assistant();
  if (p[0] === 'help') return QB.help();
  if (p[0] === 'feedback') return UI.modal('Give feedback', <><p>Tell us what you think about this page.</p><textarea className="qb-input" rows="4" style={{ width: '100%' }}></textarea></>, { buttons: [['Cancel', 'secondary'], ['Send', 'primary', function () { UI.toast('Thanks for your feedback.'); }]] });
  if (p[0] === 'switchview') return UI.toast('Switched to Business view. The menus are the same in this practice copy.');
  if (p[0] === 'toggleplan') return;
  if (p[0] === 'experts') return UI.modal('Contact experts', <p>Get help from a QuickBooks expert. Live chat, scheduled calls and the QuickBooks Live bookkeeping service are offered in the real product.</p>, { buttons: [['Close', 'secondary']] });
  if (p[0] === 'avatar') return UI.menu(el, [{ head: 'Craig Carlson' }, ['Manage your Intuit Account', 'info:privacy'], ['Settings', 'go:settings?tab=company'], { sep: true }, ['Sign out', 'shell:signout']]);
  if (p[0] === 'signout') return UI.modal('Sign out', <p>This is the practice copy. Reloading the page starts the sample company fresh.</p>, { buttons: [['Stay', 'secondary'], ['Reset sample company', 'primary', function () { location.hash = '#/home'; location.reload(); }]] });
  if (p[0] === 'appsgrid') return UI.menu(el, [{ head: 'Intuit apps' }, ['QuickBooks Online', 'go:home'], ['QuickBooks Payments', 'go:paymentsdeposits'], ['QuickBooks Time', 'go:time'], ['Mailchimp', 'go:marketing']]);
});
function toggleFly(cls, open) {
  if (document.querySelector('.' + cls)) closePanels(); else open();
}
QB.help = function () {
  UI.drawer('Help', <div className="qb-help"><div className="qb-search-box">{UI.icon('search')}<input className="qb-input" placeholder="Search for help" /></div><h3>Suggested topics</h3>
    {['Create and send invoices', 'Record an expense', 'Categorize bank transactions', 'Reconcile an account', 'Run a Profit and Loss report', 'Enter and pay bills', 'Set up products and services'].map(function (t) { return <button key={t} type="button" className="qb-help-row">{UI.icon('doc')}<span>{t}</span></button>; })}
    <p className="qb-muted">Help articles open in the real product. This practice copy keeps you on the screen.</p></div>, { save: false });
};
QB.assistant = function () {
  var d = UI.drawer('Intuit Assist', function (d) {
    return (
      <div className="qb-assist"><div className="qb-assist-msg">Hi! I can help you find things and answer questions about your books. Try:</div>
        {['How much do customers owe me?', 'Which bills are overdue?', 'What were my top expenses this month?'].map(function (q) { return <button key={q} type="button" className="qb-assist-q">{q}</button>; })}
        <div className="qb-assist-log">{(d.st.log || []).map(function (x, i) { return [<div key={'q' + i} className="qb-assist-you">{x[0]}</div>, <div key={'a' + i} className="qb-assist-msg">{x[1]}</div>]; })}</div><div className="qb-assist-in"><input className="qb-input" placeholder="Ask a question" /></div></div>
    );
  }, {
    save: false,
    on: {
      click: function (e) {
        var b = e.target.closest('.qb-assist-q'); if (!b) return;
        var q = b.textContent, a;
        if (/owe me/.test(q)) a = 'Customers owe you ' + U.money(QB.ledger.balance('a_ar')) + ' across ' + S.find(function (t) { return t.type === 'Invoice' && L.openBalance(t) > 0; }).length + ' open invoices.';
        else if (/overdue/.test(q)) { var od = S.find(function (t) { return t.type === 'Bill' && L.status(t).tone === 'overdue'; }); a = od.length + ' bills are overdue, totaling ' + U.money(od.reduce(function (s, t) { return s + L.openBalance(t); }, 0)) + '.'; }
        else a = 'Your largest expense in the last 30 days was Miscellaneous, mostly the Brosnahan Insurance Agency bill.';
        d.st.log = (d.st.log || []).concat([[q, a]]); d.redraw();
      }
    }
  });
};

/* ───────────── boot ───────────── */
var booted = false;
function boot() {
  /* Global delegation for data-act and split-button menus. */
  var onClick = function (e) {
    var caret = e.target.closest('[data-menu]');
    if (caret) { e.preventDefault(); UI.menu(caret, JSON.parse(caret.dataset.menu)); return; }
    var openMenu = UI.openMenu();
    if (!e.target.closest('.qb-menu') && !e.target.closest('[data-menu]') && !(openMenu && Date.now() - openMenu._born < 60)) UI.closeMenus();
    if (!e.target.closest('.qb-fly') && !e.target.closest('.qb-rail-item') && !e.target.closest('.qb-top-ic')) closePanels();
    var a = e.target.closest('[data-act]');
    if (a && !a.closest('.qb-menu') && !a.closest('.qb-fly') && !a.closest('.qb-search-panel') && !a.closest('[data-local]')) {
      if (a.tagName === 'TR' && e.target.closest('button,a,input,select')) return;
      QB.act(a.dataset.act, a);
    }
  };
  var onKey = function (e) {
    if (e.key === 'Escape') { UI.closeMenus(); closePanels(); }
    /* QuickBooks keyboard shortcuts: Ctrl+Alt+I invoice, X expense, W check, R receipt. */
    if (e.ctrlKey && e.altKey) {
      var k = e.key.toLowerCase();
      var map = { i: 'Invoice', x: 'Expense', w: 'Check', r: 'Receive Payment', e: 'Estimate', c: 'Customer', v: 'Vendor', a: 'chartofaccounts', l: 'standardreports', h: 'home' };
      if (map[k]) { e.preventDefault(); if (/^[a-z]/.test(map[k]) && map[k] === map[k].toLowerCase()) QB.go(map[k]); else QB.openForm(map[k]); }
    }
  };
  var onHash = function () { render(); };
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', onHash);
  if (!booted) {
    booted = true;
    S.on(function () {
      /* Re-render the current page after any change, but not when a form is open on top. */
      if (!document.querySelector('.qb-form-ov')) render();
      else QB.pendingRender = true;
    });
  }
  var mo = new MutationObserver(function () {
    if (QB.pendingRender && !document.querySelector('.qb-form-ov')) { QB.pendingRender = false; render(); }
  });
  mo.observe(document.getElementById('qbLayer'), { childList: true });
  if (!location.hash) location.hash = '#/home';
  render();
  return function () {
    document.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', onHash);
    mo.disconnect();
  };
}

/* the whole page: the SkillCloud strip, the shell, the layers */
export function Shell() {
  /* a fresh sample company each time the page is opened, as a reload gave */
  useState(() => { QB.resetAll(); QB.load(); return 0; });
  useEffect(() => boot(), []);
  return (
    <>
      <header className="scbar">
        <a className="scbar-back" href="../index.html#test-drive"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Test Drive</span></a>
        <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
        <span className="scbar-sep">/</span>
        <span className="scbar-ctx">QuickBooks Online<em>Test drive</em></span>
        <div className="scbar-right">
          <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; changes reset when you reload</span></span>
        </div>
      </header>
      <ShellDiv />
      <LayerHost />
      <ToastHost />
      <EndHost />
    </>
  );
}
