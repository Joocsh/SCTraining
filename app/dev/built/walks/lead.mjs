/* The Lead Manager simulation (see ../walk.mjs): both SOP cases played to
   their results (mixed answers in the first, right ones in the second, then
   retried), Prompt Practice, the quiz, the resources and the rail. */
export const page = '/roles/lead-manager.html';

const NEXT = 'lmsim-next-btn';
const play = (picks) => picks.flatMap((i) => ['button#lmsim-opt-' + i + '\\.', NEXT]);
/* the right answers of the second case, by option */
const RIGHT2 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2];

export const walks = {
  all: [
    { wait: 600 },
    /* the first case from the hub: wrong, partial and right answers */
    'rh-cta', 'lmsim-start-btn', 'lmsim-back-link', 'lmsim-start-btn', 'lmsim-begin-btn',
    ...play([0, 1, 1, 0, 2, 0, 2, 2, 3, 2, 1, 2]),
    'Retry This Case', 'lmsim-begin-btn', ...play([1, 1, 0]),
    /* back to the hub from the rail, then the second case, every answer right */
    'rsNav.*Overview', 'rh-mod.*Case Simulator', 'lmsim-start-btn.* §2', 'lmsim-begin-btn', ...play(RIGHT2),
    'lmsim-back-link-btn', 'lmsim-start-btn', 'lmsim-begin-btn', 'button#lmsim-opt-3\\.', 'rsNav.*Overview',
    /* Prompt Practice */
    'rh-mod.*Prompt Practice', 'prompt-item-card.*#5', { do: 'fill .*#var-Raw_Notes', value: 'met Ana, buying in May' },
    'prompt-btn-copy', 'prompt-item-card.*#8', { do: 'fill .*#prompt-search', value: 'drip' }, { do: 'fill .*#prompt-search', value: '' },
    'rsNav.*Overview',
    /* the quiz, to the end */
    'rh-mod.*Deadline Quiz', 'lc-quiz-start-btn',
    'lc-choice.*Within 1 hour', 'lc-next-btn', 'lc-choice.*Immediately', 'lc-next-btn', 'lc-choice.*Mark the lead as dead', 'lc-next-btn',
    'lc-choice.*Timeline, motivation', 'lc-next-btn', 'lc-choice.*low-pressure', 'lc-next-btn', 'lc-choice.*Appointment Set', 'lc-next-btn.gold',
    'Retake quiz', 'lc-choice.*Within 5 minutes', 'rsNav.*Overview',
    /* resources and the rail */
    'rh-extra', 'summary.*CRM note', 'rsNav.*Overview', 'rh-overview|rh-mod.*Case Simulator',
    '?rsToggleBtn', '?rs-card.*Deadline Quiz', '?rsNav.*Resources', '?rsToggleBtn', '?rsNav.*Overview'
  ]
};
