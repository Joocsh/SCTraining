/* ══════════════════════════════════════════════════════════
   Skill Cloud Academy · React app
   One route per page in pages.txt, at the same address the plain HTML
   page had. Signed-in and staff pages check the session first, as
   SCApp.requireAuth did; any page sends a person whose password was set
   by someone else to choose their own first.
   ══════════════════════════════════════════════════════════ */
import { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { SessionProvider, useSession } from './lib/session.jsx';
import { PAGES } from './lib/pages.js';
import { COMPONENTS, FORGET } from './routes.jsx';
import { REDIRECTS } from './redirects.js';
import { isReactPage } from './lib/pages.js';
import { currentUser, hasSimulation, isIntroDone, isStaff, loginUrl, pagePath, setLastPage } from './lib/core.js';

/* the role simulations: the account must have the simulation (an admin or the coach
   assigns it), as SCApp.requireIntro checked (app-core.js ROLE_PAGES) */
const SIMS = { 'roles/transaction-coordinator.html': 'tc', 'roles/listing-coordinator.html': 'listing', 'roles/property-manager.html': 'lc',
  'roles/lead-manager.html': 'lm', 'roles/cfo-bookkeeper.html': 'cfo', 'roles/admin-social.html': 'admin_social' };

/* requireAuth: no session → sign in; staff pages → profile for everyone else;
   intro pages → the Introduction until it is finished (requireIntro).
   remember: record it as the last page (the old redirect pages did not). */
function Guard({ access, remember = true, children }) {
  const loc = useLocation();
  const u = currentUser();
  const path = pagePath(loc.pathname);
  const noIntro = access === 'intro' && !!u && !isIntroDone(u);
  const noSim = access === 'intro' && !!u && !noIntro && !!SIMS[path] && !hasSimulation(SIMS[path]);
  const blocked = access !== 'public' && (!u || (access === 'staff' && !isStaff(u)) || noIntro || noSim);
  useEffect(() => {
    if (!u) { if (access !== 'public') window.location.replace(loginUrl(path)); return; }
    if (access === 'staff' && !isStaff(u)) { window.location.replace('/profile.html'); return; }
    /* requireIntro: the practice pages open once the Introduction is finished. The plain page's
       next script (requireAuth) still ran while the browser was leaving, so it recorded the page */
    if (noIntro) { if (remember) setLastPage(u.id, path); window.location.replace('/ai.html?locked=simulations'); return; }
    if (access !== 'public' && remember) setLastPage(u.id, path);
    if (noSim) window.location.replace('/index.html?nosim=' + SIMS[path] + '#simulations');
  }, [access, path, remember]);   // eslint-disable-line react-hooks/exhaustive-deps
  return blocked ? null : children;
}

/* a password someone else chose comes first */
function PasswordFirst() {
  const { user, ready } = useSession();
  const loc = useLocation();
  useEffect(() => {
    if (!ready || !user || !user.mustChange || loc.pathname === '/login.html') return;
    const here = loc.pathname.split('/').pop() + loc.search + loc.hash;
    window.location.replace('/login.html?change=1&next=' + encodeURIComponent(here));
  }, [ready, user, loc]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <PasswordFirst />
        <Suspense fallback={null}>
          <Routes>
            {PAGES.filter((p) => COMPONENTS[p.path]).map((p) => {
              const C = COMPONENTS[p.path];
              return <Route key={p.path} path={p.path} element={<Guard access={p.access} remember={!FORGET.has(p.path)}><C /></Guard>} />;
            })}
            {PAGES.filter((p) => REDIRECTS[p.path]).map((p) => (
              <Route key={p.path} path={p.path} element={<Guard access={p.access} remember={false}><Redirect {...REDIRECTS[p.path]} /></Guard>} />
            ))}
            {/* a page not in React yet: load the plain page from the server */}
            <Route path="*" element={<Leave />} />
          </Routes>
        </Suspense>
      </SessionProvider>
    </BrowserRouter>
  );
}

/* an old address: go on to where it points, without a history entry */
function Redirect({ title, to }) {
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => {
    document.title = title;
    const target = to(loc);
    if (isReactPage(target)) nav('/' + target, { replace: true });
    else window.location.replace('/' + target);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/* The server answered this address with the app, so there is no plain page
   to load: say so instead of reloading in a loop. */
const FIRST = window.location.pathname;
function Leave() {
  const loc = useLocation();
  const here = loc.pathname === FIRST;
  useEffect(() => { if (!here) window.location.assign(loc.pathname + loc.search + loc.hash); }, [here, loc]);
  return here ? <p style={{ padding: 40, fontFamily: 'Arial, sans-serif' }}>Page not found. <a href="/">Go to the Home page</a></p> : null;
}
