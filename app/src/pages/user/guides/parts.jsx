/* ══════════════════════════════════════════════════════════
   The AI Lab guides (was assets/js/guide.js): the section rail with its
   progress line, a copy button on every prompt, long prompts that clamp
   until asked for, the reference library's panels with "Expand all", and
   the article's blocks fading in as they come into view. The generated
   page markup (guides/*.gen.jsx) uses these in place of what guide.js built.
   ══════════════════════════════════════════════════════════ */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import { SlotCtx } from '../course/ctx.js';
import { useSite } from '../../../lib/site.js';

const GuideCtx = createContext(null);
const cx = (...a) => a.filter(Boolean).join(' ') || undefined;
const reduceMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const smooth = () => (reduceMotion() ? 'auto' : 'smooth');

/* ── a guide page (or a plain page converted the same way): its generated markup,
   the library's open panels, and the parts the page draws itself (slots) ── */
export default function GuidePage({ gen, css, slots = {} }) {
  const [open, setOpen] = useState(() => Array.from({ length: gen.ENTRIES || 0 }, (_, i) => i === 0));
  const [reduce] = useState(reduceMotion);
  useSite();
  const links = gen.LINKS.map((h) => Object.values(CSS).find((c) => c.split('?')[0] === h.split('?')[0]) || h);
  return (
    <Page title={gen.TITLE} description={gen.DESCRIPTION} css={links} bodyClass={gen.BODY.className}>
      {css ? <style>{css}</style> : null}
      <SlotCtx.Provider value={slots}><GuideCtx.Provider value={{ open, setOpen, reduce }}><gen.Body /></GuideCtx.Provider></SlotCtx.Provider>
    </Page>
  );
}

/* ── 1 and 5. the section rail: a button per section, the one on screen marked ── */
export function Rail({ items }) {
  const [st, set] = useState({ pct: 0, active: 0 });
  const inner = useRef(null);
  useLayoutEffect(() => {
    let ticking = false;
    function sync() {
      ticking = false;
      let pct = 0;
      const content = document.querySelector('.ai-content');
      if (content) {
        const start = content.offsetTop, span = content.offsetHeight - window.innerHeight;
        pct = span > 0 ? (window.pageYOffset - start) / span : 0;
      }
      let active = 0;
      items.forEach((it, k) => { const h = document.getElementById(it.id); if (h && h.getBoundingClientRect().top <= 150) active = k; });
      set({ pct: Math.max(0, Math.min(1, pct)), active });
      const box = inner.current, on = box && box.children[active];
      if (on) {
        const left = on.offsetLeft - box.clientWidth / 2 + on.offsetWidth / 2;
        if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: Math.max(0, left), behavior: smooth() });
      }
    }
    const onScroll = () => { if (!ticking) { ticking = true; window.requestAnimationFrame(sync); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', sync);
    sync();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', sync); };
  }, [items]);
  const go = (id) => {
    const h = document.getElementById(id);
    window.scrollTo({ top: h.getBoundingClientRect().top + window.pageYOffset - 132, behavior: smooth() });
  };
  return (
    <nav className="gd-rail" aria-label="Guide sections"><span className="gd-progress" style={{ width: st.pct * 100 + '%' }}></span>
      <div className="gd-rail-inner" ref={inner}>{items.map((it, j) => (
        <button key={it.id} type="button" className={cx('gd-jump', j === st.active && 'active')} onClick={() => go(it.id)}>{it.label}</button>
      ))}</div></nav>
  );
}

