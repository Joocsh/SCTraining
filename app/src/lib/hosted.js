/* The test drives and the role simulations, served by the React app with
   their original files (src/pages/user/host/host.js). Each file is the one in the repo, read
   when the app is built, so an edit to it shows up as before. Only the
   page that is opened is loaded. */
const FILES = import.meta.glob([
  '../../../testdrive-*.html',
  '!../../../testdrive-propertymanager.html',   /* in React now: pages/user/testdrives */
  '!../../../testdrive-sierra.html',
  '!../../../testdrive-turbotenant.html',
  '!../../../testdrive-followupboss.html',
  '../../../QuickBooks/testdrive-quickbooks.html',
  '../../../AppFolio/testdrive-appfolio.html',
  '../../../Docusign/testdrive-docusign.html',
  '../../../Quialia/testdrive-qualia.html',
  '../../../roles/*.html',
  '!../../../roles/admin-social.html',   /* in React now: pages/user/roles */
  '!../../../roles/cfo-bookkeeper.html',
  '!../../../roles/property-manager.html',
  '!../../../roles/lead-manager.html'
], { query: '?raw', import: 'default' });

/* the page's address → its file */
export const HOSTED = {};
Object.keys(FILES).forEach((f) => {
  const path = f.replace(/^(\.\.\/)+/, '/');
  if (path === '/roles/operations-manager.html') return;   /* that one is a redirect (redirects.js) */
  HOSTED[path] = FILES[f];
});

/* build the page at this address from its file */
export function host(path) {
  return Promise.all([HOSTED[path](), import('../pages/user/host/host.js')]).then(([html, m]) => m.build(html));
}
