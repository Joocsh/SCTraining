/* ══════════════════════════════════════════════════════════
   Session: who is signed in, shared with every React page.
   `ready` is false until db.ready has checked the session once, the same
   moment the plain HTML pages trust SCDB.ready.
   ══════════════════════════════════════════════════════════ */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as db from './db.js';
import { currentUser } from './core.js';

const SessionCtx = createContext({ user: null, ready: false, refresh: () => {} });

export function SessionProvider({ children }) {
  const [user, setUser] = useState(currentUser());
  const [ready, setReady] = useState(false);
  const refresh = useCallback(() => setUser(currentUser()), []);

  useEffect(() => {
    let live = true;
    db.ready.then(() => { if (live) { setUser(currentUser()); setReady(true); } });
    /* signing in or out in another tab, or a token refresh */
    const { data } = db.sb.auth.onAuthStateChange(() => { if (live) setUser(currentUser()); });
    return () => { live = false; data.subscription.unsubscribe(); };
  }, []);

  return <SessionCtx.Provider value={{ user, ready, refresh }}>{children}</SessionCtx.Provider>;
}

export function useSession() { return useContext(SessionCtx); }
