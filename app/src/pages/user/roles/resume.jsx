/* ══════════════════════════════════════════════════════════
   Simulation resume (was assets/js/sim-resume.js, which app-core.js loaded
   on every roles/*.html page): the exact point of each person in each case.

   The workflow keeps the open case in localStorage (sc_wf_state) as the
   person works. This copies each snapshot into a copy that belongs to this
   person and this simulation, and sends it to the database
   (simulation_sessions) a moment later. Back on the simulation, a card
   offers to continue the case: "Continue" puts the snapshot back and
   reloads the page, and the workflow restores it as after any reload.

   wf: what the page's workflow tells it (all optional)
     active()       the case open right now, or null
     save()         write the snapshot now (window._wfSaveState)
     atLastStep()   on the case's last step
     restore()      put the saved case back (wfRestoreSession)
     simOpen()      the case panel is open (#panel-sim.open)
     describe(st)   { title, step } for the card
   It returns { card, drop(), restarted(), reset() }. The page puts card where
   the plain file put it: inside #roleHub when the page has the start screen
   (the hub hides the rest of body), else at the end of body. drop() takes it
   away (the hub drawn again erased it). The page calls restarted() after
   "Restart case" and reset(end) after wfReset, as the plain file wrapped
   those two functions.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as db from '../../../lib/db.js';
import { currentUser } from '../../../lib/core.js';

const WF = 'sc_wf_state', PANEL = 'sc_active_panel', AGAIN = 'scc_resume';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
function reloaded() {
  try { const n = performance.getEntriesByType('navigation')[0]; if (n) return n.type === 'reload'; } catch (e) { /* */ }
  try { return performance.navigation.type === 1; } catch (e) { return false; }
}
function when(t) {
  const mins = Math.round((Date.now() - t) / 60000);
  if (mins < 1) return 'just now'; if (mins < 60) return mins + ' min ago';
  const h = Math.round(mins / 60); if (h < 24) return h + ' h ago';
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const CARD_CSS =
  '.sr-card{position:fixed;left:50%;bottom:24px;transform:translate(-50%,16px);opacity:0;z-index:400;width:min(560px,calc(100vw - 32px));' +
  'background:#fff;border:1px solid #bfe9ee;border-radius:18px;box-shadow:0 24px 60px rgba(10,38,71,.22);padding:18px 20px;display:grid;' +
  'grid-template-columns:44px 1fr;gap:4px 14px;font-family:inherit;transition:.25s}' +
  '.sr-card.in{opacity:1;transform:translate(-50%,0)}' +
  '.sr-ico{grid-row:1/4;width:44px;height:44px;border-radius:12px;background:#eefbfc;color:#0fa6b6;display:grid;place-items:center}' +
  '.sr-ico svg{width:22px;height:22px}' +
  '.sr-card b{color:#0a2647;font-size:16px}.sr-card p{margin:0;color:#33465c;font-size:14px;line-height:1.4}' +
  '.sr-card small{color:#8a99ab;font-size:12.5px}' +
  '.sr-act{grid-column:2;display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}' +
  '.sr-act button{border-radius:999px;padding:10px 18px;font:inherit;font-weight:800;font-size:14px;cursor:pointer}' +
  '.sr-go{border:0;background:#17c3d4;color:#0a2647}.sr-new{border:1px solid #e3eaf1;background:#fff;color:#40526a}' +
  '.sr-x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:22px;line-height:1;color:#8a99ab;cursor:pointer}';

function Card({ saved, info, role, onNew, onGone }) {
  const [shown, setShown] = useState(false);
  const [closing, setClosing] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(r); }, []);
  const close = () => { setClosing(true); setTimeout(onGone, 260); };
  return (
    <div className={'sr-card' + (shown && !closing ? ' in' : '')} role="dialog" aria-label="Continue your case">
      <span className="sr-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 8v4l3 2" /></svg></span>
      <b>Continue where you left off?</b>
      <p>{info.title}<br />{info.step}</p>
      <small>Saved {when(saved.at)}. Your answers and notes come back with it.</small>
      <div className="sr-act">
        <button type="button" className="sr-go" onClick={() => {
          try {
            localStorage.setItem(WF, JSON.stringify(saved.state));
            localStorage.setItem(PANEL, 'sim');
            sessionStorage.setItem(AGAIN, role);
          } catch (e) { /* */ }
          window.location.reload();
        }}>Continue the case</button>
        <button type="button" className="sr-new" onClick={() => { onNew(); close(); }}>Start over</button>
      </div>
      <button type="button" className="sr-x" aria-label="Not now" onClick={close}>&times;</button>
    </div>
  );
}

