/* ══════════════════════════════════════════════════════════
   California buyer case: what tc-ca-new-case.js appended to <body> — the
   Mail app (#tc-mail-app), the side-by-side reader (#tc-mail-dock), the
   new-mail toasts (#tc-mail-toasts), the compose contact dropdown (one per
   install, never taken away) and the full-screen RPA once it is opened.
   ══════════════════════════════════════════════════════════ */
import { Fragment } from 'react';
import { H } from '../../engine.jsx';
import { ICON, TC_ADDR, MailContent, ComposeAttach } from './view.jsx';
import { ZfDocLayer } from './appview.jsx';

/* ── a compose form (compose()), drawn in the Mail reader ── */
function Field({ X, k, name, label, ph }) {
  return (
    <div className="wf-compose-field wf-compose-field-interactive">
      <span className="wf-compose-lbl">{label}</span>
      <input type="text" id={'wf-' + k + '-' + name} className="wf-compose-input-interactive" placeholder={ph} autoComplete="off"
        onInput={() => X.caNewFilterContacts(k, name)} onFocus={() => X.caNewShowContacts(k, name)} onBlur={() => X.caNewHideContacts(k, name)} />
      <div id={'wf-' + k + '-' + name + '-suggestions'} className="wf-contact-dropdown" style={{ display: 'none' }}></div>
    </div>
  );
}
function Compose({ X, c }) {
  const k = c.key;
  const st = X.mail.status && X.mail.status.key === k && !X.mail.status.ok ? X.mail.status : null;
  const opts = { textareaId: 'wf-' + k + '-body', statusElId: 'wf-' + k + '-body-status', btnId: 'wf-' + k + '-body-btn', role: 'tc', scenarioId: c.scenario, scenarioPrompt: c.prompt, maxScore: 5 };
  return (
    <div className="wf-compose">
      <div className="wf-compose-topbar">
        <div className="wf-compose-tab"><span className="wf-compose-dot"></span> New Message &middot; Draft</div>
        <div className="wf-compose-audit-badge">{ICON.LOCK} Transaction file audit trail</div>
      </div>
      <div className="wf-compose-header">
        <Field X={X} k={k} name="to" label="To:" ph={'Type a name or email…'} />
        <Field X={X} k={k} name="cc" label="CC:" ph={'Optional…'} />
        <div className="wf-compose-field"><span className="wf-compose-lbl">Subject:</span><input type="text" id={'wf-' + k + '-subj'} className="wf-compose-input-interactive" defaultValue="" placeholder="Property or client and the purpose of the email" /></div>
      </div>
      {c.attach ? <ComposeAttach X={X} attach={c.attach} /> : null}
      <div className="wf-compose-body">
        {c.inst ? <div className="wf-compose-prompt-hint" dangerouslySetInnerHTML={H('<strong>TC Task:</strong> ' + c.inst)} /> : null}
        {c.choices
          ? (
            <div className="tc-draft-pick">
              <label className="tc-draft-pick-title" htmlFor={'wf-' + k + '-tpl'}>Choose a response approach</label>
              <select id={'wf-' + k + '-tpl'} className="tc-draft-select" defaultValue="" onChange={(e) => X.caNewPickDraft(k, e.target.selectedIndex - 1)}>
                <option value="" disabled>{'Select a template…'}</option>
                {c.choices.map((ch, i) => <option key={i} value={String(i)}>{ch.label}</option>)}
              </select>
            </div>
          )
          : null}
        <textarea id={'wf-' + k + '-body'} placeholder={c.choices ? 'Select a template above, then complete the parts in [brackets]…' : 'Write your email here…'}></textarea>
        <div className="wf-compose-actions">
          <button type="button" className="wf-compose-submit" id={'wf-' + k + '-body-btn'} onClick={() => X.caNewSubmitCompose(k, opts)}>Send &amp; Submit for Grading &rarr;</button>
          <button type="button" className="wf-compose-autofill tc-assist" onClick={() => X.caNewAutoCompose(k)}>&#9889; Load TC Standard Draft</button>
        </div>
        <div id={'wf-' + k + '-body-status'} className="small" style={{ marginTop: '8px' }}
          dangerouslySetInnerHTML={H(st ? '<div class="wf-compose-err"><strong>&#9888; ' + st.title + '</strong> ' + st.msg + '</div>' : '')} />
      </div>
    </div>
  );
}

