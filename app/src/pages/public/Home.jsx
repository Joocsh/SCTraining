/* ══════════════════════════════════════════════════════════
   Home (was index.html with home.js, learn-dash.js and the home parts of
   site.js). Visitors get the landing page; a signed in person gets the
   guided home on top. Reveal on scroll, the simulation carousel (arrows,
   keys and swipe, never automatic), the Introduction gate on the
   simulation links, and the old #test-drive-open and #sim-<role> links.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Page from '../../components/Page.jsx';
import Nav from '../../components/Nav.jsx';
import Footer from '../../components/Footer.jsx';
import A from '../../components/A.jsx';
import LearnDash from './LearnDash.jsx';
import Reveal from '../../components/Reveal.jsx';
import { useSession } from '../../lib/session.jsx';
import { hasSimulation, isIntroDone, loginUrl } from '../../lib/core.js';

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' };

/* slide role → simulation slug (site.js) */
const SLIDES = [
  { role: 'tc', slug: 'tc', title: 'Transaction Coordinator', img: '/assets/img/role-tc-nathalia.png', alt: 'Transaction Coordinator', href: 'roles/transaction-coordinator.html',
    text: 'Practice contract to close scenarios, managing EMD, contingency periods, disclosures, and the 3 day Closing Disclosure across 4 markets.' },
  { role: 'pm', slug: 'lc', title: 'Property Manager', img: '/assets/img/role-pm-josue.png', alt: 'Property Manager', href: 'roles/property-manager.html',
    text: 'Run the full tenant lifecycle: screen leads on the pipeline board, verify applicants with TurboTenant, compare and close the lease, then coordinate maintenance with vendors.' },
  { role: 'listing', slug: 'listing', title: 'Listing Coordinator', img: '/assets/img/Andrea%20Villalta.png?v=2', alt: 'Listing Coordinator', href: 'roles/listing-coordinator.html',
    text: 'Practice full listing management: MLS entry and data validation, seller showing updates, price conversations, and marketing content for active listings.' },
  { role: 'lead', slug: 'lm', title: 'Lead Manager', img: '/assets/img/role-lead.png?v=2', alt: 'Lead Manager', href: 'roles/lead-manager.html',
    text: 'Practice cold lead to booked appointment scenarios, mastering outreach scripts, qualification, follow up sequences, and clean CRM notes.' },
  { role: 'cfo', slug: 'cfo', title: 'CFO & Bookkeeper', img: '/assets/img/Carlos%20Flores.png?v=2', alt: 'CFO & Bookkeeper', href: 'roles/cfo-bookkeeper.html',
    text: 'Practice month end bookkeeping and reporting, drafting variance memos, AR explanations, and vendor emails.' }
];

