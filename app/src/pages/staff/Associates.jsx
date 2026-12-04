/* ══════════════════════════════════════════════════════════
   Associates (was associates.html + associates.js), for coaches and
   admins, in the nav. How the team is doing, in one place:
     Overview           team numbers, who needs attention, one card per associate
     Leaderboard        who is ahead, who misses more, who has finished more
     Emails to grade    the simulation emails waiting for a grade
     Question insights  how each checkpoint question does
   A coach sees the associates on their team, an admin sees everyone.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import Page from '../../components/Page.jsx';
import Nav from '../../components/Nav.jsx';
import Footer from '../../components/Footer.jsx';
import { CSS } from '../../lib/css.js';
import { useSession } from '../../lib/session.jsx';
import { loginUrl } from '../../lib/core.js';
import { Toast, leaveOk } from './kit.jsx';
import { Team, Board, Emails, Insights, emailsWaiting } from './associates-sections.jsx';

const TABS = [['team', 'tabTeam', 'Overview'], ['board', 'tabBoard', 'Leaderboard'], ['emails', 'tabEmails', 'Emails to grade'], ['insights', 'tabInsights', 'Question insights']];
const KNOWN = { team: 1, board: 1, emails: 1, insights: 1 };

export default function Associates() {
  const { ready, profile: p } = useSession();
  const staff = !!p && (p.role === 'admin' || p.role === 'coach');
  const [cur, setCur] = useState(null);       /* the tab on screen */
  const [visit, setVisit] = useState(0);      /* each visit draws the tab again */
  const [badge, setBadge] = useState(0);
  const curRef = useRef(null);

  useEffect(() => {
    if (!ready) return undefined;
    if (!p) { window.location.href = loginUrl('associates.html'); return undefined; }
    if (!staff) { window.location.href = 'profile.html'; return undefined; }
    function show(t) {
      if (!KNOWN[t]) t = 'team';
      if (t === curRef.current) return;
      if (curRef.current && !leaveOk()) { window.history.replaceState(null, '', '#' + curRef.current); return; }
      curRef.current = t;
      setCur(t); setVisit((x) => x + 1);
      try { window.history.replaceState(null, '', '#' + t); } catch (e) { /* old browsers */ }
    }
    Associates.show = show;
    const onHash = () => show(window.location.hash.slice(1));
    window.addEventListener('hashchange', onHash);
    show(window.location.hash.slice(1));
    let live = true;
    emailsWaiting(p).then((n) => { if (live && n) setBadge(n); });
    return () => { live = false; window.removeEventListener('hashchange', onHash); };
  }, [ready, p && p.id, staff]);   // eslint-disable-line react-hooks/exhaustive-deps

  const on = cur != null;
  function body(t) {
    if (t !== cur) return null;
    if (t === 'team') return <Team key={visit} mode={p.role} me={p} />;
    if (t === 'board') return <Board key={visit} mode={p.role} />;
    if (t === 'emails') return <Emails key={visit} me={p} />;
    return <Insights key={visit} mode={p.role} />;
  }

  return (
    <Page title="Associates · Skill Cloud Academy" css={[CSS.styles, CSS.staff]} bodyClass="fill">
      <Nav links={[['index.html', 'Home'], ['ai.html', 'Introduction'], ['paths.html', 'Paths'], ['index.html#simulations', 'Simulations']]}
        pill={['index.html#simulations', 'Start Practicing']} />
      <header className="st-hero as-hero">
        <div className="in">
          <h1>Associates</h1>
          <p id="asHello">{!on ? 'Progress, activity and what needs your attention.'
            : p.role === 'admin' ? 'Every associate: progress, activity and what needs your attention.'
            : 'Your team: progress, activity and what needs your attention.'}</p>
          <div className="st-tabs" role="tablist">
            {TABS.map(([t, , text]) => (
              <button key={t} type="button" role="tab" data-t={t} className={cur === t ? 'on' : undefined} aria-selected={on ? String(cur === t) : undefined}
                onClick={() => { if (Associates.show) Associates.show(t); }}>
                {text}{t === 'emails' ? <> <span className="as-badge" id="asEmailBadge" hidden={!badge}>{badge || null}</span></> : null}</button>
            ))}
          </div>
        </div>
      </header>
      <main className="st-wrap">
        {TABS.map(([t, id]) => (
          <section key={t} className="as-panel" data-t={t} id={id} hidden={on ? cur !== t : t !== 'team'}>{on ? body(t) : null}</section>
        ))}
      </main>
      <Toast />
      <Footer />
    </Page>
  );
}
