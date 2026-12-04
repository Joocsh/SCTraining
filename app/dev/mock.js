/* ══════════════════════════════════════════════════════════
   Demo session (development only, localhost).
   Puts a pretend signed-in person into this browser's localStorage, so the
   plain pages and the React pages can be compared without a real sign in.
   The token is not a real one: the database refuses it, so pages that read
   live data (Profile, Associates, Settings) show their error state, the
   same on both versions. Nothing here reaches the web server's security,
   and the production build never includes this file.

     const m = await import('/dev/mock.js');
     m.signInAs('associate');   // or 'admin', 'coach', 'fresh' (first visit)
     m.signOut();
   ══════════════════════════════════════════════════════════ */
const TOKEN = 'sb-eagpqzqgzzfmmdbyeoau-auth-token';
const ID = '00000000-0000-4000-8000-00000000d3e0';

function put(k, v) { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }

export function signOut() {
  Object.keys(localStorage).forEach((k) => {
    if (k === TOKEN || k.startsWith('scc_') || k.startsWith('sc_') || k.indexOf('__' + ID) > -1) localStorage.removeItem(k);
  });
  document.cookie = 'sc_at=; Path=/; Max-Age=0';
  return 'signed out';
}

export function signInAs(kind = 'associate') {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) throw new Error('demo sessions are for the local dev server only');
  signOut();
  const role = kind === 'admin' ? 'admin' : kind === 'coach' ? 'coach' : 'associate';
  const name = { admin: 'Demo Admin', coach: 'Demo Coach', associate: 'Demo Associate' }[role];
  const far = Math.floor(Date.now() / 1000) + 30 * 24 * 3600;
  put(TOKEN, { access_token: 'demo', refresh_token: 'demo', token_type: 'bearer', expires_in: 2592000, expires_at: far,
    user: { id: ID, aud: 'authenticated', role: 'authenticated', email: 'demo@example.test', user_metadata: { full_name: name } } });
  put('scc_profile', { id: ID, name, email: 'demo@example.test', appRole: role, role: role === 'associate' ? 'user' : role,
    assignedRole: null, avatar: name.charAt(0), onboardedAt: kind === 'fresh' ? null : '2026-11-01T00:00:00Z', mustChange: false });
  put('scc_pulled_v3__' + ID, String(Date.now()));
  if (kind === 'fresh') { put('scc_my_courses__' + ID, ['intro']); put('scc_my_sims__' + ID, []); return 'signed in as a first-time associate'; }
  put('scc_onboard__' + ID, '1');
  put('scc_my_courses__' + ID, ['intro', 'sop', 'asana', 'marketing']);
  put('scc_my_sims__' + ID, ['tc', 'lc']);
  put('scc_intro_done__' + ID, '1');
  put('sc_course_intro_v2__' + ID, { done: [0, 1, 2, 3, 4, 5, 6, 7], passed: {}, completedAt: Date.parse('2026-11-03') });
  put('sc_va_sop_foundations_v2__' + ID, { done: [0, 1, 2, 3], passed: {} });
  put('sc_va_asana__' + ID, { done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], passed: {}, completedAt: Date.parse('2026-11-20') });
  put('scc_progress__' + ID, { modes: { 'tc.quiz': { role: 'tc', mode: 'quiz', score: 6, max: 8, ts: Date.parse('2026-11-25') } }, history: [] });
  put('scc_last_page__' + ID, 'va/sop-foundations.html');
  return 'signed in as a demo ' + role;
}
