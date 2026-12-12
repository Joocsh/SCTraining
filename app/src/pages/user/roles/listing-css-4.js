/* The Listing Coordinator page's own styles, part 4 of 4 (the <style> of
   roles/listing-coordinator.html, copied as it was). */
export default `

    .prompt-sidebar {
      background: #fff;
      border: 1.5px solid var(--v-line);
      border-radius: 16px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 15px;
      max-height: 720px;
      position: sticky;
      top: 80px;
    }

    .prompt-search-wrap {
      position: relative;
    }

    .prompt-search-input {
      width: 100%;
      padding: 9px 12px 9px 34px;
      border: 1.5px solid var(--v-line);
      border-radius: 10px;
      font-size: 13.5px;
      font-family: inherit;
      color: var(--v-ink);
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    .prompt-search-input:focus {
      outline: none;
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, 0.12);
    }

    .prompt-search-icon {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--v-muted);
      pointer-events: none;
    }

    .prompt-list-scroll {
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 520px;
      padding-right: 4px;
    }

    .prompt-list-scroll::-webkit-scrollbar {
      width: 5px;
    }

    .prompt-list-scroll::-webkit-scrollbar-track {
      background: transparent;
    }

    .prompt-list-scroll::-webkit-scrollbar-thumb {
      background: var(--v-line);
      border-radius: 10px;
    }

    .prompt-category-label {
      font-size: 10px;
      font-weight: 800;
      color: var(--v-muted);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin: 12px 0 6px;
      padding-left: 4px;
    }

    .prompt-category-label:first-child {
      margin-top: 0;
    }

    .prompt-item-card {
      background: #f8fafc;
      border: 1.5px solid var(--v-line);
      border-radius: 10px;
      padding: 12px;
      cursor: pointer;
      text-align: left;
      transition: background 0.15s, border-color 0.15s, transform 0.15s;
      border-left: 3.5px solid transparent;
      width: 100%;
    }

    .prompt-item-card:hover {
      background: #f1f5f9;
      border-color: rgba(23, 195, 212, 0.3);
      transform: translateX(2px);
    }

    .prompt-item-card.active {
      background: rgba(23, 195, 212, 0.05);
      border-color: var(--v-cyan);
      border-left-color: var(--v-cyan);
    }

    .prompt-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .prompt-card-badge {
      font-size: 9px;
      font-weight: 800;
      color: var(--v-cyan-d);
      background: rgba(23, 195, 212, 0.1);
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .prompt-item-card.active .prompt-card-badge {
      background: var(--v-cyan);
      color: #fff;
    }

    .prompt-card-num {
      font-size: 10px;
      font-weight: 700;
      color: var(--v-muted);
    }

    .prompt-card-title {
      font-size: 13px;
      font-weight: 800;
      color: var(--v-ink);
      margin: 0;
      line-height: 1.35;
    }

    /* Playground Panel (Detail) */
    .prompt-detail-panel {
      background: #fff;
      border: 1.5px solid var(--v-line);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      min-height: 500px;
    }

    .prompt-detail-header {
      border-bottom: 1.5px solid var(--v-line);
      padding-bottom: 16px;
    }

    .prompt-detail-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 800;
      color: var(--v-cyan-d);
      background: rgba(23, 195, 212, 0.08);
      border: 1.5px solid rgba(23, 195, 212, 0.2);
      padding: 4px 10px;
      border-radius: 99px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 10px;
    }

    .prompt-detail-title {
      font-size: 20px;
      font-weight: 900;
      color: var(--v-ink);
      margin: 0 0 6px;
      letter-spacing: -0.4px;
    }

    .prompt-detail-desc {
      font-size: 13.5px;
      color: var(--v-muted);
      line-height: 1.55;
      margin: 0;
    }

    .prompt-section-title {
      font-size: 12px;
      font-weight: 800;
      color: var(--v-navy);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin: 0 0 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .prompt-section-title::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--v-line);
    }

    .prompt-vars-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      background: var(--v-bg);
      padding: 16px;
      border-radius: 12px;
      border: 1px solid var(--v-line);
    }

    .prompt-vars-grid.single-col {
      grid-template-columns: 1fr;
    }

    .prompt-var-field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .prompt-var-field.full-width {
      grid-column: 1 / -1;
    }

    .prompt-var-field label {
      font-size: 10.5px;
      font-weight: 700;
      color: var(--v-navy);
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .prompt-var-field input,
    .prompt-var-field textarea {
      padding: 8px 10px;
      border: 1.5px solid var(--v-line);
      border-radius: 8px;
      font-size: 13px;
      color: var(--v-ink);
      background: #fff;
      font-family: inherit;
      transition: border-color 0.15s;
    }

    .prompt-var-field input:focus,
    .prompt-var-field textarea:focus {
      outline: none;
      border-color: var(--v-cyan);
    }

    .prompt-preview-container {
      border: 1.5px solid var(--v-line);
      border-radius: 12px;
      overflow: hidden;
      background: #fafbfe;
    }

    .prompt-preview-header {
      background: #f1f5f9;
      border-bottom: 1.5px solid var(--v-line);
      padding: 10px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .prompt-preview-title {
      font-size: 11px;
      font-weight: 800;
      color: var(--v-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .prompt-preview-text {
      width: 100%;
      height: 180px;
      padding: 14px;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
      font-size: 12.5px;
      line-height: 1.6;
      color: var(--v-ink);
      background: transparent;
      border: none;
      resize: none;
      outline: none;
    }

    .prompt-preview-text:focus {
      outline: none;
    }

    .prompt-playground-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    .prompt-btn-copy {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: linear-gradient(135deg, var(--v-cyan), var(--v-cyan-d));
      color: #fff;
      font-size: 14px;
      font-weight: 700;
      padding: 11px 24px;
      border-radius: 99px;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(23, 195, 212, 0.25);
      transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
    }

    .prompt-btn-copy:hover {
      opacity: 0.95;
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(23, 195, 212, 0.35);
    }

    .prompt-btn-copy.copied {
      background: linear-gradient(135deg, #10b981, #059669);
      box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25);
    }

    .prompt-tip-box {
      background: rgba(23, 195, 212, 0.05);
      border-left: 4px solid var(--v-cyan);
      border-radius: 0 12px 12px 0;
      padding: 14px 16px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .prompt-tip-icon {
      color: var(--v-cyan-d);
      flex-shrink: 0;
      margin-top: 1px;
    }

    .prompt-tip-content h5 {
      font-size: 12px;
      font-weight: 800;
      color: var(--v-navy);
      margin: 0 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .prompt-tip-content p {
      font-size: 12px;
      line-height: 1.5;
      color: var(--v-muted);
      margin: 0;
    }

    @media (max-width: 860px) {
      .prompt-layout {
        grid-template-columns: 1fr;
      }

      .prompt-sidebar {
        position: relative;
        top: 0;
        max-height: 300px;
      }
    }

    /* Real-document viewer button (opens the doc modal) */
    .wf-doc-btn {
      display: inline-flex; align-items: center; gap: 8px;
      background: #fff; border: 1.5px solid var(--v-cyan); color: var(--v-navy);
      border-radius: 999px; padding: 9px 18px; font-size: 13px; font-weight: 700;
      cursor: pointer; margin: 4px 8px 4px 0; transition: background .15s, color .15s;
    }
    .wf-doc-btn:hover { background: var(--v-cyan); }
    .wf-doc-btn svg { width: 15px; height: 15px; flex-shrink: 0; }
    .wf-doc-list { margin: 10px 0 18px; }

    /* Real-document preview modal */
    .wf-doc-modal {
      display: none; position: fixed; inset: 0; z-index: 400;
      background: rgba(10, 38, 71, .55); align-items: center; justify-content: center; padding: 24px;
    }
    .wf-doc-modal.open { display: flex; }
    .wf-doc-modal-inner {
      background: #fff; border-radius: 16px; width: 100%; max-width: 900px; height: 88vh;
      display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,.35);
    }
    .wf-doc-modal-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 18px; border-bottom: 1px solid var(--v-line); background: #f7f9fb;
    }
    .wf-doc-modal-title { font-size: 14.5px; font-weight: 800; color: var(--v-ink); }
    .wf-doc-modal-actions { display: flex; align-items: center; gap: 10px; }
    .wf-doc-dl-btn {
      font-size: 12.5px; font-weight: 700; color: var(--v-navy); background: var(--v-bg);
      border: 1.5px solid var(--v-line); border-radius: 999px; padding: 6px 14px; text-decoration: none;
    }
    .wf-doc-dl-btn:hover { border-color: var(--v-cyan); text-decoration: none; }
    .wf-doc-modal-close {
      background: none; border: none; font-size: 22px; line-height: 1; color: var(--v-muted);
      cursor: pointer; padding: 0 4px;
    }
    .wf-doc-modal-frame { flex: 1; width: 100%; border: none; background: #525659; }

    /* ══════════════════════════════════════════════════════════
       DASHBOARD SHELL: the landing view outside every lc-panel
       Editorial hierarchy: thin dividers, one accent, no repeated
       identical cards. Page scoped so other role pages are unaffected.
       ══════════════════════════════════════════════════════════ */

    /* ── Hero ─────────────────────────────────────────────── */
    .rd-hero .rd-hero-desc { margin-bottom: 30px; }

    /* ── Progress ledger ──────────────────────────────────── */
    .rd-stats-section {
      padding: 30px 24px 32px;
      animation: rd-fade-up .55s cubic-bezier(.16, 1, .3, 1) both;
      animation-delay: .04s;
    }

    .rdx-prog-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .rdx-prog-headings { min-width: 0; }
    .rdx-prog-next {
      margin: 8px 0 0;
      font-size: 15.5px;
      font-weight: 700;
      color: var(--v-ink);
      letter-spacing: -.2px;
      line-height: 1.4;
    }
    .rdx-prog-next em { font-style: normal; color: var(--v-cyan-d); }

    .rdx-prog-figure { text-align: right; flex: none; }
    .rdx-prog-num {
      display: block;
      font-size: 32px;
      font-weight: 900;
      color: var(--v-navy);
      letter-spacing: -1.4px;
      line-height: .95;
      font-variant-numeric: tabular-nums;
    }
    .rdx-prog-den {
      display: block;
      margin-top: 7px;
      font-size: 12px;
      color: var(--v-muted);
      letter-spacing: .2px;
    }

    .rd-stats-track { height: 6px; }
    .rd-stats-fill { position: relative; }
    .rd-stats-fill::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .6), transparent);
      transform: translateX(-100%);
      animation: rdx-sheen 3s cubic-bezier(.4, 0, .2, 1) infinite;
    }
    @keyframes rdx-sheen {
      0%        { transform: translateX(-100%); }
      55%, 100% { transform: translateX(240%); }
    }

    .rdx-mod-rows {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      margin-top: 20px;
      border-top: 1px solid var(--v-line);
    }
    .rdx-mod-row {
      padding: 15px 22px 2px;
      border-right: 1px solid var(--v-line);
      min-width: 0;
    }
    .rdx-mod-row:first-child { padding-left: 0; }
    .rdx-mod-row:last-child { border-right: none; padding-right: 0; }
    .rdx-mod-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }
    .rdx-mod-name {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--v-ink);
      letter-spacing: -.1px;
    }
    .rdx-mod-count {
      font-size: 11.5px;
      font-weight: 800;
      color: var(--v-muted);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .rdx-mod-row.is-done .rdx-mod-count { color: var(--v-cyan-d); }
    .rdx-mod-track {
      height: 3px;
      background: #e9eff6;
      border-radius: 99px;
      overflow: hidden;
      margin-top: 10px;
    }
    .rdx-mod-fill {
      display: block;
      height: 100%;
      width: 0;
      border-radius: 99px;
      background: var(--v-cyan);
      transition: width 1.1s cubic-bezier(.16, 1, .3, 1);
    }
    .rdx-mod-row.is-done .rdx-mod-fill {
      background: linear-gradient(90deg, var(--v-cyan), var(--v-sky));
    }

    .rd-stats-footer { margin-top: 18px; }

    /* ── Modes section framing ────────────────────────────── */
    .rd-modes-section { padding: 56px 24px 72px; }
    .rd-section-header {
      margin-bottom: 28px;
      padding-bottom: 22px;
      border-bottom: 1px solid var(--v-line);
    }
    .rd-section-sub { max-width: 580px; line-height: 1.6; }
    .rd-modes-grid { gap: 18px; }

    /* module ordinal, replaces the repeated availability badge */
    .rdx-step-num {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.6px;
      color: #9fb0c2;
      font-variant-numeric: tabular-nums;
      transition: color .25s;
    }
    .rd-mode-card:hover .rdx-step-num,
    .rd-mode-card:focus-visible .rdx-step-num { color: var(--v-cyan-d); }

    .rd-mode-icon-wrap {
      transition: transform .3s cubic-bezier(.16, 1, .3, 1), background .3s, border-color .3s;
    }
    .rd-mode-card:not(.locked):hover .rd-mode-icon-wrap {
      transform: translateY(-2px) scale(1.05);
      border-color: rgba(23, 195, 212, .42);
      background: linear-gradient(135deg, rgba(23, 195, 212, .2), rgba(90, 169, 230, .1));
    }
    .rd-mode-card:focus-visible {
      outline: none;
      border-color: rgba(23, 195, 212, .6);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .2);
    }
    .rd-mode-cta:focus-visible { outline: 2px solid var(--v-navy); outline-offset: 2px; }


    /* per module rail on each tracked card */
    .rdx-card-rail {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 0 20px;
    }
    .rdx-card-track {
      flex: 1;
      height: 3px;
      background: #e9eff6;
      border-radius: 99px;
      overflow: hidden;
    }
    .rdx-card-fill {
      display: block;
      height: 100%;
      width: 0;
      border-radius: 99px;
      background: var(--v-cyan);
      transition: width 1.1s cubic-bezier(.16, 1, .3, 1);
    }
    .rdx-card-pct {
      font-size: 11px;
      font-weight: 800;
      color: var(--v-muted);
      font-variant-numeric: tabular-nums;
      letter-spacing: .3px;
      white-space: nowrap;
    }

    /* ── Featured module: Case Simulator carries the weight ── */
    .rd-mode-card.rdx-feature {
      grid-column: 1 / -1;
      flex-direction: row;
      align-items: stretch;
      gap: 40px;
      padding: 34px 36px;
      border-color: rgba(23, 195, 212, .34);
      background: linear-gradient(140deg, #fff 52%, rgba(23, 195, 212, .055));
    }
    .rd-mode-card.rdx-feature::after { opacity: .5; }
    .rd-mode-card.rdx-feature:hover::after { opacity: 1; }
    .rdx-feature-main {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .rd-mode-card.rdx-feature .rd-mode-top { margin-bottom: 16px; }
    .rd-mode-card.rdx-feature .rd-mode-name {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: -.8px;
      margin: 0 0 10px;
    }
    .rd-mode-card.rdx-feature .rd-mode-desc {
      font-size: 15.5px;
      max-width: 520px;
      margin-bottom: 20px;
    }
    .rd-mode-card.rdx-feature .rd-mode-cta {
      padding: 13px 26px;
      font-size: 14.5px;
      background: linear-gradient(135deg, var(--v-navy), var(--v-navy2));
    }
    .rd-mode-card.rdx-feature .rd-mode-cta:hover {
      box-shadow: 0 8px 24px rgba(10, 38, 71, .28);
    }

    .rdx-stages {
      flex: 0 0 262px;
      border-left: 1px solid var(--v-line);
      padding-left: 36px;
      min-width: 0;
    }
    .rdx-stages-h {
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 1.1px;
      text-transform: uppercase;
      color: var(--v-muted);
      margin: 0 0 6px;
    }
    .rdx-stage-list {
      list-style: none;
      margin: 0;
      padding: 0;
      counter-reset: rdxstage;
    }
    .rdx-stage-list li {
      counter-increment: rdxstage;
      display: flex;
      gap: 11px;
      align-items: baseline;
      font-size: 13px;
      color: var(--v-ink);
      padding: 8px 0;
      border-bottom: 1px solid var(--v-line);
      line-height: 1.4;
    }
    .rdx-stage-list li:last-child { border-bottom: none; }
    .rdx-stage-list li::before {
      content: counter(rdxstage, decimal-leading-zero);
      font-size: 10.5px;
      font-weight: 800;
      color: var(--v-cyan-d);
      font-variant-numeric: tabular-nums;
      flex: none;
      width: 16px;
    }

    /* ── Next step footer of the modes section ────────────── */
    .rdx-nextstep {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
      margin-top: 28px;
      padding-top: 22px;
      border-top: 1px solid var(--v-line);
    }
    .rdx-nextstep p {
      margin: 0;
      font-size: 14px;
      color: var(--v-muted);
      max-width: 640px;
      line-height: 1.6;
    }
    .rdx-nextstep p b { color: var(--v-ink); font-weight: 700; }
    .rdx-nextstep a {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--v-blue);
      text-decoration: none;
      white-space: nowrap;
    }
    .rdx-nextstep a:hover { text-decoration: underline; }

    /* ── Staggered entrance for six grid children ─────────── */
    .rd-modes-grid > .rd-mode-card:nth-child(1) { animation-delay: .06s; }
    .rd-modes-grid > .rd-mode-card:nth-child(2) { animation-delay: .12s; }
    .rd-modes-grid > .rd-mode-card:nth-child(3) { animation-delay: .17s; }
    .rd-modes-grid > .rd-mode-card:nth-child(4) { animation-delay: .22s; }
    .rd-modes-grid > .rd-mode-card:nth-child(5) { animation-delay: .27s; }
    .rd-modes-grid > .rd-mode-card:nth-child(6) { animation-delay: .32s; }

    /* ── Responsive ───────────────────────────────────────── */
    @media (max-width: 900px) {
      .rd-mode-card.rdx-feature {
        flex-direction: column;
        gap: 26px;
        padding: 28px 24px;
      }
      .rdx-stages {
        flex: none;
        width: 100%;
        border-left: none;
        border-top: 1px solid var(--v-line);
        padding-left: 0;
        padding-top: 20px;
      }
      .rdx-stage-list {
        display: grid;
        grid-template-columns: 1fr 1fr;
        column-gap: 28px;
      }
      .rdx-mod-rows { grid-template-columns: 1fr 1fr; }
      .rdx-mod-row {
        padding: 15px 18px 14px;
        border-bottom: 1px solid var(--v-line);
      }
      .rdx-mod-row:nth-child(2n + 1) { padding-left: 0; }
      .rdx-mod-row:nth-child(2n) { border-right: none; padding-right: 0; }
      .rdx-mod-row:nth-last-child(-n + 2) { border-bottom: none; }
    }

    @media (max-width: 560px) {
      .rd-hero { padding: 54px 18px 40px; }
      .rd-stats-section { padding: 24px 18px 26px; }
      .rd-modes-section { padding: 40px 18px 56px; }
      .rdx-prog-head { align-items: flex-start; gap: 14px; }
      .rdx-prog-figure { text-align: left; }
      .rdx-prog-num { font-size: 28px; }
      .rdx-mod-rows { grid-template-columns: 1fr; margin-top: 18px; }
      .rdx-mod-row {
        padding: 13px 0;
        border-right: none;
        border-bottom: 1px solid var(--v-line);
      }
      .rdx-mod-row:last-child { border-bottom: none; }
      .rd-mode-card { padding: 24px 22px; }
      .rd-mode-card.rdx-feature .rd-mode-name { font-size: 22px; letter-spacing: -.5px; }
      .rd-mode-card.rdx-feature .rd-mode-desc { font-size: 15px; }
      .rdx-stage-list { grid-template-columns: 1fr; }
      .rd-mode-footer { gap: 14px; }
      .rd-mode-footer .rd-mode-cta {
        width: 100%;
        justify-content: center;
        padding: 13px 20px;
      }
      .rd-mode-card.rdx-feature .rd-mode-cta { width: 100%; justify-content: center; }
      .rdx-nextstep a { width: 100%; }
    }

    @media (prefers-reduced-motion: reduce) {
      .rd-stats-fill::after { animation: none; display: none; }
      .rd-stats-section { animation: none; }
      .rdx-mod-fill, .rdx-card-fill { transition: none; }
    }
`;
