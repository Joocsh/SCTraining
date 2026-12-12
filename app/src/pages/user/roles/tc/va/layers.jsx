/* ══════════════════════════════════════════════════════════
   Virginia case: what tc-va-case.js appended to <body> — the Mail app
   (#tc-mail-app), the side-by-side reader (#tc-mail-dock), the new-mail
   toasts (#tc-mail-toasts), the decision modal (#wf-dec-modal) and the
   compose contact dropdown (one per install, never taken away) — and the
   task hints it drew into #wf-hint-panel ("Ask Shannon").
   ══════════════════════════════════════════════════════════ */
import { Fragment, useEffect, useRef } from 'react';
import { H, cx } from '../../engine.jsx';
import { useHintTiers } from '../Layers.jsx';
import { TC_ADDR } from './data.js';
import { TASK_HINTS } from './hints.js';
import { ICON } from './html.jsx';
import { MailContent, ComposeAttach } from './view.jsx';

/* ── a compose form (compose()), drawn in the Mail reader ── */
function Field({ V, k, name, label, ph }) {
  return (
    <div className="wf-compose-field wf-compose-field-interactive">
      <span className="wf-compose-lbl">{label}</span>
      <input type="text" id={'wf-' + k + '-' + name} className="wf-compose-input-interactive" placeholder={ph} autoComplete="off"
        onInput={() => V.caNewFilterContacts(k, name)} onFocus={() => V.caNewShowContacts(k, name)} onBlur={() => V.caNewHideContacts(k, name)} />
      <div id={'wf-' + k + '-' + name + '-suggestions'} className="wf-contact-dropdown" style={{ display: 'none' }}></div>
    </div>
  );
}
function Compose({ V, c }) {
  const k = c.key;
  const st = V.mail.status && V.mail.status.key === k ? V.mail.status : null;
  const opts = { textareaId: 'wf-' + k + '-body', statusElId: 'wf-' + k + '-body-status', btnId: 'wf-' + k + '-body-btn', role: 'tc', scenarioId: c.scenario, scenarioPrompt: c.prompt, maxScore: 5 };
  return (
    <div className="wf-compose">
      <div className="wf-compose-topbar">
        <div className="wf-compose-tab"><span className="wf-compose-dot"></span> New Message &middot; Draft</div>
        <div className="wf-compose-audit-badge">{ICON.LOCK} Transaction file audit trail</div>
      </div>
      <div className="wf-compose-header">
        <Field V={V} k={k} name="to" label="To:" ph={'Type a name or email…'} />
        <Field V={V} k={k} name="cc" label="CC:" ph={'Optional…'} />
        <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span><input type="text" id={'wf-' + k + '-subj'} className="wf-compose-input-interactive" defaultValue="" placeholder="Property or client and the purpose of the email" /></div>
      </div>
      {c.attach ? <ComposeAttach V={V} attach={c.attach} /> : null}
      <div className="wf-compose-body">
        {c.inst ? <div className="wf-compose-prompt-hint" dangerouslySetInnerHTML={H('<strong>TC Task:</strong> ' + c.inst)} /> : null}
        {c.choices
          ? (
            <div className="tc-draft-pick">
              <label className="tc-draft-pick-title" htmlFor={'wf-' + k + '-tpl'}>Choose a response approach</label>
              <select id={'wf-' + k + '-tpl'} className="tc-draft-select" defaultValue="" onChange={(e) => V.caNewPickDraft(k, e.target.selectedIndex - 1)}>
                <option value="" disabled>{'Select a template…'}</option>
                {c.choices.map((ch, i) => <option key={i} value={String(i)}>{ch.label}</option>)}
              </select>
            </div>
          )
          : null}
        <textarea id={'wf-' + k + '-body'} placeholder={c.choices ? 'Select a template above, then complete the parts in [brackets]…' : 'Write your email here…'}></textarea>
        <div className="wf-compose-actions">
          <button type="button" className="wf-compose-submit" id={'wf-' + k + '-body-btn'} onClick={() => V.caNewSubmitCompose(k, opts)}>Send &amp; Submit for Grading &rarr;</button>
          <button type="button" className="wf-compose-autofill tc-assist" onClick={() => V.caNewAutoCompose(k)}>&#9889; Load TC Standard Draft</button>
        </div>
        <div id={'wf-' + k + '-body-status'} className="small" style={{ marginTop: '8px' }}
          dangerouslySetInnerHTML={H(st ? '<div class="wf-compose-err"><strong>&#9888; ' + st.title + '</strong> ' + st.msg + '</div>' : '')} />
      </div>
    </div>
  );
}

