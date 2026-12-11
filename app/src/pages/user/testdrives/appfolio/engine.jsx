/* ══════════════════════════════════════════════════════════
   The shared lesson / walkthrough engine as AppFolio uses it (was
   assets/js/sim-engine.js, SimEngine). Same functions, same names and the
   same timing; what it drew with innerHTML is React here:

   - the toasts (simToast) are a list in the toast host,
   - the document modal (simViewDoc / simCloseDoc) is state,
   - the walkthrough card's body (simWalkSetTipBody) is the JSX of the moment
     it was set, drawn again only when it is set again.

   The spotlight and the card are placed by measuring the page, as before, by
   writing their position straight onto the two elements (like the tour in
   ../Tour.jsx); the classes the engine switched on them (open, on,
   pass-through) are switched the same way, at the same moments.
   Parts of the plain engine AppFolio never calls (its own lesson detail page,
   the Continue button helper, the retry card) are left out.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useState } from 'react';
import { flushSync } from 'react-dom';
import { V, redraw } from './bus.js';
import { afMark, afExitLesson } from './app.jsx';
import { AF_COMPOSE_ITEMS } from './data.js';

const global = window;

/* ---------- config ---------- */
let cfg = null;
const DEFAULTS = {
  lockMode: 'sequential',
  onWalkStart: function () {},
  lessonEverComplete: function () { return false; },
  noteLessonComplete: function () {},
  resetLesson: null,
  lessons: [],
  store: function () { return {}; },
  save: function () { },
  render: function () { },
  navigate: function () { },
  stepDone: function () { return false; },
  stepLabel: function (step) { return step.type || ''; },
  stepStatus: function (step) { return simLessonStepDone(step) ? 'good' : 'pending'; },
  goHome: function () { },
  showLesson: function () { },
  selfFeedbackTypes: ['decide', 'verify', 'reconcile', 'compose'],
  feedbackSelector: '.sim-feedback',
  beforeStep: function () { },
  btnClass: 'sim-btn'
};
function get(key) { return (cfg && cfg[key] !== undefined) ? cfg[key] : DEFAULTS[key]; }
function lessons() { return get('lessons') || []; }

