/* ══════════════════════════════════════════════════════════
   What every role page (roles/*.html) shares: the nav as the pages wrote
   it (links from the roles folder), the "complete the Introduction first"
   note (site.js hid it once the Introduction was done) and the footer.
   ══════════════════════════════════════════════════════════ */
import { useRef } from 'react';
import { isIntroDone } from '../../../lib/core.js';

export const ROLE_NAV = {
  links: [['index.html', 'Home'], ['ai.html', 'Introduction'], ['paths.html', 'Paths'], ['index.html#simulations', 'Simulations']],
  pill: ['index.html#simulations', 'Start Practicing']
};

export function RoleNudge() {
  /* once hidden it stays hidden (site.js hid it and never showed it again), also while Log out leaves */
  const hid = useRef(false);
  if (!hid.current && isIntroDone()) hid.current = true;
  return (
    <div className="fund-nudge" style={hid.current ? { display: 'none' } : undefined}>
      <p><strong>New here?</strong> Complete the Introduction first. It only takes a few minutes and covers what Claude, ChatGPT, and Manus can do before you jump into role practice.</p>
      <a href="../ai.html">Go to Introduction &rarr;</a>
    </div>
  );
}

/* fl: the Admin & Social page listed Florida among the markets */
export function RoleFooter({ fl = false }) {
  return (
    <footer className="h-foot">
      <div className="inner">
        <div className="cols">
          <div>
            <h4>Skill Cloud Academy</h4>
            <p className="desc">Hands on training for new Skill Cloud associates. The bridge between the classroom and your first real day.</p>
          </div>
          <div>
            <h4>Practice</h4>
            <a className="fl" href="../index.html#simulations">Go to Simulations</a>
            <a className="fl" href="../index.html#how-it-works">How It Works</a>
          </div>
          <div>
            <h4>Simulations</h4>
            <a className="fl" href="transaction-coordinator.html">Transaction Coordinator</a>
            <a className="fl" href="property-manager.html">Property Manager</a>
            <a className="fl" href="cfo-bookkeeper.html">CFO / Bookkeeper</a>
          </div>
          <div>
            <h4>Program</h4>
            <a className="fl" href="#">Skill Cloud Executive Associates</a>
            <a className="fl" href="#">2026 Edition &middot; Claude AI</a>
            <a className="fl" href="#">Markets: TX &middot; CA &middot; VA &middot; NY{fl ? <> &middot; FL</> : null}</a>
          </div>
        </div>
        <div className="bottom">
          <span>&copy; 2026 Skill Cloud Academy. Internal use for associates.</span>
          <span>Powered by Claude AI</span>
        </div>
      </div>
    </footer>
  );
}
