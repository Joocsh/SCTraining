/* ══════════════════════════════════════════════════════════
   Virginia case: a step as tc-va-case.js wrote it (step(), the left panel,
   the sub-step deck, email slots and task cards, decisions, forms, chip
   pickers, conditional blocks). Each part draws the view model its node
   holds; the case's handlers (mail.js, flow.js, side.js) change the model
   where the plain file changed the page, then redraw.
   ══════════════════════════════════════════════════════════ */
import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import { H } from '../../engine.jsx';
import { WfEval, decode } from '../parts.jsx';
import { tcCaseFieldProps, tcCaseFieldValue } from '../actions.js';
import { DOCS, TC_NAME, TC_ADDR } from './data.js';
import { toReact, esc, ICON } from './html.jsx';

/* the HTML of a step with its nodes in place */
const Ctx = createContext(null);
export function Html({ s }) {
  return toReact(s, useContext(Ctx));
}

/* restart a CSS animation class each time `n` grows (remove, reflow, add) */
function useFlash(ref, cls, n) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !n) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }, [n]);
}

/* an <a href="javascript:void(0)"> (React will not write a javascript: URL itself) */
function VoidLink({ className, onClick, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => { if (ref.current) ref.current.setAttribute('href', 'javascript:void(0)'); }, []);
  return <a ref={ref} className={className} onClick={onClick}>{children}</a>;
}

