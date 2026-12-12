/* ══════════════════════════════════════════════════════════
   California buyer case (assets/js/tc-ca-new-case.js): the case object
   made at each install (E.cn) with its state, the email registry and the
   mail app's logic. TC_EMAILS is the one registry; the center column only
   shows the state of an email (mailSlot): a "new email" notice until it is
   opened in Mail, then a read receipt. Replies arrive MAIL_REPLY_DELAY after
   the email they answer; task emails are written inside Mail.
   What the plain file wrote with innerHTML is a view model here, made at the
   moment the plain file made its HTML, and drawn by the views (*.jsx).
   ══════════════════════════════════════════════════════════ */
import { CONTACTS, EMAILS, DOCS } from './data.js';
import { FORMS, PICKERS, TASKS, COMPOSES } from './forms.js';
import { MAILS as MAILS1 } from './mails1.jsx';
import { MAILS as MAILS2 } from './mails2.jsx';
import { flowPart } from './flow.js';
import { sidePart } from './side.js';
import { appsPart } from './apps.js';
import { stepsPart } from './steps.js';

export const TC_ADDR = 'maria.rodriguez@theagencyre.com';
const CASE_YEAR_SPLIT = 2026;
const MAIL_REPLY_DELAY = 4000;
const MAIL_MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const MAILS = { ...MAILS1, ...MAILS2 };

/* em(): each registry entry filled in as install() did */
function makeEmails(X) {
  return EMAILS.map((src) => {
    const o = { ...src };
    if (o.onRead === '(fn)') o.onRead = () => X.caNewRefresh();
    if (o.replyWhen === '(fn)') o.replyWhen = () => X.pickOk('bc-p-missing');
    if (o.waitWhen === '(fn)') o.waitWhen = () => !!X.run()['zf_submitted_bc-zf'];
    return o;
  });
}

