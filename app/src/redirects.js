/* ══════════════════════════════════════════════════════════
   Old addresses that only send the visitor on (they were small HTML pages
   with a location.replace). Each function gets the location and returns
   where to go, the way that page computed it.
   ══════════════════════════════════════════════════════════ */

/* the Admin and Coach panels live in Associates and Settings now */
function panel(loc) {
  const h = loc.hash.slice(1), map = { people: 'users', perms: 'teams' };
  const associates = { progress: 1, emails: 1, insights: 1, '': 1 };
  return associates[h] ? 'associates.html' + (h && h !== 'progress' ? '#' + h : '') : 'settings.html' + loc.search + '#' + (map[h] || h);
}

export const REDIRECTS = {
  /* My profile lives in profile.html now; old links and notifications land there */
  '/account.html': { title: 'My profile · Skill Cloud Academy', to: (loc) => {
    const map = { feedback: 'emails', progress: 'overview' }, h = loc.hash.slice(1);
    return 'profile.html' + (h ? '#' + (map[h] || h) : '');
  } },
  '/admin.html': { title: 'Settings · Skill Cloud Academy', to: panel },
  '/coach.html': { title: 'Settings · Skill Cloud Academy', to: panel },
  '/marketing.html': { title: 'Training paths · Skill Cloud Academy', to: () => 'paths.html#marketing' },
  '/va.html': { title: 'Training paths · Skill Cloud Academy', to: () => 'paths.html#va' },
  /* Operations Manager is a training in the VA path now */
  '/roles/operations-manager.html': { title: 'Operations Manager · Skill Cloud Academy', to: () => 'va/operations-manager.html' }
};