/* ---------- escaping (kept for the few strings still built as text) ---------- */
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
  });
}
export function escAttr(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ---------- non-blocking toast ---------- */
let toasts = [];
let toastSeq = 0;
let hostOn = false;   /* the toast host is on the page */
export function simToast(msg, opts) {
  if (!hostOn) return;
  const t = { id: ++toastSeq, cls: 'sim-toast' + (opts && opts.tone ? ' ' + opts.tone : ''), text: String(msg), show: false };
  toasts = toasts.concat([t]);
  redraw('toast');
  requestAnimationFrame(function () { t.show = true; redraw('toast'); });
  const duration = (opts && opts.duration) || 3200;
  setTimeout(function () {
    t.show = false; redraw('toast');
    setTimeout(function () { toasts = toasts.filter(function (x) { return x !== t; }); redraw('toast'); }, 250);
  }, duration);
}

/* ---------- document modal ---------- */
const DOC_HINT_FIRST = '📖 Read the document to verify the information. When finished, click "Done Reading".';
let doc = { open: false, src: undefined, title: 'Document', hint: DOC_HINT_FIRST };
export function simViewDoc(file, title, hint) {
  if (!hostOn) return;
  const sep = file.indexOf('?') === -1 ? '?' : '&';
  doc = {
    open: true,
    src: file + sep + '_t=' + Date.now(),
    title: title || 'Document',
    hint: hint || '📖 Review the document details. When finished, click "Done Reading" to return to the exercise.'
  };
  redraw('doc');
}
export function simCloseDoc() {
  doc = Object.assign({}, doc, { open: false, src: 'about:blank' });
  redraw('doc');
  get('render')();
  const step = simWalkActive() ? simWalkCurrentStep() : null;
  if (step) {
    simWalkRenderTip(step, false);
    simWalkPosition(step, { scrollIntoView: true });
  }
}
function simDocOpen() { return !!doc.open; }

/* ---------- lesson gating (always derived, never stored) ---------- */
function simLessonStepDone(step) { return !!get('stepDone')(step); }
function simLessonProgress(lesson) {
  const total = lesson.steps.length;
  const done = lesson.steps.filter(simLessonStepDone).length;
  const complete = total > 0 && done === total;
  if (complete) get('noteLessonComplete')(lesson.id);
  return { done: done, total: total, complete: complete };
}
function simLessonState(index) {
  const all = lessons();
  const mode = get('lockMode') || 'sequential';
  const lesson = all[index];
  const isComplete = simLessonProgress(lesson).complete || get('lessonEverComplete')(lesson.id);
  if (mode === 'all-open') return isComplete ? 'done' : 'unlocked';
  if (index === 0) return isComplete ? 'done' : 'unlocked';
  const prev = all[index - 1];
  if (!simLessonProgress(prev).complete && !get('lessonEverComplete')(prev.id)) return 'locked';
  return isComplete ? 'done' : 'unlocked';
}
function simFindLesson(id) {
  if (id && typeof id === 'object') id = id.id;
  const all = lessons();
  for (let i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}
const STEP_STATUS_LABEL = { good: 'Done', bad: 'Try again', pending: 'Not yet', done: 'Done', todo: 'Not yet', complete: 'Done' };

function simOpenLesson(id) {
  const all = lessons();
  let idx = -1;
  for (let i = 0; i < all.length; i++) if (all[i].id === id) { idx = i; break; }
  if (idx === -1 || simLessonState(idx) === 'locked') return;
  get('showLesson')(id);
}
function simLessonStepGo(lessonId, stepIndex) {
  const l = simFindLesson(lessonId);
  if (!l) return;
  get('navigate')(l.steps[stepIndex]);
}
function simLessonContinue(lessonId, stepIndex) {
  const l = simFindLesson(lessonId);
  if (!l) return;
  const isLastStep = stepIndex >= l.steps.length - 1;
  if (isLastStep) {
    if (walk && walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
    walk = null;
    const w = document.getElementById('simWalk');
    if (w) w.classList.remove('open');
    const h = document.getElementById('simWalkHighlight');
    if (h) h.classList.remove('on');
    get('noteLessonComplete')(l.id);
    simToast('🎉 Lesson ' + l.number + ' complete!', { tone: 'good' });
    afExitLesson();
    return;
  }
  if (walk && walk.lessonId === lessonId && walk.stepIndex === stepIndex) {
    simWalkSkipWait();
    return;
  }
  const next = l.steps[stepIndex + 1];
  if (next) get('navigate')(next);
  else get('goHome')();
}

/* ============================================================================
   Interactive lesson walkthrough
   ============================================================================ */
let walk = null; // { lessonId, stepIndex, tourIndex, stepDoneFired, doneTimer }
let tipBody = null;   /* what the card shows, as last set */

export function simWalkStart(lessonId) {
  const l = simFindLesson(lessonId);
  if (!l || !l.steps.every(function (s) { return s.walk; })) return;
  if (get('onWalkStart')) get('onWalkStart')(lessonId);
  walk = { lessonId: lessonId, stepIndex: 0, maxStepIndex: 0, tourIndex: null, stepDoneFired: false, isComplete: false };
  simWalkShowCurrent();
}
function simWalkCurrentLesson() { return walk ? simFindLesson(walk.lessonId) : null; }
function simWalkCurrentStep() {
  const l = simWalkCurrentLesson();
  return l ? l.steps[walk.stepIndex] : null;
}
function simWalkActive() { return !!walk; }
function simWalkShowCurrent() {
  document.getElementById('simWalk').classList.add('open');
  walk.tourIndex = null;
  walk.stepDoneFired = false;
  get('beforeStep')();
  const step = simWalkCurrentStep();
  if (!step) { simWalkShowComplete(); return; }
  if (step.walk.setup) step.walk.setup();
  else if (get('render')) get('render')();
  if (step.walk.skipClick) simWalkRenderSkipClick(step); else simWalkRenderTip(step, false);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      simWalkPosition(step, { scrollIntoView: true });
      simWalkFlashActiveTab();
    });
  });
}
function simWalkFlashActiveTab() {
  document.querySelectorAll('.qz-nav-item.active, .qz-subtabs span.active, .qz-otab.active').forEach(function (el) {
    el.classList.remove('tab-flash');
    void el.offsetWidth;
    el.classList.add('tab-flash');
    el.addEventListener('animationend', function handler() {
      el.classList.remove('tab-flash');
      el.removeEventListener('animationend', handler);
    });
  });
}
function simWalkCanAdvance(step) {
  if (!walk || !step) return false;
  if (step.walk && step.walk.skipClick) return true;
  const maxIdx = (walk.maxStepIndex != null) ? walk.maxStepIndex : walk.stepIndex;
  if (walk.stepIndex < maxIdx) return true;
  if (walk.stepDoneFired) return true;
  if (simLessonStepDone(step)) return true;
  return false;
}