/* ── the Mail app ── */
function Reader({ V, r }) {
  if (r.compose) {
    return (
      <>
        <div className="tc-mail-reader-bar">
          <span className="tc-mail-reader-meta">{'New message' + (r.target ? ' · replying to ' + r.target : '')}</span>
          <button type="button" className="tc-mail-discard" onClick={() => V.tcMailDiscard()}>Save draft &amp; close</button>
        </div>
        <div className="tc-mail-reader-content tc-mail-compose-wrap"><Compose V={V} c={r.compose} /></div>
      </>
    );
  }
  if (r.empty) {
    return <div className="tc-mail-empty">{ICON.MAIL}<strong>No message selected</strong><span>Choose an email from the list to read it.</span></div>;
  }
  const a = r.action;
  return (
    <>
      <div className="tc-mail-reader-bar">
        <span className="tc-mail-reader-meta">{r.meta + ' · ' + r.time}</span>
        {!a ? null
          : a.k === 'reply' ? <button type="button" className="tc-mail-reply-btn" onClick={() => V.tcMailReply(a.id)}>{ICON.REPLY}{' Reply'}</button>
            : a.k === 'readonly' ? <span className="tc-mail-readonly">Earlier message &middot; read-only</span>
              : <span className="tc-mail-sent-ok">{ICON.CHECK}{' Sent · submitted for grading'}</span>}
      </div>
      <div className="tc-mail-reader-content"><MailContent V={V} c={r.content} /></div>
    </>
  );
}
function MailApp({ V }) {
  const m = V.mail, vm = m.vm;
  return (
    <div id="tc-mail-app" className={'tc-mail-app' + (m.open ? ' open' : '')} role="dialog" aria-modal="true" aria-label="Mail">
      <div className="tc-mail-backdrop" onClick={() => V.tcMailClose()}></div>
      <div className="tc-mail-window">
        <header className="tc-mail-topbar">
          <div className="tc-mail-brand"><span className="tc-mail-brand-icon">{ICON.MAIL}</span><strong>Mail</strong><span className="tc-mail-account">{TC_ADDR}</span></div>
          <div className="tc-mail-case">Listing file &middot; 4232 Maplehurst Rd &middot; RW Towne Title 22026-67041</div>
          <button type="button" className="tc-mail-close" onClick={() => V.tcMailClose()} aria-label="Close mail" title="Close (Esc)">&times;</button>
        </header>
        <div className="tc-mail-body">
          <nav className="tc-mail-folders" id="tc-mail-folders" aria-label="Folders">
            {vm ? (
              <>
                <button type="button" className={'tc-mail-folder' + (!vm.compose && vm.folder === 'inbox' ? ' active' : '')} onClick={() => V.tcMailFolder('inbox')}>
                  {ICON.INBOX}<span>Inbox</span>{vm.unread ? <b className="tc-mail-count">{vm.unread}</b> : <em>{vm.inboxN}</em>}
                </button>
                <button type="button" className={'tc-mail-folder' + (!vm.compose && vm.folder === 'sent' ? ' active' : '')} onClick={() => V.tcMailFolder('sent')}>
                  {ICON.SENT}<span>Sent</span><em>{vm.sentN}</em>
                </button>
                {vm.draft
                  ? <button type="button" className={'tc-mail-folder' + (vm.compose ? ' active' : '')} onClick={() => V.tcMailCompose(vm.draft)}>{ICON.PEN}<span>Draft</span><em>1</em></button>
                  : null}
                <div className="tc-mail-folders-note">New messages arrive as the file moves forward.</div>
              </>
            ) : null}
          </nav>
          <section className="tc-mail-list" id="tc-mail-list" aria-label="Messages">
            {vm ? (
              <>
                <div className="tc-mail-list-head"><strong>{vm.folder === 'sent' ? 'Sent' : 'Inbox'}</strong><span>{vm.list.length + ' message' + (vm.list.length === 1 ? '' : 's')}</span></div>
                {!vm.list.length ? <div className="tc-mail-list-empty">{vm.folder === 'sent' ? 'Nothing sent yet.' : 'No messages yet.'}</div> : null}
                {vm.list.map((x) => (
                  <button key={x.id} type="button" className={'tc-mail-item' + (x.unread ? ' unread' : '') + (x.active ? ' active' : '')} onClick={() => V.tcMailSelect(x.id)}>
                    <span className="tc-mail-item-avatar" style={{ background: x.bg }}>{x.initials}</span>
                    <span className="tc-mail-item-body">
                      <span className="tc-mail-item-top"><span className="tc-mail-item-from">{x.from}</span><span className="tc-mail-item-time">{x.time}</span></span>
                      <span className="tc-mail-item-subj">{x.subj}</span>
                      <span className="tc-mail-item-snip">{x.snip}</span>
                    </span>
                  </button>
                ))}
              </>
            ) : null}
          </section>
          <article className="tc-mail-reader" id="tc-mail-reader" aria-live="polite">
            {vm ? <Fragment key={m.v}><Reader V={V} r={vm.reader} /></Fragment> : null}
          </article>
        </div>
      </div>
    </div>
  );
}

