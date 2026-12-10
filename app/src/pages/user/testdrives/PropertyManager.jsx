/* ══════════════════════════════════════════════════════════
   Property Manager test drive (was testdrive-propertymanager.html).
   One case, eleven missions: a lead through the leasing pipeline, then a
   maintenance request. The plain page drew each part with innerHTML when
   something called its render function, and only then; these views keep
   that: the board, the tabs and the mission bar show the state they were
   last drawn with (a snapshot), so a change that the original did not
   redraw stays out of sight here too. Drawn parts that the original
   changed in place (a quiz answer, the call log, a picked tier) are the
   view's own state, cleared when the view is drawn again.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import Page from '../../../components/Page.jsx';
import { CSS } from '../../../lib/css.js';
import css from './propertymanager.css?raw';
import { CALL_FLOW, CARDS, FIELD_META, MISSIONS, PROP, REPORTS, STAGES, TABS, TEMPLATES, VENDORS } from './propertymanager-data.js';

const FONT = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap';
const H = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const cx = (...a) => a.filter(Boolean).join(' ');
const clone = (x) => JSON.parse(JSON.stringify(x));

/* the case: everything the original kept in globals */
function newGame() {
  return {
    S: { tab: 'board', mission: 1, score: 0, callStep: 0, callDone: false, tourSlot: null, woTier: null, woVendor: null, woStep: 0, compareDone: false, winner: null, mailSel: null, unread: 0 },
    cards: clone(CARDS), calls: clone(CALL_FLOW), mails: [], mailSeq: 1, scrSel: 'tanya',
    /* what is on screen, as last drawn */
    stage: null, view: 'tab', tabs: null, missions: null, prog: '0%',
    local: {},            /* in-place changes to the stage since it was drawn */
    drawer: null, quiz: null, compose: null, composeKind: null,
    toast: { html: '', show: false }, briefing: false, welcomed: false,
    call: null, drag: { id: null, over: null }
  };
}