/* the stepper and the exit link under every card (built when the card is set, as the HTML was) */
function stepperBar(l, next) {
  const hasPrev = walk.stepIndex > 0;
  return (
    <>
      <div className="sim-walk-stepper-bar">
        <button type="button" className={'sim-walk-step-btn prev' + (!hasPrev ? ' disabled' : '')} onClick={simWalkBack} disabled={!hasPrev} aria-label="Previous step" title="Previous step">&larr;</button>
        <span className="sim-walk-step-indicator">{'Step ' + (walk.stepIndex + 1) + ' of ' + l.steps.length}</span>
        {next}
      </div>
      <div className="sim-walk-exit"><span onClick={() => simWalkExit()}>Exit walkthrough</span></div>
    </>
  );
}
const NextStep = ({ onClick }) => <button type="button" className="sim-walk-step-btn next" onClick={onClick} aria-label="Next step" title="Next step">Next Step &rarr;</button>;
const FinishStep = ({ onClick }) => <button type="button" className="sim-walk-step-btn next finish" onClick={onClick} aria-label="Finish lesson" title="Finish lesson">Finish Lesson &#10003;</button>;

function simWalkRenderSkipClick(step) {
  const l = simWalkCurrentLesson();
  if (!l) return;
  const text = typeof step.walk.text === 'function' ? step.walk.text() : step.walk.text;
  const hasNext = walk.stepIndex < l.steps.length - 1;
  const next = hasNext ? <NextStep onClick={simWalkRunNextAction} /> : <FinishStep onClick={simWalkRunNextAction} />;
  simWalkSetTipBody(<><b>{'Lesson ' + l.number + ' · Step ' + (walk.stepIndex + 1) + ' of ' + l.steps.length}</b><p>{text}</p>{stepperBar(l, next)}</>);
}
function simWalkRunNextAction() {
  const step = simWalkCurrentStep();
  if (!step) return;
  if (step.walk.nextAction) step.walk.nextAction();
  else simWalkAdvance();
}
function simWalkDots(isComplete) {
  const l = simWalkCurrentLesson();
  if (!l) return null;
  const completed = isComplete || (walk && walk.isComplete);
  const maxIdx = (walk && walk.maxStepIndex != null) ? walk.maxStepIndex : (walk ? walk.stepIndex : 0);
  return (
    <div className="sim-walk-dots">
      {l.steps.map(function (s, i) {
        const isCurrent = !completed && (i === walk.stepIndex);
        const isDone = completed || simLessonStepDone(s);
        const cls = isCurrent ? 'current' : (isDone ? 'done' : '');
        const canJump = !completed && ((i <= maxIdx || isDone) && !isCurrent);
        const className = 'sim-walk-dot ' + cls + (canJump ? ' clickable' : ' locked');
        return canJump
          ? <button key={i} type="button" className={className} onClick={() => simWalkJumpTo(i)} title={'Go to Step ' + (i + 1)}>{i + 1}</button>
          : <button key={i} type="button" className={className} disabled title={'Step ' + (i + 1) + (isDone ? ' (Completed)' : ' (Locked until previous steps are completed)')}>{i + 1}</button>;
      })}
    </div>
  );
}
function simWalkSetTipBody(body, isComplete) {
  tipBody = <>{simWalkDots(isComplete)}{body}</>;
  redraw('walk');
}

/* the worked example under a step: shown and hidden in place */
function WalkExample({ text }) {
  const [shown, setShown] = useState(false);
  const toggle = () => {
    flushSync(() => setShown((s) => !s));
    const step = simWalkCurrentStep();
    if (step) simWalkPosition(step);
  };
  return (
    <>
      <button type="button" className="sim-walk-example-toggle" id="simWalkExampleToggle" onClick={toggle}>{shown ? 'Hide example' : 'See example →'}</button>
      <div className="sim-walk-example" id="simWalkExampleBox" style={{ display: shown ? 'block' : 'none' }}>{text}</div>
    </>
  );
}

