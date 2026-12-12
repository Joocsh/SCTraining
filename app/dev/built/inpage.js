/* Put into the page before any of its own code (dev/built/deep.mjs): a clock the
   check moves by hand, so both versions live the same moments; the same random
   numbers; leaving the page stopped and noted; and the list of everything a
   person can click or fill in, each with a name that is the same in both versions. */
(() => {
  if (window !== window.top || window.__t) return;
  const R = { setTimeout: setTimeout.bind(window), setInterval: setInterval.bind(window), raf: requestAnimationFrame.bind(window), Date, fetch: fetch.bind(window), addEL: EventTarget.prototype.addEventListener };
  let BASE = __BASE__;
  const T = window.__t = { errors: [], notes: [], pending: 0, fired: {} };
  const pause = (ms) => new Promise((r) => R.setTimeout(r, ms));

  /* ── the clock ── */
  let now = 0, seq = 1, manual = false;
  const q = new Map();
  const call = (t) => { try { typeof t.fn === 'function' ? t.fn(...t.a) : (0, eval)(String(t.fn)); } catch (e) { T.errors.push('timer: ' + (e && e.message)); } };
  const add = (fn, ms, a, every) => { const id = seq++; ms = Math.max(0, +ms || 0); q.set(id, { id, at: now + ms, fn, a, every: every ? Math.max(ms, 4) : 0 }); return id; };
  window.setTimeout = (fn, ms, ...a) => add(fn, ms, a);
  window.setInterval = (fn, ms, ...a) => add(fn, ms, a, true);
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = window.cancelIdleCallback = (id) => { q.delete(id); };
  window.requestAnimationFrame = (fn) => add(() => fn(now), 16, []);
  window.requestIdleCallback = (fn) => add(() => fn({ didTimeout: false, timeRemaining: () => 10 }), 16, []);
  performance.now = () => now;
  class VDate extends R.Date { constructor(...a) { if (a.length) super(...a); else super(BASE + now); } static now() { return Math.floor(BASE + now); } }
  window.Date = new Proxy(VDate, { apply: () => new VDate().toString() });
  async function advance(ms) {
    const end = now + ms;
    for (let guard = 0; guard < 20000; guard++) {
      let next = null;
      for (const t of q.values()) if (t.at <= end && (!next || t.at < next.at || (t.at === next.at && t.id < next.id))) next = t;
      if (!next) break;
      /* the browser draws between timers that are a frame or more apart, as it would */
      if (next.at - now >= 16 && manual) await new Promise((r) => { let d = false; const f = () => { if (!d) { d = true; r(); } }; R.raf(() => R.setTimeout(f, 0)); R.setTimeout(f, 50); });
      now = Math.max(now, next.at);
      if (next.every) next.at = now + next.every; else q.delete(next.id);
      call(next);
      await null; await null; await null;
      /* what the timer asked the server comes back before the clock moves on */
      for (let i = 0; i < 600 && T.pending > 0; i++) await pause(5);
    }
    now = Math.max(now, end);
  }
  R.setInterval(() => { if (!manual && T.pending === 0 && !T.busy) { T.busy = true; advance(16).finally(() => { T.busy = false; }); } }, 4);

  /* ── the same every time ── */
  let seed = 1;
  Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let uu = 0;
  crypto.getRandomValues = (a) => { for (let i = 0; i < a.length; i++) a[i] = (i * 7 + 3 + uu) & 255; uu++; return a; };
  crypto.randomUUID = () => '00000000-0000-4000-8000-' + String(++uu).padStart(12, '0');
  window.alert = (m) => { T.notes.push('alert ' + m); };
  window.confirm = (m) => { T.notes.push('confirm ' + m); return true; };
  window.prompt = (m) => { T.notes.push('prompt ' + m); return 'Practice answer'; };
  window.print = () => { T.notes.push('print'); };
  window.open = (u) => { T.notes.push('open ' + String(u).replace(location.origin, '')); return null; };
  if (navigator.clipboard) { try { navigator.clipboard.writeText = (t) => { T.notes.push('copy ' + String(t).slice(0, 200)); return Promise.resolve(); }; } catch (e) { /* as it is */ } }
  const mk = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (b) => { T.notes.push('file ' + (b && b.type) + ' ' + (b && b.size)); return mk(b); };
  const tracked = (p) => { T.pending++; return p.finally(() => { R.setTimeout(() => { T.pending--; }, 0); }); };
  window.fetch = (...a) => tracked(R.fetch(...a));
  const xs = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...a) { T.pending++; R.addEL.call(this, 'loadend', () => { T.pending--; }); return xs.apply(this, a); };
  /* a frame being loaded (src / srcdoc set, or put in the page with one): settle waits for its load
     event as it waits for pictures, since what the page does on load (a scroll, say) is part of the step */
  const loading = new Set();
  const blank = (v) => !v || v === 'about:blank';
  const arm = (f, name, v) => { if (name === 'srcdoc' || (name === 'src' && !blank(v))) loading.add(f); };
  for (const name of ['src', 'srcdoc']) {
    const d = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, name);
    if (d && d.set) Object.defineProperty(HTMLIFrameElement.prototype, name, { ...d, set(v) { arm(this, name, String(v)); d.set.call(this, v); } });
  }
  const sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) { if (this instanceof HTMLIFrameElement) arm(this, String(n).toLowerCase(), String(v)); return sa.call(this, n, v); };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) for (const f of n.tagName === 'IFRAME' ? [n] : n.querySelectorAll('iframe')) {
    let doc = null; try { doc = f.contentDocument; } catch (e) { /* another site */ }
    if (f.hasAttribute('srcdoc') ? !doc || doc.URL !== 'about:srcdoc' : !blank(f.getAttribute('src')) && (!doc || doc.URL === 'about:blank' || doc.readyState !== 'complete')) loading.add(f);
  } }).observe(document, { childList: true, subtree: true });
  R.addEL.call(document, 'load', (e) => { loading.delete(e.target); }, true);
  const frames = () => [...loading].some((f) => f.isConnected);
  for (const k of ['scrollTo', 'scrollBy', 'scroll']) { const f = window[k].bind(window); window[k] = (a, b) => (a && typeof a === 'object' ? f({ ...a, behavior: 'instant' }) : f(a, b)); }
  const into = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (a) { return into.call(this, a && typeof a === 'object' ? { ...a, behavior: 'instant' } : a); };

  /* ── errors, and what listens to what ── */
  const clean = (s) => String(s).replaceAll(location.origin, '').replace(/:\d+:\d+/g, '').slice(0, 300);
  R.addEL.call(window, 'error', (e) => { if (e.message) T.errors.push('error ' + clean(e.message)); else if (e.target && e.target !== window) T.errors.push('not loaded ' + clean(e.target.src || e.target.href || e.target.tagName)); }, true);
  R.addEL.call(window, 'unhandledrejection', (e) => T.errors.push('rejected ' + clean((e.reason && e.reason.message) || e.reason)));
  const ce = console.error; console.error = (...a) => { T.errors.push('console ' + clean(a.join(' '))); ce.apply(console, a); };
  const clicky = new WeakSet(), drops = new WeakSet(), moves = new WeakSet(), rclick = new WeakSet();
  /* React listens once on its root for every event: that root is not a control */
  const reactRoot = (el) => Object.keys(el).some((k) => k.startsWith('_reactListening'));
  EventTarget.prototype.addEventListener = function (type, fn, o) {
    if (this instanceof Element && reactRoot(this)) return R.addEL.call(this, type, fn, o);
    if (/^(click|mousedown|pointerdown|mouseup|pointerup|touchstart)$/.test(type) && this instanceof Element) clicky.add(this);
    if (type === 'drop' && this instanceof Element) drops.add(this);
    if ((type === 'mousedown' || type === 'pointerdown') && this instanceof Element) moves.add(this);
    /* start-up listeners: how many times does each one's event come after it was added? */
    if ((type === 'load' || type === 'DOMContentLoaded') && (this === window || this === document) && typeof fn === 'function') {
      /* each listener on its own: files with the same function (the Transaction Coordinator's
         three case files) add three listeners, and each runs once */
      let name = type + ' ' + String(fn).replace(/\s+/g, ' ').slice(0, 70);
      for (let n = 2; T.fired[name] !== undefined; n++) name = name.replace(/ #\d+$/, '') + ' #' + n;
      T.fired[name] = 0;
      R.addEL.call(this, type, () => { T.fired[name]++; });
    }
    return R.addEL.call(this, type, fn, o);
  };
  let left = '';
  if (window.navigation) R.addEL.call(window.navigation, 'navigate', (e) => {
    if (!manual || e.destination.sameDocument) return;
    if (e.cancelable) e.preventDefault();
    const to = new URL(e.destination.url);
    left = e.navigationType === 'reload' ? ' → reload' : ' → ' + (to.origin === location.origin ? '' : to.origin) + (to.protocol === 'blob:' ? 'blob' : to.pathname + to.search + to.hash);
  });
  R.addEL.call(window, 'click', (e) => { const a = e.target && e.target.closest && e.target.closest('a[target]'); if (manual && a && a.target !== '_self') { e.preventDefault(); left = ' → new tab ' + String(a.href).replace(location.origin, ''); } });

  /* ── everything a person can click or fill in ── */
  const NATIVE = 'button,a[href],summary,[role=button],[role=tab],[role=menuitem],[role=option],[role=checkbox],[role=switch],[role=radio],[onclick],label[for],input[type=checkbox],input[type=radio],input[type=button],input[type=submit],input[type=reset]';
  const FILL = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=file]):not([type=hidden]),textarea,[contenteditable=""],[contenteditable=true]';
  const STATE = /^(active|on|off|open|opened|sel|selected|current|show|shown|visible|hover|focus|focused|checked|done|in|expanded|collapsed|hide|hidden|disabled|ok|bad|good|wrong|right|error|is-\w+|has-\w+|pulse|td-tour-\w+|tour-\w+)$/;
  const own = (el) => (typeof el.className === 'string' ? el.className : (el.getAttribute('class') || '')).split(/\s+/).filter((c) => c && !STATE.test(c)).join('.');
  const part = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (own(el) ? '.' + own(el) : '');
  /* the React app's mount point stands where <body> was: it is not part of an element's place */
  const isRoot = (e) => e.id === 'root' && e.parentElement === document.body;
  function where(el) { const out = []; let e = el.parentElement; while (e && e !== document.body && !isRoot(e) && out.length < 4) { out.push(part(e)); e = e.parentElement; } return out.reverse().join('>'); }
  const noNum = (s) => s.replace(/\d+/g, '0');
  function shown(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    return el.checkVisibility ? el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) : true;
  }
  function nameOf(el, kind) {
    /* (the onclick code is left out: a React page has none, its handlers are props) */
    /* (in name order: React sets some attributes, like an input's type, after the others;
       data-timer holds a timer's handle, a count of every timer the page and React itself set) */
    const attrs = [...el.attributes].sort((x, y) => (x.name < y.name ? -1 : x.name > y.name ? 1 : 0)).filter((a) => /^(data-[\w-]+|name|href|aria-label|title|for|value|placeholder|type)$/.test(a.name) && !(a.name === 'value' && kind === 'fill')).map((a) => a.name + '=' + (a.name === 'data-timer' ? 'N' : a.value.replace(location.origin, '').slice(0, 90))).join(' ');
    /* the text as shown: the line breaks of a template between blocks do not count (a React page has none) */
    const text = kind === 'fill' ? '' : (el.innerText !== undefined ? el.innerText : el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    return { sig: kind + ' ' + where(el) + '>' + part(el) + ' [' + attrs + '] ' + text,
      tmpl: kind + ' ' + noNum(where(el)) + '>' + noNum(part(el)) };
  }
  /* A React page has no onclick attributes: its handlers are props on the element. An onClick
     prop counts as the plain page's onclick, the others as the listeners the plain page added. */
  function reactHandlers() {
    for (const el of document.body.querySelectorAll('*')) {
      const k = Object.keys(el).find((x) => x.startsWith('__reactProps$'));
      const pr = k && el[k];
      if (!pr) continue;
      if (pr.onClick) rclick.add(el);
      if (pr.onMouseDown || pr.onPointerDown || pr.onMouseUp || pr.onPointerUp || pr.onTouchStart) clicky.add(el);
      if (pr.onDrop) drops.add(el);
      if (pr.onMouseDown || pr.onPointerDown) moves.add(el);
    }
  }
  const onclick = (el) => !!(el.onclick || rclick.has(el));
  const ctlInside = (el) => !!el.querySelector('button,a[href],[onclick],input,select') || [...el.querySelectorAll('*')].some((x) => rclick.has(x));
  const ctlAround = (el) => { for (let e = el; e; e = e.parentElement) { if (e.matches('button,a[href],label,[onclick]') || rclick.has(e)) return true; } return false; };
  function list() {
    reactHandlers();
    const out = [], found = new Set(), n = {};
    for (const el of document.body.querySelectorAll('*')) {
      if (isRoot(el) || /^(SCRIPT|STYLE|OPTION|OPTGROUP|svg|path|BR)$/.test(el.tagName) || el.closest('svg') && el.tagName !== 'svg' && !onclick(el) && !clicky.has(el)) continue;
      let kind = null;
      if (el.matches(FILL)) kind = 'fill';
      else if (el.tagName === 'SELECT') kind = 'pick';
      else if (el.matches(NATIVE) || onclick(el)) kind = 'click';
      else {
        const p = el.parentElement;
        const ptr = getComputedStyle(el).cursor === 'pointer' && (!p || getComputedStyle(p).cursor !== 'pointer');
        if (ptr && !ctlAround(el)) kind = 'click';
        else if (clicky.has(el) && !ctlInside(el)) kind = 'click';
      }
      if (!kind || el.disabled || el.readOnly || !shown(el)) continue;
      const add1 = (extra) => { const { sig, tmpl } = nameOf(el, kind); let s = sig + (extra || ''); n[s] = (n[s] || 0) + 1; if (n[s] > 1) s += ' §' + n[s]; out.push({ key: s, tmpl, el, opt: extra }); };
      if (kind === 'pick') [...el.options].filter((o) => !o.disabled).slice(0, 12).forEach((o) => add1(' =' + o.value)); else add1();
      found.add(el);
    }
    const name1 = (el, kind) => { const { sig, tmpl } = nameOf(el, kind); return { sig: sig.slice(kind.length + 1), tmpl: tmpl.slice(kind.length + 1) }; };
    const put = (key, tmpl, el, more) => { n[key] = (n[key] || 0) + 1; out.push({ key: n[key] > 1 ? key + ' §' + n[key] : key, tmpl, el, ...more }); };
    /* a file to choose (the field itself is usually hidden behind a button) */
    for (const el of document.querySelectorAll('input[type=file]')) if (!el.disabled && el.parentElement && shown(el.parentElement)) { const x = name1(el, 'file'); put('file ' + x.sig, 'file ' + x.tmpl, el); }
    /* something to move with the mouse, or draw on */
    for (const el of document.body.querySelectorAll('*')) if ((el.tagName === 'CANVAS' || moves.has(el) || el.onmousedown || el.onpointerdown) && el !== document.body && shown(el)) { const x = name1(el, 'move'); put('move ' + x.sig, 'move ' + x.tmpl, el); }
    /* every card that can be dragged, to every place it can be dropped */
    const cards = [...document.querySelectorAll('[draggable=true]')].filter(shown).slice(0, 14);
    if (cards.length) {
      const places = [...document.body.querySelectorAll('*')].filter((el) => drops.has(el) || el.ondrop || /(^|[-_ ])(drop|dropzone|zone|slot|bucket|column|col)([-_ ]|$)/i.test(typeof el.className === 'string' ? el.className : '')).filter((el) => shown(el) && !cards.includes(el)).slice(0, 24);
      for (const c of cards) for (const d of places) { if (d.contains(c) && !drops.has(d) && !d.ondrop) continue; const a = name1(c, 'drag'), b = name1(d, 'drag'); put('drag ' + a.sig + ' ⇒ ' + b.sig, 'drag ' + a.tmpl + ' ⇒ ' + b.tmpl, c, { to: d }); }
    }
    return out;
  }
  function hit(el) {
    into.call(el, { block: 'center', inline: 'nearest', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1);
    const at = document.elementFromPoint(x, y);
    return !!at && (at === el || el.contains(at) || at.contains(el) && at.closest('label') === el.closest('label') && !!at.closest('label'));
  }
  /* the browser's next frame: the scroll events of a scrolling just done come then */
  const frame = () => new Promise((r) => { let done = false; const f = () => { if (!done) { done = true; r(); } }; R.raf(() => R.setTimeout(f, 0)); R.setTimeout(f, 100); });
  /* (snap() scrolled the window to the top: what that scroll does, as a date picker closing, comes first) */
  T.list = async () => { await frame(); const l = list(); T.cur = l; return l.map((x) => [x.key, x.tmpl]); };
  /* the first of these (by place in the last list) that nothing covers */
  T.free = (idx) => { for (const i of idx) { const x = T.cur[i]; if (x && x.el.isConnected && hit(x.el)) return i; } return -1; };

  const setv = (el, v) => { const P = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(el, v); };
  const ev = (el, t) => el.dispatchEvent(new Event(t, { bubbles: true }));
  const FILLS = { date: '2026-12-18', time: '10:30', 'datetime-local': '2026-12-18T10:30', month: '2026-12', week: '2026-W51', number: '7', range: '3', email: 'practice@example.test', tel: '5551234567', url: 'https://example.test', color: '#336699', password: 'Practice-Only-1' };
  T.act = async (key) => {
    await frame();
    const x = list().find((y) => y.key === key);
    if (!x) return { missing: true };
    left = ''; T.notes.length = 0;
    const el = x.el;
    into.call(el, { block: 'center', inline: 'nearest', behavior: 'instant' });
    /* the scroll events of this scrolling (and of the list's) come at the browser's next frame: let
       them come first, as a person scrolls and then acts (a date picker closes on scroll, and whether
       it was open by then depended on the frame's timing) */
    await frame();
    if (key.startsWith('drag ')) {
      const dt = new DataTransfer(), o = (t) => { const r = t.getBoundingClientRect(); return { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
      el.dispatchEvent(new DragEvent('dragstart', o(el))); await pause(0);
      x.to.dispatchEvent(new DragEvent('dragenter', o(x.to))); x.to.dispatchEvent(new DragEvent('dragover', o(x.to)));
      x.to.dispatchEvent(new DragEvent('drop', o(x.to))); if (el.isConnected) el.dispatchEvent(new DragEvent('dragend', o(el)));
    } else if (key.startsWith('file ')) {
      const dt = new DataTransfer(); dt.items.add(new File(['Practice file'], /image/.test(el.accept) ? 'practice.png' : 'practice.pdf', { type: /image/.test(el.accept) ? 'image/png' : 'application/pdf', lastModified: 1 }));
      el.files = dt.files; ev(el, 'input'); ev(el, 'change');
    } else if (key.startsWith('move ')) {
      const r = el.getBoundingClientRect(), o = (i) => ({ bubbles: true, cancelable: true, view: window, button: 0, buttons: 1, clientX: r.left + r.width / 2 + i * 20, clientY: r.top + r.height / 2 + i * 10 });
      const both = (t, on, i) => { on.dispatchEvent(new PointerEvent('pointer' + t, o(i))); on.dispatchEvent(new MouseEvent('mouse' + t, o(i))); };
      both('down', el, 0); for (let i = 1; i < 4; i++) { both('move', el.isConnected ? el : document.body, i); await pause(0); } both('up', el.isConnected ? el : document.body, 3);
    } else if (key.startsWith('fill ')) {
      el.focus();
      if (el.isContentEditable) { el.textContent = 'Practice text'; ev(el, 'input'); }
      else { setv(el, T.value != null ? String(T.value) : FILLS[el.type] || 'Practice text'); T.value = null; ev(el, 'input'); ev(el, 'change'); el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'x' }));
        await T.settle(400);
        if (el.isConnected && el.tagName === 'INPUT') for (const t of ['keydown', 'keypress', 'keyup']) el.dispatchEvent(new KeyboardEvent(t, { bubbles: true, cancelable: true, key: 'Enter', code: 'Enter', keyCode: 13, which: 13 })); }
    } else if (x.opt) { setv(el, x.opt.slice(2)); ev(el, 'input'); ev(el, 'change'); }
    else {
      const o = { bubbles: true, cancelable: true, view: window, button: 0 };
      const r = el.getBoundingClientRect(); o.clientX = r.left + r.width / 2; o.clientY = r.top + r.height / 2;
      el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('mousedown', o));
      if (el.focus) el.focus({ preventScroll: true });
      el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('mouseup', o));
      if (el.isConnected) { if (el.click) el.click(); else el.dispatchEvent(new MouseEvent('click', o)); }
    }
    await T.settle(1600);
    return { left, notes: T.notes.slice() };
  };
  T.left = () => left;
  T.settle = async (ms) => {
    await pause(0);
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 600 && T.pending > 0; i++) await pause(5);
      if (frames()) { for (let i = 0; i < 100 && frames(); i++) await pause(20); await pause(40); }
      await advance(ms / 4);
      await pause(0);
    }
    const pic = () => [...document.images].some((i) => !i.complete && i.loading !== 'lazy' && i.getClientRects().length);
    for (let i = 0; i < 100 && pic(); i++) await pause(20);
  };

  /* the page is in: from here the clock moves only when told */
  T.start = async (base) => {
    const t0 = R.Date.now();
    let quiet = 0, last = -1;
    while (R.Date.now() - t0 < 20000) {
      await pause(50);
      const c = document.getElementsByTagName('*').length;
      if (document.readyState === 'complete' && T.pending === 0 && c === last && c > 40) quiet++; else quiet = 0;
      last = c;
      if (quiet > 12) break;
    }
    manual = true;
    while (T.busy) await pause(5);
    const st = document.createElement('style');
    /* :not(#_a#_b#_c) weighs three ids: it wins over a page's own "transition: … !important" */
    st.textContent = ':not(#_a#_b#_c),:not(#_a#_b#_c)::before,:not(#_a#_b#_c)::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}html,body{scroll-behavior:auto!important}.gd-reveal{opacity:1!important;transform:none!important}';
    document.head.appendChild(st);
    if (now < 60000) await advance(60000 - now); else { T.errors.push('slow start ' + now); }
    await T.settle(800);
    /* the page's clock reads the real date again (a session token is checked against it), the same on both */
    seed = 1; uu = 1000; if (base) BASE = base - 100000; now = 100000;
    for (const t of q.values()) if (t.at < now) t.at = now + (t.every || 0);
    T.compare = await import('/dev/compare.js');
    return location.pathname;
  };
  const h = (s) => { let a = 5381; for (let i = 0; i < s.length; i++) a = ((a << 5) + a + s.charCodeAt(i)) | 0; return a; };
  T.snap = () => {
    window.scrollTo(0, 0);
    T.lines = T.compare.snapshot().map((l) => l.replaceAll(location.origin, ''));
    const keep = Object.keys(localStorage).filter((k) => !/^(sb-|scc_|sc_at|__)/.test(k)).sort().map((k) => k + '=' + localStorage.getItem(k));
    T.kept = keep;
    return [h(T.lines.join('\n')), T.lines.length, h(keep.join('\n')), T.errors.length];
  };
})();