export function useSimResume(role, wf = {}) {
  const W = useRef(wf); W.current = wf;
  const [offer, setOffer] = useState(null);
  const [styled, setStyled] = useState(false);   /* its <style> stayed once added */
  /* who it is was read once, when the page loaded (sim-resume.js): Log out does not stop the saving */
  const keyRef = useRef(null);
  if (!keyRef.current) { const me = currentUser(); if (me) keyRef.current = 'scc_simcase__' + role + '__' + me.id; }
  const KEY = keyRef.current;
  const S = useRef({ last: null, timer: null });

  function snapshot(now) {
    const w = W.current;
    if (!w.active || !w.active()) return;
    if (now && w.save) { try { w.save(); } catch (e) { /* */ } }
    const raw = localStorage.getItem(WF);
    if (!raw || raw === S.current.last) return;
    let state; try { state = JSON.parse(raw); } catch (e) { return; }
    if (!state || typeof state.caseIdx !== 'number' || state.caseIdx < 0) return;
    S.current.last = raw;
    try { localStorage.setItem(KEY, JSON.stringify({ state, at: Date.now() })); } catch (e) { /* */ }
    clearTimeout(S.current.timer);
    S.current.timer = setTimeout(() => db.simCase(role, state), now ? 0 : 1500);
  }
  function forget() {
    S.current.last = null;
    localStorage.removeItem(KEY);
    db.simCase(role, null);
  }

  useEffect(() => {
    if (!KEY) return undefined;
    const wasReload = reloaded();
    const later = () => setTimeout(snapshot, 0);
    const types = ['input', 'change', 'click', 'drop'];
    types.forEach((t) => document.addEventListener(t, later, true));
    const vis = () => { if (document.visibilityState === 'hidden') snapshot(true); };
    const hide = () => snapshot(true);
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', hide);
    const iv = setInterval(() => snapshot(true), 20000);
    let live = true;

    function start() {
      let asked = false;
      try { asked = sessionStorage.getItem(AGAIN) === role; sessionStorage.removeItem(AGAIN); } catch (e) { /* */ }
      const w = W.current;
      if (wasReload) {
        if (asked && w.restore && !(w.simOpen && w.simOpen())) setTimeout(() => W.current.restore(), 60);
        return;
      }
      const local = read(KEY);
      const fromDb = db.ready.then(() => db.simCaseSaved(role)).catch(() => null);
      fromDb.then((remote) => {
        if (!live) return;
        let saved = local;
        if (remote && (!saved || remote.at > saved.at + 2000)) {
          saved = remote;
          try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* */ }
        }
        if (!saved || !saved.state) return;
        if (!(saved.state.step > 0 || saved.state.maxStep > 0 || saved.state.caseState)) return;
        if (W.current.simOpen && W.current.simOpen()) return;
        setStyled(true); setOffer(saved);
      });
    }
    /* as the plain file: once the page has loaded */
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      live = false;
      types.forEach((t) => document.removeEventListener(t, later, true));
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('load', start);
      clearInterval(iv);
    };
  }, [role, KEY]);   // eslint-disable-line react-hooks/exhaustive-deps

  const describe = (st) => (W.current.describe ? W.current.describe(st) : { title: 'Your case', step: 'Step ' + ((st.step || 0) + 1) });
  const card = (
    <>
      {styled ? createPortal(<style>{CARD_CSS}</style>, document.head) : null}
      {offer ? <Card saved={offer} info={describe(offer.state)} role={role} onNew={forget} onGone={() => setOffer(null)} /> : null}
    </>
  );

  return {
    card,
    drop() { if (offer) setOffer(null); },
    /* "Restart case" clears the snapshot: forget it too */
    restarted() { if (!localStorage.getItem(WF)) forget(); },
    /* wfReset: forgotten only when the case was at its last step (finished) */
    reset(end) { if (!localStorage.getItem(WF) && end) forget(); },
    atLastStep() { const w = W.current; return !!(w.atLastStep && w.atLastStep()); }
  };
}