function simWalkRenderTip(step) {
  const l = simWalkCurrentLesson();
  if (!l) return;
  const text = typeof step.walk.text === 'function' ? step.walk.text() : step.walk.text;
  let ex = typeof step.walk.example === 'function' ? step.walk.example() : step.walk.example;
  if (!ex && step.composeId) {
    const foundCmp = AF_COMPOSE_ITEMS.find(function (x) { return x.id === step.composeId; });
    if (foundCmp && foundCmp.example) ex = foundCmp.example;
  }
  const hasNext = walk.stepIndex < l.steps.length - 1;
  const canNext = simWalkCanAdvance(step);

  let next;
  if (hasNext) {
    next = canNext
      ? <NextStep onClick={simWalkAdvance} />
      : <button type="button" className="sim-walk-step-btn next disabled" disabled aria-label="Next step" title="Complete this action in DocuSign to continue">Next Step &rarr;</button>;
  } else {
    next = canNext
      ? <FinishStep onClick={simWalkShowComplete} />
      : <button type="button" className="sim-walk-step-btn next finish disabled" disabled aria-label="Finish lesson" title="Complete this action in DocuSign to finish the lesson">Finish Lesson &#10003;</button>;
  }
  simWalkSetTipBody(
    <>
      <b>{'Lesson ' + l.number + ' · Step ' + (walk.stepIndex + 1) + ' of ' + l.steps.length}{canNext ? <>{' '}<span className="sim-step-badge done">&#10003; Done</span></> : null}</b>
      <p>{text}</p>
      {ex ? <WalkExample text={ex} /> : null}
      {stepperBar(l, next)}
    </>
  );
}
function simWalkStepDone() {
  const step = simWalkCurrentStep();
  if (!step) return;
  if (walk.stepDoneFired) return;
  walk.stepDoneFired = true;
  if (walk.maxStepIndex == null || walk.stepIndex + 1 > walk.maxStepIndex) {
    walk.maxStepIndex = walk.stepIndex + 1;
  }
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }

  if (step.walk && step.walk.tour && step.walk.tour.length) {
    walk.tourIndex = 0;
    simWalkShowTourStop();
    return;
  }
  if (step.walk && step.walk.pauseText) {
    simWalkShowPause(step);
    return;
  }
  simWalkRenderTip(step);
  if (step.type === 'do' && (!step.walk || !step.walk.pauseText)) {
    walk.doneTimer = setTimeout(function () {
      walk.doneTimer = null;
      simWalkAdvance();
    }, 500);
  }
}
function simWalkShowPause(step) {
  const l = simWalkCurrentLesson();
  if (!l) return;
  const pauseText = typeof step.walk.pauseText === 'function' ? step.walk.pauseText() : step.walk.pauseText;
  const hasNext = walk.stepIndex < l.steps.length - 1;
  const next = hasNext ? <NextStep onClick={simWalkAdvance} /> : <FinishStep onClick={simWalkShowComplete} />;
  simWalkSetTipBody(<><b>{'✓ Great! Lesson ' + l.number + ' · Step ' + (walk.stepIndex + 1) + ' of ' + l.steps.length}</b><p>{pauseText}</p>{stepperBar(l, next)}</>);
  const pt = step.walk.pauseTarget || step.walk.target;
  if (pt) simWalkPosition({ walk: { target: pt } });
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
}
function simWalkShowTourStop() {
  const step = simWalkCurrentStep();
  const stops = step.walk.tour;
  const stop = stops[walk.tourIndex];
  const isLast = walk.tourIndex === stops.length - 1;
  const text = typeof stop.text === 'function' ? stop.text() : stop.text;
  simWalkSetTipBody(
    <>
      <b>{(walk.tourIndex + 1) + ' of ' + stops.length}</b><p>{text}</p>
      <button className={get('btnClass') + ' primary sim-walk-next'} onClick={simWalkTourNext}>{(isLast ? 'Continue' : 'Next') + ' →'}</button>
      <div className="sim-walk-exit" onClick={() => simWalkExit()}>Exit walkthrough</div>
    </>
  );
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { simWalkPosition({ walk: { target: stop.target } }, { scrollIntoView: true }); });
  });
}
function simWalkTourNext() {
  const step = simWalkCurrentStep();
  const stops = step.walk.tour;
  if (walk.tourIndex < stops.length - 1) {
    walk.tourIndex++;
    simWalkShowTourStop();
  } else {
    walk.tourIndex = null;
    simWalkAdvance();
  }
}
export function simWalkAdvance() {
  if (!walk) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  const step = simWalkCurrentStep();
  if (!simWalkCanAdvance(step)) return;
  walk.stepIndex++;
  if (walk.maxStepIndex == null || walk.stepIndex > walk.maxStepIndex) {
    walk.maxStepIndex = walk.stepIndex;
  }
  simWalkShowCurrent();
}
export function simWalkBack() {
  if (!walk || walk.stepIndex <= 0) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  walk.stepIndex--;
  simWalkShowCurrent();
}
export function simWalkJumpTo(index) {
  if (!walk) return;
  const l = simWalkCurrentLesson();
  if (!l || index < 0 || index >= l.steps.length) return;
  const maxIdx = (walk.maxStepIndex != null) ? walk.maxStepIndex : walk.stepIndex;
  const isDone = simLessonStepDone(l.steps[index]);
  if (index > maxIdx && !isDone) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  walk.stepIndex = index;
  simWalkShowCurrent();
}
function simWalkSkipWait() {
  if (!walk) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  simWalkAdvance();
}
function simWalkResolveTarget(target) {
  let t = typeof target === 'function' ? target() : target;
  if (!t) return null;
  if (typeof t === 'string') t = document.querySelector(t);
  if (!t || !t.getBoundingClientRect) return null;
  const rect = t.getBoundingClientRect();
  const isVisible = (rect.width > 0 || rect.height > 0) || (t.offsetParent !== null);
  return isVisible ? t : null;
}
function simScrollBehavior() {
  return (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth';
}
function simWalkPosition(step, opts) {
  const highlight = document.getElementById('simWalkHighlight');
  const tip = document.getElementById('simWalkTip');
  if (!highlight || !tip) return;
  const el = simDocOpen() ? null : simWalkResolveTarget(step.walk.target);
  if (el && step.walk.skipClick && 'disabled' in el) el.disabled = true;
  if (el && opts && opts.scrollIntoView && document.activeElement !== el) {
    const rBox = el.getBoundingClientRect();
    const inView = rBox.top >= 20 && rBox.bottom <= (global.innerHeight || document.documentElement.clientHeight) - 20;
    if (!inView) {
      el.scrollIntoView({ block: 'center', behavior: simScrollBehavior() });
      simWalkTrackScroll(step, el);
    }
  }
  const rect = el ? el.getBoundingClientRect() : null;
  tip.style.transform = 'none';
  if (!rect) {
    highlight.classList.remove('on');
    tip.classList.remove('pass-through');
    const m = 18;
    tip.style.top = 'auto';
    tip.style.bottom = m + 'px';
    tip.style.left = (global.innerWidth - 300 - m) + 'px';
    return;
  }
  tip.style.bottom = 'auto';
  const pad = 8;
  const wasHidden = !highlight.classList.contains('on');
  if (wasHidden) highlight.style.transition = 'none';
  highlight.style.top = (rect.top - pad) + 'px';
  highlight.style.left = (rect.left - pad) + 'px';
  highlight.style.width = (rect.width + pad * 2) + 'px';
  highlight.style.height = (rect.height + pad * 2) + 'px';
  if (wasHidden) {
    void highlight.offsetWidth;
    highlight.style.transition = '';
  }
  highlight.classList.add('on');

  const tipW = 300, tipH = tip.offsetHeight || 140, margin = 14;
  const left = Math.min(Math.max(margin, rect.left), global.innerWidth - tipW - margin);
  const below = rect.bottom + pad + margin;
  const above = rect.top - pad - margin - tipH;
  const candidates = [
    { top: below, left: left },
    { top: above, left: left },
    { top: Math.max(margin, rect.top), left: rect.right + pad + margin },
    { top: Math.max(margin, rect.top), left: rect.left - pad - margin - tipW },
    { top: global.innerHeight - tipH - margin, left: global.innerWidth - tipW - margin },
    { top: margin, left: global.innerWidth - tipW - margin },
    { top: global.innerHeight - tipH - margin, left: margin },
    { top: margin, left: margin }
  ];
  let chosen = null, firstOnscreen = null;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.top < margin || c.top + tipH > global.innerHeight - margin) continue;
    if (c.left < margin || c.left + tipW > global.innerWidth - margin) continue;
    if (!firstOnscreen) firstOnscreen = c;
    if (!simTipCoversControl(c, tipW, tipH, el)) { chosen = c; break; }
  }
  tip.classList.toggle('pass-through', !chosen);
  if (!chosen) chosen = firstOnscreen || { top: Math.max(margin, below), left: left };
  tip.style.top = chosen.top + 'px';
  tip.style.left = chosen.left + 'px';
}
function simTipCoversControl(pos, w, h, targetEl) {
  const controls = document.querySelectorAll('#simWalk ~ * button, button, a[href], select');
  for (let i = 0; i < controls.length; i++) {
    const c = controls[i];
    if (c.disabled || (targetEl && (c === targetEl || targetEl.contains(c)))) continue;
    if (c.closest && c.closest('#simWalkTip')) continue;
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.bottom < 0 || r.top > global.innerHeight) continue;
    const overlaps = !(r.right < pos.left || r.left > pos.left + w || r.bottom < pos.top || r.top > pos.top + h);
    if (overlaps) return true;
  }
  return false;
}
function simWalkShowComplete() {
  let l = simWalkCurrentLesson();
  if (!l && walk && walk.lessonId) l = simFindLesson(walk.lessonId);
  if (!l && cfg && cfg.currentLessonId) l = simFindLesson(cfg.currentLessonId());

  if (walk) {
    walk.isComplete = true;
    if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  }
  if (l && get('noteLessonComplete')) get('noteLessonComplete')(l.id);
  if (get('save')) get('save')();

  const highlight = document.getElementById('simWalkHighlight');
  if (highlight) highlight.classList.remove('on');
  const tip = document.getElementById('simWalkTip');
  if (tip) {
    tip.classList.remove('pass-through');
    tip.style.top = '50%';
    tip.style.bottom = 'auto';
    tip.style.left = '50%';
    tip.style.right = 'auto';
    tip.style.transform = 'translate(-50%,-50%)';
    tip.style.zIndex = '100000';
  }
  const numStr = l ? (' ' + l.number) : '';
  simWalkSetTipBody(
    <>
      <b>{'🎉 Lesson' + numStr + ' complete!'}</b>
      <p style={{ margin: '10px 0 16px', lineHeight: 1.6 }}>Great work, you finished every step.</p>
      <button type="button" className={get('btnClass') + ' primary sim-walk-next'} onClick={simWalkBackToLessons} style={{ width: '100%', fontWeight: 600, padding: '8px 16px' }}>Back to Lessons &rarr;</button>
    </>, true);
}
function simWalkBackToLessons() {
  let l = simWalkCurrentLesson();
  if (!l && walk && walk.lessonId) l = simFindLesson(walk.lessonId);
  walk = null;
  const w = document.getElementById('simWalk');
  if (w) w.classList.remove('open');
  const h = document.getElementById('simWalkHighlight');
  if (h) h.classList.remove('on');
  get('beforeStep')();
  if (l && get('noteLessonComplete')) get('noteLessonComplete')(l.id);
  if (get('save')) get('save')();
  afExitLesson();
}
export function simWalkExit(silent) {
  const l = simWalkCurrentLesson();
  walk = null;
  const w = document.getElementById('simWalk');
  if (w) w.classList.remove('open');
  get('beforeStep')();
  if (!silent) {
    if (l) get('showLesson')(l.id);
    else get('render')();
  }
}
let walkScrollRAF = null;
function simWalkTrackScroll(step, el) {
  if (walkScrollRAF) cancelAnimationFrame(walkScrollRAF);
  const owner = simWalkCurrentStep();
  let lastTop = null, stable = 0;
  const started = Date.now();
  const tick = function () {
    walkScrollRAF = null;
    if (!walk || simWalkCurrentStep() !== owner) return;
    const top = el.getBoundingClientRect().top;
    stable = (lastTop !== null && Math.abs(top - lastTop) < 0.5) ? stable + 1 : 0;
    lastTop = top;
    simWalkPosition(step);
    if (stable < 3 && Date.now() - started < 700) walkScrollRAF = requestAnimationFrame(tick);
  };
  walkScrollRAF = requestAnimationFrame(tick);
}
function simWalkReposition() {
  if (!walk || walk.isComplete) return;
  const step = simWalkCurrentStep();
  if (!step) return;
  if (walk.tourIndex != null && step.walk.tour) {
    const stop = step.walk.tour[walk.tourIndex];
    if (stop) simWalkPosition({ walk: { target: stop.target } });
    return;
  }
  simWalkPosition(step);
}

