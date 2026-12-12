/* ══════════════════════════════════════════════════════════
   California buyer case: fill-in forms, chip pickers, compose tasks with the
   contact dropdown, the sub-step decks and their refresh, the state checks
   and the case reset (assets/js/tc-ca-new-case.js). Each region the plain
   file rewrote in place (innerHTML, className, style.display) keeps a view
   model on the node the step was built with (X.screen is the step on
   screen); the views draw it.
   ══════════════════════════════════════════════════════════ */
import { CONTACTS, CONTACT_ORDER, CONTACT_MATCH } from './data.js';
import { tcCaseFieldValue } from '../actions.js';
import { currentUser, loginUrl, pagePath, submitEmail } from '../../../../../lib/core.js';

export function flowPart(X) {
  const { E, A } = X;
  const byId = (id) => document.getElementById(id);
  const draw = () => E.draw();
  const scr = () => X.screen;

  X.caNewResetCase = () => {
    X.DEC_LAST = {};
    X.SS_STATE = {};
    E.g.SS_STATE = E.g.caNewSsState = X.SS_STATE;
    X._tcMail.compose = null;
    X.pendingReveal = null;
    E.g._caNewSlide0 = 0;
    E.g._caNewSlide1 = 0;
    E.g._caNewCurSlide1 = 0;
    E.g._caNewDeckState1 = null;
    for (let i = 2; i <= 8; i++) E.g['_caNewSlide' + i] = null;
    E.g._caNewSsStage = null;
    if (document.body) {
      document.body.style.overflow = '';
      /* the two zipForm modals (the first found by id: the copy in the step, when there is one) */
      const S = scr();
      const inline = !!(S && S.zf && !X.zfMoved(S) && document.getElementById('bc-zf'));
      if (inline) { S.zf.ui.modal = false; S.zf.ui.docOpen = false; } else if (X.zfDoc.B) X.zfDoc.B.zf.ui.docOpen = false;
      draw();
    }
  };

  /* ── fill-in forms ── */
  const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9$%,.]/g, '');
  X.toMoney = (v) => { const s = String(v || '').replace(/[^0-9.]/g, ''); return s === '' ? NaN : parseFloat(s); };
  X.toDate = (v) => {
    v = String(v || '').trim().toLowerCase();
    const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    const pad = (n) => (n < 10 ? '0' : '') + n;
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
    if (m) return m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]);
    m = /(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{2,4})/.exec(v);
    if (m) { let y = +m[3]; if (y < 100) y += 2000; return y + '-' + pad(+m[1]) + '-' + pad(+m[2]); }
    m = /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})?/.exec(v);
    if (m) return (m[3] || '2026') + '-' + pad(MONTHS[m[1]]) + '-' + pad(+m[2]);
    return '';
  };
  const isRight = (row, val) => {
    if (row.kind === 'select') return val === row.ans;
    if (row.kind === 'date') return X.toDate(val) === row.ans;
    if (row.kind === 'money') return Math.abs(X.toMoney(val) - row.ans) < 0.005;
    const n = norm(val);
    if (!n) return false;
    return row.ans.some((a) => n.indexOf(norm(a)) > -1);
  };
  const resultText = (rows, res) => {
    if (!res) return '';
    const n = res.filter(Boolean).length;
    return n === rows.length ? 'All ' + n + ' match the file.' : n + ' of ' + rows.length + ' match. Fix the red ones.';
  };
  /* form(): the node a step is built with (the inputs keep what was typed: they are not drawn again) */
  X.formNode = (id, title, sub, opts) => {
    opts = opts || {};
    const rows = X.FORMS[id];
    const s = X.run();
    const vals = s['v_' + id] || [];
    const res = s['r_' + id];
    const n = rows.length;
    return { t: 'form', id, title, sub, rows, one: !!opts.one, cols: n <= 5 ? n : (n === 6 ? 3 : 4),
      vals: rows.map((r, i) => (vals[i] !== undefined ? vals[i] : '')), flash: 0,
      vm: { rowCls: rows.map((r, i) => (res ? (res[i] ? ' ok' : ' no') : '')), ans: !!s['s_' + id],
        res: resultText(rows, res), resCls: res ? (res.indexOf(false) > -1 ? ' bad' : ' good') : '', showBtn: !!(res && res.indexOf(false) > -1) } };
  };
  X.caNewSave = (id, i, v) => {
    const s = X.run();
    (s['v_' + id] = s['v_' + id] || [])[i] = v;
  };
  X.caNewCheck = (id) => {
    const rows = X.FORMS[id], s = X.run();
    const res = rows.map((r, i) => {
      const el = byId(id + '-' + i);
      const v = el ? el.value : '';
      X.caNewSave(id, i, v);
      return isRight(r, v);
    });
    s['r_' + id] = res;
    if (!s['c_' + id]) { s['c_' + id] = 1; X.record(res.indexOf(false) === -1); }
    const S = scr(), node = S && S.forms[id];
    const all = res.indexOf(false) === -1;
    if (node) {
      node.vm.rowCls = res.map((ok) => (ok ? ' ok' : ' no'));
      node.vm.res = resultText(rows, res);
      node.vm.resCls = all ? ' good' : ' bad';
      node.vm.showBtn = !all;
      if (all) node.flash++;
    }
    draw();
  };
  X.caNewAutoFill = (id) => {
    X.FORMS[id].forEach((r, i) => {
      const el = byId(id + '-' + i);
      if (!el) return;
      if (r.kind === 'select') el.value = r.ans;
      else if (r.kind === 'date' || r.kind === 'money') el.value = tcCaseFieldValue(r, r.ans);
      else el.value = Array.isArray(r.ans) ? r.show.split('(')[0].trim() : r.ans;
      X.caNewSave(id, i, el.value);
    });
    X.caNewCheck(id);
  };
  X.caNewShow = (id) => {
    X.run()['s_' + id] = 1;
    const S = scr();
    if (S && S.forms[id]) S.forms[id].vm.ans = true;
    draw();
  };

  /* ── chip pickers ── */
  X.pickerVM = (id) => {
    const p = X.PICKS[id], s = X.run();
    const on = s['p_' + id] || [];
    const done = !!s['pd_' + id];
    const chips = p.items.map((it, i) => {
      const sel = on.indexOf(i) > -1;
      return { t: it.t, sub: it.sub, cls: 'mh-chip' + (sel ? ' on' : '') + (done ? ((sel === it.ok) ? ' ok' : ' no') : '') };
    });
    const right = done && p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
    return { id, done, chips, right, fb: p.fb };
  };
  const setPick = (id) => { const S = scr(); if (S && S.picks[id]) S.picks[id].vm = X.pickerVM(id); };
  X.caNewRetryPick = (id) => { delete X.run()['pd_' + id]; setPick(id); draw(); };
  X.caNewToggle = (id, i) => {
    const s = X.run();
    if (s['pd_' + id]) return;
    const on = s['p_' + id] = s['p_' + id] || [];
    const k = on.indexOf(i);
    if (k > -1) on.splice(k, 1); else on.push(i);
    setPick(id);
    draw();
  };
  X.caNewAutoPick = (id) => {
    const s = X.run(), p = X.PICKS[id];
    s['p_' + id] = [];
    p.items.forEach((it, i) => { if (it.ok) s['p_' + id].push(i); });
    setPick(id);
    draw();
    X.caNewPickCheck(id);
  };
  X.caNewPickCheck = (id) => {
    const s = X.run(), p = X.PICKS[id], on = s['p_' + id] || [];
    s['pd_' + id] = 1;
    const right = p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
    X.record(right);
    setPick(id);
    const S = scr();
    if (right && S && S.picks[id]) S.picks[id].flash++;
    draw();
  };

  /* ── compose tasks and the contact dropdown ── */
  const CASE_DIRECTORY = CONTACT_ORDER.map((k) => {
    const c = CONTACTS[k];
    return { key: k, name: c.name, role: c.role + ' · ' + c.brokerage, email: c.email, initials: c.initials };
  });
  /* the dropdown is appended to <body> the first time it is needed and stays there (one per install) */
  const drop = () => {
    if (!X.dropKey) {
      E.cnDropN = (E.cnDropN || 0) + 1;
      X.dropKey = 'cn-drop:' + E.cnDropN;
      E.cnDrops = E.cnDrops || {};
      E.cnDrops[X.dropKey] = { display: 'none', items: null, pos: null, X };
      A.layerAdd(X.dropKey, X.DESC);
    }
    return E.cnDrops[X.dropKey];
  };
  const position = (input) => {
    const r = input.getBoundingClientRect();
    drop().pos = { top: (r.bottom + 4) + 'px', left: r.left + 'px', width: r.width + 'px' };
  };
  X.caNewShowContacts = (key, field) => { X.caNewFilterContacts(key, field); };
  X.caNewFilterContacts = (key, field) => {
    const input = byId('wf-' + key + '-' + field);
    const d = drop();
    if (!input) { draw(); return; }
    const parts = String(input.value || '').split(',');
    const q = parts[parts.length - 1].trim().toLowerCase();
    if (!q) { d.display = 'none'; draw(); return; }
    const filtered = CASE_DIRECTORY.filter((c) => {
      if (input.value.toLowerCase().indexOf(c.email) > -1) return false;
      return c.name.toLowerCase().indexOf(q) !== -1 || c.email.toLowerCase().indexOf(q) !== -1 || c.role.toLowerCase().indexOf(q) !== -1;
    });
    d.items = filtered.map((c) => ({ ...c, key, field }));
    d.display = 'block';
    position(input);
    draw();
  };
  X.caNewSelectContact = (key, field, name, email) => {
    const input = byId('wf-' + key + '-' + field);
    if (input) {
      const parts = String(input.value || '').split(',');
      parts[parts.length - 1] = ' ' + name + ' <' + email + '>';
      input.value = parts.join(',').replace(/^\s+/, '') + ', ';
      input.focus();
    }
    drop().display = 'none';
    if (X.mail.status && X.mail.status.key === key) X.mail.status = null;
    draw();
  };
  X.caNewHideContacts = () => {
    setTimeout(() => { drop().display = 'none'; draw(); }, 200);
  };

  X.caNewMarkDraft = (key) => {
    const sel = X.run()['dsel_' + key];
    const dd = byId('wf-' + key + '-tpl');
    if (dd && typeof sel === 'number') dd.selectedIndex = sel + 1;
  };
  const clearStatus = (key) => { if (X.mail.status && X.mail.status.key === key) { X.mail.status = null; draw(); } };
  X.caNewPickDraft = (key, i) => {
    const c = (X.COMPOSE_CHOICES[key] || [])[i];
    if (!c) return;
    X.run()['dsel_' + key] = i;
    const meta = X.COMPOSE_META[key] || {};
    const set = (name, v) => { const el = byId('wf-' + key + '-' + name); if (el && !el.value) el.value = v || ''; };
    set('to', c.to || meta.to);
    set('cc', c.cc === undefined ? meta.cc : c.cc);
    set('subj', meta.subj);
    const ta = byId('wf-' + key + '-body');
    if (ta) { ta.value = c.body; ta.focus(); }
    clearStatus(key);
    X.caNewMarkDraft(key);
  };
  X.caNewAutoCompose = (key) => {
    const meta = X.COMPOSE_META[key] || {};
    (X.COMPOSE_CHOICES[key] || []).forEach((c, i) => { if (c.ok) { X.run()['dsel_' + key] = i; X.caNewMarkDraft(key); } });
    const set = (name, v) => { const el = byId('wf-' + key + '-' + name); if (el) el.value = v || ''; };
    set('to', meta.to);
    set('cc', meta.cc);
    set('subj', meta.subj);
    const ta = byId('wf-' + key + '-body');
    if (ta) {
      if (X.COMPOSE_ANS[key]) ta.value = X.COMPOSE_ANS[key];
      ta.readOnly = false;
    }
    clearStatus(key);
  };
  const composeErr = (key, title, msg, focusEl) => {
    X.mail.status = { key, title, msg };
    draw();
    if (focusEl && focusEl.focus) focusEl.focus();
  };
  const hasContact = (text, key) => {
    const t = String(text || '').toLowerCase();
    return (CONTACT_MATCH[key] || []).some((m) => t.indexOf(m) > -1);
  };
  /* SCApp.submitEmailStep (app-core.js): the email is filed for grading */
  const submitEmailStep = (opts) => {
    const me = currentUser();
    if (!me) { window.location.href = loginUrl(pagePath(window.location.pathname)); return; }
    const ta = byId(opts.textareaId);
    if (!ta) return;
    const text = (ta.value || '').trim();
    if (text.length < (opts.minLen || 25)) return;
    submitEmail({ userId: me.id, role: opts.role, scenarioId: opts.scenarioId, scenarioPrompt: opts.scenarioPrompt, text, maxScore: opts.maxScore || 5 });
    ta.setAttribute('readonly', 'readonly');
    X.mail.status = { key: opts.key, ok: true };
  };
  X.caNewSubmitCompose = (key, opts) => {
    const ta = byId(opts.textareaId);
    const text = ((ta && ta.value) || '').trim();
    const toEl = byId('wf-' + key + '-to');
    const ccEl = byId('wf-' + key + '-cc');
    const subjEl = byId('wf-' + key + '-subj');
    const rules = X.COMPOSE_RULES[key] || {};
    const toVal = toEl ? toEl.value.trim().replace(/,\s*$/, '') : '';
    const ccVal = ccEl ? ccEl.value.trim().replace(/,\s*$/, '') : '';
    const subjVal = subjEl ? subjEl.value.trim() : '';
    const err = (t, m, f) => composeErr(key, t, m, f);

    const choices = X.COMPOSE_CHOICES[key];
    if (choices) {
      const sel = X.run()['dsel_' + key];
      if (sel === undefined || !choices[sel]) return err('Pick a template:', 'Choose the approach you want to take, then complete it.', null);
      if (!choices[sel].ok) {
        if (!X.run()['dcw_' + key]) { X.run()['dcw_' + key] = 1; X.record(false); }
        return err('Rethink this reply before you send it.', choices[sel].fb, null);
      }
      if (/\[[^\]]+\]/.test(text)) return err('Complete the draft:', 'Replace the parts in [brackets] with the real details before sending.', ta);
    }
    if (!toVal) return err('Recipient missing:', 'Add who this email goes to in the <strong>To:</strong> field.', toEl);
    const needs = rules.need || [];
    for (let i = 0; i < needs.length; i++) {
      const n = needs[i];
      const where = n[1] === 'to' ? toVal : toVal + ' ' + ccVal;
      if (!hasContact(where, n[0])) return err(n[1] === 'to' ? 'Check the To: field.' : 'Someone is missing.', n[2], n[1] === 'to' ? toEl : ccEl);
    }
    const nevers = rules.never || [];
    for (let j = 0; j < nevers.length; j++) {
      if (hasContact(toVal + ' ' + ccVal, nevers[j][0])) return err('Check the recipients.', nevers[j][1], ccEl);
    }
    if (!subjVal) return err('Subject missing:', 'Write a subject that names the file and the purpose of the email.', subjEl);
    const subjKeys = rules.subj || ['benedict', '1634'];
    const sl = subjVal.toLowerCase();
    if (!subjKeys.some((k) => sl.indexOf(k) > -1)) {
      return err('Subject too vague:', rules.subjMsg || 'Name the property (1634 Benedict Canyon Dr) so everyone can file it with the right transaction.', subjEl);
    }
    if (text.length < (opts.minLen || 60)) return err('Email body incomplete:', 'Write the full email before sending.', ta);

    submitEmailStep({ ...opts, key });
    const s = X.run();
    s['c_' + key] = 1;
    if (!s['dcw_' + key]) X.record(true);
    if (X.TC_EMAILS.some((m) => m.composeKey === key)) X.tcMailAfterSend(key, { to: toVal, cc: ccVal, subj: subjVal, body: text });
  };

  /* ══════════ the sub-step decks (all 8 steps) ══════════ */
  const subCur = (n) => { const v = E.g['_caNewSlide' + n]; return typeof v === 'number' ? v : 0; };
  const subOk = (n, i) => { const s = (X.SUBS[n] || [])[i]; return !s || !s.ok || !!s.ok(); };
  const pillState = (n, i, cur) => {
    if (i === cur) return 'active';
    for (let j = 0; j < i; j++) { if (!subOk(n, j)) return 'locked'; }
    return subOk(n, i) ? 'done' : 'upcoming';
  };
  X.deckNode = (n, subs, contLabel) => {
    X.SUBS[n] = subs;
    const cur = Math.min(subCur(n), subs.length - 1);
    return { t: 'deck', n, subs, contLabel,
      vm: { pills: subs.map((s, i) => pillState(n, i, cur)), shown: cur, enter: {}, err: {}, errShown: {},
        nextHidden: subs.map((s, i) => !!(s.app && !subOk(n, i))) } };
  };
  const deckOn = (n) => { const S = scr(); return S && S.deck && S.deck.n === n ? S.deck : null; };
  const showErr = (n, i, msg) => {
    const d = deckOn(n);
    if (!d) return;
    d.vm.err[i] = msg;
    d.vm.errShown[i] = true;
    draw();
    const el = byId('bc-s' + n + '-p' + i + '-err');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const subShow = (n, idx) => {
    E.g['_caNewSlide' + n] = idx;
    const d = deckOn(n);
    if (d) {
      d.vm.shown = idx;
      d.vm.enter = { [idx]: true };
      d.vm.errShown = {};
    }
    X.caNewRefresh();
    const top = document.querySelector('#wf-body .tc-step-header-card');
    if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  /* Next checks the forms and pickers of the part on screen */
  const autoCheck = (n, i) => {
    const ph = byId('bc-s' + n + '-p' + i);
    if (!ph) return;
    Object.keys(X.FORMS).forEach((id) => {
      const first = byId(id + '-0');
      if (first && ph.contains(first) && first.offsetParent) X.caNewCheck(id);
    });
    Object.keys(X.PICKS).forEach((id) => {
      const el = byId(id);
      if (el && ph.contains(el) && el.offsetParent && !X.run()['pd_' + id]) X.caNewPickCheck(id);
    });
  };
  const errOf = (s) => (typeof s.err === 'function' ? s.err() : s.err) || 'Finish this part first.';
  X.caNewGoSub = (n, idx) => {
    const subs = X.SUBS[n] || [];
    const cur = subCur(n);
    if (idx > cur) {
      for (let i = 0; i < idx; i++) {
        const s = subs[i];
        if (i === cur) autoCheck(n, i);
        if (!subOk(n, i)) {
          if (i !== cur) subShow(n, i);
          showErr(n, i, errOf(s));
          X.caNewRefresh();
          return;
        }
      }
    }
    subShow(n, idx);
  };
  X.caNewFinishStep = (n) => {
    const subs = X.SUBS[n] || [];
    const cur = subCur(n);
    for (let i = 0; i < subs.length; i++) {
      if (i === cur) autoCheck(n, i);
      if (!subOk(n, i)) {
        if (i !== cur) subShow(n, i);
        showErr(n, i, errOf(subs[i]));
        return;
      }
    }
    A.wfNext();
  };

  /* pills and conditional blocks follow the case state */
  X.caNewRefresh = () => {
    if (E.cn !== X) return;
    const n = E.wf.step + 1;
    const subs = X.SUBS[n] || [];
    const cur = subCur(n);
    const d = deckOn(n);
    if (d) subs.forEach((s, i) => {
      d.vm.pills[i] = pillState(n, i, cur);
      if (s.app) d.vm.nextHidden[i] = !subOk(n, i);
    });
    const S = scr();
    if (S) S.whens.forEach((w) => {
      const fn = X.BC_IF[w.key];
      const on = typeof fn === 'function' && !!fn();
      const was = w.vm.on;
      w.vm.on = on;
      if (on && !was) w.vm.enter = true;
    });
    A.save();
    draw();
  };
  X.whenNode = (key, fn, children, display) => {
    X.BC_IF[key] = fn;
    return { t: 'when', key, display: display || null, children, vm: { on: !!fn(), enter: false } };
  };

  /* ── state checks ── */
  X.readOk = (id) => { const e = X.tcMailFind(id); return !!e && X.tcMailIsVisible(e) && X.tcMailIsRead(id); };
  X.replyOk = (key, id) => !!X.run()['c_' + key] && X.readOk(id);
  X.formOk = (id) => { const r = X.run()['r_' + id]; return !!(r && r.length && r.indexOf(false) === -1); };
  X.pickOk = (id) => {
    const s = X.run(), p = X.PICKS[id];
    if (!p || !s['pd_' + id]) return false;
    const on = s['p_' + id] || [];
    return p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
  };
  X.decOk = (id) => X.run()['d_' + id] !== undefined;
  X.replyErr = (who) => 'Write your email in Mail, send it, and open ' + who + '&rsquo;s reply.';
}
