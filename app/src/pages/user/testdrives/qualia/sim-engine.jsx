import { qzMark, qzExitLesson } from './qualia-app.jsx';
import { R, A, J, addLayer, setRegion, paint, useUi, flashTabs, Live, Region, T } from './ui.jsx';
/* The React copy of assets/js/sim-engine.js used by the Qualia test drive only. The plain
   file stays as it is for the other pages that load it (AppFolio, DocuSign); a change to the lesson
   engine has to be made in both. Markup is JSX drawn into regions (see ui.jsx) instead of
   innerHTML; the logic and the order of every step are the plain file's. */
/* ============================================================================
 sim-engine.js — shared lesson/walkthrough engine for the training simulators.

 Extracted from Quialia/qualia-app.js, where it was written first and proved out
 across 14 lessons. Nothing in here knows anything about title/escrow or about
 e-signature: it operates on a lesson array, a per-step `walk` block, and CSS
 selectors. Everything module-specific arrives through SimEngine.init().

 WHY A REGISTRY INSTEAD OF GLOBALS
 The original engine read QZ_LESSONS, qzStore, qzState and called qzRenderRoot()
 directly. That is fine with one consumer and impossible with two. Rather than
 parameterising every function, the module holds one config object and reads it
 through small accessors — call sites stay as readable as they were, and a second
 consumer costs one init() call instead of a fork.

 WHAT THE HOST MUST PROVIDE (see SimEngine.init below for the full contract):
   - the lesson data and a resolver for "is this step done?"
   - render/navigate callbacks, because only the host knows its own view layer
   - DOM: the overlay markup, a toast host, and the document modal (simMarkupHTML()
     returns all three so a host can inject them instead of hand-copying)

 NAMING: everything public is prefixed `sim`. Inline onclick handlers in generated
 HTML call the window-level aliases at the bottom of this file, because the markup
 is injected as strings and cannot close over module scope.
 ============================================================================ */

/* ---------- config ---------- */
var cfg = null;

/* Defaults keep the contract small: a host that has no search box to unlock, or no
   scrolling container other than the window, simply omits those hooks. */
var DEFAULTS = {
  lockMode: 'sequential', // 'sequential' | 'all-open'
  onWalkStart: function () {},
  /* Was this lesson ever finished, regardless of what its items say right now? Gating reads
     this, not live progress, so restarting a lesson to replay it can never re-lock the ones
     after it — and neither can a shared item being cleared by a different lesson's restart. */
  lessonEverComplete: function () { return false; },
  noteLessonComplete: function () {},
  /* Host-supplied: clears a lesson's own progress and undoes whatever world state its steps
     changed. Absent means the module does not offer restarting. */
  resetLesson: null,
  lessons: [],
  store: function () { return {}; },
  save: function () { },
  render: function () { },
  navigate: function () { },
  stepDone: function () { return false; },
  stepLabel: function (step) { return step.type || ''; },
  stepStatus: function (step) { return SimEngine.stepDone(step) ? 'good' : 'pending'; },
  goHome: function () { },
  showLesson: function () { },
  /* Types whose page renders its own explanation + "Continue" control. The walkthrough
     must NOT auto-advance past those, or the trainee is yanked away before reading it. */
  selfFeedbackTypes: ['decide', 'verify', 'reconcile', 'compose'],
  feedbackSelector: '.sim-feedback',
  /* Called at the start of every step, before setup(). Hosts use it to undo any
     per-step UI lockdown (Qualia disables its search box during one step). */
  beforeStep: function () { },
  btnClass: 'sim-btn'
};

function get(key) { return (cfg && cfg[key] !== undefined) ? cfg[key] : DEFAULTS[key]; }
function lessons() { return get('lessons') || []; }
function store() { return get('store')(); }

/* ---------- escaping ---------- */
/* esc() deliberately does NOT escape quotes: it is for text nodes, and leaving them
   alone keeps apostrophes readable in the generated markup. Anything interpolated
   into an ATTRIBUTE must use escAttr instead.
   NOTE: esc() escapes '&', so HTML entities written into lesson copy ("&mdash;")
   render literally. Use real Unicode characters in lesson text. */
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

/* ---------- non-blocking toast (replaces alert()) ---------- */
/* textContent, not innerHTML — so callers must NOT pre-escape the message, or the
   user sees a literal "&amp;". */
export function simToast(msg, opts) {
  if (!sim.mounted) return;
  var t = { key: ++sim.toastKey, cls: 'sim-toast' + (opts && opts.tone ? ' ' + opts.tone : ''), msg: String(msg), show: false };
  sim.toasts = sim.toasts.concat([t]);
  paint();
  requestAnimationFrame(function () { t.show = true; paint(); });
  var duration = (opts && opts.duration) || 3200;
  setTimeout(function () {
    t.show = false; paint();
    setTimeout(function () { sim.toasts = sim.toasts.filter(function (x) { return x !== t; }); paint(); }, 250);
  }, duration);
}

/* ---------- document modal ---------- */
/* srcdoc has to go before src is touched. Per the HTML spec an iframe that carries a
   srcdoc attribute navigates to that attribute and ignores src entirely, so a host that
   had previously written frame.srcdoc (the DocuSign module does exactly that for its
   generated documents) left every later viewDoc call painting the PREVIOUS document —
   library files, phishing samples and certificates all silently served stale content for
   the rest of the session. Clearing it first is what makes src authoritative again. */