/* ---------- init ----------
   The configuration is taken at once; the page's listeners are added by
   listen() once the engine's markup is on the page, and taken off again when
   the page goes away. */
function init(options) {
  cfg = Object.assign({}, DEFAULTS, options || {});
  return SimEngine;
}
function onClickCapture(e) {
  requestAnimationFrame(simWalkReposition);
  if (simWalkActive()) {
    const step = simWalkCurrentStep();
    if (step && step.type === 'do' && step.walk && step.walk.target) {
      const sel = typeof step.walk.target === 'function' ? null : step.walk.target;
      if (sel && typeof sel === 'string') {
        try {
          if (e.target && e.target.closest && e.target.closest(sel)) {
            if (step.checklistId) afMark(step.checklistId);
            else simWalkStepDone();
          }
        } catch (err) { /* as before */ }
      }
    }
  }
}
export function listen() {
  hostOn = true;
  global.addEventListener('resize', simWalkReposition);
  document.addEventListener('scroll', simWalkReposition, { capture: true, passive: true });
  document.addEventListener('click', onClickCapture, { capture: true, passive: true });
  return function () {
    hostOn = false;
    global.removeEventListener('resize', simWalkReposition);
    document.removeEventListener('scroll', simWalkReposition, { capture: true, passive: true });
    document.removeEventListener('click', onClickCapture, { capture: true, passive: true });
    if (walk && walk.doneTimer) clearTimeout(walk.doneTimer);
    walk = null; toasts = []; tipBody = null;
    doc = { open: false, src: undefined, title: 'Document', hint: DOC_HINT_FIRST };
  };
}

