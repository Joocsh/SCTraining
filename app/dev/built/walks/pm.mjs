/* The Property Manager simulation (see ../walk.mjs): the hub, the case
   simulator (the test drive inside the shell), Prompt Practice with search,
   the quiz to its result (wrong answers first), the resources and the rail. */
export const page = '/roles/property-manager.html';

export const walks = {
  all: [
    { wait: 600 },
    /* the hub's main button: the test drive in the shell's frame */
    'rh-cta', { wait: 1500 }, 'rsNav.*Overview',
    /* Prompt Practice */
    'rh-mod.*Prompt Practice', 'prompt-item-card.*#3', 'prompt-item-card.*#4', { do: 'fill .*#var-Lease_Text', value: 'Rent due on the 1st' },
    'prompt-btn-copy', { do: 'fill .*#prompt-search', value: 'deposit' }, 'prompt-item-card.*#8', { do: 'fill .*#prompt-search', value: 'zzz' }, { do: 'fill .*#prompt-search', value: '' },
    'rsNav.*Overview',
    /* the quiz, wrong answers first */
    'rh-mod.*Deadline Quiz', 'lc-quiz-start-btn',
    'lc-choice.*Truth in Lending', 'lc-next-btn', 'lc-choice.*Familial status', 'lc-next-btn', 'lc-choice.*adverse action notice', 'lc-next-btn',
    'lc-choice.*3x monthly', 'lc-next-btn', 'lc-choice.*24 hours', 'lc-next-btn', 'lc-choice.*applied consistently', 'lc-next-btn.gold',
    'Retake quiz', 'lc-choice.*Fair Housing Act', 'rsNav.*Overview',
    /* resources, the rail and the cards of the overview */
    'rh-extra', 'summary.*Applicant communication', 'summary.*Lease renewal', 'rsNav.*Overview', 'rh-overview|rh-mod.*Case Simulator',
    '?rsToggleBtn', '?rs-card.*Prompt Practice', '?rsNav.*Property Manager Case', '?rsNav.*Resources', '?rsToggleBtn', '?rsNav.*Overview'
  ]
};
