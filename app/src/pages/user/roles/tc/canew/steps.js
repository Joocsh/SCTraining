/* ══════════════════════════════════════════════════════════
   California buyer case: the eight steps (caNewStep0 … caNewStep7 of
   assets/js/tc-ca-new-case.js). Each step is a deck of sub-steps whose
   bodies are made of emails, forms, pickers, compose tasks, conditional
   blocks and the apps; what each part is comes from STEPS (data.js), the
   gates and the conditions are written here. build(n) makes the step's
   nodes, with the view models of what is on screen (X.B, then X.screen).
   ══════════ */
import { STEPS, WHENS } from './data.js';
import { FORMS, PICKERS } from './forms.js';

export function stepsPart(X) {
  const readOk = (id) => X.readOk(id);
  const replyOk = (k, id) => X.replyOk(k, id);
  const formOk = (id) => X.formOk(id);
  const pickOk = (id) => X.pickOk(id);
  const replyErr = (who) => X.replyErr(who);
  const opened = (id, yes, no) => () => (readOk(id) ? (typeof yes === 'function' ? yes() : yes) : no);

  /* each sub-step's gate, and the error message when it is a function of the state */
  const OK = {
    1: [() => readOk('e1_ben_intro'), () => formOk('bc-brbc'), () => pickOk('bc-p-intake'), () => pickOk('bc-p-missing'), () => replyOk('bc-intake-info', 'e1_ben_info')],
    2: [() => readOk('e2_ben_offer'), () => formOk('bc-apn'), () => readOk('e2_ben_signed'), () => replyOk('bc-melony-reply', 'e2_melony_ok')],
    3: [() => readOk('e3_jon_accept') && formOk('bc-dates'), () => replyOk('bc-escrow-open', 'e3_alicia_open'), () => replyOk('bc-lender', 'e3_ryan_lender'),
      () => replyOk('bc-wire-reply', 'e3_melony_wire_ok'), () => formOk('bc-emd'), () => !!X.run()['ss_submitted_bc-ss']],
    4: [() => readOk('e4_jon_disc'), () => replyOk('bc-tds', 'e4_ben_tds_ok'), () => replyOk('bc-disc-summary', 'e4_ben_reply'), () => replyOk('bc-disc-buyers', 'e4_melony_disc')],
    5: [() => replyOk('bc-access', 'e5_jon_access'), () => replyOk('bc-vendor-reply', 'e5_melony_vendor_ok'), () => pickOk('bc-p-safety')],
    6: [() => formOk('bc-rr'), () => readOk('e6_jon_resp') && replyOk('bc-crb-reply', 'e6_melony_crb_ok'), () => formOk('bc-crb') && replyOk('bc-rr-deliver', 'e6_alicia_ack')],
    7: [() => formOk('bc-prelim'), () => pickOk('bc-p-preclose'), () => replyOk('bc-ins', 'e7_melony_ins'), () => replyOk('bc-sig', 'e7_senaka_sig'),
      () => replyOk('bc-vp', 'e7_jon_vp'), () => replyOk('bc-wire-alert', 'e7_alicia_wire')],
    8: [() => readOk('e8_alicia_closed'), () => replyOk('bc-wrapup', 'e8_ben_wrap')]
  };
  const ERR = {
    2: { 1: () => X.apnErr('1634 Benedict Canyon Dr') },
    3: { 0: opened('e3_jon_accept', 'Some dates are off. Count calendar days from Feb 2 and move weekend and holiday deadlines to the next day.', 'Open Jonathan&rsquo;s email in Mail first.'),
      4: opened('e3_alicia_emd', 'Check the receipt again: some entries do not match.', 'Open Alicia&rsquo;s email in Mail first.') },
    5: { 0: opened('e5_ben_insp', () => replyErr('Jonathan'), 'Open Ben&rsquo;s email in Mail first.'),
      2: opened('e5_ben_findings', 'Pick the safety items. If a pick is wrong, use Try again.', 'Open Ben&rsquo;s email in Mail first.') },
    6: { 0: opened('e6_ben_rr', 'Some RR terms do not match Ben&rsquo;s instructions.', 'Open Ben&rsquo;s email in Mail first.'),
      2: () => (formOk('bc-crb') ? replyErr('Alicia') : 'Check the CR-B against the signed document.') },
    7: { 0: opened('e7_alicia_title', 'Some answers do not match the preliminary report.', 'Open Alicia&rsquo;s email in Mail first.'),
      2: opened('e7_ryan_ins', () => replyErr('Melony'), 'Open Ryan&rsquo;s email in Mail first.'),
      3: opened('e7_ingrid_audit', () => replyErr('Senaka'), 'Open Ingrid&rsquo;s email in Mail first.'),
      5: opened('e7_phish', () => replyErr('Alicia'), 'Open Melony&rsquo;s email in Mail first.') }
  };
  /* when(): the conditions of the blocks that open as the case moves */
  const WHEN = {
    bcapn: () => !!X.apnPicked(),
    s2dec: () => readOk('e2_melony_q'),
    s3dates: () => readOk('e3_jon_accept'),
    s3wire: () => readOk('e3_melony_wire'),
    s3emd: () => readOk('e3_alicia_emd'),
    s4tds: () => readOk('e4_ben_tds'),
    s5task: () => readOk('e5_ben_insp'),
    s5dec: () => readOk('e5_melony_vendor'),
    s5pick: () => readOk('e5_ben_findings'),
    s6rr: () => readOk('e6_ben_rr'),
    s6dec: () => readOk('e6_melony_crb'),
    s7prelim: () => readOk('e7_alicia_title'),
    s7ins: () => readOk('e7_ryan_ins'),
    s7sig: () => readOk('e7_ingrid_audit'),
    s7wire: () => readOk('e7_phish'),
    s8done: () => replyOk('bc-wrapup', 'e8_ben_wrap'),
    s8eval: () => replyOk('bc-wrapup', 'e8_ben_wrap')
  };
  const push = (map, k, node) => { (map[k] = map[k] || []).push(node); return node; };

  function part(B, kind, id) {
    switch (kind) {
      case 'inbox': return push(B.slots, id, { t: 'slot', id, vm: X.slotVM(id) });
      case 'task': return push(B.tasks, id, { t: 'task', key: id, vm: X.taskVM(id) });
      case 'form': {
        const f = FORMS[id];
        const node = X.formNode(id, f.title, f.sub, f.opts);
        if (!B.forms[id]) B.forms[id] = node;
        return node;
      }
      case 'picker': {
        const p = PICKERS[id];
        const node = { t: 'pick', id, title: p.title, sub: p.sub, flash: 0, vm: X.pickerVM(id) };
        if (!B.picks[id]) B.picks[id] = node;
        return node;
      }
      case 'when': {
        let children;
        if (id === 's8done') children = [{ t: 'banner', html: '<strong>Transaction complete:</strong> buyer file closed and archived.' }];
        else if (id === 's8eval') children = [{ t: 'finish' }];
        else children = WHENS[id].map((p) => part(B, p[0], p[1]));
        const node = X.whenNode(id, WHEN[id], children, null);
        B.whens.push(node);
        return node;
      }
      case 'card': return { t: 'card', i: +id };
      case 'zf': B.zf = X.zfNode(id, () => { if (X.E.cn) X.E.cn.tcMailScheduleReply('e2_ben_signed', 5000); }); return B.zf;
      case 'ss': B.ss = X.ssNode(id); return B.ss;
      case 'apn': B.apn = { t: 'apn', q: X.run()['apn_q'] || '', res: X.apnResults(), v: 0 }; return B.apn;
      default: return null;
    }
  }

  X.build = (n) => {
    const B = { n, slots: {}, tasks: {}, forms: {}, picks: {}, whens: [], deck: null, sidebar: null, zf: null, ss: null, apn: null };
    X.B = B;
    const D = STEPS[n];
    const subs = D.subs.map((s, i) => ({
      label: s.label, app: s.app, err: (ERR[n] && ERR[n][i]) || s.err, ok: OK[n][i],
      body: s.body.map((p) => part(B, p[0], p[1]))
    }));
    B.deck = X.deckNode(n, subs, D.cont);
    B.frame = X.stepFrame(n, D.title, D.date, D.lead, B.deck, X.side(D.facts, D.docs, D.contacts, D.hideDocs), D.last, D.deadline);
    return B;
  };
}
