/* ══════════════════════════════════════════════════════════
   The parts of a lesson the course player drives (course.js wireTasks,
   restore, paint; course-kit.js polls and drafts). The generated page
   markup (courses/*.gen.jsx) uses them in place of the plain elements;
   each one renders the same element, with the same attributes, plus the
   classes and controls course.js added.
   ══════════════════════════════════════════════════════════ */
import { Children, cloneElement, createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import * as db from '../../../lib/db.js';
import { CourseCtx, GateCtx, TaskCtx, SlotCtx, HandlersCtx, useCourse } from './ctx.js';

const cx = (...a) => a.filter(Boolean).join(' ') || undefined;
const LessonCtx = createContext(0);

/* ── a lesson: "on" when open, "quiz" on its checkpoint screen ── */
export function Lesson({ n, as: T = 'section', children, ...rest }) {
  const api = useCourse();
  const on = api.cur === n;
  return (
    <LessonCtx.Provider value={n}>
      <T {...rest} className={cx(rest.className, api.C.cleared[n] && 'cleared', on && 'on', on && api.C.quiz && 'quiz')}>{children}</T>
    </LessonCtx.Provider>
  );
}

/* ── read first, answer after (course.js twoSteps) ── */
export function Read({ gates: n, children }) {
  return (
    <div className="c-read">{children}<div className="c-step-end"><div><b>Checkpoint</b><span>
      {n === 0 ? 'Put what you just read into practice, in writing.' : (n === 1 ? 'One quick task' : n + ' quick tasks') + ' on what you just read. Retry as often as you need.'}
    </span></div><button className="c-btn primary" data-phase="quiz">Go to the checkpoint <span aria-hidden="true">&rarr;</span></button></div></div>
  );
}
export function Quiz({ title, children }) {
  const n = useContext(LessonCtx);
  return (
    <div className="c-quiz"><div className="c-qhead"><button className="c-back" data-phase="read"><span aria-hidden="true">&larr;</span> Back to the lesson</button>
      <div className="c-meta"><span>Checkpoint</span><span className="c-sep"></span><span>{title}</span></div></div>{children}
      <div className="c-step-end done"><div><b>Checkpoint complete</b><span>Well done. Your progress is saved.</span></div><Advance n={n} as="button" className="c-btn primary" data-advance="" /></div></div>
  );
}
export function Advance({ n, as: T = 'button', children, ...rest }) {
  const api = useCourse();
  const last = n === api.meta.length - 1;
  return <T {...rest}>{last ? 'Finish the training' : <>Next lesson <span aria-hidden="true">&rarr;</span></>}</T>;
}

/* ── a checkpoint task (.gate): choice, match, sort, or one the page drives ── */
export function Gate({ n, k, as: T = 'div', answers, children, ...rest }) {
  const api = useCourse();
  const id = api.meta[n].id;
  const type = rest['data-type'], answer = rest['data-answer'] || '';
  const passed = !!api.state.passed[id + ':' + k];
  const orders = useRef([]);
  const [ui, set] = useState(() => {
    const u = { fb: null, wrong: {}, right: null, all: false, lock: false, vals: {}, marks: {}, seq: null, listRight: false, sorted: false };
    if (!passed) return u;
    /* course.js restore(): a task passed before shows solved */
    if (type === 'choice') { u.right = answer.split(',')[0]; u.all = true; }
    if (type === 'match') { (answers || []).forEach((a, r) => { u.vals[r] = a; u.marks[r] = 'right'; }); u.lock = true; }
    if (type === 'sort') { u.sorted = true; u.listRight = true; u.lock = true; }
    return u;
  });
  const g = {
    n, k, type, answer, answers, ui, set, orders,
    ok: rest['data-ok'], bad: rest['data-bad'],
    pass(msg) { api.pass(n, k); if (msg) set((u) => ({ ...u, fb: { text: msg, cls: 'fb good' } })); },
    fail(msg) { api.fail(n, k); set((u) => ({ ...u, fb: { text: msg, cls: 'fb bad' } })); },
    check() {
      if (type === 'match') {
        const marks = {}; let ok = 0;
        (answers || []).forEach((a, r) => { const good = (ui.vals[r] || '') === a; marks[r] = good ? 'right' : 'wrong'; if (good) ok++; });
        if (ok === answers.length) { set((u) => ({ ...u, marks, lock: true })); g.pass(g.ok); }
        else { set((u) => ({ ...u, marks })); g.fail(ok + ' of ' + answers.length + ' correct. Fix the red ones and check again.'); }
      }
      if (type === 'sort') {
        const seq = ui.seq || orders.current.map((_, i) => i);
        if (seq.every((j, pos) => orders.current[j] === pos + 1)) { set((u) => ({ ...u, listRight: true, lock: true })); g.pass(g.ok); }
        else g.fail(g.bad || 'Not yet. Move the items and check again.');
      }
    }
  };
  return (
    <GateCtx.Provider value={g}>
      <T {...rest} className={cx(rest.className, passed && 'passed')}>{children}</T>
    </GateCtx.Provider>
  );
}

export function Choice({ as: T = 'button', children, ...rest }) {
  const g = useContext(GateCtx);
  const c = rest['data-choice'];
  function pick() {
    if (g.answer.split(',').indexOf(c) > -1) { g.set((u) => ({ ...u, all: true, right: c })); g.pass(g.ok); }
    else { g.set((u) => ({ ...u, wrong: { ...u.wrong, [c]: true } })); g.fail(g.bad || 'Not quite. Revisit the lesson, then try again.'); }
  }
  return <T {...rest} className={cx(rest.className, g.ui.wrong[c] && 'wrong', g.ui.right === c && 'right')} disabled={g.ui.all || !!g.ui.wrong[c]} onClick={pick}>{children}</T>;
}

const MatchCtx = createContext([]);
export function Match({ as: T = 'div', children, ...rest }) {
  return <MatchCtx.Provider value={(rest['data-options'] || '').split('|')}><T {...rest}>{children}</T></MatchCtx.Provider>;
}
export function MatchRow({ r, as: T = 'div', children, ...rest }) {
  const g = useContext(GateCtx), opts = useContext(MatchCtx);
  return (
    <T {...rest} className={cx(rest.className, g.ui.marks[r])}>{children}<select aria-label="Choose" value={g.ui.vals[r] || ''} disabled={g.ui.lock}
      onChange={(e) => { const v = e.target.value; g.set((u) => ({ ...u, vals: { ...u.vals, [r]: v }, marks: { ...u.marks, [r]: null } })); }}>
      <option value="">Choose</option>{opts.map((o, i) => <option key={i}>{o}</option>)}</select></T>
  );
}

export function Sort({ as: T = 'ol', children, ...rest }) {
  const g = useContext(GateCtx);
  const items = Children.toArray(children);
  g.orders.current = items.map((x) => +x.props['data-order']);
  const natural = items.map((_, i) => i);
  const seq = g.ui.seq || (g.ui.sorted ? natural.slice().sort((a, b) => g.orders.current[a] - g.orders.current[b]) : natural);
  function move(pos, dir) {
    if (g.ui.lock) return;
    const s = seq.slice(), to = pos + dir;
    if (to < 0 || to >= s.length) return;
    [s[pos], s[to]] = [s[to], s[pos]];
    g.set((u) => ({ ...u, seq: s, fb: u.fb ? { ...u.fb, text: '' } : null }));
  }
  return <T {...rest} className={cx(rest.className, g.ui.listRight && 'right')}>{seq.map((j, pos) => cloneElement(items[j], { pos, count: items.length, move }))}</T>;
}
export function SortItem({ as: T = 'li', pos, count, move, children, ...rest }) {
  const g = useContext(GateCtx);
  delete rest.i;
  return (
    <T {...rest}>{children}<button className="mv" data-dir="-1" aria-label="Move up" disabled={g.ui.lock || pos === 0} onClick={() => move(pos, -1)}>&#8593;</button>
      <button className="mv" data-dir="1" aria-label="Move down" disabled={g.ui.lock || pos === count - 1} onClick={() => move(pos, 1)}>&#8595;</button></T>
  );
}
export function Check({ as: T = 'button', children, ...rest }) {
  const g = useContext(GateCtx);
  return <T {...rest} disabled={g.ui.lock} onClick={() => g.check()}>{children}</T>;
}
export function Fb({ as: T = 'p', children, ...rest }) {
  const g = useContext(GateCtx);
  const fb = g && g.ui.fb;
  return <T {...rest} className={fb ? fb.cls : rest.className}>{fb ? fb.text : children}</T>;
}

/* ── "n of m done" on a checkpoint ── */
export function CpState({ n, ks, as: T = 'span', children, ...rest }) {
  const api = useCourse();
  const id = api.meta[n].id;
  const done = ks.filter((k) => api.state.passed[id + ':' + k]).length;
  return <T {...rest}>{ks.length ? done + ' of ' + ks.length + ' done' : ''}</T>;
}

/* ── a shortcut to a lesson, locked until that lesson opens ── */
export function Jump({ as: T = 'button', children, ...rest }) {
  const api = useCourse();
  const k = api.meta.findIndex((l) => l.id === rest['data-jump']);
  const lk = k > -1 && !api.unlocked(k);
  return <T {...rest} className={cx(rest.className, lk && 'locked')} aria-disabled={String(lk)}>{children}</T>;
}

/* ── course-kit: a question with no right answer ── */
export function Poll({ n, p, as: T = 'div', children, ...rest }) {
  const api = useCourse();
  const pid = 'poll:' + api.meta[n].id + ':' + p;
  const [picked, setPicked] = useState(() => (api.C.drafts[pid] != null ? api.C.drafts[pid] : null));
  const why = rest['data-why'] || '';
  const g = {
    ui: { fb: picked != null ? { text: why, cls: 'fb good' } : null },
    picked,
    pick(i) {
      setPicked(i); api.C.drafts[pid] = i; api.persistDrafts();
      db.pollAnswer(api.opts.id || api.opts.store, api.meta[n].id, 0, i);
    }
  };
  return <GateCtx.Provider value={g}><T {...rest}>{children}</T></GateCtx.Provider>;
}
export function PollChoice({ i, as: T = 'button', children, ...rest }) {
  const g = useContext(GateCtx);
  return <T {...rest} className={cx(rest.className, g.picked === i && 'picked')} onClick={() => g.pick(i)}>{children}</T>;
}

/* ── course-kit: written practice, saved as you type ── */
let draftTimer = null;
export function Task({ as: T = 'div', children, ...rest }) {
  const [saved, setSaved] = useState(false);
  return <TaskCtx.Provider value={setSaved}><T {...rest} className={cx(rest.className, saved && 'saved')}>{children}</T></TaskCtx.Provider>;
}
export function Draft({ defaultValue, ...rest }) {
  const api = useCourse();
  const setSaved = useContext(TaskCtx);
  const id = rest['data-draft'];
  const have = api.C.drafts[id];
  useLayoutEffect(() => { if (have && setSaved) setSaved(true); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  function input(e) {
    const v = e.target.value;
    api.C.drafts[id] = v;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      api.persistDrafts(); if (setSaved) setSaved(!!v.trim());
      db.draft(id, v);
    }, 400);
  }
  /* what the box starts with, kept as it was (the plain page never rewrote it while typing) */
  const [initial] = useState(() => have || defaultValue);
  return <textarea {...rest} defaultValue={initial} onChange={input}></textarea>;
}

/* ── the outline button course.js put first in the top bar ── */
export function OutlineBtn() {
  const api = useCourse();
  const { C } = api;
  return (
    <button className="scbar-act icon c-outline-btn" id="cOutlineBtn" aria-label="Course outline" aria-expanded={String(C.obExpanded)}
      onClick={() => { C.nav = !C.nav; C.obExpanded = C.nav; api.render(); }}>&#9776;</button>
  );
}

/* ── a part the page draws itself: its props and content come from the page ── */
/* what the page gives a slot: props and content, or a function of the element's own props
   (one name for many elements: filter tabs, say) */
function slotProps(o, rest) { return (typeof o === 'function' ? o(rest) : o) || {}; }
export function Slot({ name, as: T = 'div', children, ...rest }) {
  const over = slotProps(useContext(SlotCtx)[name], rest);
  const { children: kids, ...props } = over;
  return <T {...rest} {...props}>{'children' in over ? kids : children}</T>;
}
/* the page's own functions, for the handlers its markup had inline (onclick="…") */
export function useHandlers() { return useContext(HandlersCtx); }
/* the content of a part the player drives (a gate the page answers itself) */
export function Fill({ name, children }) {
  const over = useContext(SlotCtx)[name];
  return over && 'children' in over ? over.children : children;
}
/* an element that switches a class when clicked: "on" for a flip card; or, with trigger,
   when a direct child matching trigger is clicked (an accordion's header). The class
   starts as the markup has it. slot: the page may add props too (see Slot). */
export function Toggle({ as: T = 'button', cls = 'on', trigger = null, slot = null, children, ...rest }) {
  const base = (rest.className || '').split(' ').filter((c) => c && c !== cls);
  const [on, set] = useState(() => (rest.className || '').split(' ').includes(cls));
  const over = slotProps(useContext(SlotCtx)[slot], rest);
  function click(e) {
    if (trigger) { const t = e.target.closest(trigger); if (!t || t.parentNode !== e.currentTarget) return; }
    set((x) => !x);
  }
  return <T {...rest} {...over} className={cx(...base, on && cls)} onClick={click}>{children}</T>;
}

export { CourseCtx };
