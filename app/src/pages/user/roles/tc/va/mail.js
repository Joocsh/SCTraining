/* ══════════════════════════════════════════════════════════
   Virginia case: the mail app's logic (assets/js/tc-va-case.js, "Mail app").
   TC_EMAILS is the one registry; the center column shows only the state of
   an email (mailSlot): a "new email" notice until it is opened in Mail, then
   a read receipt. Replies arrive MAIL_REPLY_DELAY after the email they
   answer; task emails are written inside Mail.
   What the plain file wrote with innerHTML is a view model here, made at the
   moment the plain file made its HTML, and drawn by mail-view.jsx / view.jsx.
   ══════════════════════════════════════════════════════════ */
import { TC_NAME, TC_ADDR, TC_FIRST, CONTACTS, CASE_YEAR_SPLIT } from './data.js';
import { makeEmails } from './sim.js';

const MAIL_REPLY_DELAY = 4000;
const MAIL_MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

export function mailPart(V) {
  const { E, A } = V;
  const byId = (id) => document.getElementById(id);
  const draw = () => E.draw();

  V.MAIL_HTML = {};
  V.SLOT_OPTS = {};
  V.COMPOSE_HTML = {};
  V.COMPOSE_META = {};
  V.MAIL_TASKS = {};
  V.TC_EMAILS = makeEmails(() => V.caNewRefresh());
  V._tcMailBuilt = false;
  V._tcMail = { folder: 'inbox', id: null, compose: null, lastFocus: null };
  V._tcDock = { id: null, collapsedSidebar: false };
  /* the layers (made the first time they are needed, as the plain file appended them) */
  V.mail = { made: false, open: false, v: 0, vm: null, status: null };
  V.dock = { made: false, v: 0, vm: null };
  V.toasts = { made: false, list: [], n: 0 };

  const st = () => V.tcMailState();
  V.tcMailState = () => {
    const r = V.run();
    if (!r.mail) r.mail = { read: {}, delivered: {}, notified: {}, sent: {}, drafts: {} };
    return r.mail;
  };
  V.tcMailCurStep = () => E.wf.step + 1;
  V.tcMailFind = (id) => {
    for (let i = 0; i < V.TC_EMAILS.length; i++) if (V.TC_EMAILS[i].id === id) return V.TC_EMAILS[i];
    return null;
  };
  V.tcMailContact = (key) => CONTACTS[key] || null;
  const sentRecord = (e) => (e && e.composeKey ? st().sent[e.composeKey] : null);
  V.tcMailSentRecord = sentRecord;
  V.tcMailIsVisible = (e) => {
    const n = V.tcMailCurStep();
    if (e.stepNum < n) return true;
    if (e.composeKey) return !!st().sent[e.composeKey];
    if (e.slot) return !!st().delivered[e.id];
    return typeof e.unlocked === 'function' ? !!e.unlocked(n, V.run()) : true;
  };
  V.tcMailIsRead = (id) => {
    const e = V.tcMailFind(id);
    if (!e || e.folder !== 'inbox') return true;
    return e.stepNum < V.tcMailCurStep() || !!st().read[id];
  };
  const time = (e) => { const rec = sentRecord(e); return (rec && rec.time) || e.time || ''; };
  V.tcMailSubject = (e) => {
    const rec = sentRecord(e);
    if (rec && rec.subj) return rec.subj;
    if (e.afterKey) {
      const sent = st().sent[e.afterKey];
      if (sent && sent.subj) return 'Re: ' + sent.subj.replace(/^(re:\s*)+/i, '');
    }
    return e.subject || '';
  };
  V.tcMailSnip = (e) => {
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
  V.tcMailSortNewest = (a, b) => timeValue(b) - timeValue(a);
  V.tcMailList = (folder) => V.TC_EMAILS.filter((e) => e.folder === folder && V.tcMailIsVisible(e)).sort(V.tcMailSortNewest);
  V.tcMailShortTime = (e) => String(time(e)).split('·')[0].trim();
  const longTime = (e) => {
    const v = timeValue(e);
    if (!v) return time(e);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date(v).getDay()] + ', ' + String(time(e)).replace(' ·', ', ' + new Date(v).getFullYear() + ' ·');
  };
  /* an email's card (MAIL_HTML holds the function mcard() made) */
  V.tcMailBody = (id) => { const h = V.MAIL_HTML[id]; return typeof h === 'function' ? h() : h; };

  /* ── center-column slot ── */
  V.mailSlot = (id, html, opts) => {
    V.MAIL_HTML[id] = html;
    V.SLOT_OPTS[id] = opts || {};
    const node = V.node({ t: 'slot', id, vm: V.slotVM(id) });
    V.B.slots.push(node);
    return node;
  };
  V.slotVM = (id) => ({ cls: slotClass(id), inner: slotInner(id) });
  const slotClass = (id) => {
    const e = V.tcMailFind(id) || {};
    const delivered = V.tcMailIsVisible(e);
    if (V.tcMailIsRead(id) && delivered) return ' is-read';
    if (!delivered && e.arrival === 'reply') return ' is-pending';
    return '';
  };
  const slotInner = (id) => {
    const e = V.tcMailFind(id) || {};
    const opts = V.SLOT_OPTS[id] || {};
    if (!V.tcMailIsVisible(e) && e.arrival === 'reply') {
      const waiting = e.afterKey ? !!st().sent[e.afterKey] : (typeof e.waitWhen === 'function' && !!e.waitWhen());
      if (!waiting) return { k: 'empty' };
      return { k: 'wait', text: e.waitText || null, who: (V.tcMailContact(e.senderKey) || {}).name || e.senderName };
    }
    if (!V.tcMailIsRead(id)) return { k: 'notice', id, time: V.tcMailShortTime(e), sender: e.senderName || '', subj: V.tcMailSubject(e) };
    if (opts.receipt) return { k: 'receipt', id, bg: e.avatarBg, initials: e.avatarInitials || '', time: V.tcMailShortTime(e), sender: e.senderName || '', subj: V.tcMailSubject(e), snip: e.snip || '' };
    return { k: 'body', card: V.tcMailBody(id) };
  };
  V.tcMailRefreshSlots = (id) => {
    const S = V.screen;
    if (S) S.slots.forEach((node) => { if (node.id === id) node.vm = V.slotVM(id); });
    draw();
  };

  /* Email bodies are registered while their step is built: build every step
     once, off-screen, so earlier and later messages have bodies. */
  V.tcMailEnsureBodies = () => {
    if (V._tcMailBuilt) return;
    V._tcMailBuilt = true;
    const keep = {};
    for (let i = 0; i <= 8; i++) keep[i] = E.g['_caNewSlide' + i];
    const keepCur = E.g._caNewCurSlide1;
    const keepDocs = V._sideDocsMeta;
    for (let n = 0; n < 8; n++) { try { V.buildStep(n); } catch (e) { /* as the plain file */ } }
    for (let j = 0; j <= 8; j++) E.g['_caNewSlide' + j] = keep[j];
    E.g._caNewCurSlide1 = keepCur;
    V._sideDocsMeta = keepDocs;
  };

  /* ── the app ── */
  const ensureApp = () => {
    if (!V.mail.made) {
      V.mail.made = true;
      A.layerAdd('tc-mail-app', V.DESC);
      draw();
      document.addEventListener('keydown', V.mailKeydown);
    }
  };
  /* the app's document keydown listener (added each time the app is made) */
  V.mailKeydown = (ev) => {
    if (!V.mail.open) return;
    if (ev.key === 'Escape') { V.tcMailClose(); return; }
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !V._tcMail.compose && !/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) {
      const list = V.tcMailList(V._tcMail.folder);
      let idx = -1;
      for (let i = 0; i < list.length; i++) { if (list[i].id === V._tcMail.id) idx = i; }
      const next = list[idx + (ev.key === 'ArrowDown' ? 1 : -1)];
      if (next) { ev.preventDefault(); V.tcMailSelect(next.id); }
    }
  };

  const markRead = (id) => {
    const e = V.tcMailFind(id);
    if (!e || e.folder !== 'inbox') return;
    const s = st();
    if (!e.arrival) s.delivered[id] = true;
    if (s.read[id]) return;
    s.read[id] = true;
    V.tcMailRefreshSlots(id);
    V.tcMailDismissToast(id);
    if (typeof e.onRead === 'function') e.onRead();
    V.caNewRefresh();
    V.tcRefreshInboxList();
  };
  const showApp = () => {
    ensureApp();
    V.tcMailUndock();
    if (!V.mail.open) V._tcMail.lastFocus = document.activeElement;
    V.mail.open = true;
    document.body.classList.add('tc-mail-is-open');
    draw();
  };

  V.tcMailOpen = (id) => {
    V.tcMailEnsureBodies();
    V._tcMail.compose = null;
    const e = id ? V.tcMailFind(id) : null;
    /* opened from its center notice before the slot sync ran */
    if (e && e.slot && !e.arrival && !V.tcMailIsVisible(e) && e.stepNum === V.tcMailCurStep()) st().delivered[e.id] = true;
    if (e && V.tcMailIsVisible(e)) {
      V._tcMail.folder = e.folder;
      V._tcMail.id = e.id;
    } else {
      const inbox = V.tcMailList('inbox');
      const firstUnread = inbox.filter((m) => !V.tcMailIsRead(m.id))[0];
      V._tcMail.folder = 'inbox';
      V._tcMail.id = (firstUnread || inbox[0] || {}).id || null;
    }
    if (V._tcMail.id) markRead(V._tcMail.id);
    showApp();
    render();
    const closeBtn = document.querySelector('#tc-mail-app .tc-mail-close');
    if (closeBtn) closeBtn.focus();
  };
  V.tcMailClose = () => {
    if (!V.mail.made) return;
    V.tcMailSaveDraft();
    V.mail.open = false;
    document.body.classList.remove('tc-mail-is-open');
    draw();
    const lf = V._tcMail.lastFocus;
    if (lf && lf.focus) { try { lf.focus(); } catch (e) { /* */ } }
  };
  V.tcMailFolder = (folder) => {
    V.tcMailSaveDraft();
    V._tcMail.compose = null;
    V._tcMail.folder = folder;
    const list = V.tcMailList(folder);
    V._tcMail.id = list.length ? list[0].id : null;
    if (V._tcMail.id) markRead(V._tcMail.id);
    render();
  };
  V.tcMailSelect = (id) => {
    V.tcMailSaveDraft();
    V._tcMail.compose = null;
    V._tcMail.id = id;
    markRead(id);
    render();
    const item = document.querySelector('#tc-mail-list .tc-mail-item.active');
    if (item && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
  };

  /* ── writing inside Mail ── */
  const composeOpen = (key) => !!V.COMPOSE_HTML[key] && !V.run()['c_' + key];
  V.tcMailComposeOpen = composeOpen;
  V.tcMailCompose = (key) => {
    V.tcMailEnsureBodies();
    if (!composeOpen(key)) return;
    V._tcMail.compose = key;
    showApp();
    render();
    const first = document.querySelector('#tc-mail-reader input, #tc-mail-reader textarea');
    if (first) setTimeout(() => { first.focus(); }, 60);
  };
  V.tcMailDiscard = () => {
    V.tcMailSaveDraft();
    V._tcMail.compose = null;
    render();
  };
  const fields = (key) => ({
    to: byId('wf-' + key + '-to'),
    cc: byId('wf-' + key + '-cc'),
    subj: byId('wf-' + key + '-subj'),
    body: byId('wf-' + key + '-body')
  });
  V.tcMailSaveDraft = () => {
    const key = V._tcMail.compose;
    if (!key) return;
    const f = fields(key);
    if (!f.body) return;
    st().drafts[key] = { to: f.to ? f.to.value : '', cc: f.cc ? f.cc.value : '', subj: f.subj ? f.subj.value : '', body: f.body.value };
  };
  const restoreDraft = (key) => {
    V.caNewMarkDraft(key);
    const d = st().drafts[key];
    if (!d) return;
    const f = fields(key);
    if (f.to && d.to) f.to.value = d.to;
    if (f.cc && d.cc) f.cc.value = d.cc;
    if (f.subj && d.subj) f.subj.value = d.subj;
    if (f.body && d.body) f.body.value = d.body;
  };
  /* called by caNewSubmitCompose once a mail-app email passes validation */
  V.tcMailAfterSend = (key, data) => {
    const s = st();
    let sentEntry = null;
    V.TC_EMAILS.forEach((e) => { if (e.composeKey === key) sentEntry = e; });
    const meta = V.COMPOSE_META[key] || {};
    s.sent[key] = {
      to: data.to || meta.to || '',
      cc: data.cc || meta.cc || '',
      subj: data.subj || (sentEntry && sentEntry.subject) || '',
      body: data.body || '',
      time: (sentEntry && sentEntry.time) || ''
    };
    delete s.drafts[key];
    if (V._tcMail.compose === key) {
      V._tcMail.compose = null;
      if (sentEntry) { V._tcMail.folder = 'sent'; V._tcMail.id = sentEntry.id; }
      V._tcMail.justSent = true;
      if (V.mail.made) render();
      V._tcMail.justSent = false;
    }
    V.TC_EMAILS.forEach((e) => { if (e.arrival === 'reply' && e.afterKey === key) V.tcMailScheduleReply(e.id); });
    V.tcMailRefreshTask(key);
    const task = V.MAIL_TASKS[key];
    if (task && typeof task.onSent === 'function') task.onSent();
    V.tcRefreshInboxList();
    A.save();
  };
  /* show the waiting state now and deliver the email a few seconds later */
  V.tcMailScheduleReply = (id, delay) => {
    V.tcMailRefreshSlots(id);
    setTimeout(() => { deliver(id, true); }, typeof delay === 'number' ? delay : MAIL_REPLY_DELAY);
  };

  /* center-column card for an email the associate has to write in Mail */
  V.mailTask = (key, title, sub, sentId, onSent) => {
    V.MAIL_TASKS[key] = { title, sub, sentId, onSent };
    const node = V.node({ t: 'task', key, vm: taskVM(key) });
    V.B.tasks.push(node);
    return node;
  };
  const taskVM = (key) => {
    const t = V.MAIL_TASKS[key] || {};
    const s = st();
    const sent = s.sent[key];
    return { key, title: t.title, sub: t.sub, sentId: t.sentId, draft: !!s.drafts[key],
      sent: sent ? { to: sent.to || '', subj: sent.subj || '', time: String(sent.time || '').split('·').pop().trim() } : null };
  };
  V.tcMailRefreshTask = (key) => {
    const S = V.screen;
    if (S) S.tasks.forEach((node) => { if (node.key === key) node.vm = taskVM(key); });
    draw();
  };
  const deliver = (id, toast) => {
    const s = st();
    if (s.delivered[id]) return;
    s.delivered[id] = true;
    const e = V.tcMailFind(id);
    V.tcMailRefreshSlots(id);
    if (e && toast && !s.notified[id]) {
      s.notified[id] = true;
      V.tcMailToast(e);
    }
    if (V.mail.made && V.mail.open) render();
    V.tcRefreshInboxList();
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
  V.tcMailReply = (id) => {
    const e = V.tcMailFind(id);
    if (e && e.replyKey && composeOpen(e.replyKey) && (!e.replyWhen || e.replyWhen())) {
      V.tcMailCompose(e.replyKey);
      return;
    }
    const ta = replyTarget(id);
    V.tcMailClose();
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
    const c = V.tcMailContact(e.senderKey);
    return {
      generic: true, subject: V.tcMailSubject(e), bg: e.avatarBg, initials: e.avatarInitials,
      sender: e.senderKey === 'tc' ? 'You' : e.senderName,
      addr: e.senderKey === 'tc' ? TC_ADDR : (c ? c.email : ''),
      sent: e.folder === 'sent', to: rec && rec.to ? rec.to : '', cc: rec && rec.cc ? rec.cc : '',
      plain: rec && rec.body ? rec.body : null, snip: e.snip
    };
  };
  V.mailContent = (e) => V.tcMailBody(e.id) || genericVM(e);

  const readerVM = (e) => {
    if (!e) return { empty: true };
    const past = e.stepNum < V.tcMailCurStep();
    let action = canReply(e) ? { k: 'reply', id: e.id } : (past ? { k: 'readonly' } : null);
    if (e.folder === 'sent' && V._tcMail.justSent) action = { k: 'sentok' };
    return { meta: (e.folder === 'sent' ? 'Sent' : 'Inbox'), time: longTime(e), action, content: V.mailContent(e) };
  };
  const composeReaderVM = (key) => {
    let target = null;
    V.TC_EMAILS.forEach((e) => { if (e.replyKey === key) target = e; });
    return { compose: V.COMPOSE_HTML[key], target: target ? target.senderName : null };
  };

  function render() {
    const inbox = V.tcMailList('inbox');
    const sent = V.tcMailList('sent');
    const unread = inbox.filter((m) => !V.tcMailIsRead(m.id)).length;
    let draftKey = null;
    Object.keys(st().drafts).forEach((k) => { if (composeOpen(k)) draftKey = k; });
    const T = V._tcMail;
    const list = T.folder === 'sent' ? sent : inbox;
    V.mail.vm = {
      folder: T.folder, compose: T.compose, unread, inboxN: inbox.length, sentN: sent.length,
      draft: draftKey || T.compose ? (T.compose || draftKey) : null,
      list: list.map((m) => ({
        id: m.id, unread: m.folder === 'inbox' && !V.tcMailIsRead(m.id), active: !T.compose && m.id === T.id,
        bg: m.avatarBg, initials: m.avatarInitials,
        from: m.folder === 'sent' ? 'To: ' + String((sentRecord(m) || {}).to || m.senderName).replace(/\s*<[^>]*>/g, '') : m.senderName,
        time: V.tcMailShortTime(m), subj: V.tcMailSubject(m), snip: V.tcMailSnip(m)
      })),
      reader: T.compose ? composeReaderVM(T.compose) : readerVM(T.id ? V.tcMailFind(T.id) : null)
    };
    V.mail.status = null;
    V.mail.v++;
    draw();
    if (T.compose) restoreDraft(T.compose);
    const readerEl = byId('tc-mail-reader');
    if (readerEl) readerEl.scrollTop = 0;
  }
  V.tcMailRender = render;

  /* ── side-by-side reference reader ── */
  V.tcMailDock = (id) => {
    V.tcMailEnsureBodies();
    const e = V.tcMailFind(id);
    if (!e) return;
    if (!V.dock.made) { V.dock.made = true; A.layerAdd('tc-mail-dock', V.DESC); }
    V._tcDock.id = id;
    V.dock.vm = { id, content: V.mailContent(e) };
    V.dock.v++;
    draw();
    if (!document.body.classList.contains('tc-mail-docked')) {
      const panel = byId('tc-sidebar-left');
      V._tcDock.collapsedSidebar = !!(panel && !panel.classList.contains('collapsed'));
      if (V._tcDock.collapsedSidebar) V.tcToggleSidebar();
    }
    document.body.classList.add('tc-mail-docked');
    const body = document.querySelector('#tc-mail-dock .tc-mail-dock-body');
    if (body) body.scrollTop = 0;
  };
  V.tcMailUndock = () => {
    if (!document.body.classList.contains('tc-mail-docked')) return;
    document.body.classList.remove('tc-mail-docked');
    const panel = byId('tc-sidebar-left');
    if (V._tcDock.collapsedSidebar && panel && panel.classList.contains('collapsed')) V.tcToggleSidebar();
    V._tcDock.collapsedSidebar = false;
    V._tcDock.id = null;
  };

  /* ── new-mail toasts ── */
  V.tcMailToast = (e) => {
    if (!V.toasts.made) { V.toasts.made = true; A.layerAdd('tc-mail-toasts', V.DESC); }
    if (V.toasts.list.some((t) => t.id === e.id)) return;
    const t = { id: e.id, n: ++V.toasts.n, show: false, bg: e.avatarBg, initials: e.avatarInitials, sender: e.senderName, subj: V.tcMailSubject(e) };
    V.toasts.list.push(t);
    draw();
    setTimeout(() => { t.show = true; draw(); }, 20);
    setTimeout(() => { V.tcMailDismissToast(e.id); }, 9000);
  };
  V.tcMailDismissToast = (id) => {
    const t = V.toasts.list.find((x) => x.id === id);
    if (!t) return;
    t.show = false;
    draw();
    setTimeout(() => { const i = V.toasts.list.indexOf(t); if (i > -1) { V.toasts.list.splice(i, 1); draw(); } }, 250);
  };

  /* deliver the slot emails whose phase is on screen (the center notice
     already announces them, so no toast here) */
  V.tcMailSync = () => {
    const s = st();
    let changed = false;
    document.querySelectorAll('#wf-body .tc-mail-slot').forEach((el) => {
      if (!el.offsetParent) return;
      const id = el.getAttribute('data-mail');
      const e = V.tcMailFind(id);
      if (!e || e.arrival || s.delivered[id]) return;
      s.delivered[id] = true;
      changed = true;
    });
    if (changed) V.tcRefreshInboxList();
  };

  /* (the persona, for the views) */
  V.TC_NAME = TC_NAME; V.TC_ADDR = TC_ADDR; V.TC_FIRST = TC_FIRST;
}
