/* ══════════════════════════════════════════════════════════
   Skill Cloud Academy · database layer (Supabase)
   The React version of assets/js/sc-db.js. It keeps the same local copy
   (same localStorage keys) and the same outbox, so React pages and the
   plain HTML pages not moved yet share one session and one set of data.
     · signIn / signOut and the profile (role, coach, access)
     · pull: after sign in, brings the person's activity into the local copy
     · push: every change goes to an outbox and is sent in order
     · notifications: read, mark read, live through Realtime
   Tables and policies: supabase/migrations.
   ══════════════════════════════════════════════════════════ */
import { createClient } from '@supabase/supabase-js';

/* On our own server nginx injects window.SC_BACKEND = { key } and the API
   answers on the same origin. Anywhere else the cloud project is used. */
const SELF = window.SC_BACKEND || null;
const API = SELF ? (SELF.url || window.location.origin) : 'https://eagpqzqgzzfmmdbyeoau.supabase.co';
const KEY = SELF ? SELF.key : 'sb_publishable_XrVLXVGLzctsilHZiNSH3w_ewNBxkkI';   /* public keys: RLS protects the data */
export const TOKEN = 'sb-eagpqzqgzzfmmdbyeoau-auth-token';

/* local store key of each course (the same keys the pages use) */
const STORES = {
  intro: 'sc_course_intro_v2__', sop: 'sc_va_sop_foundations_v2__', 'ai-ops': 'sc_va_ai_re_ops__',
  asana: 'sc_va_asana__', ops: 'sc_va_ops__', marketing: 'sc_marketing__',
  'va-training': 'sc_va_training__', 'visual-social': 'sc_visual_social__'
};
const DRAFT_STORES = { 'ai-ops': 'sc_va_ai_re_ops__', ops: 'sc_va_ops__', 'va-training': 'sc_va_training__', 'visual-social': 'sc_visual_social__' };

export function read(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
export function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }

/* realtime vsn: the live notifications speak the protocol the plain pages speak (supabase-js 2.45);
   this newer library would ask for 2.0.0, which an older server does not answer */
export const sb = createClient(API, KEY, { auth: { storageKey: TOKEN, persistSession: true, autoRefreshToken: true }, realtime: { vsn: '1.0.0' } });

export function uid() { const s = read(TOKEN, null); return s && s.user ? s.user.id : null; }

/* ─────────── catalog: ids behind the slugs the pages use ─────────── */
const CAT_KEY = 'scc_catalog_v5';
export function loadCatalog(force) {
  const c = read(CAT_KEY, null);
  if (c && !force && Date.now() - c.at < 6 * 3600 * 1000) return Promise.resolve(c);
  return Promise.all([
    sb.from('courses').select('id,slug,title,page_path,is_open'),
    sb.from('lessons').select('id,slug,position,module:course_modules(position,course:courses(slug))'),
    sb.from('questions').select('id,lesson_id,position,type'),
    sb.from('lesson_prompts').select('id,lesson_id,draft_key'),
    sb.from('template_fields').select('id,draft_key'),
    sb.from('sim_roles').select('id,slug,title,page_path,is_open,is_active'),
    sb.from('role_modes').select('id,mode,role:sim_roles(slug)'),
    sb.from('email_scenarios').select('id,slug,prompt,max_score,role:sim_roles(slug)')
  ]).then((r) => {
    const bad = r.filter((x) => x.error)[0];
    if (bad) throw bad.error;
    const cat = { at: Date.now(), courses: {}, courseById: {}, lessons: {}, order: {}, lessonById: {}, gates: {}, questions: {},
      prompts: {}, promptCourse: {}, fields: {}, roles: {}, roleById: {}, modes: {}, scenarios: {}, scenarioById: {} };
    r[0].data.forEach((c) => { cat.courses[c.slug] = c; cat.courseById[c.id] = c.slug; });
    r[1].data.slice().sort((a, b) => (a.module.position - b.module.position) || (a.position - b.position)).forEach((l) => {
      const cs = l.module.course.slug;
      cat.lessons[cs + '/' + l.slug] = l.id;
      cat.lessonById[l.id] = { course: cs, slug: l.slug };
      (cat.order[cs] = cat.order[cs] || []).push(l.slug);
    });
    r[2].data.slice().sort((a, b) => a.position - b.position).forEach((q) => {
      (cat.questions[q.lesson_id] = cat.questions[q.lesson_id] || []).push(q);
      if (q.type !== 'poll') cat.gates[q.lesson_id] = (cat.gates[q.lesson_id] || 0) + 1;
    });
    r[3].data.forEach((p) => { cat.prompts[p.draft_key] = p.id; cat.promptCourse[p.draft_key] = (cat.lessonById[p.lesson_id] || {}).course; });
    r[4].data.forEach((f) => { cat.fields[f.draft_key] = f.id; });
    r[5].data.forEach((s) => { cat.roles[s.slug] = s; cat.roleById[s.id] = s.slug; });
    r[6].data.forEach((m) => { cat.modes[m.role.slug + '.' + m.mode] = m.id; });
    r[7].data.forEach((s) => { cat.scenarios[s.slug] = s; cat.scenarioById[s.id] = s.slug; });
    write(CAT_KEY, cat);
    return cat;
  });
}

