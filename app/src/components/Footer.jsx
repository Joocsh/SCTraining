/* The footer of the plain pages: the full one on the Home, the short one elsewhere. */
import A from './A.jsx';

function Bottom() {
  return (
    <div className="bottom">
      <span>© 2026 Skill Cloud Academy. Internal use for associates.</span>
      <span>Powered by Claude AI</span>
    </div>
  );
}

/* home: where the Simulations and Test drives sections are ('' on the Home itself) */
export default function Footer({ full = false, home = 'index.html' }) {
  if (!full) return <footer className="h-foot"><div className="inner"><Bottom /></div></footer>;
  return (
    <footer className="h-foot">
      <div className="inner">
        <div className="cols">
          <div>
            <h4>Skill Cloud Academy</h4>
            <p className="desc">Hands on training for new Skill Cloud associates. The bridge between the classroom and your first real day.</p>
          </div>
          <div>
            <h4>Learn</h4>
            <A className="fl" href="ai.html">Introduction</A>
            <A className="fl" href="paths.html">Training paths</A>
          </div>
          <div>
            <h4>Practice</h4>
            <A className="fl" href={home + '#simulations'}>Simulations</A>
            <A className="fl" href={home + '#test-drive'}>Test drives</A>
            <A className="fl" href="profile.html">My profile</A>
          </div>
          <div>
            <h4>Program</h4>
            <span className="fl">Skill Cloud Executive Associates</span>
            <span className="fl">Markets: TX · CA · VA · NY</span>
          </div>
        </div>
        <Bottom />
      </div>
    </footer>
  );
}
