/* ══════════════════════════════════════════════════════════
   Practice database for local development (never deployed).
   A real Postgres (PGlite, in this Node process) with the real schema:
   supabase/migrations 0001–0020 run as they are, after a small prelude
   that stands in for the parts Supabase itself provides (the auth schema,
   the API roles, pg_cron, the realtime publication). Then dev/fake/seed.sql
   adds practice people and their progress. Nothing here touches the real
   database; it starts fresh every time the dev server starts.
   ══════════════════════════════════════════════════════════ */
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS = path.resolve(here, '../../../supabase/migrations');

const PRELUDE = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant anon, authenticated, service_role to current_user;
create schema auth;
grant usage on schema auth to anon, authenticated, service_role;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  encrypted_password text,
  raw_user_meta_data jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  last_sign_in_at timestamptz,
  banned_until timestamptz
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.role() returns text language sql stable as $$
  select nullif(current_setting('request.jwt.claim.role', true), '') $$;
grant execute on function auth.uid(), auth.role() to anon, authenticated, service_role;
create schema cron;
create table cron.job (jobid bigserial primary key, jobname text, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns bigint language sql as $$
  insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
create function cron.unschedule(id bigint) returns boolean language sql as $$
  delete from cron.job where jobid = id returning true $$;
create publication supabase_realtime;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
`;

let booting = null;

export function database() {
  if (!booting) booting = boot();
  return booting;
}

/* back to the seeded state, so each version of a page starts from the same data */
export async function reset() {
  const old = booting;
  booting = null;
  if (old) { try { (await old).close(); } catch (e) { /* it failed to start */ } }
  return database();
}

async function boot() {
  const db = new PGlite();
  await db.exec(PRELUDE);
  const files = fs.readdirSync(MIGRATIONS).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
  for (const f of files) {
    let sql = fs.readFileSync(path.join(MIGRATIONS, f), 'utf8');
    sql = sql.replace(/create extension if not exists pg_cron[^;]*;/gi, '');   /* stood in for by the prelude */
    /* a new enum value can only be used once the statement adding it is committed */
    const parts = sql.split(/(?<=alter\s+type\s+[^;]+\s+add\s+value[^;]*;)/i);
    for (const part of parts) {
      try { await db.exec(part); }
      catch (e) { throw new Error('practice database: ' + f + ': ' + e.message); }
    }
  }
  const seed = path.join(here, 'seed.sql');
  if (fs.existsSync(seed)) await db.exec(fs.readFileSync(seed, 'utf8'));
  return db;
}