export function makeCase(E, A, DESC) {
  const X = { E, A, DESC };
  const byId = (id) => document.getElementById(id);
  const draw = () => E.draw();
  X.draw = draw;

  X.run = () => {
    const sc = E.wf.active;
    if (!sc) return {};
    if (sc._mhFor !== sc._decisions) { sc._mh = {}; sc._mhFor = sc._decisions; }
    return sc._mh;
  };
  X.record = (ok) => {
    const sc = E.wf.active;
    if (sc && sc._decisions) sc._decisions.push({ correct: !!ok });
    if (byId('wf-eval-container')) A.wfRenderFinalScore('wf-eval-container', 'tc', 'ca-new', 10);
    setTimeout(() => X.caNewRefresh(), 0);
    A.save();
  };
  X.caNewOpen = (key) => { const d = DOCS[key]; if (d) A.wfOpenDoc('../assets/docs/tc-ca-benedict/' + d[0], d[1]); };

  /* ── the registries (every step's, as the off-screen build of tcMailEnsureBodies left them) ── */
  X.TC_EMAILS = makeEmails(X);
  X.MAIL_HTML = {};
  X.SLOT_OPTS = {};
  X.COMPOSE_HTML = {};
  X.COMPOSE_META = {};
  X.COMPOSE_ANS = {};
  X.COMPOSE_RULES = {};
  X.COMPOSE_CHOICES = {};
  X.MAIL_TASKS = {};
  X.FORMS = {};
  X.PICKS = {};
  X.SUBS = {};
  X.BC_IF = {};
  X.DEC_LAST = {};
  X.pendingReveal = null;

  X._tcMailBuilt = false;
  X._tcMail = { folder: 'inbox', id: null, compose: null, lastFocus: null };
  X._tcDock = { id: null, collapsedSidebar: false };
  /* the layers (made the first time they are needed, as the plain file appended them) */
  X.mail = { made: false, open: false, v: 0, vm: null, status: null };
  X.dock = { made: false, v: 0, vm: null };
  X.toasts = { made: false, list: [], n: 0 };

  const st = () => X.tcMailState();
  X.tcMailState = () => {
    const r = X.run();
    if (!r.mail) r.mail = { read: {}, delivered: {}, notified: {}, sent: {}, drafts: {} };
    return r.mail;
  };
  X.tcMailCurStep = () => E.wf.step + 1;
  X.tcMailFind = (id) => {
    for (let i = 0; i < X.TC_EMAILS.length; i++) if (X.TC_EMAILS[i].id === id) return X.TC_EMAILS[i];
    return null;
  };
  X.tcMailContact = (key) => CONTACTS[key] || null;
  const sentRecord = (e) => (e && e.composeKey ? st().sent[e.composeKey] : null);
  X.tcMailSentRecord = sentRecord;
  X.tcMailIsVisible = (e) => {
    const n = X.tcMailCurStep();
    if (e.stepNum < n) return true;
    if (e.composeKey) return !!st().sent[e.composeKey];
    if (e.slot) return !!st().delivered[e.id];
    return typeof e.unlocked === 'function' ? !!e.unlocked(n, X.run()) : true;
  };
  X.tcMailIsRead = (id) => {
    const e = X.tcMailFind(id);
    if (!e || e.folder !== 'inbox') return true;
    return e.stepNum < X.tcMailCurStep() || !!st().read[id];
  };
  const time = (e) => { const rec = sentRecord(e); return (rec && rec.time) || e.time || ''; };
  X.tcMailSubject = (e) => {
    const rec = sentRecord(e);
    if (rec && rec.subj) return rec.subj;
    if (e.afterKey) {
      const sent = st().sent[e.afterKey];
      if (sent && sent.subj) return 'Re: ' + sent.subj.replace(/^(re:\s*)+/i, '');
    }
    return e.subject || '';
  };
  X.tcMailSnip = (e) => {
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
  X.tcMailSortNewest = (a, b) => timeValue(b) - timeValue(a);
  X.tcMailList = (folder) => X.TC_EMAILS.filter((e) => e.folder === folder && X.tcMailIsVisible(e)).sort(X.tcMailSortNewest);
  X.tcMailShortTime = (e) => String(time(e)).split('·')[0].trim();
  const longTime = (e) => {
    const v = timeValue(e);
    if (!v) return time(e);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date(v).getDay()] + ', ' + String(time(e)).replace(' ·', ', ' + new Date(v).getFullYear() + ' ·');
  };

  /* ── an email's card (mcard): its view model, made when the card is shown ── */
  X.att = (keys) => keys.map((k) => [k, DOCS[k] ? DOCS[k][1] : k]);
  const mcard = (id, from, body, o) => () => {
    const c = CONTACTS[from] || {};
    return {
      subject: X.tcMailSubject(X.tcMailFind(id)),
      from: o.fromName || c.name, addr: o.addr || c.email, initials: c.initials,
      badge: o.badge === undefined ? c.brokerage : o.badge, avatarBg: c.color,
      to: o.to || ('To: <strong>Maria Rodriguez</strong> &lt;' + TC_ADDR + '&gt;'),
      body, attach: o.attach ? X.att(o.attach) : null
    };
  };
  X.tcMailBody = (id) => { const h = X.MAIL_HTML[id]; return typeof h === 'function' ? h() : h; };

  /* ── center-column slot: the view model of its class and its inside ── */
  X.slotVM = (id) => ({ cls: slotClass(id), inner: slotInner(id) });
  const slotClass = (id) => {
    const e = X.tcMailFind(id) || {};
    const delivered = X.tcMailIsVisible(e);
    if (X.tcMailIsRead(id) && delivered) return ' is-read';
    if (!delivered && e.arrival === 'reply') return ' is-pending';
    return '';
  };
  const slotInner = (id) => {
    const e = X.tcMailFind(id) || {};
    const opts = X.SLOT_OPTS[id] || {};
    if (!X.tcMailIsVisible(e) && e.arrival === 'reply') {
      const waiting = e.afterKey ? !!st().sent[e.afterKey] : (typeof e.waitWhen === 'function' && !!e.waitWhen());
      if (!waiting) return { k: 'empty' };
      return { k: 'wait', text: e.waitText || null, who: (X.tcMailContact(e.senderKey) || {}).name || e.senderName };
    }
    if (!X.tcMailIsRead(id)) return { k: 'notice', id, time: X.tcMailShortTime(e), sender: e.senderName || '', subj: X.tcMailSubject(e) };
    if (opts.receipt) return { k: 'receipt', id, bg: e.avatarBg, initials: e.avatarInitials || '', time: X.tcMailShortTime(e), sender: e.senderName || '', subj: X.tcMailSubject(e), snip: e.snip || '' };
    return { k: 'body', card: X.tcMailBody(id) };
  };
  X.tcMailRefreshSlots = (id) => {
    const S = X.screen;
    /* the plain page wrote the slot's innerHTML again: its content is new (Slot remounts it on rv) */
    if (S && S.slots[id]) S.slots[id].forEach((node) => { node.vm = X.slotVM(id); node.rv = (node.rv || 0) + 1; });
    draw();
  };

  /* Email bodies are registered while their step is built; every step's are registered at install */
  X.tcMailEnsureBodies = () => { X._tcMailBuilt = true; };

  /* ── the app ── */
  const ensureApp = () => {
    if (!X.mail.made) {
      X.mail.made = true;
      A.layerAdd('tc-mail-app', DESC);
      document.addEventListener('keydown', X.mailKeydown);
      draw();
    }
  };
  X.mailKeydown = (ev) => {
    if (!X.mail.open || E.cn !== X) return;
    if (ev.key === 'Escape') { X.tcMailClose(); return; }
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !X._tcMail.compose && !/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) {
      const list = X.tcMailList(X._tcMail.folder);
      let idx = -1;
      for (let i = 0; i < list.length; i++) { if (list[i].id === X._tcMail.id) idx = i; }
      const next = list[idx + (ev.key === 'ArrowDown' ? 1 : -1)];
      if (next) { ev.preventDefault(); X.tcMailSelect(next.id); }
    }
  };

  const markRead = (id) => {
    const e = X.tcMailFind(id);
    if (!e || e.folder !== 'inbox') return;
    const s = st();
    if (!e.arrival) s.delivered[id] = true;
    if (s.read[id]) return;
    s.read[id] = true;
    X.tcMailRefreshSlots(id);
    X.tcMailDismissToast(id);
    if (typeof e.onRead === 'function') e.onRead();
    X.caNewRefresh();
    X.tcRefreshInboxList();
  };
  const showApp = () => {
    ensureApp();
    X.tcMailUndock();
    if (!X.mail.open) X._tcMail.lastFocus = document.activeElement;
    X.mail.open = true;
    document.body.classList.add('tc-mail-is-open');
    draw();
  };

  X.tcMailOpen = (id) => {
    X.tcMailEnsureBodies();
    X._tcMail.compose = null;
    const e = id ? X.tcMailFind(id) : null;
    /* opened from its center notice before the slot sync ran */
    if (e && e.slot && !e.arrival && !X.tcMailIsVisible(e) && e.stepNum === X.tcMailCurStep()) st().delivered[e.id] = true;
    if (e && X.tcMailIsVisible(e)) {
      X._tcMail.folder = e.folder;
      X._tcMail.id = e.id;
    } else {
      const inbox = X.tcMailList('inbox');
      const firstUnread = inbox.filter((m) => !X.tcMailIsRead(m.id))[0];
      X._tcMail.folder = 'inbox';
      X._tcMail.id = (firstUnread || inbox[0] || {}).id || null;
    }
    if (X._tcMail.id) markRead(X._tcMail.id);
    showApp();
    render();
    const closeBtn = document.querySelector('#tc-mail-app .tc-mail-close');
    if (closeBtn) closeBtn.focus();
  };
  X.tcMailClose = () => {
    if (!X.mail.made) return;
    X.tcMailSaveDraft();
    X.mail.open = false;
    document.body.classList.remove('tc-mail-is-open');
    draw();
    const lf = X._tcMail.lastFocus;
    if (lf && lf.focus) { try { lf.focus(); } catch (e) { /* as it is */ } }
  };
  X.tcMailFolder = (folder) => {
    X.tcMailSaveDraft();
    X._tcMail.compose = null;
    X._tcMail.folder = folder;
    const list = X.tcMailList(folder);
    X._tcMail.id = list.length ? list[0].id : null;
    if (X._tcMail.id) markRead(X._tcMail.id);
    render();
  };
  X.tcMailSelect = (id) => {
    X.tcMailSaveDraft();
    X._tcMail.compose = null;
    X._tcMail.id = id;
    markRead(id);
    render();
    const item = document.querySelector('#tc-mail-list .tc-mail-item.active');
    if (item && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
  };

  /* ── writing inside Mail ── */
  const composeOpen = (key) => !!X.COMPOSE_HTML[key] && !X.run()['c_' + key];
  X.tcMailComposeOpen = composeOpen;
  X.tcMailCompose = (key) => {
    X.tcMailEnsureBodies();
    if (!composeOpen(key)) return;
    X._tcMail.compose = key;
    showApp();
    render();
    const first = document.querySelector('#tc-mail-reader input, #tc-mail-reader textarea');
    if (first) setTimeout(() => { first.focus(); }, 60);
  };
  X.tcMailDiscard = () => {
    X.tcMailSaveDraft();
    X._tcMail.compose = null;
    render();
  };
  const fields = (key) => ({
    to: byId('wf-' + key + '-to'),
    cc: byId('wf-' + key + '-cc'),
    subj: byId('wf-' + key + '-subj'),
    body: byId('wf-' + key + '-body')
  });
  X.tcMailSaveDraft = () => {
    const key = X._tcMail.compose;
    if (!key) return;
    const f = fields(key);
    if (!f.body) return;
    st().drafts[key] = { to: f.to ? f.to.value : '', cc: f.cc ? f.cc.value : '', subj: f.subj ? f.subj.value : '', body: f.body.value };
  };
  const restoreDraft = (key) => {
    X.caNewMarkDraft(key);
    const d = st().drafts[key];
    if (!d) return;
    const f = fields(key);
    if (f.to && d.to) f.to.value = d.to;
    if (f.cc && d.cc) f.cc.value = d.cc;
    if (f.subj && d.subj) f.subj.value = d.subj;
    if (f.body && d.body) f.body.value = d.body;
  };
  /* called by caNewSubmitCompose once a mail-app email passes validation */
  X.tcMailAfterSend = (key, data) => {
    const s = st();
    let sentEntry = null;
    X.TC_EMAILS.forEach((e) => { if (e.composeKey === key) sentEntry = e; });
    const meta = X.COMPOSE_META[key] || {};
    s.sent[key] = {
      to: data.to || meta.to || '',
      cc: data.cc || meta.cc || '',
      subj: data.subj || (sentEntry && sentEntry.subject) || '',
      body: data.body || '',
      time: (sentEntry && sentEntry.time) || ''
    };
    delete s.drafts[key];
    if (X._tcMail.compose === key) {
      X._tcMail.compose = null;
      if (sentEntry) { X._tcMail.folder = 'sent'; X._tcMail.id = sentEntry.id; }
      X._tcMail.justSent = true;
      if (X.mail.made) render();
      X._tcMail.justSent = false;
    }
    X.TC_EMAILS.forEach((e) => { if (e.arrival === 'reply' && e.afterKey === key) X.tcMailScheduleReply(e.id); });
    X.tcMailRefreshTask(key);
    const task = X.MAIL_TASKS[key];
    if (task && typeof task.onSent === 'function') task.onSent();
    X.tcRefreshInboxList();
    A.save();
  };
  /* show the waiting state now and deliver the email a few seconds later */
  X.tcMailScheduleReply = (id, delay) => {
    X.tcMailRefreshSlots(id);
    setTimeout(() => { deliver(id, true); }, typeof delay === 'number' ? delay : MAIL_REPLY_DELAY);
  };

  /* center-column card for an email the associate has to write in Mail */
  X.taskVM = (key) => {
    const t = X.MAIL_TASKS[key] || {};
    const s = st();
    const sent = s.sent[key];
    return { key, title: t.title, sub: t.sub, sentId: t.sentId, draft: !!s.drafts[key],
      sent: sent ? { to: sent.to || '', subj: sent.subj || '', time: String(sent.time || '').split('·').pop().trim() } : null };
  };
  X.tcMailRefreshTask = (key) => {
    const S = X.screen;
    if (S && S.tasks[key]) S.tasks[key].forEach((node) => { node.vm = X.taskVM(key); });
    draw();
  };
  const deliver = (id, toast) => {
    const s = st();
    if (s.delivered[id]) return;
    s.delivered[id] = true;
    const e = X.tcMailFind(id);
    X.tcMailRefreshSlots(id);
    if (e && toast && !s.notified[id]) {
      s.notified[id] = true;
      X.tcMailToast(e);
    }
    if (X.mail.made && X.mail.open) render();
    X.tcRefreshInboxList();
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
  X.tcMailReply = (id) => {
    const e = X.tcMailFind(id);
    if (e && e.replyKey && composeOpen(e.replyKey) && (!e.replyWhen || e.replyWhen())) {
      X.tcMailCompose(e.replyKey);
      return;
    }
    const ta = replyTarget(id);
    X.tcMailClose();
    if (!ta) return;
    ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (err) { ta.focus(); } }, 450);
  };
  const canReply = (e) => {
    if (e.folder !== 'inbox') return false;
    if (e.replyKey) return composeOpen(e.replyKey) && (!e.replyWhen || e.replyWhen());
    return !!replyTarget(e.id);
  };

  /* an email without a registered card (tcMailGenericHtml) */
  const genericVM = (e) => {
    const rec = sentRecord(e);
    const c = X.tcMailContact(e.senderKey);
    return {
      generic: true, subject: X.tcMailSubject(e), bg: e.avatarBg, initials: e.avatarInitials,
      sender: e.senderKey === 'tc' ? 'You' : e.senderName,
      addr: e.senderKey === 'tc' ? TC_ADDR : (c ? c.email : ''),
      sent: e.folder === 'sent', to: rec && rec.to ? rec.to : '', cc: rec && rec.cc ? rec.cc : '',
      plain: rec && rec.body ? rec.body : null, snip: e.snip
    };
  };
  X.mailContent = (e) => X.tcMailBody(e.id) || genericVM(e);

  const readerVM = (e) => {
    if (!e) return { empty: true };
    const past = e.stepNum < X.tcMailCurStep();
    let action = canReply(e) ? { k: 'reply', id: e.id } : (past ? { k: 'readonly' } : null);
    if (e.folder === 'sent' && X._tcMail.justSent) action = { k: 'sentok' };
    return { meta: (e.folder === 'sent' ? 'Sent' : 'Inbox'), time: longTime(e), action, content: X.mailContent(e) };
  };
  const composeReaderVM = (key) => {
    let target = null;
    X.TC_EMAILS.forEach((e) => { if (e.replyKey === key) target = e; });
    return { compose: X.COMPOSE_HTML[key], target: target ? target.senderName : null };
  };

  function render() {
    const inbox = X.tcMailList('inbox');
    const sent = X.tcMailList('sent');
    const unread = inbox.filter((m) => !X.tcMailIsRead(m.id)).length;
    let draftKey = null;
    Object.keys(st().drafts).forEach((k) => { if (composeOpen(k)) draftKey = k; });
    const T = X._tcMail;
    const list = T.folder === 'sent' ? sent : inbox;
    X.mail.vm = {
      folder: T.folder, compose: T.compose, unread, inboxN: inbox.length, sentN: sent.length,
      draft: draftKey || T.compose ? (T.compose || draftKey) : null,
      list: list.map((m) => ({
        id: m.id, unread: m.folder === 'inbox' && !X.tcMailIsRead(m.id), active: !T.compose && m.id === T.id,
        bg: m.avatarBg, initials: m.avatarInitials,
        from: m.folder === 'sent' ? 'To: ' + String((sentRecord(m) || {}).to || m.senderName).replace(/\s*<[^>]*>/g, '') : m.senderName,
        time: X.tcMailShortTime(m), subj: X.tcMailSubject(m), snip: X.tcMailSnip(m)
      })),
      reader: T.compose ? composeReaderVM(T.compose) : readerVM(T.id ? X.tcMailFind(T.id) : null)
    };
    X.mail.status = null;
    X.mail.v++;
    draw();
    if (T.compose) restoreDraft(T.compose);
    const readerEl = byId('tc-mail-reader');
    if (readerEl) readerEl.scrollTop = 0;
  }
  X.tcMailRender = render;

  /* ── side-by-side reference reader ── */
  X.tcMailDock = (id) => {
    X.tcMailEnsureBodies();
    const e = X.tcMailFind(id);
    if (!e) return;
    if (!X.dock.made) { X.dock.made = true; A.layerAdd('tc-mail-dock', DESC); }
    X._tcDock.id = id;
    X.dock.vm = { id, content: X.mailContent(e) };
    X.dock.v++;
    draw();
    if (!document.body.classList.contains('tc-mail-docked')) {
      const panel = byId('tc-sidebar-left');
      X._tcDock.collapsedSidebar = !!(panel && !panel.classList.contains('collapsed'));
      if (X._tcDock.collapsedSidebar) X.tcToggleSidebar();
    }
    document.body.classList.add('tc-mail-docked');
    const body = document.querySelector('#tc-mail-dock .tc-mail-dock-body');
    if (body) body.scrollTop = 0;
  };
  X.tcMailUndock = () => {
    if (!document.body.classList.contains('tc-mail-docked')) return;
    document.body.classList.remove('tc-mail-docked');
    const panel = byId('tc-sidebar-left');
    if (X._tcDock.collapsedSidebar && panel && panel.classList.contains('collapsed')) X.tcToggleSidebar();
    X._tcDock.collapsedSidebar = false;
    X._tcDock.id = null;
  };

  /* ── new-mail toasts ── */
  X.tcMailToast = (e) => {
    if (!X.toasts.made) { X.toasts.made = true; A.layerAdd('tc-mail-toasts', DESC); }
    if (X.toasts.list.some((t) => t.id === e.id)) return;
    const t = { id: e.id, n: ++X.toasts.n, show: false, bg: e.avatarBg, initials: e.avatarInitials, sender: e.senderName, subj: X.tcMailSubject(e) };
    X.toasts.list.push(t);
    draw();
    setTimeout(() => { t.show = true; draw(); }, 20);
    setTimeout(() => { X.tcMailDismissToast(e.id); }, 9000);
  };
  X.tcMailDismissToast = (id) => {
    const t = X.toasts.list.find((x) => x.id === id);
    if (!t) return;
    t.show = false;
    draw();
    setTimeout(() => { const i = X.toasts.list.indexOf(t); if (i > -1) { X.toasts.list.splice(i, 1); draw(); } }, 250);
  };

  /* deliver the slot emails whose phase is on screen (the center notice
     already announces them, so no toast here) */
  X.tcMailSync = () => {
    const s = st();
    let changed = false;
    document.querySelectorAll('#wf-body .tc-mail-slot').forEach((el) => {
      if (!el.offsetParent) return;
      const id = el.getAttribute('data-mail');
      const e = X.tcMailFind(id);
      if (!e || e.arrival || s.delivered[id]) return;
      s.delivered[id] = true;
      changed = true;
    });
    if (changed) X.tcRefreshInboxList();
  };
  /* the plain file watched #wf-body (a MutationObserver made at each install; only the last
     installed case's answers). #wf-body is drawn again at each render here, so its parent is watched. */
  X.watch = () => {
    const token = {};
    E.g.__tcCaseToken = token;
    let timer = null;
    const schedule = () => {
      if (E.g.__tcCaseToken !== token || E.cn !== X) return;
      clearTimeout(timer);
      timer = setTimeout(X.tcMailSync, 150);
    };
    X.watchInit = () => {
      const host = byId('sim-workflow');
      if (X.observer || !host || !window.MutationObserver) return;
      X.observer = new MutationObserver((muts) => {
        for (let i = 0; i < muts.length; i++) {
          const t = muts[i].target;
          if (t !== host && !(t.closest && t.closest('#wf-body'))) continue;
          if (t === host && ![...muts[i].addedNodes, ...muts[i].removedNodes].some((n) => n.id === 'wf-body')) continue;
          if (!(t.closest && t.closest('#tc-sidebar-left'))) { schedule(); return; }
        }
      });
      X.observer.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    };
    X.watchInit();
  };

  /* ── the registries, once (each step registered its own as it was built) ── */
  const compose = (src) => {
    const o = { ...src };
    if (o.ans) X.COMPOSE_ANS[o.key] = o.ans;
    X.COMPOSE_META[o.key] = { to: o.to || '', cc: o.cc || '', subj: o.subj || '' };
    X.COMPOSE_RULES[o.key] = o.rules || {};
    if (o.choices) {
      /* same fixed shuffle as decision(): the right template is not always first */
      let k = 0;
      for (let c = 0; c < o.key.length; c++) k += o.key.charCodeAt(c);
      k = k % o.choices.length;
      o.choices = o.choices.slice(k).concat(o.choices.slice(0, k));
    }
    X.COMPOSE_CHOICES[o.key] = o.choices || null;
    X.COMPOSE_HTML[o.key] = { key: o.key, attach: o.attach || null, inst: o.inst || null, choices: o.choices || null,
      scenario: o.scenario || o.key, prompt: String(o.prompt || '') };
  };
  Object.keys(COMPOSES).forEach((k) => compose(COMPOSES[k]));
  Object.keys(TASKS).forEach((k) => { const t = TASKS[k]; X.MAIL_TASKS[k] = { title: t.title, sub: t.sub, sentId: t.sentId, onSent: undefined }; });
  Object.keys(MAILS).forEach((id) => {
    const m = MAILS[id];
    X.MAIL_HTML[id] = mcard(id, m.from, m.body, m.o || {});
    X.SLOT_OPTS[id] = { receipt: true };
  });
  Object.keys(FORMS).forEach((id) => { X.FORMS[id] = FORMS[id].rows; });
  Object.keys(PICKERS).forEach((id) => { X.PICKS[id] = { items: PICKERS[id].items, fb: PICKERS[id].fb }; });

  flowPart(X);
  sidePart(X);
  appsPart(X);
  stepsPart(X);
  return X;
}