/* ── the side-by-side reader ── */
function Dock({ V }) {
  const d = V.dock.vm;
  return (
    <aside id="tc-mail-dock" className="tc-mail-dock" aria-label="Email reference">
      {d ? (
        <>
          <div className="tc-mail-dock-head">
            <span className="tc-mail-dock-kicker">{ICON.MAIL}{' Reference'}</span>
            <button type="button" className="tc-mail-dock-link" onClick={() => V.tcMailOpen(d.id)}>Open in Mail</button>
            <button type="button" className="tc-mail-dock-close" onClick={() => V.tcMailUndock()} aria-label="Close reference">&times;</button>
          </div>
          <div className="tc-mail-dock-body" key={V.dock.v}><MailContent V={V} c={d.content} /></div>
        </>
      ) : null}
    </aside>
  );
}

/* ── new-mail toasts ── */
function Toasts({ V }) {
  return (
    <div id="tc-mail-toasts" className="tc-mail-toasts" role="status" aria-live="polite">
      {V.toasts.list.map((t) => (
        <div key={t.n} className={'tc-mail-toast' + (t.show ? ' show' : '')} data-mail={t.id}>
          <span className="tc-mail-toast-avatar" style={{ background: t.bg }}>{t.initials}</span>
          <span className="tc-mail-toast-text">
            <span className="tc-mail-toast-kicker">New email</span>
            <strong>{t.sender}</strong>
            <span className="tc-mail-toast-subj">{t.subj}</span>
          </span>
          <button type="button" className="tc-mail-toast-open" onClick={() => V.tcMailOpen(t.id)}>Open</button>
          <button type="button" className="tc-mail-toast-x" onClick={() => V.tcMailDismissToast(t.id)} aria-label="Dismiss">&times;</button>
        </div>
      ))}
    </div>
  );
}

