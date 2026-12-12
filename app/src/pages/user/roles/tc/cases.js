/* ══════════════════════════════════════════════════════════
   The Case Simulator's cases by state (SIM_DATA of the plain page) and the
   order the plain page loaded the case files in (each installed itself once
   as it loaded: tc-va-case.js, tc-ca-new-case.js, tc-ca-seller-case.js).

   A case is a descriptor (the CASE_EXPORT of its plain file):
     type 'workflow', usePipeline, tag, cover, title, headerTitle, headerProp,
     subtitle, desc, stepCount, specs, guarantee      the card and the header
     wfLabels        the step labels
     wfSteps         one React component per step, drawn into #wf-body
                     with props { E, A } (E.wf.step is the step)
     wfAfterRender   { [step]: (E, A) => … } run right after the step is drawn
     install(E, A, boot)
                     what install() did: called once when the page starts
                     (boot = true, in the load order below) and again each time
                     the case starts (tcCaseModule: the shared mail app, dock,
                     toasts, decision modal and body > .zf-modal-overlay layers
                     are taken away first). Puts the case's fresh state and
                     its window.* functions on E (E.g is the plain window:
                     E.g.caNewResetCase, E.g.caNewGoSlide, E.g.WF_HINT_MENTOR,
                     E.g._caNewSlide0 … are read by the engine).
     onReset(E, A), getState(E, A), restoreState(E, A, state)
     taskHint(E, A)  optional: the case's wrapper of wfToggleHintPanel; shows
                     its task's hints (A.wfCustomHint) and returns true when
                     one of its tasks is on screen
     Layer({ id, E, A })
                     draws the case's layers on <body> (A.layerAdd(id, case))
   ══════════════════════════════════════════════════════════ */
import VA from './va/index.js';
import SELLER from './seller/index.js';
import CANEW from './canew/index.js';
import { TX } from './tx.jsx';
import { NY } from './ny.jsx';

export const SIM_DATA = { va: [VA], tx: [TX], ca: [SELLER, CANEW], ny: [NY] };
export const LOAD_ORDER = [VA, CANEW, SELLER];
