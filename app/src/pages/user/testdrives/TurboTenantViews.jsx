/* TurboTenant test drive: the screens that only show (lease profiles, documents,
   applicants, tenants, accounting) and the helpers both files use. */
import { Fragment } from 'react';

export const cx = (...a) => a.filter(Boolean).join(' ');
export const H = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
export const money = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
/* a link that only shows a message (href="#" … return false) */
export const stop = (fn) => (e) => { e.preventDefault(); if (fn) fn(); };

export const AI_CHIPS = ['Should I DIY or hire someone?', 'What type of contractor do I need?', 'What’s the estimated cost?', 'Ask my tenant for details', 'Help me find a contractor', 'Help me draft a work order'];
export const AI_ANSWERS = {
  'Should I DIY or hire someone?': 'For a systemic cooling failure, hire a licensed HVAC technician. Refrigerant handling requires EPA certification, and compressor or coil diagnostics need specialized gauges. DIY here risks voiding equipment warranties.',
  'What type of contractor do I need?': 'You need a licensed HVAC technician (residential air conditioning). If ductwork imbalance is confirmed, some HVAC companies also perform duct sealing and balancing in the same visit.',
  'What’s the estimated cost?': 'Typical ranges: diagnostic visit $75–$150; refrigerant recharge $200–$500; capacitor or contactor $150–$400; compressor replacement $1,200–$2,800. Hampton, VA rates trend near the national average.',
  'Ask my tenant for details': 'Draft sent to your Messages: “Hi! To help our HVAC tech prepare — is the outdoor unit running and the fan spinning? Any ice on the copper lines? When did the cooling issue start?”',
  'Help me find a contractor': 'I recommend starting with the Thumbtack card above — it pre-filters Central AC repair specialists serving Hampton with 4.9 average ratings.',
  'Help me draft a work order': 'Draft ready: “AC not cooling; thermostat 72°F but indoor temp ~80°F on both floors, upstairs worse. Inspect refrigerant, compressor, coils, airflow and condensate. Tenant’s adult daughter available for access. Please confirm appointment window.”'
};

/* ---------- RENTERS STRIP ---------- */
export function RenterStrip({ A, active }) {
  return (
    <div className="renter-strip">
      <div className="lft">
        <a className={cx('seg', active === 'leads' && 'on')} onClick={() => A.go('leads')}>{'LEADS (' + A.G.activeLeads.length + ')'}</a><span className="sep">&#8250;</span>
        <a className={cx('seg', active === 'applicants' && 'on')} onClick={() => A.go('applicants')}>APPLICANTS (0)</a><span className="sep">&#8250;</span>
        <a className={cx('seg', active === 'tenants' && 'on')} onClick={() => A.go('tenants')}>TENANTS (17)</a>
      </div>
      <div className="rgt">
        <button className="btn outline sm" onClick={() => A.toast('Tenant screening starts with an invite in the real product.')}>Screen a Tenant</button>
        <button className="btn primary sm" onClick={() => A.openInvite()}>Invite to Apply</button>
      </div>
    </div>
  );
}