export function simViewDoc(file, title, hint) {
  if (!sim.mounted) return;
  var sep = file.indexOf('?') === -1 ? '?' : '&';
  sim.doc.src = file + sep + '_t=' + Date.now();
  sim.doc.title = title || 'Document';
  sim.doc.hint = hint || '📖 Review the document details. When finished, click "Done Reading" to return to the exercise.';
  sim.doc.open = true;
  paint();
}
export function simCloseDoc() {
  /* (Qualia never writes the frame's srcdoc, which the shared engine also clears here) */
  if (sim.mounted) { sim.doc.open = false; sim.doc.src = 'about:blank'; paint(); }
  /* Closing the modal needs a full resync, not just a reposition. While it was open the
     step's target resolved to null and its text resolved to the "read it, then close it"
     variant, so repositioning alone leaves that stale sentence on screen next to a
     highlight that has moved on. Three things, in this order:
       1. render  — the host rebuilds the panel; measuring before this hits nodes that are
                    about to be replaced, which is what made the card look frozen.
       2. tip     — re-resolve the step's text against the now-closed state.
       3. position with scrollIntoView — the target is usually well below the fold after a
                    document has been read, and a plain reposition deliberately never
                    scrolls (it must not fight the trainee's own scrolling on resize), so
                    without this the trainee has to hunt for the highlight by hand. */
  get('render')();
  var step = simWalkActive() ? simWalkCurrentStep() : null;
  if (step) {
    simWalkRenderTip(step, false);
    simWalkPosition(step, { scrollIntoView: true });
  }
}
function simDocOpen() {
  return !!(sim.mounted && sim.doc.open);
}

/* ---------- lesson gating (always derived, never stored) ---------- */
function simLessonStepDone(step) { return !!get('stepDone')(step); }
function simLessonProgress(lesson) {
  var total = lesson.steps.length;
  var done = lesson.steps.filter(simLessonStepDone).length;
  var complete = total > 0 && done === total;
  /* Recorded here rather than at each of the four places a step can complete, so no path can
     finish a lesson without it being noted. The host makes this idempotent. */
  if (complete) get('noteLessonComplete')(lesson.id);
  return { done: done, total: total, complete: complete };
}
/* Lock state is recomputed on every render rather than persisted, so it can never
   drift out of sync with the underlying answers. */
function simLessonState(index) {
  var all = lessons();
  var mode = get('lockMode') || 'sequential';
  var lesson = all[index];
  var isComplete = simLessonProgress(lesson).complete || get('lessonEverComplete')(lesson.id);

  if (mode === 'all-open') {
    return isComplete ? 'done' : 'unlocked';
  }

  // sequential (original behavior)
  if (index === 0) return isComplete ? 'done' : 'unlocked';
  var prev = all[index - 1];
  if (!simLessonProgress(prev).complete && !get('lessonEverComplete')(prev.id)) return 'locked';
  return isComplete ? 'done' : 'unlocked';
}
function simFindLesson(id) {
  if (id && typeof id === 'object') id = id.id;
  var all = lessons();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}

var STEP_STATUS_LABEL = { good: 'Done', bad: 'Try again', pending: 'Not yet', done: 'Done', todo: 'Not yet', complete: 'Done' };

function simOpenLesson(id) {
  var all = lessons();
  var idx = -1;
  for (var i = 0; i < all.length; i++) if (all[i].id === id) { idx = i; break; }
  if (idx === -1 || simLessonState(idx) === 'locked') return;
  get('showLesson')(id);
}
function simLessonStepGo(lessonId, stepIndex) {
  var l = simFindLesson(lessonId);
  if (!l) return;
  get('navigate')(l.steps[stepIndex]);
}
/* Rendered next to a self-feedback step's own explanation once it is answered
   correctly, so there is an explicit way forward instead of "Retake"/"Redo" being
   the only visible control. */
function simLessonContinueHTML(step, lessonId) {
  var id = lessonId || (cfg && cfg.currentLessonId && cfg.currentLessonId());
  if (!id) return '';
  var l = simFindLesson(id);
  if (!l) return '';
  var idx = l.steps.indexOf(step);
  if (idx === -1) return '';
  var label = idx < l.steps.length - 1 ? 'Continue to next step &rarr;' : 'Finish Lesson &rarr;';
  return <button className={`${A(get('btnClass'))} sm primary`} onClick={() => { simLessonContinue(String(l.id),(idx)); }}>{R(label)}</button>;
}
/* If a walkthrough is showing this exact step, skip its own ~1s "nice, moving on"
   pause rather than navigating separately — the trainee already said they are ready
   by clicking. Otherwise navigate directly. */
