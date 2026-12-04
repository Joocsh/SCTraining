/* ══════════════════════════════════════════════════════════
   Practice API (local development only).
   Answers the requests supabase-js sends, against the practice database
   in db.js, the way our server's API does:
     /rest/v1/<table>       read, insert, upsert, update, delete (PostgREST)
     /rest/v1/rpc/<fn>      the database functions
     /auth/v1/...           sign in, session, password, sign out (GoTrue)
     /functions/v1/<name>   create-user, manage-user (Edge Functions)
   Every request runs as the signed-in person (role authenticated, auth.uid()),
   so the row level security of the real schema applies.
   Only the parts of PostgREST the site uses are here: select with embedded
   relations, eq/neq/gt/gte/lt/lte/is/in/like/ilike/cs filters, order, limit,
   offset, single and maybeSingle, and the Prefer header.
   Every request is also written to a log (GET /__fake/log), so the requests
   of the plain page and of its React version can be compared.
   ══════════════════════════════════════════════════════════ */
import { database, reset } from './db.js';

/* ── tokens: unsigned, only this practice API reads them ── */
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
export function tokenFor(user) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return { access_token: b64({ alg: 'none', typ: 'JWT' }) + '.' + b64({ sub: user.id, email: user.email, role: 'authenticated', aud: 'authenticated', exp }) + '.practice',
    token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'practice-' + user.id };
}
function claims(req) {
  const h = req.headers.authorization || '';
  const t = h.replace(/^Bearer\s+/i, '');
  const parts = t.split('.');
  if (parts.length !== 3 || parts[2] !== 'practice') return null;
  try {
    const c = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    return c.exp > Date.now() / 1000 ? c : null;
  } catch (e) { return null; }
}

/* ── the request log ── */
const LOG = [];
export function log() { return LOG; }
export function clearLog() { LOG.length = 0; }

/* ── catalog: columns, primary keys, foreign keys, functions ── */
let CAT = null;
async function catalog(db) {
  if (CAT) return CAT;
  const fks = (await db.query(`
    select c.conname as name, rel.relname as tbl, frel.relname as ftbl,
      array(select a.attname from unnest(c.conkey) with ordinality k(n, i) join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n order by k.i) as cols,
      array(select a.attname from unnest(c.confkey) with ordinality k(n, i) join pg_attribute a on a.attrelid = c.confrelid and a.attnum = k.n order by k.i) as fcols
    from pg_constraint c join pg_class rel on rel.oid = c.conrelid join pg_class frel on frel.oid = c.confrelid
    join pg_namespace n on n.oid = rel.relnamespace join pg_namespace fn on fn.oid = frel.relnamespace
    where c.contype = 'f' and n.nspname = 'public' and fn.nspname = 'public'`)).rows;
  const pks = {};
  (await db.query(`
    select rel.relname as tbl, array(select a.attname from unnest(c.conkey) with ordinality k(n, i) join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n order by k.i) as cols
    from pg_constraint c join pg_class rel on rel.oid = c.conrelid join pg_namespace n on n.oid = rel.relnamespace
    where c.contype = 'p' and n.nspname = 'public'`)).rows.forEach((r) => { pks[r.tbl] = r.cols; });
  const fns = {};
  (await db.query(`
    select p.proname as name, p.proretset as setof, t.typname as ret, t.typtype as rettype,
      coalesce(p.proargnames, '{}') as argnames, coalesce(p.proargmodes::text[], '{}') as argmodes,
      array(select format_type(x, null) from unnest(p.proargtypes) x) as argtypes
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_type t on t.oid = p.prorettype
    where n.nspname = 'public'`)).rows.forEach((r) => { fns[r.name] = r; });
  CAT = { fks, pks, fns };
  return CAT;
}

/* ── select=... into a tree ── */
function splitTop(s) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
function parseSelect(s) {
  return splitTop(s || '*').map((item) => {
    const m = item.match(/^(?:([\w]+):)?([\w]+)(?:!([\w]+))?\((.*)\)$/s);
    if (m) return { embed: true, alias: m[1] || m[2], table: m[2], hint: m[3] || null, children: parseSelect(m[4]) };
    const c = item.match(/^(?:([\w]+):)?([\w*]+)(?:::([\w]+))?$/);
    if (!c) throw httpError(400, 'PGRST100', 'could not parse select: ' + item);
    return { embed: false, alias: c[1] || c[2], col: c[2], cast: c[3] || null };
  });
}

