/* ══════════════════════════════════════════════════════════
   Transaction Coordinator: the dashboard under the start screen, as the
   page wrote it: the progress block (loadProgress of the page's last
   script: the count up, the module rows, the card rails, the next step),
   the five module cards and the reference library.
   ══════════════════════════════════════════════════════════ */
import { useLayoutEffect, useRef } from 'react';
import { cx } from '../engine.jsx';

/* rdxCountUp: the headline percentage counts up (its text is written here, not by React) */
function CountUp({ P }) {
  const el = useRef(null);
  useLayoutEffect(() => { el.current.textContent = '0%'; }, []);
  useLayoutEffect(() => {
    if (!P.v) return undefined;
    const node = el.current, to = P.pct;
    if (!window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = to + '%'; return undefined; }
    const dur = 900, start = performance.now();
    let live = true;
    const tick = (now) => {
      if (!live) return;
      const p = Math.min(1, (now - start) / dur);
      node.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + '%';
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { live = false; };
  }, [P.v]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="rdx-prog-num" id="overall-pct-num" ref={el}></span>;
}

function Next({ P }) {
  if (!P.v) return <p className="rdx-prog-next" id="prog-next">Next up: <em>Case Simulator</em></p>;
  if (!P.next) return <p className="rdx-prog-next" id="prog-next">All four graded modules complete. Rerun any case to stay sharp.</p>;
  if (P.sum === 0) return <p className="rdx-prog-next" id="prog-next">Start here: <em>{P.next.label}</em></p>;
  return <p className="rdx-prog-next" id="prog-next">Next up: <em>{P.next.label}</em>{', ' + P.next.done + ' of ' + P.next.total + ' done'}</p>;
}

export function Stats({ E, A }) {
  const P = E.tc.prog;
  return (
    <section className="rd-stats-section">
      <div className="rd-stats-inner">
        <div className="rd-stats-overall">
          <div className="rdx-prog-head">
            <div className="rdx-prog-headings">
              <span className="rd-stats-label">Your progress</span>
              <Next P={P} />
            </div>
            <div className="rdx-prog-figure">
              <CountUp P={P} />
              <span className="rdx-prog-den" id="overall-count">{P.v ? P.sum + ' of ' + P.max + ' exercises complete' : '0 of 32 exercises complete'}</span>
            </div>
          </div>
          <div className="rd-stats-track">
            <div className="rd-stats-fill" id="overall-bar-fill" style={P.bar == null ? undefined : { width: P.bar + '%' }}></div>
          </div>
          <ModRows P={P} />
          <div className="rd-stats-footer">
            <button className="rd-reset-btn" onClick={() => A.resetProgress('tc')}>Reset progress</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* renderModuleRows: written anew by each loadProgress, the bars filled 260 ms later */
function ModRows({ P }) {
  return (
    <div className="rdx-mod-rows" id="prog-rows">
      {P.v ? P.modes.map((m) => (
        <div key={P.v + ':' + m.id} className={cx('rdx-mod-row', m.done >= m.total && 'is-done')}>
          <div className="rdx-mod-top"><span className="rdx-mod-name">{m.label}</span><span className="rdx-mod-count">{m.done + '/' + m.total}</span></div>
          <div className="rdx-mod-track"><span className="rdx-mod-fill" data-pct={m.pct} style={P.rowsFilled ? { width: m.pct + '%' } : undefined}></span></div>
        </div>
      )) : null}
    </div>
  );
}

/* renderCardRails: the text at once, the bar 320 ms later */
function Rail({ P, id }) {
  const m = P.v ? P.modes.find((x) => x.id === id) : null;
  const total = { sim: 4, mls: 10, prompt: 10, quiz: 8 }[id];
  const text = !m ? '0 of ' + total + ' done' : m.done >= m.total ? 'Complete, ' + m.total + ' of ' + m.total : m.done + ' of ' + m.total + ' done';
  const w = P.rails && P.rails[id];
  return (
    <div className="rdx-card-rail">
      <span className="rdx-card-pct">{text}</span>
      {' '}<span className="rdx-card-track"><span className="rdx-card-fill" style={w == null ? undefined : { width: w + '%' }}></span></span>
    </div>
  );
}

export function Modes({ E, A }) {
  const T = E.tc, P = T.prog;
  return (
    <section className="rd-modes-section" id="practice">
      <div className="rd-modes-inner">
        <div className="rd-section-header">
          <p className="rd-eyebrow">Curriculum</p>
          {' '}<h2 className="rd-section-title">Five modules, built to run in order</h2>
          {' '}<p className="rd-section-sub">Start with the Case Simulator to see how a whole file moves, then drill the individual skills. Your progress saves as you go.</p>
        </div>
        {' '}<div className="rd-modes-grid">
          <div className="rd-mode-card rdx-feature" data-mode="sim" role="button" tabIndex="0" style={{ cursor: "pointer" }} onClick={() => A.openPanel('sim')}>
            <div className="rdx-feature-main">
              <div className="rd-mode-top">
                <div className="rd-mode-icon-wrap">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="5" r="2.5"></circle>
                    <circle cx="5" cy="19" r="2.5"></circle>
                    <circle cx="19" cy="19" r="2.5"></circle>
                    <line x1="12" y1="7.5" x2="12" y2="12.5"></line>
                    <line x1="10.5" y1="13.8" x2="6" y2="16.7"></line>
                    <line x1="13.5" y1="13.8" x2="18" y2="16.7"></line>
                  </svg>
                </div>
                {' '}<span className="rdx-step-num">MODULE 01</span>
              </div>
              {' '}<div className="rd-mode-name">Case Simulator</div>
              {' '}<p className="rd-mode-desc">Run a full real transaction end to end: real emails, real forms, a real repair negotiation, exactly how a live file moves from contract to closing. Start here, the other four modules drill pieces of this same file.</p>
              {' '}<Rail P={P} id="sim" />
              {' '}<div className="rd-mode-footer"><span className="rd-mode-cta">Launch the simulator &rarr;</span></div>
            </div>
            {' '}<div className="rdx-stages">
              <p className="rdx-stages-h">Eight stages per case</p>
              {' '}<ol className="rdx-stage-list">
                <li>Ratified contract</li>
                {' '}<li>Client email</li>
                {' '}<li>Distribute to parties</li>
                {' '}<li>Earnest money</li>
                {' '}<li>Inspections</li>
                {' '}<li>Repair negotiation</li>
                {' '}<li>Closing prep</li>
                {' '}<li>Post closing</li>
              </ol>
            </div>
          </div>
          {' '}<div className="rd-mode-card" data-mode="mls" role="button" tabIndex="0" style={{ cursor: "pointer" }} onClick={() => A.openPanel('mls')}>
            <div className="rd-mode-top">
              <div className="rd-mode-icon-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 10L12 3l9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1z"></path>
                  <path d="M9 21v-9h6v9"></path>
                </svg>
              </div>
              {' '}<span className="rdx-step-num">MODULE 02</span>
            </div>
            {' '}<div className="rd-mode-name">MLS Practice</div>
            {' '}<p className="rd-mode-desc">Practice reading and entering MLS data for each state market. Learn what fields matter for TC work: list price, DOM, contract dates, status changes and more.</p>
            {' '}<Rail P={P} id="mls" />
            {' '}<div className="rd-mode-footer"><span className="rd-mode-cta">Open the form &rarr;</span></div>
          </div>
          {' '}<div className="rd-mode-card" data-mode="prompt" role="button" tabIndex="0" style={{ cursor: "pointer" }} onClick={() => A.openPanel('prompt')}>
            <div className="rd-mode-top">
              <div className="rd-mode-icon-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                </svg>
              </div>
              {' '}<span className="rdx-step-num">MODULE 03</span>
            </div>
            {' '}<div className="rd-mode-name">Prompt Practice</div>
            {' '}<p className="rd-mode-desc">Draft emails, build checklists, summarize contracts and track deadlines using Claude. Customize real parameters and copy the finished prompt straight in.</p>
            {' '}<Rail P={P} id="prompt" />
            {' '}<div className="rd-mode-footer"><span className="rd-mode-cta">Start practicing &rarr;</span></div>
          </div>
          {' '}<div className="rd-mode-card" data-mode="quiz" role="button" tabIndex="0" style={{ cursor: "pointer" }} onClick={() => A.openPanel('quiz')}>
            <div className="rd-mode-top">
              <div className="rd-mode-icon-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9"></circle>
                  <polyline points="12 7 12 12 15 14"></polyline>
                </svg>
              </div>
              {' '}<span className="rdx-step-num">MODULE 04</span>
            </div>
            {' '}<div className="rd-mode-name">Deadline Quiz</div>
            {' '}<p className="rd-mode-desc">Race the clock on multi-state deadline questions. Know exactly when EMD is due, when contingencies expire, and when the CD must be delivered, by state.</p>
            {' '}<Rail P={P} id="quiz" />
            {' '}<div className="rd-mode-footer"><span className="rd-mode-cta">Take the quiz &rarr;</span></div>
          </div>
          {' '}<div className="rd-mode-card" data-mode="tax" role="button" tabIndex="0" style={{ cursor: "pointer" }} onClick={() => A.openPanel('tax')}>
            <div className="rd-mode-top">
              <div className="rd-mode-icon-wrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  {' '}<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path>
                  {' '}<polyline points="14 2 14 8 20 8"></polyline>
                  {' '}<line x1="16" y1="13" x2="8" y2="13"></line>
                  {' '}<line x1="16" y1="17" x2="8" y2="17"></line>
                  {' '}<polyline points="10 9 9 9 8 9"></polyline>
                  {' '}
                </svg>
              </div>
              {' '}<span className="rdx-step-num">MODULE 05</span>
            </div>
            {' '}<div className="rd-mode-name">Tax Records</div>
            {' '}<p className="rd-mode-desc">Look up public tax records for any property to find details not listed in the contract: floor type, year built, exact dimensions, assessed value, and more.</p>
            {' '}<div className="rd-mode-footer"><span className="rd-mode-cta">Search records &rarr;</span></div>
          </div>
          {' '}<div className={cx('rd-mode-card rd-mode-resources', T.res && 'open')} onClick={A.toggleResources} role="button" tabIndex="0">
            <div className="rd-mode-icon-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 016.5 17H20"></path>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"></path>
              </svg>
            </div>
            {' '}<div className="rd-res-body">
              <div className="rd-mode-name">Reference library</div>
              {' '}<p className="rd-mode-desc">Prompt library, core use cases, and a market playbook for every state you work. Study before practicing or keep it open during a session.</p>
            </div>
            {' '}<span className="rd-mode-cta">{"Open library "}<svg className="res-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6"></polyline></svg></span>
          </div>
        </div>
        {' '}<div className="rdx-nextstep">
          <p>
            <b>Before the Deadline Quiz</b>
            , read the study guide. It explains the reasoning behind every deadline rather than handing you an answer key.
          </p>
          {' '}<a href="../study-guide.html">Read the study guide &rarr;</a>
        </div>
      </div>
    </section>
  );
}

export function Resources({ E, A }) {
  const T = E.tc;
  return (
        <div className={cx('rd-resources-panel', T.res && 'open')} id="resources-panel">
          <div className="rd-materials-inner">
            <div className="rd-glance">
              <h4>Your role at a glance</h4>
              {' '}<p>Oversee all paperwork from executed agreement through closing · Coordinate with title/escrow, lenders, agents, inspectors and appraisers · Track critical dates and deadlines · Maintain transaction files and ensure compliance · Communicate professionally with all parties.</p>
            </div>
            {' '}<h3 style={{ color: "var(--v-ink)", fontSize: "18px", fontWeight: "800", margin: "0 0 20px", letterSpacing: "-.3px" }}>Core daily use cases</h3>
            {' '}<details className="mod" open>
              <summary>
                <span className="num">1</span>
                Drafting emails &amp; communications
              </summary>
              <div className="body">
                <p>Claude produces complete, professional emails: subject line, greeting, body, closing: ready to copy and send.</p>
                {' '}<div className="prompt">
                  <span className="lbl">EXAMPLE PROMPT</span>
                  Draft a professional email to the listing agent to let them know the buyer's loan has been conditionally approved and that we are on track to close on June 3rd. Remind them we need the seller's signature on the amendment by end of day tomorrow.
                </div>
                {' '}<div className="prompt">
                  <span className="lbl">EXAMPLE PROMPT</span>
                  Write a follow up email to the title company asking for a status update on the title commitment. Property: 4521 Ocean View Dr, Virginia Beach, VA. Contract ratification date was May 1.
                </div>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">2</span>
                Creating &amp; reviewing checklists
              </summary>
              <div className="body">
                <div className="prompt">
                  <span className="lbl">EXAMPLE PROMPT</span>
                  Create a detailed checklist for a residential purchase transaction coordinator in Virginia. Start from contract ratification through post closing. Include all parties to contact and documents needed at each stage.
                </div>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">3</span>
                Summarizing contracts &amp; addenda
              </summary>
              <div className="body">
                <div className="prompt">
                  <span className="lbl">EXAMPLE PROMPT</span>
                  Here is a purchase and sale agreement. Summarize in plain English: purchase price, closing date, earnest money amount, inspection period end date, financing contingency deadline, and any unusual clauses. [Paste contract text]
                </div>
                {' '}<div className="callout warn">
                  <h4>Data privacy</h4>
                  When pasting contract details, remove or redact SSNs, bank account numbers, and other highly sensitive data. Stick to deal terms, dates, and property addresses. Check SkillCloud's data handling policy before pasting client documents.
                </div>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">4</span>
                Tracking &amp; organizing deadlines
              </summary>
              <div className="body">
                <div className="prompt">
                  <span className="lbl">EXAMPLE PROMPT</span>
                  Create a deadline tracker table: Contract date May 5; Inspection ends May 12; Financing contingency May 20; Appraisal deadline May 22; Final walkthrough June 1; Closing June 3. Columns: Date, Milestone, Action Required, Party Responsible.
                </div>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">5</span>
                Templates every TC should build
              </summary>
              <div className="body"><p>Buyer/seller welcome emails · Weekly status update · Closing confirmation · Post closing thank you · Inspection reminder · Missing document request · Agent introduction.</p></div>
            </details>
            {' '}<h3 style={{ color: "var(--v-ink)", fontSize: "18px", fontWeight: "800", margin: "40px 0 8px", letterSpacing: "-.3px" }}>Market-specific TC Playbooks</h3>
            {' '}<p style={{ color: "var(--v-muted)", fontSize: "14.5px", margin: "0 0 24px" }}>Every state has unique contract forms, timelines, disclosures, and closing procedures.</p>
            {' '}<details className="mod">
              <summary>
                <span className="num">TX</span>
                Texas: TREC forms · Option Period · Title company closings
              </summary>
              <div className="body">
                <table className="tbl">
                  <tbody>
                    <tr>
                      <th>Texas element</th>
                      <th>What you need to know</th>
                    </tr>
                    <tr>
                      <td>Option Period</td>
                      <td>Buyer pays an Option Fee for the unrestricted right to terminate within a set number of days (typically 5 to 10). Unique to Texas.</td>
                    </tr>
                    <tr>
                      <td>TREC Forms</td>
                      <td>All contracts use TREC approved forms. Primary: One to Four Family Residential Contract (Resale).</td>
                    </tr>
                    <tr>
                      <td>Earnest Money Timing</td>
                      <td>EMD must be delivered to the title company within 3 business days of execution.</td>
                    </tr>
                    <tr>
                      <td>Survey</td>
                      <td>A new or existing survey is typically required, ordered early.</td>
                    </tr>
                    <tr>
                      <td>Closing Agent</td>
                      <td>Title companies handle all closings: attorneys not required.</td>
                    </tr>
                    <tr>
                      <td>HOA Addendum</td>
                      <td>TREC HOA Addendum required for HOA properties; seller has 7 days to provide HOA documents.</td>
                    </tr>
                  </tbody>
                </table>
                {' '}<div className="callout info">
                  <h4>Verified source: Texas Real Estate Commission (TREC)</h4>
                  {' '}<p>The One to Four Family Residential Contract (Resale) is a TREC-promulgated form, and Texas requires the use of TREC-approved contracts and forms for most residential resale transactions. Under the current contract (Paragraph 5), earnest money and the Option Fee must reach the escrow agent within 3 days of the effective date (the deadline moves to the next business day if it falls on a weekend or legal holiday). The Option Fee buys the buyer an unrestricted right to terminate during the negotiated Option Period and is non-refundable regardless of outcome.</p>
                  {' '}<p className="small muted">
                    <strong>Not legal advice.</strong>
                    {" Confirm current form versions and deadlines at trec.texas.gov or with a TX-licensed broker/attorney before relying on this for a live file."}
                  </p>
                </div>
                {' '}<h3>Step by step (13 steps)</h3>
                {' '}<ol className="small">
                  <li>Contract ratification &amp; file setup: verify TREC form, confirm Option Fee &amp; 3 day EMD deadlines, send welcome emails.</li>
                  {' '}<li>Option Period (Days 1 to 10): confirm inspector scheduled; track expiration.</li>
                  {' '}<li>Earnest money confirmation: confirm title company received EMD within 3 business days; get receipt.</li>
                  {' '}<li>Title ordered: send executed contract; request commitment.</li>
                  {' '}<li>Survey ordered: confirm existing or order new.</li>
                  {' '}<li>Appraisal (if financed): track deadline; alert agent if value low.</li>
                  {' '}<li>HOA documents: confirm resale certificate ordered; buyer has 3 days to review.</li>
                  {' '}<li>Third party financing deadline: confirm lender approval.</li>
                  {' '}<li>Option expiration / amendment: ensure executed amendment in place before option expires.</li>
                  {' '}<li>Title commitment review: flag exceptions to agents.</li>
                  {' '}<li>Final walkthrough: 24 to 48 hrs before closing.</li>
                  {' '}<li>Closing Disclosure: confirm buyer received CD 3 business days before closing (if financed).</li>
                  {' '}<li>Closing day: confirm time/location; verify wire instructions sent securely.</li>
                </ol>
                {' '}<div className="prompt">
                  <span className="lbl">TEXAS WELCOME EMAIL</span>{"SUBJECT: Welcome to Your Transaction: [Address] | Option Period Begins Today\n\nDear [Buyer], Congratulations on your executed contract! I'm [Name], your SkillCloud Transaction Coordinator. Immediate action items:\n• OPTION FEE: $[Amount] due to [Seller's Agent] by [Date]\n• EARNEST MONEY: $[Amount] due to [Title Co] by [Date] (3 business days)\n• HOME INSPECTION: schedule during your Option Period, expiring [Date].\nYour Option Period gives you the unrestricted right to terminate for any reason until [Date]."}</div>
                {' '}<p><a className="btn sm" href="#" onClick={(e) => { e.preventDefault(); A.tcGoMLSTX(); }}>Practice the Texas MLS entry &rarr;</a></p>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">CA</span>
                California: CAR forms · Disclosure package · Escrow closings
              </summary>
              <div className="body">
                <table className="tbl">
                  <tbody>
                    <tr>
                      <th>California element</th>
                      <th>What you need to know</th>
                    </tr>
                    <tr>
                      <td>CAR Forms</td>
                      <td>Standard contracts use CAR forms. Primary: Residential Purchase Agreement (RPA).</td>
                    </tr>
                    <tr>
                      <td>Disclosure Package</td>
                      <td>Seller delivers TDS, SPQ and NHD within 7 days. Buyer has 17 days to review.</td>
                    </tr>
                    <tr>
                      <td>Natural Hazard Disclosure</td>
                      <td>NHD report identifies flood, fire, earthquake hazards. Ordered from a third party.</td>
                    </tr>
                    <tr>
                      <td>Contingency Periods</td>
                      <td>Default: 17 day inspection, 17 day appraisal, 21 day loan. All actively removed in writing.</td>
                    </tr>
                    <tr>
                      <td>Closing Agent</td>
                      <td>Escrow companies handle closings. Title and escrow often separate entities.</td>
                    </tr>
                  </tbody>
                </table>
                {' '}<div className="callout info">
                  <h4>Verified source: California Civil Code &sect;1102.3</h4>
                  {' '}<p>
                    {"Confirmed directly against the statute (leginfo.legislature.ca.gov): once a completed Transfer Disclosure Statement is delivered, the buyer has the right to cancel within "}<strong>3 days after delivery in person, 5 days after delivery by mail, or 5 days after delivery as an electronic record</strong>
                    , on top of the purchase agreement's own contingency periods. This is separate from, not a substitute for, the 17-day inspection contingency in the C.A.R. RPA.
                  </p>
                  {' '}<p className="small muted">
                    <strong>Not legal advice.</strong>
                    {" Confirm current statute text at leginfo.legislature.ca.gov and current form language with C.A.R. or a CA-licensed broker/attorney before relying on this for a live file."}
                  </p>
                </div>
                {' '}<h3>Step by step (13 steps)</h3>
                {' '}<ol className="small">
                  <li>Contract ratification &amp; file setup: verify signed RPA &amp; counters, note contingency deadlines, open escrow, send welcomes.</li>
                  {' '}<li>Open escrow: send executed contract; confirm escrow number/officer; EMD within 3 business days.</li>
                  {' '}<li>Disclosure package (Day 1 to 7): confirm TDS/SPQ/NHD prep; track 7 day delivery.</li>
                  {' '}<li>Inspection contingency (17 days): buyer schedules; negotiate repairs; remove in writing.</li>
                  {' '}<li>Appraisal ordered: track 17 day contingency; resolve low value.</li>
                  {' '}<li>Loan contingency (21 days): confirm lender approval on track.</li>
                  {' '}<li>Natural Hazard Disclosure: confirm delivered; buyer signs receipt.</li>
                  {' '}<li>Contingency removal: request CR form once buyer satisfied.</li>
                  {' '}<li>Preliminary title report: review for liens/issues.</li>
                  {' '}<li>Loan docs to escrow: coordinate buyer signing appointment.</li>
                  {' '}<li>Final walkthrough: 1 to 5 days before closing.</li>
                  {' '}<li>Closing Disclosure: at least 3 business days before closing.</li>
                  {' '}<li>Funding &amp; recording: confirm wire/funding; recording confirms closing.</li>
                </ol>
                {' '}<p><a className="btn sm" href="#" onClick={(e) => { e.preventDefault(); A.tcGoMLSCA(); }}>Practice the California MLS entry &rarr;</a></p>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">VA</span>
                Virginia: NVAR/REIN forms · HOA/POA disclosure · Attorney or title closings
              </summary>
              <div className="body">
                <table className="tbl">
                  <tbody>
                    <tr>
                      <th>Virginia element</th>
                      <th>What you need to know</th>
                    </tr>
                    <tr>
                      <td>Contract Forms</td>
                      <td>Northern VA uses NVAR forms; Hampton Roads/Virginia Beach uses REIN forms.</td>
                    </tr>
                    <tr>
                      <td>HOA/POA Disclosure</td>
                      <td>Seller orders the packet. Buyer has 3 days to review after receipt and may cancel.</td>
                    </tr>
                    <tr>
                      <td>Resale Certificate</td>
                      <td>For condos, seller provides a Resale Certificate; buyer has 3 days to review.</td>
                    </tr>
                    <tr>
                      <td>Closing Agent</td>
                      <td>Both title companies and attorneys can conduct closings.</td>
                    </tr>
                    <tr>
                      <td>Ratification Date</td>
                      <td>All timelines flow from the ratification date: the date the last party signs.</td>
                    </tr>
                  </tbody>
                </table>
                {' '}<div className="callout info">
                  <h4>Verified source: Virginia Resale Disclosure Act (Code of Virginia) &middot; Virginia DPOR</h4>
                  {' '}<p>The Virginia Resale Disclosure Act consolidates the resale-certificate and disclosure-packet requirements of the Property Owners' Association Act, the Condominium Act, and the Real Estate Cooperative Act into one framework, so an HOA resale certificate and a condo disclosure packet follow the same buyer-review rule. The Virginia Department of Professional and Occupational Regulation (DPOR) Common Interest Community Board publishes the official resale certificate form.</p>
                  {' '}<p className="small muted">
                    <strong>Not legal advice.</strong>
                    {" Confirm current requirements at dpor.virginia.gov and with a VA-licensed broker/attorney before relying on this for a live file."}
                  </p>
                </div>
                {' '}<h3>Step by step (12 steps)</h3>
                {' '}<ol className="small">
                  <li>Contract ratification &amp; file setup: confirm ratification date; all deadlines flow from it.</li>
                  {' '}<li>EMD delivery: typically 1 to 3 business days; confirm receipt.</li>
                  {' '}<li>HOA/POA disclosure ordered: buyer has 3 days to review after receipt.</li>
                  {' '}<li>Inspection period: typically 10 days.</li>
                  {' '}<li>Inspection negotiation: use proper VA addendum; confirm seller response.</li>
                  {' '}<li>Appraisal (if financed): track deadline.</li>
                  {' '}<li>Title search ordered: review for issues.</li>
                  {' '}<li>Financing contingency: confirm loan approval on track.</li>
                  {' '}<li>Home warranty (if applicable): confirm ordered, share coverage.</li>
                  {' '}<li>Final walkthrough: 24 to 48 hrs before closing.</li>
                  {' '}<li>Closing Disclosure: 3 business days before (if financed).</li>
                  {' '}<li>Closing day: verify wire securely; follow up on recorded deed.</li>
                </ol>
                {' '}<p><a className="btn sm" href="#" onClick={(e) => { e.preventDefault(); A.tcGoMLSVA(); }}>Practice the Virginia MLS entry &rarr;</a></p>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">NY</span>
                New York: Attorney driven · Co-op &amp; condo boards · Longer timelines
              </summary>
              <div className="body">
                <table className="tbl">
                  <tbody>
                    <tr>
                      <th>New York element</th>
                      <th>What you need to know</th>
                    </tr>
                    <tr>
                      <td>Attorney Requirement</td>
                      <td>NY requires attorneys for all closings: both buyer and seller.</td>
                    </tr>
                    <tr>
                      <td>Contract Timeline</td>
                      <td>Closings typically 60 to 90 days. Contract not exchanged until attorneys review.</td>
                    </tr>
                    <tr>
                      <td>Co-op Board Approval</td>
                      <td>Buyer must be approved by the co-op board: 4 to 8 weeks.</td>
                    </tr>
                    <tr>
                      <td>Condo Board</td>
                      <td>Condos have a right of first refusal; board must waive before closing.</td>
                    </tr>
                    <tr>
                      <td>Mortgage Contingency</td>
                      <td>Standard 60 days. Extensions common.</td>
                    </tr>
                    <tr>
                      <td>Mansion Tax</td>
                      <td>Purchases over $1M subject to NY Mansion Tax (1%, paid by buyer).</td>
                    </tr>
                  </tbody>
                </table>
                {' '}<div className="callout info">
                  <h4>Verified source: New York Real Property Law &sect;462</h4>
                  {' '}<p>Confirmed directly against the statute (nysenate.gov): RPL &sect;462 requires the seller to deliver a completed Property Condition Disclosure Statement before the buyer signs a binding contract, and the statute is explicit that these are representations of the seller, not the seller's agent. Note: the "attorney review" practice itself is a longstanding market custom in NY, not a codified statutory period the way it is in some neighboring states, so contract language and local practice both matter here.</p>
                  {' '}<p className="small muted">
                    <strong>Not legal advice.</strong>
                    {" Confirm current statute text at nysenate.gov and current practice with an NY-licensed attorney or broker before relying on this for a live file."}
                  </p>
                </div>
                {' '}<h3>Step by step (11 steps)</h3>
                {' '}<ol className="small">
                  <li>Accepted offer &amp; attorney selection: exchange info; not binding until attorneys exchange signed contracts.</li>
                  {' '}<li>Attorney contract review: seller's attorney drafts; buyer's reviews. 1 to 3 weeks.</li>
                  {' '}<li>Contract signed &amp; deposit paid: buyer pays 10% deposit, held in escrow by seller's attorney.</li>
                  {' '}<li>Home inspection: often done before contract; if post contract, track deadline.</li>
                  {' '}<li>Mortgage application: track 60 day mortgage contingency.</li>
                  {' '}<li>Title search ordered: review for liens/encumbrances.</li>
                  {' '}<li>Co-op/condo board package: 50 to 100+ pages; submit to managing agent.</li>
                  {' '}<li>Mortgage commitment letter: share with both attorneys.</li>
                  {' '}<li>Clear to close: title confirmed clear; attorneys coordinate date.</li>
                  {' '}<li>Final walkthrough &amp; closing funds: buyer arranges wire.</li>
                  {' '}<li>Closing day: both attorneys present; keys on recording.</li>
                </ol>
                {' '}<p><a className="btn sm" href="#" onClick={(e) => { e.preventDefault(); A.tcGoMLSNY(); }}>Practice the New York MLS entry &rarr;</a></p>
              </div>
            </details>
            {' '}<details className="mod">
              <summary>
                <span className="num">FL</span>
                Florida: FAR/BAR As Is · 15-day inspection · Estoppel certificates
              </summary>
              <div className="body">
                <table className="tbl">
                  <tbody>
                    <tr>
                      <th>Florida element</th>
                      <th>What you need to know</th>
                    </tr>
                    <tr>
                      <td>As Is Contract</td>
                      <td>FAR/BAR As Is is most common. Seller not obligated to repair; buyer retains right to inspect and cancel.</td>
                    </tr>
                    <tr>
                      <td>Inspection Period</td>
                      <td>Standard 15 days. Buyer can cancel for any reason with full EMD refund.</td>
                    </tr>
                    <tr>
                      <td>HOA Estoppel</td>
                      <td>Seller obtains an Estoppel Certificate disclosing unpaid assessments/violations. Takes 10 to 14 days.</td>
                    </tr>
                    <tr>
                      <td>Flood Zone</td>
                      <td>Sellers disclose flood zone status; review insurance, especially coastal.</td>
                    </tr>
                    <tr>
                      <td>Closing Timeline</td>
                      <td>Typically 30 to 45 days from execution.</td>
                    </tr>
                  </tbody>
                </table>
                {' '}<h3>Step by step (13 steps)</h3>
                {' '}<ol className="small">
                  <li>Contract ratification &amp; file setup: confirm FAR/BAR As Is executed; note effective date.</li>
                  {' '}<li>EMD: typically within 3 business days; confirm receipt.</li>
                  {' '}<li>Open title/escrow: confirm officer and order number.</li>
                  {' '}<li>Inspection period (15 days): track carefully; buyer can cancel for ANY reason.</li>
                  {' '}<li>HOA estoppel ordered: 10 to 14 days; flag delays.</li>
                  {' '}<li>Flood zone/insurance review: address early.</li>
                  {' '}<li>Appraisal (if financed): track deadline.</li>
                  {' '}<li>Loan approval / financing contingency: confirm lender on track.</li>
                  {' '}<li>Title commitment: review Schedule B exceptions.</li>
                  {' '}<li>Inspection period decision: confirm before expiry; if canceling, execute refund.</li>
                  {' '}<li>Clear to close: title prepares settlement statement.</li>
                  {' '}<li>Final walkthrough: 24 hrs before.</li>
                  {' '}<li>Closing day: confirm wire; follow up on recorded deed.</li>
                </ol>
              </div>
            </details>
          </div>
        </div>
  );
}
