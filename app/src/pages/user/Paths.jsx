/* ══════════════════════════════════════════════════════════
   Training paths (was paths.html): every department's trainings in one
   page, one department at a time. #va or #marketing opens on that one,
   the first by default. Only the trainings this person has are listed.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useState } from 'react';
import Page from '../../components/Page.jsx';
import Nav from '../../components/Nav.jsx';
import Footer from '../../components/Footer.jsx';
import A from '../../components/A.jsx';
import { CSS } from '../../lib/css.js';
import { useSession } from '../../lib/session.jsx';
import { isIntroDone } from '../../lib/core.js';
import { TRACKS, byTrack, progress } from '../../lib/courses.js';

function Row({ c, me }) {
  const p = progress(c, me.id);
  const state = p.complete ? 'st-done' : (p.done ? 'st-progress' : 'st-new');
  const label = p.complete ? 'Completed' : (p.done ? 'In progress' : 'Not started');
  const go = p.complete ? 'Review the training' : (p.done ? 'Continue' : 'Start the training');
  return (
    <A className={'pa-row' + (p.complete ? ' is-done' : '')} href={c.href} style={{ backgroundImage: "url('/" + c.image + "')" }}>
      <span className={'pa-status ' + state}>{label}</span>
      <span className="pa-row-body">
        <h3>{c.title}</h3><p>{c.desc}</p>
        <span className="pa-prog"><i><b style={{ width: p.pct + '%' }}></b></i><span>{p.done} of {p.total} lessons</span></span>
        <span className="pa-go">{go} &rarr;</span>
      </span>
    </A>
  );
}

export default function Paths() {
  const { user: me } = useSession();
  const tracks = me ? TRACKS.filter((t) => byTrack(t.id).length) : [];
  const start = window.location.hash.slice(1);
  const [on, setOn] = useState(() => (tracks.some((t) => t.id === start) ? start : (tracks[0] || {}).id));

  const pick = (f) => setOn(f);
  /* the department on screen is written into the address, as the plain page did */
  useEffect(() => {
    if (!on) return;
    try { window.history.replaceState(window.history.state, '', '#' + on); } catch (e) { /* old browsers */ }
  }, [on]);

  return (
    <Page title="Training paths · Skill Cloud Academy" description="Every training for every department, in one place."
      css={[CSS.styles, CSS.home, CSS.paths]} bodyClass="h-body pa-body fill">
      <Nav links={[['index.html', 'Home'], ['ai.html', 'Introduction'], ['paths.html', 'Paths'], ['index.html#simulations', 'Simulations'], ['index.html#test-drive', 'Test Drive']]}
        pill={['index.html#simulations', 'Start Practicing']} />

      <header className="pa-head">
        <div className="pa-head-in">
          <h1>Training paths</h1>
          <p>Every training for every department, in one place. Pick one and work through it lesson by lesson; your progress saves as you go.</p>
          <div className="pa-tabs" id="paTabs" role="tablist" aria-label="Filter by department" hidden={me && !tracks.length}>
            {tracks.map((t) => (
              <button key={t.id} className={'pa-tab' + (t.id === on ? ' on' : '')} type="button" role="tab" data-f={t.id} aria-selected={t.id === on} onClick={() => pick(t.id)}>
                {t.title}<span className="n">{byTrack(t.id).length}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="pa-main">
        <div id="paDepts">
          {me && !tracks.length ? (
            <div className="pa-empty"><h2>No trainings assigned yet</h2>
              <p>Your coach or admin assigns your training paths. You will get a notification as soon as one is yours, and it will show up here.</p>
              <A className="hb cyan" href="ai.html">{isIntroDone() ? 'Review the Introduction' : 'Start the Introduction'} &rarr;</A></div>
          ) : tracks.map((t) => {
            const list = byTrack(t.id);
            return (
              <section key={t.id} className="pa-dept" id={'dept-' + t.id} data-dept={t.id} hidden={t.id !== on}>
                <div className="pa-dept-head"><div><h2>{t.title}</h2><p>{t.desc}</p></div>
                  <span className="count">{list.length} training{list.length === 1 ? '' : 's'}</span></div>
                <div className="pa-list">{list.map((c) => <Row key={c.id} c={c} me={me} />)}</div>
              </section>
            );
          })}
        </div>
      </main>

      <Footer full />
    </Page>
  );
}