const q = (id) => '"' + String(id).replace(/"/g, '""') + '"';
function httpError(status, code, message, details) { const e = new Error(message); e.status = status; e.body = { code, message, details: details || null, hint: null }; return e; }

/* the relationship between a parent and an embedded table, as PostgREST finds it */
function relation(cat, parent, child, hint) {
  const ok = (fk) => !hint || fk.name === hint || fk.cols[0] === hint || fk.fcols[0] === hint;
  const toOne = cat.fks.filter((fk) => fk.tbl === parent && fk.ftbl === child && ok(fk));
  const toMany = cat.fks.filter((fk) => fk.tbl === child && fk.ftbl === parent && ok(fk));
  if (toOne.length + toMany.length === 0) throw httpError(400, 'PGRST200', `Could not find a relationship between '${parent}' and '${child}'`);
  if (toOne.length + toMany.length > 1) throw httpError(300, 'PGRST201', `More than one relationship was found for '${parent}' and '${child}'`);
  return toOne.length ? { one: true, fk: toOne[0] } : { one: false, fk: toMany[0] };
}

/* the select list for one level; embedded tables become json subqueries */
function columns(cat, table, alias, items, n) {
  return items.map((it) => {
    if (!it.embed) {
      if (it.col === '*') return alias + '.*';
      return alias + '.' + q(it.col) + (it.cast ? '::' + it.cast : '') + ' as ' + q(it.alias);
    }
    const r = relation(cat, table, it.table, it.hint);
    const a = 't' + (++n.i);
    const join = r.one
      ? r.fk.cols.map((c, i) => `${a}.${q(r.fk.fcols[i])} = ${alias}.${q(c)}`).join(' and ')
      : r.fk.cols.map((c, i) => `${a}.${q(c)} = ${alias}.${q(r.fk.fcols[i])}`).join(' and ');
    const inner = `select ${columns(cat, it.table, a, it.children, n)} from public.${q(it.table)} ${a} where ${join}`;
    return r.one
      ? `(select row_to_json(s) from (${inner} limit 1) s) as ${q(it.alias)}`
      : `coalesce((select json_agg(row_to_json(s)) from (${inner}) s), '[]'::json) as ${q(it.alias)}`;
  }).join(', ');
}

/* filters from the query string: col=op.value */
const OPS = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', like: 'like', ilike: 'ilike', cs: '@>', cd: '<@' };
const RESERVED = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns']);
function inList(v) {
  const body = v.replace(/^\(/, '').replace(/\)$/, '');
  const out = []; let cur = '', quoted = false;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '"') { quoted = !quoted; continue; }
    if (ch === ',' && !quoted) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}
function where(params, alias, vals) {
  const out = [];
  for (const [key, raw] of params) {
    if (RESERVED.has(key)) continue;
    if (key.includes('.')) throw httpError(400, 'PGRST100', 'filters on embedded tables are not in the practice API: ' + key);
    let v = raw, not = false;
    if (v.startsWith('not.')) { not = true; v = v.slice(4); }
    const dot = v.indexOf('.');
    const op = v.slice(0, dot), arg = v.slice(dot + 1);
    const col = alias + '.' + q(key);
    let sql;
    if (op === 'is') sql = col + ' is ' + ({ null: 'null', true: 'true', false: 'false', unknown: 'unknown' }[arg.toLowerCase()] || 'null');
    else if (op === 'in') {
      const list = inList(arg);
      sql = list.length ? col + ' in (' + list.map((x) => { vals.push(x); return '$' + vals.length; }).join(', ') + ')' : 'false';
    } else if (OPS[op]) {
      vals.push(op === 'like' || op === 'ilike' ? arg.replace(/\*/g, '%') : arg);
      sql = col + ' ' + OPS[op] + ' $' + vals.length;
    } else throw httpError(400, 'PGRST100', 'operator not in the practice API: ' + op);
    out.push(not ? 'not (' + sql + ')' : sql);
  }
  return out.length ? ' where ' + out.join(' and ') : '';
}
function orderBy(params, alias) {
  const o = params.get('order');
  if (!o) return '';
  return ' order by ' + o.split(',').map((part) => {
    const [col, ...mods] = part.split('.');
    return alias + '.' + q(col) + (mods.includes('desc') ? ' desc' : ' asc') +
      (mods.includes('nullsfirst') ? ' nulls first' : mods.includes('nullslast') ? ' nulls last' : '');
  }).join(', ');
}
function paging(params) {
  let s = '';
  if (params.get('limit')) s += ' limit ' + (+params.get('limit') | 0);
  if (params.get('offset')) s += ' offset ' + (+params.get('offset') | 0);
  return s;
}
function prefer(req) {
  const p = {};
  String(req.headers.prefer || '').split(',').forEach((x) => { const [k, v] = x.trim().split('='); if (k) p[k] = v; });
  return p;
}

