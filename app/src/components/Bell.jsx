/* The notifications bell (was mountBell in sc-db.js): the latest 30,
   an unread count, mark as read, and new ones arrive live. */
import { useEffect, useRef, useState } from 'react';
import * as db from '../lib/db.js';
import './bell.css';

function describe(n) {
  const root = (p) => '/' + String(p || '').replace(/^\//, '');
  switch (n.type) {
    case 'course_assigned': return { t: 'New training assigned', s: n.course ? n.course.title : '', href: n.course ? root(n.course.page_path) : root('paths.html') };
    case 'simulation_assigned': return { t: 'New simulation available', s: n.sim ? n.sim.title : '', href: n.sim ? root(n.sim.page_path) : root('index.html#simulations') };
    case 'email_graded': return { t: 'Your email was graded', s: n.submission && n.submission.scenario ? n.submission.scenario.prompt : '', href: root('profile.html#emails') };
    case 'coach_assigned': return { t: 'You have a coach', s: n.person ? n.person.full_name + ' will follow your progress.' : '', href: root('profile.html') };
    case 'associate_assigned': return { t: 'New associate to coach', s: n.person ? n.person.full_name : '', href: root('settings.html#users') };
    case 'reminder': {
      const what = n.course ? n.course.title : (n.sim ? n.sim.title : '');
      if (n.person) return { t: n.person.full_name + ' has not finished ' + what, s: n.message || '', href: root('associates.html') };
      return { t: 'Keep going: ' + what, s: n.message || '', href: n.course ? root(n.course.page_path) : (n.sim ? root(n.sim.page_path) : null) };
    }
    default: return { t: 'Announcement', s: n.message || '', href: null };
  }
}
function ago(iso) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60); if (h < 24) return h + ' h ago';
  return Math.round(h / 24) + ' d ago';
}

export default function Bell() {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    let live = true;
    const load = () => db.notifications().then((d) => { if (live) setList(d); }).catch(() => {});
    load();
    const stop = db.onNotification(() => { load(); db.refreshProfile().catch(() => {}); });
    return () => { live = false; stop(); };
  }, []);

  useEffect(() => {
    const away = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('click', away);
    return () => document.removeEventListener('click', away);
  }, []);

  const items = list || [];
  const unread = items.filter((n) => !n.read_at).length;
  const markAll = () => {
    const ids = items.filter((n) => !n.read_at).map((n) => n.id);
    if (!ids.length) return;
    db.markRead(ids).then(() => setList(items.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))));
  };
  const markOne = (n) => { if (!n.read_at) db.markRead([n.id]); };
  /* one listener on the list, added as sc-db.js added it: a click on an unread item marks it read */
  const listEl = useRef(null);
  const onItem = useRef(null);
  onItem.current = (e) => { const it = e.target.closest('.it'); const n = it && items.find((x) => String(x.id) === it.dataset.id); if (n) markOne(n); };
  useEffect(() => {
    const el = listEl.current; if (!el) return undefined;
    const f = (e) => onItem.current(e);
    el.addEventListener('click', f);
    return () => el.removeEventListener('click', f);
  }, []);

  return (
    <div className={'sc-bell' + (open ? ' open' : '')} id="scBell" ref={wrap}>
      <button type="button" aria-label="Notifications" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        <span className="dot" hidden={!unread}>{unread > 9 ? '9+' : unread}</span>
      </button>
      <div className="panel" role="dialog" aria-label="Notifications">
        <div className="hd">Notifications<button type="button" data-all="" onClick={markAll}>Mark all as read</button></div>
        <div className="list" ref={listEl}>
          {list === null ? <p className="none">Loading…</p>
            : !items.length ? <p className="none">You are all caught up.</p>
            : items.map((n) => {
              const d = describe(n);
              const body = <><b>{d.t}</b>{d.s ? <span>{d.s}</span> : null}<small>{ago(n.created_at)}</small></>;
              const cls = 'it' + (n.read_at ? '' : ' unread');
              return d.href
                ? <a key={n.id} className={cls} data-id={n.id} href={d.href}>{body}</a>
                : <div key={n.id} className={cls} data-id={n.id}>{body}</div>;
            })}
        </div>
      </div>
    </div>
  );
}
