/* ══════════════════════════════════════════════════════════
   The pieces the case's steps are made of (tc-ca-seller-case.js): card,
   timeline, form, picker, when, banner, deck, compose (the email form
   drawn in Mail), replyPick, the contact suggestions under To / CC and
   the Los Angeles County assessor search. Each returns what the plain
   helper's HTML string drew; the parts that change keep their state in
   C.u(…) (see core.js).
   ══════════════════════════════════════════════════════════ */
import { Fragment, createElement } from 'react';
import { H } from '../../engine.jsx';
import { tcCaseFieldProps, tcCaseFieldValue } from '../actions.js';
import { APN_PARCELS, DOCS, toDate } from './data.js';

export const cat = (...parts) => createElement(Fragment, null, ...parts);
const Part = ({ children }) => children;

export function widgets(C) {
  const { g, run } = C;

  C.card = (title, sub, body, type) => (
    <div className="mh-card" data-type={type || undefined}>
      <h4 dangerouslySetInnerHTML={H(title)} />
      {sub ? <p className="mh-sub" dangerouslySetInnerHTML={H(sub)} /> : null}
      {body}
    </div>
  );
  C.timeline = (items) => (
    <ul className="mh-tl">
      {items.map((i, k) => <li key={k}><span className="d" dangerouslySetInnerHTML={H(i[0])} /><span className="t" dangerouslySetInnerHTML={H(i[1])} /></li>)}
    </ul>
  );

  /* ── fill-in forms ── */
  C.form = (id, title, sub, rows, opts) => {
    opts = opts || {};
    C.FORMS[id] = rows;
    const u = C.u('form:' + id, () => {
      const st = run();
      return { vals: (st['v_' + id] || []).slice(), res: st['r_' + id], show: !!st['s_' + id] };
    });
    const res = u.res;
    /* even columns: 3-5 fields sit on one line, 6 as 3 + 3, 7-8 as 4 + 4 */
    const n = rows.length;
    const cols = n <= 5 ? n : (n === 6 ? 3 : 4);
    const body = (
      <>
        <div className={'mh-rows' + (opts.one ? ' one' : ' tc-cols')} style={{ '--mh-cols': cols }}>
          {rows.map((r, i) => {
            const v = u.vals[i] !== undefined ? u.vals[i] : '';
            return (
              <div key={i} className={'mh-row' + (res ? (res[i] ? ' ok' : ' no') : '')} id={id + '-row' + i}>
                <label htmlFor={id + '-' + i} dangerouslySetInnerHTML={H(r.label + (r.hint ? ' <em>' + r.hint + '</em>' : ''))} />
                {r.kind === 'select'
                  ? (
                    <select id={id + '-' + i} defaultValue={r.options.some((o) => o[0] === v) ? v : ''} onChange={(e) => g.caNewSave(id, i, e.target.value)}>
                      <option value="">Choose</option>
                      {r.options.map((o) => <option key={o[0]} value={o[0]} dangerouslySetInnerHTML={H(o[1])} />)}
                    </select>
                  )
                  : <input {...tcCaseFieldProps(r)} id={id + '-' + i} defaultValue={tcCaseFieldValue(r, r.kind === 'date' ? toDate(v) : v)} placeholder={r.ph || ''} onInput={(e) => g.caNewSave(id, i, e.target.value)} />}
                <span className={'mh-ans' + (u.show ? ' show' : '')} dangerouslySetInnerHTML={H('File says: ' + r.show)} />
              </div>
            );
          })}
        </div>
        <div className="mh-actions">
          <button className="mh-btn mh-btn-ghost tc-assist" onClick={() => g.caNewAutoFill(id)}>Auto-fill</button>
          <span className={'mh-result' + (res ? (res.indexOf(false) > -1 ? ' bad' : ' good') : '')} id={id + '-res'}>{C.resultText(rows, res)}</span>
          <button className="mh-link" id={id + '-show'} style={res && res.indexOf(false) > -1 ? undefined : { display: 'none' }} onClick={() => g.caNewShow(id)}>Show what the file says</button>
        </div>
      </>
    );
    return C.card(title, sub, body, 'form');
  };

  /* ── chip pickers ── */
  const pickerInner = (id) => {
    const p = C.PICKS[id], st = run();
    const on = st['p_' + id] || [];
    const done = st['pd_' + id];
    const right = done && p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
    return (
      <>
        <div className={'mh-chips' + (done ? ' locked' : '')}>
          {p.items.map((it, i) => {
            const sel = on.indexOf(i) > -1;
            return (
              <button key={i} type="button" className={'mh-chip' + (sel ? ' on' : '') + (done ? ((sel === it.ok) ? ' ok' : ' no') : '')} onClick={() => g.caNewToggle(id, i)}>
                <i></i><span dangerouslySetInnerHTML={H(it.t + (it.sub ? '<small>' + it.sub + '</small>' : ''))} />
              </button>
            );
          })}
        </div>
        {done
          ? (
            <>
              <div className={'lc-fb show ' + (right ? 'good' : 'bad')} style={{ marginTop: '12px' }} dangerouslySetInnerHTML={H('<strong>' + (right ? 'Exactly right.' : 'Green is right, red was picked wrong or missed.') + '</strong> ' + p.fb)} />
              {!right ? (
                <div className="mh-actions" style={{ marginTop: '12px' }}>
                  <button className="mh-btn" onClick={() => g.caNewRetryPick(id)}>&#8635; Try again</button>
                  <button className="mh-btn mh-btn-ghost tc-assist" onClick={() => g.caNewAutoPick(id)}>&#9889; Auto-fill</button>
                </div>
              ) : null}
            </>
          )
          : <div className="mh-actions"><button className="mh-btn mh-btn-ghost tc-assist" onClick={() => g.caNewAutoPick(id)}>Auto-fill</button></div>}
      </>
    );
  };
  C.picker = (id, title, sub, items, fb) => {
    C.PICKS[id] = { items, fb };
    const u = C.u('pick:' + id, () => ({ inner: pickerInner(id) }));
    return C.card(title, sub, <div id={id}><Part key={u._n}>{u.inner}</Part></div>, 'picker');
  };

  /* ── a block shown once its condition holds (caNewRefresh shows it) ── */
  C.when = (key, fn, html, display) => {
    C.BC_IF[key] = fn;
    const u = C.u('if:' + key, () => ({ on: !!fn(), enter: false }));
    return (
      <div data-bc-if={key} data-bc-display={display || undefined} className={u.enter ? 'wf-phase-enter' : undefined} style={{ display: u.on ? (display || 'block') : 'none' }}>{html}</div>
    );
  };
  C.banner = (key, fn, text) => C.when(key, fn, (
    <div className="wf-reply-footer-banner" style={{ display: 'flex', marginTop: '14px' }}><span className="wf-reply-footer-icon">&#10004;</span><span dangerouslySetInnerHTML={H(text)} /></div>
  ));

  /* ── the sub-step deck of a step ── */
  C.deck = (n, subs, contLabel) => {
    C.SUBS[n] = subs;
    const u = C.u('deck:' + n, () => {
      const cur = Math.min(C.subCur(n), subs.length - 1);
      return {
        pills: subs.map((s, i) => C.subPillState(n, i, cur)),
        disp: subs.map((s, i) => i === cur),
        enter: subs.map(() => false),
        err: subs.map(() => ''),
        errOn: subs.map(() => false),
        nextHidden: subs.map((s, i) => !!(s.app && !C.subOk(n, i)))
      };
    });
    return (
      <>
        <div className="wf-substepper" id={'bc-s' + n + '-tracker'}>
          {subs.map((s, i) => (
            <button key={i} type="button" className={'wf-substep-pill wf-pt-item ' + u.pills[i]} id={'bc-s' + n + '-pill-' + i} onClick={() => g.caNewGoSub(n, i)}>
              <span className="substep-num">{i + 1}</span><span dangerouslySetInnerHTML={H(s.label)} />
            </button>
          ))}
        </div>
        {subs.map((s, i) => {
          const last = i === subs.length - 1;
          const nextId = 'bc-s' + n + '-p' + i + '-next';
          const nextStyle = u.nextHidden[i] ? { display: 'none' } : undefined;
          return (
            <div key={i} className={'wf-phase' + (u.enter[i] ? ' wf-phase-enter' : '')} id={'bc-s' + n + '-p' + i} style={{ display: u.disp[i] ? 'block' : 'none' }}>
              {s.body}
              <div id={'bc-s' + n + '-p' + i + '-err'} className="wf-slide-err" style={{ display: u.errOn[i] ? 'block' : 'none', marginTop: '14px' }} dangerouslySetInnerHTML={H(u.err[i])} />
              <div className="wf-deck-nav">
                {i > 0 ? <button type="button" className="wf-deck-prev" onClick={() => g.caNewGoSub(n, i - 1)} dangerouslySetInnerHTML={H('&larr; ' + subs[i - 1].label)} /> : <span></span>}
                {last
                  ? (contLabel ? <button type="button" className="wf-nav-btn primary" id={nextId} style={nextStyle} onClick={() => g.caNewFinishStep(n)} dangerouslySetInnerHTML={H(contLabel + ' &rarr;')} /> : null)
                  : <button type="button" className="wf-deck-next" id={nextId} style={nextStyle} onClick={() => g.caNewGoSub(n, i + 1)} dangerouslySetInnerHTML={H('Next: ' + subs[i + 1].label + ' &rarr;')} />}
              </div>
            </div>
          );
        })}
      </>
    );
  };

  /* ── the email form (compose(o)): registered by its step, drawn in Mail ── */
  C.COMPOSE_O = {};
  C.compose = (o) => {
    if (o.ans) C.COMPOSE_ANS[o.key] = o.ans;
    C.COMPOSE_META[o.key] = { to: o.to || '', cc: o.cc || '', subj: o.subj || '' };
    C.COMPOSE_RULES[o.key] = o.rules || {};
    if (o.choices) {
      /* same fixed shuffle as decision(): the right template is not always first */
      let k = 0;
      for (let c = 0; c < o.key.length; c++) k += o.key.charCodeAt(c);
      k = k % o.choices.length;
      o.choices = o.choices.slice(k).concat(o.choices.slice(0, k));
    }
    C.COMPOSE_CHOICES[o.key] = o.choices || null;
    C.COMPOSE_O[o.key] = o;
  };
  C.composeForm = (key) => <ComposeForm C={C} k={key} />;
  C.replyPick = (o) => {
    C.compose({ key: o.key, prompt: o.prompt, to: o.to, cc: o.cc || '', subj: o.subj, inst: o.inst, rules: o.rules, choices: o.choices, ans: o.ans });
    return cat(C.mailTask(o.key, o.title, o.sub || 'Reply in Mail. Pick the template that fits your role, complete the part in [brackets] and send it.', o.sentId), C.inbox(o.replyId));
  };

  /* ── the Los Angeles County assessor search ── */
  const apnResults = () => {
    const q = String(run()['apn_q'] || '').trim();
    if (!q) return <div className="tc-apn-empty">Enter a street address and press Search.</div>;
    if (q.toLowerCase().indexOf('hollywood') === -1) return <div className="tc-apn-empty">{'No parcels found for “' + q + '”. Check the street name and try again.'}</div>;
    const sel = run()['apn_sel'];
    const p = C.apnPicked();
    return (
      <>
        <div className="tc-apn-count">{APN_PARCELS.length + ' parcels match “' + q + '”. Select the one for your property.'}</div>
        <table className="tc-apn-table"><thead><tr><th>Situs address</th><th>APN</th><th>Owner of record</th><th></th></tr></thead><tbody>
          {APN_PARCELS.map((pp, i) => (
            <tr key={i} className={i === sel ? 'on' : ''}><td>{pp.addr}</td><td className="tc-apn-num">{pp.apn}</td><td>{pp.owner}</td>
              <td><button type="button" className="tc-apn-pick" onClick={() => g.caNewApnPick(i)}>{i === sel ? 'Selected' : 'Select'}</button></td></tr>
          ))}
        </tbody></table>
        {p ? (
          <div className="tc-apn-detail"><div className="tc-apn-detail-title">Parcel record</div><dl>
            <dt>APN</dt><dd className="tc-apn-num">{p.apn}</dd>
            <dt>Situs address</dt><dd>{p.addr}</dd>
            <dt>Owner of record</dt><dd>{p.owner}</dd>
            <dt>Jurisdiction</dt><dd>{p.city}</dd>
            <dt>Use</dt><dd>{p.use}</dd>
            <dt>Year built</dt><dd>{p.built}</dd></dl></div>
        ) : null}
      </>
    );
  };
  C.apnCard = () => {
    const card = C.u('apncard', () => ({ q: run()['apn_q'] || '' }));
    const u = C.u('apn', () => ({ inner: apnResults() }));
    return (
      <div className="mh-card tc-apn-card" data-type="form">
        <h4>Look up the parcel</h4>
        <p className="mh-sub">Ben did not send the Assessor&rsquo;s Parcel Number. Search the county records, select the parcel that matches the exact address, and use its record to open the listing file.</p>
        <div className="tc-apn-tool">
          <div className="tc-apn-bar"><span className="tc-apn-seal">LA</span><span><strong>Los Angeles County Assessor</strong> &middot; Property Search</span></div>
          <div className="tc-apn-search">
            <input type="text" id="hs-apn-q" placeholder="Street address, e.g. 123 Main St" defaultValue={card.q} onKeyDown={(e) => { if (e.key === 'Enter') g.caNewApnSearch(); }} />
            <button type="button" className="mh-btn" onClick={() => g.caNewApnSearch()}>Search</button>
            <button type="button" className="mh-btn mh-btn-ghost tc-assist" onClick={() => g.caNewApnAutoFill()}>Auto-fill</button>
          </div>
          <div className="tc-apn-results" id="hs-apn-results"><Part key={u._n}>{u.inner}</Part></div>
        </div>
      </div>
    );
  };
}