export default function PropertyManagerTestDrive() {
  const ref = useRef(null);
  const [, bump] = useReducer((x) => x + 1, 0);
  const timers = useRef(new Set());
  const later = (fn, ms) => { const t = setTimeout(() => { timers.current.delete(t); fn(); }, ms); timers.current.add(t); return t; };

  if (!ref.current) {
    ref.current = newGame();
    const g = ref.current;
    /* boot: the original drew the tabs, the mission bar and the board, then opened the guide */
    g.tabs = { tab: g.S.tab, unread: g.S.unread, mission: g.S.mission };
    g.missions = g.S.mission;
    drawStage(g);
    g.briefing = true;
  }
  const g = ref.current, S = g.S;
  const card = (id) => g.cards.find((c) => c.id === id);

  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(g.toastT); clearInterval(g.callT); }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* ?embed hides the top bar (inside the Roles page) */
  useLayoutEffect(() => {
    if (!new URLSearchParams(window.location.search).has('embed')) return undefined;
    document.documentElement.classList.add('embed-pending');
    document.body.classList.add('embed');
    return () => { document.documentElement.classList.remove('embed-pending'); document.body.classList.remove('embed'); };
  }, []);

  /* ── the original's helpers ── */
  function toast(m, ms) {
    g.toast = { html: m, show: true };
    clearTimeout(g.toastT);
    g.toastT = setTimeout(() => { g.toast = { ...g.toast, show: false }; bump(); }, ms || 3000);
    bump();
  }
  function renderTabs() { g.tabs = { tab: S.tab, unread: S.unread, mission: S.mission }; bump(); }
  function renderMissions() { g.missions = S.mission; bump(); }
  function renderStage() {
    drawStage(g);
    if (S.tab === 'inbox' && g.inboxRead) { g.inboxRead = false; later(renderTabs, 0); }
    bump();
  }
  function addScore(n) { S.score += n; bump(); }
  function setMission(n, say) {
    S.mission = n;
    if (say) toast(say, 4600);
    renderMissions(); renderTabs();
    g.prog = Math.round(((n - 1) / MISSIONS.length) * 100) + '%';
  }
  function completeMissionAndAdvance(say, pts) {
    addScore(pts || 10);
    if (S.mission >= MISSIONS.length) { finish(); return; }
    setMission(S.mission + 1, say);
  }
  function switchTab(t) { S.tab = t; renderTabs(); renderStage(); window.scrollTo({ top: 0 }); }
  function pushMail(m) {
    m.id = g.mailSeq++; m.unread = true; g.mails.unshift(m);
    S.unread = g.mails.filter((x) => x.unread).length;
    renderTabs();
    if (S.tab === 'inbox') renderStage();
    toast('&#9993; New email: ' + m.sub, 3500);
  }
  const local = (patch) => { g.local = { ...g.local, ...patch }; bump(); };

  /* ── board: drag a card to a stage ── */
  function tryMove(id, to) {
    const c = card(id); if (!c || c.stage === to) return;
    if (S.mission === 8 && (id === 'latasha' || id === 'khalil' || id === 'tanya')) return moveM9(c, to);
    if (id !== 'tanya') { toast(c.nm + ' already applied — she stays in Waiting response until you compare applicants.'); return; }
    const want = { 2: 'call', 3: 'tour', 4: 'wait' }[S.mission];
    if (!want) { toast('Finish the current mission first — check Jose&rsquo;s panel on the right.'); return; }
    if (to !== want) { toast('Not yet. The IRP process says: ' + ({ call: 'phone screen BEFORE anything else', tour: 'schedule the tour now that she cleared pre-screening', wait: 'move her to Waiting response while the application processes' })[want] + '.'); return; }
    c.stage = to; renderStage();
    if (to === 'call') { c.chips = [{ t: 'Zillow', c: 'doc' }, { t: 'Screening call', c: 'warn' }]; startCall(); }
    if (to === 'tour') pickTourSlot();
    if (to === 'wait') afterWaitMove();
  }

  /* ── the card drawer ── */
  function openDrawer(id) {
    const c = card(id); if (!c) return;
    g.drawer = { c: clone(c), mission: S.mission, on: true, n: (g.drawer ? g.drawer.n : 0) + 1, closed: {} };
    document.body.classList.add('drawer-open');
    bump();
    if (c.id === 'tanya' && S.mission === 1) later(quizM1, 700);
  }
  function closeDrawer() {
    if (g.drawer) g.drawer = { ...g.drawer, on: false };
    document.body.classList.remove('drawer-open');
    bump();
  }

  /* ── a question in the box over the page ── */
  function quiz(ey, title, lead, opts, correctIdx, fbOk, fbNo, onDone, pts) {
    g.quiz = { kind: 'quiz', ey, title, lead, opts, correctIdx, fbOk, fbNo, onDone, pts, picked: null, on: true, n: (g.quiz ? g.quiz.n : 0) + 1 };
    bump();
  }
  function answer(i) {
    const q = g.quiz;
    if (q.kind === 'tour') return tourSlot(i);
    g.quiz = { ...q, picked: i };
    addScore(i === q.correctIdx ? (q.pts || 10) : 2);
  }
  function quizNext() {
    const q = g.quiz;
    g.quiz = { ...q, on: false }; bump();
    if (q.kind === 'tour') return tourDone();
    if (q.onDone) q.onDone(q.picked === q.correctIdx);
  }
  function quizM1() {
    if (S._m1) return; S._m1 = true;
    quiz('Mission 1 &middot; Read the lead', 'What doesn&rsquo;t add up on this card?',
      'Jose: "Before you ever pick up the phone, find the thing you need to ask about."',
      ['The income — $6,878 is too high for a Branch Manager',
        'Occupants says 1, but the notes mention 3 adult children',
        'The move-in date is too soon to schedule a tour',
        'Nothing — the card is clean'],
      1,
      'Exactly. 1 occupant + &ldquo;3 adult children&rdquo; in the notes is the classic under-count. If the adults live with her, every one of them must be screened on the application. You&rsquo;ll probe this on the call.',
      'Look again at field 05 vs field 09. Occupants: 1 — but the notes say &ldquo;3 adult children.&rdquo; If they live with her, they all get screened. THAT is the thread to pull on the call.',
      () => {
        card('tanya').log.unshift({ t: 'Discrepancy flagged by you', d: 'Today 8:15 AM', b: 'Occupants (1) vs notes ("3 adult children") — probe on the phone screen.' });
        completeMissionAndAdvance('Nice catch. Now drag her card into <b>Phone call</b> and run the IRP screening script.'); closeDrawer(); renderStage();
      },
      15);
  }

  /* ── the phone screening call ── */
  function startCall() {
    S.callStep = 0; S.tab = 'board';
    g.view = 'call';
    g.call = { lines: [], sec: 4, answering: false, over: false };
    clearInterval(g.callT);
    g.callT = setInterval(() => {
      if (g.view !== 'call') { clearInterval(g.callT); return; }
      g.call = { ...g.call, sec: g.call.sec + 1 }; bump();
    }, 1000);
    bump();
    renderCallOpts();
  }
  function renderCallOpts() {
    const remaining = g.calls.filter((f) => !f.done);
    if (!remaining.length) { endCallDecision(); return; }
    g.call = { ...g.call, answering: false }; bump();
  }
  function askCall(i) {
    const f = g.calls[i]; f.done = true;
    g.call = { ...g.call, lines: [...g.call.lines, { cls: 'you', html: f.ask }], answering: true }; bump();
    later(() => {
      if (!g.call) return;
      g.call = { ...g.call, lines: [...g.call.lines, { cls: 'them', html: f.ans }, { cls: 'note', html: f.note }] }; bump();
      renderCallOpts();
    }, 900);
  }
  function endCallDecision() {
    g.call = { ...g.call, answering: false, over: true }; bump();
    quiz('Mission 2 &middot; Decision point', 'How do you close this call?',
      'You verified all four script areas. Her story moved: 1 occupant &rarr; 4, "no pets" &rarr; an ESA, income includes overtime. What&rsquo;s the right move?',
      ['No go — she changed her answers three times, that&rsquo;s disqualifying',
        'Proceed &middot; clear her for a tour, note every discrepancy, and let the VERIFIED application decide later',
        'Approve her now — a Branch Manager with $6,878/mo is clearly the best lead we&rsquo;ll get',
        'Skip the paperwork and invite her straight to a tour to keep her warm'],
      1,
      'Right. Changed answers are a yellow flag, not a red one — people round up and forget. Your job is to document everything and let the TurboTenant application verify the truth. You never approve OR reject on a phone story.',
      'Careful. Changed answers alone aren&rsquo;t disqualifying (and "approving now" skips screening entirely, a fair housing and financial risk). The IRP way: document the discrepancies, clear her for a tour, and let the verified application decide.',
      () => {
        clearInterval(g.callT);
        const c = card('tanya');
        c.chips = [{ t: 'Call done', c: 'ok' }, { t: '4 occupants', c: 'warn' }, { t: 'ESA dog', c: 'warn' }];
        c.fields.occupants = '4 (corrected on call)'; c.fields.pets = 'ESA dog (letter pending)';
        c.docs.push({ ic: '&#128221;', nm: 'Call notes — IRP script', ds: 'income / occupants / ESA flags' });
        c.log.unshift({ t: 'Phone screening completed', d: 'Today 9:05 AM', b: 'Income incl. overtime; occupants 1&rarr;4; ESA dog disclosed. Cleared for a tour.' });
        S.callDone = true; S.tab = 'board';
        completeMissionAndAdvance('Good call. Every flag is documented on her card. Interview done, so now drag her to <b>Schedule tour</b>. Her thank you note just hit your Inbox.');
        seedInboxAfterCall(); renderStage();
      }, 15);
  }

  /* ── mail ── */
  function seedInboxAfterCall() {
    pushMail({ from: 'Tanya Boston', ini: 'TB', fromCol: '#E8843D', time: '9:12 AM', folder: 'in',
      sub: 'Re: 8 Lyford Key · great talking to you!',
      body: 'Hi! Thank you for the call just now. Like I said, we would love to see the condo as soon as possible. Let me know the next step!\n\nTanya',
      action: { html: 'Back to the board &#8594;', run: 'backToBoard' } });
  }
  const ACTIONS = {
    backToBoard: () => { switchTab('board'); toast('She cleared the interview. Drag her card to Schedule tour.'); },
    screening: () => switchTab('screening'),
    maint: () => switchTab('maint')
  };
  function openCompose(kind) {
    g.composeKind = kind || null;
    const tpl = kind ? TEMPLATES[kind] : { to: '', sub: '', body: '' };
    g.compose = { tpl, on: true, n: (g.compose ? g.compose.n : 0) + 1 };
    bump();
  }
  function closeCompose() { g.compose = { ...g.compose, on: false }; bump(); }
  function sendCompose() {
    closeCompose();
    const kind = g.composeKind;
    if (kind === 'employer' && S.mission === 6) { S._sentEmp = true; toast('Employer Verification Questionnaire sent. &#10003;'); addScore(8); return checkM7(); }
    if (kind === 'landlord' && S.mission === 6) { S._sentLl = true; toast('Landlord Interview Questionnaire sent. &#10003;'); addScore(8); return checkM7(); }
    if (kind === 'vendor' && S.mission === 10 && S.woStep === 2) return sentVendorWO();
    if (kind === 'denial' && S.mission === 8) return sentDenial();
    toast('Email sent.');
  }

  /* ── mission 3: the tour slot ── */
  function pickTourSlot() {
    g.quiz = { kind: 'tour', picked: null, on: true, n: (g.quiz ? g.quiz.n : 0) + 1 };
    bump();
  }
  function tourSlot(i) {
    const ok = i === 1;
    g.quiz = { ...g.quiz, picked: i };
    addScore(ok ? 10 : 4);
  }
  function tourDone() {
    const c = card('tanya');
    c.chips = [{ t: 'Tour: Tue 4:30 PM', c: 'doc' }];
    c.log.unshift({ t: 'Tour scheduled — tomorrow 4:30 PM', d: 'Today 12:02 PM', b: 'Written confirmation sent.' });
    pushMail({ from: 'You &rarr; Tanya Boston', ini: 'VA', fromCol: '#0a2647', time: '12:02 PM',
      sub: 'Confirmed: tour of 8 Lyford Key — tomorrow 4:30 PM',
      body: 'Hi Tanya,\n\nYou&rsquo;re confirmed for a tour of 8 Lyford Key, A tomorrow at 4:30 PM. I&rsquo;ll meet you at the front entrance.\n\nAddress: 8 Lyford Key, A — Hampton, VA 23666\nDuration: about 20 minutes\n\nSee you there!\nVA Property Manager — Integrity Rental Properties' });
    completeMissionAndAdvance('Tour locked and confirmed in writing. Fast-forward: the tour happened and she loved it. Now move her card to <b>Waiting response</b> and send the real TurboTenant application.');
    card('tanya').log.unshift({ t: 'Tour completed — very interested', d: 'Next day 4:55 PM', b: 'She liked the kitchen and the parking. Wants to apply.' });
    renderStage();
  }

  /* ── mission 4: the TurboTenant application ── */
  function afterWaitMove() {
    quiz('Mission 4 &middot; The real application', 'Why does IRP require the paid TurboTenant application?',
      'The $45 application (paid by the renter) pulls a full TransUnion screening. Why is this step non-negotiable?',
      ['It filters out anyone who can&rsquo;t afford $45',
        'Because self-reported data is a story — the application returns VERIFIED credit, income, evictions, and background',
        'It&rsquo;s mostly a formality the owner likes to see',
        'It replaces the phone screen so you can skip calls in the future'],
      1,
      'Exactly. Everything until now was self-reported. The report is where claims meet reality — and where lies surface. It also protects you legally: the same objective screen for every applicant.',
      'The fee matters less than what it buys: VERIFIED data. Credit, income, evictions, background — the same objective screen for every applicant, which also protects IRP on fair-housing grounds.',
      () => {
        const c = card('tanya');
        c.chips = [{ t: 'Application sent', c: 'doc' }, { t: '$45 renter-paid', c: 'warn' }];
        c.log.unshift({ t: 'TurboTenant application sent (all 4 adult occupants)', d: 'Day 3', b: '' });
        pushMail({ from: 'TurboTenant', ini: 'TT', fromCol: '#0E6FB0', time: 'Day 3',
          sub: 'Application invite sent — 8 Lyford Key, A',
          body: 'Your applicant received an invitation to apply.\n\nProperty: 8 Lyford Key, A\nScreening: Full TransUnion report (credit, eviction, criminal, income insights)\nFee: $45 — paid by the renter\n\nYou will be notified when reports are ready.' });
        toast('Application sent. Reports take a day or two&hellip;');
        later(() => {
          pushMail({ from: 'TurboTenant', ini: 'TT', fromCol: '#0E6FB0', time: 'Day 5',
            sub: '&#128202; 3 screening reports ready — 8 Lyford Key, A',
            body: 'Reports are ready for:\n\n• Tanya Boston (+ household)\n• LaTasha Joyner\n• Khalil Green\n\nOpen the Screening workspace to review verified results side by side with each applicant&rsquo;s claims.',
            action: { html: 'Open Screening &#8594;', run: 'screening' } });
          completeMissionAndAdvance('Reports are in — and there are now THREE applicants for this unit. Open the <b>Screening</b> tab and compare claims vs verified data.');
          card('tanya').chips = [{ t: 'Report ready', c: 'ok' }];
          card('tanya').docs.push({ ic: '&#128202;', nm: 'TransUnion report (household)', ds: 'credit 692 · income $5,910' });
          card('latasha').docs.push({ ic: '&#128202;', nm: 'TransUnion report', ds: 'credit 718 · income $4,650' });
          card('khalil').docs.push({ ic: '&#128202;', nm: 'TransUnion report', ds: 'credit 664 · eviction (dismissed)' });
          renderStage();
        }, 2600);
      }, 12);
  }

  /* ── mission 6: the questionnaires ── */
  function checkM7() {
    if (S._sentEmp && S._sentLl) {
      toast('Both questionnaires out. Responses land in your inbox&hellip;');
      later(() => {
        pushMail({ from: 'BayPort Credit Union — HR', ini: 'BC', fromCol: '#2F80D9', time: 'Day 6',
          sub: 'RE: Employment Verification — completed',
          body: 'We completed your Employer Verification Questionnaire for the applicant.\n\n• Position: Branch Manager — confirmed\n• Tenure: 6 years 2 months\n• Base income: $5,910/month — confirmed\n• Overtime: variable, not guaranteed\n• Employment outlook: stable\n\nSubmitted via your Google Form.' });
        pushMail({ from: 'Prior Landlord (Tanya)', ini: 'PL', fromCol: '#7A5AE0', time: 'Day 6',
          sub: 'RE: Landlord Interview Questionnaire — completed',
          body: 'I filled out your questionnaire.\n\n• Tenant for 4 years\n• Late payments: 1 (holiday season, paid within grace period)\n• Property condition: excellent, very clean\n• Complaints: none\n• Would I rent to her again: YES — I&rsquo;m only ending the lease because I&rsquo;m selling the house.\n\nGood tenant. You&rsquo;d be lucky to have her.' });
        card('tanya').docs.push({ ic: '&#128196;', nm: 'Employer verification', ds: 'confirmed $5,910 base' }, { ic: '&#128196;', nm: 'Landlord reference', ds: '"would rent again: YES"' });
        card('tanya').log.unshift({ t: 'Employer + landlord verifications received', d: 'Day 6', b: 'Both strong. File is complete.' });
        completeMissionAndAdvance('Verifications came back strong for Tanya. Everything now lives on her card — one file, one place. Time to decide: open the <b>Compare</b> tab.');
        renderStage();
      }, 2400);
    } else {
      toast('One down — now send the other questionnaire (use the templates).');
    }
  }

  /* ── mission 8: close the pipeline ── */
  function moveM9(c, to) {
    if (!S.winner) { toast('First pick your recommendation in the Compare tab.'); return; }
    const isWinner = c.id === S.winner;
    if (isWinner && to !== 'lease') { toast('Owner approved ' + c.nm + ' — the winner goes to Make a Lease.'); return; }
    if (!isWinner && to !== 'nogo') { toast(c.nm + ' was not selected — they go to No go, with a professional denial email.'); return; }
    c.stage = to;
    if (isWinner) {
      c.chips = [{ t: 'Lease drafting', c: 'ok' }];
      c.log.unshift({ t: 'Moved to Make a Lease — Owner approved', d: 'Day 7', b: 'Deposit to Hold requested. Lease + VRLTA docs being prepared in TurboTenant.' });
      toast('&#127881; ' + c.nm + ' is your new tenant-to-be. Lease package started.');
      addScore(8);
    } else {
      c.chips = [{ t: 'Denied — emailed', c: 'bad' }];
      c.log.unshift({ t: 'Moved to No go — denial email sent', d: 'Day 7', b: 'Professional adverse-action style email, same day.' });
      pushMail({ from: 'You &rarr; ' + c.nm, ini: 'VA', fromCol: '#0a2647', time: 'Day 7',
        sub: 'Update on your application — 8 Lyford Key', body: TEMPLATES.denial.body });
      addScore(6);
    }
    renderStage();
    const placed = g.cards.filter((x) => ['lease', 'nogo'].includes(x.stage)).length;
    if (placed === 3) {
      completeMissionAndAdvance('Pipeline closed like a pro: one lease, two respectful denials, full paper trail. Two weeks later&hellip; your phone buzzes. The <b>Maintenance</b> tab just unlocked.');
      later(seedMaintenance, 1200);
    }
  }
  function sentDenial() { toast('Denial email sent — professional and same-day. &#10003;'); }

  /* ── mission 5: the screening reports ── */
  function doneScreening() {
    quiz('Mission 5 &middot; Reading the report', 'What did the verified data just teach you?',
      'Tanya claimed 729 credit and $6,878/month. TransUnion says 692 and $5,910 verified base.',
      ['She lied badly — automatic No go',
        'The claims were inflated but the VERIFIED numbers still clear IRP&rsquo;s bar (620+ credit, 3&times; rent) — she stays in the running',
        'Ignore the report; the landlord reference matters more than numbers',
        'Ask her to explain the 37-point difference before doing anything else'],
      1,
      'Right. People round up — that&rsquo;s exactly why you verify. What matters is that the TRUE numbers clear the bar: 692 &ge; 620, and $5,910 = 4.6&times; rent. The report turned her story into facts you can defend.',
      'The point of screening isn&rsquo;t to punish optimism — it&rsquo;s to decide on FACTS. Her verified numbers (692, $5,910 = 4.6&times; rent) still clear IRP&rsquo;s bar. She stays in; the inflation goes in your notes.',
      () => { completeMissionAndAdvance('Now verify the humans behind the numbers: from the <b>Inbox</b>, send the <b>employer</b> and <b>landlord</b> questionnaires (both templates are loaded).'); switchTab('inbox'); },
      12);
  }

  /* ── mission 7: the recommendation ── */
  function pickWinner(id) {
    if (id === 'khalil') {
      quiz('Hold on', 'Khalil fails a hard rule',
        'His verified income is $3,780 — below the 3&times; rent bar of $3,825. Hard rules exist precisely so decisions aren&rsquo;t personal. What do you do?',
        ['Recommend him anyway — $45 short is basically nothing', 'Apply the rule consistently and pick between the two qualified applicants', 'Lower the rent so he qualifies'],
        1,
        'Correct. Applying written criteria the same way to every applicant is what keeps IRP consistent — and defensible under fair housing law. Exceptions belong to the Owner alone, and none was authorized.',
        'Tempting — but written criteria applied unevenly is exactly how fair-housing complaints start. The rule is the rule for everyone; only the Owner can authorize an exception, and none was.',
        () => {}, 8);
      return;
    }
    quiz('Mission 7 &middot; Final check', 'Who gives FINAL approval on a tenant application?',
      'You are Level 1 (VA Property Manager). You recommend ' + card(id).nm + '. Per the IRP authority levels, who signs off?',
      ['You — that&rsquo;s what the comparison sheet is for', 'Esteban (Lead PM) — he approves and it&rsquo;s done', 'William McClung (Owner) — Level 3: final approval on ALL tenant applications'],
      2,
      'Exactly. You prepare the package, Esteban reviews it, but final approval on every application is Level 3 — the Owner. You recommend; you never approve.',
      'Close — Esteban reviews your package, but the IRP authority table is explicit: final approval on ALL tenant applications sits with the Owner (Level 3). You recommend; you never approve.',
      () => {
        S.winner = id; S.compareDone = true;
        g.cards.forEach((c) => { c.locked = false; });   /* every applicant can now be moved on the board */
        const w = card(id);
        w.log.unshift({ t: 'Recommended to Esteban &rarr; Owner approved', d: 'Day 7', b: 'Approval package: comparison sheet + reports + references.' });
        completeMissionAndAdvance('Owner approved <b>' + w.nm + '</b>. Close the pipeline on the board: winner &rarr; Make a Lease, the rest &rarr; No go.');
        renderStage();
      }, 12);
  }

  /* ── missions 9 to 11: maintenance ── */
  function seedMaintenance() {
    pushMail({ from: 'TurboTenant — Maintenance', ini: 'TT', fromCol: '#0E6FB0', time: 'Day 21 · 7:58 AM',
      sub: '&#128680; New maintenance request — 8 Lyford Key, A',
      body: 'Tenant: LaTasha Joyner\nProperty: 8 Lyford Key, A\nSubmitted: 7:58 AM (during your morning check-in window)\n\n"Water is leaking from the bottom of the water heater in the utility closet. There is a puddle spreading on the floor. It was fine last night."\n\nOpen the Maintenance workspace to triage.',
      action: { html: 'Triage now &#8594;', run: 'maint' } });
  }
  function triage(i, ok) {
    local({ tier: { i, ok } });
    addScore(ok ? 12 : 4);
    later(() => { S.woStep = 1; setMission(10, 'Tier set. Now get eyes on it BEFORE spending money — and never ask a tenant to do repairs.'); renderStage(); }, 2600);
  }
  function photoStep(i, ok) {
    local({ photo: { i, ok } });
    addScore(ok ? 10 : 4);
    later(() => {
      pushMail({ from: 'LaTasha Joyner', ini: 'LJ', fromCol: '#4A90C9', time: 'Day 21 · 8:20 AM',
        sub: 'RE: photos of the leak', body: 'Valve is closed, leak slowed a lot. Photos attached — it&rsquo;s coming from the bottom of the tank.',
        attach: ['&#128247; leak-1.jpg', '&#128247; leak-2.jpg', '&#127909; leak-video.mp4'] });
      S.woStep = 2; renderStage();
    }, 2600);
  }
  function pickVendor(id) {
    if (id !== 'plumber') {
      local({ vend: 'A water heater leak is plumbing. ' + VENDORS.find((v) => v.id === id).nm.split(' — ')[0] + ' would just refer you back to Ricky and bill for the visit. Pick again.' });
      addScore(2); return;
    }
    addScore(10); S.woVendor = 'plumber';
    toast('Right call. Now email Ricky the work order — the template is loaded.');
    openCompose('vendor');
  }
  function sentVendorWO() {
    addScore(8);
    toast('Work order sent to Ricky. &#10003;');
    later(() => {
      pushMail({ from: 'Ricky — Plumber', ini: 'RP', fromCol: '#D97A2A', time: 'Day 21 · 11:40 AM',
        sub: 'RE: Work Order — diagnosis & estimate',
        body: 'Went by this morning. Tank is 11 years old and corroded at the base — not worth repairing.\n\nESTIMATE:\n• New 40-gal water heater (supply + install + haul away): $685\n• Can install tomorrow morning if approved today.\n\nWaiting on your go-ahead.\n— Ricky',
        action: { html: 'Handle the estimate &#8594;', run: 'maint' } });
      S.woStep = 3; setMission(11, 'The estimate is $685. Think hard about WHO can approve that number.');
      renderStage();
    }, 1800);
  }
  function estimate(i, ok) {
    local({ est: { i, ok } });
    addScore(ok ? 14 : 4);
    later(() => {
      pushMail({ from: 'William McClung — Owner', ini: 'WM', fromCol: '#1E9E63', time: 'Day 21 · 1:05 PM',
        sub: 'RE: $685 water heater — APPROVED',
        body: 'Approved. Good documentation — the photos made this an easy call.\n\nTell Ricky to proceed tomorrow morning. Make sure LaTasha gets the appointment window today.\n\n— W.M.' });
      S.woStep = 4; renderStage();
    }, 2800);
  }
  function closeWO() {
    addScore(10);
    pushMail({ from: 'You &rarr; LaTasha Joyner', ini: 'VA', fromCol: '#0a2647', time: 'Day 22 · 4:10 PM',
      sub: 'Your water heater is replaced &#10003; — quick 1-5 rating?',
      body: 'Hi LaTasha,\n\nRicky finished installing your new water heater this morning — you should have full hot water now.\n\nWhen you have 10 seconds, how did we do on this repair? Reply with a rating 1-5.\n\nThank you for reporting it early and closing the valve — that saved the floor!\n\nVA Property Manager — Integrity Rental Properties' });
    later(() => {
      pushMail({ from: 'LaTasha Joyner', ini: 'LJ', fromCol: '#4A90C9', time: 'Day 22 · 5:02 PM',
        sub: 'RE: rating', body: '5/5!! Ricky was fast and super clean about it. Thank you for handling this so quickly!! &#11088;&#11088;&#11088;&#11088;&#11088;' });
      finish();
    }, 1600);
  }

  /* ── the end ── */
  function finish() {
    S.mission = MISSIONS.length + 1; renderMissions(); g.prog = '100%';
    g.view = 'done'; g.doneScore = S.score;
    bump();
    toast('&#127881; Simulation complete — PM Score ' + S.score);
  }
  function showGuide() { g.briefing = true; bump(); }
  function hideGuide() {
    g.briefing = false; bump();
    if (!g.welcomed) { g.welcomed = true; later(() => toast('&#128075; New lead just landed from Zillow. Check the board.'), 600); }
  }

  /* ── drag and drop on the board ── */
  const dnd = {
    start: (id) => { g.drag = { ...g.drag, id }; bump(); },
    end: () => { g.drag = { id: null, over: g.drag.over }; bump(); },
    over: (e, st) => { e.preventDefault(); if (g.drag.over !== st) { g.drag = { ...g.drag, over: st }; bump(); } },
    leave: (st) => { if (g.drag.over === st) { g.drag = { ...g.drag, over: null }; bump(); } },
    drop: (e, st) => { e.preventDefault(); g.drag = { ...g.drag, over: null }; bump(); if (g.drag.id) tryMove(g.drag.id, st); }
  };

  const ctx = { g, S, toast, switchTab, openDrawer, closeDrawer, openCompose, renderStage, doneScreening, pickWinner, triage, photoStep, pickVendor, estimate, closeWO, askCall, dnd, ACTIONS,
    selectMail: (id) => { S.mailSel = id; renderStage(); }, selectReport: (k) => { g.scrSel = k; renderStage(); },
    toggleSec: (k) => { g.drawer = { ...g.drawer, closed: { ...g.drawer.closed, [k]: !g.drawer.closed[k] } }; bump(); } };

  const tabs = g.tabs, mission = g.missions;
  const total = MISSIONS.length, complete = mission > total, cur = complete ? null : MISSIONS[mission - 1];
  const phase = complete ? 'Case complete' : (mission >= 9 ? 'Phase 2 &middot; Maintenance' : 'Phase 1 &middot; Leasing pipeline');

  return (
    <Page title="Property Manager Simulator · SkillCloud Academy" css={[FONT, CSS.topbar]}>
      <style>{css}</style>
      <header className="scbar">
        <a className="scbar-back" href="index.html#simulations"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" /></svg><span>Roles</span></a>
        <span className="scbar-id"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg><span className="scbar-name">SkillCloud</span></span>
        <span className="scbar-sep">/</span>
        <span className="scbar-ctx">Property Manager<em>Simulator</em></span>
        <div className="scbar-right">
          <span className="scbar-safe"><i></i>Practice sandbox<span>&middot; no real person is contacted</span></span>
        </div>
      </header>

      <div className="wsbar">
        <span className="ws-id"><span className="ws-logo">IRP</span> Integrity Rental · PM Workspace</span>
        <div className="ws-tabs" id="wsTabs">
          {TABS.map((t) => {
            const locked = tabs.mission < t.min;
            return (
              <button key={t.id} className={cx('ws-tab', tabs.tab === t.id && 'on', locked && 'locked')}
                onClick={() => (locked ? toast('That workspace unlocks at mission ' + t.min + '.') : switchTab(t.id))}>
                {t.nm}{t.id === 'inbox' && tabs.unread > 0 ? <span className="bub">{tabs.unread}</span> : null}
              </button>
            );
          })}
        </div>
        <div className="ws-right">
          <button className="guide-btn" onClick={showGuide}>&#128214; Study Guide</button>
          <span className="score-chip">PM SCORE <b id="scoreVal">{S.score}</b></span>
          <span className="avatar-you" title="You — VA Property Manager">VA</span>
        </div>
      </div>

      <Briefing on={g.briefing} hideGuide={hideGuide} />

      <div className="guide">
        <div className="guide-inner">
          <span className="g-ava" title="Jose — Internal Trainer, IRP Onboarding Program">J</span>
          <div className="g-main" id="missionList">
            {complete ? (
              <>
                <div className="g-eyebrow" {...H(phase + ' &middot; 12 of 12 done')} />
                <div className="g-title">Case complete — every stage, start to finish</div>
                <div className="g-body">Review your PM Score below, or run the case again to try different decisions.</div>
              </>
            ) : (
              <>
                <div className="g-eyebrow" {...H(phase + ' &middot; Mission ' + cur.n + ' of ' + total)} />
                <div className="g-title">{cur.t}</div>
                <div className="g-body" {...H(cur.b)} />
                <div className="g-tip" {...H('&#128161; ' + cur.tip)} />
              </>
            )}
          </div>
          <div className="trail-wrap"><div className="trail" id="trail">
            {MISSIONS.slice(0, Math.min(mission, total)).map((m) => {
              const isNow = !complete && m.n === mission;
              return <span key={m.n} className={cx('t-dot', m.n < mission || complete ? 'done' : 'now', isNow && 'pop')} title={m.n + '. ' + m.t}>{isNow ? m.n : ''}</span>;
            })}
          </div></div>
        </div>
        <div className="pm-progress"><i id="pmProg" style={{ width: g.prog }}></i></div>
      </div>
      <div className="stage-area"><div id="stage"><Stage ctx={ctx} /></div></div>

      <div className={cx('drawer-veil', g.drawer && g.drawer.on && 'on')} id="drawerVeil" onClick={closeDrawer}></div>
      <div className={cx('drawer', g.drawer && g.drawer.on && 'on')} id="drawer">{g.drawer ? <Drawer key={g.drawer.n} ctx={ctx} /> : null}</div>
      <div className={cx('compose-veil', g.compose && g.compose.on && 'on')} id="composeVeil" onClick={(e) => { if (e.target === e.currentTarget) closeCompose(); }}>
        <div className="compose" id="composeBox">{g.compose ? <Compose key={g.compose.n} tpl={g.compose.tpl} closeCompose={closeCompose} sendCompose={sendCompose} openCompose={openCompose} /> : null}</div>
      </div>
      <div className={cx('q-veil', g.quiz && g.quiz.on && 'on')} id="qVeil"><div className="q-box" id="qBox">{g.quiz ? <QuizBox q={g.quiz} answer={answer} next={quizNext} /> : null}</div></div>
      <div className={cx('toast', g.toast.show && 'show')} id="toast" {...H(g.toast.html)} />
    </Page>
  );
}