/* ── an email card (caNewMailCard) or an email without one (tcMailGenericHtml) ── */
export function MailContent({ V, c }) {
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
                : <div className="wf-email-recipient-line"><span dangerouslySetInnerHTML={H('To: <strong>' + TC_NAME + '</strong> &lt;' + TC_ADDR + '&gt;')} /></div>}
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
                {c.addr ? <span className="wf-email-sender-addr" dangerouslySetInnerHTML={H('&lt;' + c.addr + '&gt;')} /> : null}
                {c.badge ? <span className="wf-badge-broker" dangerouslySetInnerHTML={H(c.badge)} /> : null}
              </div>
              <div className="wf-email-recipient-line"><span dangerouslySetInnerHTML={H(c.to)} /></div>
            </div>
          </div>
        </div>
        <div className="wf-email-body">
          {toReact(c.body)}
          {c.attach ? (
            <div className="tc-mail-attach">
              <div className="tc-mail-attach-label">Attachments</div>
              {c.attach.map((d, i) => (
                <button key={i} type="button" className="tc-mail-attach-chip" onClick={() => V.caNewOpen(d[0])}>{ICON.DOC}<span dangerouslySetInnerHTML={H(d[1])} /></button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ── the center column's email slot (mailSlot) ── */
function Slot({ V, node }) {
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
          <button type="button" className="tc-mail-notice-btn" onClick={() => V.tcMailOpen(x.id)}>Open in Mail &rarr;</button>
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
          <button type="button" className="tc-mail-receipt-btn" onClick={() => V.tcMailDock(x.id)}>{ICON.SPLIT}{' View side by side'}</button>
          <button type="button" className="tc-mail-receipt-link" onClick={() => V.tcMailOpen(x.id)}>Open in Mail</button>
        </span>
      </div>
    );
  } else if (x.k === 'body') inner = <MailContent V={V} c={x.card} />;
  return <div className={'tc-mail-slot' + cls} data-mail={node.id}>{inner}</div>;
}

/* ── a task card for an email written in Mail (mailTask) ── */
function Task({ V, node }) {
  const t = node.vm;
  return (
    <div className="mh-card tc-mail-task" data-type="compose" data-mail-task={t.key}>
      <h4 dangerouslySetInnerHTML={H(t.title)} />
      <p className="mh-sub" dangerouslySetInnerHTML={H(t.sub)} />
      {!t.sent
        ? <div className="mh-actions"><button type="button" className="mh-btn" onClick={() => V.tcMailCompose(t.key)}>{ICON.MAIL}{(t.draft ? ' Continue your draft in Mail' : ' Write email in Mail') + ' →'}</button></div>
        : (
          <div className="tc-mail-task-sent">
            <span className="tc-mail-task-sent-icon">{ICON.CHECK}</span>
            <span className="tc-mail-task-sent-text"><strong>{'Sent to ' + t.sent.to}</strong><em>{t.sent.subj + ' · ' + t.sent.time}</em></span>
            {t.sentId ? <button type="button" className="tc-mail-receipt-link" onClick={() => V.tcMailOpen(t.sentId)}>View in Sent</button> : null}
          </div>
        )}
    </div>
  );
}

/* ── decisions: the chat card or the trigger of the modal ── */
function Chat({ V, d }) {
  return (
    <div className="wf-chat-wrap">
      <div className="wf-chat-tag">&#9878; Decision Point</div>
      <div className="wf-chat-header">
        <div className="wf-chat-avatar">{d.initials}</div>
        <div className="wf-chat-sender-info">
          <div className="wf-chat-sender">{d.sender}</div>
          <div className="wf-chat-role">{d.role}</div>
        </div>
      </div>
      <div className="wf-chat-bubble">{'“' + d.q + '”'}</div>
      <div className="wf-chat-divider"><span>How do you respond?</span></div>
      <div className="wf-chat-options">
        {d.answered
          ? d.choices.map((c, i) => (
            <div key={i} className={c.cls}>
              <div className="wf-chat-radio">{c.radio}</div>
              <div className="wf-chat-option-text">{c.t}</div>
            </div>
          ))
          : d.choices.map((c, i) => (
            <div key={i} className="wf-chat-option" onClick={() => V.caNewChatPick(d.id, i)}>
              <div className="wf-chat-radio"></div>
              <div className="wf-chat-option-text">{c.t}</div>
            </div>
          ))}
      </div>
      {!d.answered
        ? <div style={{ textAlign: 'center', marginTop: '12px' }}><VoidLink className="wf-chat-autofill tc-assist" onClick={() => V.caNewAutoDecide(d.id)}>Skip &rarr; auto-fill correct answer</VoidLink></div>
        : d.ok
          ? (
            <div className="wf-chat-feedback good">
              <div className="wf-chat-feedback-header good">&#10003; Correct</div>
              <div className="wf-chat-feedback-body">{d.fb}</div>
            </div>
          )
          : (
            <div className="wf-chat-feedback bad">
              <div className="wf-chat-feedback-header bad">&#10007; Not quite right</div>
              <div className="wf-chat-feedback-body">{d.fb}</div>
              <div className="wf-chat-feedback-actions">
                <button type="button" className="wf-chat-btn-retry" onClick={() => V.caNewChatRetry(d.id)}>Try Again</button>
              </div>
            </div>
          )}
    </div>
  );
}
const AUTO_STYLE = { background: '#e0e0e0', color: '#333', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 };
function Trigger({ V, d }) {
  return (
    <div className={'wf-dec-trigger' + (d.answered ? ' answered' : '')} onClick={d.answered ? undefined : () => V.caNewOpenDec(d.id)}>
      <div className={'wf-dec-trigger-icon ' + d.state}>{d.icon}</div>
      <div className="wf-dec-trigger-text">
        <div className={'wf-dec-trigger-label ' + d.state}>{d.label}</div>
        <div className="wf-dec-trigger-q">{d.q}</div>
      </div>
      {d.answered ? null : <button className="tc-assist" onClick={(ev) => { ev.stopPropagation(); V.caNewAutoDecide(d.id); }} style={AUTO_STYLE}>Auto-fill</button>}
      {d.answered ? null : <span className="wf-dec-trigger-arrow">&#8250;</span>}
    </div>
  );
}
/* (answered, the trigger is a new element: the plain page wrote it again) */
function Decision({ V, node }) {
  const d = node.vm;
  return <div id={node.id}>{d.kind === 'chat' ? <Chat V={V} d={d} /> : <Trigger key={d.answered ? 'answered' : 'open'} V={V} d={d} />}</div>;
}

/* ── a card (card()) ── */
function Card({ V, node }) {
  const ref = useRef(null);
  useFlash(ref, 'wf-success-flash', node.flash);
  return (
    <div ref={ref} className={'mh-card' + (node.flash ? ' wf-success-flash' : '')} data-type={node.type || undefined}>
      <h4 dangerouslySetInnerHTML={H(node.title)} />
      {node.sub ? <p className="mh-sub" dangerouslySetInnerHTML={H(node.sub)} /> : null}
      <Html s={node.body} />
    </div>
  );
}

/* ── a fill-in form (form()) ── */
function Form({ V, node }) {
  const { id, rows, vm } = node;
  return (
    <>
      <div className={'mh-rows' + (node.one ? ' one' : ' tc-cols')} style={{ '--mh-cols': node.cols }}>
        {rows.map((r, i) => {
          const v = node.vals[i];
          return (
            <div key={i} className={'mh-row' + vm.rowCls[i]} id={id + '-row' + i}>
              <label htmlFor={id + '-' + i} dangerouslySetInnerHTML={H(r.label + (r.hint ? ' <em>' + r.hint + '</em>' : ''))} />
              {r.kind === 'select'
                ? (
                  <select id={id + '-' + i} defaultValue={r.options.some((o) => o[0] === v) ? v : ''} onChange={(e) => V.caNewSave(id, i, e.target.value)}>
                    <option value="">Choose</option>
                    {r.options.map((o, k) => <option key={k} value={o[0]} dangerouslySetInnerHTML={H(o[1])} />)}
                  </select>
                )
                : <input {...tcCaseFieldProps(r)} id={id + '-' + i} defaultValue={tcCaseFieldValue(r, r.kind === 'date' ? V.toDate(v) : v)} placeholder={decode(r.ph || '')} onInput={(e) => V.caNewSave(id, i, e.target.value)} />}
              <span className={'mh-ans' + (vm.ans ? ' show' : '')} dangerouslySetInnerHTML={H('File says: ' + r.show)} />
            </div>
          );
        })}
      </div>
      <div className="mh-actions">
        <button className="mh-btn mh-btn-ghost tc-assist" onClick={() => V.caNewAutoFill(id)}>Auto-fill</button>
        <span className={'mh-result' + vm.resCls} id={id + '-res'}>{vm.res}</span>
        <button className="mh-link" id={id + '-show'} style={vm.showBtn ? undefined : { display: 'none' }} onClick={() => V.caNewShow(id)}>Show what the file says</button>
      </div>
    </>
  );
}

/* ── a chip picker (picker()) ── */
function Picker({ V, node }) {
  const p = node.vm;
  return (
    <div id={p.id}>
      <div className={'mh-chips' + (p.done ? ' locked' : '')}>
        {p.chips.map((c, i) => (
          <button key={i} type="button" className={c.cls} onClick={() => V.caNewToggle(p.id, i)}><i></i><span dangerouslySetInnerHTML={H(c.t + (c.sub ? '<small>' + c.sub + '</small>' : ''))} /></button>
        ))}
      </div>
      {p.done
        ? (
          <>
            <div className={'lc-fb show ' + (p.right ? 'good' : 'bad')} style={{ marginTop: '12px' }} dangerouslySetInnerHTML={H('<strong>' + (p.right ? 'Exactly right.' : 'Green is right, red was picked wrong or missed.') + '</strong> ' + p.fb)} />
            {p.right ? null : (
              <div className="mh-actions" style={{ marginTop: '12px' }}>
                <button className="mh-btn" onClick={() => V.caNewRetryPick(p.id)}>&#8635; Try again</button>
                <button className="mh-btn mh-btn-ghost tc-assist" onClick={() => V.caNewAutoPick(p.id)}>&#9889; Auto-fill</button>
              </div>
            )}
          </>
        )
        : <div className="mh-actions"><button className="mh-btn mh-btn-ghost tc-assist" onClick={() => V.caNewAutoPick(p.id)}>Auto-fill</button></div>}
    </div>
  );
}

/* ── a block shown once its condition holds (when()) ── */
function When({ V, node }) {
  const { vm } = node;
  return (
    <div data-bc-if={node.key} data-bc-display={node.display || undefined} className={vm.enter ? 'wf-phase-enter' : undefined}
      style={{ display: vm.on ? (node.display || 'block') : 'none' }}>
      <Html s={node.html} />
    </div>
  );
}

/* ── the sub-step deck (deck()) ── */
function Deck({ V, node }) {
  const { n, subs, contLabel, vm } = node;
  const p = 'bc-s' + n;
  return (
    <>
      <div className="wf-substepper" id={p + '-tracker'}>
        {subs.map((s, i) => (
          <button key={i} type="button" className={'wf-substep-pill wf-pt-item ' + vm.pills[i]} id={p + '-pill-' + i} onClick={() => V.caNewGoSub(n, i)}>
            <span className="substep-num">{i + 1}</span><span dangerouslySetInnerHTML={H(s.label)} />
          </button>
        ))}
      </div>
      {subs.map((s, i) => {
        const last = i === subs.length - 1;
        const nextStyle = vm.nextHidden[i] ? { display: 'none' } : undefined;
        return (
          <div key={i} className={'wf-phase' + (vm.enter[i] ? ' wf-phase-enter' : '')} id={p + '-p' + i} style={{ display: i === vm.shown ? 'block' : 'none' }}>
            <Html s={'' + s.body} />
            <div id={p + '-p' + i + '-err'} className="wf-slide-err" style={{ display: vm.errShown[i] ? 'block' : 'none', marginTop: '14px' }}
              dangerouslySetInnerHTML={H(vm.err[i] ? '<strong>&#9888; Not yet:</strong> ' + vm.err[i] : '')} />
            <div className="wf-deck-nav">
              {i > 0
                ? <button type="button" className="wf-deck-prev" onClick={() => V.caNewGoSub(n, i - 1)} dangerouslySetInnerHTML={H('&larr; ' + subs[i - 1].label)} />
                : <span></span>}
              {last
                ? (contLabel ? <button type="button" className="wf-nav-btn primary" id={p + '-p' + i + '-next'} style={nextStyle} onClick={() => V.caNewFinishStep(n)} dangerouslySetInnerHTML={H(contLabel + ' &rarr;')} /> : null)
                : <button type="button" className="wf-deck-next" id={p + '-p' + i + '-next'} style={nextStyle} onClick={() => V.caNewGoSub(n, i + 1)} dangerouslySetInnerHTML={H('Next: ' + subs[i + 1].label + ' &rarr;')} />}
            </div>
          </div>
        );
      })}
    </>
  );
}

/* one node, by type */
export function Node({ V, node }) {
  switch (node.t) {
    case 'slot': return <Slot V={V} node={node} />;
    case 'task': return <Task V={V} node={node} />;
    case 'dec': return <Decision V={V} node={node} />;
    case 'card': return <Card V={V} node={node} />;
    case 'form': return <Form V={V} node={node} />;
    case 'pick': return <Picker V={V} node={node} />;
    case 'when': return <When V={V} node={node} />;
    case 'deck': return <Deck V={V} node={node} />;
    case 'eval': return <WfEval E={V.E} />;
    default: return null;
  }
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
function SecHead({ V, id, sec, title, children, badge }) {
  return (
    <div className="tc-mac-sec-header" onClick={() => V.tcToggleSection(id)}>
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
function InboxItems({ V, list }) {
  if (!list.length) return <div style={{ fontSize: '11px', color: '#94a3b8', padding: '16px 8px', textAlign: 'center' }}>No messages yet.</div>;
  return list.map((e) => (
    <button key={e.id} type="button" className={'tc-inbox-item' + (e.unread ? ' unread' : '')} data-id={e.id} onClick={() => V.tcSelectEmail(e.id)}>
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
function Docs({ V, vm }) {
  if (vm.empty) return <div style={{ fontSize: '11px', color: '#94a3b8', padding: '8px', textAlign: 'center' }}>No documents assigned to this phase yet.</div>;
  return (
    <div className="tc-docs-list">
      {vm.items.map((d) => (
        <button key={d.key} type="button" className="tc-doc-item mh-doc" data-doc={d.key} style={vm.hideDocs ? HIDE : undefined} onClick={() => V.caNewOpen(d.key)} title={'Click to preview ' + d.title}>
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
function Sidebar({ V, sb }) {
  const docsBtn = useRef(null);
  useFlash(docsBtn, 'tc-rail-flash', sb.flash);
  const railTitle = {
    inbox: 'Communications (' + sb.railUnreadTitle + ' unread)', facts: 'Key Transaction Facts',
    contacts: 'Parties & Contacts (' + sb.contactCount + ')', docs: 'Documents & Files (' + sb.docCount + ')'
  };
  const tgl = sb.toggleCol ? 'Expand panel' : 'Collapse panel';
  return (
    <aside className={'tc-sidebar-left' + (sb.collapsed ? ' collapsed' : '')} id="tc-sidebar-left">
      <div className="tc-sidebar-rail">
        <button type="button" className="tc-rail-toggle-btn" onClick={() => V.tcToggleSidebar()} title={tgl} aria-label={tgl} aria-expanded={sb.toggleCol ? 'false' : 'true'}>
          {ICON.COLLAPSE}{ICON.EXPAND}
        </button>
        <div className="tc-rail-divider"></div>
        {RAIL.map(([k, ic]) => (
          <button key={k} ref={k === 'docs' ? docsBtn : undefined} type="button"
            className={'tc-rail-btn' + (sb.tab === k ? ' active' : '') + (k === 'docs' && sb.flash ? ' tc-rail-flash' : '')}
            data-tab={k} onClick={() => V.tcRailClick(k)} title={railTitle[k]}>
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
            <SecHead V={V} id="inbox" sec={sb.secs.inbox} title="Communications">
              <span className="tc-mac-count-pill" id="tc-inbox-unread-count" style={sb.inbox.countShow ? undefined : HIDE}>{sb.inbox.count + ' new'}</span>
            </SecHead>
            <div className="tc-sec-content">
              <button type="button" className="tc-open-mail-btn" onClick={() => V.tcMailOpen()}>{ICON.MAIL}<span>Open Mail</span>
                <b id="tc-open-mail-count" style={sb.inbox.countShow ? undefined : HIDE}>{sb.inbox.count + ' new'}</b></button>
              <div className="tc-inbox-recent-label">Recent messages</div>
              <div className="tc-inbox-list" id="tc-inbox-list"><InboxItems V={V} list={sb.inbox.list} /></div>
            </div>
          </Section>
          <Section id="facts" sec={sb.secs.facts} cls="tc-toolbox-section">
            <SecHead V={V} id="facts" sec={sb.secs.facts} title="Key Transaction Facts" badge="4232 Maplehurst" />
            <div className="tc-sec-content">
              <div className="tc-facts-card">
                {sb.facts.map((f, i) => (
                  <div key={i} className="tc-fact-row"><span className="tc-fact-label">{f.label}</span><span className="tc-fact-val" style={f.step ? { color: 'var(--v-blue,#1565c0)' } : undefined}>{f.val}</span></div>
                ))}
              </div>
            </div>
          </Section>
          <Section id="contacts" sec={sb.secs.contacts} cls="tc-toolbox-section">
            <SecHead V={V} id="contacts" sec={sb.secs.contacts} title="Parties &amp; Contacts" badge={sb.contactCount + ' active'} />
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
                      {c.email ? <div><strong>Email:</strong>{' '}<span style={{ color: 'var(--v-blue,#1565c0)' }}>{c.email}</span></div> : null}
                      {c.phone ? <div><strong>Phone:</strong>{' ' + c.phone}</div> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Section>
          <Section id="docs" sec={sb.secs.docs} cls="tc-toolbox-section tc-docs-section mh-docs-section open">
            <SecHead V={V} id="docs" sec={sb.secs.docs} title="Documents &amp; Files" badge={sb.docs.badge} />
            <div className="tc-sec-content"><Docs V={V} vm={sb.docs.vm} /></div>
          </Section>
        </div>
      </div>
    </aside>
  );
}

/* ══════════ the step (step()) ══════════ */
export function StepView({ V, B }) {
  const d = B.desc, sb = d.sidebar;
  return (
    <Ctx.Provider value={B.ctx}>
    <div className="tc-workspace-root">
      <div className={'tc-workspace-grid' + (sb.collapsed ? ' left-collapsed' : '')} id="tc-workspace-grid">
        <Sidebar V={V} sb={sb} />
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
                <button type="button" className="tc-step-docs-chip" onClick={() => V.tcOpenStepDocs()}>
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
          <div className="tc-main-content"><Node V={V} node={d.main} /></div>
        </main>
      </div>
    </div>
    </Ctx.Provider>
  );
}

/* attachments of a compose (the documents are real: each chip opens its PDF) */
export function ComposeAttach({ V, attach }) {
  return (
    <div className="mh-attach">
      <div className="mh-attach-lbl">{'Attachments (' + attach.length + '):'}</div>
      {attach.map((a, i) => (DOCS[a]
        ? <button key={i} type="button" className="mh-attach-chip is-doc" onClick={() => V.caNewOpen(a)} title={'Open ' + DOCS[a][1]} dangerouslySetInnerHTML={H('&#128206; ' + DOCS[a][1])} />
        : <span key={i} className="mh-attach-chip" dangerouslySetInnerHTML={H('&#128206; ' + a)} />))}
    </div>
  );
}
