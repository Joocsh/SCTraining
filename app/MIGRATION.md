# Skill Cloud Academy: moving to React

The site moves from plain HTML/JS to React **one page at a time**. A page counts as moved only when its React
version matches the original, checked element by element. Until then the original page keeps being served,
so the Academy works the whole time.

The last plain HTML version is kept on GitHub: branch `backup/vanilla-js` and tag `v1-vanilla-js`.
To go back, deploy that tag.

## 1. What the system is

Skill Cloud Academy is the practice site for new Skill Cloud associates. It has three steps:

1. **Introduction** (`ai.html`): required before anything else.
2. **Training paths** (VA and Marketing courses): lessons with checkpoints.
3. **Simulations** of each role (TC, Listing, Property Manager, Lead Manager, CFO), plus **test drives**: practice
   copies of FollowUpBoss, Sierra, Qualia, DocuSign, AppFolio, QuickBooks and TurboTenant.

Coaches and admins follow their associates on **Associates**. They grade emails, assign trainings and simulations,
and create accounts in **Settings**.

## 2. How it works and what it connects to

| Piece | What it does |
|---|---|
| Supabase (Postgres + RLS, Auth, PostgREST, Realtime, Edge Functions) | Accounts, roles, progress, assignments, emails and grades, notifications. Schema: `supabase/migrations` (0001–0021). |
| Edge Functions `create-user`, `manage-user` | Staff create, deactivate and reset accounts. |
| Cron `sc-daily-reminders` (0013) | Daily reminder notifications. |
| `assets/js/sc-db.js` → `app/src/lib/db.js` | Local copy in localStorage, pull after sign in, outbox push, notifications bell, `sc_at` session cookie. |
| `assets/js/app-core.js` → `app/src/lib/core.js` | Current user, access (`hasCourse`, `hasSimulation`), Introduction gate, last page, progress engine. |
| Self-hosted server (`deploy/`) | nginx serves the site and the API on one origin. Every page and script needs a session (`sc_at` cookie checked against `sc_require_user` / `sc_require_staff`). |
| Cloud project `eagpqzqgzzfmmdbyeoau` | Used when a page is not served by our server (Vercel, local development). |

**Both versions share one state.** The React layer uses the same localStorage keys, outbox and session token as
the plain pages. While both kinds of page exist, a person can move between them without signing in again and
without losing progress.

## 3. How a React page is served

- `app/pages.txt` lists the pages already in React, with their access level: `public`, `user`, `intro`, `staff`
  or `host` (an original page built by the app, see section 8).
- The web server (`deploy/web-conf.sh`) serves those addresses from `app/dist` and checks the session first. Every
  other address is still the plain HTML file.
- Code for signed-in pages is built into `app-assets/u/`, and staff code into `app-assets/s/`. The server refuses
  those folders without the right session, so the code of a private page is not downloadable without signing in.
  This is the same rule the plain pages have.
- Each page loads the same stylesheets from `/assets/css` (component `Page`), so it looks exactly as before.

## 4. How each page is verified

`app/dev/compare.js` runs on the dev server (`npm run dev` in `app/`):

A demo session (`app/dev/mock.js`, local only) signs in a pretend associate, admin, coach or first-time visitor,
so the signed-in views can be compared without a real account.

Pages that read live data are compared on the **practice database** (`app/dev/fake`, local only). It is a real
Postgres running inside the dev server (PGlite) with the real schema: `supabase/migrations` run unchanged, so
the views, functions and row level security are the production ones. `dev/fake/seed.sql` adds practice
people (an admin, a coach and associates in different states). A small layer answers the requests supabase-js
sends (tables, functions, sign in, the two Edge Functions) and logs each one. The cookie `sc_fake=1` points
both versions of every page at it; `mock.practice('ana')` signs a practice person in and `mock.fresh()`
puts the seeded data back. Each version is then opened through `/login.html?next=<page>`, as after a real
sign in, and the requests both versions made are compared too, writes included.

Interactions are compared with scripted flows (`app/dev/flows`): the same steps run on both versions, with a
snapshot after each one. Animations are switched off during a flow, so each snapshot shows the settled page.
Step snapshots are kept in the browser's IndexedDB (the longest flows pass the localStorage limit). A flow
waits for timed states to settle rather than snapping on their edge (a Copy button goes back after 1.6 s).
Smooth scrolling is made instant during a flow, and the page's scroll listeners are told after each scroll, so
a guide's rail and progress line do not depend on how fast the browser paints.

**Every click, at desktop and phone width.** `app/dev/flowcheck.js` runs each flow on both versions inside a
frame of a fixed size: 1280×800 (desktop) and 375×812 (phone). Each case signs a practice person in (through
the React sign-in page, as a person would), puts the seeded data back, opens the page, runs the flow, and
compares every step's snapshot, the step names and every request, writes included. The 52 cases cover each
migrated page as each kind of person that uses it (visitor, first visit, associate, coach, admin), the 10
guides and the 17 hosted test drives and simulations. Every step of the tables in section 5 was checked this
way at both sizes; the last full run (December 4, 2026) found only the two accepted differences below.

    const s = await import('/dev/flowcheck.js');   // on http://localhost:5173/dev/mock.js
    s.start(['desktop', 'mobile']);                // results in localStorage __suite; s.summary()

Two things depend on time rather than on the page, and are handled so a run gives the same answer every time:
a toast hides on its own timer (2.6 s, 6 s with Undo, 3.2 s in the course player; the same in both versions),
so whether it is still showing when a step is captured is left out (its text and place are compared); and a
browser in the background slows its timers down, so a version is stopped only when it has saved no new step
for 3 minutes (whatever its total time), and a case stopped that way is run once more. The hosted
pages are walked with `dev/flows/crawl.js`, which clicks each visible control in turn; a click that would load
another page (a link, `location`, a reload) is stopped and where it was going becomes part of the step's name.

Two differences are accepted:
- a test artifact: on Settings, an admin's or coach's "Sign in at" line wraps on the plain page during the test
  because its address there contains `/__legacy/`;
- the Operations Manager "My work" bug of the plain page (section 6): after `lead-8` the original's panel no
  longer opens, while React's does (4 of 581 steps; the writes are the same).

**The compiled site.** `app/dev/built` checks what would be deployed: `npm run build`, served the way the web
server serves it. `server.mjs` follows the rules of `deploy/nginx.conf.template` and `deploy/web-conf.sh` (each
`pages.txt` address and its gate, the gated `app-assets/u/` and `s/` folders, the headers, the anon key written
into each page) in front of the practice database; nginx itself was not run. A plain copy of the site is served
the same way, so both versions are opened like a person would, in headless Chrome (`cdp.mjs`):

- `gates.mjs`: every page and every built file as a visitor, an expired session, an associate, a coach and an
  admin; private paths; and that public pages load no signed-in or staff code. 600 checks, none wrong.
