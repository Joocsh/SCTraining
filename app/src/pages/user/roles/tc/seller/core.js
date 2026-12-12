/* ══════════════════════════════════════════════════════════
   California seller case (tc-ca-seller-case.js): what install() set up
   each time it ran. makeCase(E, A, desc) is one run of install(): a fresh
   case object C with the closure's state, and the window.* functions put
   on E.g (the plain window) at the same moments.

   How the screen follows the case. The plain file built a step's HTML
   once (wfRender) and then changed parts of it in place, or drew a part
   again with innerHTML. Here a step is drawn from C.u(key, init): the
   part's state, taken from the case when the step is drawn (W.v) and
   changed by the same functions as before; C.redo(key) is a part drawn
   again (its state taken anew, its elements made anew).
   ══════════════════════════════════════════════════════════ */
import { submitEmail, emailStepStatus, currentUser, loginUrl, pagePath } from '../../../../../lib/core.js';
import { tcCaseFieldValue } from '../actions.js';
import {
  APN_PARCELS, CONTACTS, CONTACT_MATCH, CONTACT_ORDER, DIR, DOCS, norm, toDate, toMoney
} from './data.js';

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let instances = 0;

export function makeCase(E, A, desc) {
  const W = E.wf, g = E.g;
  const C = { E, A, W, g, desc, no: ++instances, dead: false };
  const byId = (id) => document.getElementById(id);
  C.byId = byId;
  /* a layer appended to <body>, drawn by this install of the case */
  C.layer = (k) => { E.sellerLayers[k] = C; A.layerAdd(k, desc); };
  C.layerMove = (k) => { E.sellerLayers[k] = C; A.layerMove(k, desc); };
  E.sellerLayers = E.sellerLayers || {};
  C.draw = () => E.draw();

  /* ── the parts' state (see the top of the file) ── */
  C.ui = {};
  C.u = (key, init) => {
    let u = C.ui[key];
    if (!u || u._v !== W.v) {
      const n = u ? u._n + 1 : 1;
      u = C.ui[key] = Object.assign({}, init ? init() : {});
      u._v = W.v; u._n = n;
    }
    return u;
  };
  /* the part as it is on screen now (null when this step did not draw it) */
  C.cur = (key) => { const u = C.ui[key]; return u && u._v === W.v ? u : null; };
  /* drawn again: its state is taken anew the next time it is drawn */
  C.redo = (key) => { const u = C.ui[key]; if (u) u._v = -1; };

  /* ── the case's progress ── */
  C.run = () => {
    const sc = W.active;
    if (!sc) return {};
    if (sc._mhFor !== sc._decisions) { sc._mh = {}; sc._mhFor = sc._decisions; }
    return sc._mh;
  };
  const run = C.run;
  C.record = (ok) => {
    const sc = W.active;
    if (sc && sc._decisions) sc._decisions.push({ correct: !!ok });
    if (byId('wf-eval-container')) A.wfRenderFinalScore('wf-eval-container', 'tc', 'ca-seller', 10);
    if (typeof g.caNewRefresh === 'function') setTimeout(g.caNewRefresh, 0);
    A.save();
  };
  C.stepNo = () => W.step + 1;

  /* the closure's registries, filled as the steps are drawn */
  C.SS_STATE = {};
  C.DEC_LAST = {};
  C.pendingReveal = null;
  C.FORMS = {}; C.PICKS = {}; C.SUBS = {}; C.BC_IF = {};
  C.COMPOSE_HTML = {}; C.COMPOSE_META = {}; C.COMPOSE_RULES = {}; C.COMPOSE_CHOICES = {}; C.COMPOSE_ANS = {};
  C.ZF_APPS = {}; C.SS_APPS = {};
  C.sideDocsMeta = { step: 0, wanted: [], hideDocs: false };

  /* flash an element's success animation again (remove, reflow, add) */
  C.flashCard = (el) => {
    const card = el && el.closest ? el.closest('.mh-card') : null;
    if (!card) return;
    card.classList.remove('wf-success-flash');
    void card.offsetWidth;
    card.classList.add('wf-success-flash');
  };

  /* ════════════ caNewResetCase ════════════ */
  g.caNewResetCase = () => {
    C.DEC_LAST = {};
    C.SS_STATE = {};
    g.SS_STATE = g.caNewSsState = C.SS_STATE;
    if (C.mail) C.mail.compose = null;
    C.pendingReveal = null;
    g._caNewSlide0 = 0;
    g._caNewSlide1 = 0;
    g._caNewCurSlide1 = 0;
    g._caNewDeckState1 = null;
    for (let i = 2; i <= 8; i++) g['_caNewSlide' + i] = null;
    g._caNewSsStage = null;
    document.body.style.overflow = '';
    const m1 = byId('hs-zf-modal');
    if (m1 && C.zfHide) C.zfHide('hs-zf-modal');
    const m2 = byId('hs-zf-doc-modal');
    if (m2 && C.zfHide) C.zfHide('hs-zf-doc-modal');
  };
  g.SS_STATE = C.SS_STATE;
  g.caNewSsState = C.SS_STATE;

  /* ════════════ fill-in forms ════════════ */
  C.isRight = (row, val) => {
    if (row.kind === 'select') return val === row.ans;
    if (row.kind === 'date') return toDate(val) === row.ans;
    if (row.kind === 'money') return Math.abs(toMoney(val) - row.ans) < 0.005;
    const n = norm(val);
    if (!n) return false;
    return row.ans.some((a) => n.indexOf(norm(a)) > -1);
  };
  C.resultText = (rows, res) => {
    if (!res) return '';
    const n = res.filter(Boolean).length;
    return n === rows.length ? 'All ' + n + ' match the file.' : n + ' of ' + rows.length + ' match. Fix the red ones.';
  };
  g.caNewSave = (id, i, v) => {
    const st = run();
    (st['v_' + id] = st['v_' + id] || [])[i] = v;
  };
  g.caNewCheck = (id) => {
    const rows = C.FORMS[id], st = run();
    const res = rows.map((r, i) => {
      const el = byId(id + '-' + i);
      const v = el ? el.value : '';
      g.caNewSave(id, i, v);
      return C.isRight(r, v);
    });
    st['r_' + id] = res;
    if (!st['c_' + id]) { st['c_' + id] = 1; C.record(res.indexOf(false) === -1); }
    const all = res.indexOf(false) === -1;
    const u = C.cur('form:' + id);
    if (u && byId(id + '-row0')) { u.res = res; u.checked = true; C.draw(); }
    if (all) C.flashCard(byId(id + '-row0'));
    A.wfUpdateScore();
  };
  g.caNewAutoFill = (id) => {
    const rows = C.FORMS[id];
    rows.forEach((r, i) => {
      const el = byId(id + '-' + i);
      if (!el) return;
      if (r.kind === 'select') el.value = r.ans;
      else if (r.kind === 'date' || r.kind === 'money') el.value = tcCaseFieldValue(r, r.ans);
      else el.value = Array.isArray(r.ans) ? r.show.split('(')[0].trim() : r.ans;
      g.caNewSave(id, i, el.value);
    });
    g.caNewCheck(id);
  };
  g.caNewShow = (id) => {
    run()['s_' + id] = 1;
    const u = C.cur('form:' + id);
    if (u && byId(id + '-row0')) { u.show = true; C.draw(); }
  };
  g.caNewGatedNext = () => {
    let allOk = true;
    Object.keys(C.FORMS).forEach((id) => {
      if (!byId(id + '-0')) return;
      g.caNewCheck(id);
      const res = run()['r_' + id];
      if (!res || res.indexOf(false) > -1) allOk = false;
    });
    if (allOk) A.wfNext();
  };

  /* ════════════ chip pickers ════════════ */
  C.pickRight = (id) => {
    const p = C.PICKS[id], on = run()['p_' + id] || [];
    return p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
  };
  /* the picker drawn again from the case (pickerHtml into its element) */
  const pickRedraw = (id) => { if (byId(id)) { C.redo('pick:' + id); C.draw(); } };
  g.caNewRetryPick = (id) => {
    delete run()['pd_' + id];
    pickRedraw(id);
  };
  g.caNewToggle = (id, i) => {
    const st = run();
    if (st['pd_' + id]) return;
    const on = st['p_' + id] = st['p_' + id] || [];
    const k = on.indexOf(i);
    if (k > -1) on.splice(k, 1); else on.push(i);
    pickRedraw(id);
  };
  g.caNewPickCheck = (id) => {
    const st = run();
    st['pd_' + id] = 1;
    const right = C.pickRight(id);
    C.record(right);
    pickRedraw(id);
    if (right) C.flashCard(byId(id));
    A.wfUpdateScore();
  };
  g.caNewAutoPick = (id) => {
    const st = run(), p = C.PICKS[id];
    st['p_' + id] = [];
    p.items.forEach((it, i) => { if (it.ok) st['p_' + id].push(i); });
    pickRedraw(id);
    g.caNewPickCheck(id);
  };

  /* ════════════ state checks ════════════ */
  C.formOk = (id) => { const r = run()['r_' + id]; return !!(r && r.length && r.indexOf(false) === -1); };
  C.pickOk = (id) => {
    const st = run(), p = C.PICKS[id];
    if (!p || !st['pd_' + id]) return false;
    const on = st['p_' + id] || [];
    return p.items.every((it, i) => (on.indexOf(i) > -1) === it.ok);
  };
  C.readOk = (id) => { const e = C.mailFind(id); return !!e && C.mailIsVisible(e) && C.mailIsRead(id); };
  C.replyOk = (key, id) => !!run()['c_' + key] && C.readOk(id);
  C.replyErr = (who) => 'Write your email in Mail, send it, and open ' + who + '&rsquo;s reply.';

  /* ── Progressive document reveal ──
     Each group lists documents and the condition that "creates" them in the
     case file. sideDocs(stepNum, wantedKeys) returns only the docs from
     wantedKeys whose trigger has fired (or that belong to a past step). */
  const sent = (k) => !!(C.mailState().sent[k]);
  const DOC_GROUPS = [
    { step: 1, docs: ['mls'] },
    { step: 2, docs: ['rla', 'bca', 'mlsa', 'sa', 'ad', 'prbs', 'dia', 'fhda', 'ccpa', 'aba', 'lad'], when: () => !!run()['zf_submitted_hs-zf'] },
    { step: 3, docs: ['rpa', 'compass', 'bia', 'bhia', 'wfa', 'sbsa'], when: () => C.readOk('h3_craig_offer') },
    { step: 3, docs: ['sco1', 'bco1'], when: () => C.formOk('hs-sco1') },
    { step: 3, docs: ['sco2', 'eta', 'frr'], when: () => C.formOk('hs-sco2') },
    { step: 4, docs: ['escrow', 'escrowAck'], when: () => sent('hs-escrow-open') },
    { step: 4, docs: ['emd'], when: () => C.formOk('hs-emd') },
    { step: 5, docs: ['tds', 'spq', 'nhd', 'nhdStmt', 'nhdInv', 'fhds', 'lpd', 'earthquake', 'hazards', 'wcmd', 'sfls', 'wfda', 'avidLA'], when: () => C.pickOk('hs-p-pkg') },
    { step: 6, docs: ['inspect'], when: () => C.readOk('h6_craig_access') },
    { step: 6, docs: ['rr1'], when: () => C.readOk('h6_craig_rr1') },
    { step: 6, docs: ['rr2', 'crb'], when: () => C.formOk('hs-rr') },
    { step: 6, docs: ['avidBA'], when: () => sent('hs-repairs') },
    { step: 7, docs: ['prelim', 'prelimRcpt'], when: () => C.readOk('h7_patsy_prelim') },
    { step: 7, docs: ['city', 'coc', 'cocCover', 'retrofit', 'qs'], when: () => C.pickOk('hs-p-preclose') },
    { step: 7, docs: ['ac'], when: () => sent('hs-ac') },
    { step: 8, docs: ['sellerStmt', 'cda', 'commission', 'vp'], when: () => C.readOk('h8_patsy_stmt') },
    { step: 8, docs: ['closingPkg'], when: () => C.formOk('hs-stmt') }
  ];
  C.docAvail = {};
  DOC_GROUPS.forEach((gr) => {
    gr.docs.forEach((k) => { if (!C.docAvail[k]) C.docAvail[k] = { step: gr.step, when: gr.when || null }; });
  });

  /* ════════════ documents ════════════ */
  g.caNewOpen = (key) => {
    const d = DOCS[key];
    if (d) A.wfOpenDoc(DIR + d[0], d[1]);
  };
  /* (el: the element whose ondragstart ran, the plain handler's ev.currentTarget) */
  g.caNewDocDragStart = (ev, docKey, el) => {
    if (ev && ev.dataTransfer) {
      ev.dataTransfer.setData('text/plain', docKey);
      ev.dataTransfer.setData('application/x-doc-key', docKey);
      ev.dataTransfer.effectAllowed = 'copyMove';
    }
    const btn = el || document.querySelector('.mh-doc[data-doc="' + docKey + '"]');
    if (btn) btn.classList.add('is-dragging');
  };
  g.caNewDocDragEnd = () => {
    document.querySelectorAll('.mh-doc').forEach((b) => { b.classList.remove('is-dragging'); });
    document.querySelectorAll('.wf-ss-dropzone').forEach((z) => { z.classList.remove('drag-over'); });
  };

  /* ════════════ the sub-step decks ════════════ */
  C.subCur = (n) => { const v = g['_caNewSlide' + n]; return typeof v === 'number' ? v : 0; };
  C.subOk = (n, i) => { const s = (C.SUBS[n] || [])[i]; return !s || !s.ok || !!s.ok(); };
  C.subPillState = (n, i, cur) => {
    if (i === cur) return 'active';
    for (let j = 0; j < i; j++) { if (!C.subOk(n, j)) return 'locked'; }
    return C.subOk(n, i) ? 'done' : 'upcoming';
  };
  const deckUi = (n) => (byId('bc-s' + n + '-tracker') ? C.cur('deck:' + n) : null);
  C.subShowErr = (n, i, msg) => {
    const u = deckUi(n);
    if (!u || !byId('bc-s' + n + '-p' + i + '-err')) return;
    u.err[i] = '<strong>&#9888; Not yet:</strong> ' + msg;
    u.errOn[i] = true;
    C.draw();
    const el = byId('bc-s' + n + '-p' + i + '-err');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  C.subShow = (n, idx) => {
    g['_caNewSlide' + n] = idx;
    const u = deckUi(n);
    if (u) {
      (C.SUBS[n] || []).forEach((s, i) => {
        if (!byId('bc-s' + n + '-p' + i)) return;
        u.disp[i] = i === idx;
        u.enter[i] = i === idx;
        u.errOn[i] = false;
      });
      C.draw();
    }
    g.caNewRefresh();
    const top = document.querySelector('#wf-body .tc-step-header-card');
    if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  /* Next checks the forms and pickers of the part on screen */
  C.subAutoCheck = (n, i) => {
    const ph = byId('bc-s' + n + '-p' + i);
    if (!ph) return;
    Object.keys(C.FORMS).forEach((id) => {
      const first = byId(id + '-0');
      if (first && ph.contains(first) && first.offsetParent) g.caNewCheck(id);
    });
    Object.keys(C.PICKS).forEach((id) => {
      const el = byId(id);
      if (el && ph.contains(el) && el.offsetParent && !run()['pd_' + id]) g.caNewPickCheck(id);
    });
  };
  const subErr = (s) => (typeof s.err === 'function' ? s.err() : s.err) || 'Finish this part first.';
  g.caNewGoSub = (n, idx) => {
    const subs = C.SUBS[n] || [];
    const cur = C.subCur(n);
    if (idx > cur) {
      for (let i = 0; i < idx; i++) {
        const s = subs[i];
        if (i === cur) C.subAutoCheck(n, i);
        if (!C.subOk(n, i)) {
          if (i !== cur) C.subShow(n, i);
          C.subShowErr(n, i, subErr(s));
          g.caNewRefresh();
          return;
        }
      }
    }
    C.subShow(n, idx);
  };
  g.caNewFinishStep = (n) => {
    const subs = C.SUBS[n] || [];
    const cur = C.subCur(n);
    for (let i = 0; i < subs.length; i++) {
      if (i === cur) C.subAutoCheck(n, i);
      if (!C.subOk(n, i)) {
        if (i !== cur) C.subShow(n, i);
        C.subShowErr(n, i, subErr(subs[i]));
        return;
      }
    }
    A.wfNext();
  };

  /* ════════════ pills and conditional blocks follow the case ════════════ */
  g.caNewRefresh = () => {
    const n = C.stepNo();
    const subs = C.SUBS[n] || [];
    const cur = C.subCur(n);
    const u = deckUi(n);
    if (u) {
      subs.forEach((s, i) => {
        if (byId('bc-s' + n + '-pill-' + i)) u.pills[i] = C.subPillState(n, i, cur);
        if (s.app && byId('bc-s' + n + '-p' + i + '-next')) u.nextHidden[i] = !C.subOk(n, i);
      });
    }
    document.querySelectorAll('#wf-body [data-bc-if]').forEach((el) => {
      const key = el.getAttribute('data-bc-if');
      const w = C.cur('if:' + key);
      if (!w) return;
      const fn = C.BC_IF[key];
      const on = typeof fn === 'function' && !!fn();
      if (on && !w.on) w.enter = true;
      w.on = on;
    });
    C.draw();
    if (C.refreshDocs) C.refreshDocs();
    A.save();
  };

  /* ════════════ the compose fields' contact suggestions ════════════ */
  C.directory = CONTACT_ORDER.map((k) => {
    const c = CONTACTS[k];
    return { key: k, name: c.name, role: c.role + ' · ' + c.brokerage, email: c.email, initials: c.initials };
  });
  /* the dropdown appended to <body> the first time it is needed */
  C.drop = null;
  C.getDrop = () => {
    if (!C.drop) {
      C.drop = { key: 'seller-drop:' + C.no, display: 'none', top: null, left: null, width: null, items: null, empty: false, v: 0 };
      C.layer(C.drop.key);
    }
    return C.drop;
  };
  const positionDrop = (input) => {
    const d = C.getDrop();
    const r = input.getBoundingClientRect();
    d.top = (r.bottom + 4) + 'px';
    d.left = r.left + 'px';
    d.width = r.width + 'px';
  };
  g.caNewFilterContacts = (key, field) => {
    const input = byId('wf-' + key + '-' + field);
    const d = C.getDrop();
    if (!input) { C.draw(); return; }
    const parts = String(input.value || '').split(',');
    const q = parts[parts.length - 1].trim().toLowerCase();
    if (!q) { d.display = 'none'; C.draw(); return; }
    const filtered = C.directory.filter((c) => {
      if (input.value.toLowerCase().indexOf(c.email) > -1) return false;
      return c.name.toLowerCase().indexOf(q) !== -1 || c.email.toLowerCase().indexOf(q) !== -1 || c.role.toLowerCase().indexOf(q) !== -1;
    });
    d.empty = filtered.length === 0;
    d.items = filtered.map((c) => ({ ...c, field, ckey: key }));
    d.v++;
    d.display = 'block';
    positionDrop(input);
    C.draw();
  };
  g.caNewShowContacts = (key, field) => g.caNewFilterContacts(key, field);
  g.caNewSelectContact = (key, field, name, email) => {
    const input = byId('wf-' + key + '-' + field);
    if (input) {
      const parts = String(input.value || '').split(',');
      parts[parts.length - 1] = ' ' + name + ' <' + email + '>';
      input.value = parts.join(',').replace(/^\s+/, '') + ', ';
      input.focus();
    }
    const d = C.getDrop();
    d.display = 'none';
    C.composeStatus(key, null);
    C.draw();
  };
  g.caNewHideContacts = () => {
    setTimeout(() => { const d = C.getDrop(); d.display = 'none'; C.draw(); }, 200);
  };

  /* ════════════ writing an email (the compose form inside Mail) ════════════ */
  /* the status line under the compose form (wf-<key>-body-status), drawn with innerHTML */
  C.composeStatus = (key, html) => {
    const u = C.composeUi(key);
    if (!u || !byId('wf-' + key + '-body-status')) return;
    u.status = html;
    u.statusN = (u.statusN || 0) + 1;
    C.draw();
  };
  C.markDraft = (key) => {
    const sel = run()['dsel_' + key];
    const dd = byId('wf-' + key + '-tpl');
    if (dd && typeof sel === 'number') dd.selectedIndex = sel + 1;
  };
  g.caNewPickDraft = (key, i) => {
    const c = (C.COMPOSE_CHOICES[key] || [])[i];
    if (!c) return;
    run()['dsel_' + key] = i;
    const meta = C.COMPOSE_META[key] || {};
    const set = (name, v) => { const el = byId('wf-' + key + '-' + name); if (el && !el.value) el.value = v || ''; };
    set('to', c.to || meta.to);
    set('cc', c.cc === undefined ? meta.cc : c.cc);
    set('subj', meta.subj);
    const ta = byId('wf-' + key + '-body');
    if (ta) { ta.value = c.body; ta.focus(); }
    C.composeStatus(key, '');
    C.markDraft(key);
  };
  g.caNewAutoCompose = (key) => {
    const meta = C.COMPOSE_META[key] || {};
    (C.COMPOSE_CHOICES[key] || []).forEach((c, i) => { if (c.ok) { run()['dsel_' + key] = i; C.markDraft(key); } });
    const set = (name, v) => { const el = byId('wf-' + key + '-' + name); if (el) el.value = v || ''; };
    set('to', meta.to);
    set('cc', meta.cc);
    set('subj', meta.subj);
    const ta = byId('wf-' + key + '-body');
    if (ta) {
      if (C.COMPOSE_ANS[key]) ta.value = C.COMPOSE_ANS[key];
      ta.readOnly = false;
    }
    C.composeStatus(key, '');
  };
  const composeErr = (key, title, msg, focusEl) => {
    C.composeStatus(key, '<div class="wf-compose-err"><strong>&#9888; ' + title + '</strong> ' + msg + '</div>');
    if (focusEl && focusEl.focus) focusEl.focus();
  };
  const hasContact = (text, key) => {
    const t = String(text || '').toLowerCase();
    return (CONTACT_MATCH[key] || []).some((m) => t.indexOf(m) > -1);
  };
  /* SCApp.submitEmailStep: the email goes to the supervisor's grading queue */
  const submitEmailStep = (key, opts) => {
    const me = currentUser();
    if (!me) { window.location.href = loginUrl(pagePath(window.location.pathname)); return; }
    const ta = byId(opts.textareaId);
    if (!ta) return;
    const text = (ta.value || '').trim();
    if (text.length < (opts.minLen || 25)) {
      C.composeStatus(key, '<span style="color:var(--bad);font-weight:700;font-size:13px">Write a more complete email before submitting.</span>');
      return;
    }
    submitEmail({ userId: me.id, role: opts.role, scenarioId: opts.scenarioId, scenarioPrompt: opts.scenarioPrompt, text, maxScore: opts.maxScore || 5 });
    /* renderEmailStepStatus */
    const sub = emailStepStatus(opts.role, opts.scenarioId);
    if (!sub) return;
    ta.value = sub.text; ta.setAttribute('readonly', 'readonly');
    const u = C.composeUi(key);
    if (u) { u.btnHidden = true; C.draw(); }
    C.composeStatus(key, sub.status === 'graded'
      ? '<span class="graded-tag">Graded ' + sub.score + '/' + sub.maxScore + '</span>' + (sub.feedback ? '<p class="small" style="margin-top:6px">' + esc(sub.feedback) + '</p>' : '')
      : '<span class="badge state">Submitted, waiting for your supervisor to grade</span>');
  };
  g.caNewSubmitCompose = (key, opts) => {
    const ta = byId(opts.textareaId);
    const text = ((ta && ta.value) || '').trim();
    const toEl = byId('wf-' + key + '-to');
    const ccEl = byId('wf-' + key + '-cc');
    const subjEl = byId('wf-' + key + '-subj');
    const rules = C.COMPOSE_RULES[key] || {};
    const toVal = toEl ? toEl.value.trim().replace(/,\s*$/, '') : '';
    const ccVal = ccEl ? ccEl.value.trim().replace(/,\s*$/, '') : '';
    const subjVal = subjEl ? subjEl.value.trim() : '';
    const choices = C.COMPOSE_CHOICES[key];
    if (choices) {
      const sel = run()['dsel_' + key];
      if (sel === undefined || !choices[sel]) return composeErr(key, 'Pick a template:', 'Choose the approach you want to take, then complete it.', null);
      if (!choices[sel].ok) {
        if (!run()['dcw_' + key]) { run()['dcw_' + key] = 1; C.record(false); }
        return composeErr(key, 'Rethink this reply before you send it.', choices[sel].fb, null);
      }
      if (/\[[^\]]+\]/.test(text)) return composeErr(key, 'Complete the draft:', 'Replace the parts in [brackets] with the real details before sending.', ta);
    }
    if (!toVal) return composeErr(key, 'Recipient missing:', 'Add who this email goes to in the <strong>To:</strong> field.', toEl);
    const needs = rules.need || [];
    for (let i = 0; i < needs.length; i++) {
      const n = needs[i];
      const where = n[1] === 'to' ? toVal : toVal + ' ' + ccVal;
      if (!hasContact(where, n[0])) return composeErr(key, n[1] === 'to' ? 'Check the To: field.' : 'Someone is missing.', n[2], n[1] === 'to' ? toEl : ccEl);
    }
    const nevers = rules.never || [];
    for (let j = 0; j < nevers.length; j++) {
      if (hasContact(toVal + ' ' + ccVal, nevers[j][0])) return composeErr(key, 'Check the recipients.', nevers[j][1], ccEl);
    }
    if (!subjVal) return composeErr(key, 'Subject missing:', 'Write a subject that names the file and the purpose of the email.', subjEl);
    const subjKeys = rules.subj || ['hollywood', '8638'];
    const sl = subjVal.toLowerCase();
    if (!subjKeys.some((k) => sl.indexOf(k) > -1)) {
      return composeErr(key, 'Subject too vague:', rules.subjMsg || 'Name the property (8638 Hollywood Blvd) so everyone can file it with the right transaction.', subjEl);
    }
    if (text.length < (opts.minLen || 60)) return composeErr(key, 'Email body incomplete:', 'Write the full email before sending.', ta);
    submitEmailStep(key, opts);
    const st = run();
    st['c_' + key] = 1;
    if (!st['dcw_' + key]) C.record(true);
    if (C.emails.some((m) => m.composeKey === key) && typeof g.tcMailAfterSend === 'function') {
      g.tcMailAfterSend(key, { to: toVal, cc: ccVal, subj: subjVal, body: text });
    }
    A.wfUpdateScore();
  };

  /* ════════════ progressive phase reveal (no step of this case uses it) ════════════ */
  C.REVEAL = {};

  /* ════════════ Los Angeles County assessor parcel search ════════════ */
  C.apnPicked = () => { const i = run()['apn_sel']; return i === undefined ? null : APN_PARCELS[i] || null; };
  const apnRedraw = () => { if (byId('hs-apn-results')) { C.redo('apn'); C.draw(); } };
  g.caNewApnSearch = () => {
    const inp = byId('hs-apn-q');
    run()['apn_q'] = inp ? inp.value : '';
    apnRedraw();
  };
  g.caNewApnPick = (i) => {
    run()['apn_sel'] = i;
    apnRedraw();
    g.caNewRefresh();
  };
  g.caNewApnAutoFill = () => {
    const addr = APN_PARCELS[0].addr.split(',')[0];
    run()['apn_q'] = addr;
    const inp = byId('hs-apn-q');
    if (inp) inp.value = addr;
    g.caNewApnPick(0);
  };
  C.apnErr = (house) => {
    const p = C.apnPicked();
    if (!p) return 'Search the county records and select the parcel that matches the address.';
    if (p !== APN_PARCELS[0]) return 'The parcel you selected is not ' + house + '. Compare the house number and the city, then select the right one.';
    return 'Some rows do not match the county record. Fix the red rows.';
  };

  /* ════════════ the step timer (tcInitTimer: nothing on screen shows it) ════════════ */
  g.tcInitTimer = () => {
    if (!g._tcStartTime) g._tcStartTime = Date.now();
    if (!g._tcTimerInterval) {
      g._tcTimerInterval = setInterval(() => {
        const timerEl = byId('tc-status-timer');
        if (!timerEl) return;
        const elapsed = Math.floor((Date.now() - g._tcStartTime) / 1000);
        const mins = Math.floor(elapsed / 60), secs = elapsed % 60;
        timerEl.textContent = (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
      }, 1000);
    }
  };

  g.caNewS8EvalRender = () => {
    if (byId('wf-eval-container')) A.wfRenderFinalScore('wf-eval-container', 'tc', 'ca-seller', 8);
  };

  /* ════════════ save and restore (CASE_EXPORT getState / restoreState) ════════════ */
  C.getState = () => {
    if (C.mailSaveDraft) C.mailSaveDraft();
    /* text fields normally commit on blur; also retain the field being typed */
    document.querySelectorAll('[data-tc-store]').forEach((field) => {
      run()[field.dataset.tcStore + field.id] = field.value;
    });
    const slides = [];
    for (let i = 0; i <= 8; i++) slides[i] = g['_caNewSlide' + i];
    return { slides, ss: C.SS_STATE, ssStage: g._caNewSsStage, decisions: C.DEC_LAST };
  };
  C.restoreState = (state) => {
    for (let i = 0; i <= 8; i++) {
      const slide = state.slides && state.slides[i];
      g['_caNewSlide' + i] = typeof slide === 'number' && slide >= 0 ? slide : 0;
    }
    C.SS_STATE = state.ss || {};
    g.SS_STATE = g.caNewSsState = C.SS_STATE;
    g._caNewSsStage = typeof state.ssStage === 'number' ? state.ssStage : null;
    C.DEC_LAST = state.decisions || {};
  };

  return C;
}

/* ════════════ Developer mode (Ctrl + Shift + D), added by every install ════════════ */
export function devMode(E, A, desc) {
  try { localStorage.removeItem('tc_dev_mode'); } catch (e) { /* */ }
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
      e.preventDefault();
      const isDev = !document.body.classList.contains('tc-dev-mode');
      document.body.classList.toggle('tc-instructor', isDev);
      document.body.classList.toggle('tc-dev-mode', isDev);
      const T = E.g.tcDevToast = E.g.tcDevToast || { cls: 'tc-dev-toast', html: '', timer: null };
      if (!A.layerHas('tc-dev-toast')) A.layerAdd('tc-dev-toast', desc);
      T.cls = 'tc-dev-toast show ' + (isDev ? 'on' : 'off');
      T.html = isDev
        ? '🛠️ <strong>Modo Desarrollador ACTIVADO</strong> · Atajos Auto-fill visibles'
        : '🔒 <strong>Modo Alumno ACTIVADO</strong> · Atajos Auto-fill ocultos';
      clearTimeout(T.timer);
      T.timer = setTimeout(() => { T.cls = T.cls.replace(/\s*\bshow\b/, ''); E.draw(); }, 3200);
      E.draw();
    }
  });
}