/* the stage as last drawn: a copy of the case taken when it was drawn */
function drawStage(g) {
  g.view = 'tab';
  g.local = {};
  g.inboxRead = false;
  if (g.S.tab === 'inbox') {
    const m = g.mails.find((x) => x.id === g.S.mailSel) || g.mails[0];
    if (m && m.unread) { m.unread = false; g.S.unread = g.mails.filter((x) => x.unread).length; g.inboxRead = true; }
  }
  g.stage = { S: clone(g.S), cards: clone(g.cards), mails: clone(g.mails), scrSel: g.scrSel };
}

function Stage({ ctx }) {
  const { g } = ctx;
  if (g.view === 'call') return <CallView ctx={ctx} />;
  if (g.view === 'done') return <DoneView score={g.doneScore} />;
  const v = { board: Board, inbox: Inbox, screening: Screening, compare: Compare, maint: Maint }[g.stage.S.tab];
  return v({ ctx, st: g.stage });
}

function Board({ ctx, st }) {
  const { S, cards } = st, { g, dnd, toast, openDrawer } = ctx;
  return (
    <>
      <div className="board-hd">
        <div><div className="eyebrow">Pillar 1 &middot; Onboarding &amp; Leasing</div>
          <h1>{'Leasing Pipeline · ' + PROP.short}</h1></div>
        <div className="vw"><button className="on">&#128203; Board</button><button onClick={() => toast('Table and calendar views exist in Notion/Asana — the board is where the pipeline lives.')}>&#9707; Table</button></div>
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--faint)' }}>Drag cards between stages &middot; click a card to open it</span>
      </div>
      {S.mission === 1 ? <div className="banner-tip">&#128071; <div><b>Start here:</b> click Tanya&rsquo;s card in <b>New lead</b> and read every field like a detective. Then drag her to the next stage the process calls for.</div></div> : null}
      <div className="board">
        {STAGES.map((stg) => {
          const list = cards.filter((c) => c.stage === stg.id);
          return (
            <div key={stg.id} className={cx('col', g.drag.over === stg.id && 'dragover')} data-stage={stg.id}
              onDragOver={(e) => dnd.over(e, stg.id)} onDragLeave={() => dnd.leave(stg.id)} onDrop={(e) => dnd.drop(e, stg.id)}>
              <div className="col-hd"><span className={'tag ' + stg.cls}>{stg.nm}</span><span className="cnt">{list.length}</span></div>
              {list.length ? list.map((c) => (
                <div key={c.id} className={cx('kcard', c.id === 'tanya' && S.mission === 1 && 'pulse', g.drag.id === c.id && 'dragging')} draggable={c.locked ? 'false' : 'true'} data-card={c.id}
                  onClick={() => openDrawer(c.id)}
                  onDragStart={c.locked ? undefined : () => dnd.start(c.id)} onDragEnd={c.locked ? undefined : dnd.end}>
                  <div className="knm"><span className="kava" style={{ background: c.col }}>{c.ini}</span>{' ' + c.nm + ' '}{c.isNew ? <span className="kchip warn">NEW</span> : null}</div>
                  <div className="kprop">{PROP.short + ' \u00b7 $' + PROP.rent + '/mo'}</div>
                  <div className="krow">{c.chips.map((ch, i) => <span key={i} className={'kchip ' + ch.c}>{ch.t}</span>)}</div>
                  <div className="kfoot"><span>{'\u{1F4CE} ' + c.docs.length + ' docs'}</span><span>{'\u{1F5E8} ' + c.log.length}</span></div>
                </div>
              )) : <div className="empty-slot">empty</div>}
            </div>
          );
        })}
      </div>
    </>
  );
}