function simLessonContinue(lessonId, stepIndex) {
  var l = simFindLesson(lessonId);
  if (!l) return;
  var isLastStep = stepIndex >= l.steps.length - 1;
  if (isLastStep) {
    if (walk && walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
    walk = null;
    if (sim.mounted) { sim.walkOpen = false; sim.hl.on = false; paint(); }
    get('noteLessonComplete')(l.id);
    simToast('🎉 Lesson ' + l.number + ' complete!', { tone: 'good' });
    qzExitLesson();
    return;
  }
  if (walk && walk.lessonId === lessonId && walk.stepIndex === stepIndex) {
    simWalkSkipWait();
    return;
  }
  var next = l.steps[stepIndex + 1];
  if (next) get('navigate')(next);
  else get('goHome')();
}
/* Two-click confirm rather than confirm(): the first click arms the button and relabels it
   for 3s, a second click within that window actually clears. Restarting discards answers, so
   it must not be reachable by one stray click. Exits any running walkthrough first — it holds
   a step index into progress that is about to disappear underneath it. */
function simResetLesson(lessonId, btn) {
  var reset = get('resetLesson');
  if (!reset) return;
  if (btn && !btn.dataset.confirming) {
    btn.dataset.confirming = '1';
    btn.dataset.label = btn.textContent;
    btn.textContent = 'Click again to restart';
    btn.dataset.timer = setTimeout(function () {
      btn.textContent = btn.dataset.label;
      delete btn.dataset.confirming;
    }, 3000);
    return;
  }
  if (btn && btn.dataset.timer) clearTimeout(Number(btn.dataset.timer));
  if (simWalkActive()) simWalkExit(true);
  reset(lessonId);
  simOpenLesson(lessonId);
}
function simLessonDetailHTML(lessonId) {
  var l = simFindLesson(lessonId);
  if (!l) return <p>Lesson not found.</p>;
  var prog = simLessonProgress(l);
  /* "Try It" only appears when EVERY step carries a walk block — a partially-walked
     lesson would strand the trainee mid-run with no guidance. Capstone lessons omit
     walk on purpose and therefore never offer it. */
  var walkable = l.steps.every(function (s) { return s.walk; });
  var btn = get('btnClass');
  var rows = J(l.steps.map(function (step, i) {
    var status = get('stepStatus')(step);
    var goBtn = step.walk ? '' : <button className={`${A(btn)} sm`} onClick={() => { simLessonStepGo(String(l.id),(i)); }}>Go</button>;
    return <div className="sim-lesson-step-row"><span className={`sim-chip ${A(status)}`}>{R(STEP_STATUS_LABEL[status])}</span><span className="label">{get('stepLabel')(step)}</span>{R(goBtn)}</div>;
  }));
  var tryBtn = (walkable && !prog.complete)
    ? <button className={`${A(btn)} primary sim-try-btn`} onClick={() => { simWalkStart(String(l.id)); }}>{prog.done > 0 ? "Resume Lesson →" : "Start Lesson →"}</button>
    : '';
  /* Only offered once there is something to clear, and only if the host implements the reset.
     Progress persists across reloads by design — this is the deliberate way out, for a trainee
     who wants to run a lesson again rather than re-read their old answers. */
  var resetBtn = (prog.done > 0 && get('resetLesson'))
    ? <Live className={`${A(btn)} sm sim-reset-btn`} onClick={(event, btn) => { simResetLesson(String(l.id), btn); }}>Restart this lesson</Live>
    : '';
  var replayBtn = (prog.complete && walkable)
    ? <button className={`${A(btn)} sm sim-try-btn`} onClick={() => { simWalkStart(String(l.id)); }}>Replay Lesson →</button>
    : '';
  return <div className="sim-lesson-detail"><h4>{T("Lesson ", R(l.number), " · ", l.title)}</h4><p className="sim-lesson-summary">{l.summary}</p><div className="sim-lesson-actions">{T(R(tryBtn), R(replayBtn), R(resetBtn))}</div><div className="sim-lesson-steps">{rows}</div>{prog.complete ? <div className="sim-feedback good"><b>Lesson complete.</b> The next lesson is unlocked from the Dashboard.</div> : ""}</div>;
}

/* ============================================================================
   Interactive lesson walkthrough
   ----------------------------------------------------------------------------
   Unlike a first-run product tour, the app underneath stays fully interactive:
   the overlay is pointer-events:none and only the tip card opts back in. The
   trainee performs the real action while a floating highlight + instruction card
   points at exactly what to do; the host calls SimEngine.stepCompleted() (usually
   from its own checklist-marking function) and the walkthrough advances.

   Content lives on lesson.steps[].walk:
     target      CSS selector | Element | function returning either | null
     text        string | function      (recomputed on every re-render, so a step
                                         can narrate live state as the user types)
     example     string | function      optional collapsible sample answer
     setup       function               puts the app on the right screen
     tour        [{target,text}]        multi-stop mini-tour after the step is done
     pauseText   string | function      single explanatory pause + Continue
     skipClick   bool                   explain instead of requiring a real click
     nextAction  function               what that Next button runs instead
   ============================================================================ */
var walk = null; // { lessonId, stepIndex, tourIndex, stepDoneFired, doneTimer }

function simWalkStart(lessonId) {
  var l = simFindLesson(lessonId);
  if (!l || !l.steps.every(function (s) { return s.walk; })) return;
  if (get('onWalkStart')) get('onWalkStart')(lessonId);
  walk = { lessonId: lessonId, stepIndex: 0, maxStepIndex: 0, tourIndex: null, stepDoneFired: false, isComplete: false };
  simWalkShowCurrent();
}
function simWalkCurrentLesson() { return walk ? simFindLesson(walk.lessonId) : null; }
function simWalkCurrentStep() {
  var l = simWalkCurrentLesson();
  return l ? l.steps[walk.stepIndex] : null;
}
function simWalkActive() { return !!walk; }
function simWalkShowCurrent() {
  if (!sim.mounted) throw new TypeError('no #simWalk');
  sim.walkOpen = true; paint();
  walk.tourIndex = null;
  walk.stepDoneFired = false;
  get('beforeStep')();
  var step = simWalkCurrentStep();
  if (!step) { simWalkShowComplete(); return; }
  if (step.walk.setup) step.walk.setup();
  else if (get('render')) get('render')();
  if (step.walk.skipClick) simWalkRenderSkipClick(step); else simWalkRenderTip(step, false);
  /* Double rAF: the first lets the host's re-render commit, the second lets layout
     settle, so getBoundingClientRect() measures the final position rather than an
     element that is about to move. */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      simWalkPosition(step, { scrollIntoView: true });
      simWalkFlashActiveTab();
    });
  });
}
function simWalkFlashActiveTab() {
  /* the tabs are <Tab> elements (ui.jsx), which carry the flash until their animation ends */
  flashTabs('.qz-nav-item.active, .qz-subtabs span.active, .qz-otab.active');
}
/* For a step that is purely explanatory ("this is the Upload button") where nothing
   real would happen if clicked in a simulator: walk.nextAction runs the same underlying
   function a real click would, so any state it changes still happens and later steps
   stay consistent. The real element is still highlighted, just not required. */