/* ─────────── profile and access ─────────── */
export function refreshProfile() {
  const id = uid();
  if (!id) return Promise.resolve(null);
  return Promise.all([
    sb.from('profiles').select('id,full_name,app_role,last_path,onboarded_at,must_change_password,assigned_role:sim_roles!profiles_assigned_role_id_fkey(slug)').eq('id', id).single(),
    sb.from('my_courses').select('slug').eq('user_id', id),
    sb.from('my_simulations').select('slug').eq('user_id', id)
  ]).then((r) => {
    if (r[0].error) throw r[0].error;
    const p = r[0].data, s = read(TOKEN, {});
    const prof = { id: p.id, name: p.full_name, email: s.user ? s.user.email : '', appRole: p.app_role,
      role: p.app_role === 'associate' ? 'user' : p.app_role, assignedRole: p.assigned_role ? p.assigned_role.slug : null,
      avatar: (p.full_name || '?').charAt(0).toUpperCase(), onboardedAt: p.onboarded_at, mustChange: !!p.must_change_password };
    write('scc_profile', prof);
    write('scc_my_courses__' + id, (r[1].data || []).map((x) => x.slug));
    write('scc_my_sims__' + id, (r[2].data || []).map((x) => x.slug));
    if (p.onboarded_at) localStorage.setItem('scc_onboard__' + id, '1');
    return prof;
  });
}

/* ─────────── pull: the person's activity into the local copy ─────────── */
const PULLED = 'scc_pulled_v3__';
export function pull() {
  const id = uid();
  if (!id) return Promise.resolve();
  return loadCatalog().then((cat) => Promise.all([
    sb.from('lesson_completions').select('lesson_id').eq('user_id', id),
    sb.from('course_completions').select('course_id,completed_at').eq('user_id', id),
    sb.from('prompt_responses').select('prompt_id,body,prompt:lesson_prompts(draft_key)').eq('user_id', id),
    sb.from('template_responses').select('field_id,body,field:template_fields(draft_key)').eq('user_id', id),
    sb.from('role_mode_scores').select('score,updated_at,mode:role_modes(mode,role:sim_roles(slug),max_score)').eq('user_id', id)
  ]).then((r) => {
    const bad = r.filter((x) => x.error)[0];
    if (bad) throw bad.error;
    const sent = read('scc_sent__' + id, {});
    /* completed lessons → each course's local state */
    const byCourse = {};
    r[0].data.forEach((x) => { const l = cat.lessonById[x.lesson_id]; if (l) (byCourse[l.course] = byCourse[l.course] || []).push({ slug: l.slug, id: x.lesson_id }); sent['L' + x.lesson_id] = 1; });
    const completedAt = {};
    r[1].data.forEach((x) => { completedAt[cat.courseById[x.course_id]] = Date.parse(x.completed_at); sent['C' + x.course_id] = 1; });
    Object.keys(cat.order).forEach((cs) => {
      const list = byCourse[cs] || [];
      if (!STORES[cs]) return;
      const key = STORES[cs] + id, st = read(key, {});
      st.done = st.done || []; st.passed = st.passed || {};
      list.forEach((x) => {
        const i = cat.order[cs].indexOf(x.slug);
        if (i > -1 && st.done.indexOf(i) < 0) st.done.push(i);
        for (let k = 0; k < (cat.gates[x.id] || 0); k++) st.passed[x.slug + ':' + k] = 1;
      });
      if (completedAt[cs] && !st.completedAt) st.completedAt = completedAt[cs];
      if (list.length || st.completedAt) write(key, st);
    });
    if (completedAt.intro) localStorage.setItem('scc_intro_done__' + id, '1');
    /* writing */
    const drafts = {};
    r[2].data.forEach((x) => { const k = x.prompt.draft_key, cs = cat.promptCourse[k]; if (DRAFT_STORES[cs]) (drafts[cs] = drafts[cs] || {})[k] = x.body; });
    r[3].data.forEach((x) => { (drafts.ops = drafts.ops || {})[x.field.draft_key] = x.body; });
    Object.keys(drafts).forEach((cs) => {
      const key = DRAFT_STORES[cs] + 'drafts__' + id, local = read(key, {});
      Object.keys(drafts[cs]).forEach((k) => { if (!local[k]) local[k] = drafts[cs][k]; sent['D' + k] = drafts[cs][k]; });
      write(key, local);
    });
    /* practice scores → the progress engine the role pages use */
    const prog = read('scc_progress__' + id, { modes: {}, history: [] });
    r[4].data.forEach((x) => {
      const role = x.mode.role.slug, k = role + '.' + x.mode.mode, cur = prog.modes[k];
      if (!cur || +x.score > cur.score) prog.modes[k] = { role, mode: x.mode.mode, score: +x.score, max: +x.mode.max_score, ts: Date.parse(x.updated_at) };
      sent['M' + k] = +x.score;
    });
    write('scc_progress__' + id, prog);
    write('scc_sent__' + id, sent);
    return pullSubmissions().then(() => { localStorage.setItem(PULLED + id, String(Date.now())); });
  }));
}

