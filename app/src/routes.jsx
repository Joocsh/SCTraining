/* ══════════════════════════════════════════════════════════
   Which component draws each page in pages.txt. Every page is loaded on
   demand (lazy): public pages from src/pages/public, signed-in pages from
   src/pages/user and staff pages from src/pages/staff, so their code lands
   in the folder the web server guards (see vite.config.js).
   ══════════════════════════════════════════════════════════ */
import { lazy } from 'react';
import { GUIDES, guide } from './pages/user/guides/load.jsx';

const Home = lazy(() => import('./pages/public/Home.jsx'));
const Login = lazy(() => import('./pages/public/Login.jsx'));
const Paths = lazy(() => import('./pages/user/Paths.jsx'));
const Profile = lazy(() => import('./pages/user/Profile.jsx'));
const Settings = lazy(() => import('./pages/user/Settings.jsx'));
const Associates = lazy(() => import('./pages/staff/Associates.jsx'));
const Intro = lazy(() => import('./pages/user/courses/Intro.jsx'));
const Sop = lazy(() => import('./pages/user/courses/Sop.jsx'));
const Asana = lazy(() => import('./pages/user/courses/Asana.jsx'));
const AiOps = lazy(() => import('./pages/user/courses/AiOps.jsx'));
const Ops = lazy(() => import('./pages/user/courses/Ops.jsx'));
const VirtualAssistant = lazy(() => import('./pages/user/courses/VirtualAssistant.jsx'));
const VisualSocial = lazy(() => import('./pages/user/courses/VisualSocial.jsx'));
const Marketing = lazy(() => import('./pages/user/courses/Marketing.jsx'));
const AiLab = lazy(() => import('./pages/user/static/AiLab.jsx'));
const StudyGuide = lazy(() => import('./pages/user/static/StudyGuide.jsx'));
const Mls = lazy(() => import('./pages/user/static/Mls.jsx'));
const Simulator = lazy(() => import('./pages/user/static/Simulator.jsx'));
const TdPropertyManager = lazy(() => import('./pages/user/testdrives/PropertyManager.jsx'));
const TdSierra = lazy(() => import('./pages/user/testdrives/Sierra.jsx'));
const TdTurboTenant = lazy(() => import('./pages/user/testdrives/TurboTenant.jsx'));
const TdFollowUpBoss = lazy(() => import('./pages/user/testdrives/FollowUpBoss.jsx'));
const RoleAdminSocial = lazy(() => import('./pages/user/roles/AdminSocial.jsx'));
const RoleCfo = lazy(() => import('./pages/user/roles/CfoBookkeeper.jsx'));
const RolePm = lazy(() => import('./pages/user/roles/PropertyManager.jsx'));
const RoleLead = lazy(() => import('./pages/user/roles/LeadManager.jsx'));
const TdAppFolio = lazy(() => import('./pages/user/testdrives/appfolio/AppFolio.jsx'));
const TdQualia = lazy(() => import('./pages/user/testdrives/qualia/Qualia.jsx'));
const TdQuickBooks = lazy(() => import('./pages/user/testdrives/QuickBooks.jsx'));
const RoleListing = lazy(() => import('./pages/user/roles/ListingCoordinator.jsx'));
const TdDocuSign = lazy(() => import('./pages/user/testdrives/DocuSign.jsx'));
const RoleTc = lazy(() => import('./pages/user/roles/TransactionCoordinator.jsx'));

export const COMPONENTS = {
  '/': Home,
  '/index.html': Home,
  '/login.html': Login,
  '/paths.html': Paths,
  '/profile.html': Profile, '/settings.html': Settings,
  '/associates.html': Associates,
  '/ai.html': Intro,
  '/va/sop-foundations.html': Sop,
  '/va/asana.html': Asana,
  '/va/ai-real-estate-ops.html': AiOps,
  '/va/operations-manager.html': Ops,
  '/va/virtual-assistant.html': VirtualAssistant,
  '/visual-social-media.html': VisualSocial,
  '/marketing-training.html': Marketing,
  '/ai-lab.html': AiLab,
  '/study-guide.html': StudyGuide,
  '/mls.html': Mls,
  '/simulator.html': Simulator,
  '/testdrive-propertymanager.html': TdPropertyManager,
  '/testdrive-sierra.html': TdSierra,
  '/testdrive-turbotenant.html': TdTurboTenant,
  '/testdrive-followupboss.html': TdFollowUpBoss,
  '/roles/admin-social.html': RoleAdminSocial,
  '/roles/cfo-bookkeeper.html': RoleCfo,
  '/roles/property-manager.html': RolePm,
  '/roles/lead-manager.html': RoleLead,
  '/AppFolio/testdrive-appfolio.html': TdAppFolio,
  '/Quialia/testdrive-qualia.html': TdQualia,
  '/QuickBooks/testdrive-quickbooks.html': TdQuickBooks,
  '/roles/listing-coordinator.html': RoleListing,
  '/Docusign/testdrive-docusign.html': TdDocuSign,
  '/roles/transaction-coordinator.html': RoleTc
};
/* pages that do not become the account's "last page": these test drives never recorded it (FollowUpBoss, AppFolio and Qualia did) */
export const FORGET = new Set(['/testdrive-propertymanager.html', '/testdrive-sierra.html', '/testdrive-turbotenant.html', '/QuickBooks/testdrive-quickbooks.html']);
/* the AI Lab guides, one route each */
GUIDES.forEach((name) => { COMPONENTS['/guides/' + name + '.html'] = guide(name); });