function simWalkCanAdvance(step) {
  if (!walk || !step) return false;
  if (step.walk && step.walk.skipClick) return true;
  var maxIdx = (walk.maxStepIndex != null) ? walk.maxStepIndex : walk.stepIndex;
  if (walk.stepIndex < maxIdx) return true;
  if (walk.stepDoneFired) return true;
  if (simLessonStepDone(step)) return true;
  return false;
}
function simWalkRenderSkipClick(step) {
  var l = simWalkCurrentLesson();
  if (!l) return;
  var text = typeof step.walk.text === 'function' ? step.walk.text() : step.walk.text;
  var hasPrev = walk.stepIndex > 0;
  var hasNext = walk.stepIndex < l.steps.length - 1;
  var nextBtnHTML = hasNext
    ? <button type="button" className="sim-walk-step-btn next" onClick={() => { simWalkRunNextAction(); }} aria-label="Next step" title="Next step">Next Step →</button>
    : <button type="button" className="sim-walk-step-btn next finish" onClick={() => { simWalkRunNextAction(); }} aria-label="Finish lesson" title="Finish lesson">Finish Lesson ✓</button>;

  var navHTML = <><div className="sim-walk-stepper-bar"><button type="button" className={`sim-walk-step-btn prev${!hasPrev ? ' disabled' : ''}`} onClick={() => { simWalkBack(); }} {...(!hasPrev ? { disabled: true } : {  })} aria-label="Previous step" title="Previous step">←</button><span className="sim-walk-step-indicator">{T("Step ", R(walk.stepIndex + 1), " of ", R(l.steps.length))}</span>{R(nextBtnHTML)}</div><div className="sim-walk-exit"><span onClick={() => { simWalkExit(); }}>Exit walkthrough</span></div></>;

  simWalkSetTipBody(<><b>{T("Lesson ", R(l.number), " · Step ", R(walk.stepIndex + 1), " of ", R(l.steps.length))}</b><p>{text}</p>{navHTML}</>);
}
function simWalkRunNextAction() {
  var step = simWalkCurrentStep();
  if (!step) return;
  if (step.walk.nextAction) step.walk.nextAction();
  else simWalkAdvance();
}
/* Numbered pill buttons per step: can only jump to steps already unlocked/completed */
function simWalkDotsHTML(isComplete) {
  var l = simWalkCurrentLesson();
  if (!l) return '';
  var completed = isComplete || (walk && walk.isComplete);
  var maxIdx = (walk && walk.maxStepIndex != null) ? walk.maxStepIndex : (walk ? walk.stepIndex : 0);
  var dots = J(l.steps.map(function (s, i) {
    var isCurrent = !completed && (i === walk.stepIndex);
    var isDone = completed || simLessonStepDone(s);
    var cls = isCurrent ? 'current' : (isDone ? 'done' : '');
    var canJump = !completed && ((i <= maxIdx || isDone) && !isCurrent);
    var onclick = canJump ? { onClick: function () { simWalkJumpTo(i); }, title: 'Go to Step ' + (i + 1) } : { disabled: true, title: 'Step ' + (i + 1) + (isDone ? ' (Completed)' : ' (Locked until previous steps are completed)') };
    return <button type="button" className={`sim-walk-dot ${A(cls)}${canJump ? ' clickable' : ' locked'}`} {...onclick}>{R(i + 1)}</button>;
  }));
  return <div className="sim-walk-dots">{dots}</div>;
}
function simWalkSetTipBody(html, isComplete) {
  if (!sim.mounted) throw new TypeError('no #simWalkTipBody');
  sim.example = false;
  setRegion('simWalkTipBody', <>{T(simWalkDotsHTML(isComplete), R(html))}</>);
}
function simWalkRenderTip(step) {
  var l = simWalkCurrentLesson();
  if (!l) return;
  var text = typeof step.walk.text === 'function' ? step.walk.text() : step.walk.text;
  /* Optional, collapsed by default: a step whose target is a free-text field can carry
     its own worked example right in the tip, where the trainee is already looking,
     instead of somewhere on the page that the tip itself usually ends up covering. */
  var example = typeof step.walk.example === 'function' ? step.walk.example() : step.walk.example;
  /* (the shared engine looks up AppFolio's and DocuSign's compose examples here; Qualia has none) */
  var exampleHTML = example
    ? <><ExampleToggle /><ExampleBox>{example}</ExampleBox></>
    : '';
  var hasPrev = walk.stepIndex > 0;
  var hasNext = walk.stepIndex < l.steps.length - 1;
  var canNext = simWalkCanAdvance(step);

  var nextBtnHTML = '';
  if (hasNext) {
    if (canNext) {
      nextBtnHTML = <button type="button" className="sim-walk-step-btn next" onClick={() => { simWalkAdvance(); }} aria-label="Next step" title="Next step">Next Step →</button>;
    } else {
      nextBtnHTML = <button type="button" className="sim-walk-step-btn next disabled" disabled aria-label="Next step" title="Complete this action in DocuSign to continue">Next Step →</button>;
    }
  } else {
    if (canNext) {
      nextBtnHTML = <button type="button" className="sim-walk-step-btn next finish" onClick={() => { simWalkShowComplete(); }} aria-label="Finish lesson" title="Finish lesson">Finish Lesson ✓</button>;
    } else {
      nextBtnHTML = <button type="button" className="sim-walk-step-btn next finish disabled" disabled aria-label="Finish lesson" title="Complete this action in DocuSign to finish the lesson">Finish Lesson ✓</button>;
    }
  }

  var navHTML = <><div className="sim-walk-stepper-bar"><button type="button" className={`sim-walk-step-btn prev${!hasPrev ? ' disabled' : ''}`} onClick={() => { simWalkBack(); }} {...(!hasPrev ? { disabled: true } : {  })} aria-label="Previous step" title="Previous step">←</button><span className="sim-walk-step-indicator">{T("Step ", R(walk.stepIndex + 1), " of ", R(l.steps.length))}</span>{nextBtnHTML}</div><div className="sim-walk-exit"><span onClick={() => { simWalkExit(); }}>Exit walkthrough</span></div></>;

  var statusBadge = canNext ? <>{' '}<span className="sim-step-badge done">✓ Done</span></> : '';
  simWalkSetTipBody(<><b>{T("Lesson ", R(l.number), " · Step ", R(walk.stepIndex + 1), " of ", R(l.steps.length), R(statusBadge))}</b><p>{text}</p>{T(R(exampleHTML), navHTML)}</>);
}
/* Expanding the example changes the tip's height. Without recomputing position the
   card's top/left stay where they were calculated for the shorter version, letting the
   now-taller card run off the bottom of the viewport. */
function simWalkToggleExample() {
  if (!document.getElementById('simWalkExampleBox')) return;
  sim.example = !sim.example;
  paint();
  var step = simWalkCurrentStep();
  if (step) simWalkPosition(step);
}
/* Wrong answer: do not advance, do not reveal the answer, just point back at the
   feedback + retry control the page already shows. */
