/* The Listing Coordinator page's own styles, part 1 of 4 (the <style> of
   roles/listing-coordinator.html, copied as it was). */
export default `
    /* ── MODE PANEL OVERLAY ─────────────────────────────────── */
    .lc-panel {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 200;
      background: var(--v-bg);
      overflow-y: auto;
    }

    .lc-panel.open {
      display: block;
      animation: rd-fade-up .32s cubic-bezier(.16, 1, .3, 1) both;
    }

    .lc-panel-header {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #fff;
      border-bottom: 1px solid var(--v-line);
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 28px;
    }

    .lc-panel-back {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: none;
      border: 1.5px solid var(--v-line);
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      color: var(--v-navy);
      padding: 7px 16px;
      cursor: pointer;
      transition: background .15s, border-color .15s;
      flex-shrink: 0;
    }

    .lc-panel-back:hover {
      background: var(--v-bg);
      border-color: var(--v-cyan);
    }

    .lc-panel-back::before {
      content: '←';
    }

    .lc-panel-title {
      font-size: 16px;
      font-weight: 800;
      color: var(--v-ink);
      letter-spacing: -.2px;
    }

    .lc-panel-body {
      max-width: 820px;
      margin: 0 auto;
      padding: 36px 24px 80px;
    }

    /* State selector */
    .lc-state-bar {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 22px;
      margin-bottom: 28px;
    }

    .lc-state-btn {
      padding: 8px 18px;
      border-radius: 999px;
      border: 1.5px solid var(--v-line);
      background: #fff;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--v-navy2, #0f3460);
      cursor: pointer;
      transition: background .15s, border-color .15s, color .15s;
    }

    .lc-state-btn.active {
      background: var(--v-navy);
      color: #fff;
      border-color: var(--v-navy);
    }

    /* Scenario cards */
    .lc-sc-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 24px;
      margin-bottom: 24px;
    }

    .lc-sc-card {
      background: #fff;
      border: 1.5px solid var(--v-line);
      border-radius: 16px;
      padding: 22px 20px;
      cursor: pointer;
      transition: transform .2s, box-shadow .2s, border-color .2s;
      flex: 0 1 360px;
    }

    .lc-sc-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 32px rgba(10, 38, 71, .1);
      border-color: rgba(23, 195, 212, .4);
    }

    .lc-sc-tag {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: .5px;
      text-transform: uppercase;
      color: var(--v-cyan-d);
      background: rgba(23, 195, 212, .1);
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
    }

    .lc-sc-card h4 {
      font-size: 15px;
      font-weight: 800;
      color: var(--v-ink);
      margin: 0 0 6px;
      letter-spacing: -.2px;
    }

    .lc-sc-card p {
      font-size: 13px;
      color: var(--v-muted);
      margin: 0 0 12px;
      line-height: 1.55;
    }

    .lc-sc-steps-badge {
      font-size: 11.5px;
      color: var(--v-muted);
    }

    /* Workflow card: the featured, full case reveal for a chosen city */
    .lc-sc-card-wf {
      position: relative;
      flex: 0 1 680px;
      min-height: 320px;
      border: none;
      border-radius: 24px;
      padding: 40px 40px 34px;
      background-size: cover;
      background-position: center;
      color: #fff;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      box-shadow: 0 18px 44px rgba(10, 38, 71, .22);
    }
    .lc-sc-card-wf::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(10,38,71,.15) 0%, rgba(8,27,48,.6) 55%, rgba(6,18,32,.9) 100%);
    }
    .lc-sc-card-wf > * {
      position: relative;
      z-index: 1;
    }
    .lc-sc-card-wf:hover {
      transform: translateY(-4px) scale(1.01);
      box-shadow: 0 24px 54px rgba(10, 38, 71, .32);
    }
    .lc-sc-card-wf.st-va { background-image: url('https://images.unsplash.com/photo-1573510460136-8a26ce45ed2c?auto=format&fit=crop&w=1400&q=75'); }
    .lc-sc-card-wf.st-tx { background-image: url('https://images.unsplash.com/photo-1666610278692-51058ed05e9a?auto=format&fit=crop&w=1400&q=75'); }
    .lc-sc-card-wf.st-ca { background-image: url('https://images.unsplash.com/photo-1767681774612-a3062667f6ac?auto=format&fit=crop&w=1400&q=75'); }
    .lc-sc-card-wf.st-ny { background-image: url('https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1400&q=75'); }
    .lc-sc-card-wf .lc-sc-tag {
      background: rgba(255,255,255,.16);
      color: #fff;
      backdrop-filter: blur(4px);
    }
    .lc-sc-card-wf h4 {
      color: #fff;
      font-size: 24px;
      margin: 12px 0 10px;
      text-shadow: 0 2px 10px rgba(0,0,0,.35);
    }
    .lc-sc-card-wf p {
      color: rgba(255,255,255,.88);
      font-size: 14.5px;
      max-width: 560px;
    }
    .lc-sc-card-wf .wf-badge {
      color: #fff;
      font-weight: 700;
    }
    .wf-cta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 18px;
      background: var(--v-cyan);
      color: #03282c;
      font-weight: 800;
      font-size: 14px;
      padding: 12px 22px;
      border-radius: 999px;
      width: fit-content;
      transition: background .15s, transform .15s;
    }
    .lc-sc-card-wf:hover .wf-cta {
      background: #fff;
      transform: translateX(2px);
    }

    /* Workflow steps */
    .wf-step-wrap { padding: 4px 0 20px; }
    .wf-step-label-row {
      font-size: 11px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase;
      color: var(--v-cyan-d); margin-bottom: 14px;
    }

    /* Email viewer */
    .wf-email {
      background: #fff; border: none; border-radius: 14px;
      overflow: hidden; margin-bottom: 20px;
      box-shadow: 0 1px 2px rgba(10,38,71,.05), 0 10px 26px rgba(10,38,71,.06);
    }
    .wf-email-header {
      background: transparent; border-bottom: 1px solid var(--v-line); padding: 18px 22px 14px;
    }
    .wf-email-meta { display: flex; flex-direction: column; gap: 4px; }
    .wf-email-row { display: flex; gap: 8px; font-size: 13px; }
    .wf-email-row-lbl { color: var(--v-muted); min-width: 52px; font-weight: 600; }
    .wf-email-subject { font-size: 15px; font-weight: 700; color: var(--v-ink); margin-bottom: 10px; }
    .wf-email-body { padding: 20px; font-size: 13.5px; line-height: 1.7; color: var(--v-ink); }
    .wf-email-body p { margin: 0 0 12px; }
    .wf-email-body ul { margin: 0 0 12px; padding-left: 18px; }
    .wf-email-body li { margin-bottom: 4px; }
    .wf-email-body .wf-sig { margin-top: 20px; color: var(--v-muted); font-size: 12.5px; }

    /* Form panels inside wizard */
    .wf-form-section {
      background: #fff; border: 1.5px solid var(--v-line); border-radius: 14px;
      padding: 20px; margin-bottom: 14px;
    }
    .wf-form-section h4 {
      font-size: 12px; font-weight: 800; letter-spacing: .5px; text-transform: uppercase;
      color: var(--v-cyan-d); margin: 0 0 14px;
    }
    .wf-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
    .wf-form-row.cols3 { grid-template-columns: 1fr 1fr 1fr; }
    .wf-form-row.cols1 { grid-template-columns: 1fr; }
    .wf-field { display: flex; flex-direction: column; gap: 4px; }
    .wf-field label { font-size: 11.5px; font-weight: 600; color: var(--v-muted); }
    .wf-field input, .wf-field select, .wf-field textarea {
      background: var(--v-bg); border: 1.5px solid var(--v-line); border-radius: 8px;
      padding: 8px 10px; font-size: 13px; color: var(--v-ink); font-family: inherit;
      transition: border-color .15s;
    }
    .wf-field input:focus, .wf-field select:focus, .wf-field textarea:focus {
      outline: none; border-color: var(--v-cyan);
    }
    .wf-field textarea { resize: vertical; min-height: 80px; }
    .wf-field input[readonly], .wf-field select[disabled] {
      opacity: .7; background: #f0f4f8; cursor: default;
    }

    /* Compose box */
    .wf-compose { background: #fff; border: 1.5px solid var(--v-line); border-radius: 14px; overflow: hidden; margin-bottom: 20px; }
    .wf-compose-header { background: #f7f9fb; border-bottom: 1px solid var(--v-line); padding: 0; }
    .wf-compose-field { display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-bottom: 1px solid var(--v-line); }
    .wf-compose-field:last-child { border-bottom: none; }
    .wf-compose-lbl { font-size: 12.5px; font-weight: 700; color: var(--v-muted); min-width: 52px; }
    .wf-compose-field input { flex: 1; border: none; background: transparent; font-size: 13px; color: var(--v-ink); outline: none; font-family: inherit; }
    .wf-compose-body { padding: 16px; }
    .wf-compose-body textarea { width: 100%; box-sizing: border-box; border: none; background: transparent; font-size: 13.5px; color: var(--v-ink); line-height: 1.7; outline: none; font-family: inherit; resize: none; min-height: 180px; }

    /* Signed doc overlay */
    .wf-sig-stamp {
      display: inline-block; border: 2px solid #1565c0; border-radius: 4px;
      padding: 2px 8px; font-family: 'Georgia', serif; font-style: italic;
      color: #1565c0; font-size: 15px; margin-left: 8px;
    }
    .wf-sig-line { border-top: 1.5px solid #aaa; padding-top: 4px; margin-top: 16px; }
    .wf-signed-banner {
      background: #e8f5e9; border: 1.5px solid #66bb6a; border-radius: 12px;
      padding: 12px 18px; margin-bottom: 16px; display: flex; align-items: center; gap: 10px;
      font-size: 13px; font-weight: 600; color: #2e7d32;
    }

    /* Net sheet */
    .wf-net-total {
      background: var(--v-navy); color: #fff; border-radius: 12px;
      padding: 16px 20px; margin-top: 16px;
    }
    .wf-net-total h4 { color: #fff; margin: 0 0 10px; font-size: 14px; letter-spacing: .3px; }
    .wf-net-row { display: flex; justify-content: space-between; font-size: 13px; padding: 3px 0; }
    .wf-net-row.big { font-size: 16px; font-weight: 800; border-top: 1px solid rgba(255,255,255,.3); margin-top: 8px; padding-top: 8px; }

    /* Validation scorecard */
    .wf-score-card { background: #fff; border: 1.5px solid var(--v-line); border-radius: 14px; overflow: hidden; margin-bottom: 12px; }
    .wf-score-header { background: var(--v-navy); color: #fff; padding: 14px 20px; font-size: 14px; font-weight: 800; }
    .wf-score-row { display: flex; align-items: center; gap: 12px; padding: 10px 20px; border-bottom: 1px solid var(--v-line); font-size: 13px; }
    .wf-score-row:last-child { border-bottom: none; }
    .wf-score-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .wf-score-dot.done { background: #43a047; }
    .wf-score-dot.skip { background: #ef9a9a; }
    .wf-redirect-btn {
      display: block; width: 100%; padding: 16px; text-align: center; font-size: 15px;
      font-weight: 800; background: var(--v-cyan); color: var(--v-navy);
      border: none; border-radius: 12px; cursor: pointer; margin-bottom: 12px;
      transition: background .15s;
    }
    .wf-redirect-btn:hover { background: var(--v-cyan-d); color: #fff; }

    /* Nav buttons */
    .wf-nav { display: flex; gap: 12px; margin-top: 20px; }
    .wf-nav-btn {
      padding: 11px 22px; border-radius: 10px; font-size: 13.5px; font-weight: 700;
      cursor: pointer; border: none; transition: background .15s;
    }
    .wf-nav-btn.primary { background: var(--v-navy); color: #fff; }
    .wf-nav-btn.primary:hover { background: #0d3566; }
    .wf-nav-btn.outline { background: transparent; border: 1.5px solid var(--v-line); color: var(--v-ink); }
    .wf-nav-btn.outline:hover { background: var(--v-bg); }

    /* Play area */
    .lc-play {
      display: none;
    }

    .lc-play.active {
      display: block;
    }

    .lc-sc-pick.hidden {
      display: none;
    }

    .lc-progress-track {
      height: 6px;
      background: #f1f5f9;
      border-radius: 99px;
      margin-bottom: 20px;
      overflow: hidden;
    }

    .lc-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--v-cyan), var(--v-sky));
      border-radius: 99px;
      transition: width .5s cubic-bezier(.16, 1, .3, 1);
      box-shadow: 0 0 8px rgba(23, 195, 212, .4);
    }

    .lc-scorebar {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 20px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--v-line);
    }

    .lc-chip {
      display: inline-flex;
      align-items: center;
      background: none;
      border: none;
      border-radius: 0;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--v-muted);
      padding: 0;
    }
    .lc-chip.wf-label-chip { color: var(--v-navy); font-weight: 800; }

    .lc-chip-btn {
      background: none;
      border: none;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--v-muted);
      padding: 0;
      cursor: pointer;
      margin-left: auto;
      transition: color .15s;
    }

    .lc-chip-btn:hover {
      color: var(--v-navy);
      text-decoration: underline;
    }

    .lc-scenario-box {
      background: #fff;
      border: 1.5px solid var(--v-line);
      border-radius: 18px;
      padding: 28px 26px;
      margin-bottom: 18px;
    }

    .lc-scenario-box h3 {
      font-size: 16.5px;
      font-weight: 800;
      color: var(--v-ink);
      margin: 0 0 20px;
      line-height: 1.45;
    }

    .lc-choice {
      display: block;
      width: 100%;
      text-align: left;
      background: var(--v-bg);
      border: 1.5px solid var(--v-line);
      border-radius: 12px;
      padding: 13px 16px;
      font-size: 14.5px;
      color: var(--v-ink);
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 10px;
      transition: background .15s, border-color .15s;
    }

    .lc-choice:hover:not(:disabled) {
      background: rgba(23, 195, 212, .06);
      border-color: rgba(23, 195, 212, .35);
    }

    .lc-choice.correct {
      background: rgba(31, 158, 90, .08);
      border-color: rgba(31, 158, 90, .45);
      color: #0f6b3a;
    }

    .lc-choice.wrong {
      background: rgba(210, 69, 47, .08);
      border-color: rgba(210, 69, 47, .4);
      color: #8b1f0f;
    }

    .lc-choice:disabled {
      cursor: not-allowed;
    }

    .lc-fb {
      margin-top: 14px;
      padding: 14px 16px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.6;
      display: none;
    }

    .lc-fb.show {
      display: block;
      animation: rd-fade-up .3s both;
    }

    .lc-fb.good {
      background: rgba(31, 158, 90, .08);
      border: 1px solid rgba(31, 158, 90, .3);
      color: #0f5c33;
    }

    .lc-fb.bad {
      background: rgba(210, 69, 47, .07);
      border: 1px solid rgba(210, 69, 47, .28);
      color: #7a1c0f;
    }

    .lc-next-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: linear-gradient(135deg, var(--v-cyan), var(--v-cyan-d));
      color: #fff;
      font-size: 14px;
      font-weight: 700;
      padding: 11px 22px;
      border-radius: 999px;
      border: none;
      cursor: pointer;
      margin-top: 16px;
      transition: opacity .2s, transform .2s;
    }

    .lc-next-btn:hover {
      opacity: .88;
      transform: translateX(2px);
    }

    .lc-next-btn.gold {
      background: linear-gradient(135deg, #e0a93b, #cf9a2e);
      color: #3a2a05;
    }

    .lc-result {
      text-align: center;
      padding: 48px 24px;
    }

    .lc-result-pct {
      font-size: 64px;
      font-weight: 900;
      color: var(--v-cyan-d);
      letter-spacing: -2px;
      line-height: 1;
      margin-bottom: 12px;
    }

    .wf-eval-badge {
      display: flex; align-items: center; gap: 18px; text-align: left;
      background: var(--v-bg); border: 1.5px solid var(--v-line); border-radius: 14px;
      padding: 16px 20px; margin: 4px 0 18px;
    }
    .wf-eval-badge-neutral { justify-content: center; text-align: center; }
    .wf-eval-pct {
      font-size: 34px; font-weight: 900; color: var(--v-cyan-d); letter-spacing: -1px;
      line-height: 1; flex-shrink: 0;
    }
    .wf-eval-detail { font-size: 13.5px; color: var(--v-ink); line-height: 1.6; }
    .wf-eval-detail strong { color: var(--v-navy); }

    .lc-result p {
      font-size: 16px;
      color: var(--v-muted);
      margin: 6px 0;
    }

    .lc-result-actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 24px;
    }

    .lc-result-btn {
      padding: 11px 24px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity .2s;
    }

    .lc-result-btn.primary {
      background: linear-gradient(135deg, var(--v-cyan), var(--v-cyan-d));
      color: #fff;
      border: none;
    }

    .lc-result-btn.outline {
      background: #fff;
      color: var(--v-navy);
      border: 1.5px solid var(--v-line);
    }

    .lc-result-btn:hover {
      opacity: .85;
    }

    /* MLS Practice panel */
    .lc-mls-form fieldset {
      border: 1.5px solid var(--v-line);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 18px;
      background: #fff;
    }

    .lc-mls-form legend {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .6px;
      text-transform: uppercase;
      color: var(--v-cyan-d);
      padding: 0 8px;
    }

    .lc-form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
    }

    .lc-field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .lc-field.full {
      grid-column: 1 / -1;
    }

    .lc-field label {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--v-navy);
      letter-spacing: .2px;
      text-transform: uppercase;
    }

    .lc-field label .hint-tag {
      font-size: 10px;
      font-weight: 800;
      color: var(--v-cyan-d);
      background: rgba(23, 195, 212, .1);
      padding: 1px 7px;
      border-radius: 999px;
      margin-left: 6px;
      text-transform: uppercase;
    }

    .lc-field input,
    .lc-field select {
      border: 1.5px solid var(--v-line);
      border-radius: 9px;
      padding: 9px 12px;
      font-size: 14px;
      color: var(--v-ink);
      background: #fff;
      transition: border-color .15s;
      width: 100%;
    }

    .lc-field input:focus,
    .lc-field select:focus {
      outline: none;
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .12);
    }

    .lc-field input.blank-field {
      background: rgba(255, 196, 0, .07);
      border-color: rgba(224, 169, 59, .4);
    }

    .lc-field .hint {
      font-size: 11.5px;
      color: var(--v-muted);
    }

    .lc-remarks {
      width: 100%;
      border: 1.5px solid var(--v-line);
      border-radius: 9px;
      padding: 10px 12px;
      font-size: 14px;
      font-family: inherit;
      min-height: 110px;
      resize: vertical;
      transition: border-color .15s;
    }

    .lc-remarks:focus {
      outline: none;
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .12);
    }

    .lc-mls-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 6px;
    }

    .lc-mls-btn {
      padding: 10px 22px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity .2s, transform .15s;
    }

    .lc-mls-btn.primary {
      background: linear-gradient(135deg, var(--v-cyan), var(--v-cyan-d));
      color: #fff;
      border: none;
    }

    .lc-mls-btn.outline {
      background: #fff;
      color: var(--v-navy);
      border: 1.5px solid var(--v-line);
    }

    .lc-mls-btn:hover {
      opacity: .88;
      transform: translateY(-1px);
    }

    .lc-reveal-box {
      background: #0f2233;
      color: #e7f0f8;
      border-radius: 12px;
      padding: 16px 18px;
      font-size: 13.5px;
      line-height: 1.65;
      margin-top: 10px;
      display: none;
    }

    .lc-reveal-box.show {
      display: block;
      animation: rd-fade-up .3s both;
    }

    .lc-reveal-lbl {
      display: inline-block;
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: .8px;
      text-transform: uppercase;
      color: var(--v-cyan);
      margin-bottom: 8px;
    }

    .lc-validate-result {
      margin-top: 14px;
      padding: 14px 18px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.6;
    }
`;
