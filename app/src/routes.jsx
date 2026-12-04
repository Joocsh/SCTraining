/* ══════════════════════════════════════════════════════════
   Which component draws each page in pages.txt. Every page is loaded on
   demand (lazy): public pages from src/pages/public, signed-in pages from
   src/pages/user and staff pages from src/pages/staff, so their code lands
   in the folder the web server guards (see vite.config.js).
   ══════════════════════════════════════════════════════════ */
import { lazy } from 'react';

const Home = lazy(() => import('./pages/public/Home.jsx'));
const Login = lazy(() => import('./pages/public/Login.jsx'));
const Paths = lazy(() => import('./pages/user/Paths.jsx'));
const Profile = lazy(() => import('./pages/user/Profile.jsx'));
const Settings = lazy(() => import('./pages/user/Settings.jsx'));
const Associates = lazy(() => import('./pages/staff/Associates.jsx'));
const Intro = lazy(() => import('./pages/user/courses/Intro.jsx'));
const Sop = lazy(() => import('./pages/user/courses/Sop.jsx'));

export const COMPONENTS = {
  '/': Home,
  '/index.html': Home,
  '/login.html': Login,
  '/paths.html': Paths,
  '/profile.html': Profile, '/settings.html': Settings,
  '/associates.html': Associates,
  '/ai.html': Intro,
  '/va/sop-foundations.html': Sop
};