/* the decision modal's styles, injected so they work even with cached CSS */
export function ensureStyles() {
  if (document.getElementById('wf-dec-css')) return;
  const s = document.createElement('style');
  s.id = 'wf-dec-css';
  s.textContent =
    '.wf-dec-modal{display:none;position:fixed;inset:0;z-index:410;background:rgba(10,38,71,.65);backdrop-filter:blur(5px);align-items:center;justify-content:center;padding:24px}' +
    '.wf-dec-modal.open{display:flex;animation:rd-fade-up .25s both}' +
    '.wf-dec-modal-inner{background:#fff;border-radius:20px;width:100%;max-width:600px;max-height:88vh;overflow-y:auto;box-shadow:0 30px 90px rgba(10,38,71,.4);padding:34px 30px 28px;position:relative}' +
    '.wf-dec-modal-inner h3{font-size:17.5px;font-weight:800;color:var(--v-navy);margin:0 0 22px;line-height:1.45;letter-spacing:-.2px}' +
    '.wf-dec-modal-inner .lc-choice{font-size:14px;border-radius:12px;padding:13px 16px;margin-bottom:10px;border:1.5px solid var(--v-line);transition:all .15s}' +
    '.wf-dec-modal-inner .lc-choice:hover{border-color:var(--v-blue,#1565c0);background:#f4f8fc;transform:translateY(-1px)}' +
    '.wf-dec-modal-close{position:absolute;top:16px;right:20px;background:none;border:none;font-size:24px;line-height:1;color:var(--v-muted);cursor:pointer;z-index:2;transition:color .15s}' +
    '.wf-dec-modal-close:hover{color:var(--v-ink)}' +
    '.wf-dec-trigger{display:flex;align-items:center;gap:14px;background:#fff;border:1.5px solid var(--v-line);border-left:4px solid var(--v-gold,#e0a93b);border-radius:14px;padding:16px 18px;cursor:pointer;transition:all .2s;margin-bottom:18px;box-shadow:0 2px 10px rgba(10,38,71,.03)}' +
    '.wf-dec-trigger:hover{border-color:var(--v-gold,#e0a93b);box-shadow:0 6px 20px rgba(224,169,59,.18);transform:translateY(-1px)}' +
    '.wf-dec-trigger-icon{flex-shrink:0;width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800}' +
    '.wf-dec-trigger-icon.pending{background:rgba(224,169,59,.12);color:#b8860b}' +
    '.wf-dec-trigger-icon.correct{background:rgba(31,158,90,.12);color:#1f9e5a}' +
    '.wf-dec-trigger-icon.wrong{background:rgba(210,69,47,.12);color:#d2452f}' +
    '.wf-dec-trigger-text{flex:1;min-width:0}' +
    '.wf-dec-trigger-label{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.6px;margin-bottom:3px}' +
    '.wf-dec-trigger-label.pending{color:#b8860b}' +
    '.wf-dec-trigger-label.correct{color:#1f9e5a}' +
    '.wf-dec-trigger-label.wrong{color:#d2452f}' +
    '.wf-dec-trigger-q{font-size:14px;font-weight:600;color:var(--v-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    '.wf-dec-trigger-arrow{flex-shrink:0;font-size:18px;color:var(--v-muted)}' +
    '.wf-dec-trigger.answered{cursor:default;border-left-color:var(--good,#1f9e5a)}' +
    '.wf-dec-trigger.answered:hover{border-color:var(--v-line);border-left-color:var(--good,#1f9e5a);box-shadow:none;transform:none}' +
    '.wf-phase{transition:opacity .4s ease}' +
    '.wf-phase-enter{animation:phaseSlideIn 0.4s cubic-bezier(0.25, 1, 0.5, 1) both}' +
    '@keyframes phaseSlideIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}' +
    '.wf-phase-btn{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,var(--v-blue,#1565c0),var(--v-cyan,#17c3d4));color:#fff;border:none;border-radius:10px;padding:11px 24px;font-size:14px;font-weight:700;cursor:pointer;transition:all .15s,transform .1s}' +
    '.wf-phase-btn:hover{background:linear-gradient(135deg,#104fa0,var(--v-cyan-d,#0fa6b6));transform:translateY(-1px)}';
  document.head.appendChild(s);
}
