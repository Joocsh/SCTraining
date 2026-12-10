/* A tab left open, on the built site (development only): node dev/built/stale.mjs
   The session cookie expires (the computer slept), or the site is updated and the old code files
   are gone; then the person clicks a link. They must end on the page they asked for, or be able to
   sign in again, never on a blank page. */
import { serve, browser, signIn, wait } from './cdp.mjs';
await serve(5270, 'react');
const O = 'http://localhost:5270', ch = await browser();
let bad = 0;
const state = (p) => p.eval('location.pathname + location.search + " | " + (document.body.innerText.trim().length > 60 ? "shows the page" : "BLANK")');
const link = (href) => `(() => { const a = [...document.querySelectorAll('a[href]')].find((x) => x.pathname === '${href}'); if (a) a.click(); return !!a; })()`;
async function test(name, setup, after) {
  for (const [from, to] of [['/index.html', '/paths.html'], ['/paths.html', '/ai.html'], ['/profile.html', '/settings.html'], ['/index.html', '/profile.html']]) {
    const p = await ch.page({});
    await signIn(p, O, 'ana');
    await p.goto(O + from); await wait(1500);
    await setup(p);
    const there = await p.eval(link(to));
    if (!there) await p.eval(`(() => { history.pushState({}, '', '${to}'); dispatchEvent(new PopStateEvent('popstate', { state: {} })); })()`);
    await wait(1200); if (after) await after(p); await wait(3500);
    const s = await state(p);
    const ok = !/BLANK/.test(s) && (s.startsWith(to) || s.startsWith('/login.html'));
    if (!ok) bad++;
    console.log(ok ? 'ok   ' : 'WRONG', name, from + ' → ' + to + (there ? '' : ' (in app)'), '=>', s);
    await p.close();
  }
}
await test('cookie expired, session renewable', (p) => p.eval(`document.cookie = 'sc_at=old; Path=/'`));
await test('signed out elsewhere', (p) => p.eval(`document.cookie = 'sc_at=; Path=/; Max-Age=0'; localStorage.removeItem('sb-eagpqzqgzzfmmdbyeoau-auth-token')`));
/* the update: the code files the open tab knows answer 404, until the page is loaded again */
await test('site updated', async (p) => { await p.send('Fetch.enable', { patterns: [{ urlPattern: '*/app-assets/u/*' }, { urlPattern: '*/' }, { urlPattern: '*.html*' }] }); let fresh = false;
  p.on((m, a) => { if (m !== 'Fetch.requestPaused') return; if (a.resourceType === 'Document') fresh = true; if (/app-assets/.test(a.request.url) && !fresh) p.send('Fetch.fulfillRequest', { requestId: a.requestId, responseCode: 404, body: '' }); else p.send('Fetch.continueRequest', { requestId: a.requestId }); }); });
console.log(bad ? bad + ' wrong' : 'all fine'); await ch.close(); process.exit(bad ? 1 : 0);
