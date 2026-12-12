/* ══════════════════════════════════════════════════════════
   California buyer case: a step as tc-ca-new-case.js wrote it (step(), the
   left panel, the sub-step deck, email slots and task cards, forms, chip
   pickers, conditional blocks, cards). Each part draws the view model its
   node holds; the case's handlers change the model where the plain file
   changed the page, then redraw.
   ══════════════════════════════════════════════════════════ */
import { Fragment, useLayoutEffect, useRef } from 'react';
import { H } from '../../engine.jsx';
import { decode } from '../parts.jsx';
import { tcCaseFieldProps, tcCaseFieldValue } from '../actions.js';
import { DOCS } from './data.js';
import { CARDS } from './mails1.jsx';
import { ZfApp, SsApp, Apn } from './appview.jsx';

export const TC_ADDR = 'maria.rodriguez@theagencyre.com';
export const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── icons (the plain file's ICON_* strings) ── */
const P = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };
export const ICON = {
  DOC: <svg viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
  CAL: <svg viewBox="0 0 24 24" {...P} strokeWidth="2.2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>,
  ALERT: <svg viewBox="0 0 24 24" {...P} strokeWidth="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  MAIL: <svg viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /><polyline points="22 6 12 13 2 6" /></svg>,
  INBOX: <svg viewBox="0 0 24 24" {...P} strokeWidth="2"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>,
  SENT: <svg viewBox="0 0 24 24" {...P} strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>,
  REPLY: <svg viewBox="0 0 24 24" {...P} strokeWidth="2.2"><polyline points="9 17 4 12 9 7" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" /></svg>,
  SPLIT: <svg viewBox="0 0 24 24" {...P} strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="14" y1="3" x2="14" y2="21" /></svg>,
  CHECK: <svg viewBox="0 0 24 24" {...P} strokeWidth="2.6"><polyline points="20 6 9 17 4 12" /></svg>,
  PEN: <svg viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>,
  LOCK: <svg viewBox="0 0 24 24" width="12" height="12" {...P} strokeWidth="2.4"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  COLLAPSE: <svg className="tc-ico-collapse" width="18" height="18" viewBox="0 0 24 24" {...P} strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><polyline points="16 15 13 12 16 9"></polyline></svg>,
  EXPAND: <svg className="tc-ico-expand" width="18" height="18" viewBox="0 0 24 24" {...P} strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><polyline points="13 9 16 12 13 15"></polyline></svg>,
  R_INBOX: <svg width="18" height="18" viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path><polyline points="22 6 12 13 2 6"></polyline></svg>,
  R_FACTS: <svg width="18" height="18" viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1"></rect><line x1="8" y1="11" x2="16" y2="11"></line><line x1="8" y1="15" x2="14" y2="15"></line></svg>,
  R_CONTACTS: <svg width="18" height="18" viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
  R_DOCS: <svg width="18" height="18" viewBox="0 0 24 24" {...P} strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
};

/* restart a CSS animation class each time `n` grows (remove, reflow, add) */
export function useFlash(ref, cls, n) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !n) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }, [n]);
}