function Drawer({ ctx }) {
  const { g, closeDrawer, toast, toggleSec } = ctx;
  const { c, mission, closed } = g.drawer;
  const st = STAGES.find((s) => s.id === c.stage);
  const sec = (k, head, body) => (
    <div className={cx('n-sec', closed[k] && 'closed')}>
      <div className="n-sec-hd" onClick={() => toggleSec(k)}><span className="tri">&#9660;</span> {head}</div>
      {body}
    </div>
  );
  let cta = <button className="b ghost" onClick={closeDrawer}>Close</button>;
  if (c.id === 'tanya' && mission === 2 && c.stage === 'new') {
    cta = <><button className="b ghost" onClick={closeDrawer}>Close</button><button className="b pri" onClick={() => { closeDrawer(); toast('Drag her card into Phone call on the board — you run the pipeline by moving the card.'); }}>How do I start the call?</button></>;
  }
  return (
    <>
      <div className="drawer-hd" style={{ position: 'relative' }}>
        <span className={'stg tag ' + st.cls}>{st.nm}</span>
        <h2>{c.nm}</h2>
        <div className="sub">{PROP.addr + ' \u00b7 $' + PROP.rent + '/mo'}</div>
        <button className="x" onClick={closeDrawer}>&#10005;</button>
      </div>
      <div className="drawer-bd">
        {sec('fields', 'Fields', (
          <div className="n-sec-bd">
            {FIELD_META.map((f) => {
              const flag = (c.id === 'tanya' && f[0] === 'occupants' && mission <= 2) ? <span className="n-flag">&#9888; vs notes?</span>
                : (c.id === 'tanya' && f[0] === 'notes' && mission <= 2) ? <span className="n-flag">&#9888; 3 adult children?</span> : null;
              return (
                <div key={f[0]} className="n-field"><div className="k"><span className="ic" {...H(f[1])} />{f[2]}</div>
                  <div className="v">{f[0] === 'pets' ? <span className="sel" style={{ background: '#7A5AE0' }}>{c.fields.pets + ' \u25BE'}</span> : c.fields[f[0]]}{flag}</div></div>
              );
            })}
          </div>
        ))}
        {sec('attach', <>Attachments <span style={{ color: 'var(--faint)', fontWeight: 500 }}>{c.docs.length}</span></>, (
          <div className="n-sec-bd"><div className="n-attach">
            {c.docs.length ? c.docs.map((d, i) => <div key={i} className="n-doc"><span className="dic" {...H(d.ic)} /><b>{d.nm}</b><span className="ds">{d.ds}</span></div>)
              : <div style={{ fontSize: '12.5px', color: 'var(--faint)', padding: '6px 0' }}>Nothing here yet — every document you collect lands on this card, so the whole file lives in one place.</div>}
          </div></div>
        ))}
        {sec('act', 'Activity', (
          <div className="n-sec-bd"><div className="n-act">
            {c.log.map((l, i) => <div key={i} className={cx('ae', i === 0 && 'hot')}><div className="at" {...H(l.t)} /><div className="ad">{l.d}</div>{l.b ? <div className="ab" {...H(l.b)} /> : null}</div>)}
          </div></div>
        ))}
      </div>
      <div className="drawer-cta">{cta}</div>
    </>
  );
}

