/* ══════════════════════════════════════════════════════════
   Virginia case: decisions (modal or chat), forms, chip pickers, compose
   tasks with the contact dropdown, the sub-step decks and their refresh
   (assets/js/tc-va-case.js). Each region the plain file rewrote in place
   (innerHTML, className, style.display) keeps a view model on the node the
   step was built with (V.screen is the step on screen); the views draw it.
   ══════════════════════════════════════════════════════════ */
import { CONTACTS, CONTACT_ORDER, CASE_ADDR, VA_SIM_CONTACT_MATCH, VA_STATE_COUNT } from './data.js';
import { tcCaseFieldValue } from '../actions.js';
import { currentUser, loginUrl, pagePath, submitEmail } from '../../../../../lib/core.js';

export function flowPart(V) {
  const { E, A } = V;
  const byId = (id) => document.getElementById(id);
  const draw = () => E.draw();
  const scr = () => V.screen;

  V.DEC = {};
  V.DEC_LAST = {};
  V.FORMS = {};
  V.PICKS = {};
  V.COMPOSE_ANS = {};
  V.COMPOSE_RULES = {};
  V.COMPOSE_CHOICES = {};
  V.REVEAL = {};
  V.pendingReveal = null;
  V.SUBS = {};
  V.BC_IF = {};
  V.modal = { made: false, open: false, decId: null, vm: null };

  V.run = () => {
    const sc = E.wf.active;
    if (!sc) return {};
    if (sc._mhFor !== sc._decisions) { sc._mh = {}; sc._mhFor = sc._decisions; }
    return sc._mh;
  };
  V.record = (ok) => {
    const sc = E.wf.active;
    if (sc && sc._decisions) sc._decisions.push({ correct: !!ok });
    if (byId('wf-eval-container')) A.wfRenderFinalScore('wf-eval-container', 'tc', 'va', VA_STATE_COUNT);
    setTimeout(V.caNewRefresh, 0);
    A.save();
  };

  /* ── decisions ── */
  V.caNewResetCase = () => {
    V.DEC_LAST = {};
    V._tcMail.compose = null;
    V.pendingReveal = null;
    E.g._caNewSlide0 = 0;
    E.g._caNewSlide1 = 0;
    E.g._caNewCurSlide1 = 0;
    E.g._caNewDeckState1 = null;
    for (let i = 2; i <= 8; i++) E.g['_caNewSlide' + i] = null;
    if (document.body) document.body.style.overflow = '';
  };
  V.decision = (id, q, choices, fb, opts) => {
    let k = 0;
    for (let c = 0; c < id.length; c++) k += id.charCodeAt(c);
    k = k % choices.length;
    choices = choices.slice(k).concat(choices.slice(0, k));
    V.DEC[id] = { q, choices, fb, opts };
    const node = V.node({ t: 'dec', id, vm: opts && opts.mode === 'chat' ? chatVM(id) : triggerVM(id) });
    if (!V.B.decs[id]) V.B.decs[id] = node;
    return node;
  };
  const chatHead = (d) => {
    const opts = (d && d.opts) || {};
    return { initials: opts.initials || 'SP', sender: opts.sender || 'Shannon Paschall', role: opts.role || 'Listing Agent · ' + CASE_ADDR, q: d.q };
  };
  function chatVM(id) {
    const d = V.DEC[id];
    const a = V.run()['d_' + id];
    if (a !== undefined) return chatAnsweredVM(id, a);
    const last = V.DEC_LAST[id];
    if (last && !last.ok) return chatAnsweredVM(id, last.idx);
    return { kind: 'chat', id, ...chatHead(d), choices: d.choices.map((c) => ({ t: c.t })) };
  }
  function chatAnsweredVM(id, idx) {
    const d = V.DEC[id];
    const last = V.DEC_LAST[id] || { idx, ok: d.choices[idx].ok };
    const ok = last.ok;
    const choices = d.choices.map((c, i) => {
      let cls = 'wf-chat-option', radio = '';
      if (ok) {
        if (i === idx) { cls += ' selected correct'; radio = '✓'; } else cls += ' dimmed';
      } else if (i === idx) { cls += ' selected wrong'; radio = '✗'; } else if (c.ok) { cls += ' correct'; radio = '✓'; } else cls += ' dimmed';
      return { t: c.t, cls, radio };
    });
    return { kind: 'chat', id, answered: true, ok, ...chatHead(d), choices, fb: d.fb };
  }
  function triggerVM(id) {
    const d = V.DEC[id], a = V.run()['d_' + id];
    const answered = a !== undefined;
    const ok = answered && d.choices[a].ok;
    return { kind: 'trigger', id, answered, state: answered ? (ok ? 'correct' : 'wrong') : 'pending',
      icon: answered ? (ok ? '✓' : '✗') : '?', label: answered ? (ok ? 'Answered correctly' : 'Answered incorrectly') : 'Decision point', q: d.q };
  }
  const setDec = (id, vm) => { const S = scr(); if (S && S.decs[id]) S.decs[id].vm = vm; };
  const hasDec = (id) => { const S = scr(); return !!(S && S.decs[id]); };

  V.caNewChatPick = (id, idx) => {
    const s = V.run(), d = V.DEC[id];
    if (s['d_' + id] !== undefined) return;
    const ok = d.choices[idx].ok;
    V.DEC_LAST[id] = { idx, ok };
    if (!s['dc_' + id]) { s['dc_' + id] = 1; V.record(ok); }
    if (ok) {
      s['d_' + id] = idx;
      if (V.REVEAL[id]) V.pendingReveal = V.REVEAL[id];
    }
    if (hasDec(id)) setDec(id, chatAnsweredVM(id, idx));
    draw();
    if (ok && V.pendingReveal) {
      const target = V.pendingReveal;
      V.pendingReveal = null;
      setTimeout(() => { V.caNewReveal(target); }, 300);
    }
  };
  V.caNewChatRetry = (id) => {
    delete V.DEC_LAST[id];
    if (hasDec(id)) setDec(id, chatVM(id));
    draw();
  };
  const modalVM = (id) => {
    const d = V.DEC[id], last = V.DEC_LAST[id];
    if (!last) return { id, q: d.q, last: null, choices: d.choices.map((c) => ({ t: c.t, cls: 'lc-choice' })) };
    return { id, q: d.q, last, fb: d.fb,
      choices: d.choices.map((c, i) => ({ t: c.t, cls: 'lc-choice' + (c.ok ? ' correct' : '') + (i === last.idx && !c.ok ? ' wrong' : '') })) };
  };
  const ensureModal = () => {
    if (!V.modal.made) { V.modal.made = true; A.layerAdd('wf-dec-modal', V.DESC); }
  };
  V.caNewOpenDec = (id) => {
    ensureModal();
    V.modal.vm = modalVM(id);
    V.modal.decId = id;
    V.modal.open = true;
    document.body.style.overflow = 'hidden';
    draw();
  };
  V.caNewCloseDec = () => {
    if (V.modal.made) { V.modal.open = false; document.body.style.overflow = ''; draw(); }
    if (V.pendingReveal) {
      const target = V.pendingReveal;
      V.pendingReveal = null;
      setTimeout(() => { V.caNewReveal(target); }, 300);
    }
  };
  V.caNewAutoDecide = (id) => {
    const d = V.DEC[id];
    for (let i = 0; i < d.choices.length; i++) {
      if (d.choices[i].ok) {
        if (d.opts && d.opts.mode === 'chat') V.caNewChatPick(id, i);
        else {
          V.caNewDecide(id, i);
          if (V.pendingReveal) { const target = V.pendingReveal; V.pendingReveal = null; V.caNewReveal(target); }
        }
        return;
      }
    }
  };
  V.caNewDecide = (id, i) => {
    const s = V.run(), d = V.DEC[id];
    if (s['d_' + id] !== undefined) return;
    const ok = d.choices[i].ok;
    V.DEC_LAST[id] = { idx: i, ok };
    if (!s['dc_' + id]) { s['dc_' + id] = 1; V.record(ok); }
    if (ok) {
      s['d_' + id] = i;
      if (hasDec(id)) setDec(id, d.opts && d.opts.mode === 'chat' ? chatAnsweredVM(id, i) : triggerVM(id));
      if (V.REVEAL[id]) V.pendingReveal = V.REVEAL[id];
    }
    if (V.modal.made) V.modal.vm = modalVM(id);
    draw();
  };
  V.caNewRetryDec = (id) => {
    delete V.DEC_LAST[id];
    if (V.modal.made) V.modal.vm = modalVM(id);
    draw();
  };

  /* ── fill-in forms ── */
  const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9$%,.]/g, '');
  const toMoney = (v) => { const s = String(v || '').replace(/[^0-9.]/g, ''); return s === '' ? NaN : parseFloat(s); };
  V.toDate = (v) => {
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
    if (row.kind === 'date') return V.toDate(val) === row.ans;
    if (row.kind === 'money') return Math.abs(toMoney(val) - row.ans) < 0.005;
    const n = norm(val);
    if (!n) return false;
    return row.ans.some((a) => n.indexOf(norm(a)) > -1);
  };
  const resultText = (rows, res) => {
    if (!res) return '';
    const n = res.filter(Boolean).length;
    return n === rows.length ? 'All ' + n + ' match the file.' : n + ' of ' + rows.length + ' match. Fix the red ones.';
  };
  V.form = (id, title, sub, rows, opts) => {
    opts = opts || {};
    V.FORMS[id] = rows;
    const s = V.run();
    const vals = s['v_' + id] || [];
    const res = s['r_' + id];
    const n = rows.length;
    const node = V.node({ t: 'form', id, rows, one: !!opts.one, cols: n <= 5 ? n : (n === 6 ? 3 : 4),
      vals: rows.map((r, i) => (vals[i] !== undefined ? vals[i] : '')),
      vm: { rowCls: rows.map((r, i) => (res ? (res[i] ? ' ok' : ' no') : '')), ans: !!s['s_' + id],
        res: resultText(rows, res), resCls: res ? (res.indexOf(false) > -1 ? ' bad' : ' good') : '', showBtn: !!(res && res.indexOf(false) > -1) } });
    const c = V.card(title, sub, node, 'form');
    node.card = c;
    if (!V.B.forms[id]) V.B.forms[id] = node;
    return c;
  };
  V.caNewSave = (id, i, v) => {
    const s = V.run();
    (s['v_' + id] = s['v_' + id] || [])[i] = v;
  };
  V.caNewCheck = (id) => {
    const rows = V.FORMS[id], s = V.run();
    const res = rows.map((r, i) => {
      const el = byId(id + '-' + i);
      const v = el ? el.value : '';
      V.caNewSave(id, i, v);
      return isRight(r, v);
    });
    s['r_' + id] = res;
    if (!s['c_' + id]) { s['c_' + id] = 1; V.record(res.indexOf(false) === -1); }
    const S = scr(), node = S && S.forms[id];
    const all = res.indexOf(false) === -1;
    if (node) {
      node.vm.rowCls = res.map((ok) => (ok ? ' ok' : ' no'));
      node.vm.res = resultText(rows, res);
      node.vm.resCls = all ? ' good' : ' bad';
      node.vm.showBtn = !all;
      if (all) node.card.flash++;
    }
    draw();
    if (all && V.REVEAL[id]) V.caNewReveal(V.REVEAL[id]);
  };
  V.caNewAutoFill = (id) => {
    V.FORMS[id].forEach((r, i) => {
      const el = byId(id + '-' + i);
      if (!el) return;
      if (r.kind === 'select') el.value = r.ans;
      else if (r.kind === 'date' || r.kind === 'money') el.value = tcCaseFieldValue(r, r.ans);
      else el.value = Array.isArray(r.ans) ? r.show.split('(')[0].trim() : r.ans;
      V.caNewSave(id, i, el.value);
    });
    V.caNewCheck(id);
  };
  V.caNewShow = (id) => {
    V.run()['s_' + id] = 1;
    const S = scr();
    if (S && S.forms[id]) S.forms[id].vm.ans = true;
    draw();
  };

  /* ── chip pickers ── */
  V.picker = (id, title, sub, items, fb) => {
    V.PICKS[id] = { items, fb };
    const node = V.node({ t: 'pick', id, vm: pickerVM(id) });
    const c = V.card(title, sub, node, 'picker');
    node.card = c;
    if (!V.B.picks[id]) V.B.picks[id] = node;
    return c;
  };
  function pickerVM(id) {
    const p = V.PICKS[id], s = V.run();
    const on = s['p_' + id] || [];
    const done = !!s['pd_' + id];
    const chips = p.items.map((it, i) => {
      const sel = on.indexOf(i) > -1;
      return { t: it.t, sub: it.sub, cls: 'mh-chip' + (sel ? ' on' : '') + (done ? ((sel === it.ok) ? ' ok' : ' no') : '') };
    });
    const right = done && p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
    return { id, done, chips, right, fb: p.fb };
  }
  const setPick = (id) => { const S = scr(); if (S && S.picks[id]) S.picks[id].vm = pickerVM(id); };
  V.caNewRetryPick = (id) => { delete V.run()['pd_' + id]; setPick(id); draw(); };
  V.caNewToggle = (id, i) => {
    const s = V.run();
    if (s['pd_' + id]) return;
    const on = s['p_' + id] = s['p_' + id] || [];
    const k = on.indexOf(i);
    if (k > -1) on.splice(k, 1); else on.push(i);
    setPick(id);
    draw();
  };
  V.caNewAutoPick = (id) => {
    const s = V.run(), p = V.PICKS[id];
    s['p_' + id] = [];
    p.items.forEach((it, i) => { if (it.ok) s['p_' + id].push(i); });
    setPick(id);
    draw();
    V.caNewPickCheck(id);
  };
  V.caNewPickCheck = (id) => {
    const s = V.run(), p = V.PICKS[id], on = s['p_' + id] || [];
    s['pd_' + id] = 1;
    const right = p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
    V.record(right);
    setPick(id);
    const S = scr();
    if (right && S && S.picks[id]) S.picks[id].card.flash++;
    draw();
    if (V.REVEAL[id]) V.caNewReveal(V.REVEAL[id]);
  };

  /* ── compose tasks and the contact dropdown ── */
  const CASE_DIRECTORY = CONTACT_ORDER.map((k) => {
    const c = CONTACTS[k];
    return { key: k, name: c.name, role: c.role + ' · ' + c.brokerage, email: c.email, initials: c.initials };
  });
  /* the dropdown is appended to <body> the first time it is needed and stays there (one per install) */
  const drop = () => {
    if (!V.dropKey) {
      E.vaDropN = (E.vaDropN || 0) + 1;
      V.dropKey = 'va-drop:' + E.vaDropN;
      E.vaDrops = E.vaDrops || {};
      E.vaDrops[V.dropKey] = { display: 'none', items: null, pos: null, V };
      A.layerAdd(V.dropKey, V.DESC);
    }
    return E.vaDrops[V.dropKey];
  };
  const position = (input) => {
    const r = input.getBoundingClientRect();
    drop().pos = { top: (r.bottom + 4) + 'px', left: r.left + 'px', width: r.width + 'px' };
  };
  V.caNewShowContacts = (key, field) => { V.caNewFilterContacts(key, field); };
  V.caNewFilterContacts = (key, field) => {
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
    d.items = filtered.length ? filtered.map((c) => ({ ...c, ckey: key, field })) : [];
    d.display = 'block';
    position(input);
    draw();
  };
  V.caNewSelectContact = (key, field, name, email) => {
    const input = byId('wf-' + key + '-' + field);
    const d = drop();
    d.display = 'none';
    if (V.mail.status && V.mail.status.key === key) V.mail.status = null;
    draw();
    if (input) {
      const parts = String(input.value || '').split(',');
      parts[parts.length - 1] = ' ' + name + ' <' + email + '>';
      input.value = parts.join(',').replace(/^\s+/, '') + ', ';
      input.focus();
    }
  };
  V.caNewHideContacts = () => {
    setTimeout(() => { drop().display = 'none'; draw(); }, 200);
  };

  /* compose(o): o.key, o.to, o.cc, o.subj, o.attach, o.inst, o.ans (model answer), o.rules, o.choices */
  V.compose = (o) => {
    if (o.ans) V.COMPOSE_ANS[o.key] = o.ans;
    V.COMPOSE_META[o.key] = { to: o.to || '', cc: o.cc || '', subj: o.subj || '' };
    V.COMPOSE_RULES[o.key] = o.rules || {};
    if (o.choices) {
      let k = 0;
      for (let c = 0; c < o.key.length; c++) k += o.key.charCodeAt(c);
      k = k % o.choices.length;
      o.choices = o.choices.slice(k).concat(o.choices.slice(0, k));
    }
    V.COMPOSE_CHOICES[o.key] = o.choices || null;
    V.COMPOSE_HTML[o.key] = { key: o.key, attach: o.attach || null, inst: o.inst || null, choices: o.choices || null,
      scenario: o.scenario || o.key, prompt: String(o.prompt || '') };
    return V.COMPOSE_HTML[o.key];
  };
  V.caNewMarkDraft = (key) => {
    const sel = V.run()['dsel_' + key];
    const dd = byId('wf-' + key + '-tpl');
    if (dd && typeof sel === 'number') dd.selectedIndex = sel + 1;
  };
  const clearStatus = (key) => { if (V.mail.status && V.mail.status.key === key) { V.mail.status = null; draw(); } };
  V.caNewPickDraft = (key, i) => {
    const c = (V.COMPOSE_CHOICES[key] || [])[i];
    if (!c) return;
    V.run()['dsel_' + key] = i;
    const meta = V.COMPOSE_META[key] || {};
    const set = (name, v) => { const el = byId('wf-' + key + '-' + name); if (el && !el.value) el.value = v || ''; };
    set('to', c.to || meta.to);
    set('cc', c.cc === undefined ? meta.cc : c.cc);
    set('subj', meta.subj);
    const ta = byId('wf-' + key + '-body');
    if (ta) { ta.value = c.body; ta.focus(); }
    clearStatus(key);
    V.caNewMarkDraft(key);
  };
  V.caNewAutoCompose = (key) => {
    const meta = V.COMPOSE_META[key] || {};
    (V.COMPOSE_CHOICES[key] || []).forEach((c, i) => { if (c.ok) { V.run()['dsel_' + key] = i; V.caNewMarkDraft(key); } });
    const set = (name, v) => { const el = byId('wf-' + key + '-' + name); if (el) el.value = v || ''; };
    set('to', meta.to);
    set('cc', meta.cc);
    set('subj', meta.subj);
    const ta = byId('wf-' + key + '-body');
    if (ta) {
      if (V.COMPOSE_ANS[key]) ta.value = V.COMPOSE_ANS[key];
      ta.readOnly = false;
    }
    clearStatus(key);
  };
  const composeErr = (key, title, msg, focusEl) => {
    V.mail.status = { key, err: true, title, msg };
    draw();
    if (focusEl && focusEl.focus) focusEl.focus();
  };
  const CONTACT_MATCH = {
    /* "shannon" alone would also match Diana's shannonsellsva.com address */
    shannon: ['paschall', 'shannon@'], diana: ['diana', 'martinez'], jemal: ['jemal', 'tamem', 'ojemal69'],
    karen: ['karen', 'archbell'], buyers: ['malonzo', 'sergio', 'jasmin'], brad: ['brad', 'watts', 'archermortgage'],
    joel: ['joel', 'gueli', 'rwtownetitle']
  };
  Object.keys(VA_SIM_CONTACT_MATCH).forEach((k) => { CONTACT_MATCH[k] = VA_SIM_CONTACT_MATCH[k]; });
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
  };
  V.caNewSubmitCompose = (key, opts) => {
    const ta = byId(opts.textareaId);
    const text = ((ta && ta.value) || '').trim();
    const toEl = byId('wf-' + key + '-to');
    const ccEl = byId('wf-' + key + '-cc');
    const subjEl = byId('wf-' + key + '-subj');
    const rules = V.COMPOSE_RULES[key] || {};
    const toVal = toEl ? toEl.value.trim().replace(/,\s*$/, '') : '';
    const ccVal = ccEl ? ccEl.value.trim().replace(/,\s*$/, '') : '';
    const subjVal = subjEl ? subjEl.value.trim() : '';
    const err = (t, m, f) => composeErr(key, t, m, f);

    const choices = V.COMPOSE_CHOICES[key];
    if (choices) {
      const sel = V.run()['dsel_' + key];
      if (sel === undefined || !choices[sel]) return err('Pick a template:', 'Choose the approach you want to take, then complete it.', null);
      if (!choices[sel].ok) {
        if (!V.run()['dcw_' + key]) { V.run()['dcw_' + key] = 1; V.record(false); }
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
    const subjKeys = rules.subj || ['maplehurst', '4232'];
    const sl = subjVal.toLowerCase();
    if (!subjKeys.some((k) => sl.indexOf(k) > -1)) {
      return err('Subject too vague:', rules.subjMsg || 'Name the property (4232 Maplehurst Road) so everyone can file it with the right transaction.', subjEl);
    }
    if (text.length < (opts.minLen || 60)) return err('Email body incomplete:', 'Write the full email before sending.', ta);

    submitEmailStep(opts);
    const s = V.run();
    s['c_' + key] = 1;
    if (!s['dcw_' + key]) V.record(true);
    if (V.TC_EMAILS.some((m) => m.composeKey === key)) V.tcMailAfterSend(key, { to: toVal, cc: ccVal, subj: subjVal, body: text });
  };

  /* ── progressive phase reveal (no phase of this case uses it) ── */
  V.caNewReveal = () => {};

  /* ══════════ the sub-step decks (all 8 steps) ══════════ */
  const subCur = (n) => { const v = E.g['_caNewSlide' + n]; return typeof v === 'number' ? v : 0; };
  const subOk = (n, i) => { const s = (V.SUBS[n] || [])[i]; return !s || !s.ok || !!s.ok(); };
  const pillState = (n, i, cur) => {
    if (i === cur) return 'active';
    for (let j = 0; j < i; j++) { if (!subOk(n, j)) return 'locked'; }
    return subOk(n, i) ? 'done' : 'upcoming';
  };
  V.deck = (n, subs, contLabel) => {
    V.SUBS[n] = subs;
    const cur = Math.min(subCur(n), subs.length - 1);
    const node = V.node({ t: 'deck', n, subs, contLabel,
      vm: { pills: subs.map((s, i) => pillState(n, i, cur)), shown: cur, enter: {}, err: {}, errShown: {},
        nextHidden: subs.map((s, i) => !!(s.app && !subOk(n, i))) } });
    V.B.deck = node;
    return node;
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
    V.caNewRefresh();
    const top = document.querySelector('#wf-body .tc-step-header-card');
    if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  /* Next checks the forms and pickers of the part on screen */
  const autoCheck = (n, i) => {
    const ph = byId('bc-s' + n + '-p' + i);
    if (!ph) return;
    Object.keys(V.FORMS).forEach((id) => {
      const first = byId(id + '-0');
      if (first && ph.contains(first) && first.offsetParent) V.caNewCheck(id);
    });
    Object.keys(V.PICKS).forEach((id) => {
      const el = byId(id);
      if (el && ph.contains(el) && el.offsetParent && !V.run()['pd_' + id]) V.caNewPickCheck(id);
    });
  };
  const errOf = (s) => (typeof s.err === 'function' ? s.err() : s.err) || 'Finish this part first.';
  V.caNewGoSub = (n, idx) => {
    const subs = V.SUBS[n] || [];
    const cur = subCur(n);
    if (idx > cur) {
      for (let i = 0; i < idx; i++) {
        const s = subs[i];
        if (i === cur) autoCheck(n, i);
        if (!subOk(n, i)) {
          if (i !== cur) subShow(n, i);
          showErr(n, i, errOf(s));
          V.caNewRefresh();
          return;
        }
      }
    }
    subShow(n, idx);
  };
  V.caNewFinishStep = (n) => {
    const subs = V.SUBS[n] || [];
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
  V.caNewRefresh = () => {
    const n = E.wf.step + 1;
    const subs = V.SUBS[n] || [];
    const cur = subCur(n);
    const d = deckOn(n);
    if (d) subs.forEach((s, i) => {
      d.vm.pills[i] = pillState(n, i, cur);
      if (s.app) d.vm.nextHidden[i] = !subOk(n, i);
    });
    const S = scr();
    if (S) S.whens.forEach((w) => {
      const fn = V.BC_IF[w.key];
      const on = typeof fn === 'function' && !!fn();
      const was = w.vm.on;
      w.vm.on = on;
      if (on && !was) w.vm.enter = true;
    });
    V.tcRefreshDocs();
    A.save();
    draw();
  };
  V.when = (key, fn, children, display) => {
    V.BC_IF[key] = fn;
    const node = V.node({ t: 'when', key, display: display || null, html: '' + children, vm: { on: !!fn(), enter: false } });
    V.B.whens.push(node);
    return node;
  };

  /* ── state checks ── */
  V.readOk = (id) => { const e = V.tcMailFind(id); return !!e && V.tcMailIsVisible(e) && V.tcMailIsRead(id); };
  V.replyOk = (key, id) => !!V.run()['c_' + key] && V.readOk(id);
  V.formOk = (id) => { const r = V.run()['r_' + id]; return !!(r && r.length && r.indexOf(false) === -1); };
  V.pickOk = (id) => {
    const s = V.run(), p = V.PICKS[id];
    if (!p || !s['pd_' + id]) return false;
    const on = s['p_' + id] || [];
    return p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
  };
  V.decOk = (id) => V.run()['d_' + id] !== undefined;
  V.replyErr = (who) => 'Write your email in Mail, send it, and open ' + who + '&rsquo;s reply.';
}