/* emails: the ones this person may see (own, or their associates' for staff) */
export function pullSubmissions() {
  return loadCatalog().then(() => sb.from('email_submissions')
    .select('id,user_id,body,submitted_at,scenario:email_scenarios(slug,prompt,max_score,role:sim_roles(slug)),grade:email_grades(score,feedback,grader_id,graded_at)')
    .order('submitted_at', { ascending: false })
  ).then((r) => {
    if (r.error) throw r.error;
    write('scc_submissions', r.data.map((s) => {
      const g = Array.isArray(s.grade) ? s.grade[0] : s.grade;
      return { id: s.id, userId: s.user_id, role: s.scenario.role.slug, scenarioId: s.scenario.slug, scenarioPrompt: s.scenario.prompt,
        text: s.body, status: g ? 'graded' : 'pending', score: g ? g.score : null, maxScore: s.scenario.max_score,
        feedback: g ? g.feedback || '' : '', gradedBy: g ? g.grader_id : null, ts: Date.parse(s.submitted_at), gradedTs: g ? Date.parse(g.graded_at) : null };
    }));
  });
}

/* people this person may see (staff see their associates; admins everyone) */
export function pullPeople() {
  return sb.from('profiles').select('id,full_name,app_role,last_path,created_at,assigned_role:sim_roles!profiles_assigned_role_id_fkey(slug)').order('full_name').then((r) => {
    if (r.error) throw r.error;
    write('scc_people', r.data.map((p) => ({ id: p.id, name: p.full_name, appRole: p.app_role, role: p.app_role === 'associate' ? 'user' : p.app_role,
      assignedRole: p.assigned_role ? p.assigned_role.slug : null, avatar: (p.full_name || '?').charAt(0).toUpperCase(), lastPath: p.last_path })));
    return r.data;
  });
}