- `stale.mjs`: a tab left open when the session cookie expired, after a sign out in another tab, and after the
  site was updated (the old code files are gone). 12 cases, each one ends on the right page.
- `resume.mjs`: the "Continue where you left off?" card of a role simulation, 5 times on each version.
- `flows.mjs`: the 52 scripted cases of `flowcheck.js`, at both sizes, on the built site (December 9, 2026):
  98 of 104 the same. The other six: the two accepted differences above (Settings as an admin and as a coach;
  Operations Manager at both sizes); the Practice Sandbox's quiz clock one second apart once (the same on three
  more runs); and Home as an associate at phone width, where the team photo, far below the screen, is loaded at
  once by React inside the test's frame and only when scrolled near on the plain page. Opened as a page (not in
  a frame), neither version loads it before it is scrolled near, so a visitor sees no difference.
- `deep.mjs`: the hosted pages (rows 14 to 17), explored control by control. The plain page and the React one
  are opened side by side and the same action is done on both: a click on every control, text in every field,
  every option of every list, files, drags and canvas moves, in every screen they lead to (it goes back or
  starts again to reach what is left; a long list of the same thing is tried 40 times). After each action the
  whole screen, what the page saved in the browser, the controls on offer, what is on top and where a click
  would go must be the same; at the end of each part, the errors and every request. Inside the page the clock,
  timers and random numbers are the same on both sides and move only when told, so the two runs match step for
  step. `show.mjs` prints what differed. 30 runs (15 pages, desktop and phone), about 120,000 actions on 39,500
  different controls.

**With a real account (December 10, 2026).** The development server, pointed at the real database, signed in
as an admin (the person signed in themselves). Each page was opened as the plain page and as the React page in
the same browser and their text compared once loaded: the 48 user and staff addresses at desktop width (every
tab of Associates, Settings and Profile, a profile of two associates, the courses, guides and pages that only
redirect), 10 of them at phone width, and the 14 test drives and simulations. All the same, but for things that
are not the page: "Last sign in 4 min ago" read a minute later; events with the very same time (trainings
assigned together) come from the database in any order, on both versions alike; and Qualia's welcome shows
only to the first of the two pages opened, because the first one saves that it was seen. Live notifications
connect to the real server with the plain pages' protocol (`vsn 1.0.0`) and the account's channel joins.

What the explorer found was fixed (section 6, "Found by testing the compiled site"). What is left differs
because of the test itself, never in what the page shows or saves:
- a label counted from the time the page opened ("86m" against "87m" in QuickBooks), because the two pages did
  not open in the same second;
