/* The Property Manager test drive, played to the end (see ../walk.mjs). */
export const page = '/testdrive-propertymanager.html';

const tanyaTo = (st) => 'drag .*data-card=tanya.*⇒.*data-stage=' + st + '\\]';
const pick = (i) => 'q-opt \\[data-i=' + i + '\\]';
const NEXT = 'button#qNext';

export const walks = {
  /* every answer right */
  right: [
    'Start the case simulator', { wait: 1000 },
    'kcard \\[data-card=tanya\\]', pick(1), NEXT,
    tanyaTo('call'), ['ASK ABOUT', 1000], ['ASK ABOUT', 1000], ['ASK ABOUT', 1000], ['ASK ABOUT', 1000], { wait: 2000 },
    pick(1), NEXT,
    tanyaTo('tour'), 'q-opt.*4:30 PM', NEXT,
    tanyaTo('wait'), pick(1), [NEXT, 3000],
    'ws-tab.*Screening', 'app-tab .*LaTasha', 'app-tab .*Khalil', 'app-tab .*Tanya',
    'reviewed all three', pick(1), NEXT,
    'mrow', 'Compose', 'tpl-chip .*employer', 'compose-ft>button.b.pri', 'Compose', 'tpl-chip .*landlord', ['compose-ft>button.b.pri', 3000],
    'ws-tab.*Inbox', 'mrow', 'ws-tab.*Compare',
    'Recommend Khalil', pick(1), NEXT,
    'Recommend LaTasha', pick(2), NEXT,
    'ws-tab.*Pipeline', 'drag .*data-card=latasha.*⇒.*data-stage=lease\\]', 'drag .*data-card=tanya.*⇒.*data-stage=nogo\\]', ['drag .*data-card=khalil.*⇒.*data-stage=nogo\\]', 2000],
    'kcard \\[data-card=latasha\\]', 'n-sec-hd.*Activity', 'drawer-veil',
    'ws-tab.*Inbox', 'mrow.*TurboTenant — Maintenance', 'Triage now',
    ['tier.*Urgent', 3000], ['q-opt.*Photos/video', 3000],
    'vendor.*Luis', 'vendor.*Ricky', ['compose-ft>button.b.pri', 2500],
    ['q-opt.*Escalate to the OWNER', 3000],
    ['Notify tenant', 2500],
    'ws-tab.*Inbox', 'mrow', 'Study Guide', 'Start the case simulator'
  ],
  /* the wrong turns: early moves, locked tabs, wrong answers */
  wrong: [
    'ws-tab.*Inbox', 'Start the case simulator',
    tanyaTo('tour'),
    'button.*Table', 'kcard \\[data-card=khalil\\]', 'n-sec-hd.*Fields', 'n-sec-hd.*Attachments', 'drawer-hd>button.x',
    'kcard \\[data-card=tanya\\]', pick(0), NEXT,
    'kcard \\[data-card=tanya\\]', 'How do I start the call', tanyaTo('wait'),
    tanyaTo('call'), ['ASK ABOUT', 300], { wait: 1000 }, ['ASK ABOUT', 1000], ['ASK ABOUT', 1000], ['ASK ABOUT', 1000], { wait: 2000 },
    pick(0), NEXT,
    tanyaTo('tour'), 'q-opt.*10:00 AM', NEXT,
    'ws-tab.*Inbox', 'mrow.*great talking', 'Back to the board', 'ws-tab.*Inbox', 'Compose', 'tpl-chip .*denial', 'compose-ft>button.b.pri',
    'ws-tab.*Pipeline', tanyaTo('wait'), pick(3), [NEXT, 1000], 'ws-tab.*Compare', { wait: 2500 },
    'ws-tab.*Inbox', 'mrow.*3 screening reports', 'Open Screening', 'reviewed all three', pick(0), NEXT,
    'Compose', 'tpl-chip .*landlord', 'compose-ft>button.b.pri', 'Compose', 'compose-ft>button.b.pri', 'Compose', 'tpl-chip .*employer', ['compose-ft>button.b.pri', 3000],
    'ws-tab.*Pipeline', 'kcard \\[data-card=latasha\\]', 'drawer-veil',
    'ws-tab.*Compare', 'Recommend Tanya', pick(0), NEXT,
    'ws-tab.*Pipeline', 'drag .*data-card=tanya.*⇒.*data-stage=nogo\\]', 'drag .*data-card=khalil.*⇒.*data-stage=lease\\]',
    'drag .*data-card=tanya.*⇒.*data-stage=lease\\]', 'drag .*data-card=latasha.*⇒.*data-stage=nogo\\]', ['drag .*data-card=khalil.*⇒.*data-stage=nogo\\]', 2000],
    'ws-tab.*Maintenance', ['tier.*Emergency', 3000], ['q-opt.*send the plumber immediately', 3000],
    'vendor.*Thomas', 'vendor.*Charles', 'vendor.*Ricky', 'compose-hd>button', 'ws-tab.*Inbox', 'Compose', 'tpl-chip .*vendor', ['compose-ft>button.b.pri', 2500],
    'ws-tab.*Maintenance', ['q-opt.*Approve it yourself', 3000],
    ['Notify tenant', 2500], 'ws-tab.*Pipeline'
  ]
};