function QuizBox({ q, answer, next }) {
  const done = q.picked !== null;
  if (q.kind === 'tour') {
    const ok = q.picked === 1;
    const opts = ['Tomorrow &middot; 10:00 AM', 'Tomorrow &middot; 4:30 PM', 'Friday &middot; 9:00 AM'];
    return (
      <>
        <div className="q-ey">Mission 3 &middot; Schedule the tour</div>
        <h3>Pick a tour slot for Tanya</h3>
        <p className="lead">She said afternoons work best after 4 PM (she manages a bank branch until 3:30).</p>
        <div className="q-opts">
          {opts.map((o, i) => <button key={i} className={cx('q-opt', q.picked === i && (ok ? 'correct' : 'wrong'))} disabled={done} onClick={() => answer(i)} {...H(o)} />)}
        </div>
        <div className={cx('q-fb', done && (ok ? 'ok' : 'no'))} id="qFb" {...H(!done ? '' : ok ? '&#10003; 4:30 PM works with her schedule — you listened on the call. Confirmation email goes out in writing, instantly.' : 'She told you on the call she works at a bank until 3:30. Morning slots force a reschedule — pick around YOUR lead&rsquo;s life, not your calendar. (Auto-corrected to 4:30 PM.)')} />
        <div className={cx('q-foot', !done && 'hidden')} id="qFoot"><button className="b pri" id="qNext" onClick={done ? next : undefined}>Confirm &amp; send &#9993;</button></div>
      </>
    );
  }
  const right = q.picked === q.correctIdx;
  return (
    <>
      <div className="q-ey" {...H(q.ey)} /><h3 {...H(q.title)} /><p className="lead" {...H(q.lead)} />
      <div className="q-opts">
        {q.opts.map((o, i) => (
          <button key={i} className={cx('q-opt', done && i === q.correctIdx && 'correct', done && i === q.picked && !right && 'wrong')} data-i={i} disabled={done}
            onClick={() => answer(i)} {...H(o)} />
        ))}
      </div>
      <div className={cx('q-fb', done && (right ? 'ok' : 'no'))} id="qFb" {...H(!done ? '' : right ? '&#10003; ' + q.fbOk : '&#10007; ' + q.fbNo)} />
      <div className={cx('q-foot', !done && 'hidden')} id="qFoot"><button className="b pri" id="qNext" onClick={done ? next : undefined}>Continue &#8594;</button></div>
    </>
  );
}