/* ── run one statement as the signed-in person ── */
async function asUser(db, who, fn) {
  return db.transaction(async (tx) => {
    await tx.exec('set local role ' + (who ? 'authenticated' : 'anon'));
    await tx.query("select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claim.role', $2, true)",
      [who ? who.sub : '', who ? 'authenticated' : 'anon']);
    return fn(tx);
  });
}
function pgError(e) {
  if (e.status) return e;
  const code = e.code || 'P0001';
  const status = code === '42501' ? 403 : code === '23505' ? 409 : code === '23503' ? 409 : code === 'P0001' ? 400 : code.startsWith('22') ? 400 : code === '42883' ? 404 : 400;
  const err = new Error(e.message); err.status = status;
  err.body = { code, message: e.message, details: e.detail || null, hint: e.hint || null };
  return err;
}

/* ── tables ── */
async function table(db, req, name, params, body, who) {
  const cat = await catalog(db);
  const items = parseSelect(params.get('select'));
  const want = prefer(req);
  const single = /vnd\.pgrst\.object/.test(req.headers.accept || '');
  const n = { i: 0 };
  const vals = [];
  let sql, status = 200;

  if (req.method === 'GET' || req.method === 'HEAD') {
    sql = `select ${columns(cat, name, 't0', items, n)} from public.${q(name)} t0${where(params, 't0', vals)}${orderBy(params, 't0')}${paging(params)}`;
  } else {
    const rows = Array.isArray(body) ? body : [body];
    let keys = params.get('columns') ? params.get('columns').replace(/"/g, '').split(',') : [...new Set(rows.flatMap((r) => Object.keys(r || {})))];
    let write;
    if (req.method === 'POST') {
      vals.push(JSON.stringify(rows));
      const conflict = params.get('on_conflict') ? params.get('on_conflict').split(',') : cat.pks[name];
      let on = '';
      if (want.resolution === 'merge-duplicates') {
        const set = keys.filter((k) => !conflict.includes(k)).map((k) => `${q(k)} = excluded.${q(k)}`);
        on = ` on conflict (${conflict.map(q).join(', ')}) do ` + (set.length ? 'update set ' + set.join(', ') : 'nothing');
      } else if (want.resolution === 'ignore-duplicates') on = ` on conflict (${conflict.map(q).join(', ')}) do nothing`;
      write = `insert into public.${q(name)} as t0 (${keys.map(q).join(', ')}) select ${keys.map(q).join(', ')} from json_populate_recordset(null::public.${q(name)}, $1::json)${on} returning *`;
      status = 201;
    } else if (req.method === 'PATCH') {
      vals.push(JSON.stringify(rows[0] || {}));
      keys = Object.keys(rows[0] || {});
      const set = keys.map((k) => `${q(k)} = (json_populate_record(null::public.${q(name)}, $1::json)).${q(k)}`);
      write = `update public.${q(name)} t0 set ${set.join(', ')}${where(params, 't0', vals)} returning t0.*`;
    } else if (req.method === 'DELETE') {
      write = `delete from public.${q(name)} t0${where(params, 't0', vals)} returning t0.*`;
    } else throw httpError(405, 'PGRST000', 'method not allowed');
    sql = `with w as (${write}), r as (select ${columns(cat, name, 't0', items, n)} from w t0) select coalesce(json_agg(row_to_json(r)), '[]'::json) as j from r`;
    if (want.return !== 'representation') status = req.method === 'POST' ? 201 : 204;
  }

  if (req.method === 'GET' || req.method === 'HEAD') sql = `select coalesce(json_agg(row_to_json(r)), '[]'::json) as j from (${sql}) r`;
  const rows = await asUser(db, who, async (tx) => (await tx.query(sql, vals)).rows[0].j);
  const headers = { 'Content-Range': (rows.length ? '0-' + (rows.length - 1) : '*') + '/' + (want.count ? rows.length : '*') };
  if (status === 204 || (status === 201 && want.return !== 'representation')) return { status, headers, body: null };
  if (single) {
    if (rows.length !== 1) throw httpError(406, 'PGRST116', 'JSON object requested, multiple (or no) rows returned', `The result contains ${rows.length} rows`);
    return { status, headers, body: rows[0] };
  }
  return { status, headers, body: rows };
}

/* ── functions ── */
async function rpc(db, req, name, params, body, who) {
  const cat = await catalog(db);
  const fn = cat.fns[name];
  if (!fn) throw httpError(404, 'PGRST202', `Could not find the function public.${name} in the schema cache`);
  const args = req.method === 'GET' ? Object.fromEntries(params) : (body || {});
  const vals = [];
  const named = Object.keys(args).map((k) => {
    const i = fn.argnames.indexOf(k);
    if (i < 0) throw httpError(404, 'PGRST202', `Could not find the function public.${name}(${Object.keys(args).join(', ')})`);
    vals.push(args[k] === null || typeof args[k] !== 'object' ? (args[k] === null ? null : String(args[k])) : JSON.stringify(args[k]));
    return `${q(k)} => $${vals.length}::${fn.argtypes[i]}`;
  });
  const call = `public.${q(name)}(${named.join(', ')})`;
  const tableLike = fn.setof || fn.rettype === 'c' || fn.argmodes.includes('t');
  const sql = tableLike
    ? (fn.setof || fn.argmodes.includes('t')
      ? `select coalesce(json_agg(row_to_json(r)), '[]'::json) as j from ${call} r`
      : `select row_to_json(r) as j from ${call} r`)
    : `select to_json(${call}) as j`;
  const out = await asUser(db, who, async (tx) => (await tx.query(sql, vals)).rows[0].j);
  if (fn.ret === 'void') return { status: 204, headers: {}, body: null };
  return { status: 200, headers: {}, body: out };
}

/* ── auth ── */
function userJson(u) {
  return { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.created_at,
    app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: u.raw_user_meta_data || {},
    created_at: u.created_at, updated_at: u.created_at, last_sign_in_at: u.last_sign_in_at };
}
async function findUser(db, field, value) {
  const r = await db.query(`select id, email, encrypted_password, raw_user_meta_data, created_at, last_sign_in_at, banned_until from auth.users where ${field} = $1`, [value]);
  return r.rows[0] || null;
}
const authError = (status, code, msg) => { const e = new Error(msg); e.status = status; e.body = { code: status, error_code: code, msg }; return e; };

async function auth(db, req, sub, params, body, who) {
  if (sub === 'token') {
    const grant = params.get('grant_type');
    let u = null;
    if (grant === 'password') {
      u = await findUser(db, 'lower(email)', String(body.email || '').toLowerCase());
      if (!u || u.encrypted_password !== 'practice:' + body.password) throw authError(400, 'invalid_credentials', 'Invalid login credentials');
    } else if (grant === 'refresh_token') {
      const id = String(body.refresh_token || '').replace(/^practice-/, '');
      u = /^[0-9a-f-]{36}$/.test(id) ? await findUser(db, 'id', id) : null;
      if (!u) throw authError(400, 'refresh_token_not_found', 'Invalid Refresh Token: Refresh Token Not Found');
    } else throw authError(400, 'unsupported_grant_type', 'unsupported grant type');
    if (u.banned_until && new Date(u.banned_until) > new Date()) throw authError(400, 'user_banned', 'User is banned');
    if (grant === 'password') await db.query('update auth.users set last_sign_in_at = now() where id = $1', [u.id]);
    u = await findUser(db, 'id', u.id);
    return { status: 200, headers: {}, body: { ...tokenFor(u), user: userJson(u) } };
  }
  if (sub === 'user') {
    if (!who) throw authError(403, 'bad_jwt', 'invalid JWT: unable to parse or verify signature, token is malformed');
    let u = await findUser(db, 'id', who.sub);
    if (!u) throw authError(403, 'user_not_found', 'User from sub claim in JWT does not exist');
    if (req.method === 'PUT') {
      if (body.password) await db.query('update auth.users set encrypted_password = $2 where id = $1', [u.id, 'practice:' + body.password]);
      if (body.data) await db.query("update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || $2::jsonb where id = $1", [u.id, JSON.stringify(body.data)]);
      u = await findUser(db, 'id', u.id);
    }
    return { status: 200, headers: {}, body: userJson(u) };
  }
  if (sub === 'logout') return { status: 204, headers: {}, body: null };
  if (sub === 'recover') return { status: 200, headers: {}, body: {} };
  throw authError(404, 'not_found', 'not in the practice API: /auth/v1/' + sub);
}

/* ── Edge Functions: the same checks, steps and replies as supabase/functions ── */
const reply = (body, status = 200) => ({ status, headers: {}, body });
async function edge(db, req, name, body, who) {
  if (req.method !== 'POST') return reply({ error: 'Use POST.' }, 405);
  if (name !== 'create-user' && name !== 'manage-user') return reply({ error: 'not in the practice API: ' + name }, 404);
  const u = who && await findUser(db, 'id', who.sub);
  if (!u) return reply({ error: 'Your session expired. Sign in again.' }, 401);
  const me = (await db.query('select id, app_role from public.profiles where id = $1', [u.id])).rows[0];
  if (!me || (me.app_role !== 'admin' && me.app_role !== 'coach')) {
    return reply({ error: name === 'create-user' ? 'Only admins and coaches can create accounts.' : 'Only admins and coaches manage accounts.' }, 403);
  }
  if (name === 'create-user') {
    const fullName = String(body.full_name ?? '').trim().replace(/\s+/g, ' ');
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const role = me.app_role === 'admin' ? String(body.app_role ?? 'associate') : 'associate';
    let coachId = me.app_role === 'coach' ? me.id : (body.coach_id ? String(body.coach_id) : null);
    if (fullName.length < 2) return reply({ error: 'Type the full name.' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: 'Type a valid email.' }, 400);
    if (password.length < 8) return reply({ error: 'The password needs at least 8 characters.' }, 400);
    if (!['associate', 'coach', 'admin'].includes(role)) return reply({ error: 'Unknown role.' }, 400);
    if (role !== 'associate') coachId = null;
    if (coachId && coachId !== me.id) {
      const coach = (await db.query('select app_role from public.profiles where id = $1', [coachId])).rows[0];
      if (!coach || coach.app_role !== 'coach') return reply({ error: 'That coach does not exist.' }, 400);
    }
    if (await findUser(db, 'lower(email)', email)) return reply({ error: 'An account with this email already exists.' }, 400);
    const id = await db.transaction(async (tx) => {
      /* predictable ids, so both versions of a page see the same new account */
      const n = (await tx.query("select count(*)::int as n from auth.users where id::text like 'b0000000-%'")).rows[0].n + 1;
      const r = await tx.query("insert into auth.users (id, email, encrypted_password, raw_user_meta_data) values ($4::uuid, $1, $2, jsonb_build_object('full_name', $3::text)) returning id",
        [email, 'practice:' + password, fullName, 'b0000000-0000-4000-8000-' + String(n).padStart(12, '0')]);
      const nid = r.rows[0].id;
      await tx.query('update public.profiles set created_by = $2, must_change_password = true' + (role !== 'associate' ? ', app_role = $3::app_role' : '') + ' where id = $1',
        role !== 'associate' ? [nid, me.id, role] : [nid, me.id]);
      if (coachId) await tx.query('insert into public.coach_assignments (coach_id, associate_id) values ($1, $2)', [coachId, nid]);
      return nid;
    });
    return reply({ id, email, full_name: fullName, app_role: role, coach_id: coachId });
  }
  const action = String(body.action ?? '');
  const userId = String(body.user_id ?? '');
  const target = /^[0-9a-f-]{36}$/.test(userId) && (await db.query('select id, full_name, app_role from public.profiles where id = $1', [userId])).rows[0];
  if (!target) return reply({ error: 'That account does not exist.' }, 404);
  if (me.app_role === 'coach') {
    if (action !== 'set_password') return reply({ error: 'Only admins can do that.' }, 403);
    const link = (await db.query('select 1 from public.coach_assignments where coach_id = $1 and associate_id = $2', [me.id, userId])).rows[0];
    if (!link) return reply({ error: 'You can only manage the associates on your team.' }, 403);
  }
  if ((action === 'deactivate' || action === 'reactivate') && userId === me.id) return reply({ error: 'You cannot deactivate your own account.' }, 400);
  if (action === 'set_password') {
    const password = String(body.password ?? '');
    if (password.length < 8) return reply({ error: 'The password needs at least 8 characters.' }, 400);
    await db.query('update auth.users set encrypted_password = $2 where id = $1', [userId, 'practice:' + password]);
    if (userId !== me.id) await db.query('update public.profiles set must_change_password = true where id = $1', [userId]);
  } else if (action === 'deactivate') await db.query("update auth.users set banned_until = now() + interval '876000 hours' where id = $1", [userId]);
  else if (action === 'reactivate') await db.query('update auth.users set banned_until = null where id = $1', [userId]);
  else return reply({ error: 'Unknown action.' }, 400);
  return reply({ ok: true, action, user_id: userId, full_name: target.full_name });
}

/* ── the middleware ── */
function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : null); } catch (e) { resolve(null); } });
  });
}

