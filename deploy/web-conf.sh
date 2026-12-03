#!/usr/bin/env bash
# Writes /opt/skillcloud/web/default.conf from deploy/nginx.conf.template and
# reloads the web container if it is running. Run as root.
set -euo pipefail
BASE=/opt/skillcloud
ANON=$(grep '^ANON_KEY=' "$BASE/supabase/.env" | cut -d= -f2-)
mkdir -p "$BASE/web"
touch "$BASE/web/default.conf"
# write in place (same file), so the container's bind mount sees the change
sed "s|__ANON__|$ANON|g" "$BASE/site/deploy/nginx.conf.template" > "$BASE/web/default.conf"
if docker ps --format '{{.Names}}' | grep -qx skillcloud-web; then
  docker exec skillcloud-web nginx -t -q && docker exec skillcloud-web nginx -s reload && echo '   web server reloaded'
fi
