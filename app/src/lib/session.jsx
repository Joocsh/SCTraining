/* ══════════════════════════════════════════════════════════
   Session: who is signed in, shared with every React page.
   `ready` is false until db.ready has checked the session once, the same
   moment the plain HTML pages trust SCDB.ready. `profile` is what db.ready
   returned: the profile read from the database, or null when there is no
   session or the database could not be reached.
   ══════════════════════════════════════════════════════════ */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as db from './db.js';
import { currentUser } from './core.js';

const SessionCtx = createContext({ user: null, ready: false, profile: null, refresh: () => {} });

export function SessionProvider({ children }) {
  const [user, setUser] = useState(currentUser());
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const refresh = useCallback(() => setUser(currentUser()), []);

  useEffect(() => {
    let live = true;
    db.ready.then((p) => { if (live) { setUser(currentUser()); setProfile(p); setReady(true); } });
    /* signing in or out in another tab, or a token refresh */
    const { data } = db.sb.auth.onAuthStateChange(() => { if (live) setUser(currentUser()); });
    return () => { live = false; data.subscription.unsubscribe(); };
  }, []);

  return <SessionCtx.Provider value={{ user, ready, profile, refresh }}>{children}</SessionCtx.Provider>;
}

export function useSession() { return useContext(SessionCtx); }