function CallView({ ctx }) {
  const { g, askCall } = ctx;
  const log = useRef(null);
  const { lines, sec, answering, over } = g.call;
  useLayoutEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [lines.length]);
  const timer = sec > 59 ? '01:' + String(sec - 60).padStart(2, '0') : '00:' + String(sec).padStart(2, '0');
  const remaining = g.calls.filter((f) => !f.done);
  return (
    <div className="call-wrap">
      <div className="board-hd"><div><div className="eyebrow">Pillar 1 &middot; Screening call</div><h1>Phone Screening · IRP Interview Script</h1></div></div>
      <div className="call-shell">
        <div className="call-top">
          <span className="cava">TB</span>
          <div><div className="cnm">Tanya Boston</div><div className="cst"><span className="dotlive"></span> On call &middot; +1 757 555 9339</div></div>
          <span className="call-timer" id="callTimer">{timer}</span>
        </div>
        <div className="call-log" id="callLog" ref={log}>
          <div className="cl-line them">Hello? Yes, hi! I was hoping you&rsquo;d call about the Hampton condo!</div>
          {lines.map((l, i) => <div key={i} className={'cl-line ' + l.cls} {...H(l.html)} />)}
        </div>
        <div className="call-opts" id="callOpts">
          {over ? null : answering ? <div style={{ color: '#8FD9E2', fontSize: '12.5px', padding: '6px 2px' }}>Tanya is answering&hellip;</div>
            : remaining.map((f) => (
              <button key={f.q} className="co" onClick={() => askCall(g.calls.indexOf(f))} {...H('<span class="tag-q">ASK ABOUT ' + f.q + '</span>' + f.ask)} />
            ))}
        </div>
      </div>
      <div className="script-note">&#128214; <b>IRP Phone Interview Script:</b> verify income, occupants, pets, and move-in date on every screening call — in whatever order the conversation allows. Warm but thorough. You are qualifying, not selling.</div>
    </div>
  );
}

const linkify = (body) => body.replace(/(https:\/\/docs\.google\.com\S+)/g, '<a class="qlink" href="$1" target="_blank" rel="noopener">$1</a>');

function Inbox({ ctx, st }) {
  const { S, mails } = st, { openCompose, selectMail, ACTIONS } = ctx;
  const m = mails.find((x) => x.id === S.mailSel) || mails[0];
  return (
    <>
      <div className="board-hd"><div><div className="eyebrow">Communication hub &middot; questionnaires, confirmations &amp; vendors</div><h1>Inbox · pm@integrityrental.example</h1></div>
        <button className="b pri sm" style={{ marginLeft: 'auto' }} onClick={() => openCompose()}>&#9998; Compose</button></div>
      <div className="mailbox">
        <div className="mail-list">
          <div className="mail-list-hd"><b>Inbox</b><span style={{ fontSize: '11.5px', color: 'var(--faint)' }}>{mails.length + ' messages'}</span></div>
          {mails.length ? mails.map((x) => (
            <div key={x.id} className={cx('mrow', x.unread && 'unread', m && x.id === m.id && 'on')} onClick={() => selectMail(x.id)}>
              <div className="mfrom" {...H(x.from + '<span class="mt">' + x.time + '</span>')} />
              <div className="msub" {...H(x.sub)} />
              <div className="mprev" {...H(x.body.slice(0, 52) + '&hellip;')} />
            </div>
          )) : <div style={{ padding: '30px 16px', color: 'var(--faint)', fontSize: '12.5px', textAlign: 'center' }}>No mail yet.</div>}
        </div>
        <div className="mview">
          {m ? (
            <>
              <div className="mv-sub" {...H(m.sub)} />
              <div className="mv-meta"><span className="mv-ava" style={{ background: m.fromCol }}>{m.ini}</span><div><b style={{ color: 'var(--ink)' }} {...H(m.from)} /><br />{'to you \u00b7 ' + m.time}</div></div>
              <div className="mail-body" {...H(linkify(m.body))} />
              {m.attach && m.attach.length ? <div className="mail-attach">{m.attach.map((a, i) => <span key={i} className="ma" {...H(a)} />)}</div> : null}
              {m.action ? <div className="mv-actions"><button className="b pri sm" onClick={ACTIONS[m.action.run]} {...H(m.action.html)} /></div> : null}
            </>
          ) : <div style={{ padding: '60px', textAlign: 'center', color: 'var(--faint)' }}>Select a message.</div>}
        </div>
      </div>
    </>
  );
}

function Compose({ tpl, closeCompose, sendCompose, openCompose }) {
  return (
    <>
      <div className="compose-hd"><span>New Message</span><button onClick={closeCompose} style={{ color: '#9fb4c9' }}>&#10005;</button></div>
      <div className="compose-bd">
        <div className="c-line"><span className="lbl">To</span><input id="cmTo" defaultValue={tpl.to} /></div>
        <div className="c-line"><span className="lbl">Subject</span><input id="cmSub" defaultValue={tpl.sub} /></div>
        <textarea id="cmBody" defaultValue={tpl.body}></textarea>
      </div>
      <div className="compose-ft">
        <button className="b pri sm" onClick={sendCompose}>Send &#9993;</button>
        <span style={{ fontSize: '11.5px', color: 'var(--faint)' }}>Templates:</span>
        {['employer', 'landlord', 'vendor', 'denial'].map((k) => <button key={k} className="tpl-chip" onClick={() => openCompose(k)}>{k}</button>)}
      </div>
    </>
  );
}

function Screening({ ctx, st }) {
  const { S, scrSel } = st, { selectReport, doneScreening } = ctx;
  const r = REPORTS[scrSel];
  return (
    <>
      <div className="tt-hd">
        <span className="tt-logo"><i>turbo</i>tenant</span>
        <span className="tt-note">Screening reports &middot; TransUnion &middot; $45 paid by each renter</span>
      </div>
      <div className="app-tabs">
        {Object.entries(REPORTS).map(([k, x]) => (
          <button key={k} className={cx('app-tab', scrSel === k && 'on')} onClick={() => selectReport(k)}>
            <span className="mv-ava" style={{ width: '24px', height: '24px', fontSize: '10px', background: x.col }}>{x.ini}</span>{x.nm}
            <span className="st" style={{ background: x.score >= 700 ? 'var(--green-bg)' : 'var(--yellow-bg)', color: x.score >= 700 ? 'var(--green)' : 'var(--yellow)' }}>{x.score}</span>
          </button>
        ))}
      </div>
      <div className="report">
        <div className="rp-top">
          <span className="rava" style={{ background: r.col }}>{r.ini}</span>
          <div><div className="rnm">{r.nm}</div><div className="rsub">{'8 Lyford Key, A \u00b7 Report received ' + r.paid + ' \u00b7 \u{1F6E1} Identity Verified'}</div></div>
          <div className="paid-tag"><div className="p1">PAID BY RENTER</div><div className="p2">Full TransUnion screen</div></div>
        </div>
        <div style={{ display: 'flex', gap: '26px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.5px', color: 'var(--muted)' }}>VERIFIED CREDIT SCORE</div>
            <div style={{ fontSize: '34px', fontWeight: 800, color: 'var(--ink)' }}>{r.score}</div>
          </div>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <div className="gaugebar"><i style={{ left: ((r.score - 300) / 550) * 100 + '%' }}></i></div>
            <div className="gauge-scale"><span>300</span><span>620 — IRP minimum</span><span>850</span></div>
          </div>
        </div>
        <table className="vs-table">
          <thead><tr><th style={{ width: '190px' }}>Item</th><th>What they told you</th><th>What TransUnion / documents verified</th><th style={{ width: '120px' }}></th></tr></thead>
          <tbody>
            {r.rows.map((row, i) => (
              <tr key={i}><td style={{ fontWeight: 600, color: 'var(--ink)' }} {...H(row[0])} /><td className="self" {...H(row[1])} /><td className="real" {...H(row[2])} />
                <td><span className={'vs-flag ' + row[3]}>{row[3] === 'ok' ? 'MATCHES' : row[3] === 'warn' ? 'DISCREPANCY' : 'FLAG'}</span><div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }} {...H(row[4])} /></td></tr>
            ))}
          </tbody>
        </table>
        {scrSel === 'tanya' && S.mission === 5 ? <div style={{ marginTop: '14px', textAlign: 'right' }}><button className="b pri" onClick={doneScreening}>I&rsquo;ve reviewed all three &#8594;</button></div> : null}
      </div>
    </>
  );
}

