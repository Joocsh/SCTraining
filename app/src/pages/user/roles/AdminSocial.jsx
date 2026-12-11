/* ══════════════════════════════════════════════════════════
   Admin & Social Media (was roles/admin-social.html): the role's
   reference prompts. It has no practice modes, so the role shell
   (role-shell.js) left it as it is. Opens once the Introduction is
   finished and the simulation is assigned (App.jsx SIMS).
   ══════════════════════════════════════════════════════════ */
import Page from '../../../components/Page.jsx';
import Nav from '../../../components/Nav.jsx';
import { CSS } from '../../../lib/css.js';
import { useSite } from '../../../lib/site.js';
import { RoleNudge, RoleFooter, ROLE_NAV } from './parts.jsx';
import { useSimResume } from './resume.jsx';

const H3 = { color: 'var(--v-ink)', fontSize: '18px', fontWeight: 800, letterSpacing: '-.3px' };

function Mod({ n, title, open = false, children }) {
  return <details className="mod" open={open}><summary><span className="num">{n}</span>{title}</summary><div className="body">{children}</div></details>;
}
function Prompt({ lbl, children }) {
  return <div className="prompt"><span className="lbl">{lbl}</span>{children}</div>;
}

export default function AdminSocial() {
  useSite();
  const resume = useSimResume('admin_social');   /* no cases here: it only looks for a saved one */
  return (
    <Page title="Admin & Social Media · SkillCloud Academy"
      description="Practice administrative and social media tasks: correspondence, meeting agendas, SOPs, listing captions, content calendars, and newsletters using Claude."
      css={['/assets/css/styles.css?v=20261022', CSS.roleDash, CSS.roleShell]}>
      <Nav up="../" {...ROLE_NAV} />
      <RoleNudge />

      <section className="rd-hero">
        <div className="rd-hero-inner">
          <a className="rd-back" href="../index.html#simulations">All Roles</a>
          <h1>Admin &amp; Social Media</h1>
          <p className="rd-hero-desc">Administrative professionals and social media hybrids handle everything from calendar management and client communications to content creation. Claude excels at both sides of this role.</p>
          <div className="rd-hero-meta">
            <div className="rd-meta-chip">6 core use cases <span>available now</span></div>
            <div className="rd-meta-dot"></div>
            <div className="rd-meta-chip">Admin + social <span>both covered</span></div>
          </div>
        </div>
      </section>

      <section className="rd-materials-section" id="materials">
        <div className="rd-materials-inner">
          <div className="rd-section-header">
            <p className="rd-eyebrow">Reference Material</p>
            <h2 className="rd-section-title">Prompts &amp; Playbooks</h2>
            <p className="rd-section-sub">Study before practicing, or use as a reference during your sessions.</p>
          </div>

          <div className="rd-glance">
            <h4>Your role at a glance</h4>
            <p>Draft and manage client correspondence · Build meeting agendas and clean up notes · Create SOPs and process documents · Write listing captions and social media content · Build monthly content calendars for agents · Send email newsletters to past client lists.</p>
          </div>

          <h3 style={{ ...H3, margin: '0 0 20px' }}>Administrative use cases</h3>

          <Mod n="1" title="Drafting professional correspondence" open>
            <Prompt lbl="EXAMPLE PROMPT">Draft a professional email on behalf of our team leader to a client who missed their showing. Be polite, offer to reschedule, and suggest two slots: Tuesday 2pm and Thursday 11am.</Prompt>
          </Mod>
          <Mod n="2" title="Meeting agendas & notes">
            <Prompt lbl="AGENDA">Create a structured agenda for our weekly team check-in. Topics: transaction pipeline, pending tasks, client feedback, upcoming deadlines, announcements. 30 minutes.</Prompt>
            <Prompt lbl="CLEAN UP NOTES">Here are my rough notes from today&#39;s meeting. Clean them into a professional summary with action items, owners, and deadlines. [Paste raw notes]</Prompt>
          </Mod>
          <Mod n="3" title="Creating SOPs & process documents">
            <Prompt lbl="SOP">Create an SOP for how a TC at a real estate virtual staffing company handles a new transaction intake: from receiving the contract to setting up the file. Numbered checklist with brief descriptions.</Prompt>
          </Mod>

          <h3 style={{ ...H3, margin: '34px 0 20px' }}>Social media use cases</h3>

          <Mod n="4" title="Property listing captions">
            <Prompt lbl="CAPTIONS">Write 3 Instagram captions for a 4 bedroom waterfront home in Virginia Beach listed at $875,000. Tones: excitement focused, lifestyle focused, investment focused. 5 hashtags each.</Prompt>
          </Mod>
          <Mod n="5" title="Monthly content calendar">
            <Prompt lbl="CALENDAR">Create a 4-week social calendar for a real estate agent in Virginia Beach. Instagram + Facebook, 3 posts/week. Mix: market updates, listing highlights, testimonial prompts, community content, agent tips. Table format.</Prompt>
          </Mod>
          <Mod n="6" title="Email newsletters">
            <Prompt lbl="NEWSLETTER">Write a monthly newsletter for a team&#39;s past client list. Warm opening, 3 summer homeowner tips, a market update paragraph (placeholder data), CTA to refer friends. 300 to 400 words.</Prompt>
          </Mod>

          <div className="callout" style={{ marginTop: '30px' }}><h4>Test yourself</h4>Sharpen these in the <a href="../simulator.html">prompt practice sandbox</a>: compare your prompts to model answers.</div>
        </div>
      </section>

      <RoleFooter fl />
      {resume.card}
    </Page>
  );
}