/* ─────────── push: the outbox ─────────── */
const OUT = 'scc_outbox';
function enqueue(item) {
  if (!uid()) return;
  let q = read(OUT, []);
  item.u = uid(); item.at = new Date().toISOString();
  /* the newest draft or score replaces an older one still waiting */
  if (['draft', 'mode', 'last', 'simcase'].includes(item.t)) q = q.filter((x) => !(x.t === item.t && x.k === item.k && x.u === item.u));
  q.push(item); write(OUT, q);
  flushSoon();
}
let flushing = false, timer = null;
function flushSoon() { clearTimeout(timer); timer = setTimeout(flush, 600); }
export function flush() {
  if (flushing || !uid()) return Promise.resolve();
  const q = read(OUT, []).filter((x) => x.u === uid());
  if (!q.length) return Promise.resolve();
  flushing = true;
  return loadCatalog().then((cat) => {
    const item = q[0];
    return send(item, cat).then((res) => {
      if (res && res.error && !/duplicate|already exists|23505/i.test(res.error.message + res.error.code)) {
        /* a refusal (no access, bad data) is dropped so it cannot block the queue */
        console.warn('[sc-db] not saved', item.t, res.error.message);
      }
      /* take out this item only: several can share the same millisecond (lessons sent together) */
      const sentItem = JSON.stringify(item);
      write(OUT, read(OUT, []).filter((x) => JSON.stringify(x) !== sentItem));
    });
  }).catch((e) => { console.warn('[sc-db] offline, will retry', e && e.message); throw e; })
    .then(() => { flushing = false; return flush(); }, () => { flushing = false; setTimeout(flush, 15000); });
}
function send(x, cat) {
  const u = x.u;
  switch (x.t) {
    case 'lesson': {
      const lid = cat.lessons[x.course + '/' + x.lesson];
      if (!lid) return Promise.resolve();
      return sb.from('lesson_completions').upsert({ user_id: u, lesson_id: lid, completed_at: x.at }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true });
    }
    case 'course': {
      const c = cat.courses[x.course];
      if (!c) return Promise.resolve();
      return sb.from('course_completions').upsert({ user_id: u, course_id: c.id, completed_at: x.at }, { onConflict: 'user_id,course_id', ignoreDuplicates: true });
    }
    case 'attempt': {
      const l2 = cat.lessons[x.course + '/' + x.lesson], qs = cat.questions[l2] || [];
      const gates = qs.filter((q) => q.type !== 'poll'), polls = qs.filter((q) => q.type === 'poll');
      const q = x.poll != null ? polls[x.poll] : gates[x.index];
      if (!q) return Promise.resolve();
      return sb.from('question_attempts').insert({ user_id: u, question_id: q.id, is_correct: x.poll != null ? null : !!x.correct, response: x.response || null, attempted_at: x.at });
    }
    case 'draft': {
      if (cat.prompts[x.k]) return sb.from('prompt_responses').upsert({ user_id: u, prompt_id: cat.prompts[x.k], body: x.body, updated_at: x.at });
      if (cat.fields[x.k]) return sb.from('template_responses').upsert({ user_id: u, field_id: cat.fields[x.k], body: x.body, updated_at: x.at });
      return Promise.resolve();
    }
    case 'mode': {
      const mid = cat.modes[x.k];
      if (!mid) return Promise.resolve();
      return sb.from('role_mode_scores').upsert({ user_id: u, role_mode_id: mid, score: x.score, updated_at: x.at });
    }
    case 'email': {
      const sc = cat.scenarios[x.scenario];
      if (!sc) return Promise.resolve();
      return sb.from('email_submissions').insert({ user_id: u, scenario_id: sc.id, body: x.body, submitted_at: x.at });
    }
    case 'grade':
      return sb.from('email_grades').upsert({ submission_id: x.submission, grader_id: u, score: x.score, feedback: x.feedback || null, graded_at: x.at });
    case 'last':
      return sb.from('profiles').update({ last_path: x.k }).eq('id', u);
    case 'onboarded':
      return sb.from('profiles').update({ onboarded_at: x.at }).eq('id', u);
    case 'simcase': {
      const role = cat.roles[x.k];
      if (!role) return Promise.resolve();
      if (!x.state) return sb.from('simulation_sessions').delete().eq('user_id', u).eq('role_id', role.id);
      return sb.from('simulation_sessions').upsert({ user_id: u, role_id: role.id, state: x.state, updated_at: x.at });
    }
    default:
      return Promise.resolve();
  }
}

/* ─────────── what the pages call ─────────── */
export function courseState(course, state) {
  const id = uid(); if (!id) return;
  const cat = read(CAT_KEY, null);
  if (!cat || !cat.order[course]) { loadCatalog().then(() => courseState(course, state)); return; }
  const sent = read('scc_sent__' + id, {}), order = cat.order[course];
  (state.done || []).forEach((i) => {
    const slug = order[i], lid = cat.lessons[course + '/' + slug];
    if (lid && !sent['L' + lid]) { sent['L' + lid] = 1; enqueue({ t: 'lesson', course, lesson: slug }); }
  });
  const cid = cat.courses[course] && cat.courses[course].id;
  if (state.completedAt && cid && !sent['C' + cid]) { sent['C' + cid] = 1; enqueue({ t: 'course', course }); }
  write('scc_sent__' + id, sent);
}
export function attempt(course, lesson, index, correct, response) { enqueue({ t: 'attempt', course, lesson, index, correct, response }); }
export function pollAnswer(course, lesson, n, choice) { enqueue({ t: 'attempt', course, lesson, poll: n, response: { choice } }); }
export function draft(key, body) {
  const id = uid(); if (!id) return;
  const sent = read('scc_sent__' + id, {});
  if (sent['D' + key] === body) return;
  sent['D' + key] = body; write('scc_sent__' + id, sent);
  enqueue({ t: 'draft', k: key, body });
}
export function modeScore(role, mode, score) { enqueue({ t: 'mode', k: role + '.' + mode, score: Math.max(0, +score || 0) }); }
export function submitEmail(scenario, body) { enqueue({ t: 'email', scenario, body }); }
export function grade(submission, score, feedback) { enqueue({ t: 'grade', submission, score, feedback }); }
let lastSent = null;
export function lastPath(p) { if (p && p !== lastSent) { lastSent = p; enqueue({ t: 'last', k: p }); } }
export function onboarded() { enqueue({ t: 'onboarded', k: 'x' }); }
export function simCase(role, state) { enqueue({ t: 'simcase', k: role, state: state || null }); }
export function simCaseSaved(role) {
  const id = uid(); if (!id) return Promise.resolve(null);
  return loadCatalog().then((cat) => {
    const r = cat.roles[role]; if (!r) return null;
    return sb.from('simulation_sessions').select('state,updated_at').eq('user_id', id).eq('role_id', r.id).maybeSingle()
      .then((res) => (res.error || !res.data ? null : { state: res.data.state, at: Date.parse(res.data.updated_at) }));
  });
}