/* ── 2. copy a prompt: the panel's pre, else its first paragraph ── */
const COPY = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>;
const CHECK = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>;
function legacyCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) { /* not allowed */ }
  document.body.removeChild(ta);
  done();
}
export function CopyBtn() {
  const [copied, setCopied] = useState(false);
  const ref = useRef(null), t = useRef(null);
  useEffect(() => () => clearTimeout(t.current), []);
  function click() {
    const panel = ref.current.parentNode;
    const source = panel.querySelector('pre') || panel.querySelector('p');
    const text = (source.innerText || source.textContent || '').trim();
    const done = () => { setCopied(true); clearTimeout(t.current); t.current = setTimeout(() => setCopied(false), 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => legacyCopy(text, done));
    else legacyCopy(text, done);
  }
  return (
    <button ref={ref} type="button" className={cx('gd-copy', copied && 'copied')} aria-label="Copy this prompt" onClick={click}>
      {copied ? CHECK : COPY}<span>{copied ? 'Copied' : 'Copy'}</span></button>
  );
}

/* ── 6. fade in when it comes into view (not with reduced motion) ── */
function useReveal(ref, on = true) {
  const g = useContext(GuideCtx);
  const can = on && !g.reduce && 'IntersectionObserver' in window;
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!can) return undefined;
    const el = ref.current;
    const io = new IntersectionObserver((recs) => recs.forEach((r) => { if (r.isIntersecting) { setSeen(true); io.unobserve(el); } }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.02 });
    io.observe(el);
    /* anything already on screen does not wait for a scroll */
    const tm = setTimeout(() => { if (el.getBoundingClientRect().top < window.innerHeight) setSeen(true); }, 60);
    return () => { io.disconnect(); clearTimeout(tm); };
  }, [can, ref]);
  return can ? cx('gd-reveal', seen && 'gd-in') : undefined;
}
export function Rv({ as: T = 'div', children, ...rest }) {
  const ref = useRef(null);
  const rv = useReveal(ref);
  return <T ref={ref} {...rest} className={cx(rest.className, rv)}>{children}</T>;
}

/* ── 3. a long prompt clamps when its text is taller than 420px ── */
export function LongPrompt({ as: T = 'div', rv = false, children, ...rest }) {
  const ref = useRef(null);
  const rvCls = useReveal(ref, rv);
  const [clamp, setClamp] = useState(null);   /* null: short enough, no button */
  useLayoutEffect(() => {
    const pre = ref.current.querySelector('pre');
    if (pre && pre.scrollHeight > 420) setClamp(true);
  }, []);
  function toggle() {
    const next = !clamp;
    setClamp(next);
    if (next) {
      const top = ref.current.getBoundingClientRect().top + window.pageYOffset - 132;
      window.scrollTo({ top, behavior: smooth() });
    }
  }
  return (
    <T ref={ref} {...rest} className={cx(rest.className, rvCls, clamp && 'gd-clamped')}>{children}
      {clamp === null ? null : (
        <button type="button" className="gd-expand" aria-expanded={clamp ? 'false' : 'true'} onClick={toggle}>
          <span className="gd-etxt">{clamp ? 'Read the full prompt' : 'Collapse prompt'}</span><span className="gd-chev"></span></button>
      )}</T>
  );
}

/* ── 4. the reference library: a header button per entry, its panel, the toolbar ── */
export function EntryHead({ i, label }) {
  const g = useContext(GuideCtx);
  return (
    <button type="button" className="gd-toggle" aria-expanded={g.open[i] ? 'true' : 'false'} aria-controls={'gd-entry-' + (i + 1)}
      onClick={() => g.setOpen((o) => o.map((x, j) => (j === i ? !x : x)))}><span className="gd-ttxt">{label}</span><span className="gd-chev"></span></button>
  );
}
export function EntryPanel({ i, as: T = 'div', children, ...rest }) {
  const g = useContext(GuideCtx);
  return <T {...rest} className={cx(rest.className, g.open[i] && 'open')}>{children}</T>;
}
export function Toolbar({ count, rv = false }) {
  const g = useContext(GuideCtx);
  const ref = useRef(null);
  const rvCls = useReveal(ref, rv);
  const [label, setLabel] = useState('Expand all');
  function all() {
    const anyClosed = g.open.some((x) => !x);
    g.setOpen((o) => o.map(() => anyClosed));
    setLabel(anyClosed ? 'Collapse all' : 'Expand all');
  }
  return (
    <div ref={ref} className={cx('gd-toolbar', rvCls)}><span className="gd-count">{count + ' entries in this library'}</span>
      <button type="button" onClick={all}>{label}</button></div>
  );
}
