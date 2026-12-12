/* The second half of the page's own <style> (see tc-css.js). */
export const CSS_B = `    .ca-adu-table td {
      padding: 8px 10px;
      border-bottom: 1px solid var(--v-line);
    }

    .ca-adu-table td input,
    .ca-adu-table td select {
      width: 100%;
      font-size: 12.5px;
      padding: 5px 8px;
      border: 1px solid var(--v-line);
      border-radius: 6px;
    }

    /* ── Room cards ─────────────────────────────────────── */
    .rein-room-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      background: #fff;
      border: 1.5px solid var(--v-line);
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 10px;
    }

    .rein-room-num {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--v-navy);
      color: #fff;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 800;
      flex-shrink: 0;
      margin-top: 22px;
    }

    /* ── Editor & Photos sections ───────────────────────── */
    .va-editor-toolbar {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
      padding: 6px 8px;
      background: var(--v-bg);
      border: 1px solid var(--v-line);
      border-bottom: none;
      border-radius: 8px 8px 0 0;
    }

    .va-ed-btn {
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid var(--v-line);
      background: #fff;
      font-size: 13px;
      cursor: pointer;
      color: var(--v-navy);
      transition: .12s;
    }

    .va-ed-btn:hover {
      background: var(--v-cyan);
      color: #fff;
      border-color: var(--v-cyan);
    }

    .va-ed-sep {
      width: 1px;
      height: 18px;
      background: var(--v-line);
      margin: 0 2px;
    }

    .va-editor-body {
      min-height: 180px;
      padding: 14px 16px;
      border: 1px solid var(--v-line);
      border-radius: 0 0 8px 8px;
      font-size: 14px;
      line-height: 1.65;
      outline: none;
      background: #fff;
    }

    .va-editor-body:focus {
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .12);
    }

    .va-editor-body[placeholder]:empty:before {
      content: attr(placeholder);
      color: var(--v-muted);
      pointer-events: none;
    }

    .va-photo-drop {
      border: 2px dashed var(--v-line);
      border-radius: 12px;
      padding: 32px 20px;
      text-align: center;
      cursor: pointer;
      transition: border-color .15s, background .15s;
      margin-bottom: 16px;
    }

    .va-photo-drop:hover {
      border-color: var(--v-cyan);
      background: rgba(23, 195, 212, .04);
    }

    .va-photo-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
      gap: 10px;
    }

    .va-photo-thumb {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      aspect-ratio: 4/3;
      background: var(--v-bg);
      border: 2px solid var(--v-line);
    }

    .va-photo-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .va-photo-main-badge {
      position: absolute;
      bottom: 4px;
      left: 4px;
      background: var(--v-cyan);
      color: #fff;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 99px;
    }

    .va-photo-remove {
      position: absolute;
      top: 4px;
      right: 4px;
      background: rgba(0, 0, 0, .55);
      color: #fff;
      border: none;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      font-size: 13px;
      line-height: 1;
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    /* ── Tax Records panel ──────────────────────────────── */
    .tax-search-bar {
      display: flex;
      gap: 10px;
      align-items: center;
      background: #fff;
      border: 1.5px solid #e8eef5;
      border-radius: 14px;
      padding: 10px 14px;
      transition: border-color .15s, box-shadow .15s;
    }
    .tax-search-bar:focus-within {
      border-color: #17c3d4;
      box-shadow: 0 0 0 3px rgba(23,195,212,.1);
    }
    .tax-search-bar svg { flex-shrink: 0; color: #8fa3b8; }
    .tax-search-input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 14px;
      font-family: inherit;
      color: #0a2647;
      background: transparent;
    }
    .tax-search-input::placeholder { color: #b0c0cf; }
    .tax-state-sel {
      padding: 6px 10px;
      border: 1px solid #e8eef5;
      border-radius: 8px;
      font-size: 13px;
      font-family: inherit;
      background: #f4f8fb;
      color: #0a2647;
      cursor: pointer;
      flex-shrink: 0;
    }
    .tax-search-btn {
      background: #0a2647;
      color: #fff;
      border: none;
      border-radius: 9px;
      padding: 8px 18px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      flex-shrink: 0;
      transition: opacity .15s;
    }
    .tax-search-btn:hover { opacity: .85; }

    .tax-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }
    .tax-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1.5px solid #e8eef5;
      background: #fff;
      font-size: 12px;
      font-weight: 600;
      color: #0a2647;
      cursor: pointer;
      transition: border-color .14s, background .14s;
      white-space: nowrap;
    }
    .tax-chip:hover { border-color: #17c3d4; background: rgba(23,195,212,.05); }
    .tax-chip-state {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .3px;
      color: #0fa6b6;
    }

    .tax-record-card {
      background: #fff;
      border: 1.5px solid #e8eef5;
      border-radius: 16px;
      overflow: hidden;
    }
    .tax-record-header {
      padding: 22px 24px 18px;
      border-bottom: 1.5px solid #e8eef5;
    }
    .tax-record-addr {
      font-size: 20px;
      font-weight: 900;
      color: #0a2647;
      margin: 0 0 4px;
      line-height: 1.2;
    }
    .tax-record-sub {
      font-size: 12.5px;
      color: #8fa3b8;
      font-weight: 500;
    }
    .tax-record-body {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
    }
    .tax-record-section {
      padding: 18px 22px;
      border-bottom: 1.5px solid #f0f4f8;
    }
    .tax-record-section:nth-child(odd) { border-right: 1.5px solid #f0f4f8; }
    .tax-record-section-title {
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: .8px;
      color: #8fa3b8;
      margin: 0 0 10px;
    }
    .tax-record-row {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      padding: 4px 0;
      font-size: 13px;
      border-bottom: 1px solid #f8fafb;
    }
    .tax-record-row:last-child { border-bottom: none; }
    .tax-record-lbl { color: #8fa3b8; flex-shrink: 0; }
    .tax-record-val { font-weight: 600; color: #0a2647; text-align: right; }
    .tax-record-footer {
      padding: 12px 22px;
      background: #f8fafb;
      font-size: 11.5px;
      color: #b0c0cf;
      border-top: 1px solid #f0f4f8;
    }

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