/* ─────────── auth ─────────── */
export function signIn(email, password) {
  return sb.auth.signInWithPassword({ email, password }).then((r) => {
    if (r.error) throw r.error;
    return refreshProfile().then((p) => pull().then(() => p));
  });
}
function invoke(name, body) {
  return sb.functions.invoke(name, { body }).then((r) => {
    if (r.error) {
      const ctx = r.error.context;
      return (ctx && ctx.json ? ctx.json().catch(() => ({})) : Promise.resolve({})).then((b) => { throw new Error(b.error || r.error.message); });
    }
    return r.data;
  });
}
export function createUser(person) { return invoke('create-user', person); }
export function manageUser(action, data) { return invoke('manage-user', { action, ...data }); }
export function changePassword(password) {
  return sb.auth.updateUser({ password }).then((r) => { if (r.error) throw r.error; });
}
export function signOut() {
  const id = uid();
  return flush().catch(() => {}).then(() => sb.auth.signOut()).then(() => {
    ['scc_profile', 'scc_people', 'scc_submissions', OUT, 'sc_wf_state', 'sc_active_panel'].forEach((k) => localStorage.removeItem(k));
    if (id) Object.keys(localStorage).forEach((k) => { if (k.indexOf('__' + id) > -1) localStorage.removeItem(k); });
  });
}
export function resetPassword(email) {
  return sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/login.html?reset=1' });
}

/* ─────────── notifications ─────────── */
export function notifications() {
  return sb.from('notifications')
    .select('id,type,message,created_at,read_at,course:courses(title,page_path),sim:sim_roles(title,page_path),person:profiles!person_id(full_name),submission:email_submissions(scenario:email_scenarios(prompt))')
    .eq('recipient_id', uid()).order('created_at', { ascending: false }).limit(30)
    .then((r) => { if (r.error) throw r.error; return r.data; });
}
export function markRead(ids) {
  return sb.from('notifications').update({ read_at: new Date().toISOString() }).in('id', ids).is('read_at', null);
}
/* returns a function that stops listening */
export function onNotification(cb) {
  const id = uid(); if (!id) return () => {};
  const ch = sb.channel('notifications:' + id)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: 'recipient_id=eq.' + id }, cb)
    .subscribe();
  return () => { sb.removeChannel(ch); };
}

/* ─────────── session cookie for the web server ───────────
   On our own server nginx only hands out signed-in pages and code to a
   browser whose sc_at cookie is a valid session (the same access token
   supabase-js keeps in localStorage). Signing out clears it. */
function syncCookie(s) {
  const tail = '; Path=/; SameSite=Lax' + (window.location.protocol === 'https:' ? '; Secure' : '');
  try {
    if (s && s.access_token) document.cookie = 'sc_at=' + s.access_token + tail + '; Max-Age=' + (7 * 24 * 3600);
    else document.cookie = 'sc_at=' + tail + '; Max-Age=0';
  } catch (e) { /* cookies blocked */ }
}
sb.auth.onAuthStateChange((ev, s) => { syncCookie(s); });

/* ─────────── start ───────────
   Resolves with the profile once the session is checked (null if signed out). */
export const ready = (uid() ? sb.auth.getSession().then((r) => {
  syncCookie(r.data.session);
  if (!r.data.session) { localStorage.removeItem('scc_profile'); return null; }
  const id = r.data.session.user.id;
  const stale = !localStorage.getItem(PULLED + id);
  return refreshProfile().then((p) => (stale ? pull() : Promise.resolve()).then(() => p));
}) : Promise.resolve(null)).then((p) => { flush(); return p; }, (e) => { console.warn('[sc-db]', e && e.message); return null; });