export async function handle(req, res) {
  const url = new URL(req.url, 'http://local');
  const p = url.pathname.replace(/^\/__fake/, '');
  if (p === '/log') {
    res.setHeader('Content-Type', 'application/json');
    if (req.method === 'DELETE') clearLog();
    res.end(JSON.stringify(LOG));
    return;
  }
  /* the practice people, signed in without a password (dev/mock.js) */
  const who0 = p.match(/^\/session\/([\w.@-]+)$/);
  if (who0 || p === '/reset') {
    res.setHeader('Content-Type', 'application/json');
    if (p === '/reset') { await reset(); clearLog(); res.end('{"reset":true}'); return; }
    const db = await database();
    const u = await findUser(db, "split_part(email, '@', 1)", who0[1]) || await findUser(db, 'email', who0[1]);
    if (!u) { res.statusCode = 404; res.end('{"error":"no such practice person"}'); return; }
    res.end(JSON.stringify({ ...tokenFor(u), user: userJson(u) }));
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,HEAD,OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Range');
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }

  const body = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method) ? await readBody(req) : null;
  const who = claims(req);
  const entry = { method: req.method, path: p, query: url.search, body, who: who ? who.sub : null };
  let out;
  try {
    const db = await database();
    let m;
    if ((m = p.match(/^\/rest\/v1\/rpc\/(\w+)$/))) out = await rpc(db, req, m[1], url.searchParams, body, who);
    else if ((m = p.match(/^\/rest\/v1\/(\w+)$/))) out = await table(db, req, m[1], url.searchParams, body, who);
    else if ((m = p.match(/^\/auth\/v1\/(\w+)$/))) out = await auth(db, req, m[1], url.searchParams, body || {}, who);
    else if ((m = p.match(/^\/functions\/v1\/([\w-]+)$/))) out = await edge(db, req, m[1], body || {}, who);
    else out = { status: 404, headers: {}, body: { message: 'not in the practice API: ' + p } };
  } catch (e) {
    const err = pgError(e);
    out = { status: err.status || 500, headers: {}, body: err.body || { message: err.message } };
  }
  entry.status = out.status;
  LOG.push(entry);
  res.statusCode = out.status;
  Object.entries(out.headers).forEach(([k, v]) => res.setHeader(k, v));
  if (out.body === null || req.method === 'HEAD') { res.end(); return; }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(out.body));
}
