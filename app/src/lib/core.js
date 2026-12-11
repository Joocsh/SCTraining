/* ══════════════════════════════════════════════════════════
   Skill Cloud Academy · app core
   The React version of the non-visual parts of assets/js/app-core.js:
   who is signed in, what they may open, the Introduction gate, the last
   page memory and the progress engine. Same localStorage keys as the
   plain HTML pages, so both read the same state.
   ══════════════════════════════════════════════════════════ */
import * as db from './db.js';

const LS_LASTPAGE = 'scc_last_page__';   // + userId
const LS_PROGRESS = 'scc_progress__';    // + userId
const LS_SUBMISSIONS = 'scc_submissions';
const LS_INTRO = 'scc_intro_done__';     // + userId

export const ROLE_LABELS = {
  tc: 'Transaction Coordinator', listing: 'Listing Coordinator', lc: 'Leasing Coordinator',
  lm: 'Lead Manager', ops: 'Operations Manager', cfo: 'CFO & Bookkeeper', admin_social: 'Admin & Social Media',
  general: 'Practice Sandbox', qualia: 'Qualia (Title/Escrow)'
};
export const ROLE_PAGES = {
  tc: 'roles/transaction-coordinator.html', listing: 'roles/listing-coordinator.html',
  lc: 'roles/property-manager.html', lm: 'roles/lead-manager.html',
  ops: 'va/operations-manager.html', cfo: 'roles/cfo-bookkeeper.html',
  admin_social: 'roles/admin-social.html'
};

const read = db.read;

/* Old demo data left in this browser is cleared once (same as app-core.js). */
if (localStorage.getItem('scc_seeded_v2')) {
  ['scc_users', 'scc_session', LS_SUBMISSIONS, 'scc_seeded_v2'].forEach((k) => localStorage.removeItem(k));
}

/* ---------- who is signed in ---------- */
export function currentUser() {
  const s = read(db.TOKEN, null);
  if (!s || !s.user) return null;
  const p = read('scc_profile', null);
  if (p && p.id === s.user.id) return p;
  const meta = s.user.user_metadata || {};
  const name = meta.full_name || (s.user.email || '').split('@')[0];
  return { id: s.user.id, name, email: s.user.email, role: 'user', appRole: 'associate', assignedRole: null, avatar: name.charAt(0).toUpperCase() };
}
export function isStaff(u) { u = u || currentUser(); return !!u && (u.role === 'admin' || u.role === 'coach'); }
export function getUsers() {
  const me = currentUser();
  let list = read('scc_people', []);
  if (me && !list.some((u) => u.id === me.id)) list = list.concat([me]);
  return list;
}
export function findUserById(id) { return getUsers().filter((u) => u.id === id)[0] || null; }

/* trainings and simulations this person has (open ones, plus what an admin assigned) */
export function hasCourse(slug) {
  const u = currentUser(); if (!u) return false;
  if (isStaff(u)) return true;
  const mine = read('scc_my_courses__' + u.id, null);
  return mine ? mine.indexOf(slug) > -1 : true;
}
export function hasSimulation(slug) {
  const u = currentUser(); if (!u) return false;
  if (isStaff(u)) return true;
  const mine = read('scc_my_sims__' + u.id, null);
  return mine ? mine.indexOf(slug) > -1 : true;
}

export function loginUrl(next) { return '/login.html' + (next ? '?next=' + encodeURIComponent(next) : ''); }
export function logout() {
  localStorage.removeItem('scc_profile');
  return db.signOut();
}

/* ---------- Introduction gate ----------
   The Introduction (ai.html) is required before trainings and simulations.
   Admins, who review the whole Academy, are not held by it. */
export function isIntroDone(u) {
  u = u || currentUser();
  if (!u) return false;
  if (u.role === 'admin') return true;
  return localStorage.getItem(LS_INTRO + u.id) === '1';
}
export function markIntroDone() { const u = currentUser(); if (u) localStorage.setItem(LS_INTRO + u.id, '1'); }

/* ---------- last page memory ----------
   Paths are stored the way app-core.js stores them: the last two segments
   without a leading slash (index.html, va/asana.html). */
export function pagePath(pathname) {
  return pathname.split('/').slice(-2).join('/').replace(/^\//, '') || 'index.html';
}
export function setLastPage(userId, path) {
  localStorage.setItem(LS_LASTPAGE + userId, path);
  if (userId === (currentUser() || {}).id) db.lastPath(path);
}
export function getLastPage(userId) {
  const p = findUserById(userId);
  return localStorage.getItem(LS_LASTPAGE + userId) || (p && p.lastPath) || null;
}

/* ---------- progress engine ---------- */
export function getProgress(userId) { return read(LS_PROGRESS + userId, { modes: {}, history: [] }); }
export function setModeScore(userId, role, mode, score, max) {
  const p = getProgress(userId);
  p.modes[role + '.' + mode] = { role, mode, score, max, ts: Date.now() };
  p.history.unshift({ role, mode, score, max, ts: Date.now() });
  p.history = p.history.slice(0, 30);
  db.write(LS_PROGRESS + userId, p);
  const me = currentUser();
  if (me && userId === me.id && mode !== 'email') db.modeScore(role, mode, score);
  return p;
}
export function getOverallPercent(userId) {
  const p = getProgress(userId);
  let s = 0, m = 0;
  Object.keys(p.modes).forEach((k) => { s += p.modes[k].score; m += p.modes[k].max; });
  return m ? Math.round(s / m * 100) : 0;
}
export function getRoleBreakdown(userId) {
  const p = getProgress(userId);
  const byRole = {};
  Object.keys(p.modes).forEach((k) => {
    const v = p.modes[k];
    byRole[v.role] = byRole[v.role] || { role: v.role, score: 0, max: 0, modes: {} };
    byRole[v.role].score += v.score;
    byRole[v.role].max += v.max;
    byRole[v.role].modes[v.mode] = v;
  });
  return byRole;
}

/* ---------- graded emails (the case simulator's email steps) ----------
   The associate writes the email inside the case and submits it; a coach
   grades it. Kept in this browser (scc_submissions) and sent to the database. */
export function listSubmissions(filter = {}) {
  return read(LS_SUBMISSIONS, []).filter((s) => {
    if (filter.status && s.status !== filter.status) return false;
    if (filter.userId && s.userId !== filter.userId) return false;
    if (filter.role && s.role !== filter.role) return false;
    if (filter.scenarioId && s.scenarioId !== filter.scenarioId) return false;
    return true;
  }).sort((a, b) => b.ts - a.ts);
}
export function submitEmail(entry) {
  const subs = read(LS_SUBMISSIONS, []);
  subs.push({
    id: 'sub_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36), userId: entry.userId, role: entry.role,
    scenarioId: entry.scenarioId, scenarioPrompt: entry.scenarioPrompt, text: entry.text,
    status: 'pending', score: null, maxScore: entry.maxScore || 5, feedback: '', gradedBy: null,
    ts: Date.now(), gradedTs: null
  });
  db.write(LS_SUBMISSIONS, subs);
  db.submitEmail(entry.scenarioId, entry.text);
}
/* the newest submission of this email step */
export function emailStepStatus(role, scenarioId) {
  const me = currentUser();
  if (!me) return null;
  return listSubmissions({ userId: me.id, role, scenarioId })[0] || null;
}