function simWalkRenderRetry(msg) {
  simWalkSetTipBody(<><b>Not quite.</b><p>{msg || 'Read the explanation below, then try this step again.'}</p><div className="sim-walk-exit" onClick={() => { simWalkExit(); }}>Exit walkthrough</div></>);
  // Same staleness on the wrong-answer path, where the button under the card is "Redo".
  simWalkFocusFeedback();
}
/* Steps with no highlight target float their tip in a corner, so nothing was bringing
   the feedback panel — with the button the trainee actually needs to click — into view.
   It could render below the fold with no indication it existed. */
function simWalkScrollFeedbackIntoView() {
  requestAnimationFrame(function () {
    var el = document.querySelector(get('feedbackSelector'));
    if (el) el.scrollIntoView({ block: 'center', behavior: simScrollBehavior() });
  });
}
function simWalkFocusFeedback() {
  requestAnimationFrame(function () {
    var fb = document.querySelector(get('feedbackSelector'));
    if (!fb) { simWalkScrollFeedbackIntoView(); return; }
    var el = fb.querySelector('button:not([disabled]), a[href]') || fb;
    simWalkPosition({ walk: { target: el } }, { scrollIntoView: true });
  });
}
/* Step satisfied by user action: enable Next Step button and display positive feedback without rush */
function simWalkStepDone() {
  var step = simWalkCurrentStep();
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
  /* Normal step: refresh tip to show Done badge and active Next Step button */
  simWalkRenderTip(step);

  /* For interactive action ('do') steps, automatically advance after a brief visual confirmation (500ms)
     so the student isn't left wondering why the tour didn't move after clicking the requested item */
  if (step.type === 'do' && (!step.walk || !step.walk.pauseText)) {
    walk.doneTimer = setTimeout(function () {
      walk.doneTimer = null;
      simWalkAdvance();
    }, 500);
  }
}
function simWalkShowPause(step) {
  var l = simWalkCurrentLesson();
  if (!l) return;
  var pauseText = typeof step.walk.pauseText === 'function' ? step.walk.pauseText() : step.walk.pauseText;
  var hasPrev = walk.stepIndex > 0;
  var hasNext = walk.stepIndex < l.steps.length - 1;
  var nextBtnHTML = hasNext
    ? <button type="button" className="sim-walk-step-btn next" onClick={() => { simWalkAdvance(); }} aria-label="Next step" title="Next step">Next Step →</button>
    : <button type="button" className="sim-walk-step-btn next finish" onClick={() => { simWalkShowComplete(); }} aria-label="Finish lesson" title="Finish lesson">Finish Lesson ✓</button>;

  var navHTML = <><div className="sim-walk-stepper-bar"><button type="button" className={`sim-walk-step-btn prev${!hasPrev ? ' disabled' : ''}`} onClick={() => { simWalkBack(); }} {...(!hasPrev ? { disabled: true } : {  })} aria-label="Previous step" title="Previous step">←</button><span className="sim-walk-step-indicator">{T("Step ", R(walk.stepIndex + 1), " of ", R(l.steps.length))}</span>{R(nextBtnHTML)}</div><div className="sim-walk-exit"><span onClick={() => { simWalkExit(); }}>Exit walkthrough</span></div></>;

  simWalkSetTipBody(<><b>{T("✓ Great! Lesson ", R(l.number), " · Step ", R(walk.stepIndex + 1), " of ", R(l.steps.length))}</b><p>{pauseText}</p>{navHTML}</>);
  var pt = step.walk.pauseTarget || step.walk.target;
  if (pt) {
    simWalkPosition({ walk: { target: pt } });
  }
  // No auto-advance timer: student reads with calm and advances with Next Step when ready
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
}
function simWalkShowTourStop() {
  var step = simWalkCurrentStep();
  var stops = step.walk.tour;
  var stop = stops[walk.tourIndex];
  var isLast = walk.tourIndex === stops.length - 1;
  var text = typeof stop.text === 'function' ? stop.text() : stop.text;
  var exitLink = <div className="sim-walk-exit" onClick={() => { simWalkExit(); }}>Exit walkthrough</div>;
  simWalkSetTipBody(<><b>{T(R(walk.tourIndex + 1), " of ", R(stops.length))}</b><p>{text}</p><button className={`${A(get('btnClass'))} primary sim-walk-next`} onClick={() => { simWalkTourNext(); }}>{T(isLast ? "Continue" : "Next", " →")}</button>{exitLink}</>);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { simWalkPosition({ walk: { target: stop.target } }, { scrollIntoView: true }); });
  });
}
function simWalkTourNext() {
  var step = simWalkCurrentStep();
  var stops = step.walk.tour;
  if (walk.tourIndex < stops.length - 1) {
    walk.tourIndex++;
    simWalkShowTourStop();
  } else {
    walk.tourIndex = null;
    simWalkAdvance();
  }
}
function simWalkAdvance() {
  if (!walk) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  var step = simWalkCurrentStep();
  if (!simWalkCanAdvance(step)) return;
  walk.stepIndex++;
  if (walk.maxStepIndex == null || walk.stepIndex > walk.maxStepIndex) {
    walk.maxStepIndex = walk.stepIndex;
  }
  simWalkShowCurrent();
}
function simWalkBack() {
  if (!walk || walk.stepIndex <= 0) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  walk.stepIndex--;
  simWalkShowCurrent();
}
function simWalkJumpTo(index) {
  if (!walk) return;
  var l = simWalkCurrentLesson();
  if (!l || index < 0 || index >= l.steps.length) return;
  var maxIdx = (walk.maxStepIndex != null) ? walk.maxStepIndex : walk.stepIndex;
  var isDone = simLessonStepDone(l.steps[index]);
  if (index > maxIdx && !isDone) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  walk.stepIndex = index;
  simWalkShowCurrent();
}
/* Lets an on-page "Continue" button skip the ~1s pause simWalkStepDone shows before
   advancing, instead of doubling up with the pending timer. */
function simWalkSkipWait() {
  if (!walk) return;
  if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  simWalkAdvance();
}
/* Re-resolves the tip and highlight for the current step. Hosts call this after any
   interaction that changes what the trainee should be looking at next. */