/* ---------- LEASE PROFILES ---------- */
export function Leases({ A }) {
  const { G, toast } = A;
  return (
    <>
      <div className="hd-row"><h1 className="pop">Lease Profiles</h1><button className="btn outline" onClick={() => toast('Lease wizard is not part of the practice copy.')}>Add New Lease</button></div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
        <div className="seg-toggle"><button className="on">Active</button><button onClick={() => toast('Past leases are archived in the real product.')}>Past</button></div>
        <span className="filter-pill" style={{ background: '#fff', border: '1px solid var(--line-d)' }}>&#128269; <input placeholder="Search  Leases..." style={{ border: 'none', outline: 'none', width: 130, background: 'transparent' }} /></span>
        <button className="filter-pill">&#128462; Rentals</button>
        <span style={{ marginLeft: 'auto', fontSize: '12.5px', color: 'var(--muted)' }}>Sort by <b style={{ color: 'var(--ink)' }}>End Date (Today &#8594; Future)</b></span>
      </div>
      <div className="purple-banner"><div className="bolt">&#9889;</div>
        <div><h4 className="pop">The work behind the lease, done for you</h4><p>Whether you&rsquo;re filling a vacancy or managing an active lease, let our team of pros handle the work for you.</p></div>
        <button className="lm" onClick={() => toast('Informational upsell only in the practice copy.')}>LEARN MORE</button><span className="x">&times;</span>
      </div>
      {G.leases.map((l) => (
        <div key={l.name} className="lp-row">
          <div><div className={cx('k', l.soon && 'soon')}>{l.cur}</div><div className="v">{l.name}</div><div className="sub">{l.prop}</div></div>
          <div><div className="k">Lease term</div><div className="v" style={{ fontWeight: 600 }}>{l.term}</div></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><div><div className="k">Unpaid charges</div><div className="v">{l.unpaid}</div></div>
            <button className="link-btn" onClick={() => { if (l.soon) toast('Lease options: renew, month-to-month, or end lease.'); else { A.go('payments'); A.S.payTab = 'charges'; A.render(); } }}>{l.soon ? 'View Lease Options' : 'View Payments'}</button></div>
        </div>))}
    </>
  );
}

/* ---------- DOCS & E-SIGN ---------- */
const DOC_FILTERS = ['&#128278; Categories', '&#128101; Renters', '&#128209; Leases', '&#9997; E-Sign Statuses', '&#128274; Private'];

export function Docs({ A }) {
  const { G, toast } = A;
  return (
    <>
      <div className="hd-row"><h1 className="pop">Documents &amp; E-sign</h1></div>
      <div className="tabs">{['DOCUMENTS', 'E-SIGN', 'CONDITION REPORTS', 'FORMS', 'TEMPLATES'].map((x, i) => <button key={x} className={i === 0 ? 'on' : ''} onClick={i === 0 ? undefined : () => toast('Only the Documents tab is part of the practice copy.')}>{x}</button>)}</div>
      <div className="doc-actions">
        <div className="doc-act" onClick={() => toast('E-sign flow is not part of the practice copy.')}><span className="ic">&#128395;</span><div><h4 className="pop">E-sign a document</h4><p>Send <b>any</b> document for easy and secure signing</p></div><span className="ar">&#8250;</span></div>
        <div className="doc-act" onClick={() => toast('The forms library holds 33 landlord forms in the real product.')}><span className="ic">&#128218;</span><div><h4 className="pop">Start with a form</h4><p>Explore 33 forms to get you started</p></div><span className="ar">&#8250;</span></div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        {DOC_FILTERS.map((f) => <button key={f} className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')} {...H(f)} />)}
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => toast('Uploads are disabled in the practice copy.')}>Upload Document</button>
      </div>
      <div className="card">
        <table className="doc-table">
          <thead><tr><th style={{ width: 100 }}>Date</th><th>Title &amp; Category</th><th>Rental</th><th style={{ width: 80 }}>E-Sign</th></tr></thead>
          <tbody>{G.docs.map((d, i) => (
            <tr key={i}><td>{d.date}</td><td><div className="tt">{d.title}</div><div className="cat">{d.cat}</div></td><td>{d.rental}</td><td style={{ textAlign: 'center', color: 'var(--green-tx)' }}>{d.esign}</td></tr>))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- APPLICANTS ---------- */
export function Applicants({ A }) {
  const { G, S, toast } = A;
  if (S.appDetail) return <ApplicantDetail A={A} />;
  const arch = S.appArch;
  return (
    <>
      <RenterStrip A={A} active="applicants" />
      <div className="hd-row"><h2 className="pop" style={{ fontSize: 21 }}>{arch ? 'Archived Applicants (25)' : 'Applicants (0)'}</h2>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="seg-toggle"><button className={!arch ? 'on' : ''} onClick={A.set(() => { S.appArch = false; })}>Active</button><button className={arch ? 'on' : ''} onClick={A.set(() => { S.appArch = true; })}>Archived</button></div>
          <button className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')}>&#9881; Show Filters</button>
        </div>
      </div>
      {!arch ? (
        <div className="card empty-wrap">
          <div style={{ fontSize: 40, marginBottom: 10 }}>&#128269;</div>
          <div className="big">You don&rsquo;t have any active applicants</div>
          <p>If you&rsquo;re not seeing a specific applicant here, try looking under archived applicants, or you can always invite a new renter to apply.</p>
          <button className="btn primary" onClick={() => A.openInvite()}>Invite to Apply</button>
          <div style={{ marginTop: 14 }}><button className="link-btn" onClick={A.set(() => { S.appArch = true; })}>Check Archived Applicants</button></div>
        </div>) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 260px', gap: 24, alignItems: 'start' }}>
          <div>
            {G.archApplicants.map((a) => (
              <div key={a.nm} className="applicant-card">
                <div>
                  <div className="pb">PAID BY RENTER</div>
                  <div className="nm">{a.nm + ' '}{a.verified ? <span className="verified">&#128737; VERIFIED</span> : null}</div>
                  <div className="sub">{a.prop}</div>
                  <div className="dt">{'Date submitted: ' + a.date}</div>
                </div>
                <button className="btn primary" onClick={() => (a.full ? A.openApplicant() : toast('Only the Jessica Brock application is filled out in the practice copy.'))}>View Applicant</button>
              </div>))}
          </div>
          <div className="help-card">
            <h4 className="pop">Need help?</h4>
            <p>Our support team is more than happy to help you with any questions you might have.</p>
            <button className="btn outline sm" onClick={() => toast('Support chat is not part of the practice copy.')}>Contact Support</button>
          </div>
        </div>)}
    </>
  );
}

const Dots = ({ na = 0 }) => <div className="dots">{Array.from({ length: 48 }, (_, i) => <i key={i} className={i < na ? 'na' : ''}></i>)}</div>;
const OVERVIEW = [['&#128203;', 'APPLICATION', 'Complete'], ['&#128197;', 'DESIRED MOVE-IN', '09/01/2026'], ['&#128106;', 'TOTAL OCCUPANTS', '1 adult | 2 minors'], ['&#128176;', 'SELF-REPORTED INCOME', '$5,710.90 / month'], ['&#128062;', 'ANIMALS', 'Yes'], ['&#128684;', 'SMOKING', 'No']];
const InfoTiles = ({ style }) => (
  <div className="info-tiles" style={style}>
    {OVERVIEW.map((x) => <div key={x[1]} className="info-tile"><span className="ic" {...H(x[0])} /><div><div className="lb">{x[1]}</div><div className="vl">{x[2]}</div></div></div>)}
  </div>
);
const JOURNEY = [['Lead', 'Initial details and pre-screening info', 1], ['Application', 'Responses to industry standard questions', 1], ['Screening Report', 'Credit and background results delivered', 1], ['Verification', 'Proof of income and renter docs verified', 0], ['Decision', 'You review and choose to accept or reject', 0]];
const BACKGROUND = [['Have you (or any person you have named on this application) ever been evicted from a tenancy or left owing money?', 'No'],
  ['Have you or any member of your household ever been convicted of (or pled guilty or no contest to) any criminal offense(s) other than a minor infraction(s) that were disposed of by means other than acquittal or a finding of "not guilty"?', 'No'],
  ['Have you (or any person you have named on this application) ever filed for or been involved in a bankruptcy, been foreclosed on, or been a defendant in a civil suit?', 'No']];
const OTHER = [['Do you have any special requests or requirements we should be aware of?', 'No'],
  ['How did you hear about this property?', 'Zillow'],
  ['Any other comments?', 'This rental will be home for myself and my two children (11yo daughter and 11yo son) as well as our three dogs.']];
const QA = ({ rows }) => rows.map((q, i) => <Fragment key={i}><div className="qa-band">{q[0]}</div><div className="qa-ans">{q[1]}</div></Fragment>);
const RECORDS = [['&#127963;', 'Evictions', '0', 'Records Found'], ['&#128176;', 'Collections', '0', 'Accounts'], ['&#128218;', 'Public Records', '0', 'Records Found'], ['&#9878;', 'Criminal History', '0', 'Records Found']];
const TRADELINES = [['CAPITAL ONE', 'Banks', '09/01/2017', 'Credit Card', '$0', '$500', '$0', '08/01/2026', 0],
  ['WFBNA CARD', 'Banks', '09/01/2021', 'Credit Card', '$26', '$5,500', '$26', '08/15/2026', 0],
  ['DPT ED/ADV', 'Student Loan', '07/01/2012', 'Installment 240 Monthly', '$4,038', '\u2014', '$0', '07/01/2026', 6]];
const SECTIONS = [['Eviction Records', 'No eviction records are available. This could be because they have no records. Or the local area does not allow the use of their eviction history in evaluating them as tenants.'],
  ['Collection records', 'Total (0) — $0'],
  ['Inquiries', '08/19/2026 — FACTUAL DATA — Credit Union and Finance Other Than Personal Companies &middot; 02/20/2025 — LC BANK — Banks'],
  ['Criminal Records', 'No criminal records are available. This could be because they have no records. Or the local area does not allow the use of their criminal history in evaluating them as tenants.']];
const APP_TABS = [['summary', 'SUMMARY'], ['application', 'APPLICATION'], ['screening', 'SCREENING REPORT'], ['messages', 'MESSAGES']];

function ApplicantDetail({ A }) {
  const { S, toast } = A;
  const t = S.appTab;
  const edit = () => toast('Editing is not part of the practice copy.');
  const EditBtn = () => <button className="link-btn" onClick={edit}>&#9998; Edit</button>;
  let body = null;
  if (t === 'summary') body = (
    <div className="ov-grid" style={{ marginTop: 20 }}>
      <div>
        <div className="card" style={{ padding: '20px 24px' }}>
          <h3 className="pop" style={{ fontSize: 16, marginBottom: 4 }}>Renter journey</h3>
          <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginBottom: 12 }}>Track where this applicant is in your leasing process.</p>
          <div className="journey">
            {JOURNEY.map((s) => <div key={s[0]} className={cx('j-step', s[2] && 'done')}><span className="j-dot">{s[2] ? '✓' : ''}</span><div><div className="tt">{s[0]}</div><div className="ds">{s[1]}</div></div></div>)}
          </div>
        </div>
        <div className="card" style={{ padding: '20px 24px', marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 className="pop" style={{ fontSize: 16 }}>Application overview</h3><button className="link-btn" onClick={A.set(() => { S.appTab = 'application'; })}>View Details</button></div>
          <InfoTiles style={{ gridTemplateColumns: 'repeat(3,1fr)' }} />
        </div>
        <div className="card" style={{ padding: '20px 24px', marginTop: 16 }}>
          <h3 className="pop" style={{ fontSize: 16, marginBottom: 8 }}>Verification</h3>
          <div style={{ textAlign: 'center', padding: '16px 10px' }}>
            <div style={{ fontSize: 34, marginBottom: 8 }}>&#128196;</div>
            <b>Waiting on applicant...</b>
            <p style={{ fontSize: '12.5px', color: 'var(--muted)', maxWidth: 430, margin: '6px auto 0' }}>We sent the applicant a request to upload documents. Then, we&rsquo;ll analyze their payroll and employment documents to verify their self-reported income and employment. <a href="#" onClick={stop(() => toast('Help article — not part of the practice copy.'))}>Learn more</a></p>
          </div>
        </div>
        <div className="card" style={{ padding: '20px 24px', marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><h3 className="pop" style={{ fontSize: 16 }}>Screening report</h3>
              <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>Received on 08/13/2026 &nbsp; <span className="verified">&#128737; Identity Verified</span></div>
              <div className="score-num" style={{ fontSize: 30 }}>751</div></div>
            <button className="btn primary" onClick={A.set(() => { S.appTab = 'screening'; })}>View Full Report</button>
          </div>
        </div>
      </div>
      <div>
        <div className="card" style={{ padding: '18px 20px' }}>
          <h3 className="pop" style={{ fontSize: 15, marginBottom: 10 }}>Attachments</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--line)', borderRadius: 6, padding: '9px 12px', fontSize: 13 }}><span>&#128444; image.jpg</span><button className="link-btn" onClick={() => toast('Downloads are disabled in the practice copy.')}>&#8681;</button></div>
        </div>
        <div className="card" style={{ padding: '18px 20px', marginTop: 14 }}>
          <h3 className="pop" style={{ fontSize: 15 }}>Showings <span style={{ fontWeight: 400, fontSize: '10.5px', color: 'var(--muted)', letterSpacing: '.5px' }}>NOT SCHEDULED</span></h3>
          <p style={{ fontSize: '12.5px', color: 'var(--muted)', margin: '6px 0 12px' }}>Renters can schedule showings based on <a href="#" onClick={stop()}>your availability</a>.</p>
          <button className="btn outline sm" onClick={() => toast('Showing invite sent.')}>Invite to Showing</button>
        </div>
      </div>
    </div>
  );
  if (t === 'application') body = (
    <>
      <div style={{ marginTop: 20, fontSize: 13, color: 'var(--body)' }}>Born on November 08, 1989</div>
      <InfoTiles style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 12 }} />
      <h3 className="pop" style={{ fontSize: 18, margin: '26px 0 2px' }}>Addresses <EditBtn /></h3>
      <p style={{ fontSize: 13, color: 'var(--body)' }}>We asked this renter for at least 3 years of rental history.</p>
      <div className="addr-card">
        <div><b style={{ color: 'var(--ink)' }}>Current Address</b><div style={{ marginTop: 6 }}><b>9030 Mill Swamp Rd</b> <span className="badge owned">Owned</span><div style={{ fontSize: '12.5px', color: 'var(--body)' }}>Smithfield, VA 23430</div></div></div>
        <div><b style={{ color: 'var(--ink)' }}>Reason for Moving</b><div style={{ fontStyle: 'italic', color: 'var(--muted)', marginTop: 6 }}>No reason given.</div></div>
      </div>
      <div className="addr-card" style={{ borderLeftColor: 'var(--line-d)' }}>
        <div><b style={{ color: 'var(--ink)' }}>Past Address</b><div style={{ fontStyle: 'italic', color: 'var(--muted)', marginTop: 6 }}>Applicant selected &ldquo;Not applicable.&rdquo;</div></div><div></div>
      </div>
      <h3 className="pop" style={{ fontSize: 18, margin: '26px 0 2px' }}>Income <EditBtn /></h3>
      <p style={{ fontSize: 13, color: 'var(--body)' }}>We asked for 5 years of employment history, if applicable. &nbsp; <b>TOTAL INCOME&nbsp; $5,710.90</b>/month</p>
      <div className="emp-row">
        <div><div className="k">Current employer</div><b style={{ color: 'var(--ink)' }}>Isle of Wight Sheriffs Office</b><div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>Shelter Manager / Animal Control Officer<br />Jun 2022 - Present</div></div>
        <div><div className="k">Reference</div><div style={{ fontSize: 13 }}>Christina K.<br />(757) 555-4794</div></div>
        <div className="amt">$4,010.90<span style={{ fontSize: 11, color: 'var(--muted)' }}>/month</span></div>
      </div>
      <div className="emp-row">
        <div><div className="k">Other income sources</div><b style={{ color: 'var(--ink)' }}>Social Security</b></div><div></div>
        <div className="amt">$1,700.00<span style={{ fontSize: 11, color: 'var(--muted)' }}>/month</span></div>
      </div>
      <div className="emp-row">
        <div><div className="k">Past employer</div><b style={{ color: 'var(--ink)' }}>James River Mechanical</b><div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>Accounts Payable<br />Jan 2019 - Jun 2022</div></div>
        <div><div className="k">Reference</div><div style={{ fontSize: 13 }}>Jamie F.<br />(757) 555-9608</div></div>
        <div className="amt">$3,120.00<span style={{ fontSize: 11, color: 'var(--muted)' }}>/month</span></div>
      </div>
      <h3 className="pop" style={{ fontSize: 18, margin: '26px 0 2px' }}>General Details <EditBtn /></h3>
      <div className="gd-grid">
        <div className="gd-card"><div className="lb">Emergency contact</div><div className="vl">Donna B.</div><div className="s">Relationship: Mother &middot; (757) 555-0687</div></div>
        <div className="gd-card"><div className="lb">Animal</div><div className="vl">Dog &middot; Chihuahua</div><div className="s">8 pounds | 11 years old</div></div>
        <div className="gd-card"><div className="lb">Animal</div><div className="vl">Dog &middot; Jack Russell</div><div className="s">25 pounds | 10 years old</div></div>
        <div className="gd-card"><div className="lb">Animal</div><div className="vl">Dog &middot; French Bulldog</div><div className="s">25 pounds | 1 years old</div></div>
        <div className="gd-card"><div className="lb">Vehicle</div><div className="vl">Kia Telluride</div><div className="s">Black | 2025</div></div>
        <div className="gd-card"><div className="lb">Vehicle</div><div className="vl">Chevrolet 2500</div><div className="s">White IOW Sheriffs Office Lettering | 2019</div></div>
      </div>
      <h3 className="pop" style={{ fontSize: 18, margin: '26px 0 2px' }}>Self-Reported Background <EditBtn /></h3>
      <p style={{ fontSize: 13, color: 'var(--body)' }}>Make sure you verify their responses to these questions with TurboTenant&rsquo;s extensive screening report. You may choose to <a href="#" onClick={stop()}>not ask these background questions</a> on the application if needed.</p>
      <QA rows={BACKGROUND} />
      <h3 className="pop" style={{ fontSize: 18, margin: '26px 0 2px' }}>Other Information and Comments <EditBtn /></h3>
      <p style={{ fontSize: 13, color: 'var(--body)' }}>A few additional questions, including <a href="#" onClick={stop()}>any custom questions you may have added</a>.</p>
      <QA rows={OTHER} />
    </>
  );
  if (t === 'screening') body = (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
        <div><h3 className="pop" style={{ fontSize: 18 }}>Screening Report</h3>
          <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>Received on 08/13/2026 &nbsp; <span className="verified">&#128737; Identity Verified</span></div></div>
        <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--muted)' }}>REPORT PROVIDED BY<br /><b style={{ fontSize: 15, color: '#0A5DA6', fontFamily: "'Poppins',sans-serif" }}>TransUnion&reg;</b></div>
      </div>
      <div className="score-wrap">
        <div className="score-num">751 <span className="badge paid" style={{ verticalAlign: 6 }}>Good</span></div>
        <div className="score-bar"><span className="score-pin" style={{ left: ((751 - 300) / 550) * 100 + '%' }}></span></div>
        <div className="score-scale"><span>300</span><span>850</span></div>
      </div>
      <h4 className="pop" style={{ fontSize: '14.5px', marginBottom: 6 }}>Score Factors &#9432;</h4>
      <ul style={{ fontSize: 13, color: 'var(--body)', paddingLeft: 20, marginBottom: 10 }}>
        <li>Too many serious derogatory items</li>
        <li>Not enough available credit on active or open bankcard accounts</li>
        <li>Revolving account balances are too high in proportion to credit limits</li>
        <li>Too many different phone numbers reported</li>
      </ul>
      <div className="rec-cards">
        {RECORDS.map((c) => <div key={c[1]} className="rec-card"><div className="ic" {...H(c[0])} /><div className="lb">{c[1]}</div><div className="n">{c[2]}</div><div className="s">{c[3]}</div></div>)}
      </div>
      <div className="card" style={{ padding: '18px 22px', marginTop: 8 }}>
        <h4 className="pop" style={{ fontSize: 15, marginBottom: 8 }}>Address History</h4>
        <table className="plain-table">
          <thead><tr><th>Address</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            <tr><td>9030 MILL SWAMP RD, SMITHFIELD, VA 23430</td><td>Current</td><td>10/01/2014</td></tr>
            <tr><td>4574 HOMESTEAD RD, LANEXA, VA 23089</td><td>Past</td><td>11/01/2004</td></tr>
            <tr><td>133 RIVERVIEW DR, SURRY, VA 23883</td><td>Past</td><td>N/A</td></tr>
          </tbody>
        </table>
      </div>
      <div className="card" style={{ padding: '18px 22px', marginTop: 16 }}>
        <h4 className="pop" style={{ fontSize: 15, marginBottom: 8 }}>Tradeline summary</h4>
        <table className="plain-table">
          <thead><tr><th>Credit type</th><th>Count</th><th>High credit</th><th>Credit limit</th><th>Balance</th><th>Past due</th><th>Payment</th><th>%</th></tr></thead>
          <tbody>
            <tr><td>Revolving</td><td>22</td><td>$31,044</td><td>$28,303</td><td>$13,537</td><td>$0</td><td>$523</td><td>52%</td></tr>
            <tr><td>Installment</td><td>6</td><td>$29,000</td><td>&mdash;</td><td>$26,206</td><td>$0</td><td>$548</td><td>&mdash;</td></tr>
            <tr><td>Mortgage</td><td>0</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td><td>$0</td><td>&mdash;</td><td>&mdash;</td></tr>
            <tr><td><b>Total</b></td><td><b>28</b></td><td><b>$60,044</b></td><td><b>$28,300</b></td><td><b>$39,743</b></td><td><b>$0</b></td><td><b>$1,073</b></td><td></td></tr>
          </tbody>
        </table>
        <div style={{ display: 'flex', gap: 34, marginTop: 14, fontSize: 13 }}>
          <div><b style={{ fontSize: 17 }}>28</b><div style={{ color: 'var(--muted)', fontSize: '11.5px' }}>Tradelines</div></div>
          <div><b style={{ fontSize: 17 }}>$39,743</b><div style={{ color: 'var(--muted)', fontSize: '11.5px' }}>Balance Total</div></div>
          <div><b style={{ fontSize: 17 }}>$37,090</b><div style={{ color: 'var(--muted)', fontSize: '11.5px' }}>Total Credit Limit</div></div>
          <div><b style={{ fontSize: 17 }}>$0</b><div style={{ color: 'var(--muted)', fontSize: '11.5px' }}>Total Past Due</div></div>
        </div>
      </div>
      {TRADELINES.map((tl) => (
        <div key={tl[0]} className="tl-card">
          <div className="hd"><span className="nm">{tl[0]}</span><span style={{ fontSize: 12, color: 'var(--muted)' }}>Payment history (48 months)</span></div>
          <div className="tl-grid">
            <div><div className="k">Industry</div>{tl[1]}</div>
            <div><div className="k">Open</div>{tl[2]}</div>
            <div><div className="k">Loan type</div>{tl[3]}</div>
            <div><div className="k">Balance</div>{tl[4]}</div>
            <div><div className="k">Credit limit</div>{tl[5]}</div>
            <div><div className="k">Past due</div>{tl[6]}</div>
            <div><div className="k">Verified</div>{tl[7]}</div>
            <div><div className="k">Account type</div>Individual</div>
          </div>
          <Dots na={tl[8]} />
        </div>))}
      {SECTIONS.map((s) => <div key={s[0]} className="card" style={{ padding: '16px 22px', marginTop: 14 }}><h4 className="pop" style={{ fontSize: '14.5px', marginBottom: 5 }}>{s[0]}</h4><p style={{ fontSize: 13, color: 'var(--body)' }} {...H(s[1])} /></div>)}
    </>
  );
  if (t === 'messages') body = <AppMessages A={A} />;
  return (
    <>
      <button className="link-btn" style={{ marginBottom: 12 }} onClick={A.set(() => { S.appDetail = false; })}>&#8592; All Applicants</button>
      <div className="lead-head">
        <span className="avatar" style={{ background: '#E8843D', width: 62, height: 62, fontSize: 20 }}>JB</span>
        <div>
          <div className="ap-on">Applied on 08/13/2026</div>
          <h1>Jessica Brock <span className="verified" style={{ fontSize: 12 }}>&#128737; VERIFIED</span></h1>
          <div style={{ fontSize: 13, marginTop: 2 }}>23020 Britt Way &nbsp;<button className="link-btn" onClick={edit}>&#9998; EDIT</button></div>
          <div className="contact"><span>&#128222; (757) 555-0859</span><span>&#9993; JESSKA1429@EXAMPLE.COM</span></div>
        </div>
        <div className="rgt"><button className="btn outline" onClick={() => toast('Applicant restored to your active list in the real product.')}>&#10005; Unarchive Applicant</button></div>
      </div>
      <div className="tabs" style={{ marginTop: 14 }}>
        {APP_TABS.map((x) => <button key={x[0]} className={t === x[0] ? 'on' : ''} onClick={A.set(() => { S.appTab = x[0]; })}>{x[1]}</button>)}
      </div>
      {body}
    </>
  );
}

function AppMessages({ A }) {
  const { S, toast } = A;
  const send = () => A.sendAppMsg(document.getElementById('appMsgIn').value.trim());
  return (
    <>
      <div className="msg-wrap" style={{ marginTop: 20, gridTemplateColumns: 'minmax(0,1fr)' }}>
        <div className="conv">
          <div className="conv-body" id="conv-body" style={{ minHeight: 180, maxHeight: 300 }}>
            {(S.appMsgs || []).length
              ? S.appMsgs.map((m, i) => <Fragment key={i}><div className="bubble out">{m}</div><div className="bub-meta">Just now - Sent</div></Fragment>)
              : <div style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No messages with this applicant yet.</div>}
          </div>
          <div className="composer">
            <button className="plus" onClick={() => toast('Quick replies are available from the Messages screen.')}>+</button>
            <input id="appMsgIn" placeholder="Type a message..." onKeyDown={(e) => { if (e.key === 'Enter') send(); }} />
            <button className="send" onClick={send}>SEND</button>
          </div>
        </div>
      </div>
      <div className="act-log" style={{ marginTop: 18, maxWidth: 420 }}>
        <h3 className="pop">Activity Log</h3>
        <div className="yh">Your history with this renter</div>
        <div className="act-entry"><div className="d">08/24/2026 - 03:18 PM</div><div className="t">Status Change - Applicant DENIED and Archived</div></div>
        <div className="act-entry"><div className="d">08/13/2026 - 09:02 AM</div><div className="t">Application submitted &middot; paid by renter</div></div>
      </div>
    </>
  );
}

/* ---------- TENANTS ---------- */
export function Tenants({ A }) {
  const { G, toast } = A;
  const hidden = () => toast('Past and archived tenants are hidden in the practice copy.');
  return (
    <>
      <RenterStrip A={A} active="tenants" />
      <div className="purple-banner"><div className="bolt">&#129309;</div>
        <div><h4 className="pop">Your tenants, managed by our pros</h4><p>Hand off the day-to-day to our team and stay hands-off, from social lease management to placing your next tenant.</p></div>
        <button className="lm" onClick={() => toast('Informational upsell only in the practice copy.')}>LEARN MORE</button><span className="x">&times;</span>
      </div>
      <div className="hd-row"><h2 className="pop" style={{ fontSize: 21 }}>Active Tenants (17)</h2>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="seg-toggle"><button className="on">Active</button><button onClick={hidden}>Past</button><button onClick={hidden}>Archived</button></div>
          <button className="filter-pill" onClick={() => toast('Filters are display-only in the practice copy.')}>&#9881; Show Filters</button>
          <button className="filter-pill" onClick={() => toast('Add-tenant flow is not part of the practice copy.')}>&#8853; Add New</button>
        </div>
      </div>
      <div className="card">
        <table className="tenant-table">
          <thead><tr><th style={{ width: 34 }}><input type="checkbox" title="Select all" /></th><th>Select all (17)</th><th>Contact info</th><th>Lease</th><th>Tenant portal access</th><th style={{ width: 44 }}></th></tr></thead>
          <tbody>
            {G.tenants.map((tn) => (
              <tr key={tn.nm}>
                <td><input type="checkbox" /></td>
                <td className="nm">{tn.nm}</td>
                <td className="ci">{tn.email}<br />{tn.ph}</td>
                <td><a href="#" onClick={stop(() => A.go('leases'))}>{tn.lease}</a></td>
                <td className="ci">{tn.access}</td>
                <td><span className="msg-ic" onClick={() => A.go('messages')}>&#128488;</span></td>
              </tr>))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- INSIGHTS / TRANSACTIONS ---------- */
const FEATURES = [['Portfolio insights', 'Stay on top of income, expenses, and property value with an at-a-glance dashboard built for real estate investors.'],
  ['Detailed financial reports', 'Get ready-made reports like Profit &amp; Loss, Balance Sheet, and Cash Flow — no spreadsheets required.'],
  ['Tax-ready Schedule E', 'Instantly generate your Schedule E for stress-free tax prep.']];

export function Insights({ A }) {
  const { S, toast } = A;
  return (
    <>
      <div className="hd-row"><h1 className="pop">Insights</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn outline" onClick={() => toast('Bank connections are not part of the practice copy.')}>Manage Accounts</button>
          <button className="btn primary" onClick={() => toast('Bank import is not part of the practice copy.')}>Import Transactions</button>
        </div>
      </div>
      <div className="tabs"><button className="on">OVERVIEW</button><button onClick={() => toast('Reports need the Accounting add-on in the real product.')}>REPORTS</button></div>
      <div style={{ position: 'relative', marginTop: 18, minHeight: 460 }}>
        <div className={S.insightsModal ? 'ins-blur' : ''}>
          <div className="card" style={{ padding: '14px 20px', background: '#EDF0F3', display: 'flex', justifyContent: 'space-between' }}><b>&#128337; 26 unbooked transactions</b><span>&times;</span></div>
          <h2 className="pop" style={{ fontSize: 19, margin: '18px 0 10px' }}>Accounting dashboard</h2>
          <div className="card" style={{ padding: '18px 22px' }}>
            <div className="tabs" style={{ borderBottom: 'none', gap: 20 }}><button className="on">REVENUE</button><button>NET OPERATING INCOME</button><button style={{ marginLeft: 'auto' }} className="link-btn">VIEW REPORT</button></div>
            <div style={{ display: 'flex', gap: 20, alignItems: 'baseline', marginTop: 8 }}><b style={{ fontSize: 26, fontFamily: "'Poppins',sans-serif" }}>$5,000</b><span style={{ color: 'var(--muted)' }}>12 mo average</span><b style={{ fontSize: 19, color: 'var(--muted)' }}>$5,500</b><span style={{ color: 'var(--green)' }}>August &#9650;10%</span></div>
            <div className="bars">{[70, 68, 74, 72, 73, 75, 71, 74, 76, 73, 75, 78].map((h, i) => <div key={i} className="b" style={{ height: h + '%' }}></div>)}</div>
          </div>
        </div>
        {S.insightsModal ? (
          <div className="ins-modal">
            <div className="ins-card">
              <div className="calc">&#129518;</div>
              <h3>Unlock your full financial picture with Accounting</h3>
              {FEATURES.map((f) => <div key={f[0]} className="ins-feat"><span className="ck">&#10003;</span><div><b>{f[0]}</b><p {...H(f[1])} /></div></div>)}
              <div style={{ textAlign: 'center', marginTop: 18 }}><button className="btn primary" onClick={() => { S.insightsModal = false; A.render(); toast('Accounting add-on unlocked for the practice copy.'); }}>Learn More</button></div>
            </div>
          </div>) : null}
      </div>
    </>
  );
}

export function Transactions({ A }) {
  const { toast } = A;
  return (
    <>
      <div className="hd-row"><h1 className="pop">Transactions</h1><button className="btn primary" onClick={() => toast('Bank import is not part of the practice copy.')}>Import Transactions</button></div>
      <div className="card" style={{ padding: '14px 20px', background: '#EDF0F3', display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><b>&#128337; 26 unbooked transactions</b></div>
      <div className="card empty-wrap">
        <div style={{ fontSize: 40, marginBottom: 10 }}>&#128179;</div>
        <div className="big">Connect a bank to book transactions</div>
        <p>Transactions from your connected accounts land here so you can book them to properties and categories. Part of the Accounting add-on in the real product.</p>
        <button className="btn outline" onClick={() => A.go('insights')}>See Accounting Overview</button>
      </div>
    </>
  );
}
