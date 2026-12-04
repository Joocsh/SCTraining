/* ══════════════════════════════════════════════════════════
   Pieces shared by the staff sections (was the top of staff.js):
   dates, status chips, avatars, the toast with Undo, the "Save changes"
   bar with its leave-without-saving question, CSV files and temporary
   passwords. Only staff load this code (app-assets/s/).
   ══════════════════════════════════════════════════════════ */
import { useEffect, useState } from 'react';
import A from '../../components/A.jsx';

export function day(iso) { return iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
export function isoDay(t) { return t ? new Date(t).toISOString().slice(0, 10) : ''; }
export function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
export function check(r) { if (r && r.error) throw r.error; return r ? r.data : null; }
export function byName(x, y) { return String(x.full_name).localeCompare(String(y.full_name)); }
export function first(p) { return String(p.full_name || '').split(' ')[0]; }
export const LABEL = { introduction: 'Introduction', training: 'Trainings', simulation: 'Simulations' };
export const ROLE = { associate: 'Associate', coach: 'Coach', admin: 'Admin' };

export const Bar = ({ p }) => <div className="st-bar"><i style={{ width: (p || 0) + '%' }}></i></div>;

/* Activity status: active in the last 7 days, idle up to 30, inactive after
   that or never started; a deactivated account says so. */
export function statusOf(lastActivity, lastSignIn, bannedUntil) {
  if (bannedUntil && Date.parse(bannedUntil) > Date.now()) return { k: 'off', t: 'Deactivated' };
  const last = Math.max(lastActivity ? Date.parse(lastActivity) : 0, lastSignIn ? Date.parse(lastSignIn) : 0);
  if (!last) return { k: 'none', t: 'Inactive' };
  const days = (Date.now() - last) / 864e5;
  return days <= 7 ? { k: 'on', t: 'Active' } : days <= 30 ? { k: 'idle', t: 'Idle' } : { k: 'none', t: 'Inactive' };
}
export const StatusChip = ({ s }) => <span className={'lb-st lb-st-' + s.k}>{s.t}</span>;

/* the full profile of a person (profile.html): everything about their progress */
export const ProfileLink = ({ id, name }) => <A className="st-plink" href={'profile.html?id=' + id}>{name}</A>;

export function initials(n) { const w = String(n || '?').trim().split(/\s+/); return ((w[0] || '?').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); }
export function hue(id) { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360; return h; }
export const Avatar = ({ p, cls }) => <span className={'tm-av' + (cls ? ' ' + cls : '')} style={{ '--h': hue(p.id) }} aria-hidden="true">{initials(p.full_name)}</span>;

/* ── the toast: one per page (#stToast), with an Undo button when asked ── */
let push = null;
export function toast(t, bad, undo) { if (push) push({ t, bad, undo }); }
export function Toast() {
  const [s, setS] = useState({ t: '', cls: 'st-toast', undo: null });
  useEffect(() => {
    let timer;
    push = (x) => {
      clearTimeout(timer);
      setS({ t: x.t, cls: 'st-toast show' + (x.bad ? ' bad' : '') + (x.undo ? ' act' : ''), undo: x.undo || null });
      timer = setTimeout(() => setS((o) => ({ ...o, cls: 'st-toast' })), x.undo ? 6000 : 2600);
    };
    return () => { push = null; clearTimeout(timer); };
  }, []);
  return (
    <div className={s.cls} id="stToast" role="status">{s.t}{s.undo
      ? <button type="button" onClick={() => { const u = s.undo; setS((o) => ({ ...o, cls: 'st-toast' })); u(); }}>Undo</button> : null}</div>
  );
}

/* ── changes that wait for "Save changes" ──
   Leaving the section or the page with unsaved changes asks first. */
export const dirty = { n: 0 };
export function leaveOk() {
  if (!dirty.n) return true;
  if (!window.confirm('You have unsaved changes. Leave without saving them?')) return false;
  dirty.n = 0; return true;
}
window.addEventListener('beforeunload', (e) => { if (dirty.n) { e.preventDefault(); e.returnValue = ''; } });

export function SaveBar({ n, onSave, onDiscard }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => { dirty.n = n; setBusy(false); }, [n]);
  if (!n) return null;
  return (
    <div className="st-save" role="region" aria-label="Unsaved changes">
      <span><b>{n}</b> unsaved change{n === 1 ? '' : 's'}</span>
      <button type="button" className="st-save-off" data-discard="" disabled={busy} onClick={() => { dirty.n = 0; onDiscard(); }}>Discard</button>
      <button type="button" className="st-btn" data-save="" disabled={busy} onClick={() => { setBusy(true); onSave(); }}>{busy ? 'Saving…' : 'Save changes'}</button>
    </div>
  );
}

/* run every change, then say how it went */
export function runAll(jobs) {
  return Promise.all(jobs.map((job) => job().then((res) => (res && res.error ? res.error.message : null), (e) => e.message)))
    .then((errors) => errors.filter(Boolean));
}

/* ── CSV files ── */
export function saveCsv(rows, name) {
  const text = rows.map((r) => r.map((v) => { v = v == null ? '' : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => { URL.revokeObjectURL(url); }, 1000);
}

/* The temporary password is made here, in the creator's browser, so they can
   hand it over with the email. */
export function tempPassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let out = '';
  const n = new Uint32Array(12); crypto.getRandomValues(n);
  for (let i = 0; i < n.length; i++) out += chars.charAt(n[i] % chars.length);
  return out.slice(0, 4) + '-' + out.slice(4, 8) + '-' + out.slice(8);
}

/* the address people sign in at, next to the page they are on */
export function signInUrl() { return window.location.origin + window.location.pathname.replace(/[^/]*$/, '') + 'login.html'; }

/* A section's data: loading, then ready or an error. reload() loads it again,
   showing "Loading…" first, as each section did when it drew itself again. */
export function useLoad(fn, deps = []) {
  const [n, setN] = useState(0);
  const [st, setSt] = useState({ state: 'loading', data: null, error: null, n: 0 });
  useEffect(() => {
    let live = true;
    setSt((o) => ({ ...o, state: 'loading' }));
    Promise.resolve().then(fn).then((data) => { if (live) setSt({ state: 'ready', data, error: null, n }); },
      (e) => { if (live) setSt({ state: 'error', data: null, error: e, n }); });
    return () => { live = false; };
  }, [n, ...deps]);   // eslint-disable-line react-hooks/exhaustive-deps
  return { ...st, reload: () => setN((x) => x + 1) };
}
export const Loading = () => <p className="st-muted">Loading…</p>;
export const LoadError = ({ e }) => <p className="st-empty">Could not load: {e && e.message}</p>;