function simWalkSync(predicate) {
  if (!walk) return;
  var step = simWalkCurrentStep();
  if (!step) return;
  if (predicate && !predicate(step)) return;
  simWalkRenderTip(step, false);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      simWalkPosition(step, { scrollIntoView: true });
      simWalkFlashActiveTab();
    });
  });
}
/* Resolves a step's target: a plain CSS selector, a function returning an
   Element/selector/null (for steps where WHAT to highlight changes as the trainee
   acts), or null. Returns null for anything not currently laid out, so a stale
   selector degrades to "float the tip" rather than throwing. */
function simWalkResolveTarget(target) {
  var t = typeof target === 'function' ? target() : target;
  if (!t) return null;
  if (typeof t === 'string') t = document.querySelector(t);
  if (!t || !t.getBoundingClientRect) return null;
  var rect = t.getBoundingClientRect();
  var isVisible = (rect.width > 0 || rect.height > 0) || (t.offsetParent !== null);
  return isVisible ? t : null;
}
/* Smooth unless the viewer asked for reduced motion, where an instant jump is both the
   accessible choice and the more reliable one — a smooth scroll that never animates leaves
   the target wherever it was. */
function simScrollBehavior() {
  return (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ? 'auto' : 'smooth';
}
function simWalkPosition(step, opts) {
  var highlight = document.getElementById('simWalkHighlight');
  var tip = document.getElementById('simWalkTip');
  if (!highlight || !tip) return;
  var hs = sim.hl.style, ts = sim.tip.style;
  /* The document modal sits BELOW the walk overlay on purpose, so the tip can float
     above it with a "close it to continue" nudge. That means a highlight pointing
     anywhere else would darken the modal through its own cutout box-shadow, so the
     highlight is suppressed entirely whenever the modal is open. */
  var el = simDocOpen() ? null : simWalkResolveTarget(step.walk.target);
  /* skipClick steps are demonstrative only — the real element stays highlighted for
     reference but must not be clickable, or the trainee triggers the real action
     directly instead of going through Next. */
  if (el && step.walk.skipClick && 'disabled' in el) el.disabled = true;
  /* Only on step transitions, never on resize/scroll repositions — those would fight
     the trainee's own scrolling. */
  if (el && opts && opts.scrollIntoView && document.activeElement !== el) {
    var rBox = el.getBoundingClientRect();
    var inView = rBox.top >= 20 && rBox.bottom <= (window.innerHeight || document.documentElement.clientHeight) - 20;
    if (!inView) {
      el.scrollIntoView({ block: 'center', behavior: simScrollBehavior() });
      simWalkTrackScroll(step, el);
    }
  }
  var rect = el ? el.getBoundingClientRect() : null;
  ts.transform = 'none';
  if (!rect) {
    /* Nothing to point at (the whole page is the content). Float the tip bottom-right
       rather than leaving it stale from the previous step. Bottom, not top: a freshly
       opened question renders its options at the top of the panel, and a top-anchored
       tip would sit on them and silently eat the click, since the tip is the one part
       of the overlay that accepts pointer events. */
    sim.hl.on = false;
    sim.tip.passThrough = false;
    var m = 18;
    ts.top = 'auto';
    ts.bottom = m + 'px';
    ts.left = (window.innerWidth - 300 - m) + 'px';
    paint();
    return;
  }
  ts.bottom = 'auto';
  var pad = 8;
  /* Coming from hidden (a fresh step, or a step that had no target), the highlight still
     carries the previous step's geometry — or none at all, which computes to 0x0. Animating
     from either one sweeps a 9999px-spread shadow across the screen. Suppress the transition
     for that first placement and let it animate only between two already-visible positions. */
  var wasHidden = !sim.hl.on;
  if (wasHidden) hs.transition = 'none';
  hs.top = (rect.top - pad) + 'px';
  hs.left = (rect.left - pad) + 'px';
  hs.width = (rect.width + pad * 2) + 'px';
  hs.height = (rect.height + pad * 2) + 'px';
  if (wasHidden) {
    paint();
    void highlight.offsetWidth; // forces the geometry to apply before transitions resume
    hs.transition = '';
  }
  sim.hl.on = true;
  paint();

  var tipW = 300, tipH = tip.offsetHeight || 140, margin = 14;
  var left = Math.min(Math.max(margin, rect.left), window.innerWidth - tipW - margin);
  /* Candidate placements in preference order. Below the target reads best, but the tip is the
     one part of this overlay that accepts pointer events, so a placement that lands on a
     control swallows the click on it — which is how the escalation step ended up with its own
     Submit button underneath the card telling the trainee to press it. */
  var below = rect.bottom + pad + margin;
  var above = rect.top - pad - margin - tipH;
  var candidates = [
    { top: below, left: left },
    { top: above, left: left },
    { top: Math.max(margin, rect.top), left: rect.right + pad + margin },
    { top: Math.max(margin, rect.top), left: rect.left - pad - margin - tipW },
    /* Corners, as a fallback when none of the four placements beside the target can be used.
       In a short viewport with a tall panel — a resolved reconcile, whose explanation runs to
       several lines above its Continue button — every target-relative spot is either off the
       bottom or sitting on a control, and the old fallback then parked the card straight over
       the button the tip was telling the trainee to press. A corner loses the visual tie to
       the highlight, which still rings the target, but it never eats the click. */
    { top: window.innerHeight - tipH - margin, left: window.innerWidth - tipW - margin },
    { top: margin, left: window.innerWidth - tipW - margin },
    { top: window.innerHeight - tipH - margin, left: margin },
    { top: margin, left: margin }
  ];
  var chosen = null, firstOnscreen = null;
  for (var i = 0; i < candidates.length; i++) {
    var c = candidates[i];
    if (c.top < margin || c.top + tipH > window.innerHeight - margin) continue;
    if (c.left < margin || c.left + tipW > window.innerWidth - margin) continue;
    if (!firstOnscreen) firstOnscreen = c;
    if (!simTipCoversControl(c, tipW, tipH, el)) { chosen = c; break; }
  }
  /* Every placement is blocked, corners included: keep the original below-the-target
     behaviour rather than parking the card somewhere arbitrary — but stop the card from
     intercepting pointer events, so a control underneath it can still be clicked. The card
     is informational; only its own buttons and links need to stay clickable, and the CSS
     for this class opts exactly those back in. Without it the trainee is simply stuck:
     the tip says "click Continue to next step" and the card itself eats the click. */
  sim.tip.passThrough = !chosen;
  if (!chosen) chosen = firstOnscreen || { top: Math.max(margin, below), left: left };
  ts.top = chosen.top + 'px';
  ts.left = chosen.left + 'px';
  paint();
}
/* True if a tip placed at `pos` would sit over a button or link that is not part of the
   highlighted target itself (the target is allowed to be covered — it is what the card is
   pointing at, and it is usually already read by then). */
function simTipCoversControl(pos, w, h, targetEl) {
  var controls = document.querySelectorAll('#simWalk ~ * button, button, a[href], select');
  for (var i = 0; i < controls.length; i++) {
    var c = controls[i];
    if (c.disabled || (targetEl && (c === targetEl || targetEl.contains(c)))) continue;
    if (c.closest && c.closest('#simWalkTip')) continue;
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.bottom < 0 || r.top > window.innerHeight) continue;
    var overlaps = !(r.right < pos.left || r.left > pos.left + w ||
                     r.bottom < pos.top || r.top > pos.top + h);
    if (overlaps) return true;
  }
  return false;
}
function simWalkShowComplete() {
  var l = simWalkCurrentLesson();
  if (!l && walk && walk.lessonId) l = simFindLesson(walk.lessonId);
  if (!l && cfg && cfg.currentLessonId) l = simFindLesson(cfg.currentLessonId());

  if (walk) {
    walk.isComplete = true;
    if (walk.doneTimer) { clearTimeout(walk.doneTimer); walk.doneTimer = null; }
  }

  if (l && get('noteLessonComplete')) {
    get('noteLessonComplete')(l.id);
  }
  if (get('save')) {
    get('save')();
  }

  if (sim.mounted) {
    var ts = sim.tip.style;
    sim.hl.on = false;
    sim.tip.passThrough = false;
    ts.top = '50%';
    ts.bottom = 'auto';
    ts.left = '50%';
    ts.right = 'auto';
    ts.transform = 'translate(-50%,-50%)';
    ts.zIndex = '100000';
    paint();
  }

  var numStr = l ? (' ' + l.number) : '';
  simWalkSetTipBody(<><b>{T("🎉 Lesson", R(numStr), " complete!")}</b><p style={{ margin: "10px 0 16px", lineHeight: "1.6" }}>Great work, you finished every step.</p><button type="button" className={`${A(get('btnClass'))} primary sim-walk-next`} onClick={() => { simWalkBackToLessons(); }} style={{ width: "100%", fontWeight: "600", padding: "8px 16px" }}>Back to Lessons →</button></>, true);
}
function simWalkBackToLessons() {
  var l = simWalkCurrentLesson();
  if (!l && walk && walk.lessonId) l = simFindLesson(walk.lessonId);
  walk = null;
  if (sim.mounted) { sim.walkOpen = false; sim.hl.on = false; paint(); }
  get('beforeStep')();
  if (l && get('noteLessonComplete')) get('noteLessonComplete')(l.id);
  if (get('save')) get('save')();
  qzExitLesson();
}
export function simWalkExit(silent) {
  var l = simWalkCurrentLesson();
  walk = null;
  if (sim.mounted) { sim.walkOpen = false; paint(); }
  get('beforeStep')();
  if (!silent) {
    if (l) get('showLesson')(l.id);
    else get('render')();
  }
}
/* Follows a smooth scroll to its end by re-placing the highlight each frame until the
   target's rect stops changing (or ~700ms elapses, so a target that never settles can't
   spin forever). Cancels the previous tracker so two rapid step advances don't fight. */