const COMPARE = [
  ['Verified monthly income', '$5,910', '$4,650', '$3,780', ['good', 'good', 'bad']],
  ['Income &divide; rent ($1,275)', '4.6&times;', '3.6&times;', '2.96&times; (below 3&times;)', ['good', 'good', 'bad']],
  ['Verified credit score', '692', '718', '664', ['good', 'good', 'warn']],
  ['Evictions', '0', '0', '1 filed (dismissed 2021)', ['good', 'good', 'warn']],
  ['Criminal history', 'Clean', 'Clean', 'Clean', ['good', 'good', 'good']],
  ['Employer verification', 'Confirmed — 6 yrs, stable', 'Confirmed — 3 yrs', 'Pending', ['good', 'good', 'warn']],
  ['Landlord reference', '"Would rent again: YES"', '"Paid on time, no issues"', 'Did not respond', ['good', 'good', 'warn']],
  ['Occupants', '4 adults (all screened)', '2 (self + daughter)', '1', ['warn', 'good', 'good']],
  ['Animals', 'ESA dog (letter on file)', 'None', '1 cat (pet fee applies)', ['warn', 'good', 'good']],
  ['Move-in fit', 'Aug 1 — perfect', 'Aug 15 — acceptable', 'Aug 1 — perfect', ['good', 'warn', 'good']]
];

function Compare({ ctx, st }) {
  const { S } = st, { pickWinner } = ctx;
  const locked = !S.compareDone && S.mission < 7;
  return (
    <>
      <div className="board-hd"><div><div className="eyebrow">Decision sheet &middot; recommendation for Esteban</div><h1>Applicant Comparison · 8 Lyford Key, A</h1></div></div>
      <div className="banner-tip">&#128202; <div><b>The decision sheet.</b> This is the exact table you&rsquo;d build in Excel or Sheets for Esteban: every applicant, every verified fact, one screen. Green = clears the bar &middot; yellow = judgment call &middot; red = fails a hard rule.</div></div>
      <div className="sheet-wrap">
        <div className="sheet-bar"><span className="cell-ref">A1</span> applicant-comparison-8-lyford.xlsx <span style={{ marginLeft: 'auto', opacity: 0.8 }}>Autosaved &#10003;</span></div>
        <div style={{ overflowX: 'auto' }}><table className="sheet">
          <thead><tr><th className="colh"></th><th style={{ width: '220px' }}>A — Criteria</th><th>B — Tanya Boston</th><th>C — LaTasha Joyner</th><th>D — Khalil Green</th></tr></thead>
          <tbody>
            {COMPARE.map((r, i) => (
              <tr key={i}><th className="colh">{i + 1}</th><td className="rowh" {...H(r[0])} />
                <td className={r[4][0]} {...H(r[1])} /><td className={r[4][1]} {...H(r[2])} /><td className={r[4][2]} {...H(r[3])} /></tr>
            ))}
            <tr className="score-row"><th className="colh">11</th><td className="rowh">SCORE (green=2 &middot; yellow=1 &middot; red=0)</td><td>17 / 20</td><td>19 / 20</td><td>11 / 20</td></tr>
          </tbody>
        </table></div>
      </div>
      {locked ? null : S.winner
        ? <div className="banner-tip" style={{ borderLeftColor: 'var(--green)' }}>&#9989; <div><b>Recommendation sent to Esteban &rarr; approved by the Owner (Level 3 authority).</b> Back to the <b>Pipeline</b>: drag your winner to Make a Lease and the others to No go.</div></div>
        : (
          <div className="pickwin">
            <button className="pw" onClick={() => pickWinner('tanya')}>Recommend Tanya Boston<span className="s">17/20 — strong income, flagged inflation</span></button>
            <button className="pw" onClick={() => pickWinner('latasha')}>Recommend LaTasha Joyner<span className="s">19/20 — cleanest file across the board</span></button>
            <button className="pw" onClick={() => pickWinner('khalil')}>Recommend Khalil Green<span className="s">11/20 — fails the 3&times; income rule</span></button>
          </div>
        )}
    </>
  );
}

const TIERS = [
  ['&#128308; Emergency', 'Immediate danger to life or property — fire, flood, gas, no heat in winter', false],
  ['&#128992; Urgent', 'Major function loss or active damage risk — respond same day, dispatch within 24h', true],
  ['&#128993; Standard', 'Needs fixing, nothing actively worsening — 2&ndash;5 business days', false],
  ['&#9898; Low', 'Cosmetic or convenience — schedule when efficient', false]
];
const PHOTO = [
  ['Photos/video of the leak + ask her to close the supply valve — assess before dispatching', true],
  ['Nothing — send the plumber immediately, time is money', false],
  ['Ask her to try repairing the valve herself to save a visit', false]
];
const ESTIMATE = [
  ['Approve it yourself — it&rsquo;s clearly necessary, the tenant is waiting', false],
  ['Escalate to Esteban — he approves repairs', false],
  ['Escalate to the OWNER — $685 &ge; $500, and $500+ is Level 3 authority only', true]
];

function Maint({ ctx, st }) {
  const { g, triage, photoStep, pickVendor, estimate, closeWO } = ctx;
  const steps = ['Triage urgency', 'Request photos', 'Dispatch vendor', 'Handle estimate', 'Close out'];
  const done = st.S.woStep, L = g.local;
  /* an answered step: every option off, the picked one marked */
  const opts = (list, pick, picked, cls) => list.map(([html, ok], i) => (
    <button key={i} className={cx(cls, picked && picked.i === i && (picked.ok ? 'correct' : 'wrong'))} disabled={!!picked} onClick={() => pick(i, ok)} {...H(html)} />
  ));
  const fb = (picked, okHtml, noHtml, id) => <div className={cx('q-fb', picked && (picked.ok ? 'ok' : 'no'))} id={id} {...H(!picked ? '' : picked.ok ? okHtml : noHtml)} />;
  return (
    <>
      <div className="board-hd"><div><div className="eyebrow">Pillar 2 &middot; Maintenance &amp; Repairs</div><h1>Work Order · Water heater leak</h1></div>
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--faint)' }}>
          {steps.map((s, i) => (
            <Fragment key={i}>{i ? ' · ' : null}<span style={i < done ? { color: 'var(--green)', fontWeight: 700 } : i === done ? { color: 'var(--ink)', fontWeight: 700 } : undefined}>{(i < done ? '✓ ' : '') + s}</span></Fragment>
          ))}
        </span></div>
      <div className="wo-card">
        <h3>&#128167; &quot;Water is leaking from the bottom of the water heater&quot;</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>LaTasha Joyner &middot; 8 Lyford Key, A &middot; reported 7:58 AM &middot; puddle spreading, was fine last night</p>
        {done === 0 ? (
          <>
            <p style={{ marginTop: '14px', fontSize: '13.5px' }}><b>Step 1 — Triage with the IRP 4-tier urgency system.</b> Which tier is this?</p>
            <div className="tier-grid">
              {TIERS.map(([nm, desc, ok], i) => (
                <button key={i} className="tier" disabled={!!L.tier} style={L.tier && L.tier.i === i ? { borderColor: L.tier.ok ? 'var(--green)' : 'var(--red)' } : undefined}
                  onClick={() => triage(i, ok)}><b {...H(nm)} /><span {...H(desc)} /></button>
              ))}
            </div>
            {fb(L.tier, '&#10003; <b>Urgent</b> is right: active water + spreading damage, but no immediate danger to life. Same-day response, vendor within 24h. (A burst pipe flooding the home would be Emergency.)',
              'Not quite — this is <b>Urgent</b>: active leak + spreading damage means same-day action, but nobody is in danger, so it&rsquo;s not Emergency. Corrected.', 'tierFb')}
          </>
        ) : null}
        {done === 1 ? (
          <>
            <p style={{ marginTop: '14px', fontSize: '13.5px' }}><b>Step 2 — Before dispatching anyone:</b> what do you ask the tenant for?</p>
            <div className="q-opts" style={{ marginTop: '10px' }}>{opts(PHOTO, photoStep, L.photo, 'q-opt')}</div>
            {fb(L.photo, '&#10003; Photos + shutting the supply valve: you stop the damage AND give the vendor what he needs to arrive prepared. That&rsquo;s how one visit stays one visit.',
              'Never dispatch blind, and never ask tenants to repair anything (liability). IRP way: photos/video first + have her close the supply valve. Corrected.', 'photoFb')}
          </>
        ) : null}
        {done === 2 ? (
          <>
            <p style={{ marginTop: '14px', fontSize: '13.5px' }}><b>Step 3 — Photos are in</b> (leak from the tank base — likely failed drain valve or tank corrosion). Pick the vendor and email the work order.</p>
            <div className="vendor-grid">
              {VENDORS.map((v) => <button key={v.id} className="vendor" onClick={() => pickVendor(v.id)}><span className="vic" {...H(v.ic)} /><b>{v.nm}</b><span>{v.desc}</span></button>)}
            </div>
            <div className={cx('q-fb', L.vend && 'no')} id="vendFb" {...H(L.vend || '')} />
          </>
        ) : null}
        {done === 3 ? (
          <>
            <p style={{ marginTop: '14px', fontSize: '13.5px' }}><b>Step 4 — Ricky&rsquo;s estimate is in your inbox: $685</b> (new water heater install). Apply the IRP spending authority rules.</p>
            <div className="q-opts" style={{ marginTop: '10px' }}>{opts(ESTIMATE, estimate, L.est, 'q-opt')}</div>
            {fb(L.est, '&#10003; Exactly. $685 &ge; $500 &rarr; Owner-only (Level 3). You escalate with the diagnosis, photos, and estimate attached so he can decide in one read.',
              'The IRP rule is bright-line: under $500 &rarr; Esteban. <b>$500 or more &rarr; ONLY the Owner.</b> $685 goes to William McClung with diagnosis + photos + estimate. Corrected.', 'estFb')}
          </>
        ) : null}
        {done === 4 ? (
          <>
            <p style={{ marginTop: '14px', fontSize: '13.5px' }}><b>Step 5 — Owner approved. Repair completed same day.</b> Close it out the IRP way:</p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
              <button className="b pri" onClick={closeWO}>Notify tenant + close work order + send 1&ndash;5 satisfaction survey</button>
            </div>
          </>
        ) : null}
      </div>
      {done >= 3 ? <div className="banner-tip">&#128176; <b>Spending authority, always:</b>&nbsp; under $500 &rarr; Esteban (Level 2) &middot; $500 or more &rarr; Owner only (Level 3). Never commit IRP money outside your level.</div> : null}
    </>
  );
}