/* the compose form inside the Mail window (COMPOSE_HTML[key]) */
function ComposeForm({ C, k }) {
  const g = C.g, o = C.COMPOSE_O[k];
  const ui = C.composeUi(k) || { status: '', statusN: 0, btnHidden: false };
  const field = (name, label, ph) => (
    <div className="wf-compose-field wf-compose-field-interactive">
      <span className="wf-compose-lbl">{label}</span>
      <input type="text" id={'wf-' + k + '-' + name} className="wf-compose-input-interactive" placeholder={ph} autoComplete="off"
        onInput={() => g.caNewFilterContacts(k, name)} onFocus={() => g.caNewShowContacts(k, name)} onBlur={() => g.caNewHideContacts(k, name)} />
      <div id={'wf-' + k + '-' + name + '-suggestions'} className="wf-contact-dropdown" style={{ display: 'none' }}></div>
    </div>
  );
  const opts = { textareaId: 'wf-' + k + '-body', statusElId: 'wf-' + k + '-body-status', btnId: 'wf-' + k + '-body-btn', role: 'tc', scenarioId: o.scenario || o.key, scenarioPrompt: String(o.prompt || ''), maxScore: 5 };
  return (
    <div className="wf-compose">
      <div className="wf-compose-topbar">
        <div className="wf-compose-tab"><span className="wf-compose-dot"></span> New Message &middot; Draft</div>
        <div className="wf-compose-audit-badge"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg> Transaction file audit trail</div>
      </div>
      <div className="wf-compose-header">
        {field('to', 'To:', 'Type a name or email…')}
        {field('cc', 'CC:', 'Optional…')}
        <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span><input type="text" id={'wf-' + k + '-subj'} className="wf-compose-input-interactive" defaultValue="" placeholder="Property or client and the purpose of the email" /></div>
      </div>
      {o.attach ? (
        <div className="mh-attach">
          <div className="mh-attach-lbl">{'Attachments (' + o.attach.length + '):'}</div>
          {/* attachments are real documents: each chip opens its PDF */}
          {o.attach.map((a) => (DOCS[a]
            ? <button key={a} type="button" className="mh-attach-chip is-doc" onClick={() => g.caNewOpen(a)} title={'Open ' + DOCS[a][1]} dangerouslySetInnerHTML={H('&#128206; ' + DOCS[a][1])} />
            : <span key={a} className="mh-attach-chip" dangerouslySetInnerHTML={H('&#128206; ' + a)} />))}
        </div>
      ) : null}
      <div className="wf-compose-body">
        {o.inst ? <div className="wf-compose-prompt-hint" dangerouslySetInnerHTML={H('<strong>TC Task:</strong> ' + o.inst)} /> : null}
        {o.choices ? (
          <div className="tc-draft-pick">
            <label className="tc-draft-pick-title" htmlFor={'wf-' + k + '-tpl'}>Choose a response approach</label>
            <select id={'wf-' + k + '-tpl'} className="tc-draft-select" defaultValue="" onChange={(e) => g.caNewPickDraft(k, e.target.selectedIndex - 1)}>
              <option value="" disabled>Select a template&hellip;</option>
              {o.choices.map((c, i) => <option key={i} value={String(i)}>{c.label}</option>)}
            </select>
          </div>
        ) : null}
        <textarea id={'wf-' + k + '-body'} placeholder={o.choices ? 'Select a template above, then complete the parts in [brackets]…' : 'Write your email here…'}></textarea>
        <div className="wf-compose-actions">
          <button type="button" className="wf-compose-submit" id={'wf-' + k + '-body-btn'} style={ui.btnHidden ? { display: 'none' } : undefined} onClick={() => g.caNewSubmitCompose(k, opts)}>Send &amp; Submit for Grading &rarr;</button>
          <button type="button" className="wf-compose-autofill tc-assist" onClick={() => g.caNewAutoCompose(k)}>&#9889; Load TC Standard Draft</button>
        </div>
        <div id={'wf-' + k + '-body-status'} className="small" style={{ marginTop: '8px' }} key={'s' + ui.statusN} dangerouslySetInnerHTML={H(ui.status)} />
      </div>
    </div>
  );
}

/* the contact suggestions under To / CC (one per install, appended to <body> the first time) */
export function ContactDrop({ C }) {
  const d = C.drop, g = C.g;
  return (
    <div className="wf-contact-dropdown" style={{ display: d.display, top: d.top || undefined, left: d.left || undefined, width: d.width || undefined }}>
      <Part key={d.v}>
        {d.empty
          ? <div style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--v-muted)' }}>No matching contacts</div>
          : (d.items || []).map((c) => (
            <div key={c.key} className="wf-contact-option" onMouseDown={() => g.caNewSelectContact(c.ckey, c.field, c.name, c.email)}>
              <div className="wf-contact-opt-avatar" dangerouslySetInnerHTML={H(c.initials)} />
              <div className="wf-contact-opt-info">
                <div className="wf-contact-opt-name">{c.name + ' '}<span className="wf-contact-opt-role">{'(' + c.role + ')'}</span></div>
                <div className="wf-contact-opt-email">{c.email}</div>
              </div>
            </div>
          ))}
      </Part>
    </div>
  );
}
