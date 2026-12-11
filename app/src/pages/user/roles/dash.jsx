/* ══════════════════════════════════════════════════════════
   The dashboard the CFO, Property Manager and Lead Manager simulations
   share under the shell: the hero, the progress block with its ledger
   (loadProgress / resetProgress of each page), the mode cards and their
   inline styles, and the email compose box of a case step.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from 'react';
import { cx } from './engine.jsx';

export const DASH_CSS = `
  .rd-modes-grid{align-items:stretch}
  .rd-mode-card{
    opacity:0;transform:translateY(10px);animation:rdxIn .45s ease forwards;
    transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;
  }
  .rd-mode-card:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(10,38,71,.1);border-color:rgba(23,195,212,.4)}
  .rd-mode-card:nth-child(1){animation-delay:.04s}
  .rd-mode-card:nth-child(2){animation-delay:.1s}
  .rd-mode-card:nth-child(3){animation-delay:.16s}
  .rd-mode-card:nth-child(4){animation-delay:.22s}
  @keyframes rdxIn{to{opacity:1;transform:none}}
  @media (prefers-reduced-motion: reduce){.rd-mode-card{animation:none;opacity:1;transform:none}}

  .rd-mode-card.rdx-featured{grid-column:1 / -1;border-color:rgba(23,195,212,.35);background:linear-gradient(180deg,#fff, #f8fdfe)}
  .rdx-ordinal{font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--v-cyan-d,#0fa6b6)}

  .rdx-ledger{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:14px}
  .rdx-ledger-item{font-size:12.5px;color:var(--muted);display:flex;align-items:center;gap:6px}
  .rdx-ledger-item b{color:var(--navy,#0a2647);font-variant-numeric:tabular-nums}
`;

export const DASH_MODES = [{ id: 'sim', total: 1, name: 'Case Simulator' }, { id: 'prompt', total: 8, name: 'Prompt Practice' }, { id: 'quiz', total: 6, name: 'Deadline Quiz' }];

export function Hero({ title, desc }) {
  return (
    <section className="rd-hero">
      <div className="orb orb-1" aria-hidden="true"></div>
      <div className="orb orb-2" aria-hidden="true"></div>
      <div className="orb orb-3" aria-hidden="true"></div>
      <div className="orb orb-4" aria-hidden="true"></div>
      <div className="orb orb-5" aria-hidden="true"></div>
      <div className="rd-hero-inner">
        <a className="rd-back" href="../index.html#simulations">All Roles</a>
        <h1>{title}</h1>
        <p className="rd-hero-desc">{desc}</p>
      </div>
    </section>
  );
}

function readProgress(role, modes) {
  let sum = 0, max = 0;
  const vals = {};
  modes.forEach((m) => { const v = parseInt(localStorage.getItem('sc_' + role + '_' + m.id) || '0', 10); vals[m.id] = v; sum += v; max += m.total; });
  return { pct: max > 0 ? Math.round(sum / max * 100) : 0, vals };
}
export function Stats({ role, modes = DASH_MODES }) {
  const [p, setP] = useState(() => readProgress(role, modes));
  const [bar, setBar] = useState(null);
  const t = useRef(null);
  const load = () => { const r = readProgress(role, modes); setP(r); clearTimeout(t.current); t.current = setTimeout(() => setBar(r.pct), 200); };
  useEffect(() => { t.current = setTimeout(() => setBar(p.pct), 200); return () => clearTimeout(t.current); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const reset = () => {
    if (!window.confirm('Reset all progress for this role?')) return;
    modes.forEach((m) => localStorage.removeItem('sc_' + role + '_' + m.id));
    load();
  };
  return (
    <section className="rd-stats-section">
      <div className="rd-stats-inner">
        <div className="rd-stats-overall">
          <div className="rd-stats-meta">
            <span className="rd-stats-label">Your overall progress</span>
            <span className="rd-stats-pct" id="overall-pct-num">{p.pct}% Completed</span>
          </div>
          <div className="rd-stats-track">
            <div className="rd-stats-fill" id="overall-bar-fill" style={bar === null ? undefined : { width: bar + '%' }}></div>
          </div>
          <div className="rdx-ledger">
            {modes.map((m) => <span key={m.id} className="rdx-ledger-item">{m.name} <b id={'rdx-' + m.id}>{p.vals[m.id]}/{m.total}</b></span>)}
          </div>
          <div className="rd-stats-footer">
            <button className="rd-reset-btn" onClick={reset}>Reset progress</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export const ModeIcon = ({ children }) => <div className="rd-mode-icon-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</svg></div>;
export const MODE_ICONS = {
  sim: <><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><line x1="12" y1="7.5" x2="12" y2="12.5" /><line x1="10.5" y1="13.8" x2="6" y2="16.7" /><line x1="13.5" y1="13.8" x2="18" y2="16.7" /></>,
  prompt: <><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" /></>,
  quiz: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>
};

/* a mode card; href: a link to its own page instead of a panel */
export function Mode({ A, n, icon, name, desc, count, cta, panel, href, featured }) {
  return (
    <div className={cx('rd-mode-card', featured && 'rdx-featured')}>
      <div className="rd-mode-top">
        <ModeIcon>{icon}</ModeIcon>
        <span className="rdx-ordinal">Module 0{n}</span>
      </div>
      <div className="rd-mode-name">{name}</div>
      <p className="rd-mode-desc">{desc}</p>
      <div className="rd-mode-footer">
        <span className="rd-mode-count">{count}</span>
        {href
          ? <a className="rd-mode-cta" href={href}>{cta} &rarr;</a>
          : <a className="rd-mode-cta" href="#" onClick={(e) => { e.preventDefault(); A.openPanel(panel); }}>{cta} &rarr;</a>}
      </div>
    </div>
  );
}

export function ResourcesCard({ A }) {
  return (
    <div className={cx('rd-mode-card rd-mode-resources', A.isOpen('resources') && 'open')} onClick={A.toggleResources} role="button" tabIndex="0">
      <ModeIcon><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></ModeIcon>
      <div className="rd-res-body">
        <div className="rd-mode-name">Resources</div>
        <p className="rd-mode-desc">Prompt library and role playbooks. Study before practicing or keep open during your sessions.</p>
      </div>
      <span className="rd-mode-cta">View Prompts <svg className="res-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6" /></svg></span>
    </div>
  );
}

export function ModesSection({ sub, children }) {
  return (
    <section className="rd-modes-section" id="practice">
      <div className="rd-modes-inner">
        <div className="rd-section-header">
          <p className="rd-eyebrow">Practice Modes</p>
          <h2 className="rd-section-title">Choose your training</h2>
          <p className="rd-section-sub">{sub}</p>
        </div>
        <div className="rd-modes-grid">{children}</div>
      </div>
    </section>
  );
}

/* the email box of a case step: To (read-only), Subject, and the body */
export function Compose({ to, subjId, subj, children }) {
  return (
    <div className="wf-compose">
      <div className="wf-compose-header">
        <div className="wf-compose-field">
          <span className="wf-compose-lbl">To:</span>{' '}
          <input type="text" defaultValue={to} readOnly />
        </div>
        <div className="wf-compose-field">
          <span className="wf-compose-lbl">Subject:</span>{' '}
          <input type="text" id={subjId} defaultValue={subj} />
        </div>
      </div>
      <div className="wf-compose-body">{children}</div>
    </div>
  );
}
