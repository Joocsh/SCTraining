/* ══════════════════════════════════════════════════════════
   Study guide (was study-guide.html): what each role's Deadline Quiz is
   built on. One role at a time; #tc, #lc… in the address opens that one.
   ══════════════════════════════════════════════════════════ */
import { useLayoutEffect, useState } from 'react';
import GuidePage from '../guides/parts.jsx';
import * as gen from './study-guide.gen.jsx';
import css from './study-guide.css?raw';
import { ROLES } from './study-roles.js';

export default function StudyGuide() {
  const [key, setKey] = useState(() => { const h = window.location.hash.replace('#', ''); return ROLES.some((r) => r.key === h) ? h : ROLES[0].key; });
  const [tick, setTick] = useState(0);
  const show = (k) => { setKey(k); setTick((t) => t + 1); };
  /* as before: the role goes into the address, and the page back to the top */
  useLayoutEffect(() => {
    window.history.replaceState(null, '', '#' + key);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key, tick]);

  const slots = {
    'sg-tabs': { children: ROLES.map((r) => (
      <button key={r.key} type="button" className={'sg-tab' + (r.key === key ? ' active' : '')} style={{ '--role-accent': r.accent }} onClick={() => show(r.key)}>{r.label}</button>
    )) },
    'sg-content': { children: ROLES.map((r) => (
      <section key={r.key} className={'sg-role-section' + (r.key === key ? ' active' : '')} id={'sg-role-' + r.key} style={{ '--role-accent': r.accent }}>
        <p className="sg-role-kicker">{r.label}</p>
        <h2 className="sg-role-title">Study guide</h2>
        <p className="sg-role-intro" dangerouslySetInnerHTML={{ __html: r.intro }}></p>
        <p className="sg-role-link"><a href={r.href} style={{ color: r.accent }}>Go take this role's Deadline Quiz &rarr;</a></p>
        {r.topics.map((t, i) => (
          <div key={i} className="sg-topic">
            <h3 className="sg-topic-h">{t.h}</h3>
            <div className="sg-topic-body" dangerouslySetInnerHTML={{ __html: t.body }}></div>
          </div>
        ))}
      </section>
    )) }
  };
  return <GuidePage gen={gen} css={css} slots={slots} />;
}