const APPS = [
  { href: 'testdrive-followupboss.html', logo: '/assets/img/logo-fub.svg', name: 'FollowUpBoss', text: 'Lead list, contact record, Inbox, Tasks, and Admin.' },
  { href: 'testdrive-sierra.html', logo: '/assets/img/logo-sierra.svg', name: 'Sierra', text: 'Guided tour of the CRM, dashboard, leads, and follow up.' },
  { href: 'Quialia/testdrive-qualia.html?tour=1', logo: '/Quialia/Images-resourses/brand/qualia-icon.svg', name: 'Qualia', text: 'Title processing: open orders, audit closing documents, resolve escalations, and prepare settlement files.' },
  { href: 'Docusign/testdrive-docusign.html', logo: '/Docusign/Images-resources/docusign-icon.svg', name: 'DocuSign', text: 'Document staging, signer routing, field tagging, and envelope status.' },
  { href: 'AppFolio/testdrive-appfolio.html', logo: '/AppFolio/Images-resources/brand/appfolio-mark.png', name: 'AppFolio', text: 'Applications, unit occupancy, work orders, and ledgers.' },
  { href: 'QuickBooks/testdrive-quickbooks.html', logo: '/QuickBooks/img/qb-mark.svg', name: 'QuickBooks Online', text: 'Bank feed, invoices, bills, expenses, reconciling, and reports on the sample landscaping company.' },
  { href: 'testdrive-turbotenant.html', logo: '/assets/img/logo-turbotenant.svg', name: 'TurboTenant', text: 'Rent and deposits, maintenance, leads, screening, and tenant messaging.' }
];

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Carousel({ user, introDone, head }) {
  const [cur, setCurState] = useState(0);
  const at = useRef(0);   /* the slide on screen, read by every click even before React re-renders */
  const setCur = (i) => { at.current = i; setCurState(i); };
  const [from, setFrom] = useState(28);
  const stage = useRef(null);
  const n = SLIDES.length;
  const go = (i, dir) => {
    i = (i + n) % n;
    if (i === at.current) return;
    dir = dir || (i > at.current ? 1 : -1);
    setFrom(dir > 0 ? 28 : -28);
    setCur(i);
  };
  const step = (d) => go(at.current + d, d);

  /* a link like index.html#sim-pm opens the carousel on that role */
  useEffect(() => {
    const m = /^#sim-([a-z]+)$/.exec(window.location.hash);
    if (!m) return;
    const at = SLIDES.map((s) => s.role).indexOf(m[1]);
    if (at > 0) { setFrom(28); setCur(at); }
    const sims = document.getElementById('simulations');
    if (sims) sims.scrollIntoView();
  }, []);

  /* swipe on touch screens */
  const x0 = useRef(null);
  /* the halo answers the cursor; the photo stays still */
  const hover = !calm() && window.matchMedia('(hover: hover)').matches;
  const raf = useRef(0);
  const move = (e) => {
    if (!hover || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      stage.current.style.setProperty('--mx', mx.toFixed(3));
      stage.current.style.setProperty('--my', my.toFixed(3));
    });
  };
  const leave = () => { if (hover && stage.current) { stage.current.style.setProperty('--mx', 0); stage.current.style.setProperty('--my', 0); } };

  /* the Introduction gate and sign in on the simulation links (site.js) */
  const open = (e, href) => {
    if (!user) { e.preventDefault(); window.location.href = loginUrl('index.html#simulations'); return; }
    if (!introDone && /roles\//.test(href)) { e.preventDefault(); window.location.href = '/ai.html?locked=simulations'; }
  };

  return (
    <>
      <div className="sim-top">
        {head}
        <div className="sim-count" id="simCount" aria-live="polite"><b>{cur + 1}</b> of {n}</div>
      </div>
      <div className="carousel" id="simCarousel" tabIndex="0" role="region" aria-roledescription="carousel" aria-label="Simulations"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        }}
        onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (x0.current === null) return;
          const dx = e.changedTouches[0].clientX - x0.current;
          if (Math.abs(dx) > 44) step(dx < 0 ? 1 : -1);
          x0.current = null;
        }}
        onPointerMove={move} onPointerLeave={leave}>
        <button className="car-arrow prev" type="button" aria-label="Previous simulation" onClick={() => step(-1)}><svg {...svg} strokeWidth="2.4"><path d="M15 5l-7 7 7 7" /></svg></button>
        <button className="car-arrow next" type="button" aria-label="Next simulation" onClick={() => step(1)}><svg {...svg} strokeWidth="2.4"><path d="M9 5l7 7-7 7" /></svg></button>
        <div className="car-stage" ref={stage}>
          {SLIDES.map((s, i) => {
            const on = i === cur;
            const blocked = user && !hasSimulation(s.slug);   /* an admin closed it and did not assign it */
            return (
              <div key={s.role} className={'slide' + (on ? ' on' : '')} data-role={s.role} role="group" aria-roledescription="slide"
                aria-label={(i + 1) + ' of ' + n + ': ' + s.title} aria-hidden={on ? undefined : 'true'} style={on ? { '--from': from + 'px' } : undefined}>
                <div className="slide-media"><img src={s.img} alt={s.alt} loading={i ? 'lazy' : undefined} /></div>
                <div className="slide-text">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  {blocked
                    ? <a className="hb cyan" aria-disabled="true" style={{ opacity: 0.6, cursor: 'default' }}>Not assigned yet</a>
                    : <a className="hb cyan" href={'/' + s.href} onClick={(e) => open(e, s.href)}>Start simulation &rarr;</a>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function Home() {
  const { user } = useSession();
  const loc = useLocation();
  const introDone = isIntroDone(user);
  const [toast, setToast] = useState(false);
  const [flash, setFlash] = useState(false);

  /* the guided home and the Introduction state are body classes the styles read */
  useEffect(() => {
    document.body.classList.toggle('has-dash', !!user);
    document.body.classList.toggle('intro-done', introDone);
    return () => { document.body.classList.remove('has-dash'); document.body.classList.remove('intro-done'); };
  }, [user, introDone]);

  /* ?nosim=<slug>: a simulation page sent the person back */
  useEffect(() => {
    if (!user || !new URLSearchParams(loc.search).get('nosim')) return undefined;
    setToast(true);
    const t = setTimeout(() => setToast(false), 6000);
    return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  /* older pages link to #test-drive-open; the apps now sit on the page */
  useEffect(() => {
    if (loc.hash !== '#test-drive-open') return undefined;
    const td = document.getElementById('test-drive');
    if (td) td.scrollIntoView();
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1600);
    return () => clearTimeout(t);
  }, [loc.hash]);

  return (
    <Page title="Skill Cloud Academy: Real-World Practice for New Associates"
      description="You finished Classroom training. Now practice real scenarios before your first live day."
      css={['/assets/css/styles.css?v=20261022', '/assets/css/home.css?v=20261023b']} bodyClass="h-body">
      <>
        <Nav links={[['index.html', 'Home'], ['ai.html', 'Introduction'], ['paths.html', 'Paths'], ['#simulations', 'Simulations'], ['#test-drive', 'Test Drive']]}
          pill={['#simulations', 'Start Practicing']} />

        {/* ===== GUIDED HOME (signed in) ===== */}
        {user ? <LearnDash me={user} /> : <section className="learn-dash only-in" id="my-learning" hidden aria-label="My learning"></section>}

        {/* ===== HERO (visitors) ===== */}
        <header className="h-hero only-out">
          <div className="h-hero-in">
            <div className="h-copy rv">
              <h1 className="disp">You finished the training. <span className="cy">Now practice it.</span></h1>
              <p>Skill Cloud Academy is where you practice your role before your first real day, on the company's real cases,
                so your mistakes happen here and not with a client.</p>
              <div className="h-ctas">
                <A className="hb cyan" href="login.html?next=index.html">Sign in to start &rarr;</A>
                <a className="hb ghost" href="#how-it-works">See how it works</a>
              </div>
              <div className="h-stats">
                <span className="h-stat"><b>3</b> steps</span>
                <span className="h-stat"><b>6</b> simulations</span>
                <span className="h-stat"><b>6</b> tools to test drive</span>
              </div>
            </div>
            <div className="h-person rv photo">
              <img src="/assets/img/home-person.webp" alt="A Skill Cloud associate trained on the Academy" />
            </div>
          </div>
        </header>

        {/* ===== HOW IT WORKS (visitors) ===== */}
        <section className="s only-out" id="how-it-works">
          <div className="s-in">
            <div className="s-head center rv">
              <h2 className="s-title">From the classroom to your first real case</h2>
              <p className="s-lead">Three steps, in order. Each one prepares you for the next, and your progress saves as you go.</p>
            </div>
            <ol className="steps">
              <li className="step rv">
                <div className="step-node"><svg {...svg}><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg></div>
                <div className="step-n">Step 1</div>
                <h3>Learn the tools</h3>
                <p>A short Introduction to Claude, ChatGPT and Manus, and when to use each one.</p>
              </li>
              <li className="step rv">
                <div className="step-node"><svg {...svg}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" /></svg></div>
                <div className="step-n">Step 2</div>
                <h3>Study your role</h3>
                <p>A training path, VA or Marketing, with short lessons and a checkpoint after each one.</p>
              </li>
              <li className="step rv">
                <div className="step-node"><svg {...svg}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.3" fill="currentColor" /></svg></div>
                <div className="step-n">Step 3</div>
                <h3>Practice real cases</h3>
                <p>The simulation for your role, with instant feedback. Repeat until it is second nature.</p>
              </li>
            </ol>
            <div className="why rv">
              <span className="ico">&#10003;</span>
              <span>Every scenario is built from a <b>real Skill Cloud transaction</b>, with names and amounts changed.</span>
            </div>
          </div>
        </section>

        {/* ===== WHAT THE ACADEMY IS ===== */}
        <section className="team" id="about">
          <div className="team-in">
            <div className="team-copy rv">
              <h2 className="s-title">Where new associates practice before their first real day</h2>
              <p className="s-lead">Skill Cloud Academy turns your classroom training into practice. You learn the AI tools, study your role in a training path, and work real Skill Cloud cases inside safe copies of the tools, with instant feedback and a team behind you.</p>
              <ul className="perks">
                <li>Every case comes from a real Skill Cloud transaction, with names and amounts changed.</li>
                <li>A Skill Cloud team lead reviews every scenario before it goes live.</li>
                <li>Your team is there the moment you step into a real case.</li>
              </ul>
            </div>
            <div className="team-photo rv photo">
              <img src="/assets/img/team.webp" alt="Skill Cloud team members ready to support new associates" loading="lazy" />
            </div>
          </div>
        </section>

        {/* ===== TRAINING PATHS ===== */}
        <section className="s s-light" id="paths">
          <div className="s-in">
            <div className="s-head rv">
              <h2 className="s-title">Learn your role before you simulate it</h2>
              <p className="s-lead">Short lessons, a checkpoint after each one, and no prerequisites.</p>
            </div>
            <A className="paths-hub rv photo" href="paths.html">
              <span className="ph-copy">
                <b>Every training, in one place</b>
                <span className="ph-text">All departments share one page. Filter by yours, pick a training and pick up right where you left off.</span>
                <span className="hb cyan">Explore the paths &rarr;</span>
              </span>
              <span className="ph-media" aria-hidden="true">
                <span className="ph-img one" style={{ backgroundImage: "url('/assets/img/va/sop-foundations.jpg')" }}></span>
                <span className="ph-img two" style={{ backgroundImage: "url('/assets/img/marketing-path.jpg')" }}></span>
              </span>
            </A>
          </div>
        </section>

        {/* ===== SIMULATIONS ===== */}
        <span id="roles" aria-hidden="true"></span>
        <span id="positions" aria-hidden="true"></span>
        <section className="s" id="simulations">
          <div className="s-in">
            <Carousel user={user} introDone={introDone} head={
              <div className="s-head rv">
                <h2 className="s-title">Practice the role you'll own</h2>
                <p className="s-lead">Each simulation runs the scenario your role handles every day. Use the arrows to find yours.</p>
                <div className="sim-locked-note" hidden={introDone}>&#128274; Simulations open after you finish the <A href="ai.html">Introduction</A>.</div>
              </div>
            } />
          </div>
        </section>

        {/* ===== TEST DRIVE ===== */}
        <section className={'s s-light' + (flash ? ' flash' : '')} id="test-drive">
          <div className="s-in">
            <div className="s-head rv">
              <h2 className="s-title">Take a test drive</h2>
              <p className="s-lead">Click around a working copy of each tool before you get the real login. Everything is practice data, and nothing here touches a live account.</p>
            </div>
            <div className="apps">
              {APPS.map((a) => (
                <A key={a.name} className="app rv" href={a.href}>
                  <span className="app-logo"><img src={a.logo} alt="" /></span>
                  <span><b>{a.name}</b><span>{a.text}</span><span className="go">Launch &rarr;</span></span>
                </A>
              ))}
            </div>
          </div>
        </section>

        {/* ===== FINAL CTA (visitors) ===== */}
        <section className="final only-out">
          <h2 className="s-title rv">Your classroom is done. Your practice starts now.</h2>
          <p className="s-lead rv">Sign in and the Academy walks you through it, one step at a time.</p>
          <A className="hb cyan rv" href="login.html?next=index.html">Sign in to start &rarr;</A>
        </section>

        <Footer full />

        {toast ? (
          <div role="status" style={{ position: 'fixed', left: '50%', top: 84, transform: 'translateX(-50%)', zIndex: 300, background: '#0a2647', color: '#fff', borderRadius: 12, padding: '12px 18px', fontWeight: 700, fontSize: 14, maxWidth: '92vw', boxShadow: '0 12px 30px rgba(10,38,71,.25)' }}>
            That simulation is not assigned to you yet. Your admin can give you access, and you will get a notification.
          </div>
        ) : null}
        <Reveal deps={[!!user]} />
      </>
    </Page>
  );
}
