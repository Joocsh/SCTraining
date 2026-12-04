/* Generated from marketing-training.html by dev/convert/course.js: the page's markup as it was
   once course.js prepared it. The course player (src/pages/user/course) drives the components. */
import { Fill, Toggle, useHandlers, Lesson, Read, Quiz, Gate, Poll, Choice, PollChoice, Match, MatchRow, Sort, SortItem, Check, Fb, CpState, Jump, Advance, Draft, Task, OutlineBtn, Slot } from '../course/parts.jsx';

export const META = [ { "id": "mt-1", "mod": "Start", "title": "Welcome", "split": false, "gates": 0 }, { "id": "mt-2", "mod": "Module 1 · The brand", "title": "What is Sotheby’s International Realty?", "split": false, "gates": 0 }, { "id": "mt-3", "mod": "Module 1 · The brand", "title": "Where the brand came from", "split": false, "gates": 0 }, { "id": "mt-4", "mod": "Module 1 · The brand", "title": "The deal that made SIR global", "split": false, "gates": 0 }, { "id": "mt-5", "mod": "Module 1 · The brand", "title": "The global standard: 1 of 1", "split": false, "gates": 0 }, { "id": "mt-6", "mod": "Module 1 · The brand", "title": "Your gate: SIR Access", "split": false, "gates": 0 }, { "id": "mt-7", "mod": "Module 1 · The brand", "title": "Module 1 check", "split": false, "gates": 3 }, { "id": "mt-8", "mod": "Module 2 · The toolbox", "title": "The five tools you will live in", "split": false, "gates": 0 }, { "id": "mt-9", "mod": "Module 2 · The toolbox", "title": "The admin workflow", "split": false, "gates": 0 }, { "id": "mt-10", "mod": "Module 2 · The toolbox", "title": "How they connect", "split": false, "gates": 0 }, { "id": "mt-11", "mod": "Module 2 · The toolbox", "title": "Module 2 check", "split": false, "gates": 2 }, { "id": "mt-12", "mod": "Module 3 · The 1 of 1 playbook", "title": "The campaign proposition", "split": false, "gates": 0 }, { "id": "mt-13", "mod": "Module 3 · The 1 of 1 playbook", "title": "The messaging system", "split": false, "gates": 0 }, { "id": "mt-14", "mod": "Module 3 · The 1 of 1 playbook", "title": "Headlines by audience", "split": false, "gates": 0 }, { "id": "mt-15", "mod": "Module 3 · The 1 of 1 playbook", "title": "The copy bank", "split": false, "gates": 0 }, { "id": "mt-16", "mod": "Module 3 · The 1 of 1 playbook", "title": "Layout: the spectrum", "split": false, "gates": 0 }, { "id": "mt-17", "mod": "Module 3 · The 1 of 1 playbook", "title": "Layout: scale and spacing", "split": false, "gates": 0 }, { "id": "mt-18", "mod": "Module 3 · The 1 of 1 playbook", "title": "Logo: placement and clear space", "split": false, "gates": 0 }, { "id": "mt-19", "mod": "Module 3 · The 1 of 1 playbook", "title": "Logo: color and affiliates", "split": false, "gates": 0 }, { "id": "mt-20", "mod": "Module 3 · The 1 of 1 playbook", "title": "The three brand colors", "split": false, "gates": 0 }, { "id": "mt-21", "mod": "Module 3 · The 1 of 1 playbook", "title": "Colors in print", "split": false, "gates": 0 }, { "id": "mt-22", "mod": "Module 3 · The 1 of 1 playbook", "title": "Typography", "split": false, "gates": 0 }, { "id": "mt-23", "mod": "Module 3 · The 1 of 1 playbook", "title": "Shape types", "split": false, "gates": 0 }, { "id": "mt-24", "mod": "Module 3 · The 1 of 1 playbook", "title": "Photography", "split": false, "gates": 0 }, { "id": "mt-25", "mod": "Module 3 · The 1 of 1 playbook", "title": "Module 3 check", "split": false, "gates": 4 }, { "id": "mt-26", "mod": "Module 4 · Propel", "title": "What Propel is", "split": false, "gates": 0 }, { "id": "mt-27", "mod": "Module 4 · Propel", "title": "Its two primary functions", "split": false, "gates": 0 }, { "id": "mt-28", "mod": "Module 4 · Propel", "title": "The Launch Pad", "split": false, "gates": 0 }, { "id": "mt-29", "mod": "Module 4 · Propel", "title": "Module 4 check", "split": false, "gates": 2 }, { "id": "mt-30", "mod": "Module 5 · ActivePipe", "title": "What ActivePipe is", "split": false, "gates": 0 }, { "id": "mt-31", "mod": "Module 5 · ActivePipe", "title": "Inside the platform", "split": false, "gates": 0 }, { "id": "mt-32", "mod": "Module 5 · ActivePipe", "title": "Building and sending", "split": false, "gates": 0 }, { "id": "mt-33", "mod": "Module 5 · ActivePipe", "title": "When something breaks", "split": false, "gates": 0 }, { "id": "mt-34", "mod": "Module 5 · ActivePipe", "title": "Module 5 check", "split": false, "gates": 2 }, { "id": "mt-35", "mod": "Module 6 · Design Vault", "title": "What Design Vault is", "split": false, "gates": 0 }, { "id": "mt-36", "mod": "Module 6 · Design Vault", "title": "Inside Design Vault", "split": false, "gates": 0 }, { "id": "mt-37", "mod": "Module 6 · Design Vault", "title": "Creating and editing", "split": false, "gates": 0 }, { "id": "mt-38", "mod": "Module 6 · Design Vault", "title": "Printing and exporting", "split": false, "gates": 0 }, { "id": "mt-39", "mod": "Module 6 · Design Vault", "title": "Three habits that prevent reprints", "split": false, "gates": 0 }, { "id": "mt-40", "mod": "Module 6 · Design Vault", "title": "Module 6 check", "split": false, "gates": 2 }, { "id": "mt-41", "mod": "Module 7 · ListTrac", "title": "What ListTrac is", "split": false, "gates": 0 }, { "id": "mt-42", "mod": "Module 7 · ListTrac", "title": "Inside ListTrac", "split": false, "gates": 0 }, { "id": "mt-43", "mod": "Module 7 · ListTrac", "title": "Reading the statistics", "split": false, "gates": 0 }, { "id": "mt-44", "mod": "Module 7 · ListTrac", "title": "Before you activate reports", "split": false, "gates": 0 }, { "id": "mt-45", "mod": "Module 7 · ListTrac", "title": "Module 7 check", "split": false, "gates": 2 }, { "id": "mt-46", "mod": "Module 8 · MoxiWorks", "title": "What MoxiWorks is", "split": false, "gates": 0 }, { "id": "mt-47", "mod": "Module 8 · MoxiWorks", "title": "Building a presentation", "split": false, "gates": 0 }, { "id": "mt-48", "mod": "Module 8 · MoxiWorks", "title": "Market comparisons", "split": false, "gates": 0 }, { "id": "mt-49", "mod": "Module 8 · MoxiWorks", "title": "Common pitfalls", "split": false, "gates": 0 }, { "id": "mt-50", "mod": "Module 8 · MoxiWorks", "title": "Module 8 check", "split": false, "gates": 2 }, { "id": "mt-51", "mod": "Module 9 · Claude", "title": "What Claude is", "split": false, "gates": 0 }, { "id": "mt-52", "mod": "Module 9 · Claude", "title": "What is in the library", "split": false, "gates": 0 }, { "id": "mt-53", "mod": "Module 9 · Claude", "title": "The five ingredients", "split": false, "gates": 0 }, { "id": "mt-54", "mod": "Module 9 · Claude", "title": "Before and after", "split": false, "gates": 0 }, { "id": "mt-55", "mod": "Module 9 · Claude", "title": "The prompt library", "split": false, "gates": 0 }, { "id": "mt-56", "mod": "Module 9 · Claude", "title": "What a good prompt returns", "split": false, "gates": 0 }, { "id": "mt-57", "mod": "Module 9 · Claude", "title": "A prompt that built an onboarding plan", "split": false, "gates": 0 }, { "id": "mt-58", "mod": "Module 9 · Claude", "title": "Final check", "split": false, "gates": 3 }, { "id": "finish", "mod": "Finish", "title": "Training complete", "split": false, "gates": 0 } ];
export const LINKS = ["/assets/css/topbar.css?v=20260925","/assets/css/course.css?v=20261016d","/assets/css/course-kit.css?v=20261016"];
export const TITLE = "Marketing Training · SkillCloud Academy";
export const DESCRIPTION = "Marketing Training: the Sotheby's brand, the five marketing platforms, the 1 of 1 playbook and prompting with Claude.";
export const BODY = {"className":"","data":{}};

export function Before() {
  const h = useHandlers();   // eslint-disable-line no-unused-vars
  return (
    <>
      <header className="scbar light"><OutlineBtn /><a className="scbar-logo" href="index.html" aria-label="Skill Cloud Academy home"><img src="assets/img/skillcloud-navlogo.png" alt="Skill Cloud" /></a>{' '}<span className="scbar-ctx">Marketing Training</span>{' '}<div className="scbar-right"><a className="scbar-exit" href="paths.html#marketing">Back to Paths</a></div></header>
    </>
  );
}

