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
| Supabase (Postgres + RLS, Auth, PostgREST, Realtime, Edge Functions) | Accounts, roles, progress, assignments, emails and grades, notifications. Schema: `supabase/migrations` (0001–0020). |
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

- `app/pages.txt` lists the pages already in React, with their access level: `public`, `user` or `staff`.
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
| 10 | `marketing-training.html` | 1,668 | user | 132 inline handlers (lightbox, filters, copy) | — |
| 11a | `va/sop-foundations.html` | 677 | user | Its own parts (six-question wheel, template explorer, flip cards, final check, Restart) are React in `courses/Sop.jsx`; the generated markup leaves them as slots. Verified as Ana (half way): first load, and a scripted flow (59 steps: flip cards, wheel by click and key, template sections, every checkpoint, the final check failed then passed, certificate); the same 21 writes | ✅ |
| 11b | `va/asana`, `ai-real-estate-ops`, `operations-manager` | 677–3,948 | user | Same player; ops has the skill map and the "My work" panel | ⏳ |
| 12 | `guides/*` (10), `ai-lab.html`, `study-guide.html` | 148–402 | user | One shared guide layout | — |
| 13 | `mls.html`, `simulator.html` | 285, 429 | intro gate | General sandbox | — |
| 14 | Test drives: FollowUpBoss, Sierra, TurboTenant, Property Manager | 1,335–2,341 | user | Self-contained apps with inline handlers | — |
| 15 | QuickBooks | ~17k | user | Hash router, its own store | — |
| 16 | AppFolio, DocuSign, Qualia | ~20k–29k each | user | `sim-engine.js`, string-built screens | — |
| 17 | Role simulations: TC, Listing, PM, CFO, Lead, Admin & Social | 136–8,632 | intro + assigned | **Gerald's files**: move them together with him | — |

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

## 7. Behaviour kept as it is (found during the analysis)

The goal is "exactly as before", so these stay as they are unless a fix is asked for:

- **AppFolio and DocuSign progress keys are shared between accounts on the same browser.** `af_va_training_v1` and
  `ds_va_training_v3` carry no user id. So does Qualia's `qz_va_training_v2`.
- **DocuSign's "Back" link** asks to reset progress, but the page navigates away first, so the reset never happens.
- **Course polls are always saved as question 0** (`course-kit.js` → `SCDB.pollAnswer(..., 0, ...)`).
- **SOP Foundations' final quiz** does not save failed attempts.
- **AppFolio progress stays in the browser.** It never reaches the database, and neither do its product edits.
- **QuickBooks, Sierra, TurboTenant and Property Manager** do not check the session themselves. The server's gate
  protects them.
