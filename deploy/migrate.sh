#!/usr/bin/env bash
# Applies supabase/migrations/*.sql that this database has not seen yet, in order.
# Run as root on the server: bash /opt/skillcloud/site/deploy/migrate.sh
set -euo pipefail
BASE=/opt/skillcloud
PGPASS=$(grep '^POSTGRES_PASSWORD=' "$BASE/supabase/.env" | cut -d= -f2-)
q() { docker exec -i -e PGPASSWORD="$PGPASS" supabase-db psql -h localhost -U postgres -d postgres -v ON_ERROR_STOP=1 -q "$@"; }

printf '   waiting for the database'
until docker exec supabase-db pg_isready -h localhost -U postgres >/dev/null 2>&1; do printf '.'; sleep 3; done
# auth.users is created by the Auth service on its first start
until q -tAc "select to_regclass('auth.users')" 2>/dev/null | grep -q users; do printf '.'; sleep 3; done
echo ' ready'

q -c "create schema if not exists sc_meta; create table if not exists sc_meta.migrations (name text primary key, applied_at timestamptz not null default now()); revoke all on schema sc_meta from public;"
for f in "$BASE"/site/supabase/migrations/*.sql; do
  name=$(basename "$f")
  if [ "$(q -tAc "select 1 from sc_meta.migrations where name = '$name'")" = "1" ]; then continue; fi
  echo "   applying $name"
  q -f - < "$f"
  q -c "insert into sc_meta.migrations(name) values ('$name')"
done
echo '   schema up to date'