/* ── the decision modal (its backdrop click is a listener, not an onclick) ── */
const BTN = { color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 28px', fontSize: '14px', fontWeight: 700, cursor: 'pointer' };
function DecModal({ V }) {
  const ref = useRef(null);
  useEffect(() => {
    const m = ref.current;
    const on = (e) => { if (e.target === m) V.caNewCloseDec(); };
    m.addEventListener('click', on);
    return () => m.removeEventListener('click', on);
  }, [V]);
  const d = V.modal.vm;
  return (
    <div ref={ref} id="wf-dec-modal" className={'wf-dec-modal' + (V.modal.open ? ' open' : '')}>
      <div className="wf-dec-modal-inner" id="wf-dec-modal-inner" data-dec-id={V.modal.decId || undefined}>
        {d ? (
          <>
            <button className="wf-dec-modal-close" onClick={() => V.caNewCloseDec()}>&times;</button>
            <h3>{d.q}</h3>
            {d.last
              ? (
                <>
                  {d.choices.map((c, i) => <button key={i} className={c.cls} disabled>{c.t}</button>)}
                  <div className={'lc-fb show ' + (d.last.ok ? 'good' : 'bad')}><strong>{d.last.ok ? 'Correct!' : 'Not quite right.'}</strong>{' ' + d.fb}</div>
                  <div style={{ textAlign: 'center', marginTop: '18px' }}>
                    {d.last.ok
                      ? <button style={{ background: 'var(--v-cyan)', ...BTN }} onClick={() => V.caNewCloseDec()}>Continue &rarr;</button>
                      : <button style={{ background: 'var(--v-ink)', ...BTN }} onClick={() => V.caNewRetryDec(d.id)}>Try again</button>}
                  </div>
                </>
              )
              : d.choices.map((c, i) => <button key={i} className="lc-choice" onClick={() => V.caNewDecide(d.id, i)}>{c.t}</button>)}
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ── the compose contact dropdown ── */
function ContactDrop({ d }) {
  const V = d.V;
  const st = { display: d.display };
  if (d.pos) { st.top = d.pos.top; st.left = d.pos.left; st.width = d.pos.width; }
  return (
    <div className="wf-contact-dropdown" style={st}>
      {d.items == null ? null
        : d.items.length
          ? d.items.map((c) => (
            <div key={c.key} className="wf-contact-option" onMouseDown={() => V.caNewSelectContact(c.ckey, c.field, c.name, c.email)}>
              <div className="wf-contact-opt-avatar" dangerouslySetInnerHTML={H(c.initials)} />
              <div className="wf-contact-opt-info">
                <div className="wf-contact-opt-name">{c.name + ' '}<span className="wf-contact-opt-role">{'(' + c.role + ')'}</span></div>
                <div className="wf-contact-opt-email">{c.email}</div>
              </div>
            </div>
          ))
          : <div style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--v-muted)' }}>No matching contacts</div>}
    </div>
  );
}

/* the case's layers (Layer({ id, E, A }) of the descriptor) */
export function VaLayer({ id, E }) {
  if (id.indexOf('va-drop:') === 0) { const d = E.vaDrops && E.vaDrops[id]; return d ? <ContactDrop d={d} /> : null; }
  const V = E.va;
  if (!V) return null;
  if (id === 'tc-mail-app') return <MailApp V={V} />;
  if (id === 'tc-mail-dock') return <Dock V={V} />;
  if (id === 'tc-mail-toasts') return <Toasts V={V} />;
  if (id === 'wf-dec-modal') return <DecModal V={V} />;
  return null;
}

/* ── a task's hints in #wf-hint-panel (renderTaskHintsInPanel) ── */
export function VaTaskHint({ E, A, taskId }) {
  const h = TASK_HINTS[taskId];
  const m = E.g.WF_HINT_MENTOR || { initials: 'SP', name: 'Shannon Paschall', role: 'Listing Agent' };
  const [st, reveal] = useHintTiers();
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tiers = [
    { badge: 'Level 1', cls: 'nudge', label: 'The Goal', html: '<p>' + esc(h.l1) + '</p>' },
    { badge: 'Level 2', cls: 'guidance', label: 'Where to Look', html: '<p>' + esc(h.l2) + '</p>' },
    { badge: 'Level 3', cls: 'answer', label: 'Key Facts', html: h.l3 }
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
