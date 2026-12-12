/* The Qualia final exam, walked on both versions (dev only; see qualia-mkexam.mjs: the exam
   opens only once every lesson is done, so the walk starts with the course marked done).
     node dev/convert/qualia-mkexam.mjs && PORT=5920 node dev/convert/qualia-walkpre.mjs qualia-exam desktop */
export const page = '/Quialia/testdrive-qualia.html';

const LESSONS = ['l01-orientation', 'l02-verify-against-source', 'l03-documents', 'l04-communication', 'l05-tasks-closing', 'l06-money',
  'l07-conflicting-sources', 'l08-wire-fraud', 'l09-triage', 'l10-capstone'];
export const preset = { qz_va_training_v2: { lessonsDone: Object.fromEntries(LESSONS.map((l) => [l, true])), tourOptOut: true } };

/* one question, whatever its kind: open its document, answer, record, write */
const ANSWER = [
  '?Open \\S', '?(Done Reading|sim-doc-close)', '?qz-option', '?fill .*qzExamNum', '?Record answer',
  '?fill .*(textarea|qzCompose)', '?Send reply',
  { do: '?fill .*qzComposeBox', value: 'Hi, I checked the file against the source documents and I am escalating this to the settlement agent before anything changes.' },
  '?Send reply', '?fill .*qzRevInput', '?Save correction', '?Submit escalation', '?pick .*qzRevCategory.* =legal', '?Submit escalation',
  '?data-rec-doc=\\w+ type=button\\] [A-Z]', '?(Done Reading|sim-doc-close)', '?pick .*qz-rec-sel.* =[^ ]', '?fill .*qzRecIn',
  '?fill .*qzRecFix', '?\\] Save$', '?pick .*qzRecCat.* =[^ ]', '?\\] Submit$', '?\\] Set$', '?Submit reconciliation',
  '?Submit Exam', '?qz-btn.primary .*Next →'
];

export const walks = {
  exam: [
    { wait: 700 }, '?tour-tip-btns>button .*Skip', 'qzLessonsBtn', 'Start Final Exam',
    ...Array(70).fill(ANSWER).flat(),
    { wait: 2000 }, 'qzLessonsBtn',
    /* the reset button keeps the browser's timer number in data-timer, 3 higher in React (MIGRATION.md section 6):
       one click shows that it is the only difference; the second click cannot be matched by name */
    'Reset my exam attempt'
  ]
};
