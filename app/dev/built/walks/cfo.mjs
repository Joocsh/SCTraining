/* The CFO & Bookkeeper simulation from start to end (see ../walk.mjs):
   the hub, the whole case (a wrong decision first, both emails sent short
   and then right), Prompt Practice with search, the quiz to its result,
   the resources and the rail. */
export const page = '/roles/cfo-bookkeeper.html';

const EMAIL = 'Hello team, March commission income closed at $14,945.00 after we removed a duplicate entry. Nothing else unusual.';

export const walks = {
  all: [
    { wait: 600 },
    /* the hub: the main button opens the case */
    'rh-cta',
    'wf-card-cta-btn',
    'wf-nav-btn.primary', 'wf-nav-btn.outline', 'wf-nav-btn.primary', 'wf-nav-btn.primary',
    /* the decision: wrong, then right */
    'lc-choice.*Just delete', 'lc-choice.*Leave both', 'lc-choice.*Correct the log',
    'wf-nav-btn.primary', { do: 'fill .*#wf-cfo-adjustment', value: 'Removed duplicate #4438' }, 'wf-nav-btn.primary',
    /* the P&L email: too short, then sent */
    'wf-cfo-pl-body-btn', { do: 'fill .*#wf-cfo-pl-body', value: 'Too short' }, 'wf-cfo-pl-body-btn',
    { do: 'fill .*#wf-cfo-pl-body', value: EMAIL }, 'wf-cfo-pl-body-btn',
    'wf-nav-btn.primary',
    { do: 'fill .*#wf-cfo-vendor-body', value: EMAIL }, 'wf-cfo-vendor-body-btn',
    'wf-nav-btn.outline', 'wf-nav-btn.primary', 'wf-nav-btn.primary',
    /* the floating buttons */
    'wf-notes-fab', { do: 'fill .*#wf-notes-textarea', value: 'Duplicate is #4438' }, 'wf-notes-panel-close', 'wf-notes-fab', 'wf-notes-fab',
    'wf-hint-fab',
    'lc-result-btn.primary',
    'wf-nav-btn.primary', 'wf-reset-fab',
    'wf-exit-fab',
    'wf-card-cta-btn', 'wf-exit-fab', 'rsNav.*Overview',
    /* Prompt Practice */
    'rh-mod.*Prompt Practice', 'prompt-item-card.*#3', 'prompt-item-card.*#6', { do: 'fill .*#var-Log_Total', value: '$20,000.00' },
    'prompt-btn-copy', { do: 'fill .*#prompt-search', value: 'vendor' }, { do: 'fill .*#prompt-search', value: 'zzz' }, { do: 'fill .*#prompt-search', value: '' },
    'prompt-item-card.*#2', 'rsNav.*Overview',
    /* the quiz, to the end */
    'rh-mod.*Deadline Quiz', 'lc-quiz-start-btn',
    'lc-choice.*actually matches', 'lc-next-btn', 'lc-choice.*Delete it silently', 'lc-next-btn', 'lc-choice.*Escalated', 'lc-next-btn',
    'lc-choice.*before debt service', 'lc-next-btn', 'lc-choice.*without any documentation', 'lc-next-btn', 'lc-choice.*Week 4', 'lc-next-btn.gold',
    'Retake quiz', 'lc-choice.*make the numbers', 'rsNav.*Quiz', 'Back to dashboard|lc-quiz-start-btn', 'rsNav.*Overview',
    /* resources and the rail */
    'rh-extra', 'summary.*Explaining', 'rsNav.*Overview', 'rh-overview|rh-mod.*Case Simulator',
    '?rsToggleBtn', '?rsToggleBtn', '?rs-card.*Deadline Quiz', '?lc-quiz-start-btn', '?rsNav.*Overview'
  ]
};