export const SimEngine = {
  init: init,
  esc: esc, escAttr: escAttr,
  toast: simToast, viewDoc: simViewDoc, closeDoc: simCloseDoc, docOpen: simDocOpen,
  findLesson: simFindLesson,
  stepDone: simLessonStepDone,
  progress: simLessonProgress,
  lessonState: simLessonState,
  openLesson: simOpenLesson,
  STEP_STATUS_LABEL: STEP_STATUS_LABEL,
  walkStart: simWalkStart,
  walkActive: simWalkActive,
  currentStep: simWalkCurrentStep,
  currentLesson: simWalkCurrentLesson,
  stepCompleted: simWalkStepDone,
  renderTip: simWalkRenderTip,
  position: simWalkPosition,
  reposition: simWalkReposition,
  exit: simWalkExit,
  showComplete: simWalkShowComplete,
  walkState: function () { return walk; },
  lessonContinue: simLessonContinue,
  lessonStepGo: simLessonStepGo
};

/* ---------- the engine's markup: toast host, document modal, walkthrough ---------- */
export function EngineMarkup() {
  return (
    <>
      <div className="sim-toast-host" id="simToastHost">
        {toasts.map((t) => <div key={t.id} className={t.cls + (t.show ? ' show' : '')}>{t.text}</div>)}
      </div>
      <div className={'sim-doc-modal' + (doc.open ? ' open' : '')} id="simDocModal" onClick={(e) => { if (e.target === e.currentTarget) simCloseDoc(); }}>
        {'  '}<div className="sim-doc-modal-card">
          {'    '}<div className="sim-doc-modal-head">
            {'      '}<div className="sim-doc-modal-meta">
              {'        '}<span className="sim-doc-modal-tag">Source Document</span>
              {'        '}<span id="simDocModalTitle" className="sim-doc-modal-title">{doc.title}</span>
              {'      '}</div>
            {'      '}<div className="sim-doc-modal-hint" id="simDocModalHint">{doc.hint}</div>
            {'      '}<div className="sim-doc-modal-actions">
              {'        '}<button type="button" className="sim-doc-modal-done-btn" onClick={simCloseDoc}>Done Reading &middot; Return to Exercise &rarr;</button>
              {'        '}<button type="button" className="sim-doc-modal-close" onClick={simCloseDoc} aria-label="Close">&times;</button>
              {'      '}</div>
            {'    '}</div>
          {'    '}<iframe id="simDocFrame" title="Document preview" src={doc.src}></iframe>
          {'  '}</div>
      </div>
      <div className="sim-walk" id="simWalk">
        {'  '}<div className="sim-walk-highlight" id="simWalkHighlight"></div>
        {'  '}<div className="sim-walk-tip" id="simWalkTip"><div id="simWalkTipBody"><WalkBody v={V.walk} /></div></div>
      </div>
    </>
  );
}
function WalkBody({ v }) { return <Fragment key={v}>{tipBody}</Fragment>; }