- a highlight removed by the browser when an animation ends (Qualia's walkthrough tab), which the test's clock
  does not drive;
- in the TC and Listing forms, the side menu marks the section in view from the browser's scroll event, which
  the test's clock does not drive, so for a step or two it can mark the next section on one side; and a timer
  set while the page was still loading can fire one step apart, so the date picker or a menu item differs for a
  few steps, and a save still waiting in the queue when a part ends is sent in a later part (the same data on
  both). A second run of the four TC jobs found these at other steps, never the same one twice.
- a run longer than an hour (QuickBooks in React, 116 and 161 minutes): the practice server's sign-in token
  lasts one real hour, so the app's session renews it (`POST /auth/v1/token?grant_type=refresh_token`) while
  the test's clock runs ahead; the plain test drive has no session to renew. Shorter runs never see it.
  `deep.mjs` now leaves that renewal out, like the session's reads.

1. Open `/__legacy/<page>`, which is the original page, and save a snapshot.
2. Open the React page in the same tab and save a second snapshot.
3. Diff the two snapshots. They must be equal.

A snapshot records every visible element: tag, classes, text, link, position and size, color, background, font and
opacity. It is taken after scrolling through the whole page. The check runs at desktop and mobile width. The page's
interactions (buttons, modes, messages, redirects) are then run on both versions and compared.

## 5. Inventory and order

Status: ✅ in React and verified · ⏳ next · — not started.

| # | Page(s) | Size | Access | Notes | Status |
|---|---|---|---|---|---|
| 1 | Base: data layer, session, nav, bell, account menu, footer | | | | ✅ |
| 2 | `index.html` (Home, guided dashboard, welcome) | 281 + 250 JS | public | Verified: visitor (desktop and mobile), signed-in associate, first visit with the welcome, admin. | ✅ |
| 3 | `login.html` | 151 | public | All modes compared. | ✅ |
| 4 | Redirects: `account`, `admin`, `coach`, `marketing`, `va`, `roles/operations-manager` | ~12 each | user / staff | `src/redirects.js`; the 120 cases (every hash and query) send the visitor to the same page as the originals | ✅ |
| 5 | `paths.html` | 139 | user | Catalog by department. Verified as associate (VA and Marketing tabs) and as admin | ✅ |
| 6 | `profile.html` | 45 + 426 JS | user (staff with `?id=`) | Verified on the practice database: own profile (8 tabs, phone and desktop), a coach on a team member (8 tabs, printed report, certificates), outside the team, an associate asking for someone else. Same requests | ✅ |
| 7 | `settings.html` | 73 + 125 JS + `staff.js` | user (staff sections) | Verified on the practice database at desktop and phone width: the 7 sections as admin; scripted flows as admin (40 steps: search, filters, roles, deactivate, passwords, new account, assign, coach teams with undo, simulations, announcements), coach (8) and associate (9: name, password). Same requests and writes. The staff code is built into `app-assets/s/` | ✅ |
| 8 | `associates.html` | 60 + `staff.js` 997 | staff | Verified on the practice database: scripted flows as admin (35 steps: search and status filter, the attention list into Emails, grading with and without feedback, the four leaderboard measures, each training, print, insights filters and search, unknown and direct tabs) and coach (32), the 4 tabs at phone width. Both CSV files are byte for byte the same. Same requests and writes; an associate is sent to their profile without loading the staff code (`app-assets/s/`) | ✅ |
| 9 | Course player (`course.js`, `course-kit.js`) and `ai.html` | 1,503 | user | `src/pages/user/course` (player + parts); each page's markup is generated once by `dev/convert/course.js` into `courses/<name>.gen.jsx`. Verified on the practice database: first visit and finished course (Ana), `?locked`, and a scripted flow as a first-time associate (51 steps: locked toast, outline, arrow keys, every checkpoint wrong then right (choice, match, sort), each lesson, certificate, outline back); the same 33 writes on both | ✅ |
| 10 | `marketing-training.html` | 1,668 | user | The deck viewer, prompt filters and copy buttons are React in `courses/Marketing.jsx`. Verified as Ana (assigned, not started): a scripted flow of 138 steps (locked toast, outline, every lesson and checkpoint, deck pages by click and keys, filters, prompt cards, accordions, certificate, outline back); the same 104 writes | ✅ |
| 11a | `va/sop-foundations.html` | 677 | user | Its own parts (six-question wheel, template explorer, flip cards, final check, Restart) are React in `courses/Sop.jsx`; the generated markup leaves them as slots. Verified as Ana (half way): first load, and a scripted flow (59 steps: flip cards, wheel by click and key, template sections, every checkpoint, the final check failed then passed, certificate); the same 21 writes | ✅ |
| 11b | `va/asana`, `ai-real-estate-ops`, `operations-manager` | 677–3,948 | user | Same player; Operations Manager's skill map and "My work" panel are React in `courses/Ops.jsx`. Verified as an admin starting each one: Asana 46 steps (27 writes), AI for Real Estate Operations 280 steps (247 writes, drafts and polls), Operations Manager 581 steps (475 writes, "My work" and its download file byte for byte); the same writes on both | ✅ |
| 12 | `guides/*` (10), `ai-lab.html`, `study-guide.html` | 148–402 | user | One shared guide layout (`guides/parts.jsx`); each page generated by `dev/convert/guide.js`. Verified: first load of all 12 pages (`dev/pagecheck.js`), and scripted flows (`dev/flows/pages.js`) on the reference-library guide (12 steps: rail, copy, entries, expand / collapse all), the long-prompt guide (12 steps: rail, copy, prompt open / clamped), a plain guide (7 steps) and the study guide (6 steps, each role and its `#hash`) | ✅ |
| 13 | `mls.html`, `simulator.html` | 285, 429 | intro | Written by hand in `static/Mls.jsx` and `static/Simulator.jsx`. Verified with scripted flows: MLS 10 steps (validate empty, warnings, sample, auto-fill, each state), Practice Sandbox 45 steps (a deal and a scenario played through, replay, back, prompt practice and self scores, the timed quiz to the end, every deadline drill); no database writes on either version | ✅ |
| 14 | Test drive: FollowUpBoss | 1,335–2,341 | host | Step A: hosted with their original files (section 8). Walked with `dev/flows/crawl.js` (FollowUpBoss 41 steps as an admin and as an associate, Property Manager 19, Sierra 20, TurboTenant 25), then explored on the built site with `dev/built/deep.mjs` at desktop / phone width: FollowUpBoss 1,041 / 1,034 controls (3,808 / 3,635 actions, 133 writes), Property Manager 172 / 52, Sierra 300 / 241, TurboTenant 661 / 668; no differences | ✅ hosted |
| 14a | Test drive: Property Manager | 1,335 | user | Step B: React, `testdrives/PropertyManager.jsx` (section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 162 / 54 controls (1,774 / 658 actions), and played to the end with `dev/built/walk.mjs`: every answer right (63 steps) and the wrong turns (81 steps), at both widths; no differences. Three faults that kept the case from being finished were fixed (section 6) | ✅ |
| 14b | Test drive: Sierra | 2,156 | user | Step B: React, `testdrives/Sierra.jsx` with its guided tour in `testdrives/Tour.jsx` (section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 279 / 225 controls (2,700 / 831 actions), and played with `dev/built/walk.mjs`: the eight stops, the quiz and the certificate (55 steps) and a free roam with wrong turns (88 steps), at both widths; no differences. The Stop 6 task that could not be done was fixed (section 6) | ✅ |
| 14c | Test drive: TurboTenant | 1,976 | user | Step B: React, `testdrives/TurboTenant.jsx` and `TurboTenantViews.jsx` (section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 532 / 548 controls (3,280 / 3,410 actions), and walked with `dev/built/walk.mjs` through every screen and every form, sent wrong first and then right (133 steps), at both widths; no differences. Three faults were fixed (section 6) | ✅ |
| 14d | Test drive: FollowUpBoss | 2,341 | user | Step B: React, `testdrives/FollowUpBoss.jsx` with its data in `followupboss-data.js` (section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 848 / 794 controls (3,013 / 2,953 actions, 133 writes), and walked with `dev/built/walk.mjs` through every section and every form, sent wrong first and then right (184 steps: lists, filters, columns, a lead's record, claiming a pond lead, the inbox, tasks, calendar, reporting, every Admin panel and builder, notifications, settings and the tour), at both widths; no differences. Two faults were fixed (section 6) |
| 14e | Test drive: AppFolio | 19,156 | user | Step B: React, `testdrives/appfolio/` (section 8): the simulator in `app.jsx` (was `appfolio-app.js`, `appfolio-shell.js` and `appfolio-selftest.js`), its walkthrough engine in `engine.jsx`, the lesson and product data in `data.js` and `catalog.js`. Explored with `dev/built/deep.mjs` at desktop / phone width: 1,372 / 1,345 controls (5,063 / 4,791 actions, 133 / 132 writes), and walked with `dev/built/walk.mjs` through every section and tab and every form, sent wrong first and then right (384 steps: the tour, dashboard, calendar, a lesson walkthrough with its question, properties, units, a work order and its vendor invoice, residents, payments and late fees, owners and draws, guest cards, applications and screening, leases, renewals and move-out, vacancies, maintenance quick creates and bulk actions, accounting, reporting, communication, global search, the sandbox / training switch and the graded exercises: a review, scenarios, a triage, a deposit reconciliation and a written reply), at both widths; no differences. Two faults were fixed (section 6). Still records the last page, as before |
| 14f | Test drive: Qualia | ~20,000 | user | Step B: React, `testdrives/qualia/` (section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 3,052 / 2,728 controls (6,002 actions each, 262 / 189 writes); at phone width no differences; at desktop the lesson's "Restart this lesson" button could not be matched by name (its timer number, section 6) and the two runs parted ways until the next start, so the desktop run was done again with `dev/convert/qualia-mkdeep.mjs`, which leaves that number out of the names: 2,985 controls, 6,002 actions, one difference, the colour of a row's pulse animation read a moment apart (0.082 against 0.08), which the test's clock does not drive. Walked with `dev/built/walk.mjs` through every screen and every form, sent wrong first and then right (614 steps: the tour and its opt-out, an order's 39 tabs and side panel, Contacts, Calendar, Accounting, Reports, Compliance and Admin, the orders list with its filters, wizard, quote, edit and delete, the forms inside an order, the top bar, lesson 1 done by hand and every step of the ten lessons), and through the final exam (`dev/convert/qualia-exam.mjs`, all 20 questions and the result), at both widths; no differences but the exam reset button's timer number (section 6). No fault was found in the plain page |
| 14g | Test drive: DocuSign | ~15,100 | user | Step B: React, `testdrives/DocuSign.jsx` with the app in `testdrives/docusign/` (`app.jsx`, `sim.jsx`, `tour.jsx`, `ui.jsx` and the data files; section 8). Walked with `dev/built/walk.mjs` in 12 walks (810 steps: the tour, the lists, an envelope's record, the signer's view with each signature tab and Decline, a new envelope and a template sent wrong first and then right, a saved template's document, reports, every Admin page, PowerForms, Home's buttons, shared access, void, delete, the certificate and its download, the account menu, all nine lessons with every question answered wrong first, and the final exam), at both widths; no differences. Explored with `dev/built/deep.mjs` at desktop / phone width: 1,720 of 3,528 controls tried (4,565 actions) at desktop and 1,407 of 2,416 (3,973 actions) at phone width, the rest being more of the same kind; no differences. Four faults were fixed (section 6) |
| 15 | QuickBooks | ~17k | host | Step A: hosted. Walk of 44 steps; explored 2,672 / 2,757 controls (6,000 actions at each width); only the test's "86m / 87m" label differs | ✅ hosted |
| 15a | QuickBooks | ~17k | user | Step B: React, `testdrives/QuickBooks.jsx` and `testdrives/quickbooks/` (one module per plain script, section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 2,749 / 19,314 and 2,703 / 17,782 controls (6,004 / 6,005 actions), and walked with `dev/built/walk.mjs` (11 walks, 737 steps: every page of every app, the reports and the gear menu; every form and drawer saved empty and then filled and saved, the invoice with its discount, tax, math and print; the sales, expenses, accounting, reports and settings lists with their menus, filters, batch actions and dialogs; search, flyouts, bookmarks, help and the assistant), at both widths; no differences | ✅ |
| 16 | AppFolio, DocuSign, Qualia | ~20k–29k each | host | Step A: hosted. Walks of 41, 25 and 21 steps; explored at desktop / phone width: AppFolio 1,958 / 1,805 controls (148 / 133 writes), DocuSign 2,618 / 2,173 (132 / 132), Qualia 2,458 / 2,679 (119 / 51); no differences but Qualia's tab highlight (see above) | ✅ hosted |
| 17 | Role simulations: TC, Listing, PM, CFO, Lead, Admin & Social | 136–8,632 | host (the pages check the Introduction and the assignment themselves) | Step A: hosted, **Gerald's files unchanged**. Walks: TC 61 steps (admin) and as an associate, Listing 14, PM 13, CFO 13, Lead 13 and as a first-time visitor (sent to the Introduction, as before), Admin & Social 26. Explored at desktop / phone width: TC 2,636 / 2,532 controls as an admin and 2,646 / 2,617 as an associate (up to 7,943 actions and 532 writes), Listing 2,525 / 2,535, PM 98 / 90, CFO 131 / 127, Lead 104 / 103, Admin & Social 30 / 30; the same writes, including the case resume (`sim-resume.js`). Step B (React) follows the test drives: Gerald is no longer on the team and the owner of the site took over these files (December 10, 2026) | ✅ hosted |
| 17a | Simulation: Admin & Social | 136 | intro (and assigned) | Step B: React, `roles/AdminSocial.jsx`, with what every role page shares in `roles/parts.jsx` (nav, Introduction note, footer) and the "Continue where you left off?" card in `roles/resume.jsx` (was `sim-resume.js`). Explored with `dev/built/deep.mjs` at desktop / phone width: 30 / 30 controls (511 / 510 actions); no differences | ✅ |
| 17b | Simulation: CFO & Bookkeeper | 657 | intro (and assigned) | Step B: React, `roles/CfoBookkeeper.jsx` with its quiz and prompts in `roles/cfo-data.js`, on the shared engine `roles/engine.jsx` (was `workflow.js` and `role-shell.js`) and the start screen `roles/hub.jsx` (was `role-hub.js`); section 8. Explored with `dev/built/deep.mjs` at desktop / phone width: 131 / 127 controls (921 / 1,750 actions, 36 / 45 writes), and walked with `dev/built/walk.mjs` from the start screen through the whole case (a wrong decision first, both emails sent short and then right, the notepad, restart and exit), Prompt Practice with search and copy, the quiz to its result and the rail (75 steps), at both widths; no differences. One fault fixed (section 6) | ✅ |
| 17c | Simulation: Property Manager | 681 | intro (and assigned) | Step B: React, `roles/PropertyManager.jsx` with its quiz and prompts in `roles/pm-data.js`, on the shared engine and the dashboard parts the CFO, Property Manager and Lead Manager pages share (`roles/dash.jsx`). Its Case Simulator card opens the Property Manager test drive inside the shell, as before; the page's own seven-step leasing case stays outside the shell, where the plain page left it (nothing on the page opens it). Explored with `dev/built/deep.mjs` at desktop / phone width: 98 / 90 controls (1,833 / 1,419 actions), and walked with `dev/built/walk.mjs` from the start screen through the test drive in the shell, Prompt Practice with search and copy, the quiz with wrong answers to its result, the resources and the rail (42 steps), at both widths; no differences | ✅ |
| 17d | Simulation: Lead Manager | 656 + 750 | intro (and assigned) | Step B: React, `roles/LeadManager.jsx` with its two SOP cases, quiz, prompts and styles in `roles/lead-data.js` (the case simulator was `roles/lead-manager-sim.js`). Explored with `dev/built/deep.mjs` at desktop / phone width: 104 / 103 controls (1,834 / 2,058 actions); walked with `dev/built/walk.mjs` through both cases to their results (wrong, partial and right answers in the first, all right in the second, retried and left), Prompt Practice, the quiz to its result, the resources and the rail (105 steps), at both widths; no differences | ✅ |
| 17e | Simulation: Transaction Coordinator | 5,070 + 17,454 | intro (and assigned) | Step B: React, `roles/TransactionCoordinator.jsx` with everything specific to it in `roles/tc/` (the Case Simulator with the Texas and New York cases and the Virginia, California buyer and California seller case files, each with its mail app, zipForm, SkySlope and decks; MLS Practice; Tax Records; the dashboard and the reference library; section 8), on the shared quiz, Prompt Practice, start screen and store (`engine.jsx` unchanged). Explored with `dev/built/deep.mjs` at desktop / phone width: as an admin 1,945 / 2,575 controls (6,002 / 6,339 actions, 727 / 408 writes), as an associate 1,967 / 2,585 controls (6,002 / 6,352 actions, 771 / 419 writes), the same writes; walked with `dev/built/walk.mjs` (`walks/tc.mjs`): Texas (81 steps), New York (67), the dashboard and its panels (82), MLS Practice in every state (189), Virginia on `?instructor=1` (322), the California seller case to its end (532) and left midway (520), and the California buyer case to its end (473): 2,266 steps at each width; no differences. The CFO, Property Manager, Lead Manager and Admin & Social pages explored again after the shared parts and the checker changed: no differences. Faults fixed in both versions (section 6) | ✅ |
| 17f | Simulation: Listing Coordinator | 8,632 | intro (and assigned) | Step B: React, `roles/ListingCoordinator.jsx` with the page's own engine in `roles/listing-*.jsx`: the Case Simulator (`listing-wf.jsx`, the four cities' cases in `listing-case-*.jsx`), MLS Practice (`listing-mls.jsx`, `listing-fields.jsx`, `listing-form-*.jsx`), Tax Records (`listing-tax.jsx`), its styles and data copied verbatim (`listing-css-*.js`, `listing-data.js`, `listing-tax-data.js`); the case steps and form sections were converted once by `dev/convert/listing.py` (section 8). Explored with `dev/built/deep.mjs` at desktop / phone width: 2,594 / 2,244 controls (4,126 / 6,000 actions, 34 / 32 writes); walked with `dev/built/walk.mjs` from the section list (the fault below) through the four cities' cases to their final score (a document, wrong turns, an email sent short and then right, the price decision answered wrong, the jumps into MLS Practice), MLS Practice in the four markets (toggles, rooms, the remarks editor, photos, validation, the section list), Tax Records (the four records, a typed address with no record, an empty search), Prompt Practice with search and copy, the quiz to its result, the reference library and the rail (219 steps), at both widths; no differences. One fault fixed (section 6) | ✅ |

## 6. Differences on purpose

- **The React pages render inside `<div id="root">`.** The site's CSS has a few rules for body's direct
  children; `app/src/root.css` gives them the same effect through `#root` (so far `body.fill`, which keeps the
  footer at the bottom of short pages).
- **The simulations carousel on Home updates once the account's data arrives.** The plain page decides
  "assigned or not" once, when it loads; if the browser had no copy of the account's simulations yet, every
  simulation looked open until the next reload. After a normal sign in the copy is already there and both
  versions show the same thing.

- **Staff code is only sent to staff.** The plain `staff.js` was sent to any signed-in account; the React staff
  sections are built into `app-assets/s/`, which the server sends only to admins and coaches. Nothing changes on
  screen: associates never use that code.

- **Operations Manager's "My work" keeps opening after the Lead module.** On the plain page, once the case
  `lead-8` (a decision with two right answers) is passed, the panel's script fails and the panel no longer opens;
  in React the same failure would blank the page, so it now shows the first right answer as the decision.
- **A guide's Copy button always goes back to "Copy".** On the plain page, a second click while it still says
  "Copied" left it saying "Copied" for good (the script saved the "Copied" label as the one to go back to). The
  React button goes back after 1.6 s every time.

- **The Property Manager test drive can be finished.** Three faults stopped the case on the plain page; they are
  fixed in both the React page and `testdrive-propertymanager.html`: the Compare tab never showed the
  "Recommend" buttons at mission 7 (it waited for mission 8), LaTasha's and Khalil's cards could never be dragged
  to close the pipeline at mission 8 (they stayed locked; now they open once the Owner approves the
  recommendation), and sending the plumber's work order at mission 10 did nothing (it waited for mission 11).
- **The Sierra test drive can be finished.** Stop 6 asks to move Marcus to the Unclaimed pond, which is done
  from his lead record; the plain page only counted it at stop 6, where the record cannot be opened (it is
  only open at stops 3 and 4). It now counts wherever it is done, in both the React page and
  `testdrive-sierra.html`. At phone width neither version can be finished: the coach panel keeps 310 of the
  375 pixels, the work area is 65 pixels wide and the pond cards and the funnel rows have no width to click.
- **TurboTenant: three faults fixed** in both the React page and `testdrive-turbotenant.html`. The maintenance AI
  assistant never showed an answer (it looked the question up with the chip's ◆ mark in it); Archive Lead and
  Unarchive Lead on a lead's record drew the record again and then dropped it, so the next tab click broke the
  page (they now go back to the list); and the Venmo, Zelle, Cash App and PayPal marks in Record Payment lost
  their colours (the quotes around their style were written as `&quot;`).
- **FollowUpBoss: two faults fixed** in both the React page and `testdrive-followupboss.html`. The "How Smart
  Lists work" button did nothing (its message had an apostrophe written as `&#39;` inside the script, which
  broke it), and a column hidden from the Columns menu came back in the rows (not the header) the next time
  the list was drawn, for example after choosing a Smart List; the hidden columns are now remembered.
- **A case's second email no longer shows the first one.** A role simulation's email steps (CFO, Property
  Manager) show an email already sent as read-only with its status. `app-core.js` looked it up with a filter
  that ignored which email it was, so after the first email was sent, every later email step of that role
  showed the first one, locked. `listSubmissions` now filters by the email step in both `app-core.js` and
  `src/lib/core.js`.
- **AppFolio: two faults fixed** in both the React page and `AppFolio/appfolio-app.js`. A global search result
  did nothing when clicked (it called `afRunSearchHit`, which never existed; it now opens the record, as Enter
  already did), and the select-all box above the Inspections and Inventory tables threw on every click
  (`afToggleAllRows` was never defined; it now ticks or clears every row the table shows).
- **Qualia: the same page, but for what cannot match.** The buttons "Reset my exam attempt" and
  "Restart this lesson" keep the browser's number for their 3-second timer in `data-timer`; the React page's
  number is 3 higher, because React itself sets three timers while the page's code loads (it holds back showing
  a page that has just loaded for up to 300 ms). Nothing reads it but the second click, and it is never shown.
  Coming back to the page inside the app (Back after leaving it) loads it again, as the plain page was loaded,
  so the last page is saved once more (the same save). And a few things are still set on the element itself, as the
  plain page did, because they are the browser's state rather than the page's: what is typed in a field and
  where the cursor is, the tour's opt-out box, a Next Step button disabled for a step that must be done in
  place, the `qz-ask-mark` outline on the field a question points at, the `qz-asking` / `qzs-demo` classes on
  `<body>` and the link made for a CSV download. No fault was found in the plain Qualia page.
  `dev/built/inpage.js` now leaves the number in `data-timer` out of a control's name (see DocuSign below),
  so `deep.mjs` compares these buttons on every page; `qualia-mkdeep.mjs` is no longer needed.
- **DocuSign: four faults fixed** in both the React page and the plain files (`Docusign/docusign-app.js`,
  `Docusign/docusign-data.js`). The "Heads up" question before sending, when a signer has no signature field,
  showed `<b>` and `</b>` around the signer's name as text (the message is shown as text, and the name was
  also escaped twice); it is now plain text. Lesson 6 began by pointing at a Templates link in the sidebar
  that the sidebar no longer has, so the guide floated with nothing lit; it now points at the Templates tab
  at the top, which does the same thing. And Lesson 6 could not be finished: its "correct ENV-2026-8812"
  step said the envelope was already corrected (Lesson 1 does it, and the lessons open in order) and to
  click Next, but Next stayed disabled, and Save & Resend refuses a form with nothing changed; the step now
  counts as done once that envelope is corrected. A template saved from the template builder could not
  show its document: the viewer expected each recipient to be a role name, but the builder saves objects,
  so clicking the document stopped with an error (found by the explorer); both kinds are read now. Found
  while moving it, React only (for the record):
  the converter had to keep three things the plain page got for free, an empty list that shows the "none"
  row (an empty string is false, an empty array is not), parts of a page joined with `+` (now fragments), and
  the scroll of the work area when a part is drawn again (React removes the old content one node at a time;
  the control that had focus now gives it up first, as it did when `innerHTML` replaced it, so the browser
  does not jump to the top). Two more, found by the explorer: a dialog opened a second time without the
  first being closed is a second box, as it was (and Close takes the first one away, as before), and the
  certificate keeps the plain template's spacing and style text, because Download Certificate saves its
  markup as the file. In the box where the signer adopts a signature, the chosen style card and tab
  are the ones at the time it was drawn and then each click, not the saved choice, because the plain page
  changed those classes only on click (opening the signer view resets the choice, and an open box kept
  showing the old one). The checker now leaves out the number in a control's `data-timer` (the lessons'
  "Restart this lesson" button keeps its timer's handle there, and the handle counts every timer the
  page has set, React's own included, so it is never the same number in the two versions), and it now
  waits for a frame that is loading as it waits for pictures: the field canvas is a frame that scrolls the
  work area when it loads, and whether that load came before or after the check looked was down to how
  busy the machine was, in either version.
- **A test drive in React reads the account when it opens.** The app's session reads who is signed in, their
  courses and simulations (three reads); the plain test drive read nothing. Nothing changes on screen.
- **Text typed into a test drive shows as typed.** The plain test drives put a note, a tag or a message the
  person wrote into the page as HTML; React shows it as text. The same unless someone types HTML. So does the
  address typed into the Listing Coordinator's Tax Records search when there is no record for it.
- **Listing Coordinator: the Case Simulator and MLS Practice start when opened from the section list.** The
  shell's list opens a panel without the page's own start-up (`openPanel` had it; the shell replaced it), so
  opened from the list before the start screen had opened them, the Case Simulator showed no cities and MLS
  Practice showed nothing at all. They now start themselves the first time they open (`PANEL_ON_OPEN` in
  `roles/listing-coordinator.html`, `A.onOpen` in `roles/ListingCoordinator.jsx`); once started they keep
  their place, as before.
  person wrote into the page as HTML; React shows it as text. The same unless someone types HTML.
- **Transaction Coordinator: faults fixed** in both the React page and the plain files
  (`roles/transaction-coordinator.html`, `assets/js/tc-ca-new-case.js`, `assets/js/tc-ca-seller-case.js`):
  the Texas and New York step chips showed "Option Fee &amp;amp; EMD" (the labels were written as HTML and
  shown as text); Tax Records' "Back to Listing" was covered by the start screen (the MLS panel came back 50 ms
  after the Tax panel closed, and the start screen comes back when no panel is open; it now opens at once); the
  address typed into Tax Records went into the page as HTML; in MLS Practice, a new listing kept the photos and
  the extra room cards of the last one, choosing many photos at once could pass the limit of 25, "# of Rooms"
  did nothing (and "+ Add Room" after it numbered a card twice; both now follow the number, up to 40), the
  character counters never counted, and the form saved itself once more every time it was opened; the
  California buyer's RPA button said "Cascade to RLA" (the seller's form); and the California seller's
  Step 1 Documents tab showed Step 8's documents (the email bodies are collected by building every step,
  and each build set the list).

**Found by testing the compiled site:**
- **The "Continue where you left off?" card could vanish.** On a role simulation, `sim-resume.js` shows the card
  as soon as the database answers; `role-hub.js` then drew the hub a moment later and erased it. It happened on
  the plain site too (1 time in 8 there, every time in React, which is faster to reach that point). `role-hub.js`
  now keeps the card when it draws the hub (5 of 5 on both).
- **A tab left open could go blank.** When the session cookie had expired, or after the site was updated, the
  next page's code file could not be loaded and React showed nothing. `main.jsx` now reloads the page once
  (as a plain page would load it), which signs the person in again or loads the new version.
- **Live updates use the same protocol as the plain pages.** supabase-js 2.120 talks to the realtime server in
  a newer format than the 2.45 the plain pages load; `src/lib/db.js` asks for the same one (`vsn 1.0.0`).
- **A hosted page waits for the app's own page to finish loading** before it is built, so a script waiting for
  `load` runs once, as before.

## 7. Behaviour kept as it is (found during the analysis)

The goal is "exactly as before", so these stay as they are unless a fix is asked for:

- **AppFolio and DocuSign progress keys are shared between accounts on the same browser.** `af_va_training_v1` and
  `ds_va_training_v3` carry no user id. So does Qualia's `qz_va_training_v2`.
- **DocuSign's "Back" link** asks to reset progress, but the page navigates away first, so the reset never happens.
- **Course polls are always saved as question 0** (`course-kit.js` → `SCDB.pollAnswer(..., 0, ...)`).
- **SOP Foundations' final quiz** does not save failed attempts.
- **AppFolio progress stays in the browser.** It never reaches the database, and neither do its product edits.
- **QuickBooks' vendor e-mail link** (vendor page, `href="#"`) also changes the address to `#`, so the Home page
  is drawn behind the e-mail dialog. The React page does the same.
- **QuickBooks, Sierra, TurboTenant and Property Manager** do not check the session themselves. The server's gate
  protects them.
- **Listing Coordinator: the playbook cards do nothing.** The four "Open Playbook" cards in the reference
  library call `openPlaybookModal`, which the page never defined: a click is a script error and nothing opens.
  The "Back to Listing" button of Tax Records never shows (the shell's list does not mark a visit from the MLS
  form), and the panels' own Back buttons are hidden by the shell, as on every role page: a form left open in
  MLS Practice is left by the section list or the start screen.
- **Listing Coordinator: Prompt Practice's Copy button can stay on "Copied!".** It goes back to the label it
  had when clicked, so a second click within two seconds leaves "Copied!" until another prompt is chosen (the
  fault fixed in the guides, section 6; kept here).
- **Listing Coordinator: the number of rooms carries from one MLS form to the next.** The page keeps one room
  count (`vaRoomCount`) for every form: a form opens with as many room cards as the last one had, and an added
  room takes the next number of that count, even when the cards shown stop earlier.
- **From a guide, a simulation link before the Introduction is finished** goes to `guides/ai.html?locked=simulations`,
  which does not exist (`site.js` writes the address relative to the page). The React guides do the same.

## 8. How the pages were moved

**Pages with lessons, guides and the study guide are real React.** Their markup is generated once from the plain
page by a converter in `app/dev/convert` (course pages: `course.js`; guides and plain pages: `guide.js`). The
converter first does to the markup what the page's script did when it loaded (the "In this lesson" goals, the
read / checkpoint split, numbered guide sections, the reference library's panels), then writes JSX in which the
parts the script drove are React components:

- `src/pages/user/course/` is the course player (was `course.js` and `course-kit.js`).
- `src/pages/user/guides/parts.jsx` is the guide layout (was `guide.js`); `src/lib/site.js` is what `site.js` did.
- What a page drew with its own script (SOP's wheel, Marketing's deck viewer, Operations Manager's "My work") is
  React in that page's file (`courses/Sop.jsx`, `Marketing.jsx`, `Ops.jsx`); the generated markup leaves those
  elements as slots the page fills.

The generated files (`*.gen.jsx`) are ordinary source from then on: edit them directly. The converter is kept
for reference and for comparing.

**The generated markup is drawn once.** The course player renders a page's markup a single time; only the parts
that read the player or a slot (lessons, checkpoints, slots) draw again when they change. Drawing the whole page on
every move made Marketing (59 lessons) take 1.6 s per lesson in development; now it takes about 60 ms.

**MLS Entry Basics and the Practice Sandbox** (`mls.html`, `simulator.html`) are React pages written by hand
(`static/Mls.jsx`, `static/Simulator.jsx`); their data moved to `static/mls-data.js` and `static/sim-data.js`
(the plain `assets/js/sim-data.js` with `export` added). They open once the Introduction is finished: the new
access level `intro` in `pages.txt` (the web server treats it as a signed-in page; the app sends anyone who has
not finished the Introduction to `ai.html?locked=simulations`, as `requireIntro` did).

**Test drives and role simulations are served by the app with their original files (rows 14 to 17).** They
are self-contained product mock-ups (FollowUpBoss, Sierra, TurboTenant, Property Manager, QuickBooks, AppFolio,
DocuSign, Qualia) and Gerald's case simulations: about 70,000 lines that share almost nothing with the rest of
the site. Rewriting them by hand would risk changing them, so they move in two steps:

- **Step A (done): hosted.** Their access level in `pages.txt` is `host`. The web server answers those
  addresses with the React app, behind the signed-in gate. On those addresses `main.jsx` does not start the
  React app: `src/lib/hosted.js` loads the page's original file (bundled as text, so an edit to the file shows
  up in the next build) and `src/pages/user/host/host.js` builds the page the way the browser did: the `<html>`
  attributes and title, the head, then the body in order, each script run where it stood (deferred ones after
  the markup), with `document.readyState` "loading" until then and then `DOMContentLoaded` and `load`. What a
  script writes with `document.write` while the page loads (how `app-core.js` loads supabase-js and `sc-db.js`)
  is put and run right after that script, as the parser did. The page's own scripts check the session, read
  and save progress and show the bell exactly as before; links to and from these pages load a full page. The
  hosted files are bundled into `app-assets/u/` (signed-in code). Gerald's files are not changed.
- **Step B (in progress): real React, one app at a time,** smallest first, then the role simulations. Each one
  leaves the hosted list (access `user` in `pages.txt`, a route in `routes.jsx`, excluded from the glob in
  `hosted.js`, listed in `FORGET` in `routes.jsx` when the test drive never became the account's last page; FollowUpBoss did, through `SCApp.requireAuth`, and still does).
  The plain pages drew each part of the screen with `innerHTML` when a render function was called, and only
  then; the React pages keep that: the case lives in one object changed by the same functions as before, and a
  part is drawn again only when the original drew it (Property Manager keeps a copy of the case taken when each
  part was drawn). Changes the original made in place (an answer marked, the call log) are that part's own
  state, cleared when it is drawn again. Data strings that carry HTML entities or tags are put in as HTML, as
  before. The guided tour of the test drives (`assets/js/tour.js`) is `testdrives/Tour.jsx`.
  QuickBooks keeps its store and ledger as they were (`quickbooks/core.js` is the plain logic as an ES module,
  with its data in `quickbooks/data.js`); its widgets (`quickbooks/ui.jsx`), shell and router
  (`quickbooks/shell.jsx`) and every view, form and report are React. `render()` draws the rail, the nav and the
  page anew on every route and store change (not while a form is open, then once it closes), as the plain page
  set their `innerHTML`; the views' own state (Home's widgets, the lists' filters, the tables' sort and page)
  survives those draws and starts fresh each time the page is opened, as a reload did. What the plain page
  appended to the document (dialogs, drawers and forms in `#qbLayer`, menus, combobox lists and date pickers
  at the end of the page, flyouts in `#qbShell`, toasts in `#qbToasts`) is drawn at once in the same place.
  Ids from `U.uid` (split buttons, new records) are taken at the same moments, so they match.
  DocuSign (12,000 lines of templates) was converted with `dev/convert/templates.mjs` into
  `testdrives/docusign/`: each template string became JSX, and `docusign/ui.jsx` keeps the plain page's
  timing (a region is drawn again only when its render function ran; boxes the page added to `<body>` are
  layers; in-place changes are the region's state). Its JSX runtime (`docusign/jsx/`) joins neighbouring text
  into one text node, as `innerHTML` made it, so text widths do not move by a fraction of a pixel.
  The full-screen test drives (FollowUpBoss, and later DocuSign and Qualia) make `<body>` a column the app
  fills; `src/root.css` lets `#root` step aside there (`display: contents`) so the app fills it as before.
  The role simulations share one engine, `roles/engine.jsx`: what `workflow.js` did (the Case Simulator's
  cards, decision scenarios and step-by-step case with its floating buttons and notepad, the Deadline Quiz,
  Prompt Practice, the `sc_<role>_<mode>` progress keys and the `sc_wf_state` snapshot), what `role-shell.js`
  did (the dark section rail, its overview, the panels beside it) and, in `roles/hub.jsx`, the start screen
  of `role-hub.js`. A case's steps are components (`WfField`, `WfNav`, `WfDecision`, `WfFinalScore`,
  `EmailStep`) in place of the HTML strings. The plain shell moved the panels into its column and the hub hid
  every other child of `<body>`; `src/root.css` lets `#root` step aside for both (`body.rshell`,
  `body.hub-on`). The role pages wrote their links from the `roles/` folder (`../index.html`); `Nav.jsx`
  keeps them as written there (`up`), and keeps showing the account while Log out leaves, as the plain nav
  did. The bell's "Mark all as read" and its list now carry the plain bell's attribute and listener.
  A practice page opened before the Introduction is finished is recorded as the account's last page and
  then sends the person to the Introduction, as the plain pages did (their `requireAuth` script still ran
  while the browser was leaving). The whole-site check (`dev/built/flows.mjs`) no longer walks the
  rewritten pages with its hosted walk, which picks controls by their `onclick` attribute; they are checked
  by `deep.mjs` and `walk.mjs`. Two of its cases differ for reasons of the test itself, not the pages: the
  Settings "Account created" box (the plain copy runs under `/__legacy/`, so its sign in address is longer
  and wraps to a second line) and the team photo on Home at phone width (a lazy image 1,300 pixels below the
  screen, which React starts loading a moment sooner); both were there before Step B.
  Text that mixes words and numbers is put into the page as one string: React writes `+{a} / {b} pts` as
  several text nodes, and the browser measures text across nodes a fraction of a pixel wider, enough to
  change how a narrow row wraps on a phone.
  The Listing Coordinator page never loaded `workflow.js`: it had its own simulator (four cities, one
  eight-step case each, written as HTML strings), MLS Practice (the REIN, HAR, CRMLS and NYSAMLS forms, with
  `rein-va-form.js` and `rein-va-features.js`), Tax Records and its own quiz and prompts. Its React version keeps
  that engine in `roles/listing-*.jsx` (one store, `E.lc`, changed by the page's own functions) and uses only the
  shared shell, start screen and resume card. Its markup was converted once from the page's template strings by
  `app/dev/convert/listing.py` (the steps of the four cases and the MLS form sections); its styles and data were
  copied verbatim (`listing-css-*.js`, `listing-data.js`, `listing-tax-data.js`).
  The Transaction Coordinator has no section rail and its own `workflow.js` (the pipeline in the panel's
  header, a state picker before the cards, the shared date picker, three case files with their own mail
  app, zipForm, SkySlope and modals), so `roles/TransactionCoordinator.jsx` takes only the quiz, Prompt
  Practice, the hub and the store from the engine (`engine.jsx` is unchanged) and keeps the rest in
  `roles/tc/`: `actions.js` (what `workflow.js` did there), `SimPanel.jsx`, `Dash.jsx`, `Tax.jsx`,
  `mls/` (MLS Practice, was `rein-va-form.js` and `rein-va-features.js`), the Texas and New York cases
  (`tx.jsx`, `ny.jsx`) and one folder per case file (`va/`, `seller/`, `canew/`, was `tc-va-case.js`,
  `tc-ca-seller-case.js`, `tc-ca-new-case.js`). Each case file says how to install, reset, save and
  restore itself (its `index.js`); what the plain files put on `window` and read from each other is
  `E.g`, and what they appended to `<body>` (mail, modals, the date picker) is drawn in that order by
  `Layers.jsx`. The plain page wrote a step into `#wf-body` only when it showed one, and left the last
  one there, hidden, when the case was left; the React page keeps it too, because the panel's scroll
  position on the next start depends on it.
  The Introduction note of the role pages (`RoleNudge`) now stays hidden once hidden, as `site.js` hid it
  once: an associate's Log out no longer shows it while the page leaves. The "Continue where you left off?"
  saving (`roles/resume.jsx`) reads who it is once, when the page loads, as `sim-resume.js` did: after
  Log out it still saves under that person, as before.
  The checker now names each start-up listener apart (the three case files have the same `init`), its
  "no animations" rule also beats a page's own `transition: … !important` (the TC rail and sidebar), it
  lets scroll events arrive before it lists the controls or acts on one (its own scroll to the top before
  each comparison, and bringing a control into view: the TC date picker closes on scroll, and whether it
  was still open depended on the browser's frame timing), it lets the browser draw a frame between two
  timers that are a frame or more apart, as a browser does (its clock ran the 150 ms and 100 ms steps of the
  library's "Practice the … MLS entry" links back to back, and the plain page alone then moved the MLS form
  18 px by scroll anchoring; with the frames between, neither does), it lets the clock run three seconds at the end of
  each part before it compares the requests (a case save waits 1.5 s and the outbox 0.6 s; whether it went
  out before the next start depended on how long the first send took), its differences carry the last
  eight actions before them (`before`), and a walk can open its own address (`steps.page`: the Virginia
  walk uses `?instructor=1`).
  Each one is checked on the compiled site against its plain page: `dev/built/deep.mjs` explores it (it now
  counts a React `onClick` as the plain `onclick`, treats `#root` as `<body>`, names controls by the text as
  shown, and leaves out the session reads above), and `dev/built/walk.mjs` plays the case to the end in the
  order it needs (the walks are in `dev/built/walks/`), comparing the whole page after every step (a step can
  also let real time pass until both pages are still, for a smooth scroll, which runs on the browser's clock
  rather than the page's).
  AppFolio's scripts shared one global scope, so `testdrives/appfolio/app.jsx` is one module in the same order;
  each element the plain page filled with `innerHTML` is a region (`bus.js`) drawn again only when its render
  function runs. React removes the old nodes before it adds the new ones, and Chrome then resets the scroll of
  the boxes around a focused element that goes away (`innerHTML` does not); the page keeps those scroll positions
  when it draws a region, so the walkthrough highlight stays where it was.
- **Qualia** (`testdrives/qualia/`, about 20,000 lines) was converted by script (`dev/convert/qualia*.mjs`),
  not by hand: each plain file is one module (`qualia-app.jsx`, `qualia-shell.jsx`, `qualia-tour.jsx`,
  `qualia-selftest.jsx`, the three data files, and `sim-engine.jsx`, a React copy of `assets/js/sim-engine.js`,
  which AppFolio and DocuSign still load as it is). Every HTML template string became JSX; what the plain code
  put into an element with `innerHTML` is drawn into that element as a region (`ui.jsx`: `Region`, `setHTML`),
  so a part is drawn again exactly when the plain page drew it. Elements the plain code added to `<body>`
  (modals, the walkthrough, toasts) are layers drawn at the end of the page. Text next to a value is joined into
  one text node (`T()` in `ui.jsx`), because Chrome lays out split text a fraction of a pixel differently. The
  CSS files are read as they are (`?raw`). The page keeps its saved progress (`qz_va_training_v2`) and its place
  (`qz_nav_v1` in the tab), and stays the account's last page, as before. The exam can only be reached after
  the ten lessons, so its walk (`dev/convert/qualia-exam.mjs`) starts with them marked done; it runs with
  `node dev/convert/qualia-mkexam.mjs`, which writes `qualia-walkpre.mjs`, a copy of `walk.mjs` that saves a
  walk's `preset` before the page opens. `dev/convert/qualia-mkdeep.mjs` likewise writes a copy of `deep.mjs`
  that leaves `data-timer` out of the controls' names (section 6), with its results in `results/notimer/`.

**Deployed to our own server on December 14, 2026.** The server follows the `react` branch. Checked there without
a session: the 47 addresses in `pages.txt`, the private app code, the repository internals, the API and realtime.
Still to check there: a signed-in admin, coach and associate. Before the change, the database, the web
configuration and the commit were saved in `/opt/skillcloud/backup/pre-react-*`. To go back, check out `main` in
`/opt/skillcloud/site` and run `deploy/web-conf.sh`. Vercel is unchanged.