function DoneView({ score }) {
  return (
    <div className="done-hero">
      <div className="big">&#127942;</div>
      <h2>You just ran the full Property Manager cycle</h2>
      <p>One lead became a screened, verified, approved tenant — and when something broke, you triaged it, dispatched the right vendor, respected the spending authority, and closed the loop with the tenant.</p>
      <div className="done-stats">
        <div className="ds"><b>{score}</b><span>PM Score</span></div>
        <div className="ds"><b>12/12</b><span>Missions completed</span></div>
        <div className="ds"><b>5&#9733;</b><span>Tenant satisfaction</span></div>
      </div>
      <div className="pillar-recap">
        <div className="pr"><b>Pillar 1 &middot; Onboarding &amp; Leasing:</b>&nbsp; lead &rarr; screen call &rarr; questionnaire &rarr; tour &rarr; paid application &rarr; verification &rarr; comparison &rarr; lease</div>
        <div className="pr"><b>Pillar 2 &middot; Maintenance &amp; Repairs:</b>&nbsp; triage tiers &rarr; photos first &rarr; right vendor &rarr; $500 authority rule &rarr; close &amp; survey</div>
        <div className="pr"><b>Pillar 3 &middot; The habits:</b>&nbsp; document everything on the card &middot; verify, never trust &middot; warm but firm &middot; escalate strategically</div>
      </div>
      <div style={{ marginTop: '22px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button className="b cy" onClick={() => window.location.reload()}>&#8635; Run the case again</button>
        <a className="b ghost" style={{ background: '#fff' }} href="index.html#simulations">Back to Roles</a>
      </div>
    </div>
  );
}

/* the field guide shown before the case (the "Study Guide" button opens it again) */
function Briefing({ on, hideGuide }) {
  return (
    <div className={cx('briefing', on && 'on')} id="briefing">
      <div className="brief-inner">
        <div className="brief-eyebrow">IRP Field Guide &middot; read this before you start</div>
        <h1>How Integrity Rental runs, in five cards</h1>
        <p className="brief-lead">Everything the case will ask you comes from this page. It is a summary of the IRP job description for the Virtual Assistant Property Manager. You can reopen it anytime with the <b>Study Guide</b> button at the top.</p>
        <div className="brief-grid">
          <div className="bcard full">
            <h3><span className="bnum">1</span> Your role and your team</h3>
            <p>You are the <b>VA Property Manager</b> of Integrity Rental Properties (Suffolk and Hampton Roads, Virginia). You run the day to day on <b>TurboTenant</b>, the operations platform for communication, payments, maintenance and work orders.</p>
            <ul>
              <li><b>Jose</b>, internal trainer: he guides you through this case.</li>
              <li><b>Esteban Herrera</b>, lead property manager: reviews your work and approves repairs under $500.</li>
              <li><b>William McClung</b>, owner: the final word on every application, every eviction, and every repair of $500 or more.</li>
            </ul>
          </div>
          <div className="bcard">
            <h3><span className="bnum">2</span> The leasing pipeline, in order</h3>
            <ol>
              <li><b>Read the lead card</b> twice. Hunt for inconsistencies between fields.</li>
              <li><b>Phone interview BEFORE any tour.</b> Verify income, occupants, pets and move in date, every single time.</li>
              <li><b>Tour</b> for leads that clear the interview. Confirm in writing.</li>
              <li><b>TurboTenant application</b>: $45 paid by the renter. It returns <span className="hl">verified</span> credit, income, evictions and background from TransUnion.</li>
              <li><b>Questionnaires AFTER the application</b>: employer verification and prior landlord interview for your finalists.</li>
              <li><b>Comparison sheet</b>: all applicants side by side, then your recommendation goes to Esteban.</li>
            </ol>
          </div>
          <div className="bcard">
            <h3><span className="bnum">3</span> The screening bar</h3>
            <ul>
              <li>Verified income of at least <span className="hl">3&times; the rent</span> before you advance a lead.</li>
              <li>Credit score of at least <span className="hl">620</span> on the TransUnion pull.</li>
              <li>Clean eviction history and solid references.</li>
              <li>Apply the same written rules to every applicant. That consistency is what keeps IRP safe under fair housing law.</li>
              <li>Self reported numbers are a story; the report is the truth. People round up, so you verify instead of trusting or punishing.</li>
              <li>An <b>ESA is not a pet</b>: no pet fee and no pet rent, but the letter must be on file.</li>
            </ul>
          </div>
          <div className="bcard full">
            <h3><span className="bnum">4</span> Maintenance, the IRP way</h3>
            <ul>
              <li>Triage every request with the <b>4 tier urgency system</b>: <b>Emergency</b> (danger to life or property, act now), <b>Urgent</b> (active damage, same day response, vendor within 24h), <b>Standard</b> (2 to 5 business days), <b>Low</b> (schedule when efficient).</li>
              <li><span className="hl">Photos first.</span> Never dispatch a vendor blind, and never ask a tenant to repair anything.</li>
              <li>Check TurboTenant twice a day, morning and evening.</li>
              <li>After every repair: notify the tenant, close the work order, send the 1 to 5 satisfaction survey.</li>
            </ul>
          </div>
          <div className="bcard brule full">
            <h3><span className="bnum">5</span> Authority levels: who decides what</h3>
            <ul>
              <li><b>Level 1, you:</b> routine communication, triage, vendor dispatch under $500, notices, inspections, closing work orders.</li>
              <li><b>Level 2, Esteban:</b> approves repair estimates <span className="hl">under $500</span> plus borderline screening calls and lease enforcement beyond the standard timeline.</li>
              <li><b>Level 3, the Owner:</b> evictions and lease terminations, <span className="hl">ALL tenant application approvals</span> and <span className="hl">every repair of $500 or more</span> without exception. You recommend; you never approve.</li>
              <li>Golden rule: when in doubt, document and escalate. Never commit money or make policy exceptions outside your level.</li>
            </ul>
          </div>
        </div>
        <div className="brief-foot">
          <button className="b pri" onClick={hideGuide} style={{ fontSize: '15px', padding: '13px 34px' }}>Start the case simulator &#8594;</button>
        </div>
      </div>
    </div>
  );
}
