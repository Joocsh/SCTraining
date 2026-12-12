/* The Listing Coordinator page's own styles, part 3 of 4 (the <style> of
   roles/listing-coordinator.html, copied as it was). */
export default `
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

    .tax-link-card:hover {
      border-color: var(--v-cyan);
      background: rgba(23, 195, 212, .04);
      text-decoration: none;
    }

    .tax-link-state {
      font-size: 11px;
      font-weight: 800;
      background: var(--v-navy);
      color: #fff;
      padding: 2px 7px;
      border-radius: 5px;
      flex-shrink: 0;
    }

    .tax-link-name {
      font-size: 13px;
      font-weight: 600;
      flex: 1;
    }

    .tax-link-arrow {
      color: var(--v-muted);
      font-size: 14px;
      flex-shrink: 0;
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

    /* ── Section anchor headings ────────────────────────── */
    .rein-section-anchor {
      scroll-margin-top: 12px;
    }

    .rein-nav-bar {
      display: none;
      justify-content: space-between;
      margin-top: 24px;
      gap: 10px;
    }

    @media (max-width: 640px) {
      .lc-sc-card, .lc-sc-card-wf {
        flex-basis: 100%;
      }

      .lc-form-grid {
        grid-template-columns: 1fr;
      }

      .lc-panel-header {
        padding: 12px 16px;
      }

      .lc-panel-body {
        padding: 24px 16px 60px;
      }

      .rein-tabs {
        gap: 2px;
      }

      .rein-tab {
        padding: 8px 10px;
        font-size: 12px;
      }
    }

    /* ============================================================
    RESOURCES PANEL & PROMPT PRACTICE PLAYGROUND STYLES
    ============================================================ */
    /* Resources Banner & Grid */
    .res-panel-hero {
      background: linear-gradient(135deg, var(--v-navy) 0%, var(--v-navy2) 50%, #123a63 100%);
      color: #fff;
      padding: 48px 24px;
      border-radius: 0;
      margin: 0;
      position: relative;
      overflow: hidden;
      border: none;
      border-bottom: 1.5px solid var(--v-line);
    }

    .res-panel-hero::before {
      content: '';
      position: absolute;
      right: -5%;
      top: -10%;
      width: 40%;
      height: 120%;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(23, 195, 212, 0.18), transparent 70%);
      pointer-events: none;
    }

    .res-panel-hero-inner {
      position: relative;
      z-index: 1;
      max-width: 1080px;
      margin: 0 auto;
      width: 100%;
    }

    .res-panel-eyebrow {
      font-size: 11px;
      font-weight: 800;
      color: var(--v-cyan);
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 8px;
    }

    .res-panel-title {
      font-size: 28px;
      font-weight: 900;
      letter-spacing: -0.8px;
      margin: 0 0 10px;
      color: #fff;
    }

    .res-panel-sub {
      font-size: 14.5px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.8);
      margin: 0;
    }

    .res-vid-section-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 2px solid var(--v-line);
    }

    .res-vid-section-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(23, 195, 212, 0.1);
      display: grid;
      place-items: center;
      color: var(--v-cyan-d);
    }

    .res-vid-section-label {
      font-size: 15px;
      font-weight: 800;
      color: var(--v-ink);
    }

    .res-vid-section-count {
      font-size: 12px;
      color: var(--v-muted);
      margin-top: 1px;
    }

    .res-vid-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .res-vid-card {
      background: #fff;
      border: none;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(10, 38, 71, 0.05);
      transition: transform 0.25s, box-shadow 0.25s;
      display: flex;
      flex-direction: column;
    }

    .res-vid-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 36px rgba(10, 38, 71, 0.12);
    }

    .res-vid-thumb {
      aspect-ratio: 16/9;
      background: linear-gradient(135deg, #1e3a5f, #0f253f);
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .res-vid-thumb--b {
      background: linear-gradient(135deg, #0d3b66, #051e36);
    }

    .res-vid-thumb--c {
      background: linear-gradient(135deg, #1b4d3e, #0a241c);
    }

    .res-vid-thumb--d {
      background: linear-gradient(135deg, #4a2c40, #24111d);
    }

    .res-vid-thumb--e {
      background: linear-gradient(135deg, #2b2d42, #11131c);
    }

    .res-vid-thumb--f {
      background: linear-gradient(135deg, #1f2041, #0a0b18);
    }

    .res-vid-play-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.9);
      display: grid;
      place-items: center;
      color: var(--v-navy);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.25);
      transition: transform 0.2s, background-color 0.2s;
    }

    .res-vid-card:hover .res-vid-play-btn {
      transform: scale(1.1);
      background: #fff;
      color: var(--v-cyan-d);
    }

    .res-vid-play-btn svg {
      width: 18px;
      height: 18px;
      margin-left: 2px;
    }

    .res-vid-duration {
      position: absolute;
      bottom: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.75);
      color: #fff;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .res-vid-body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .res-vid-tag {
      font-size: 9.5px;
      font-weight: 800;
      color: var(--v-cyan-d);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 6px;
    }

    .res-vid-title {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--v-ink);
      line-height: 1.4;
      margin-bottom: 6px;
    }

    .res-vid-desc {
      font-size: 12px;
      color: var(--v-muted);
      line-height: 1.5;
      margin: 0;
    }

    /* Playbooks Banner & Grid */
    .res-playbook-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .res-playbook-card {
      background: #fff;
      border: none;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(10, 38, 71, 0.04);
      transition: transform 0.25s, box-shadow 0.25s;
      display: flex;
      flex-direction: column;
      text-align: left;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      border-top: 4px solid var(--v-blue);
    }

    .res-playbook-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 36px rgba(10, 38, 71, 0.1);
    }

    .res-playbook-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }

    .res-playbook-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .res-playbook-card:nth-child(1) {
      border-top-color: var(--v-blue);
    }

    .res-playbook-card:nth-child(1) .res-playbook-icon {
      background: rgba(21, 101, 192, 0.1);
      color: var(--v-blue);
    }

    .res-playbook-card:nth-child(1) .res-playbook-tag {
      color: var(--v-blue);
    }

    .res-playbook-card:nth-child(1) .res-playbook-action {
      color: var(--v-blue);
    }

    .res-playbook-card:nth-child(2) {
      border-top-color: var(--v-sky);
    }

    .res-playbook-card:nth-child(2) .res-playbook-icon {
      background: rgba(90, 169, 230, 0.15);
      color: var(--v-sky);
    }

    .res-playbook-card:nth-child(2) .res-playbook-tag {
      color: var(--v-sky);
    }

    .res-playbook-card:nth-child(2) .res-playbook-action {
      color: var(--v-sky);
    }

    .res-playbook-card:nth-child(3) {
      border-top-color: var(--v-cyan);
    }

    .res-playbook-card:nth-child(3) .res-playbook-icon {
      background: rgba(23, 195, 212, 0.1);
      color: var(--v-cyan-d);
    }

    .res-playbook-card:nth-child(3) .res-playbook-tag {
      color: var(--v-cyan-d);
    }

    .res-playbook-card:nth-child(3) .res-playbook-action {
      color: var(--v-cyan-d);
    }

    .res-playbook-card:nth-child(4) {
      border-top-color: #7850c8;
    }

    .res-playbook-card:nth-child(4) .res-playbook-icon {
      background: rgba(120, 80, 200, 0.1);
      color: #7850c8;
    }

    .res-playbook-card:nth-child(4) .res-playbook-tag {
      color: #7850c8;
    }

    .res-playbook-card:nth-child(4) .res-playbook-action {
      color: #7850c8;
    }

    .res-playbook-body {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .res-playbook-tag {
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }

    .res-playbook-title {
      font-size: 15px;
      font-weight: 800;
      color: var(--v-ink);
      line-height: 1.35;
      margin: 0 0 8px;
    }

    .res-playbook-desc {
      font-size: 12.5px;
      color: var(--v-muted);
      line-height: 1.5;
      margin: 0 0 16px;
      flex: 1;
    }

    .res-playbook-footer {
      display: flex;
      align-items: center;
      margin-top: auto;
    }

    .res-playbook-action {
      font-size: 12.5px;
      font-weight: 700;
      transition: transform 0.2s;
    }

    .res-playbook-card:hover .res-playbook-action {
      transform: translateX(4px);
    }

    /* Modal Overlay & Details */
    .lc-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(10, 38, 71, 0.5);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.25s ease;
    }

    .lc-modal-overlay.open {
      display: flex;
      opacity: 1;
    }

    .lc-modal-container {
      background: #fff;
      border-radius: 20px;
      width: 90%;
      max-width: 600px;
      max-height: 85vh;
      overflow-y: auto;
      box-shadow: 0 20px 50px rgba(10, 38, 71, 0.3);
      padding: 32px;
      position: relative;
      transform: translateY(20px);
      transition: transform 0.25s ease;
    }

    .lc-modal-overlay.open .lc-modal-container {
      transform: translateY(0);
    }

    .lc-modal-close {
      position: absolute;
      top: 20px;
      right: 20px;
      font-size: 28px;
      font-weight: 300;
      color: var(--v-muted);
      background: none;
      border: none;
      cursor: pointer;
      line-height: 1;
      transition: color 0.15s;
    }

    .lc-modal-close:hover {
      color: var(--v-ink);
    }

    .playbook-detail-header {
      border-bottom: 2px solid var(--v-line);
      padding-bottom: 16px;
      margin-bottom: 20px;
      text-align: left;
    }

    .playbook-detail-title {
      font-size: 20px;
      font-weight: 900;
      color: var(--v-ink);
      margin: 0 0 6px;
    }

    .playbook-detail-tag {
      display: inline-block;
      font-size: 10px;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .playbook-steps-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
      text-align: left;
    }

    .playbook-step-item {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      background: var(--v-bg);
      padding: 14px;
      border-radius: 12px;
      border: 1px solid var(--v-line);
    }

    .playbook-step-number {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--v-navy);
      color: #fff;
      display: grid;
      place-items: center;
      font-size: 11px;
      font-weight: 800;
      flex-shrink: 0;
    }

    .playbook-step-text {
      flex: 1;
      font-size: 13.5px;
      line-height: 1.55;
      color: var(--v-ink);
    }

    .playbook-step-text strong {
      display: block;
      color: var(--v-navy);
      margin-bottom: 2px;
    }

    /* Prompt Playground Split Layout */
    .prompt-layout {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 24px;
      align-items: start;
      margin-top: 15px;
    }
`;
