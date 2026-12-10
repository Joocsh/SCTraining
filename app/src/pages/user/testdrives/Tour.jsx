/* ══════════════════════════════════════════════════════════
   The guided tour of the test drives (was assets/js/tour.js, SCTour).
   Spotlights parts of the page, one step at a time.

     const tour = useTour({ key: 'sc_tour_x', steps: [{ title, text, target, before }] });
     ...  {tour.element}  somewhere in the page;  tour.start(), tour.end(), tour.seen(), tour.reset()

   As before: the overlay is added at the end of <body> the first time the
   tour starts and stays there (closed) afterwards; a step whose target is
   not on screen is skipped; the spotlight and the card are placed two frames
   after the step is shown, so the page has settled; Escape and the arrow
   keys work while it is open. The flag in localStorage says it was seen.
   (The plain engine also opened on its own when `auto` was not false; the
   test drives that use it start it themselves.)
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';

const TIP_WIDTH = 330, PAD = 8, MARGIN = 14;

export function useTour({ key = 'sc_tour', steps = [] }) {
  const [view, setView] = useState({ built: false, open: false, index: 0, shown: 0 });
  const hl = useRef(null), tip = useRef(null);
  const st = useRef({ index: 0, shown: 0, open: false });
  const api = useRef(null);

  if (!api.current) {
    const seen = () => { try { return localStorage.getItem(key) === '1'; } catch (e) { return false; } };
    const markSeen = () => { try { localStorage.setItem(key, '1'); } catch (e) { /* as before */ } };
    const reset = () => { try { localStorage.removeItem(key); } catch (e) { /* as before */ } };
    const visible = (sel) => { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const draw = () => flushSync(() => setView({ built: true, open: st.current.open, index: st.current.index, shown: st.current.shown }));

    function position(step) {
      const h = hl.current, t = tip.current;
      if (!h || !t) return;
      const el = step && step.target ? document.querySelector(step.target) : null;
      const rect = el ? el.getBoundingClientRect() : null;
      if (rect && rect.width > 0 && rect.height > 0) {
        /* the spotlight is clipped to what is on screen */
        const top = Math.max(MARGIN, rect.top - PAD), left = Math.max(MARGIN, rect.left - PAD);
        const bottom = Math.min(window.innerHeight - MARGIN, rect.bottom + PAD), right = Math.min(window.innerWidth - MARGIN, rect.right + PAD);
        h.style.top = top + 'px'; h.style.left = left + 'px';
        h.style.width = Math.max(0, right - left) + 'px'; h.style.height = Math.max(0, bottom - top) + 'px';
        h.style.borderRadius = '8px';
        const tipH = t.offsetHeight || 190;
        let y = bottom + MARGIN;
        if (y + tipH > window.innerHeight - MARGIN) {
          y = top - MARGIN - tipH;                                   /* above the spotlight */
          if (y < MARGIN) y = window.innerHeight - tipH - MARGIN;    /* no room either side: the bottom edge */
        }
        const x = Math.min(Math.max(MARGIN, rect.left), Math.max(MARGIN, window.innerWidth - TIP_WIDTH - MARGIN));
        t.style.top = y + 'px'; t.style.left = x + 'px'; t.style.transform = 'none';
      } else {
        /* a centered card, a pinhole spotlight */
        h.style.top = (window.innerHeight / 2 - 1) + 'px'; h.style.left = (window.innerWidth / 2 - 1) + 'px';
        h.style.width = '2px'; h.style.height = '2px'; h.style.borderRadius = '50%';
        t.style.top = '50%'; t.style.left = '50%'; t.style.transform = 'translate(-50%, -50%)';
      }
    }

    function show(i, dir = 1) {
      const step = steps[i];
      if (!step) return;
      if (typeof step.before === 'function') { try { step.before(); } catch (e) { /* as before */ } }
      if (step.target && !visible(step.target)) {
        const j = i + dir;
        if (j >= 0 && j < steps.length) { st.current.index = j; show(j, dir); return; }
        if (dir > 0) { end(); return; }
      }
      /* the counter counts the steps shown, so a skipped one does not make it jump */
      st.current.shown = Math.max(1, dir > 0 ? st.current.shown + 1 : st.current.shown - 1);
      st.current.index = i;
      draw();
      const el = step.target ? document.querySelector(step.target) : null;
      if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (e) { /* as before */ } }
      requestAnimationFrame(() => { requestAnimationFrame(() => position(step)); });
    }
    function onKey(e) {
      if (e.key === 'Escape') end();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') back();
    }
    function start() {
      st.current = { index: 0, shown: 0, open: true };
      draw();
      document.addEventListener('keydown', onKey);
      show(0, 1);
    }
    function next() { if (st.current.index >= steps.length - 1) { end(); return; } st.current.index++; show(st.current.index, 1); }
    function back() { if (st.current.index === 0) return; st.current.index--; show(st.current.index, -1); }
    function end() {
      st.current.open = false;
      if (hl.current) draw();
      document.removeEventListener('keydown', onKey);
      markSeen();
    }
    const onResize = () => { if (st.current.open) position(steps[st.current.index]); };
    api.current = { start, end, seen, reset, next, back, onKey, onResize };
  }

  useEffect(() => {
    const a = api.current;
    window.addEventListener('resize', a.onResize);
    return () => { window.removeEventListener('resize', a.onResize); document.removeEventListener('keydown', a.onKey); };
  }, []);

  const a = api.current, step = steps[view.index] || {};
  const element = view.built ? createPortal(
    <div className={'sc-tour' + (view.open ? ' open' : '')}>
      <div className="sc-tour-highlight" ref={hl}></div>
      <div className="sc-tour-tip" role="dialog" aria-modal="true" ref={tip}>
        <div className="sc-tour-tip-body"><b>{step.title}</b><p>{step.text}</p></div>
        <div className="sc-tour-tip-foot">
          <span className="sc-tour-progress">{view.shown + ' / ' + steps.length}</span>
          <div className="sc-tour-tip-btns">
            <button type="button" data-act="skip" onClick={a.end}>Skip</button>
            <button type="button" data-act="back" onClick={a.back} style={{ visibility: view.index === 0 ? 'hidden' : 'visible' }}>Back</button>
            <button type="button" className="primary" data-act="next" onClick={a.next}>{view.index === steps.length - 1 ? 'Finish' : 'Next'}</button>
          </div>
        </div>
      </div>
    </div>, document.body) : null;
  return { start: a.start, end: a.end, seen: a.seen, reset: a.reset, element };
}