/* ── the Mail app ── */
function Reader({ X, r }) {
  if (r.compose) {
    return (
      <>
        <div className="tc-mail-reader-bar">
          <span className="tc-mail-reader-meta">{'New message' + (r.target ? ' · replying to ' + r.target : '')}</span>
          <button type="button" className="tc-mail-discard" onClick={() => X.tcMailDiscard()}>Save draft &amp; close</button>
        </div>
        <div className="tc-mail-reader-content tc-mail-compose-wrap"><Compose X={X} c={r.compose} /></div>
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
          : a.k === 'reply' ? <button type="button" className="tc-mail-reply-btn" onClick={() => X.tcMailReply(a.id)}>{ICON.REPLY}{' Reply'}</button>
            : a.k === 'readonly' ? <span className="tc-mail-readonly">Earlier message &middot; read-only</span>
              : <span className="tc-mail-sent-ok">{ICON.CHECK}{' Sent · submitted for grading'}</span>}
      </div>
      <div className="tc-mail-reader-content"><MailContent X={X} c={r.content} /></div>
    </>
  );
}
function MailApp({ X }) {
  const m = X.mail, vm = m.vm;
  return (
    <div id="tc-mail-app" className={'tc-mail-app' + (m.open ? ' open' : '')} role="dialog" aria-modal="true" aria-label="Mail">
      <div className="tc-mail-backdrop" onClick={() => X.tcMailClose()}></div>
      <div className="tc-mail-window">
        <header className="tc-mail-topbar">
          <div className="tc-mail-brand"><span className="tc-mail-brand-icon">{ICON.MAIL}</span><strong>Mail</strong><span className="tc-mail-account">{TC_ADDR}</span></div>
          <div className="tc-mail-case">Buyer file &middot; 1634 Benedict Canyon Dr &middot; Escrow 2064-AS</div>
          <button type="button" className="tc-mail-close" onClick={() => X.tcMailClose()} aria-label="Close mail" title="Close (Esc)">&times;</button>
        </header>
        <div className="tc-mail-body">
          <nav className="tc-mail-folders" id="tc-mail-folders" aria-label="Folders">
            {vm ? (
              <>
                <button type="button" className={'tc-mail-folder' + (!vm.compose && vm.folder === 'inbox' ? ' active' : '')} onClick={() => X.tcMailFolder('inbox')}>
                  {ICON.INBOX}<span>Inbox</span>{vm.unread ? <b className="tc-mail-count">{vm.unread}</b> : <em>{vm.inboxN}</em>}
                </button>
                <button type="button" className={'tc-mail-folder' + (!vm.compose && vm.folder === 'sent' ? ' active' : '')} onClick={() => X.tcMailFolder('sent')}>
                  {ICON.SENT}<span>Sent</span><em>{vm.sentN}</em>
                </button>
                {vm.draft
                  ? <button type="button" className={'tc-mail-folder' + (vm.compose ? ' active' : '')} onClick={() => X.tcMailCompose(vm.draft)}>{ICON.PEN}<span>Draft</span><em>1</em></button>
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
                  <button key={x.id} type="button" className={'tc-mail-item' + (x.unread ? ' unread' : '') + (x.active ? ' active' : '')} onClick={() => X.tcMailSelect(x.id)}>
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
            {vm ? <Fragment key={m.v}><Reader X={X} r={vm.reader} /></Fragment> : null}
          </article>
        </div>
      </div>
    </div>
  );
}

/* ── the side-by-side reader ── */
function Dock({ X }) {
  const d = X.dock.vm;
  return (
    <aside id="tc-mail-dock" className="tc-mail-dock" aria-label="Email reference">
      {d ? (
        <>
          <div className="tc-mail-dock-head">
            <span className="tc-mail-dock-kicker">{ICON.MAIL}{' Reference'}</span>
            <button type="button" className="tc-mail-dock-link" onClick={() => X.tcMailOpen(d.id)}>Open in Mail</button>
            <button type="button" className="tc-mail-dock-close" onClick={() => X.tcMailUndock()} aria-label="Close reference">&times;</button>
          </div>
          <div className="tc-mail-dock-body" key={X.dock.v}><MailContent X={X} c={d.content} /></div>
        </>
      ) : null}
    </aside>
  );
}

/* ── new-mail toasts ── */
function Toasts({ X }) {
  return (
    <div id="tc-mail-toasts" className="tc-mail-toasts" role="status" aria-live="polite">
      {X.toasts.list.map((t) => (
        <div key={t.n} className={'tc-mail-toast' + (t.show ? ' show' : '')} data-mail={t.id}>
          <span className="tc-mail-toast-avatar" style={{ background: t.bg }}>{t.initials}</span>
          <span className="tc-mail-toast-text">
            <span className="tc-mail-toast-kicker">New email</span>
            <strong>{t.sender}</strong>
            <span className="tc-mail-toast-subj">{t.subj}</span>
          </span>
          <button type="button" className="tc-mail-toast-open" onClick={() => X.tcMailOpen(t.id)}>Open</button>
          <button type="button" className="tc-mail-toast-x" onClick={() => X.tcMailDismissToast(t.id)} aria-label="Dismiss">&times;</button>
        </div>
      ))}
    </div>
  );
}

/* ── the compose contact dropdown ── */
function ContactDrop({ d }) {
  const X = d.X;
  const st = { display: d.display };
  if (d.pos) { st.top = d.pos.top; st.left = d.pos.left; st.width = d.pos.width; }
  return (
    <div className="wf-contact-dropdown" style={st}>
      {d.items == null ? null
        : d.items.length
          ? d.items.map((c, i) => (
            <div key={i} className="wf-contact-option" onMouseDown={() => X.caNewSelectContact(c.key, c.field, c.name, c.email)}>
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
export function CnLayer({ id, E }) {
  if (id.indexOf('cn-drop:') === 0) { const d = E.cnDrops && E.cnDrops[id]; return d ? <ContactDrop d={d} /> : null; }
  const X = E.cn;
  if (!X) return null;
  if (id === 'tc-mail-app') return <MailApp X={X} />;
  if (id === 'tc-mail-dock') return <Dock X={X} />;
  if (id === 'tc-mail-toasts') return <Toasts X={X} />;
  if (id === 'zfo:bc-zf-doc-modal') return <ZfDocLayer X={X} />;
  return null;
}