var walkScrollRAF = null;
function simWalkTrackScroll(step, el) {
  if (walkScrollRAF) cancelAnimationFrame(walkScrollRAF);
  /* What this loop is really guarding against is the walkthrough MOVING ON mid-scroll, so it
     watches the lesson step that owns the placement rather than the object it was handed.
     Not every placement is the lesson step itself — a tour stop and the post-resolution
     feedback anchor both pass a synthetic { walk: { target } } — and comparing those against
     simWalkCurrentStep() was never equal, so the tracker gave up on its first tick and left
     the card parked at the pre-scroll rect. For a real step this is the same comparison it
     always was. */
  var owner = simWalkCurrentStep();
  var lastTop = null, stable = 0, started = Date.now();
  var tick = function () {
    walkScrollRAF = null;
    if (!walk || simWalkCurrentStep() !== owner) return;
    var top = el.getBoundingClientRect().top;
    stable = (lastTop !== null && Math.abs(top - lastTop) < 0.5) ? stable + 1 : 0;
    lastTop = top;
    simWalkPosition(step);
    if (stable < 3 && Date.now() - started < 700) walkScrollRAF = requestAnimationFrame(tick);
  };
  walkScrollRAF = requestAnimationFrame(tick);
}
function simWalkReposition() {
  if (!walk || walk.isComplete) return;
  var step = simWalkCurrentStep();
  if (!step) return;
  if (walk.tourIndex != null && step.walk.tour) {
    var stop = step.walk.tour[walk.tourIndex];
    if (stop) simWalkPosition({ walk: { target: stop.target } });
    return;
  }
  simWalkPosition(step);
}

/* ---------- DOM the engine owns ----------
   The plain engine put its markup (the toast host, the document modal and the
   walkthrough overlay) at the end of <body> once, at init; here they are three
   layers (ui.jsx) that draw from `sim`, which holds what the plain engine changed
   on them in place: the toasts, the modal's document, the overlay's classes and
   the positions it measured. */
