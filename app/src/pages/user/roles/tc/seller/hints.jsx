/* ══════════════════════════════════════════════════════════
   The task hints of the case (renderTaskHintsInPanel and its wrapper of
   wfToggleHintPanel): "Ask Ben" shows the three levels of the first task
   of the case on screen.
   ══════════════════════════════════════════════════════════ */
import { H, cx } from '../../engine.jsx';
import { useHintTiers } from '../Layers.jsx';
import { TASK_HINTS } from './data.js';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function SellerTaskHint({ E, A, taskId }) {
  const h = TASK_HINTS[taskId];
  const m = E.g.WF_HINT_MENTOR || { initials: 'BB', name: 'Ben Belack', role: 'Listing Agent' };
  const [st, reveal] = useHintTiers();
  const tiers = [
    { badge: 'Nivel 1', cls: 'nudge', label: 'El Objetivo', html: '<p>' + esc(h.l1) + '</p>' },
    { badge: 'Nivel 2', cls: 'guidance', label: 'Dónde Buscar', html: '<p>' + esc(h.l2) + '</p>' },
    { badge: 'Nivel 3', cls: 'answer', label: 'Datos Clave', html: h.l3 }
  ];
  return (
    <>
      <div className="wf-hint-panel-header">
        <div className="wf-hint-panel-avatar" dangerouslySetInnerHTML={H(m.initials)} />
        <div>
          <div className="wf-hint-panel-name" dangerouslySetInnerHTML={H(m.name)} />
          <div className="wf-hint-panel-role">{h.title}</div>
        </div>
        <button type="button" className="wf-hint-panel-close" onClick={() => A.wfCloseHintPanel()} aria-label="Close">&times;</button>
      </div>
      <div id="wf-hint-tiers">
        {tiers.map((t, i) => (
          <div key={i} className="wf-hint-tier">
            <button type="button" className={cx('wf-hint-tier-btn', st.used.includes(i) && 'used')} id={'wf-hint-btn-' + i} onClick={() => reveal(i)}>
              <span className={'wf-hint-tier-badge ' + t.cls}>{t.badge}</span>
              <span>{t.label}</span>
            </button>
            <div className={cx('wf-hint-content', st.show.includes(i) && 'show')} id={'wf-hint-content-' + i} dangerouslySetInnerHTML={H(t.html)} />
          </div>
        ))}
      </div>
    </>
  );
}

/* the wrapper of wfToggleHintPanel (A.wfToggleHintPanel closes an open panel first) */
export function taskHint(E, A) {
  const keys = Object.keys(TASK_HINTS);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const target = document.getElementById('wf-' + k + '-body') || document.getElementById(k);
    if (target && target.offsetParent !== null) {
      A.wfCustomHint(SellerTaskHint, { taskId: k });
      A.wfOpenHintPanel();
      return true;
    }
  }
  return false;
}
