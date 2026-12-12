/* The page's own <style> (roles/transaction-coordinator.html), verbatim: the first half here,
   the rest in tc-css2.js. */
import { CSS_B } from './tc-css2.js';

const CSS_A = `    /* MLS Practice panel */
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

    .lc-validate-result.ok {
      background: rgba(31, 158, 90, .08);
      border: 1px solid rgba(31, 158, 90, .3);
      color: #0f5c33;
    }

    .lc-validate-result.warn {
      background: rgba(217, 138, 20, .07);
      border: 1px solid rgba(217, 138, 20, .3);
      color: #7a4d00;
    }

    .lc-comp-badge {
      display: inline-flex;
      align-items: center;
      background: rgba(23, 195, 212, .09);
      border: 1px solid rgba(23, 195, 212, .2);
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--v-navy);
      padding: 5px 14px;
    }

    /* ── MLS Picker screens ─────────────────────────────── */
    #mls-view-states {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 160px);
    }

    .sim-pick-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      min-height: auto;
      padding: 12px 0 40px;
      width: 100%;
    }
    .sim-pick-center .lc-state-bar { width: 100%; max-width: 1080px; margin: 16px auto 28px; }
    .sim-pick-center #sim-pick { width: 100%; max-width: 960px; margin: 0 auto; }

    .mls-picker-wrap {
      max-width: 1080px;
      width: 100%;
      margin: 0 auto;
      padding: 32px 32px 40px;
      text-align: center;
    }

    .mls-picker-lead {
      font-size: 16px;
      color: var(--v-muted);
      margin: 0 0 36px;
    }

    .mls-state-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 28px;
    }

    .mls-state-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      min-height: 360px;
      padding: 34px 22px 30px;
      border-radius: 24px;
      border: 2px solid transparent;
      background-size: cover;
      background-position: center;
      cursor: pointer;
      overflow: hidden;
      transition: transform .2s, box-shadow .2s, border-color .2s;
      text-align: center;
      color: #fff;
    }

    .mls-state-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(10,38,71,.12) 0%, rgba(8,27,48,.55) 55%, rgba(6,18,32,.88) 100%);
    }

    .mls-state-card > * {
      position: relative;
      z-index: 1;
    }

    .mls-state-card:hover {
      transform: translateY(-4px) scale(1.015);
      box-shadow: 0 18px 40px rgba(10, 38, 71, .3);
    }

    .mls-state-card.active {
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .3), 0 18px 40px rgba(10, 38, 71, .3);
    }

    .mls-state-card.st-va { background-image: url('https://images.unsplash.com/photo-1573510460136-8a26ce45ed2c?auto=format&fit=crop&w=1000&q=75'); }
    .mls-state-card.st-tx { background-image: url('https://images.unsplash.com/photo-1666610278692-51058ed05e9a?auto=format&fit=crop&w=1000&q=75'); }
    .mls-state-card.st-ca { background-image: url('https://images.unsplash.com/photo-1767681774612-a3062667f6ac?auto=format&fit=crop&w=1000&q=75'); }
    .mls-state-card.st-ny { background-image: url('https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1000&q=75'); }

    .mls-state-abbr {
      font-size: 48px;
      font-weight: 900;
      color: #fff;
      letter-spacing: -1.5px;
      text-shadow: 0 2px 12px rgba(0,0,0,.4);
    }

    .mls-state-name {
      font-size: 17px;
      font-weight: 700;
      color: #fff;
    }

    .mls-state-mls {
      font-size: 12.5px;
      color: rgba(255,255,255,.78);
      font-weight: 600;
    }

    .mls-prop-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }

    .mls-prop-card {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 0;
      border-radius: 16px;
      border: none;
      background: #1a2d45;
      background-size: cover;
      background-position: center;
      cursor: pointer;
      transition: transform .18s, box-shadow .18s;
      text-align: left;
      overflow: hidden;
      min-height: 230px;
    }

    .mls-prop-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(6,18,36,0) 30%, rgba(6,18,36,.78) 100%);
      border-radius: inherit;
    }

    .mls-prop-card:hover {
      transform: translateY(-3px) scale(1.01);
      box-shadow: 0 16px 36px rgba(10,38,71,.22);
    }

    .mls-prop-card.inactive {
      cursor: default;
      filter: grayscale(.4);
      opacity: .7;
    }

    .mls-prop-card.inactive:hover {
      transform: none;
      box-shadow: none;
    }

    .mls-prop-inner {
      position: relative;
      z-index: 1;
      padding: 20px 20px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .mls-prop-addr {
      font-size: 15px;
      font-weight: 800;
      color: #fff;
      line-height: 1.3;
    }

    .mls-prop-city {
      font-size: 12px;
      color: rgba(255,255,255,.7);
      font-weight: 500;
    }

    .mls-prop-type {
      font-size: 11.5px;
      color: rgba(255,255,255,.6);
      font-weight: 600;
      letter-spacing: .2px;
      margin-top: 5px;
    }

    .mls-prop-price {
      font-size: 17px;
      font-weight: 900;
      color: #fff;
      margin-top: 8px;
      letter-spacing: -.3px;
    }

    .mls-picker-lead {
      font-size: 13px;
      color: #8fa3b8;
      margin: 0 0 16px;
      font-weight: 500;
    }

    /* ── REIN MLS Two-column layout ─────────────────────── */
    .rein-layout {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 57px);
      /* full height minus header */
      overflow: hidden;
    }

    .rein-warn-banner {
      margin: 0;
      border-radius: 0;
      border-left: none;
      border-right: none;
      border-top: none;
      padding: 10px 24px;
      font-size: 12.5px;
      flex-shrink: 0;
    }

    .rein-cols {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    .rein-sidebar {
      width: 190px;
      flex-shrink: 0;
      background: #fff;
      border-right: 1px solid var(--v-line);
      overflow-y: auto;
      padding: 18px 0;
    }

    .rein-sidebar-head {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .8px;
      text-transform: uppercase;
      color: var(--v-muted);
      padding: 0 18px 10px;
    }

    .rein-sidebar-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 10px 18px;
      background: none;
      border: none;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--v-muted);
      cursor: pointer;
      text-align: left;
      border-left: 3px solid transparent;
      transition: background .12s, color .12s, border-color .12s;
    }

    .rein-sidebar-item:hover {
      background: var(--v-bg);
      color: var(--v-navy);
    }

    .rein-sidebar-item.active {
      background: rgba(23, 195, 212, .07);
      color: var(--v-navy);
      font-weight: 800;
      border-left-color: var(--v-cyan);
    }

    .rein-sidebar-badge {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #d2452f;
      color: #fff;
      font-size: 10px;
      font-weight: 800;
      display: grid;
      place-items: center;
    }

    .rein-content {
      flex: 1;
      overflow-y: auto;
      padding: 28px 32px 60px;
    }

    /* ── REIN inputs ─────────────────────────────────────── */
    .lc-rein-input {
      border: 1.5px solid var(--v-line);
      border-radius: 8px;
      padding: 8px 11px;
      font-size: 13.5px;
      color: var(--v-ink);
      background: #fff;
      width: 100%;
      transition: border-color .15s;
    }

    .lc-rein-input:focus {
      outline: none;
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .1);
    }

    .lc-rein-textarea {
      width: 100%;
      border: 1.5px solid var(--v-line);
      border-radius: 8px;
      padding: 9px 11px;
      font-size: 13.5px;
      font-family: inherit;
      color: var(--v-ink);
      resize: vertical;
      min-height: 90px;
      transition: border-color .15s;
    }

    .lc-rein-textarea:focus {
      outline: none;
      border-color: var(--v-cyan);
      box-shadow: 0 0 0 3px rgba(23, 195, 212, .1);
    }

    .rein-charcount {
      font-size: 11px;
      color: var(--v-muted);
      text-align: right;
      margin-top: 4px;
    }

    /* ── Multiselect checkboxes ─────────────────────────── */
    .rein-ms {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 10px;
      border: 1.5px solid var(--v-line);
      border-radius: 8px;
      background: #fff;
      max-height: 180px;
      overflow-y: auto;
    }

    .rein-ms-opt {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      color: var(--v-ink);
      background: var(--v-bg);
      border: 1px solid var(--v-line);
      border-radius: 6px;
      padding: 4px 9px;
      cursor: pointer;
      transition: background .12s, border-color .12s;
    }

    .rein-ms-opt:hover {
      background: rgba(23, 195, 212, .08);
      border-color: rgba(23, 195, 212, .3);
    }

    .rein-ms-opt input {
      width: 13px;
      height: 13px;
      cursor: pointer;
      accent-color: var(--v-cyan-d);
    }

    /* ── Yes/No toggle ──────────────────────────────────── */
    .rein-toggle {
      display: flex;
      gap: 0;
    }

    .rein-toggle-btn {
      flex: 1;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 700;
      border: 1.5px solid var(--v-line);
      background: var(--v-bg);
      color: var(--v-muted);
      cursor: pointer;
      transition: background .15s, color .15s, border-color .15s;
    }

    .rein-toggle-btn:first-child {
      border-radius: 8px 0 0 8px;
      border-right: none;
    }

    .rein-toggle-btn:last-child {
      border-radius: 0 8px 8px 0;
    }

    .rein-toggle-btn.active {
      background: var(--v-navy);
      color: #fff;
      border-color: var(--v-navy);
    }

    /* ── CA MLS (CRMLS / VestaPlus) radio groups ────────── */
    .ca-radio-group {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .ca-radio-opt {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: var(--v-ink);
      background: var(--v-bg);
      border: 1.5px solid var(--v-line);
      border-radius: 7px;
      padding: 6px 12px;
      cursor: pointer;
      transition: background .12s, border-color .12s;
    }

    .ca-radio-opt:hover {
      background: rgba(23, 195, 212, .08);
      border-color: rgba(23, 195, 212, .3);
    }

    .ca-radio-opt input[type=radio] {
      accent-color: var(--v-cyan-d);
    }

    .ca-pub-rec {
      font-size: 11.5px;
      color: var(--v-muted);
      margin-top: 4px;
    }

    .ca-pub-rec-val {
      font-weight: 600;
    }

    .ca-prop-type-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--v-navy);
      color: #fff;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: .3px;
    }

    .ca-change-btn {
      font-size: 12px;
      font-weight: 600;
      color: var(--v-cyan-d);
      background: none;
      border: none;
      cursor: pointer;
      padding: 2px 6px;
      text-decoration: underline;
    }

    .ca-map-placeholder {
      background: #e8eff6;
      border: 1.5px solid var(--v-line);
      border-radius: 10px;
      padding: 40px 20px;
      text-align: center;
      color: var(--v-muted);
      font-size: 13px;
    }

    .ca-adu-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .ca-adu-table th {
      background: var(--v-navy);
      color: #fff;
      padding: 8px 10px;
      font-weight: 600;
      text-align: left;
    }
`;

export const TC_CSS = CSS_A + '\n' + CSS_B;
