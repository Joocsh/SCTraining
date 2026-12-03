#!/usr/bin/env bash
# Copies accounts and data from the Supabase cloud project into this server.
#   bash /opt/skillcloud/site/deploy/import-cloud.sh
# It asks for the cloud "Session pooler" connection string (Supabase dashboard >
# Connect). Type or paste it yourself; it is read silently and never stored.
# The local auth users and public data are REPLACED by the cloud copy.
set -euo pipefail
BASE=/opt/skillcloud
OUT="$BASE/backup/cloud-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT"; chmod 700 "$BASE/backup" "$OUT"
PGPASS=$(grep '^POSTGRES_PASSWORD=' "$BASE/supabase/.env" | cut -d= -f2-)
sq() { docker exec -i -e PGPASSWORD="$PGPASS" supabase-db psql -h localhost -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q "$@"; }

read -rsp "Paste the cloud Session pooler connection string (with the password): " CONN; echo
dump() { docker run --rm -i -e CONN="$CONN" postgres:17-alpine sh -c 'pg_dump "$CONN" --data-only --no-owner --no-privileges '"$*"; }

echo "   exporting from the cloud..."
dump "-t auth.users -t auth.identities" > "$OUT/auth.sql"
dump "--schema=public" > "$OUT/public.sql"
unset CONN
echo "   saved in $OUT ($(du -sh "$OUT" | cut -f1))"

echo "   loading into this server..."
{
  echo "begin;"
  echo "set session_replication_role = replica;"
  echo "truncate auth.identities, auth.users cascade;"
  echo "do \$\$ declare r record; begin for r in select tablename from pg_tables where schemaname = 'public' loop execute format('truncate table public.%I cascade', r.tablename); end loop; end \$\$;"
  grep -v -E '^(SET transaction_timeout|\\restrict|\\unrestrict)' "$OUT/auth.sql"
  grep -v -E '^(SET transaction_timeout|\\restrict|\\unrestrict)' "$OUT/public.sql"
  echo "commit;"
} | sq -f -
sq -tAc "select 'users: ' || count(*) from auth.users"
sq -tAc "select 'profiles: ' || count(*) from public.profiles"
echo "   done"