export function Main() {
  const h = useHandlers();   // eslint-disable-line no-unused-vars
  return (
    <main className="c-stage" id="stage" tabIndex="-1">
      <Lesson n={0} as="section" className="lesson mk-wide" id="mt-1" data-mod="Start" data-title="Welcome">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>{"Everything the marketing team touches, "}<em>in one place.</em></h2>
            <p className="lead">Nine short modules, one idea per screen. By the end you will know which tool to open for any task, how to keep work on brand, and how to get real leverage out of Claude.</p>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="stats">
                <div className="s"><b>9</b><span>Modules</span></div>
                <div className="s"><b>55</b><span>Lessons</span></div>
                <div className="s"><b>16</b><span>Prompts</span></div>
                <div className="s"><b>~45</b><span>Minutes</span></div>
              </div>
              <div className="mk-note tip"><b>How to move.</b>{" Use "}<span className="kbd">←</span>{' '}<span className="kbd">→</span>{" or the buttons at the bottom. Every module ends with a short check. Your progress saves automatically, so you can stop and come back."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b sir">
                  <div className="one1">{"1 "}<i>of</i>{" 1"}</div>
                  <div style={{ "marginTop": "18px" }}><span className="mark"><span className="mk-n">Sotheby’s</span><span className="s">International Realty</span></span></div>
                </div>
                <figcaption className="fig-cap">The campaign standard you will be working inside, recreated here in the same type treatment the brand uses.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={1} as="section" className="lesson" id="mt-2" data-mod="Module 1 · The brand" data-title="What is Sotheby’s International Realty?">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>A premier luxury real estate brokerage.</h2>
            <p className="lead">Founded in 1976, operating a global network of more than 1,100 offices across 84 countries.</p>
          </div>
          <div className="lay">
            <div className="txt">
              <div className="stats">
                <div className="s"><b>1976</b><span>Founded</span></div>
                <div className="s"><b>1,100+</b><span>Offices</span></div>
                <div className="s"><b>84</b><span>Countries</span></div>
              </div>
              <p>Everything else in this training sits on top of that fact. When you place a listing in the SIR system you are not marketing to one city, you are placing it inside a curated global collection that buyers worldwide already trust.</p>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={2} as="section" className="lesson mk-wide" id="mt-3" data-mod="Module 1 · The brand" data-title="Where the brand came from">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>The Art of Living.</h2>
            <p className="lead">The evolution of Sotheby’s International Realty.</p>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="tl">
                <div className="tl-i">
                  <div className="yr">MID 1970s</div>
                  <h4>A recurring pattern</h4>
                  <p>The Sotheby’s auction house noticed a recurring pattern: their wealthiest clients weren’t just buying Rare Dutch Masters or Ming vases; they were often buying and selling the grand estates required to house them.</p>
                </div>
                <div className="tl-i">
                  <div className="yr">1976</div>
                  <h4>Launched as a subsidiary</h4>
                  <p>The original intent was simple: to provide a specialized real estate service for the auction house’s existing clientele. By leveraging the trust and prestige of the Sotheby’s name, they created a seamless pipeline between the world of fine art and luxury property.</p>
                </div>
                <div className="tl-i">
                  <div className="yr">NEARLY 30 YEARS</div>
                  <h4>A brokerage, and its ceiling</h4>
                  <p>SIR operated primarily as a brokerage, owning its own offices. However, the brand’s global potential was limited by the capital required to open physical locations everywhere.</p>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b sir">
                  <div className="portrait"><img src="assets/img/marketing/m1-art-of-living.jpg" alt="Sir Samuel White Baker" loading="lazy" /></div>
                  <div className="portrait-cap">Sir Samuel White Baker,<br />Sotheby’s Founder.</div>
                </div>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={3} as="section" className="lesson mk-wide" id="mt-4" data-mod="Module 1 · The brand" data-title="The deal that made SIR global">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m1-franchise-compass" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>2004: from brokerage to franchise.</h2>
            <p className="lead">For 30 years SIR owned its own offices, which capped how fast it could grow. The 2004 agreement changed that.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">The deal</div>
                  <div>{"Realogy paid "}<b>$100 million</b>{" to license the SIR name for "}<b>50 years</b>, with options to renew.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">The result</div>
                  <div>Independent luxury brokerages worldwide could rebrand as SIR: instant prestige of a 280 year old name, still locally owned.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Early 2026</div>
                  <div>{"Anywhere and Compass merged into "}<b>Compass International Holdings</b>. SIR keeps its distinct identity as the ultra luxury crown jewel of the portfolio.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m1-franchise-compass" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m1-franchise-compass.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={4} as="section" className="lesson mk-wide" id="mt-5" data-mod="Module 1 · The brand" data-title="The global standard: 1 of 1">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m1-global-standard" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>{"Not a promotion. "}<em>A permanent standard.</em></h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <p>{"“1 of 1” is applied to everything, from local yard signs and social posts to high end print features in "}<i>The New York Times</i>{" and "}<i>Architectural Digest</i>.</p>
              <div className="mk-note"><b>What it does.</b>{" It positions every property, at any price point or location, not as a listing but as a singular, irreplaceable piece within a curated global collection."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m1-global-standard" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m1-global-standard.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={5} as="section" className="lesson mk-wide" id="mt-6" data-mod="Module 1 · The brand" data-title="Your gate: SIR Access">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>One login. Your role defines the toolkit.</h2>
            <p className="lead">Accessing the SIR platform is one of the first steps of your day. It is a gated environment where everything you need appears the moment you log in.</p>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="mk-card">
                <ul>
                  <li>{"Secure login with "}<b>two factor authentication</b>.</li>
                  <li>{"Two main entry points: the "}<b>SIR platform</b>{" and "}<b>Propel</b>.</li>
                  <li>Links and resources inside Propel vary by client and account configuration.</li>
                </ul>
              </div>
              <div className="mk-note mk-warn"><b>Permissions.</b>{" What your client grants may affect your access. Agree on access levels up front so your workflow never stalls."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b ">
                  <div className="mock">
                    <div className="mock-bar"><i></i><i></i><i></i><span>sir access</span></div>
                    <div className="mock-body full">
                      <div className="mock-main" style={{ "textAlign": "center", "padding": "22px 16px" }}><span className="mark sm"><span className="mk-n">Sotheby’s</span><span className="s">International Realty</span></span>{' '}<div style={{ "marginTop": "16px", "display": "grid", "gap": "7px", "maxWidth": "210px", "marginInline": "auto" }}>
                        <div style={{ "border": "1px solid var(--line-2)", "borderRadius": "6px", "height": "26px", "background": "#fff" }}></div>
                        <div style={{ "border": "1px solid var(--line-2)", "borderRadius": "6px", "height": "26px", "background": "#fff" }}></div>
                        <div style={{ "background": "var(--sir)", "color": "#fff", "borderRadius": "6px", "height": "26px", "display": "grid", "placeItems": "center", "fontSize": "10.5px", "fontWeight": "700" }}>Sign in</div>
                        <div style={{ "fontSize": "9.5px", "color": "var(--faint)", "marginTop": "2px" }}>Two factor verification required</div>
                      </div></div>
                    </div>
                  </div>
                </div>
                <figcaption className="fig-cap">The gated entry point, rebuilt.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={6} as="section" className="lesson" id="mt-7" data-mod="Module 1 · The brand" data-title="Module 1 check">
        <h2>The brand: knowledge check</h2>
        <p className="lead">3 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>3 questions on The brand.</p>
          </div><CpState n={6} ks={[0,1,2]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={6} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. SIR launched in 1976 as a subsidiary of the auction house to serve its existing clientele. Today the network spans more than 1,100 offices across 84 countries." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>Since when has Sotheby’s International Realty been curating homes, and at what scale today?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Since 2004, when the franchise system started, now around 200 offices</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Since 1976, born out of the Sotheby’s auction house, now 1,100+ offices in 84 countries</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Since 2026, when Compass International Holdings was created</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={6} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Realogy paid $100 million to license the name for 50 years. That converted SIR from an owned office brokerage into a franchise system, which is what made the global footprint possible." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>What did the 2004 agreement with Realogy actually change?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>It turned SIR into a franchise system, so independent luxury brokerages could rebrand while staying locally owned</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>It merged SIR with Compass</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>It moved SIR headquarters to London</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={6} k={2} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. It is not a temporary promotion. It is the permanent standard that positions every property as a singular, irreplaceable piece in a curated global collection." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 3</small>What is “1 of 1”?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>A limited seasonal promotion for luxury listings</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>A pricing tier for properties above $10M</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>The permanent global brand standard applied to everything, from yard signs to Architectural Digest</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={7} as="section" className="lesson mk-wide" id="mt-8" data-mod="Module 2 · The toolbox" data-title="The five tools you will live in">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m2-most-utilized-assets" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Every task maps to one of five platforms.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="tools"><button className="tool" onClick={(event) => { h.jump('m4') }}><span className="tn">Propel</span><span className="tr">Daily hub: forums, calendar, resources.</span><span className="tg">Module 4 →</span></button>{' '}<button className="tool" onClick={(event) => { h.jump('m5') }}><span className="tn">ActivePipe</span><span className="tr">Email marketing after launch.</span><span className="tg">Module 5 →</span></button>{' '}<button className="tool" onClick={(event) => { h.jump('m6') }}><span className="tn">Design Vault</span><span className="tr">Brand safe design studio.</span><span className="tg">Module 6 →</span></button>{' '}<button className="tool" onClick={(event) => { h.jump('m7') }}><span className="tn">ListTrac</span><span className="tr">Analytics and seller reports.</span><span className="tg">Module 7 →</span></button>{' '}<button className="tool" onClick={(event) => { h.jump('m8') }}><span className="tn">MoxiWorks</span><span className="tr">CMAs and presentations.</span><span className="tg">Module 8 →</span></button></div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m2-most-utilized-assets" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m2-most-utilized-assets.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={8} as="section" className="lesson mk-wide" id="mt-9" data-mod="Module 2 · The toolbox" data-title="The admin workflow">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m2-admin-workflow" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Five steps, in this order.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="steps">
                <div className="step">
                  <div>
                    <h4>{"Listing setup · "}<i>Dash</i></h4>
                    <p>Enter property data, upload media, ensure accuracy for global distribution.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>{"Marketing creation · "}<i>{"Design Vault & ActivePipe"}</i></h4>
                    <p>Create branded materials and launch email campaigns.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>{"Presentation support · "}<i>MoxiWorks</i></h4>
                    <p>Build CMAs and listing presentations from live market data.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>{"Internal comms · "}<i>Propel</i></h4>
                    <p>Share resources, collaborate in forums, post off market listings.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>{"Reporting · "}<i>ListTrac</i></h4>
                    <p>Generate seller reports and track visibility across platforms.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m2-admin-workflow" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m2-admin-workflow.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={9} as="section" className="lesson mk-wide" id="mt-10" data-mod="Module 2 · The toolbox" data-title="How they connect">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m2-bringing-together" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>One listing. Five jobs.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <p>For admins, understanding how these platforms work together is the key to accuracy, efficiency and consistency. Used correctly they streamline daily operations and help agents deliver a higher level of service.</p>
              <div className="mk-note tip"><b>Mental model.</b>{" Data starts in Dash, becomes marketing in Design Vault and ActivePipe, becomes a pitch in MoxiWorks, gets coordinated in Propel, and gets measured in ListTrac."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m2-bringing-together" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m2-bringing-together.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={10} as="section" className="lesson" id="mt-11" data-mod="Module 2 · The toolbox" data-title="Module 2 check">
        <h2>The toolbox: knowledge check</h2>
        <p className="lead">2 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>2 questions on The toolbox.</p>
          </div><CpState n={10} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={10} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. ActivePipe is the email marketing solution, typically used once a home is active on the market to promote listings, open houses, price adjustments and events." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>A home just went live and the agent wants an email blast to the client database. Where do you go?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>MoxiWorks, it handles client presentations</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>ListTrac, it reports listing traffic</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>ActivePipe, the email marketing platform for the after launch phase</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={10} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Dash for setup, Design Vault and ActivePipe for marketing, MoxiWorks for presentations, Propel for internal communication, ListTrac for reporting." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>Put the admin workflow in order.</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Listing setup → Marketing creation → Agent presentation support → Internal communication → Performance reporting</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Performance reporting → Listing setup → Marketing creation → Internal communication → Agent presentation</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Marketing creation → Listing setup → Performance reporting → Agent presentation → Internal communication</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={11} as="section" className="lesson mk-wide" id="mt-12" data-mod="Module 3 · The 1 of 1 playbook" data-title="The campaign proposition">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-curators-unique" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>{"Curators of "}<em>the unique.</em></h2>
            <p className="lead">SIR connects the world’s most unique homes with the buyers who appreciate their potential. An authority for a new era of luxury, defined by our eye for what is special about homes.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-note"><b>Use this as your filter.</b>{" Every headline, image and layout decision in this module answers one question: does this celebrate what makes this property singular?"}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-curators-unique" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-curators-unique.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={12} as="section" className="lesson mk-wide" id="mt-13" data-mod="Module 3 · The 1 of 1 playbook" data-title="The messaging system">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-messaging-system" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>One lead headline, four ways to extend it.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <table className="tbl">
                <tbody>
                  <tr>
                    <th style={{ "width": "110px" }}>Type</th>
                    <th>What it references</th>
                  </tr>
                  <tr>
                    <td className="k">Universal</td>
                    <td>Works with any property shown.</td>
                  </tr>
                  <tr>
                    <td className="k">Property</td>
                    <td>Specific features of the property shown.</td>
                  </tr>
                  <tr>
                    <td className="k">Location</td>
                    <td>The locations shown.</td>
                  </tr>
                  <tr>
                    <td className="k">Lifestyle</td>
                    <td>The lifestyle the property implies.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-messaging-system" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-messaging-system.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={13} as="section" className="lesson mk-wide" id="mt-14" data-mod="Module 3 · The 1 of 1 playbook" data-title="Headlines by audience">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-headlines-for-all" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Each audience gets its own angle.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-grid3">
                <div className="mk-card">
                  <h4>{"Buyers & renters"}</h4>
                  <ul>
                    <li>Unique access</li>
                    <li>Unique leadership</li>
                    <li>Call to action</li>
                  </ul>
                </div>
                <div className="mk-card">
                  <h4>Sellers</h4>
                  <ul>
                    <li>Unique appreciation</li>
                    <li>Unique leadership</li>
                    <li>Call to action</li>
                  </ul>
                </div>
                <div className="mk-card">
                  <h4>Agents</h4>
                  <ul>
                    <li>Unique advantage</li>
                    <li>Unique leadership</li>
                    <li>Call to action</li>
                  </ul>
                </div>
              </div>
              <div className="mk-note tip"><b>Every angle pairs with the same two things:</b>{" unique leadership, then a call to action. Only the first line changes."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-headlines-for-all" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-headlines-for-all.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={14} as="section" className="lesson mk-wide" id="mt-15" data-mod="Module 3 · The 1 of 1 playbook" data-title="The copy bank">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-headlines-for-all" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Approved phrases, ready to use.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <h4>Universal · works with any property</h4>
                <p style={{ "fontSize": "12.5px", "color": "var(--v-muted)", "margin": "6px 0 4px" }}>The one</p>
                <p style={{ "margin": "0" }}>The one for you · The special one · The rare one · The one you want · One of a kind · Find your one · Your one awaits</p>
                <p style={{ "fontSize": "12.5px", "color": "var(--v-muted)", "margin": "10px 0 4px" }}>Uniqueness</p>
                <p style={{ "margin": "0" }}>Character as unique as yours · Curators of the unique · Unique homes, uniquely for you · Live unique · A genuine original · Homes as unique as you · Discover the unique</p>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-headlines-for-all" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-headlines-for-all.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={15} as="section" className="lesson mk-wide" id="mt-16" data-mod="Module 3 · The 1 of 1 playbook" data-title="Layout: the spectrum">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-layout" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>A flexible system, not a rigid template.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <p>{"Layouts are designed to reflect the era of each property and adapt to varying amounts of information. A "}<b>centered, simple, classic layout</b>{" appeals to our established core audiences."}</p>
              <div className="mk-note"><b>Two ends of a spectrum.</b>{" These are not the only approaches. You can take elements from each to create layouts that blend both."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-layout" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-layout.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={16} as="section" className="lesson mk-wide" id="mt-17" data-mod="Module 3 · The 1 of 1 playbook" data-title="Layout: scale and spacing">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-layout-considerations" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Two rules that fix most layouts.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Image scale</div>
                  <div>{"Hero images should be "}<b>half the canvas width or more</b>{" so they stay the most prominent element. Supporting images stay significantly smaller to build hierarchy."}</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Spacing</div>
                  <div>Every element needs room to breathe so it stays discernible in complex layouts. This applies to text most of all.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-layout-considerations" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-layout-considerations.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={17} as="section" className="lesson mk-wide" id="mt-18" data-mod="Module 3 · The 1 of 1 playbook" data-title="Logo: placement and clear space">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-logo-masterbrand" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Where the logo goes, and how much room it needs.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-grid2">
                <div className="mk-card">
                  <h4>Positioning</h4>
                  <p style={{ "margin": "0" }}>{"Classic layouts: logo "}<b>centered at the bottom</b>{". Modern layouts: logo "}<b>in a corner</b>.</p>
                </div>
                <div className="mk-card">
                  <h4>Minimum distance</h4>
                  <p style={{ "margin": "0" }}>{"Clear space from any element or canvas edge equals the "}<b>height of the “S”</b>, on every edge.</p>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-logo-masterbrand" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-logo-masterbrand.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={18} as="section" className="lesson mk-wide" id="mt-19" data-mod="Module 3 · The 1 of 1 playbook" data-title="Logo: color and affiliates">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-logo-affiliates" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>The background decides the logo color.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">On SIR blue</div>
                  <div>{"Logo is "}<b>pure white</b>.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">On white / off white</div>
                  <div>{"Logo is "}<b>SIR blue</b>.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Affiliates</div>
                  <div>Same rules. Choose the lockup that best complements the application size, scale and surrounding elements.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-logo-affiliates" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-logo-affiliates.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={19} as="section" className="lesson mk-wide" id="mt-20" data-mod="Module 3 · The 1 of 1 playbook" data-title="The three brand colors">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-colors-rgb" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>{"Three colors. "}<em>No exceptions.</em></h2>
            <p className="lead">Click any swatch to copy its hex code.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="sws"><button className="sw" onClick={(event) => { h.copyHex('#002349') }}><span className="chip" style={{ "background": "#002349" }}></span><span className="info"><span className="nm">SIR Blue</span><span className="vals">HEX #002349<br />RGB 0 · 35 · 73<br />CMYK 100 64 0 60</span></span></button>{' '}<button className="sw" onClick={(event) => { h.copyHex('#FFFFFF') }}><span className="chip" style={{ "background": "#fff", "borderBottom": "1px solid var(--v-line)" }}></span><span className="info"><span className="nm">Pure White</span><span className="vals">HEX #FFFFFF<br />RGB 255 · 255 · 255<br />CMYK 0 0 0 0</span></span></button>{' '}<button className="sw" onClick={(event) => { h.copyHex('#EDECE6') }}><span className="chip" style={{ "background": "#EDECE6" }}></span><span className="info"><span className="nm">Off White</span><span className="vals">HEX #EDECE6<br />RGB 237 · 236 · 230<br />CMYK 9 5 10 0</span></span></button></div>
              <div className="mk-note"><b>Why off white exists.</b>{" It brings a warm, distinctive, modern background to the campaign and lets the brand stand out subtly on predominantly white spaces, like a banner on a mostly white website."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-colors-rgb" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-colors-rgb.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={20} as="section" className="lesson mk-wide" id="mt-21" data-mod="Module 3 · The 1 of 1 playbook" data-title="Colors in print">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-colors-cmyk" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>One rule that saves a reprint.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Always safe</div>
                  <div>SIR blue and pure white work in both backgrounds and elements, on any print process.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Newsprint</div>
                  <div>{"Use "}<b>pure white</b>{" for the light background. "}<b>Avoid off white</b>, it can appear muddy on the page.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Off white</div>
                  <div>High quality lithographic and digital print only.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-colors-cmyk" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-colors-cmyk.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={21} as="section" className="lesson mk-wide" id="mt-22" data-mod="Module 3 · The 1 of 1 playbook" data-title="Typography">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-typography,m3-typography-hierarchy" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide (2)</span></button></div>
          <div className="mk-head">
            <h2>Two families, one hierarchy.</h2>
            <p className="lead"><b>Freight Display Pro</b>{" is the primary typeface for headlines, titles and short statements. "}<b>Benton Sans</b>{" covers subheaders, body copy and calls to action."}</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-note"><b>Weights available.</b>{" Freight Disp Pro ships Light, Book, Medium, Semibold, Bold and Black, each with an italic. Benton Sans ships Thin through Black, plus Extra Condensed, Condensed and Compressed widths."}</div>
              <p style={{ "fontSize": "13px", "color": "var(--faint)" }}>The specimen is the deck page itself, so those are the real letterforms. Both families are licensed: pull them from the SIR asset library rather than substituting a lookalike.</p>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-typography,m3-typography-hierarchy" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-typography.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page, 1 of 2. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={22} as="section" className="lesson mk-wide" id="mt-23" data-mod="Module 3 · The 1 of 1 playbook" data-title="Shape types">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-shape-types" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Five shapes to hold every image.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Rectangle</div>
                  <div>Most functional. Holds any image at any size, usually a secondary asset or when the more elaborate shapes cannot be used.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">{"Oval & arch"}</div>
                  <div>Most unique. Brilliant for portrait imagery, and they hold landscape too.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Curve, step, double step</div>
                  <div>As flexible as a rectangle but with distinctive corner cutouts. They work whole or cropped.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-shape-types" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-shape-types.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={23} as="section" className="lesson mk-wide" id="mt-24" data-mod="Module 3 · The 1 of 1 playbook" data-title="Photography">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m3-photography,m3-sample-assets" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide (2)</span></button></div>
          <div className="mk-head">
            <h2>Celebrate what makes it singular.</h2>
            <p className="lead">{"Keep the proposition in front of mind when selecting images: we are "}<b>curators of the unique</b>.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <p>Breathtaking views, amazing ceiling details, unique features, beautiful rooms, stunning gardens, incredible approaches, distinct windows. We celebrate all of these in every instance possible.</p>
              <div className="mk-note tip"><b>Sample assets exist</b>{" for print advertising, web banners, social media and a brand film, with static templates created for all of them."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m3-photography,m3-sample-assets" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m3-photography.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page, 1 of 2. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={24} as="section" className="lesson" id="mt-25" data-mod="Module 3 · The 1 of 1 playbook" data-title="Module 3 check">
        <h2>The 1 of 1 playbook: knowledge check</h2>
        <p className="lead">4 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>4 questions on The 1 of 1 playbook.</p>
          </div><CpState n={24} ks={[0,1,2,3]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={24} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. On SIR blue backgrounds the logo is pure white. On off white and pure white backgrounds it is SIR blue. Minimum clear space is always the “S” height." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>You are placing the logo on a SIR blue flyer. Which version do you use?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>SIR blue logo, the brand color always wins</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Pure white logo, with clear space equal to the height of the “S” on every edge</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Gold logo, it is the accent color</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={24} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Off white is for high quality lithographic and digital print only. On newsprint or lower quality processes it may appear muddy, so pure white is the light background." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>You are printing on newsprint. Which background color do you use?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Off white (#EDECE6), it is warmer</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Pure white (#FFFFFF), because off white can look muddy on lower quality print</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Either one, it makes no difference</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={24} k={2} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Freight Display Pro is the primary typeface for headlines, titles and short statements. Benton Sans covers subheaders, body copy and CTAs." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 3</small>Which typeface carries headlines, and which carries body copy?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Freight Display Pro for headlines, Benton Sans for body and subheaders</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Benton Sans for headlines, Freight Display Pro for body</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Both use Freight Display Pro</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={24} k={3} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Hero images should be half the canvas width or more so they remain the most prominent element. Supporting images stay significantly smaller to build hierarchy." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 4</small>How prominent should a hero image be in a layout?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Roughly a quarter of the canvas</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Half the width of the canvas or more</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>It does not matter as long as it is centered</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={25} as="section" className="lesson mk-wide" id="mt-26" data-mod="Module 4 · Propel" data-title="What Propel is">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m4-propel-dashboard" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Your daily all in one hub.</h2>
            <p className="lead">The primary hub where SIR agents collaborate, access marketing assets and stay on top of local market trends, so you spend less time hunting for tools.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Sign in</div>
                  <div>{"Company Gmail via "}<b>Single Sign On</b>. No new password.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Quick Links</div>
                  <div>Design Vault, training videos, SIR Access, helpdesk tickets, referrals, 1:1 training, property journey videos, holiday schedule.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Forums</div>
                  <div>Regional Community Forums to share off market listings and collaborate by client location.</div>
                </div>
              </div>
              <div className="mk-note mk-warn"><b>Two step verification.</b>{" Many tools inside Propel still require it, so keep your own or your client’s credentials handy."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m4-propel-dashboard" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m4-propel-dashboard.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={26} as="section" className="lesson mk-wide" id="mt-27" data-mod="Module 4 · Propel" data-title="Its two primary functions">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m4-propel-functions" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Post updates. Find resources.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-grid2">
                <div className="mk-card">
                  <h4>Posting updates</h4>
                  <p style={{ "margin": "0" }}>{"New listings, price adjustments, back on market notices and open houses, plus off market properties traded on the "}<b>Haves and Wants</b>{" board. Organized "}<b>by region</b>{" (Vermont, New Hampshire, New York) and "}<b>automatically emailed</b>{" to the other agents in the office."}</p>
                </div>
                <div className="mk-card">
                  <h4>Training and resources</h4>
                  <p style={{ "margin": "0" }}>Webinars, training videos, marketing materials such as flyers and postcards, and legal or accounting forms.</p>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m4-propel-functions" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m4-propel-functions.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={27} as="section" className="lesson mk-wide" id="mt-28" data-mod="Module 4 · Propel" data-title="The Launch Pad">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m4-propel-launchpad" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>One stop access to the whole stack.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Marketing tools</div>
                  <div>ActivePipe, MoxiWorks, Testimonial Tree and Design Vault.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Regional forums</div>
                  <div>Spaces to collaborate based on your clients’ location.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Calendar</div>
                  <div>Upcoming meetings, company holidays, professional development training.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Resource library</div>
                  <div>Seller and buyer guides, the SIR Style Guide, market reports.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m4-propel-launchpad" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m4-propel-launchpad.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={28} as="section" className="lesson" id="mt-29" data-mod="Module 4 · Propel" data-title="Module 4 check">
        <h2>Propel: knowledge check</h2>
        <p className="lead">2 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>2 questions on Propel.</p>
          </div><CpState n={28} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={28} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Updates are organized by region (Vermont, New Hampshire, New York and so on) and automatically emailed to other agents in the office." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>An agent posts a price adjustment in Propel. What happens next?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Nothing until each agent opens the platform</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>It is organized by region and automatically emailed to the other agents in the office</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>It publishes straight to Zillow</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={28} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Propel uses SSO with your company Gmail account. Note that many tools inside Propel still require two step verification." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>How do you log into Propel?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>With your company Gmail account via Single Sign On, no new password required</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>With a separate password issued by corporate</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Through the MLS credentials</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={29} as="section" className="lesson mk-wide" id="mt-30" data-mod="Module 5 · ActivePipe" data-title="What ActivePipe is">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m5-activepipe-email" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>The email platform for the after launch phase.</h2>
            <p className="lead">Enterprise grade email marketing. SIR uses it to provide branded templates that promote properties and programs to local markets.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-note"><b>When you use it.</b>{" Once a home is "}<b>active on the market</b>, to promote listings, open houses, price adjustments and events.</div>
              <p>{"It also works as a "}<b>database manager</b>: distribution lists, categorized contacts, automated monthly newsletters. By tracking which properties clients click, it shows you the most active leads so agents focus where it counts.</p>
              <div className="mk-note mk-warn"><b>ActivePipe requires a paid subscription.</b></div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m5-activepipe-email" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m5-activepipe-email.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={30} as="section" className="lesson mk-wide" id="mt-31" data-mod="Module 5 · ActivePipe" data-title="Inside the platform">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m5-activepipe-platform" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Four areas you will use.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Dashboard</div>
                  <div>Email statistics, campaign activity, contacts and property updates.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Email builder</div>
                  <div>Drag and drop editor for titles, text, images, buttons, videos and property listings.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Smart campaigns</div>
                  <div>Automate follow up with drip campaigns and engagement triggers.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Contacts</div>
                  <div>Add manually or import CSV, then organize with tags and audience groups for targeted sends.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m5-activepipe-platform" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m5-activepipe-platform.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={31} as="section" className="lesson mk-wide" id="mt-32" data-mod="Module 5 · ActivePipe" data-title="Building and sending">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m5-activepipe-building" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Preview before you send. Always.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Design</div>
                  <div>Drag and drop titles, text, images, buttons, videos and property listings.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Listings</div>
                  <div>Auto populate live listings with the property integration tools, cutting manual entry.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Preview</div>
                  <div><b>View Preview</b>{" checks formatting, links and mobile responsiveness. "}<b>Send Preview</b>{" tests internally before distribution."}</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m5-activepipe-building" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m5-activepipe-building.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={32} as="section" className="lesson mk-wide" id="mt-33" data-mod="Module 5 · ActivePipe" data-title="When something breaks">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m5-activepipe-troubleshooting" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>The four issues you will actually hit.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <Toggle as="div" cls="open" trigger=".acc-h" className="acc open"><button className="acc-h"><span className="mk-ic">1</span>{" Images will not upload "}<span className="chev">▸</span></button><div className="acc-b">
                <p>Resize and optimize the files to meet platform size requirements while maintaining quality.</p>
              </div></Toggle>
              <Toggle as="div" cls="open" trigger=".acc-h" className="acc"><button className="acc-h"><span className="mk-ic">2</span>{" Video does not display "}<span className="chev">▸</span></button><div className="acc-b">
                <p>{"Linked videos must be set to "}<b>public</b>. Vimeo is often recommended for cleaner visual presentation and formatting.</p>
              </div></Toggle>
              <Toggle as="div" cls="open" trigger=".acc-h" className="acc"><button className="acc-h"><span className="mk-ic">3</span>{" The listing is missing "}<span className="chev">▸</span></button><div className="acc-b">
                <p>{"New listings take "}<b>1 to 2 days</b>{" to sync. After that, add the content manually or contact your office administrator."}</p>
              </div></Toggle>
              <Toggle as="div" cls="open" trigger=".acc-h" className="acc"><button className="acc-h"><span className="mk-ic">4</span>{" It looks wrong on phones "}<span className="chev">▸</span></button><div className="acc-b">
                <p>Always review the mobile preview. Side by side images or columns may stack vertically on smaller screens.</p>
              </div></Toggle>
              <div className="mk-note"><b>Login.</b>{" Marketing and admin accounts can manage most features without the agent’s login, depending on assigned permission levels."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m5-activepipe-troubleshooting" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m5-activepipe-troubleshooting.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={33} as="section" className="lesson" id="mt-34" data-mod="Module 5 · ActivePipe" data-title="Module 5 check">
        <h2>ActivePipe: knowledge check</h2>
        <p className="lead">2 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>2 questions on ActivePipe.</p>
          </div><CpState n={33} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={33} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. New listings may take 1 to 2 days to sync. If it still does not appear, add the content manually or contact your office administrator." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>Your new listing does not appear in ActivePipe. First move?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Escalate to Sotheby’s corporate support immediately</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Rebuild the whole campaign from scratch</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Wait for the 1 to 2 day sync, then add the content manually or contact the office administrator</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={33} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Linked videos must be set to public for ActivePipe to display them correctly. Vimeo is often recommended for cleaner presentation." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>A linked video is not displaying in your email. Most likely cause?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>The video is not set to public</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>ActivePipe does not support video</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>The email is too long</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={34} as="section" className="lesson mk-wide" id="mt-35" data-mod="Module 6 · Design Vault" data-title="What Design Vault is">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m6-designvault-platform" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Agency quality design, at no cost.</h2>
            <p className="lead">A complimentary design tool for print and digital placements. Templates come preset to the brand’s aesthetics, so fonts, colors and logo standards stay consistent while you personalize.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-note"><b>What you can make.</b>{" Flyers, luxury flyers, lookbooks, social media graphics, property marketing materials and presentations."}</div>
              <p>The editor connects to the SIR listings database with drag and drop, sends items directly to a professional printer, and shares graphics to social with optimized integration.</p>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m6-designvault-platform" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m6-designvault-platform.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={35} as="section" className="lesson mk-wide" id="mt-36" data-mod="Module 6 · Design Vault" data-title="Inside Design Vault">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m6-designvault-workspace" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Four places you will actually work.</h2>
            <p className="lead">The dashboard opens on recent projects, featured templates and starred items. Everything else lives in one of four sections.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-kv">
                <div className="k">My Projects</div>
                <div>Every template you have edited or created before. This is where an unfinished flyer waits for you.</div>
              </div>
              <div className="mk-kv">
                <div className="k">Template Library</div>
                <div>Browse by category: social media, postcards, property marketing, presentations.</div>
              </div>
              <div className="mk-kv">
                <div className="k">Asset Management</div>
                <div>Images you uploaded, plus anything shared in through an integration.</div>
              </div>
              <div className="mk-kv">
                <div className="k">Analytics</div>
                <div>Reports on projects, QR code usage and which template categories get used.</div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m6-designvault-workspace" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m6-designvault-workspace.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={36} as="section" className="lesson mk-wide" id="mt-37" data-mod="Module 6 · Design Vault" data-title="Creating and editing">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m6-designvault-creating" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Duplicate, then personalize.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">To start</div>
                  <div>Duplicate an existing template and rename it.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Locked parts</div>
                  <div>Some sections, such as branded elements, cannot be edited. That is on purpose.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Active listings</div>
                  <div>{"The "}<b>property listings</b>{" feature pulls home information and photos into the template automatically."}</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Not live yet</div>
                  <div>Update images and text manually.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m6-designvault-creating" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m6-designvault-creating.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={37} as="section" className="lesson mk-wide" id="mt-38" data-mod="Module 6 · Design Vault" data-title="Printing and exporting">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m6-designvault-printing" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Pick the right PDF.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-grid2">
                <div className="mk-card">
                  <h4>Standard PDF</h4>
                  <p style={{ "margin": "0" }}>Best for digital reference and email distribution.</p>
                </div>
                <div className="mk-card">
                  <h4>Print PDF</h4>
                  <p style={{ "margin": "0" }}>{"Required for professional printing. Use the advanced settings for "}<b>crop and bleed marks</b>.</p>
                </div>
              </div>
              <div className="mk-note"><b>Two ways to print.</b>{" Order directly through the integrated print portal, which links to a third party service, or download a PDF for an external printing company."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m6-designvault-printing" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m6-designvault-printing.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={38} as="section" className="lesson mk-wide" id="mt-39" data-mod="Module 6 · Design Vault" data-title="Three habits that prevent reprints">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>Do these before you finalize.</h2>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="steps">
                <div className="step">
                  <div>
                    <h4>Reload the page before editing</h4>
                    <p>Ensures changes save automatically and prevents technical issues.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>Use the preview tool</h4>
                    <p>Check for typos, layout errors and missing information before finalizing.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>Scan every QR code</h4>
                    <p>Verify the destination of all QR codes before printing. Always.</p>
                  </div>
                </div>
              </div>
              <div className="mk-note mk-warn"><b>Login.</b>{" Access via SIR Access. Design Vault supports both client and admin logins, each with permission based access."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b sir">
                  <div style={{ "textAlign": "center" }}>
                    <div style={{ "display": "inline-grid", "gridTemplateColumns": "repeat(11,9px)", "gap": "2px", "padding": "11px", "background": "#fff", "border": "1px solid var(--line-2)", "borderRadius": "8px" }}><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "transparent", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i><i style={{ "display": "block", "width": "9px", "height": "9px", "background": "var(--sir)", "borderRadius": "1px" }}></i></div>
                    <div style={{ "fontSize": "10.5px", "color": "var(--faint)", "marginTop": "9px" }}>scan it before it goes to print</div>
                    <div style={{ "marginTop": "14px", "textAlign": "left", "maxWidth": "236px", "marginInline": "auto" }}>
                      <div className="mock-row"><span className="dot"></span><span className="grow"></span><b style={{ "color": "var(--good)" }}>Reloaded</b></div>
                      <div className="mock-row"><span className="dot"></span><span className="grow"></span><b style={{ "color": "var(--good)" }}>Previewed</b></div>
                      <div className="mock-row"><span className="dot"></span><span className="grow"></span><b style={{ "color": "var(--good)" }}>QR scanned</b></div>
                    </div>
                  </div>
                </div>
                <figcaption className="fig-cap">The pre flight check, rebuilt.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={39} as="section" className="lesson" id="mt-40" data-mod="Module 6 · Design Vault" data-title="Module 6 check">
        <h2>Design Vault: knowledge check</h2>
        <p className="lead">2 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>2 questions on Design Vault.</p>
          </div><CpState n={39} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={39} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. Standard PDF is for digital reference and email. Print PDF with crop and bleed marks is required for professional printing." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>The flyer is going to a professional printer. Which export do you choose?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Standard PDF, it is the default</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>A high resolution screenshot</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Print PDF, using the advanced settings for crop and bleed marks</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={39} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. Scanning and verifying every QR code destination before printing is explicitly called out as a best practice, alongside reloading the page before editing and previewing for typos." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>Which best practice prevents the most avoidable errors before printing?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Scan and verify the destination of every QR code</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Use the largest font available</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Always export at midnight</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={40} as="section" className="lesson mk-wide" id="mt-41" data-mod="Module 7 · ListTrac" data-title="What ListTrac is">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m7-listtrac-reports" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Proof that the marketing works.</h2>
            <p className="lead">The reporting and analytics platform of the network. It aggregates online traffic from thousands of websites to show how many potential buyers are viewing our listings globally.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-note"><b>What it is for.</b>{" Generating professional "}<b>seller reports</b>{" that prove the value of global syndication, tracking listing performance across "}<b>The Wall Street Journal, Zillow and SIR.com</b>.</div>
              <p>By pulling real time views and engagement into one easy to read report, ListTrac helps agents justify their strategy and keep sellers informed with transparent, data backed updates.</p>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m7-listtrac-reports" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m7-listtrac-reports.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={41} as="section" className="lesson mk-wide" id="mt-42" data-mod="Module 7 · ListTrac" data-title="Inside ListTrac">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m7-listtrac-dashboard" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>The dashboard, then the report.</h2>
            <p className="lead">Logging in shows listing activity, website performance, visitor traffic and engagement in one place. Seller reports are built from that.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="steps">
                <div className="step">
                  <div>
                    <h4>Build the report</h4>
                    <p>Select the listing, add the seller contact information, then set the report options.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>Set the cadence</h4>
                    <p>Weekly, every two weeks, or monthly. Each one carries a performance summary, website traffic and engagement.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>Check it landed</h4>
                    <p>Report history stores when each report was sent, delivered and opened, so you can prove the seller was kept informed.</p>
                  </div>
                </div>
              </div>
              <div className="mk-note tip"><b>Why the history matters.</b>{" When a seller says they never heard from anyone, the delivery log settles it in seconds."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m7-listtrac-dashboard" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m7-listtrac-dashboard.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={42} as="section" className="lesson mk-wide" id="mt-43" data-mod="Module 7 · ListTrac" data-title="Reading the statistics">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m7-listtrac-statistics" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Which numbers matter.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Dashboard</div>
                  <div>Listing activity, website performance, visitor traffic and engagement analytics in one place.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Listing stats</div>
                  <div>Views, inquiries, favorites, shares and traffic across affiliated sites, so you can see which websites generate the most engagement.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Report history</div>
                  <div>Confirms when reports were sent, delivered and opened by sellers. This is how you verify activity when a seller says they never got one.</div>
                </div>
              </div>
              <div className="mk-note tip"><b>Scheduling.</b>{" Select the listing, add contact information, customize the settings, then send "}<b>weekly, bi weekly or monthly</b>.</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m7-listtrac-statistics" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m7-listtrac-statistics.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={43} as="section" className="lesson mk-wide" id="mt-44" data-mod="Module 7 · ListTrac" data-title="Before you activate reports">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m7-listtrac-practices" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Check three things, then send.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="steps">
                <div className="step">
                  <div>
                    <h4>Verify seller contact information</h4>
                    <p>An incorrect email address prevents delivery entirely.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>Review the scheduling settings</h4>
                    <p>Weekly, bi weekly or monthly, matched to what the seller expects.</p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h4>Preview the report formatting</h4>
                    <p>Catch layout issues before the client sees them.</p>
                  </div>
                </div>
              </div>
              <div className="mk-note mk-warn"><b>Give it time.</b>{" Listings may take "}<b>3 to 5 days</b>{" to appear after going live, analytics may not update immediately, and reports can land in spam or junk folders."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m7-listtrac-practices" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m7-listtrac-practices.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={44} as="section" className="lesson" id="mt-45" data-mod="Module 7 · ListTrac" data-title="Module 7 check">
        <h2>ListTrac: knowledge check</h2>
        <p className="lead">2 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>2 questions on ListTrac.</p>
          </div><CpState n={44} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={44} k={0} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. ListTrac stores report history and delivery activity. Incorrect seller emails prevent delivery, and reports can be filtered into spam or junk folders." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>A seller says they never received their report. What do you check first?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Report history for delivery status, the seller’s email address, and their spam folder</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Nothing, reports always deliver</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Delete and recreate the listing</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={44} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Listings may take 3 to 5 days to appear after going live, and early listing activity shows limited statistics until data fully syncs." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>A listing went live yesterday and shows almost no analytics. What is going on?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>The listing is broken and must be re-entered</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>New listings may take 3 to 5 days to appear and data needs time to fully sync</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>ListTrac only tracks sold properties</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={45} as="section" className="lesson mk-wide" id="mt-46" data-mod="Module 8 · MoxiWorks" data-title="What MoxiWorks is">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m8-moxi-platform" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Win the listing before it exists.</h2>
            <p className="lead">The presentation and business suite of the network. Visually stunning, data driven decks that showcase market expertise and the power of the global brand, in a digital first format.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-note"><b>Also integrates</b>{" RealScout and Testimonial Tree for lead engagement and marketing support."}</div>
              <div className="mk-note mk-warn"><b>Login.</b>{" Via SIR Access. MoxiWorks may require two step verification, and sign in works with username or email, Google, or a Microsoft account."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m8-moxi-platform" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m8-moxi-platform.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={46} as="section" className="lesson mk-wide" id="mt-47" data-mod="Module 8 · MoxiWorks" data-title="Building a presentation">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m8-moxi-client-ready" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Let the MLS do the typing.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">To start</div>
                  <div>{"Select "}<b>Create New</b>{" and choose a CMA or listing presentation template."}</div>
                </div>
                <div className="mk-kv">
                  <div className="k">The shortcut</div>
                  <div>{"Enter the "}<b>MLS number</b>{" of a previously listed property and photos, descriptions, tax information and additional details can populate automatically."}</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Drafts</div>
                  <div>Saved automatically, so you can continue editing at any time.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m8-moxi-client-ready" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m8-moxi-client-ready.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={47} as="section" className="lesson mk-wide" id="mt-48" data-mod="Module 8 · MoxiWorks" data-title="Market comparisons">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m8-moxi-comparisons" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>Frame the price with real comps.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <p>{"Add comparable properties from "}<b>active, pending, withdrawn or sold</b>{" listings to determine an accurate price range. The platform generates side by side comparisons that make pricing strategy and market trends clear to clients."}</p>
              <div className="mk-note tip"><b>Before sending,</b>{" preview the presentation to review formatting, property summaries, comparisons and preparation checklists. You can remove pages for a cleaner, more personal client experience."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m8-moxi-comparisons" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m8-moxi-comparisons.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={48} as="section" className="lesson mk-wide" id="mt-49" data-mod="Module 8 · MoxiWorks" data-title="Common pitfalls">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m8-moxi-practices" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>What goes wrong, and why.</h2>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <ul>
                  <li>Outdated MLS or tax information may require manual updates.</li>
                  <li>An incorrect MLS number prevents property data from loading.</li>
                  <li>Missing listing photos usually mean MLS syncing is delayed.</li>
                  <li>Comparable properties may need adjustment for accuracy.</li>
                  <li>Presentation formatting should always be reviewed before sending.</li>
                </ul>
              </div>
              <div className="mk-note"><b>Before finalizing a CMA</b>, verify MLS information, review comparable properties carefully, and confirm the pricing recommendation is accurate and current.</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m8-moxi-practices" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m8-moxi-practices.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={49} as="section" className="lesson" id="mt-50" data-mod="Module 8 · MoxiWorks" data-title="Module 8 check">
        <h2>MoxiWorks: knowledge check</h2>
        <p className="lead">2 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>2 questions on MoxiWorks.</p>
          </div><CpState n={49} ks={[0,1]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={49} k={0} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. If a property was previously listed, entering the MLS number may automatically populate listing photos, descriptions, tax information and additional details." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>Fastest way to pre fill photos, description and tax data in a CMA?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Type everything manually to be safe</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Import a CSV from ActivePipe</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Enter the property’s MLS number and let the system populate it</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={49} k={1} as="div" className="task gate" data-type="choice" data-answer="a" data-ok="Correct. MoxiWorks lets you add comps from active, pending, withdrawn or sold listings to determine an accurate price range." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>Which listing statuses can you pull comparable properties from?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Active, pending, withdrawn or sold</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Only sold listings</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Only active listings</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={50} as="section" className="lesson mk-wide" id="mt-51" data-mod="Module 9 · Claude" data-title="What Claude is">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>Your copilot for everything written.</h2>
            <p className="lead">A highly capable AI assistant and large language model developed by Anthropic, built for advanced reasoning, coding and natural language work: drafting content, analyzing datasets, building automated agents.</p>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="mk-grid3">
                <div className="mk-card">
                  <h4>Opus</h4>
                  <p style={{ "fontSize": "13.5px", "margin": "0" }}>The flagship. Highly complex reasoning and enterprise tasks.</p>
                </div>
                <div className="mk-card">
                  <h4>Sonnet</h4>
                  <p style={{ "fontSize": "13.5px", "margin": "0" }}>The standard. Balances speed and intelligence for everyday workflows.</p>
                </div>
                <div className="mk-card">
                  <h4>Haiku</h4>
                  <p style={{ "fontSize": "13.5px", "margin": "0" }}>The fastest. High speed, light duty tasks.</p>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b ">
                  <div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--line-2)", "borderRadius": "8px", "padding": "11px 15px", "marginBottom": "7px" }}>
                      <div style={{ "display": "flex", "justifyContent": "space-between", "alignItems": "baseline" }}><span style={{ "fontFamily": "var(--display)", "fontSize": "16px", "fontWeight": "800", "color": "var(--v-navy)", "letterSpacing": "-.3px" }}>Opus</span>{' '}<span style={{ "fontSize": "9.5px", "fontWeight": "800", "letterSpacing": ".6px", "textTransform": "uppercase", "color": "var(--v-cyan-d)" }}>Flagship</span></div>
                      <div style={{ "display": "grid", "gridTemplateColumns": "62px 1fr", "gap": "9px", "alignItems": "center", "marginTop": "8px", "fontSize": "10px", "color": "var(--v-muted)" }}><span>Reasoning</span><div style={{ "height": "7px", "background": "var(--v-line)", "borderRadius": "4px", "overflow": "hidden" }}><i style={{ "display": "block", "height": "100%", "width": "96%", "background": "var(--v-navy)", "borderRadius": "4px" }}></i></div>{' '}<span>Speed</span><div style={{ "height": "7px", "background": "var(--v-line)", "borderRadius": "4px", "overflow": "hidden" }}><i style={{ "display": "block", "height": "100%", "width": "58%", "background": "var(--v-cyan)", "borderRadius": "4px" }}></i></div></div>
                    </div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--line-2)", "borderRadius": "8px", "padding": "11px 15px", "marginBottom": "7px" }}>
                      <div style={{ "display": "flex", "justifyContent": "space-between", "alignItems": "baseline" }}><span style={{ "fontFamily": "var(--display)", "fontSize": "16px", "fontWeight": "800", "color": "var(--v-navy)", "letterSpacing": "-.3px" }}>Sonnet</span>{' '}<span style={{ "fontSize": "9.5px", "fontWeight": "800", "letterSpacing": ".6px", "textTransform": "uppercase", "color": "var(--v-cyan-d)" }}>Standard</span></div>
                      <div style={{ "display": "grid", "gridTemplateColumns": "62px 1fr", "gap": "9px", "alignItems": "center", "marginTop": "8px", "fontSize": "10px", "color": "var(--v-muted)" }}><span>Reasoning</span><div style={{ "height": "7px", "background": "var(--v-line)", "borderRadius": "4px", "overflow": "hidden" }}><i style={{ "display": "block", "height": "100%", "width": "78%", "background": "var(--v-navy)", "borderRadius": "4px" }}></i></div>{' '}<span>Speed</span><div style={{ "height": "7px", "background": "var(--v-line)", "borderRadius": "4px", "overflow": "hidden" }}><i style={{ "display": "block", "height": "100%", "width": "82%", "background": "var(--v-cyan)", "borderRadius": "4px" }}></i></div></div>
                    </div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--line-2)", "borderRadius": "8px", "padding": "11px 15px", "marginBottom": "7px" }}>
                      <div style={{ "display": "flex", "justifyContent": "space-between", "alignItems": "baseline" }}><span style={{ "fontFamily": "var(--display)", "fontSize": "16px", "fontWeight": "800", "color": "var(--v-navy)", "letterSpacing": "-.3px" }}>Haiku</span>{' '}<span style={{ "fontSize": "9.5px", "fontWeight": "800", "letterSpacing": ".6px", "textTransform": "uppercase", "color": "var(--v-cyan-d)" }}>Fastest</span></div>
                      <div style={{ "display": "grid", "gridTemplateColumns": "62px 1fr", "gap": "9px", "alignItems": "center", "marginTop": "8px", "fontSize": "10px", "color": "var(--v-muted)" }}><span>Reasoning</span><div style={{ "height": "7px", "background": "var(--v-line)", "borderRadius": "4px", "overflow": "hidden" }}><i style={{ "display": "block", "height": "100%", "width": "52%", "background": "var(--v-navy)", "borderRadius": "4px" }}></i></div>{' '}<span>Speed</span><div style={{ "height": "7px", "background": "var(--v-line)", "borderRadius": "4px", "overflow": "hidden" }}><i style={{ "display": "block", "height": "100%", "width": "98%", "background": "var(--v-cyan)", "borderRadius": "4px" }}></i></div></div>
                    </div>
                    <div style={{ "fontSize": "10.5px", "color": "var(--faint)", "textAlign": "center" }}>Pick the smallest model that still does the job well.</div>
                  </div>
                </div>
                <figcaption className="fig-cap">The model family, rebuilt.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={51} as="section" className="lesson mk-wide" id="mt-52" data-mod="Module 9 · Claude" data-title="What is in the library">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>{"Sixteen prompts, "}<em>four jobs.</em></h2>
            <p className="lead">The library is grouped by the role doing the work, so you can go straight to yours instead of reading all of it.</p>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="mk-grid2">
                <div className="mk-card" style={{ "padding": "15px 17px" }}>
                  <h4>Graphic design</h4>
                  <p style={{ "margin": "0", "fontSize": "13.5px" }}>Brand alignment review, email layout, tri fold brochure, yard sign direction.</p>
                </div>
                <div className="mk-card" style={{ "padding": "15px 17px" }}>
                  <h4>Social media</h4>
                  <p style={{ "margin": "0", "fontSize": "13.5px" }}>30 day calendar, Instagram audit, educational carousel, just listed and just sold templates.</p>
                </div>
                <div className="mk-card" style={{ "padding": "15px 17px" }}>
                  <h4>Transaction coordination</h4>
                  <p style={{ "margin": "0", "fontSize": "13.5px" }}>Document checklist, contract to close follow up, MLS public remarks, photography review.</p>
                </div>
                <div className="mk-card" style={{ "padding": "15px 17px" }}>
                  <h4>Operations</h4>
                  <p style={{ "margin": "0", "fontSize": "13.5px" }}>Write an SOP, audit against an SOP, executive summary, 30 day onboarding roadmap.</p>
                </div>
              </div>
              <div className="mk-note"><b>Start with the video.</b>{" The deck opens this section with "}<i>Prompting 101 with Claude</i>. Watch it once before you use a template, so the five ingredients in the next lesson make sense.</div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b sir">
                  <div style={{ "textAlign": "center" }}>
                    <div style={{ "fontFamily": "var(--serif)", "fontSize": "23px", "color": "var(--sir)", "marginBottom": "10px" }}>Index</div>
                    <div style={{ "textAlign": "left", "maxWidth": "320px", "margin": "0 auto", "fontSize": "13.5px", "color": "var(--v-ink)" }}>
                      <div className="mock-row"><span>Prompting 101 with Claude</span><b>Video</b></div>
                      <div className="mock-row"><span>How to structure a prompt</span><b>2</b></div>
                      <div className="mock-row"><span>Graphic design prompts</span><b>4</b></div>
                      <div className="mock-row"><span>Social media prompts</span><b>4</b></div>
                      <div className="mock-row"><span>Transaction coordinator prompts</span><b>4</b></div>
                      <div className="mock-row"><span>Operations prompts</span><b>4</b></div>
                    </div>
                  </div>
                </div>
                <figcaption className="fig-cap">The library index, rebuilt.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={52} as="section" className="lesson mk-wide" id="mt-53" data-mod="Module 9 · Claude" data-title="The five ingredients">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>What turns a vague request into a great response.</h2>
          </div>
          <div className="lay mk-split">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">1 · Role</div>
                  <div>Tell Claude who to be: expertise, tone, perspective.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">2 · Context</div>
                  <div>The background. Who the audience is, what the situation is.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">3 · Task</div>
                  <div>Exactly what you want done. Use action verbs.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">4 · Format</div>
                  <div>Length, structure, style. Bullet list, two paragraphs, table.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">5 · Example</div>
                  <div>Optional but powerful. Show what good looks like.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig">
                <div className="fig-b ">
                  <div style={{ "display": "flex", "alignItems": "center", "justifyContent": "center", "gap": "6px", "flexWrap": "wrap", "marginBottom": "14px" }}><span className="i-role" style={{ "fontSize": "10.5px", "fontWeight": "800", "borderRadius": "5px", "padding": "5px 11px", "textTransform": "uppercase", "letterSpacing": ".5px" }}>Role</span><span style={{ "color": "var(--faint)", "fontSize": "12px" }}>+</span><span className="i-ctx" style={{ "fontSize": "10.5px", "fontWeight": "800", "borderRadius": "5px", "padding": "5px 11px", "textTransform": "uppercase", "letterSpacing": ".5px" }}>Context</span><span style={{ "color": "var(--faint)", "fontSize": "12px" }}>+</span><span className="i-task" style={{ "fontSize": "10.5px", "fontWeight": "800", "borderRadius": "5px", "padding": "5px 11px", "textTransform": "uppercase", "letterSpacing": ".5px" }}>Task</span><span style={{ "color": "var(--faint)", "fontSize": "12px" }}>+</span><span className="i-fmt" style={{ "fontSize": "10.5px", "fontWeight": "800", "borderRadius": "5px", "padding": "5px 11px", "textTransform": "uppercase", "letterSpacing": ".5px" }}>Format</span>{' '}<span style={{ "color": "var(--faint)", "fontSize": "12px" }}>+</span><span style={{ "background": "#faf0da", "color": "#8a6a14", "fontSize": "10.5px", "fontWeight": "800", "borderRadius": "5px", "padding": "5px 11px", "textTransform": "uppercase", "letterSpacing": ".5px" }}>Example</span></div>
                  <div style={{ "display": "grid", "gridTemplateColumns": "repeat(3,1fr)", "gap": "7px" }}>
                    <div style={{ "background": "#fff", "border": "1px solid var(--v-line)", "borderRadius": "7px", "padding": "10px" }}>
                      <div style={{ "fontSize": "11px", "fontWeight": "800", "color": "var(--v-navy)" }}>Role</div>
                      <div style={{ "fontSize": "10.5px", "color": "var(--v-muted)", "marginTop": "3px", "lineHeight": "1.4" }}>Tell Claude who to be</div>
                    </div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--v-line)", "borderRadius": "7px", "padding": "10px" }}>
                      <div style={{ "fontSize": "11px", "fontWeight": "800", "color": "var(--v-navy)" }}>Context</div>
                      <div style={{ "fontSize": "10.5px", "color": "var(--v-muted)", "marginTop": "3px", "lineHeight": "1.4" }}>Share the background</div>
                    </div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--v-line)", "borderRadius": "7px", "padding": "10px" }}>
                      <div style={{ "fontSize": "11px", "fontWeight": "800", "color": "var(--v-navy)" }}>Task</div>
                      <div style={{ "fontSize": "10.5px", "color": "var(--v-muted)", "marginTop": "3px", "lineHeight": "1.4" }}>State clearly what you want</div>
                    </div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--v-line)", "borderRadius": "7px", "padding": "10px" }}>
                      <div style={{ "fontSize": "11px", "fontWeight": "800", "color": "var(--v-navy)" }}>Format</div>
                      <div style={{ "fontSize": "10.5px", "color": "var(--v-muted)", "marginTop": "3px", "lineHeight": "1.4" }}>Specify length and structure</div>
                    </div>
                    <div style={{ "background": "#fff", "border": "1px solid var(--v-line)", "borderRadius": "7px", "padding": "10px" }}>
                      <div style={{ "fontSize": "11px", "fontWeight": "800", "color": "var(--v-navy)" }}>Example</div>
                      <div style={{ "fontSize": "10.5px", "color": "var(--v-muted)", "marginTop": "3px", "lineHeight": "1.4" }}>Show what good looks like</div>
                    </div>
                  </div>
                </div>
                <figcaption className="fig-cap">The five ingredients, rebuilt.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={53} as="section" className="lesson mk-wide" id="mt-54" data-mod="Module 9 · Claude" data-title="Before and after">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m9-prompt-structure" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide</span></button></div>
          <div className="mk-head">
            <h2>The same request, two results.</h2>
            <p className="lead">Claude works best when it understands who it is talking to, what the situation is, and what success looks like. Most people skip these details and then wonder why the output feels generic.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="ba">
                <div className="ba-c ba-bad"><em>“Write me a social post for a new listing.”</em>{' '}<p style={{ "margin": "8px 0 0", "fontSize": "13px" }}>Claude has no audience, no brand voice, no format. You get something generic that needs a full rewrite.</p></div>
                <div className="ba-c ba-good"><em>Role</em>{" as a real estate social copywriter, "}<em>context</em>{" with the brand colors, tone and audience, "}<em>task</em>{" with the exact deliverable, and "}<em>format</em>{" with slide count and character limits. "}<p style={{ "margin": "8px 0 0", "fontSize": "13px" }}>You get something you can post after a quick review.</p></div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m9-prompt-structure" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m9-prompt-structure.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={54} as="section" className="lesson" id="mt-55" data-mod="Module 9 · Claude" data-title="The prompt library">
        <div className="mk mk-scope">
          <div className="mk-head">
            <h2>Sixteen templates, four roles.</h2>
            <p className="lead">{"Copy the skeleton, replace the bracketed fields, send. Each one is color coded by ingredient, and the "}<b>key move</b>{" explains why it works."}</p>
          </div>
          <div className="lay">
            <div className="txt">
              <div className="ptabs"><Slot name="ptab" as="button" className="ptab on" data-g="gd" onClick={(event) => { h.pFilter(event.currentTarget) }}>Graphic design</Slot>{' '}<Slot name="ptab" as="button" className="ptab" data-g="sm" onClick={(event) => { h.pFilter(event.currentTarget) }}>Social media</Slot>{' '}<Slot name="ptab" as="button" className="ptab" data-g="tc" onClick={(event) => { h.pFilter(event.currentTarget) }}>Transaction coordinator</Slot>{' '}<Slot name="ptab" as="button" className="ptab" data-g="ops" onClick={(event) => { h.pFilter(event.currentTarget) }}>Operations</Slot>{' '}<Slot name="ptab" as="button" className="ptab" data-g="all" onClick={(event) => { h.pFilter(event.currentTarget) }}>All 16</Slot></div>
              <div id="plib">
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="gd"><button className="pc-h" type="button"><span><span className="t">Brand alignment review · social post</span><span className="s">Audit a designed piece against brand guidelines</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a senior graphic designer specializing in real estate brand identity.</span>{"\n\n"}<span className="pk-ctx">I am attaching a post I designed for a new listing. Our brand guidelines specify: primary colors [HEX + HEX], typography [DISPLAY FONT] for headlines and [BODY FONT] for body text, a clean and aspirational tone, and logo placement [POSITION].</span>{"\n\n"}<span className="pk-task">Review this post and tell me specifically what is aligned with our brand guidelines and what is not. For each issue found, explain why it breaks the guideline and give me a concrete fix.</span>{"\n\n"}<span className="pk-fmt">Structure your response with two sections: "What works" and "What needs fixing." Under each section use a short bullet list. Keep your language direct, I need to action this quickly.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Giving Claude the exact brand values (hex codes, fonts, rules) means the review is specific, not generic. The two section format forces actionable output, not a wall of commentary."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="gd"><button className="pc-h" type="button"><span><span className="t">Email layout · campaign visual</span><span className="s">Generate a full rendered email design</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a graphic designer and digital marketing strategist for a luxury real estate agency.</span>{"\n\n"}<span className="pk-ctx">We are launching a new residential development called "[NAME]" — a [TYPE] targeting [AUDIENCE]. The campaign theme is "[THEME]". The email will be sent to our existing client database of [N] contacts.</span>{"\n\n"}<span className="pk-task">Render the entire email as an interactive inline widget (not a brief, not a description — the actual visual). The email must be exactly [WIDTH]px wide and include all sections listed below, in order.</span>{"\n\n"}<span className="pk-fmt">Render it as an inline widget for preview, and also provide a downloadable .html file so I can hand it off to a developer.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Opening with \"Act as a graphic designer and digital marketing strategist\" sets the tone and expertise level before any instructions are given. Claude calibrates its vocabulary, design decisions, and priorities to match that professional context."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="gd"><button className="pc-h" type="button"><span><span className="t">Property brochure · print mockup</span><span className="s">A4 tri fold rendered as a visual</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a brand identity designer with experience in luxury real estate print materials.</span>{"\n\n"}<span className="pk-ctx">Our agency is "[NAME]" with a core palette of navy blue ([HEX]), gold ([HEX]), and white ([HEX]). Our headline font is [FONT] and our body font is [FONT]. The brochure is A4, double sided, folded into three panels (a standard tri fold).</span>{"\n\n"}<span className="pk-task">Create a fully rendered visual mockup of a complete A4 tri fold property brochure for [NAME] — not a guidelines document, not a brief, not a description.</span>{"\n\n"}<span className="pk-fmt">Present this as the actual brochure layout, rendered directly in chat as an interactive inline widget.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Naming the exact format (A4 tri fold) and asking for panel by panel rules gives Claude enough structure to produce something you can hand directly to a printer or junior designer."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="gd"><button className="pc-h" type="button"><span><span className="t">"For Sale" yard sign · design direction</span><span className="s">Outdoor signage with hard constraints</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a graphic designer specializing in real estate outdoor and signage materials.</span>{"\n\n"}<span className="pk-ctx">We need a new standard design for our "For Sale" yard signs. The sign is [SIZE], single sided, printed on corrugated plastic. It must work at reading distances of 5–15 meters, in direct sunlight. Our agency name is "[NAME]" and the agent's name, phone number, and a QR code linking to the listing must all fit on the sign.</span>{"\n\n"}<span className="pk-task">Provide a full design direction document that includes: recommended layout with element hierarchy, font sizes and weights needed for outdoor legibility, which information should be most prominent and why, color contrast ratios to meet outdoor visibility standards, and QR code sizing minimum for reliable scanning at 1.5 meters.</span>{"\n\n"}<span className="pk-fmt">Use clear headings for each element. Include a short rationale under each recommendation so I can explain the choices to the client if needed.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Outdoor signage has hard constraints — legibility, sunlight, distance. Providing those constraints upfront means Claude's output is grounded in real world print requirements, not generic design advice."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="sm"><button className="pc-h" type="button"><span><span className="t">Monthly content calendar · 30 day plan</span><span className="s">A full month organized by content pillars</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a social media strategist specializing in real estate with deep knowledge of Instagram, Facebook, and LinkedIn content planning.</span>{"\n\n"}<span className="pk-ctx">I work for "[AGENCY]," a mid to luxury residential agency. Our audience is made up of first time buyers, property investors, and homeowners looking to upsize. We post [N] times per week across Instagram and Facebook. Our content pillars are: new listings, market insights, neighborhood spotlights, agent lifestyle, and client testimonials. This plan is for the month of [MONTH] and we have [N] active listings right now.</span>{"\n\n"}<span className="pk-task">Build a complete 30 day social media content calendar. For each post include: the date, platform, content pillar, post concept in one sentence, caption direction (tone and key message), recommended content type (Reel, carousel, static image, Story), and the best time to post based on real estate audience behavior.</span>{"\n\n"}<span className="pk-fmt">Present the calendar as a week by week table with 5 rows per week. After the table, add a short section called "Monthly content themes" summarizing the overarching narrative arc for the month in 3–4 sentences.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Defining the content pillars upfront stops Claude from inventing random post ideas. The week by week table format is immediately usable in a planning meeting or scheduling tool like Later or Buffer."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="sm"><button className="pc-h" type="button"><span><span className="t">Instagram audit · gaps, trends, quick wins</span><span className="s">Benchmark against competitors with real data</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a social media auditor and trend analyst for real estate brands on Instagram.</span>{"\n\n"}<span className="pk-ctx">I am going to share our Instagram profile link and our last 30 days of post performance data below. Our handle is [@HANDLE]. We currently have [X] followers, an average engagement rate of [X]%, and our top performing post type has been [TYPE]. Our main competitor accounts are [@COMPETITOR1] and [@COMPETITOR2].</span>{"\n\n"}<span className="pk-task">Audit our Instagram presence and tell me: what content formats and topics are currently trending in real estate on Instagram, where our account is falling behind those trends, which 3 changes would have the highest impact on engagement and follower growth right away, and what our competitors are doing that we are not. Be direct and specific — I need actionable gaps, not general social media advice.</span>{"\n\n"}<span className="pk-fmt">Structure your response in four labeled sections: "Current trends in real estate on Instagram," "Where your account lags," "Top 3 quick wins," and "What your competitors are doing better." Use short bullet points under each section. End with a one paragraph priority recommendation — what to tackle first and why.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Sharing actual performance data makes the audit specific to your account, not generic. Asking for competitor comparison forces a benchmarked perspective, not just internal critique. The four section structure gives you a ready made slide for a team meeting."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="sm"><button className="pc-h" type="button"><span><span className="t">Carousel layout · brand aligned educational post</span><span className="s">A rendered Instagram carousel, slide by slide</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a social media content designer and copywriter for a luxury real estate agency.</span>{"\n\n"}<span className="pk-ctx">Our brand guidelines are: primary colors navy blue ([HEX]) and gold ([HEX]) with white backgrounds, headline font [FONT], body font [FONT], tone is confident and aspirational but approachable.</span>{"\n\n"}<span className="pk-task">Create a fully rendered, pixel accurate visual mockup of a complete Instagram carousel as an interactive inline widget — not a brief, not a description, not a code block. The actual visual, rendered directly in chat.</span>{"\n\n"}<span className="pk-fmt">The carousel topic is "[TOPIC]" targeting [AUDIENCE]. The carousel must have exactly [N] slides in a 1:1 square aspect ratio, displayed stacked vertically so all slides are visible at once.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Breaking the content into individual slides with character limits means Claude produces content that actually fits on a carousel tile."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="sm"><button className="pc-h" type="button"><span><span className="t">{"Just Listed & Just Sold · reusable templates"}</span><span className="s">A fill in the blank system any agent can use</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a real estate social media copywriter who creates high converting listing announcement templates.</span>{"\n\n"}<span className="pk-ctx">Our agency "[NAME]" posts all new listings and sold properties across Instagram, Facebook, and LinkedIn. Each post needs to feel celebratory but professional. We want a fill in the blank template system our agents can use independently — they should be able to drop in property details and post within 5 minutes. Our brand voice is warm, confident, and community focused. We never use aggressive sales language like "act fast" or "won't last long."</span>{"\n\n"}<span className="pk-task">Create two master templates — one for "Just Listed" and one for "Just Sold." For each template provide: the Instagram/Facebook caption with clearly marked fill in fields in [BRACKETS], a shorter LinkedIn version of the same caption, a Story text overlay script (headline + 2 line subtext), a list of the 15 best hashtags to rotate for each post type, and a brief style guide note (2–3 sentences) reminding agents what tone to use when filling in the template.</span>{"\n\n"}<span className="pk-fmt">Present "Just Listed" first, then "Just Sold," each in a clearly labeled block. Use a consistent structure within each block: Caption template, LinkedIn version, Story overlay, Hashtags, Style note. Make the fill in fields obvious — use [CAPS IN BRACKETS] for every variable an agent needs to replace.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" The [BRACKET] system makes templates instantly usable by any agent without training. Asking for three versions per post type (feed, LinkedIn, Story) in one prompt means you build the full system in a single Claude conversation instead of three separate ones."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="tc"><button className="pc-h" type="button"><span><span className="t">Location specific document checklist · list to close</span><span className="s">Master checklist across three phases</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as an expert transaction coordinator with deep knowledge of real estate documentation requirements, disclosure laws, and compliance standards.</span>{"\n\n"}<span className="pk-ctx">I am coordinating a residential listing in [CITY, STATE/PROVINCE]. The property is a [PROPERTY TYPE: single-family home / condo / townhouse], listed at [$PRICE], with [SELLER NAME] as the client. We are working with [BROKERAGE NAME] and the listing agent is [AGENT NAME].</span>{"\n\n"}<span className="pk-task">Based on the specific legal and MLS requirements for this location, give me a complete master document checklist organized into three phases: (1) Pre-listing — everything needed before the property goes live on MLS, (2) Active listing — documents required while the property is on market, and (3) Under contract to close — every document, disclosure, and form needed from accepted offer through closing day. Flag any items that are legally mandatory in this jurisdiction versus recommended best practice, and note typical deadlines where they apply.</span>{"\n\n"}<span className="pk-fmt">Present this as three numbered checklists, one per phase, with a short note after each item explaining what it is and why it is needed. At the end, add a "common mistakes" section listing the top 5 documentation errors TCs make in this market and how to avoid them.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Specifying the exact city and state unlocks location specific disclosure laws and MLS rules — generic checklists miss these. The three phase structure mirrors the actual transaction lifecycle, so you can use each section as a live tracker and hand it directly to your agent."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="tc"><button className="pc-h" type="button"><span><span className="t">Step by step follow up system · contract to close</span><span className="s">Dated action plan with escalations</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a senior transaction coordinator who manages high volume real estate pipelines and specializes in deadline management and multi party communication.</span>{"\n\n"}<span className="pk-ctx">My transaction just went pending. Here are the details: Property address: [ADDRESS]. Accepted offer date: [DATE]. Closing date: [DATE]. Buyer's agent: [NAME / BROKERAGE]. Lender: [NAME / COMPANY]. Escrow/title company: [COMPANY]. Inspection contingency deadline: [DATE]. Appraisal contingency deadline: [DATE]. Loan contingency deadline: [DATE]. Any known complications: [LIST OR "none"].</span>{"\n\n"}<span className="pk-task">Build me a complete step by step follow up action plan from accepted offer through closing day. For each step include: what action needs to happen, who is responsible (TC, listing agent, buyer's agent, lender, or escrow), the ideal timeline or deadline, what to do if the other party does not respond within 24 hours, and a ready to send follow up message template I can copy for email or text. Cover every critical milestone: earnest money, inspections, contingency removals, appraisal, loan approval, final walkthrough, and closing day coordination.</span>{"\n\n"}<span className="pk-fmt">Present the plan as a chronological numbered action list grouped by week. Use a consistent format for each step: Action — Responsible party — Deadline — Non-response escalation — Follow-up message template. After the full plan, add a "red flags" section listing 5 warning signs that a transaction is at risk of falling out and what to do immediately if you see them.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Plugging in the real dates means every deadline in the plan is calculated to your actual transaction, not generic \"Day 10\" advice. The built in follow up message templates mean you never start an email from scratch, and the red flags section gives you an early warning system that most TCs only build after a painful close call."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="tc"><button className="pc-h" type="button"><span><span className="t">Public remarks · MLS listing description</span><span className="s">Three strategic versions within the limit</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a real estate copywriter who specializes in MLS public remarks that attract qualified buyers and rank well in searches.</span>{"\n\n"}<span className="pk-ctx">The property is a [BEDS/BATHS] [PROPERTY TYPE] at [ADDRESS]. Key features: [LIST 5–8 HIGHLIGHTS e.g. updated kitchen, corner lot, pool, new roof]. The target buyer is [DESCRIBE: e.g. young family, investor, downsizer]. MLS character limit for this board is [NUMBER] characters.</span>{"\n\n"}<span className="pk-task">Write 3 versions of the public remarks — one that leads with lifestyle, one that leads with property features, and one that leads with location and neighborhood. Each version must stay within the character limit, avoid fair housing violations, and end with a clear call to action.</span>{"\n\n"}<span className="pk-fmt">Present each version as a labeled block. Below each one, add one sentence explaining the strategic angle it uses.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Asking for 3 versions with different lead angles (lifestyle, features, location) is the key move. Most TCs or agents write one version and wonder why it feels flat. By framing each version around a different buyer psychology, you get options you can match to the specific buyer profile most likely to walk through that door."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="tc"><button className="pc-h" type="button"><span><span className="t">Photography review · MLS ready check</span><span className="s">Compliance check and final photo order</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a real estate marketing director and MLS compliance reviewer with experience reviewing listing photography for quality, order, and platform requirements.</span>{"\n\n"}<span className="pk-ctx">I am attaching the photography set for [ADDRESS]. The property has [NUMBER] photos. Our MLS board requires: minimum [X] photos, maximum [X] photos, no text overlays on MLS images, no agent branding on primary photo, and the exterior front must be the lead image. Our agency standard is to always show: exterior front, kitchen, primary bedroom, primary bath, living area, and at least one outdoor space.</span>{"\n\n"}<span className="pk-task">Review the full photo set and tell me: which images meet MLS compliance rules and which do not and why, whether all required rooms are represented, the recommended final photo order for maximum buyer impact with a reason for the sequence, any photos that should be cut and why, and any retouching or reshooting suggestions before we go live.</span>{"\n\n"}<span className="pk-fmt">Give me a numbered final photo order as the first output. Then a short compliance check in two columns: pass and fail. Then a list of retouching or reshoot notes. Keep all feedback direct — I need to brief the photographer quickly.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" The power here is in uploading the actual photos alongside the prompt. When you attach the image set and spell out your MLS board's exact rules — max photo count, no text overlays, exterior must lead — Claude cross references every image against those rules and flags violations before you submit."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="ops"><button className="pc-h" type="button"><span><span className="t">Build a complete SOP · any process</span><span className="s">Professional procedure document</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a senior operations manager with expertise in writing standard operating procedures for residential real estate brokerages.</span>{"\n\n"}<span className="pk-ctx">Our company is [COMPANY NAME], a [SIZE: boutique / mid-size / large] agency operating in [LOCATION]. We have [NUMBER] agents, [NUMBER] support staff, and we use [CRM / TRANSACTION PLATFORM] to manage our pipeline. The process I need to document is: [PROCESS NAME]. This SOP will be used by [WHO] and needs to work for both experienced staff and new hires.</span>{"\n\n"}<span className="pk-task">Write a complete, professional SOP document for this process. Include: a purpose statement explaining why this process matters to the business, a scope section defining who this applies to and when it is triggered, a roles and responsibilities table listing each team member involved and their specific duties, a numbered step by step procedure with decision points and conditional branches clearly marked (e.g. "If X then Y, if not then Z"), a tools and systems section listing every platform, template, or form used in each step, a quality control checklist that can be signed off at key milestones, and a version control footer with fields for date created, last reviewed, and approved by.</span>{"\n\n"}<span className="pk-fmt">Format this as a professional document with clear section headings. Use numbered steps for the procedure and tables where relevant (roles, tools). The tone should be direct and instructional — written for someone doing the task for the first time. End with a "common errors" section listing the top 3 mistakes people make when following this process and how to avoid them.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Naming the platform and team structure upfront means the SOP references your actual tools, not generic ones. The \"common errors\" section at the end is the highest value part — it captures institutional knowledge that normally only lives in a senior employee's head, and it is the first thing a new hire will actually read."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="ops"><button className="pc-h" type="button"><span><span className="t">SOP adherence review · audit a submission</span><span className="s">Side by side compliance audit with a score</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a real estate operations compliance reviewer with expertise in auditing agent submissions, transaction files, and internal documents against company SOPs.</span>{"\n\n"}<span className="pk-ctx">I am going to paste in two things: (1) the relevant section of our SOP for [PROCESS NAME — e.g. "new listing intake" / "buyer consultation follow-up" / "offer submission"], and (2) the actual document, completed form, or written record submitted by [AGENT NAME / STAFF MEMBER] for [PROPERTY ADDRESS or CASE REFERENCE]. Our SOP compliance standard requires 100% completion of mandatory fields and steps before a file is considered active. Any deviation must be flagged, logged, and returned for correction within 24 hours.</span>{"\n\n"}<span className="pk-task">Compare the submitted document against the SOP step by step. For every required step or field in the SOP, tell me whether it was completed correctly, completed with errors, or missing entirely. Where something is missing or incorrect, quote the exact SOP requirement it violates and write a brief correction note I can send directly to the agent. Then give me an overall compliance score as a percentage based on steps completed versus total required steps, and a recommendation: approve the file, return for minor corrections, or escalate for review.</span>{"\n\n"}<span className="pk-fmt">Present your findings in three sections: "Passed" (a bulleted list of all compliant items), "Needs correction" (each issue as a numbered item with the SOP clause, what was found, and the correction note), and "Recommendation" (one paragraph with the compliance score and your suggested action). Write the correction notes in a professional but direct tone — they will be copied and sent to the agent as-is.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Pasting both the SOP and the submitted document gives Claude a clear benchmark to audit against — the output is a side by side gap analysis, not a guess. The correction notes written in a ready to send tone save a full round of drafting, and the compliance score gives you a trackable metric across your whole team over time."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="ops"><button className="pc-h" type="button"><span><span className="t">Raw data → executive operations summary</span><span className="s">Monthly report leadership actually reads</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a real estate operations manager preparing a monthly performance report for company leadership.</span>{"\n\n"}<span className="pk-ctx">Below I am pasting our operational data for [MONTH / QUARTER]. This includes: agent activity metrics [PASTE DATA], transaction pipeline summary [PASTE DATA], SOP compliance rates by team [PASTE DATA], and any open escalations or unresolved issues [LIST]. Our leadership team reviews this report every [FREQUENCY] and uses it to make staffing, process, and training decisions. They want facts and recommendations — not filler.</span>{"\n\n"}<span className="pk-task">Analyze this data and produce a complete operations performance report. Cover: a one paragraph executive summary of the period's headline results, key metrics broken down by team or department, what improved versus last period and why, what declined and the likely root cause, any process bottlenecks or recurring compliance failures that need to be addressed, a staffing or workload observation if the data supports one, and three specific operational recommendations for the next period with a rationale for each.</span>{"\n\n"}<span className="pk-fmt">Format as a structured report with labeled sections and use plain, direct language — no corporate jargon. Recommendations must be specific and actionable ("implement better follow-up" is not acceptable — "add a mandatory 48-hour follow-up step to the buyer inquiry SOP and track compliance in the CRM" is). End with a one line status indicator: Green (operations running well), Amber (areas of concern), or Red (immediate action required), with a one sentence justification.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" Giving Claude the raw data and asking for root cause analysis — not just a summary — means you get an operations perspective, not a spreadsheet recap. The Green/Amber/Red status line gives leadership an instant read before they open the report, which is how senior decision makers actually consume information."}</p>
                </div></Toggle>
                <Toggle as="article" cls="open" trigger=".pc-h" slot="pc" className="pc" data-g="ops"><button className="pc-h" type="button"><span><span className="t">Role specific 30 day onboarding roadmap</span><span className="s">Week by week plan with daily tasks</span></span><span className="chev">▸</span></button>{' '}<div className="pc-b">
                  <div className="ing"><span className="i-role">Role</span><span className="i-ctx">Context</span><span className="i-task">Task</span><span className="i-fmt">Format</span></div>
                  <div className="pre"><button className="pcopy" type="button" onClick={(event) => { h.copyPre(event.currentTarget) }}>Copy</button><span className="pk-role">Act as a real estate operations manager and HR specialist with experience designing structured onboarding programs for brokerage staff.</span>{"\n\n"}<span className="pk-ctx">We have just hired a new [ROLE — e.g. transaction coordinator / listing manager / office administrator / buyer's agent]. Their start date is [DATE]. They have [DESCRIBE EXPERIENCE LEVEL — e.g. "3 years in real estate administration but new to our systems" / "no prior real estate experience"]. Our company uses [LIST KEY TOOLS: CRM, transaction platform, communication tools]. The key SOPs they must know within their first 30 days are: [LIST 3–5 PROCESSES]. Their direct manager is [NAME / TITLE] and they will be supported by [BUDDY / MENTOR NAME if applicable].</span>{"\n\n"}<span className="pk-task">Build a complete 30 day onboarding plan for this hire. Organize it by week, with each week having a clear theme and focus area. For each week include: the learning objectives, specific tasks and activities for each day, which SOPs or documents they should read and when, system access and training milestones, check in touchpoints with their manager, and a competency checkpoint at the end of each week with specific criteria for passing. Also include a list of all system access and tool accounts that need to be set up before Day 1, and a welcome message template I can send them the evening before they start.</span>{"\n\n"}<span className="pk-fmt">Present the plan week by week, each in a clearly labeled block. Use a consistent structure: Theme, Objectives, Daily breakdown (Mon–Fri), SOP reading list for that week, End-of-week checkpoint criteria. Keep the daily tasks specific — "review the listing intake SOP and shadow one listing call" not "learn the listing process." End with the Day 1 welcome message template in a separate labeled block, written in a warm and professional tone.</span></div>
                  <p className="pwhy"><b>Key move:</b>{" The daily level specificity is the key difference between a plan someone actually follows and one that sits in a folder. By anchoring each week to a theme and ending with a checkpoint, you build a feedback loop into the onboarding itself — you know whether the hire is on track before the 90 day review, not after. The welcome message template removes a small but real friction point that managers routinely skip."}</p>
                </div></Toggle>
              </div>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={55} as="section" className="lesson mk-wide" id="mt-56" data-mod="Module 9 · Claude" data-title="What a good prompt returns">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m9-example-email,m9-example-carousel" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide (2)</span></button></div>
          <div className="mk-head">
            <h2>One prompt. A finished campaign.</h2>
            <p className="lead">By providing campaign objectives, audience, branding direction, content requirements and layout specifications, Claude generated a complete email campaign for a luxury residential launch: messaging, visual structure, calls to action and the overall design.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <p>The same method produced a full Instagram carousel concept, with slide by slide content, visual hierarchy, branding elements, calls to action and a supporting caption.</p>
              <div className="mk-note"><b>From the deck.</b>{" The complete HTML outputs are course material in Google Classroom, so you can review the fully rendered pieces exactly as Claude generated them."}</div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m9-example-email,m9-example-carousel" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m9-example-email.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page, 1 of 2. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={56} as="section" className="lesson mk-wide" id="mt-57" data-mod="Module 9 · Claude" data-title="A prompt that built an onboarding plan">
        <div className="mk mk-scope">
          <div className="mk-tools"><button className="crumb-slide" type="button" data-slides="m9-onboarding-example,m9-onboarding-week1,m9-onboarding-week4" onClick={(event) => { h.openSlide(event.currentTarget) }} title="See the original deck page"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2.2" y="3.6" width="15.6" height="11" rx="1.6"></rect>
            <path d="M10 14.6v2.2M7 16.8h6"></path>
          </svg><span>Original slide (3)</span></button></div>
          <div className="mk-head">
            <h2>Thirty days, planned day by day.</h2>
            <p className="lead">Clear context, role specific requirements and desired outcomes produced a structured onboarding plan wiring in Propel, ActivePipe, Design Vault and ListTrac from the pre Day 1 access checklist onward.</p>
          </div>
          <div className="lay mk-split wide">
            <div className="txt">
              <div className="mk-card">
                <div className="mk-kv">
                  <div className="k">Week 1</div>
                  <div>Onboarding, company orientation, building a foundation: role, expectations, tools, workflows.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Week 2</div>
                  <div>Hands on training on the key systems, platforms and processes.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Week 3</div>
                  <div>Practical application. Daily tasks with defined objectives to build confidence and independence.</div>
                </div>
                <div className="mk-kv">
                  <div className="k">Week 4</div>
                  <div>Independent execution, closing with a formal 30 day review and 60 day goals.</div>
                </div>
              </div>
            </div>
            <div className="med">
              <figure className="mk-fig mk-shot"><button className="shot-b" type="button" data-slides="m9-onboarding-example,m9-onboarding-week1,m9-onboarding-week4" onClick={(event) => { h.openSlide(event.currentTarget) }} aria-label="Enlarge the deck page"><img src="assets/img/marketing/m9-onboarding-example.jpg" alt="Deck page" loading="lazy" /><span className="shot-z">⤢</span></button><figcaption className="fig-cap">The deck page, 1 of 3. Click to enlarge.</figcaption></figure>
            </div>
          </div>
        </div>
      </Lesson>
      <Lesson n={57} as="section" className="lesson" id="mt-58" data-mod="Module 9 · Claude" data-title="Final check">
        <h2>Claude: knowledge check</h2>
        <p className="lead">3 questions on this module. Pick the answer you think is right; if it is not, the hint tells you why, and you try again.</p>
        <div className="checkpoint">
          <div className="cp-head"><span className="cp-badge">✓</span><div>
            <h3>Knowledge check</h3>
            <p>3 questions on Claude.</p>
          </div><CpState n={57} ks={[0,1,2]} as="span" className="cp-state"></CpState></div>
          <div className="cp-body">
            <Gate n={57} k={0} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. Role tells Claude who to be, Context gives the situation, Task states the job, Format defines the output shape, and Example shows what good looks like." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 1</small>Name the five ingredients of a well structured prompt.</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>Subject, verb, adjectives, emojis, hashtags</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Role, Context, Task, Format, and an optional Example</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Model, temperature, tokens, system, user</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={57} k={1} as="div" className="task gate" data-type="choice" data-answer="b" data-ok="Correct. That is exactly the key insight from the deck: Claude works best when it understands the audience, the situation and the definition of success. Most people skip those details." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 2</small>Why do most prompts return generic output?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>The model is not powerful enough</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>People skip who it is talking to, what the situation is, and what success looks like</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>The prompt is too short in characters</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
            <Gate n={57} k={2} as="div" className="task gate" data-type="choice" data-answer="c" data-ok="Correct. Framing each version around a different lead angle gives you options you can match to the specific buyer profile most likely to walk through that door." data-bad="Not quite. Read the options again and try another one."><p className="task-q"><small>Question 3</small>In the MLS public remarks template, why ask for three versions?</p>{' '}<Choice as="button" className="choice" data-choice="a"><span className="key">A</span>To have backups in case one gets deleted</Choice>{' '}<Choice as="button" className="choice" data-choice="b"><span className="key">B</span>Because MLS requires three descriptions</Choice>{' '}<Choice as="button" className="choice" data-choice="c"><span className="key">C</span>Because each version leads with a different buyer psychology: lifestyle, features, or location</Choice>{' '}<Fb as="p" className="fb" aria-live="polite"></Fb></Gate>
          </div>
        </div>
      </Lesson>
      <Lesson n={58} as="section" className="lesson" id="finish" data-mod="Finish" data-title="Training complete">
        <div className="done-card">
          <div className="done-mark">✓</div>
          <div>
            <h2>You know the ecosystem.</h2>
            <p className="lead">Brand, playbook, the five platforms and the prompt library. You are ready to produce work that passes a brand review the first time. Come back to any lesson from the outline whenever you need it.</p>
          </div>
        </div>
        <ul className="checks" style={{ "marginTop": "28px" }}>
          <li><b>The brand.</b>{" Where SIR comes from."}</li>
          <li><b>The toolbox.</b>{" The five platforms."}</li>
          <li><b>The 1 of 1 playbook.</b>{" Brand rules you apply daily."}</li>
          <li><b>Propel.</b>{" Your daily hub."}</li>
          <li><b>ActivePipe.</b>{" Email marketing."}</li>
          <li><b>Design Vault.</b>{" Design studio."}</li>
          <li><b>ListTrac.</b>{" Analytics & reports."}</li>
          <li><b>MoxiWorks.</b>{" CMAs & presentations."}</li>
          <li><b>Claude.</b>{" AI prompting."}</li>
        </ul>
        <div className="c-actions"><button className="c-btn primary" data-cert="">View certificate</button><a className="c-btn ghost" href="paths.html#marketing">Back to Paths</a></div>
      </Lesson>
    </main>
  );
}

export function After() {
  const h = useHandlers();   // eslint-disable-line no-unused-vars
  return (
    <>
      <Slot name="lb" as="div" className="lb mk-scope" id="lb" onClick={(event) => { if(event.target===event.currentTarget)h.closeSlide() }} role="dialog" aria-label="Original deck slide"><button className="lb-x" type="button" onClick={(event) => { h.closeSlide() }} aria-label="Close">✕</button>{' '}<Slot name="lbImg" as="img" id="lbImg" alt="Original deck page"></Slot>{' '}<Slot name="lbNav" as="div" className="lb-nav" id="lbNav"><Slot name="lbP" as="button" type="button" id="lbP" onClick={(event) => { h.slideStep(-1) }} aria-label="Previous page">‹</Slot><Slot name="lbN" as="span" className="n" id="lbN"></Slot><Slot name="lbNx" as="button" type="button" id="lbNx" onClick={(event) => { h.slideStep(1) }} aria-label="Next page">›</Slot></Slot></Slot>
      <Slot name="mkToast" as="div" className="mk-toast mk-scope" id="mkToast" role="status"></Slot>
    </>
  );
}
