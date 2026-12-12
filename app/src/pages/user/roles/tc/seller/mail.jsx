/* ══════════════════════════════════════════════════════════
   The case's Mail (tc-ca-seller-case.js, "Mail app (Outlook-style
   inbox)"): the email list and its state, the slots and task cards of
   the center column, the Mail window, the side-by-side reader and the
   new-mail toasts (the last three are appended to <body>).

   What a part shows is taken when the plain file drew it (its innerHTML)
   and kept until it is drawn again: the Mail window when tcMailRender
   runs, a slot when tcMailRefreshSlots runs, and so on.
   ══════════════════════════════════════════════════════════ */
import { useEffect, useRef } from 'react';
import { H } from '../../engine.jsx';
import { CONTACTS, DOCS, TC_ADDR, CASE_YEAR_SPLIT, MAIL_REPLY_DELAY, MAIL_MONTHS } from './data.js';
import { BODY, CARD } from './bodies.jsx';
import { ICON_MAIL, ICON_INBOX, ICON_SENT, ICON_REPLY, ICON_SPLIT, ICON_CHECK, ICON_DOC } from './icons.jsx';
import { makeEmails } from './emails.js';

export function mail(C) {
  const { g, A, byId, run } = C;
  C.emails = makeEmails(C);
  const TC_EMAILS = C.emails;
  C.mail = { folder: 'inbox', id: null, compose: null, lastFocus: null, justSent: false, made: false, open: false, view: null, n: 0 };
  const M = C.mail;
  C.mailHtml = {};          /* MAIL_HTML: the ids whose body a step registered */
  C.MAIL_TASKS = {};

  /* ── the email list ── */
  const state = C.mailState = () => {
    const r = run();
    if (!r.mail) r.mail = { read: {}, delivered: {}, notified: {}, sent: {}, drafts: {} };
    return r.mail;
  };
  const curStep = () => C.W.step + 1;
  const find = C.mailFind = (id) => { for (let i = 0; i < TC_EMAILS.length; i++) if (TC_EMAILS[i].id === id) return TC_EMAILS[i]; return null; };
  const contact = (key) => CONTACTS[key] || null;
  const sentRecord = (e) => (e && e.composeKey ? state().sent[e.composeKey] : null);
  const isVisible = C.mailIsVisible = (e) => {
    const n = curStep();
    if (e.stepNum < n) return true;
    if (e.composeKey) return !!state().sent[e.composeKey];
    if (e.slot) return !!state().delivered[e.id];
    return typeof e.unlocked === 'function' ? !!e.unlocked(n, run()) : true;
  };
  const isRead = C.mailIsRead = (id) => {
    const e = find(id);
    if (!e || e.folder !== 'inbox') return true;
    return e.stepNum < curStep() || !!state().read[id];
  };
  const time = (e) => { const rec = sentRecord(e); return (rec && rec.time) || e.time || ''; };
  const subject = C.mailSubject = (e) => {
    const rec = sentRecord(e);
    if (rec && rec.subj) return rec.subj;
    if (e.afterKey) {
      const sent = state().sent[e.afterKey];
      if (sent && sent.subj) return 'Re: ' + sent.subj.replace(/^(re:\s*)+/i, '');
    }
    return e.subject || '';
  };
  const snip = C.mailSnip = (e) => {
    const rec = sentRecord(e);
    if (rec && rec.body) return rec.body.replace(/\s+/g, ' ').slice(0, 140);
    return e.snip || '';
  };
  const timeValue = (e) => {
    const m = /^([A-Za-z]{3}) (\d+)\D+(\d+):(\d+) (AM|PM)/.exec(time(e));
    if (!m) return 0;
    const h = parseInt(m[3], 10) % 12 + (m[5] === 'PM' ? 12 : 0);
    return new Date((MAIL_MONTHS[m[1]] || 0) >= 9 && CASE_YEAR_SPLIT ? CASE_YEAR_SPLIT - 1 : (CASE_YEAR_SPLIT || 2026), MAIL_MONTHS[m[1]] || 0, parseInt(m[2], 10), h, parseInt(m[4], 10)).getTime();
  };
  C.mailSortNewest = (a, b) => timeValue(b) - timeValue(a);
  const list = C.mailList = (folder) => TC_EMAILS.filter((e) => e.folder === folder && isVisible(e)).sort(C.mailSortNewest);
  const shortTime = C.mailShortTime = (e) => String(time(e)).split('·')[0].trim();
  const longTime = (e) => {
    const v = timeValue(e);
    if (!v) return time(e);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date(v).getDay()] + ', ' + String(time(e)).replace(' ·', ', ' + new Date(v).getFullYear() + ' ·');
  };

  /* mcard(id, from, body, o): the email as a card (its subject is read when it is drawn) */
  const card = (id) => {
    const meta = CARD[id], o = meta.o || {}, c = CONTACTS[meta.from] || {};
    const badge = o.badge === undefined ? c.brokerage : o.badge;
    const to = o.to || ('To: <strong>Maria Rodriguez</strong> &lt;' + TC_ADDR + '&gt;');
    return (
      <div className="wf-email-inbox-wrap">
        <div className="wf-email">
          <div className="wf-email-header">
            <div className="wf-email-subject-bar"><h3 className="wf-email-subject">{subject(find(id))}</h3></div>
            <div className="wf-email-sender-profile">
              <div className="wf-email-avatar-wrap"><div className="wf-email-avatar" style={c.color ? { background: c.color } : undefined} dangerouslySetInnerHTML={H(c.initials)} /></div>
              <div className="wf-email-sender-info">
                <div className="wf-email-sender-line">
                  <span className="wf-email-sender-name" dangerouslySetInnerHTML={H(o.fromName || c.name)} />
                  <span className="wf-email-sender-addr" dangerouslySetInnerHTML={H('&lt;' + (o.addr || c.email) + '&gt;')} />
                  {badge ? <span className="wf-badge-broker" dangerouslySetInnerHTML={H(badge)} /> : null}
                </div>
                <div className="wf-email-recipient-line"><span dangerouslySetInnerHTML={H(to)} /></div>
              </div>
            </div>
          </div>
          <div className="wf-email-body">
            {BODY[id]}
            {o.attach ? (
              <div className="tc-mail-attach">
                <div className="tc-mail-attach-label">Attachments</div>
                {o.attach.map((k) => (
                  <button key={k} type="button" className="tc-mail-attach-chip" onClick={() => g.caNewOpen(k)}>{ICON_DOC}<span dangerouslySetInnerHTML={H(DOCS[k] ? DOCS[k][1] : k)} /></button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };
  const body = C.mailBody = (id) => (C.mailHtml[id] ? card(id) : null);

  /* ── the center column's slot of an email ── */
  const slotClass = (id) => {
    const e = find(id) || {};
    const delivered = isVisible(e);
    if (isRead(id) && delivered) return ' is-read';
    if (!delivered && e.arrival === 'reply') return ' is-pending';
    return '';
  };
  const notice = (id) => {
    const e = find(id) || {};
    return (
      <>
        <div className="tc-mail-notice">
          <div className="tc-mail-notice-icon">{ICON_MAIL}<span className="tc-mail-notice-dot"></span></div>
          <div className="tc-mail-notice-text">
            <span className="tc-mail-notice-kicker">{'New email · ' + shortTime(e)}</span>
            <strong>{e.senderName || ''}</strong>
            <span className="tc-mail-notice-subj">{subject(e)}</span>
          </div>
          <button type="button" className="tc-mail-notice-btn" onClick={() => g.tcMailOpen(id)}>Open in Mail &rarr;</button>
        </div>
        <p className="tc-mail-notice-hint">Read this email in Mail to continue.</p>
      </>
    );
  };
  const receipt = (id) => {
    const e = find(id) || {};
    return (
      <div className="tc-mail-receipt">
        <span className="tc-mail-receipt-avatar" style={{ background: e.avatarBg }}>{e.avatarInitials || ''}</span>
        <span className="tc-mail-receipt-text">
          <span className="tc-mail-receipt-kicker">{ICON_CHECK}{' Read · ' + shortTime(e)}</span>
          <strong>{e.senderName || ''}</strong>
          <span className="tc-mail-receipt-subj">{subject(e)}</span>
          {e.snip ? <span className="tc-mail-receipt-snip">{e.snip}</span> : null}
        </span>
        <span className="tc-mail-receipt-actions">
          <button type="button" className="tc-mail-receipt-btn" onClick={() => g.tcMailDock(id)}>{ICON_SPLIT} View side by side</button>
          <button type="button" className="tc-mail-receipt-link" onClick={() => g.tcMailOpen(id)}>Open in Mail</button>
        </span>
      </div>
    );
  };
  const slotInner = (id) => {
    const e = find(id) || {};
    if (!isVisible(e) && e.arrival === 'reply') {
      const waiting = e.afterKey ? !!state().sent[e.afterKey] : (typeof e.waitWhen === 'function' && !!e.waitWhen());
      if (!waiting) return null;
      return (
        <div className="tc-mail-waiting">
          <span className="tc-mail-waiting-dots"><i></i><i></i><i></i></span>
          {e.waitText
            ? <span dangerouslySetInnerHTML={H(e.waitText)} />
            : <span>{'Waiting for ' + ((contact(e.senderKey) || {}).name || e.senderName) + '’s reply…'}</span>}
        </div>
      );
    }
    if (!isRead(id)) return notice(id);
    return receipt(id);   /* every slot of this case is a receipt slot (inbox()) */
  };
  /* inbox(id, from, body, o): the email's slot (its body is in bodies.jsx) */
  C.inbox = (id) => {
    C.mailHtml[id] = true;
    const u = C.u('slot:' + id, () => ({ cls: slotClass(id), inner: slotInner(id) }));
    return <div className={'tc-mail-slot' + u.cls} data-mail={id}><SlotInner key={u._n + '.' + (u.k || 0)}>{u.inner}</SlotInner></div>;
  };
  const refreshSlots = C.mailRefreshSlots = (id) => {
    const u = C.cur('slot:' + id);
    if (!u || !document.querySelector('.tc-mail-slot[data-mail="' + id + '"]')) return;
    u.cls = slotClass(id); u.inner = slotInner(id); u.k = (u.k || 0) + 1;
    C.draw();
  };

  /* ── the center column's card for an email to write in Mail ── */
  const taskInner = (key) => {
    const t = C.MAIL_TASKS[key] || {};
    const st = state();
    const sent = st.sent[key];
    const head = <><h4 dangerouslySetInnerHTML={H(t.title)} /><p className="mh-sub" dangerouslySetInnerHTML={H(t.sub)} /></>;
    if (!sent) {
      return (
        <>{head}<div className="mh-actions">
          <button type="button" className="mh-btn" onClick={() => g.tcMailCompose(key)}>{ICON_MAIL}{(st.drafts[key] ? ' Continue your draft in Mail' : ' Write email in Mail') + ' →'}</button>
        </div></>
      );
    }
    return (
      <>{head}<div className="tc-mail-task-sent">
        <span className="tc-mail-task-sent-icon">{ICON_CHECK}</span>
        <span className="tc-mail-task-sent-text"><strong>{'Sent to ' + (sent.to || '')}</strong><em>{(sent.subj || '') + ' · ' + String(sent.time || '').split('·').pop().trim()}</em></span>
        {t.sentId ? <button type="button" className="tc-mail-receipt-link" onClick={() => g.tcMailOpen(t.sentId)}>View in Sent</button> : null}
      </div></>
    );
  };
  C.mailTask = (key, title, sub, sentId, onSent) => {
    C.MAIL_TASKS[key] = { title, sub, sentId, onSent };
    const u = C.u('task:' + key, () => ({ inner: taskInner(key) }));
    return <div className="mh-card tc-mail-task" data-type="compose" data-mail-task={key}><SlotInner key={u._n + '.' + (u.k || 0)}>{u.inner}</SlotInner></div>;
  };
  g.tcMailRefreshTask = (key) => {
    const u = C.cur('task:' + key);
    if (!u || !document.querySelector('[data-mail-task="' + key + '"]')) return;
    u.inner = taskInner(key); u.k = (u.k || 0) + 1;
    C.draw();
  };

  /* Email bodies are registered while their step renders; build every
     step once, off-screen, so earlier and later messages have bodies. */
  let built = false;
  C.ensureBodies = () => {
    if (built) return;
    built = true;
    const keep = {};
    for (let i = 0; i <= 8; i++) keep[i] = g['_caNewSlide' + i];
    const keepCur = g._caNewCurSlide1;
    const keepDocs = C.sideDocsMeta;   /* (a fault of the plain file: the last step built took the sidebar's documents) */
    C.builders.forEach((fn) => { try { fn(); } catch (e) { /* */ } });
    for (let j = 0; j <= 8; j++) g['_caNewSlide' + j] = keep[j];
    g._caNewCurSlide1 = keepCur;
    C.sideDocsMeta = keepDocs;
  };

  /* ── the Mail window ── */
  const ensureApp = () => {
    if (!M.made) { M.made = true; C.layer('tc-mail-app'); }
  };
  const markRead = (id) => {
    const e = find(id);
    if (!e || e.folder !== 'inbox') return;
    const st = state();
    if (!e.arrival) st.delivered[id] = true;
    if (st.read[id]) return;
    st.read[id] = true;
    refreshSlots(id);
    dismissToast(id);
    if (typeof e.onRead === 'function') e.onRead();
    if (typeof g.caNewRefresh === 'function') g.caNewRefresh();
    if (typeof g.tcRefreshInboxList === 'function') g.tcRefreshInboxList();
  };
  const showApp = () => {
    ensureApp();
    undock();
    if (!M.open) M.lastFocus = document.activeElement;
    M.open = true;
    C.draw();
    document.body.classList.add('tc-mail-is-open');
  };
  g.tcMailOpen = (id) => {
    C.ensureBodies();
    M.compose = null;
    const e = id ? find(id) : null;
    /* opened from its center notice before the slot sync ran */
    if (e && e.slot && !e.arrival && !isVisible(e) && e.stepNum === curStep()) state().delivered[e.id] = true;
    if (e && isVisible(e)) {
      M.folder = e.folder;
      M.id = e.id;
    } else {
      const inbox = list('inbox');
      const firstUnread = inbox.filter((m) => !isRead(m.id))[0];
      M.folder = 'inbox';
      M.id = (firstUnread || inbox[0] || {}).id || null;
    }
    if (M.id) markRead(M.id);
    showApp();
    render();
    const closeBtn = document.querySelector('#tc-mail-app .tc-mail-close');
    if (closeBtn) closeBtn.focus();
  };
  g.tcMailClose = () => {
    if (!M.made) return;
    saveDraft();
    M.open = false;
    C.draw();
    document.body.classList.remove('tc-mail-is-open');
    if (M.lastFocus && M.lastFocus.focus) {
      try { M.lastFocus.focus(); } catch (e) { /* */ }
    }
  };
  g.tcMailFolder = (folder) => {
    saveDraft();
    M.compose = null;
    M.folder = folder;
    const l = list(folder);
    M.id = l.length ? l[0].id : null;
    if (M.id) markRead(M.id);
    render();
  };
  g.tcMailSelect = (id) => {
    saveDraft();
    M.compose = null;
    M.id = id;
    markRead(id);
    render();
    const item = document.querySelector('#tc-mail-list .tc-mail-item.active');
    if (item && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
  };

  /* ── writing inside Mail ── */
  const composeOpen = (key) => !!C.COMPOSE_META[key] && !run()['c_' + key];
  g.tcMailCompose = (key) => {
    C.ensureBodies();
    if (!composeOpen(key)) return;
    M.compose = key;
    showApp();
    render();
    const first = document.querySelector('#tc-mail-reader input, #tc-mail-reader textarea');
    if (first) setTimeout(() => { first.focus(); }, 60);
  };
  g.tcMailDiscard = () => {
    saveDraft();
    M.compose = null;
    render();
  };
  const fields = (key) => ({
    to: byId('wf-' + key + '-to'), cc: byId('wf-' + key + '-cc'), subj: byId('wf-' + key + '-subj'), body: byId('wf-' + key + '-body')
  });
  const saveDraft = C.mailSaveDraft = () => {
    const key = M.compose;
    if (!key) return;
    const f = fields(key);
    if (!f.body) return;
    state().drafts[key] = { to: f.to ? f.to.value : '', cc: f.cc ? f.cc.value : '', subj: f.subj ? f.subj.value : '', body: f.body.value };
  };
  const restoreDraft = (key) => {
    C.markDraft(key);
    const d = state().drafts[key];
    if (!d) return;
    const f = fields(key);
    if (f.to && d.to) f.to.value = d.to;
    if (f.cc && d.cc) f.cc.value = d.cc;
    if (f.subj && d.subj) f.subj.value = d.subj;
    if (f.body && d.body) f.body.value = d.body;
  };
  /* called by caNewSubmitCompose once a mail-app email passes validation */
  g.tcMailAfterSend = (key, data) => {
    const st = state();
    let sentEntry = null;
    TC_EMAILS.forEach((e) => { if (e.composeKey === key) sentEntry = e; });
    const meta = C.COMPOSE_META[key] || {};
    st.sent[key] = {
      to: data.to || meta.to || '', cc: data.cc || meta.cc || '',
      subj: data.subj || (sentEntry && sentEntry.subject) || '', body: data.body || '',
      time: (sentEntry && sentEntry.time) || ''
    };
    delete st.drafts[key];
    if (M.compose === key) {
      M.compose = null;
      if (sentEntry) { M.folder = 'sent'; M.id = sentEntry.id; }
      M.justSent = true;
      if (M.made) render();
      M.justSent = false;
    }
    TC_EMAILS.forEach((e) => { if (e.arrival === 'reply' && e.afterKey === key) g.tcMailScheduleReply(e.id); });
    g.tcMailRefreshTask(key);
    const task = C.MAIL_TASKS[key];
    if (task && typeof task.onSent === 'function') task.onSent();
    if (typeof g.tcRefreshInboxList === 'function') g.tcRefreshInboxList();
    A.save();
  };
  /* show the waiting state now and deliver the email a few seconds later */
  g.tcMailScheduleReply = (id, delay) => {
    refreshSlots(id);
    setTimeout(() => { deliver(id, true); }, typeof delay === 'number' ? delay : MAIL_REPLY_DELAY);
  };
  const deliver = (id, toast) => {
    const st = state();
    if (st.delivered[id]) return;
    st.delivered[id] = true;
    const e = find(id);
    refreshSlots(id);
    if (e && toast && !st.notified[id]) {
      st.notified[id] = true;
      showToast(e);
    }
    if (M.made && M.open) render();
    if (typeof g.tcRefreshInboxList === 'function') g.tcRefreshInboxList();
    A.save();
  };

  /* legacy Reply for steps whose compose still lives in the center */
  const replyTarget = (id) => {
    const slot = document.querySelector('#wf-body .tc-mail-slot[data-mail="' + id + '"]');
    if (!slot || !slot.offsetParent) return null;
    for (let n = slot.nextElementSibling; n; n = n.nextElementSibling) {
      const ta = n.matches && n.matches('.wf-compose') ? n.querySelector('textarea') : (n.querySelector ? n.querySelector('.wf-compose textarea') : null);
      if (ta) return ta.readOnly ? null : ta;
    }
    return null;
  };
  g.tcMailReply = (id) => {
    const e = find(id);
    if (e && e.replyKey && composeOpen(e.replyKey) && (!e.replyWhen || e.replyWhen())) {
      g.tcMailCompose(e.replyKey);
      return;
    }
    const ta = replyTarget(id);
    g.tcMailClose();
    if (!ta) return;
    ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (err) { ta.focus(); } }, 450);
  };
  const canReply = (e) => {
    if (e.folder !== 'inbox') return false;
    if (e.replyKey) return composeOpen(e.replyKey) && (!e.replyWhen || e.replyWhen());
    return !!replyTarget(e.id);
  };

  const generic = (e) => {
    const rec = sentRecord(e);
    const c = contact(e.senderKey);
    const addr = e.senderKey === 'tc' ? TC_ADDR : (c ? c.email : '');
    const recipient = e.folder === 'sent'
      ? (rec && rec.to ? <div className="wf-email-recipient-line"><span>{'To: ' + rec.to + (rec.cc ? ' · CC: ' + rec.cc : '')}</span></div> : null)
      : <div className="wf-email-recipient-line"><span>To: <strong>Maria Rodriguez</strong>{' <' + TC_ADDR + '>'}</span></div>;
    return (
      <div className="wf-email tc-mail-generic">
        <div className="wf-email-header">
          <div className="wf-email-subject-bar"><h3 className="wf-email-subject">{subject(e)}</h3></div>
          <div className="wf-email-sender-profile">
            <div className="wf-email-avatar-wrap"><div className="wf-email-avatar" style={{ background: e.avatarBg }}>{e.avatarInitials}</div></div>
            <div className="wf-email-sender-info">
              <div className="wf-email-sender-line">
                <span className="wf-email-sender-name">{e.senderKey === 'tc' ? 'You' : e.senderName}</span>
                {addr ? <span className="wf-email-sender-addr">{'<' + addr + '>'}</span> : null}
              </div>
              {recipient}
            </div>
          </div>
        </div>
        <div className="wf-email-body">{rec && rec.body ? <div className="tc-mail-plain">{rec.body}</div> : <p>{e.snip}</p>}</div>
      </div>
    );
  };
  const readerView = (e) => {
    if (!e) {
      return <div className="tc-mail-empty">{ICON_MAIL}<strong>No message selected</strong><span>Choose an email from the list to read it.</span></div>;
    }
    const past = e.stepNum < curStep();
    let action = canReply(e)
      ? <button type="button" className="tc-mail-reply-btn" onClick={() => g.tcMailReply(e.id)}>{ICON_REPLY} Reply</button>
      : (past ? <span className="tc-mail-readonly">Earlier message &middot; read-only</span> : null);
    if (e.folder === 'sent' && M.justSent) action = <span className="tc-mail-sent-ok">{ICON_CHECK} Sent &middot; submitted for grading</span>;
    return (
      <>
        <div className="tc-mail-reader-bar">
          <span className="tc-mail-reader-meta">{(e.folder === 'sent' ? 'Sent' : 'Inbox') + ' · ' + longTime(e)}</span>
          {action}
        </div>
        <div className="tc-mail-reader-content">{body(e.id) || generic(e)}</div>
      </>
    );
  };
  const composeView = (key) => {
    let target = null;
    TC_EMAILS.forEach((e) => { if (e.replyKey === key) target = e; });
    return (
      <>
        <div className="tc-mail-reader-bar">
          <span className="tc-mail-reader-meta">{'New message' + (target ? ' · replying to ' + target.senderName : '')}</span>
          <button type="button" className="tc-mail-discard" onClick={() => g.tcMailDiscard()}>Save draft &amp; close</button>
        </div>
        <div className="tc-mail-reader-content tc-mail-compose-wrap">{C.composeForm(key)}</div>
      </>
    );
  };

  /* tcMailRender: the folders, the list and the reader drawn again */
  const render = () => {
    const inbox = list('inbox');
    const sent = list('sent');
    const unread = inbox.filter((m) => !isRead(m.id)).length;
    let draftKey = null;
    Object.keys(state().drafts).forEach((k) => { if (composeOpen(k)) draftKey = k; });
    const l = M.folder === 'sent' ? sent : inbox;
    M.n++;
    M.cui = { status: '', statusN: 0, btnHidden: false };   /* the compose form's status line, drawn anew */
    M.view = {
      n: M.n,
      folders: (
        <>
          <button type="button" className={'tc-mail-folder' + (!M.compose && M.folder === 'inbox' ? ' active' : '')} onClick={() => g.tcMailFolder('inbox')}>
            {ICON_INBOX}<span>Inbox</span>{unread ? <b className="tc-mail-count">{unread}</b> : <em>{inbox.length}</em>}
          </button>
          <button type="button" className={'tc-mail-folder' + (!M.compose && M.folder === 'sent' ? ' active' : '')} onClick={() => g.tcMailFolder('sent')}>
            {ICON_SENT}<span>Sent</span><em>{sent.length}</em>
          </button>
          {draftKey || M.compose
            ? (() => {
              const k = M.compose || draftKey;
              return (
                <button type="button" className={'tc-mail-folder' + (M.compose ? ' active' : '')} onClick={() => g.tcMailCompose(k)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" /></svg><span>Draft</span><em>1</em>
                </button>
              );
            })()
            : null}
          <div className="tc-mail-folders-note">New messages arrive as the file moves forward.</div>
        </>
      ),
      list: (
        <>
          <div className="tc-mail-list-head"><strong>{M.folder === 'sent' ? 'Sent' : 'Inbox'}</strong><span>{l.length + ' message' + (l.length === 1 ? '' : 's')}</span></div>
          {!l.length ? <div className="tc-mail-list-empty">{M.folder === 'sent' ? 'Nothing sent yet.' : 'No messages yet.'}</div> : null}
          {l.map((m) => {
            const isUnread = m.folder === 'inbox' && !isRead(m.id);
            const active = !M.compose && m.id === M.id;
            return (
              <button key={m.id} type="button" className={'tc-mail-item' + (isUnread ? ' unread' : '') + (active ? ' active' : '')} onClick={() => g.tcMailSelect(m.id)}>
                <span className="tc-mail-item-avatar" style={{ background: m.avatarBg }}>{m.avatarInitials}</span>
                <span className="tc-mail-item-body">
                  <span className="tc-mail-item-top"><span className="tc-mail-item-from">{m.folder === 'sent' ? 'To: ' + String((sentRecord(m) || {}).to || m.senderName).replace(/\s*<[^>]*>/g, '') : m.senderName}</span><span className="tc-mail-item-time">{shortTime(m)}</span></span>
                  <span className="tc-mail-item-subj">{subject(m)}</span>
                  <span className="tc-mail-item-snip">{snip(m)}</span>
                </span>
              </button>
            );
          })}
        </>
      ),
      compose: M.compose,
      /* the compose form is built on every draw: its status line and button change without tcMailRender */
      reader: M.compose ? ((key) => () => composeView(key))(M.compose) : readerView(M.id ? find(M.id) : null)
    };
    C.draw();
    const readerEl = byId('tc-mail-reader');
    if (readerEl) {
      if (M.compose) restoreDraft(M.compose);
      readerEl.scrollTop = 0;
    }
  };
  /* the compose form's status line (its state lives as long as the form drawn by tcMailRender) */
  C.composeUi = (key) => (M.view && M.view.compose === key ? M.cui : null);

  /* ── the side-by-side reference reader ── */
  C.dock = { id: null, collapsedSidebar: false, made: false, body: null, n: 0 };
  const D = C.dock;
  g.tcMailDock = (id) => {
    C.ensureBodies();
    const e = find(id);
    if (!e) return;
    if (!D.made) { D.made = true; C.layer('tc-mail-dock'); }
    D.id = id;
    D.body = body(id) || generic(e);
    D.n++;
    C.draw();
    if (!document.body.classList.contains('tc-mail-docked')) {
      const panel = byId('tc-sidebar-left');
      D.collapsedSidebar = !!(panel && !panel.classList.contains('collapsed'));
      if (D.collapsedSidebar && typeof g.tcToggleSidebar === 'function') g.tcToggleSidebar();
    }
    document.body.classList.add('tc-mail-docked');
    const b = document.querySelector('#tc-mail-dock .tc-mail-dock-body');
    if (b) b.scrollTop = 0;
  };
  const undock = g.tcMailUndock = () => {
    if (!document.body.classList.contains('tc-mail-docked')) return;
    document.body.classList.remove('tc-mail-docked');
    const panel = byId('tc-sidebar-left');
    if (D.collapsedSidebar && panel && panel.classList.contains('collapsed') && typeof g.tcToggleSidebar === 'function') {
      g.tcToggleSidebar();
    }
    D.collapsedSidebar = false;
    D.id = null;
  };

  /* ── new-mail toasts ── */
  C.toasts = { made: false, list: [], n: 0 };
  const T = C.toasts;
  const showToast = (e) => {
    if (!T.made) { T.made = true; C.layer('tc-mail-toasts'); }
    if (T.list.some((t) => t.id === e.id)) return;
    const t = { id: e.id, key: ++T.n, show: false, bg: e.avatarBg, initials: e.avatarInitials, name: e.senderName, subj: subject(e) };
    T.list.push(t);
    C.draw();
    setTimeout(() => { t.show = true; C.draw(); }, 20);
    setTimeout(() => { dismissToast(e.id); }, 9000);
  };
  const dismissToast = g.tcMailDismissToast = (id) => {
    const t = T.list.find((x) => x.id === id);
    if (!t) return;
    t.show = false;
    C.draw();
    setTimeout(() => { const i = T.list.indexOf(t); if (i > -1) { T.list.splice(i, 1); C.draw(); } }, 250);
  };

  /* Deliver slot emails whose phase is on screen (the center notice
     already announces them, so no toast here) */
  const sync = () => {
    const st = state();
    let changed = false;
    document.querySelectorAll('#wf-body .tc-mail-slot').forEach((el) => {
      if (!el.offsetParent) return;
      const id = el.getAttribute('data-mail');
      const e = find(id);
      if (!e || e.arrival || st.delivered[id]) return;
      st.delivered[id] = true;
      changed = true;
    });
    if (changed && typeof g.tcRefreshInboxList === 'function') g.tcRefreshInboxList();
  };
  /* the plain file watched #wf-body (outside the sidebar) and synced 150 ms after it changed */
  let timer = null;
  const token = {};
  g.__tcCaseToken = token;
  const schedule = () => {
    if (g.__tcCaseToken !== token) return;
    clearTimeout(timer);
    timer = setTimeout(sync, 150);
  };
  if (window.MutationObserver) {
    const inBody = (n) => n.nodeType === 1 && (n.id === 'wf-body' || !!n.querySelector('#wf-body'));
    C.observer = new MutationObserver((muts) => {
      for (let i = 0; i < muts.length; i++) {
        const m = muts[i], t = m.target;
        const inside = t.nodeType === 1 && t.closest && t.closest('#wf-body');
        if (inside && !t.closest('#tc-sidebar-left')) { schedule(); return; }
        if (m.type === 'childList') {
          for (const n of m.addedNodes) if (inBody(n)) { schedule(); return; }
          for (const n of m.removedNodes) if (inBody(n)) { schedule(); return; }
        }
      }
    });
    C.observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  }
}

const SlotInner = ({ children }) => children;

/* ── the layers on <body> ── */
export function MailApp({ C }) {
  const M = C.mail, g = C.g;
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (ev) => {
      if (!M.open) return;
      if (ev.key === 'Escape') { g.tcMailClose(); return; }
      if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !M.compose && !/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) {
        const l = C.mailList(M.folder);
        let idx = -1;
        for (let i = 0; i < l.length; i++) { if (l[i].id === M.id) idx = i; }
        const next = l[idx + (ev.key === 'ArrowDown' ? 1 : -1)];
        if (next) { ev.preventDefault(); g.tcMailSelect(next.id); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const v = M.view;
  return (
    <div id="tc-mail-app" className={'tc-mail-app' + (M.open ? ' open' : '')} role="dialog" aria-modal="true" aria-label="Mail" ref={ref}>
      <div className="tc-mail-backdrop" onClick={() => g.tcMailClose()}></div>
      <div className="tc-mail-window">
        <header className="tc-mail-topbar">
          <div className="tc-mail-brand"><span className="tc-mail-brand-icon">{ICON_MAIL}</span><strong>Mail</strong><span className="tc-mail-account">{TC_ADDR}</span></div>
          <div className="tc-mail-case">Listing file &middot; 8638 Hollywood Blvd &middot; Escrow 004274-PA</div>
          <button type="button" className="tc-mail-close" onClick={() => g.tcMailClose()} aria-label="Close mail" title="Close (Esc)">&times;</button>
        </header>
        <div className="tc-mail-body">
          <nav className="tc-mail-folders" id="tc-mail-folders" aria-label="Folders"><SlotInner key={v ? v.n : 0}>{v ? v.folders : null}</SlotInner></nav>
          <section className="tc-mail-list" id="tc-mail-list" aria-label="Messages"><SlotInner key={v ? v.n : 0}>{v ? v.list : null}</SlotInner></section>
          <article className="tc-mail-reader" id="tc-mail-reader" aria-live="polite"><SlotInner key={v ? v.n : 0}>{v ? (typeof v.reader === 'function' ? v.reader() : v.reader) : null}</SlotInner></article>
        </div>
      </div>
    </div>
  );
}
export function MailDock({ C }) {
  const D = C.dock, g = C.g;
  return (
    <aside id="tc-mail-dock" className="tc-mail-dock" aria-label="Email reference">
      {D.n ? (
        <SlotInner key={D.n}>
          <div className="tc-mail-dock-head">
            <span className="tc-mail-dock-kicker">{ICON_MAIL} Reference</span>
            <button type="button" className="tc-mail-dock-link" onClick={() => g.tcMailOpen(D.id)}>Open in Mail</button>
            <button type="button" className="tc-mail-dock-close" onClick={() => g.tcMailUndock()} aria-label="Close reference">&times;</button>
          </div>
          <div className="tc-mail-dock-body">{D.body}</div>
        </SlotInner>
      ) : null}
    </aside>
  );
}
export function MailToasts({ C }) {
  const g = C.g;
  return (
    <div id="tc-mail-toasts" className="tc-mail-toasts" role="status" aria-live="polite">
      {C.toasts.list.map((t) => (
        <div key={t.key} className={'tc-mail-toast' + (t.show ? ' show' : '')} data-mail={t.id}>
          <span className="tc-mail-toast-avatar" style={{ background: t.bg }}>{t.initials}</span>
          <span className="tc-mail-toast-text">
            <span className="tc-mail-toast-kicker">New email</span>
            <strong>{t.name}</strong>
            <span className="tc-mail-toast-subj">{t.subj}</span>
          </span>
          <button type="button" className="tc-mail-toast-open" onClick={() => g.tcMailOpen(t.id)}>Open</button>
          <button type="button" className="tc-mail-toast-x" onClick={() => g.tcMailDismissToast(t.id)} aria-label="Dismiss">&times;</button>
        </div>
      ))}
    </div>
  );
}