/* ── an email card (caNewMailCard) or an email without one (tcMailGenericHtml) ── */
export function MailContent({ X, c }) {
  if (!c) return null;
  if (c.generic) {
    return (
      <div className="wf-email tc-mail-generic">
        <div className="wf-email-header">
          <div className="wf-email-subject-bar"><h3 className="wf-email-subject">{c.subject}</h3></div>
          <div className="wf-email-sender-profile">
            <div className="wf-email-avatar-wrap"><div className="wf-email-avatar" style={{ background: c.bg }}>{c.initials}</div></div>
            <div className="wf-email-sender-info">
              <div className="wf-email-sender-line">
                <span className="wf-email-sender-name">{c.sender}</span>
                {c.addr ? <span className="wf-email-sender-addr" dangerouslySetInnerHTML={H('&lt;' + c.addr + '&gt;')} /> : null}
              </div>
              {c.sent
                ? (c.to ? <div className="wf-email-recipient-line"><span>{'To: ' + c.to + (c.cc ? ' · CC: ' + c.cc : '')}</span></div> : null)
                : <div className="wf-email-recipient-line"><span dangerouslySetInnerHTML={H('To: <strong>Maria Rodriguez</strong> &lt;' + TC_ADDR + '&gt;')} /></div>}
            </div>
          </div>
        </div>
        <div className="wf-email-body">{c.plain != null ? <div className="tc-mail-plain">{c.plain}</div> : <p>{c.snip}</p>}</div>
      </div>
    );
  }
  return (
    <div className="wf-email-inbox-wrap">
      <div className="wf-email">
        <div className="wf-email-header">
          <div className="wf-email-subject-bar"><h3 className="wf-email-subject">{c.subject}</h3></div>
          <div className="wf-email-sender-profile">
            <div className="wf-email-avatar-wrap"><div className="wf-email-avatar" style={c.avatarBg ? { background: c.avatarBg } : undefined} dangerouslySetInnerHTML={H(String(c.initials))} /></div>
            <div className="wf-email-sender-info">
              <div className="wf-email-sender-line">
                <span className="wf-email-sender-name" dangerouslySetInnerHTML={H(String(c.from))} />
                <span className="wf-email-sender-addr" dangerouslySetInnerHTML={H('&lt;' + c.addr + '&gt;')} />
                {c.badge ? <span className="wf-badge-broker" dangerouslySetInnerHTML={H(c.badge)} /> : null}
              </div>
              <div className="wf-email-recipient-line"><span dangerouslySetInnerHTML={H(c.to)} /></div>
            </div>
          </div>
        </div>
        <div className="wf-email-body">
          {c.body()}
          {c.attach ? (
            <div className="tc-mail-attach">
              <div className="tc-mail-attach-label">Attachments</div>
              {c.attach.map((d, i) => (
                <button key={i} type="button" className="tc-mail-attach-chip" onClick={() => X.caNewOpen(d[0])}>{ICON.DOC}<span dangerouslySetInnerHTML={H(d[1])} /></button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ── the center column's email slot (mailSlot) ── */
function Slot({ X, node }) {
  const { cls, inner: x } = node.vm;
  let inner = null;
  if (x.k === 'wait') {
    inner = (
      <div className="tc-mail-waiting">
        <span className="tc-mail-waiting-dots"><i></i><i></i><i></i></span>
        <span dangerouslySetInnerHTML={H(x.text || ('Waiting for ' + esc(x.who) + '&rsquo;s reply&hellip;'))} />
      </div>
    );
  } else if (x.k === 'notice') {
    inner = (
      <>
        <div className="tc-mail-notice">
          <div className="tc-mail-notice-icon">{ICON.MAIL}<span className="tc-mail-notice-dot"></span></div>
          <div className="tc-mail-notice-text">
            <span className="tc-mail-notice-kicker">{'New email · ' + x.time}</span>
            <strong>{x.sender}</strong>
            <span className="tc-mail-notice-subj">{x.subj}</span>
          </div>
          <button type="button" className="tc-mail-notice-btn" onClick={() => X.tcMailOpen(x.id)}>Open in Mail &rarr;</button>
        </div>
        <p className="tc-mail-notice-hint">Read this email in Mail to continue.</p>
      </>
    );
  } else if (x.k === 'receipt') {
    inner = (
      <div className="tc-mail-receipt">
        <span className="tc-mail-receipt-avatar" style={{ background: x.bg }}>{x.initials}</span>
        <span className="tc-mail-receipt-text">
          <span className="tc-mail-receipt-kicker">{ICON.CHECK}{' Read · ' + x.time}</span>
          <strong>{x.sender}</strong>
          <span className="tc-mail-receipt-subj">{x.subj}</span>
          {x.snip ? <span className="tc-mail-receipt-snip">{x.snip}</span> : null}
        </span>
        <span className="tc-mail-receipt-actions">
          <button type="button" className="tc-mail-receipt-btn" onClick={() => X.tcMailDock(x.id)}>{ICON.SPLIT}{' View side by side'}</button>
          <button type="button" className="tc-mail-receipt-link" onClick={() => X.tcMailOpen(x.id)}>Open in Mail</button>
        </span>
      </div>
    );
  } else if (x.k === 'body') inner = <MailContent X={X} c={x.card} />;
  return <div className={'tc-mail-slot' + cls} data-mail={node.id}><Fragment key={node.rv || 0}>{inner}</Fragment></div>;
}

/* ── a task card for an email written in Mail (mailTask) ── */
function Task({ X, node }) {
  const t = node.vm;
  return (
    <div className="mh-card tc-mail-task" data-type="compose" data-mail-task={t.key}>
      <h4 dangerouslySetInnerHTML={H(t.title)} />
      <p className="mh-sub" dangerouslySetInnerHTML={H(t.sub)} />
      {!t.sent
        ? <div className="mh-actions"><button type="button" className="mh-btn" onClick={() => X.tcMailCompose(t.key)}>{ICON.MAIL}{(t.draft ? ' Continue your draft in Mail' : ' Write email in Mail') + ' →'}</button></div>
        : (
          <div className="tc-mail-task-sent">
            <span className="tc-mail-task-sent-icon">{ICON.CHECK}</span>
            <span className="tc-mail-task-sent-text"><strong>{'Sent to ' + t.sent.to}</strong><em>{t.sent.subj + ' · ' + t.sent.time}</em></span>
            {t.sentId ? <button type="button" className="tc-mail-receipt-link" onClick={() => X.tcMailOpen(t.sentId)}>View in Sent</button> : null}
          </div>
        )}
    </div>
  );
}

/* ── a card (card()): the frame of forms, pickers and the summary cards ── */
function CardFrame({ title, sub, type, flash, children }) {
  const ref = useRef(null);
  useFlash(ref, 'wf-success-flash', flash);
  return (
    <div ref={ref} className={'mh-card' + (flash ? ' wf-success-flash' : '')} data-type={type || undefined}>
      <h4 dangerouslySetInnerHTML={H(title)} />
      {sub ? <p className="mh-sub" dangerouslySetInnerHTML={H(sub)} /> : null}
      {children}
    </div>
  );
}
function Card({ X, i }) {
  const c = CARDS[i];
  return <CardFrame title={c.title} sub={c.sub} type={c.type}>{c.body(X.E)}</CardFrame>;
}

/* ── a fill-in form (form()) ── */
function Form({ X, node }) {
  const { id, rows, vm } = node;
  return (
    <CardFrame title={node.title} sub={node.sub} type="form" flash={node.flash}>
      <div className={'mh-rows' + (node.one ? ' one' : ' tc-cols')} style={{ '--mh-cols': node.cols }}>
        {rows.map((r, i) => {
          const v = node.vals[i];
          return (
            <div key={i} className={'mh-row' + vm.rowCls[i]} id={id + '-row' + i}>
              <label htmlFor={id + '-' + i} dangerouslySetInnerHTML={H(r.label + (r.hint ? ' <em>' + r.hint + '</em>' : ''))} />
              {r.kind === 'select'
                ? (
                  <select id={id + '-' + i} defaultValue={r.options.some((o) => o[0] === v) ? v : ''} onChange={(e) => X.caNewSave(id, i, e.target.value)}>
                    <option value="">Choose</option>
                    {r.options.map((o, k) => <option key={k} value={o[0]}>{decode(o[1])}</option>)}
                  </select>
                )
                : <input {...tcCaseFieldProps(r)} id={id + '-' + i} defaultValue={tcCaseFieldValue(r, r.kind === 'date' ? X.toDate(v) : v)} placeholder={decode(r.ph || '')} onInput={(e) => X.caNewSave(id, i, e.target.value)} />}
              <span className={'mh-ans' + (vm.ans ? ' show' : '')} dangerouslySetInnerHTML={H('File says: ' + r.show)} />
            </div>
          );
        })}
      </div>
      <div className="mh-actions">
        <button className="mh-btn mh-btn-ghost tc-assist" onClick={() => X.caNewAutoFill(id)}>Auto-fill</button>
        <span className={'mh-result' + vm.resCls} id={id + '-res'}>{vm.res}</span>
        <button className="mh-link" id={id + '-show'} style={vm.showBtn ? undefined : { display: 'none' }} onClick={() => X.caNewShow(id)}>Show what the file says</button>
      </div>
    </CardFrame>
  );
}

/* ── a chip picker (picker()) ── */
function Picker({ X, node }) {
  const p = node.vm;
  return (
    <CardFrame title={node.title} sub={node.sub} type="picker" flash={node.flash}>
      <div id={p.id}>
        <div className={'mh-chips' + (p.done ? ' locked' : '')}>
          {p.chips.map((c, i) => (
            <button key={i} type="button" className={c.cls} onClick={() => X.caNewToggle(p.id, i)}><i></i><span dangerouslySetInnerHTML={H(c.t + (c.sub ? '<small>' + c.sub + '</small>' : ''))} /></button>
          ))}
        </div>
        {p.done
          ? (
            <>
              <div className={'lc-fb show ' + (p.right ? 'good' : 'bad')} style={{ marginTop: '12px' }} dangerouslySetInnerHTML={H('<strong>' + (p.right ? 'Exactly right.' : 'Green is right, red was picked wrong or missed.') + '</strong> ' + p.fb)} />
              {p.right ? null : (
                <div className="mh-actions" style={{ marginTop: '12px' }}>
                  <button className="mh-btn" onClick={() => X.caNewRetryPick(p.id)}>&#8635; Try again</button>
                  <button className="mh-btn mh-btn-ghost tc-assist" onClick={() => X.caNewAutoPick(p.id)}>&#9889; Auto-fill</button>
                </div>
              )}
            </>
          )
          : <div className="mh-actions"><button className="mh-btn mh-btn-ghost tc-assist" onClick={() => X.caNewAutoPick(p.id)}>Auto-fill</button></div>}
      </div>
    </CardFrame>
  );
}

/* ── a block shown once its condition holds (when()) ── */
function When({ X, node }) {
  const { vm } = node;
  return (
    <div data-bc-if={node.key} data-bc-display={node.display || undefined} className={vm.enter ? 'wf-phase-enter' : undefined}
      style={{ display: vm.on ? (node.display || 'block') : 'none' }}>
      <Nodes X={X} list={node.children} />
    </div>
  );
}

/* ── step 8: the closing banner and the finish bar ── */
function Banner({ html }) {
  return (
    <div className="wf-reply-footer-banner" style={{ display: 'flex', marginTop: '14px' }}>
      <span className="wf-reply-footer-icon">&#10004;</span><span dangerouslySetInnerHTML={H(html)} />
    </div>
  );
}
function Finish({ X }) {
  return (
    <>
      <div style={{ marginTop: '18px' }}><Card X={X} i={1} /></div>
      <div className="tc-finish-bar">
        <div className="tc-finish-text"><strong>You finished the buyer-side case.</strong><span>Go back to the case list to pick another case, or run this one again from the start.</span></div>
        <div className="tc-finish-actions">
          <button type="button" className="tc-finish-btn ghost" onClick={() => X.A.wfRestartCase()}>&#8635; Restart case</button>
          <button type="button" className="tc-finish-btn primary" onClick={() => X.A.wfReset()}>Exit simulator &rarr;</button>
        </div>
      </div>
    </>
  );
}

/* ── the sub-step deck (deck()) ── */
function Deck({ X, node }) {
  const { n, subs, contLabel, vm } = node;
  const p = 'bc-s' + n;
  return (
    <>
      <div className="wf-substepper" id={p + '-tracker'}>
        {subs.map((s, i) => (
          <button key={i} type="button" className={'wf-substep-pill wf-pt-item ' + vm.pills[i]} id={p + '-pill-' + i} onClick={() => X.caNewGoSub(n, i)}>
            <span className="substep-num">{i + 1}</span><span dangerouslySetInnerHTML={H(s.label)} />
          </button>
        ))}
      </div>
      {subs.map((s, i) => {
        const last = i === subs.length - 1;
        const nextStyle = vm.nextHidden[i] ? { display: 'none' } : undefined;
        return (
          <div key={i} className={'wf-phase' + (vm.enter[i] ? ' wf-phase-enter' : '')} id={p + '-p' + i} style={{ display: i === vm.shown ? 'block' : 'none' }}>
            <Nodes X={X} list={s.body} />
            <div id={p + '-p' + i + '-err'} className="wf-slide-err" style={{ display: vm.errShown[i] ? 'block' : 'none', marginTop: '14px' }}
              dangerouslySetInnerHTML={H(vm.err[i] ? '<strong>&#9888; Not yet:</strong> ' + vm.err[i] : '')} />
            <div className="wf-deck-nav">
              {i > 0
                ? <button type="button" className="wf-deck-prev" onClick={() => X.caNewGoSub(n, i - 1)} dangerouslySetInnerHTML={H('&larr; ' + subs[i - 1].label)} />
                : <span></span>}
              {last
                ? (contLabel ? <button type="button" className="wf-nav-btn primary" id={p + '-p' + i + '-next'} style={nextStyle} onClick={() => X.caNewFinishStep(n)} dangerouslySetInnerHTML={H(contLabel + ' &rarr;')} /> : null)
                : <button type="button" className="wf-deck-next" id={p + '-p' + i + '-next'} style={nextStyle} onClick={() => X.caNewGoSub(n, i + 1)} dangerouslySetInnerHTML={H('Next: ' + subs[i + 1].label + ' &rarr;')} />}
            </div>
          </div>
        );
      })}
    </>
  );
}

/* one node, by type */
function Node({ X, node }) {
  switch (node.t) {
    case 'slot': return <Slot X={X} node={node} />;
    case 'task': return <Task X={X} node={node} />;
    case 'card': return <Card X={X} i={node.i} />;
    case 'form': return <Form X={X} node={node} />;
    case 'pick': return <Picker X={X} node={node} />;
    case 'when': return <When X={X} node={node} />;
    case 'deck': return <Deck X={X} node={node} />;
    case 'banner': return <Banner html={node.html} />;
    case 'finish': return <Finish X={X} />;
    case 'zf': return <ZfApp X={X} Z={node} />;
    case 'ss': return <SsApp X={X} S={node} />;
    case 'apn': return <Apn X={X} node={node} />;
    default: return null;
  }
}
function Nodes({ X, list }) {
  return list.map((node, i) => (node ? <Node key={i} X={X} node={node} /> : null));
}

/* ══════════ the left panel (tcRenderUnifiedLeftPanel) ══════════ */
function Section({ id, sec, cls, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (sec.disp) el.style.setProperty('display', sec.disp, 'important');
    else el.style.removeProperty('display');
  });
  return <div ref={ref} className={cls + (sec.hidden ? ' is-hidden' : '') + (sec.folded ? ' is-folded' : '')} id={'tc-sec-' + id}>{children}</div>;
}
function SecHead({ X, id, sec, title, children, badge }) {
  return (
    <div className="tc-mac-sec-header" onClick={() => X.tcToggleSection(id)}>
      <div className="tc-mac-sec-left">
        <span className="tc-mac-sec-title" dangerouslySetInnerHTML={H(title)} />
        {children}
      </div>
      {badge == null
        ? <span className="tc-mac-chevron" id={'tc-arrow-' + id}>{sec.arrow}</span>
        : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="tc-mac-sec-badge">{badge}</span>
            <span className="tc-mac-chevron" id={'tc-arrow-' + id}>{sec.arrow}</span>
          </div>
        )}
    </div>
  );
}
const HIDE = { display: 'none' };
function InboxItems({ X, list }) {
  if (!list.length) return <div style={{ fontSize: '11px', color: '#94a3b8', padding: '16px 8px', textAlign: 'center' }}>No messages yet.</div>;
  return list.map((e) => (
    <button key={e.id} type="button" className={'tc-inbox-item' + (e.unread ? ' unread' : '')} data-id={e.id} onClick={() => X.tcSelectEmail(e.id)}>
      <div className="tc-inbox-avatar" style={{ background: e.bg }}>{e.initials}</div>
      <div className="tc-inbox-item-body">
        <div className="tc-inbox-item-top">
          <span className="tc-inbox-sender">{e.unread ? <span className="tc-unread-dot"></span> : null}{e.sender}</span>
          <span className="tc-inbox-time">{e.time}</span>
        </div>
        <div className="tc-inbox-subj">{e.subj}</div>
        <div className="tc-inbox-snip">{e.snip}</div>
      </div>
    </button>
  ));
}
function Docs({ X, vm, dragging }) {
  if (vm.empty) return <div style={{ fontSize: '11px', color: '#94a3b8', padding: '8px', textAlign: 'center' }}>No documents assigned to this phase yet.</div>;
  return (
    <div className="tc-docs-list">
      {vm.items.map((d) => (
        <button key={d.key} type="button" className={'tc-doc-item mh-doc' + (d.assigned ? ' is-assigned' : '') + (dragging[d.key] ? ' is-dragging' : '')} data-doc={d.key}
          style={vm.hideDocs ? HIDE : undefined} draggable={d.assigned ? 'false' : 'true'}
          onDragStart={(ev) => X.caNewDocDragStart(ev, d.key)} onDragEnd={() => X.caNewDocDragEnd()} onClick={() => X.caNewOpen(d.key)}
          title={'Drag to SkySlope slot or click to preview ' + d.title}>
          <div className="tc-doc-icon">{ICON.DOC}</div>
          <div className="tc-doc-meta">
            <div className="tc-doc-title">{d.title}</div>
            <div className="tc-doc-sub">{d.sub + ' · ' + d.info}</div>
          </div>
          <span className={'tc-doc-badge ' + d.badge}>{d.badgeText}</span>
        </button>
      ))}
    </div>
  );
}
const RAIL = [['inbox', 'R_INBOX'], ['facts', 'R_FACTS'], ['contacts', 'R_CONTACTS'], ['docs', 'R_DOCS']];
function Sidebar({ X, sb }) {
  const docsBtn = useRef(null);
  useFlash(docsBtn, 'tc-rail-flash', sb.flash);
  const railTitle = {
    inbox: 'Communications (' + sb.railTitleUnread + ' unread)', facts: 'Key Transaction Facts',
    contacts: 'Parties & Contacts (' + sb.contactCount + ')', docs: 'Documents & Files (' + sb.docCount + ')'
  };
  const tgl = sb.tglCol ? 'Expand panel' : 'Collapse panel';
  const n = sb.inbox.count;
  return (
    <aside className={'tc-sidebar-left' + (sb.collapsed ? ' collapsed' : '')} id="tc-sidebar-left">
      <div className="tc-sidebar-rail">
        <button type="button" className="tc-rail-toggle-btn" onClick={() => X.tcToggleSidebar()} title={tgl} aria-label={tgl} aria-expanded={sb.tglCol ? 'false' : 'true'}>
          {ICON.COLLAPSE}{ICON.EXPAND}
        </button>
        <div className="tc-rail-divider"></div>
        {RAIL.map(([k, ic]) => (
          <button key={k} ref={k === 'docs' ? docsBtn : undefined} type="button" className={'tc-rail-btn' + (sb.tab === k ? ' active' : '') + (k === 'docs' && sb.flash ? ' tc-rail-flash' : '')}
            data-tab={k} onClick={() => X.tcRailClick(k)} title={railTitle[k]}>
            {ICON[ic]}
            {k === 'inbox' ? <span className="tc-rail-badge" id="tc-rail-unread-badge" style={sb.railUnread > 0 ? undefined : HIDE}></span> : null}
          </button>
        ))}
      </div>
      <div className="tc-sidebar-content" id="tc-sidebar-content">
        <div className="tc-sidebar-header">
          <div className="tc-sidebar-brand">
            <span className="tc-sidebar-status-dot"></span>
            <div>
              <span className="tc-sidebar-title" id="tc-pane-title" dangerouslySetInnerHTML={H(sb.title)} />
              <span className="tc-sidebar-sub" id="tc-pane-sub" dangerouslySetInnerHTML={H(sb.sub)} />
            </div>
          </div>
        </div>
        <div className="tc-toolbox-body" id="tc-toolbox-body">
          <Section id="inbox" sec={sb.secs.inbox} cls="tc-toolbox-section">
            <SecHead X={X} id="inbox" sec={sb.secs.inbox} title="Communications">
              <span className="tc-mac-count-pill" id="tc-inbox-unread-count" style={n > 0 ? undefined : HIDE}>{n + ' new'}</span>
            </SecHead>
            <div className="tc-sec-content">
              <button type="button" className="tc-open-mail-btn" onClick={() => X.tcMailOpen()}>{ICON.MAIL}<span>Open Mail</span>
                <b id="tc-open-mail-count" style={n > 0 ? undefined : HIDE}>{n + ' new'}</b></button>
              <div className="tc-inbox-recent-label">Recent messages</div>
              <div className="tc-inbox-list" id="tc-inbox-list"><InboxItems X={X} list={sb.inbox.list} /></div>
            </div>
          </Section>
          <Section id="facts" sec={sb.secs.facts} cls="tc-toolbox-section">
            <SecHead X={X} id="facts" sec={sb.secs.facts} title="Key Transaction Facts" badge="1634 Benedict" />
            <div className="tc-sec-content">
              <div className="tc-facts-card">
                {sb.facts.map((f, i) => (
                  <div key={i} className="tc-fact-row"><span className="tc-fact-label">{f.label}</span><span className="tc-fact-val" style={f.step ? { color: 'var(--v-blue,#1565c0)' } : undefined}>{f.val}</span></div>
                ))}
              </div>
            </div>
          </Section>
          <Section id="contacts" sec={sb.secs.contacts} cls="tc-toolbox-section">
            <SecHead X={X} id="contacts" sec={sb.secs.contacts} title="Parties &amp; Contacts" badge={sb.contactCount + ' active'} />
            <div className="tc-sec-content">
              <div className="tc-contacts-list">
                {sb.contacts.map((c, i) => (
                  <div key={i} className="tc-contact-card active-step">
                    <div className="tc-contact-top">
                      <div className="tc-contact-avatar" style={{ background: c.color || 'var(--v-navy)' }}>{c.initials}</div>
                      <div className="tc-contact-meta">
                        <div className="tc-contact-name">{c.name}</div>
                        <div className="tc-contact-role">{c.role}</div>
                      </div>
                    </div>
                    <div className="tc-contact-links">
                      <div><strong>Company:</strong>{' ' + (c.brokerage || '')}</div>
                      <div><strong>Email:</strong>{' '}<span style={{ color: 'var(--v-blue,#1565c0)' }}>{c.email}</span></div>
                      <div><strong>Phone:</strong>{' ' + (c.phone == null ? '' : c.phone)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Section>
          <Section id="docs" sec={sb.secs.docs} cls="tc-toolbox-section tc-docs-section mh-docs-section open">
            <SecHead X={X} id="docs" sec={sb.secs.docs} title="Documents &amp; Files" badge={sb.docCount + ' files'} />
            <div className="tc-sec-content"><Docs X={X} vm={sb.docs} dragging={sb.dragging} /></div>
          </Section>
        </div>
      </div>
    </aside>
  );
}

/* ══════════ the step (step()) ══════════ */
export function StepView({ X, B }) {
  const d = B.frame, sb = d.sidebar;
  return (
    <div className="tc-workspace-root">
      <div className={'tc-workspace-grid' + (sb.collapsed ? ' left-collapsed' : '')} id="tc-workspace-grid">
        <Sidebar X={X} sb={sb} />
        <main className="tc-main-workspace">
          <div className="tc-step-header-card">
            <div className="tc-step-header-top">
              <span className="tc-step-badge">{'Step ' + d.n + ' of 8'}</span>
              <span className="tc-step-date-chip">{ICON.CAL}<span>{d.date}</span></span>
            </div>
            <h2 className="tc-step-title">{d.title}</h2>
            <p className="tc-step-lead" dangerouslySetInnerHTML={H(d.lead)} />
            {d.docsChip
              ? (
                <button type="button" className="tc-step-docs-chip" onClick={() => X.tcOpenStepDocs()}>
                  <span className="tc-step-docs-icon">{ICON.DOC}</span>
                  <span dangerouslySetInnerHTML={H('The documents for this step (' + d.docsChip + ') are in the <strong>Documents</strong> tab.')} />
                  <em>View documents &rarr;</em>
                </button>
              )
              : null}
            {d.deadline
              ? (
                <div className={'tc-step-contingency-chip' + (d.deadline.critical ? ' critical' : '')}>
                  <span className="tc-dl-icon">{ICON.ALERT}</span>
                  <span className="tc-dl-text">{d.deadline.text}</span>
                  <strong className="tc-dl-days">{d.deadline.days}</strong>
                </div>
              )
              : null}
          </div>
          <div className="tc-main-content"><Node X={X} node={d.main} /></div>
        </main>
      </div>
    </div>
  );
}

/* attachments of a compose (the documents are real: each chip opens its PDF) */
export function ComposeAttach({ X, attach }) {
  return (
    <div className="mh-attach">
      <div className="mh-attach-lbl">{'Attachments (' + attach.length + '):'}</div>
      {attach.map((a, i) => (DOCS[a]
        ? <button key={i} type="button" className="mh-attach-chip is-doc" onClick={() => X.caNewOpen(a)} title={'Open ' + DOCS[a][1]} dangerouslySetInnerHTML={H('&#128206; ' + DOCS[a][1])} />
        : <span key={i} className="mh-attach-chip" dangerouslySetInnerHTML={H('&#128206; ' + a)} />))}
    </div>
  );
}