var sim = {
  mounted: false, toastKey: 0, toasts: [],
  doc: { open: false, src: undefined, title: 'Document', hint: '📖 Read the document to verify the information. When finished, click "Done Reading".' },
  walkOpen: false, hl: { on: false, style: {} }, tip: { passThrough: false, style: {} }, example: false
};
function SimToastHost({ ref }) {
  useUi();
  return <div className="sim-toast-host" id="simToastHost" ref={ref}>{sim.toasts.map(function (t) { return <div key={t.key} className={t.cls + (t.show ? ' show' : '')}>{t.msg}</div>; })}</div>;
}
function SimDocModal({ ref }) {
  useUi();
  return <div className={'sim-doc-modal' + (sim.doc.open ? ' open' : '')} id="simDocModal" ref={ref} onClick={(event) => { if (event.target === event.currentTarget) simCloseDoc(); }}>{' '}<div className="sim-doc-modal-card">{' '}<div className="sim-doc-modal-head">{' '}<div className="sim-doc-modal-meta">{' '}<span className="sim-doc-modal-tag">Source Document</span>{' '}<span id="simDocModalTitle" className="sim-doc-modal-title">{sim.doc.title}</span>{' '}</div>{' '}<div className="sim-doc-modal-hint" id="simDocModalHint">{sim.doc.hint}</div>{' '}<div className="sim-doc-modal-actions">{' '}<button type="button" className="sim-doc-modal-done-btn" onClick={() => { simCloseDoc(); }}>Done Reading · Return to Exercise →</button>{' '}<button type="button" className="sim-doc-modal-close" onClick={() => { simCloseDoc(); }} aria-label="Close">×</button>{' '}</div>{' '}</div>{' '}<iframe id="simDocFrame" title="Document preview" src={sim.doc.src}></iframe>{' '}</div></div>;
}
function SimWalk({ ref }) {
  useUi();
  return <div className={'sim-walk' + (sim.walkOpen ? ' open' : '')} id="simWalk" ref={ref}>{' '}<div className={'sim-walk-highlight' + (sim.hl.on ? ' on' : '')} id="simWalkHighlight" style={Object.assign({}, sim.hl.style)}></div>{' '}<div className={'sim-walk-tip' + (sim.tip.passThrough ? ' pass-through' : '')} id="simWalkTip" style={Object.assign({}, sim.tip.style)}><div id="simWalkTipBody"><Region id="simWalkTipBody" /></div></div></div>;
}
/* the sample answer under a step's tip, shown and hidden in place */
function ExampleToggle() {
  useUi();
  return <button type="button" className="sim-walk-example-toggle" id="simWalkExampleToggle" onClick={() => { simWalkToggleExample(); }}>{sim.example ? 'Hide example' : 'See example →'}</button>;
}
function ExampleBox({ children }) {
  useUi();
  return <div className="sim-walk-example" id="simWalkExampleBox" style={{ display: sim.example ? 'block' : 'none' }}>{children}</div>;
}
function simInjectMarkup() {
  if (sim.mounted) return; // already present
  addLayer(<SimToastHost />);
  addLayer(<SimDocModal />);
  addLayer(<SimWalk />);
  sim.mounted = true;
}

/* ---------- init ---------- */
var listeners = [];
function listen(target, type, fn, opts) { target.addEventListener(type, fn, opts); listeners.push([target, type, fn, opts]); }
/* the page is left: what init() added to the window and the document goes */
export function simUninstall() {
  listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
  listeners = [];
  if (walk && walk.doneTimer) clearTimeout(walk.doneTimer);
  if (walkScrollRAF) cancelAnimationFrame(walkScrollRAF);
}
function init(options) {
  cfg = Object.assign({}, DEFAULTS, options || {});
  simInjectMarkup();
  listen(window, 'resize', simWalkReposition);
  /* The scrolling container is usually NOT the window (these shells are
     height:100vh/overflow:hidden), and getBoundingClientRect is viewport-relative — without
     this the highlight freezes while the target scrolls away underneath.
     Capture phase on document, rather than a listener bound to one configured selector:
     scroll does not bubble, but it does capture, and the real scrollers here (Core's order
     rail and content panel) are rebuilt by every render, so anything bound to a specific
     node at init time would be pointing at a detached element moments later. */
  listen(document, 'scroll', simWalkReposition, { capture: true, passive: true });
  listen(document, 'click', function (e) {
    requestAnimationFrame(simWalkReposition);
    if (simWalkActive()) {
      var step = simWalkCurrentStep();
      if (step && step.type === 'do' && step.walk && step.walk.target) {
        var sel = typeof step.walk.target === 'function' ? null : step.walk.target;
        if (sel && typeof sel === 'string') {
          try {
            if (e.target && e.target.closest && e.target.closest(sel)) {
              /* (the shared engine asks AppFolio's and DocuSign's marking first; this is Qualia's copy) */
              if (step.checklistId) qzMark(step.checklistId);
              else simWalkStepDone();
            }
          } catch (err) {}
        }
      }
    }
  }, { capture: true, passive: true });
  return SimEngine;
}

export var SimEngine = {
  init: init,
  // escaping
  esc: esc, escAttr: escAttr,
  // chrome
  toast: simToast, viewDoc: simViewDoc, closeDoc: simCloseDoc, docOpen: simDocOpen,
  // lessons
  findLesson: simFindLesson,
  stepDone: simLessonStepDone,
  progress: simLessonProgress,
  lessonState: simLessonState,
  openLesson: simOpenLesson,
  continueHTML: simLessonContinueHTML,
  lessonDetailHTML: simLessonDetailHTML,
  resetLesson: simResetLesson,
  STEP_STATUS_LABEL: STEP_STATUS_LABEL,
  // walkthrough
  walkStart: simWalkStart,
  walkActive: simWalkActive,
  currentStep: simWalkCurrentStep,
  currentLesson: simWalkCurrentLesson,
  stepCompleted: simWalkStepDone,
  renderRetry: simWalkRenderRetry,
  renderTip: simWalkRenderTip,
  position: simWalkPosition,
  sync: simWalkSync,
  reposition: simWalkReposition,
  exit: simWalkExit,
  scrollFeedbackIntoView: simWalkScrollFeedbackIntoView,
  showComplete: simWalkShowComplete,
  // introspection, used by hosts that need the raw state (e.g. "is the walkthrough
  // parked on this exact step?" checks)
  walkState: function () { return walk; }
};

