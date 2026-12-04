#!/usr/bin/env bash
# Writes /opt/skillcloud/web/default.conf from deploy/nginx.conf.template and
# reloads the web container if it is running. Run as root.
#   __ANON__         the public anon key
#   __REACT_PAGES__  one location per page in app/pages.txt, served by the
#                    React app with the session check its access level needs
set -euo pipefail
BASE=/opt/skillcloud
SITE="$BASE/site"
ANON=$(grep '^ANON_KEY=' "$BASE/supabase/.env" | cut -d= -f2-)
mkdir -p "$BASE/web"
touch "$BASE/web/default.conf"

pages=$(mktemp)
if [ -f "$SITE/app/pages.txt" ]; then
  sed 's/#.*//' "$SITE/app/pages.txt" | awk 'NF >= 2 {
    gate = ($2 == "staff") ? " auth_request /_gate/staff;" : ($2 == "public") ? "" : " auth_request /_gate/user;";
    printf "  location = %s {%s try_files /app/dist/index.html =404; }\n", $1, gate
  }' > "$pages"
else
  # a branch without the React app: the plain public pages
  printf '  location = /            { try_files /index.html =404; }\n  location = /index.html  { }\n  location = /login.html  { }\n' > "$pages"
fi

# write in place (same file), so the container's bind mount sees the change
sed -e "s|__ANON__|$ANON|g" -e "/__REACT_PAGES__/{
r $pages
d
}" "$SITE/deploy/nginx.conf.template" > "$BASE/web/default.conf"
rm -f "$pages"

if docker ps --format '{{.Names}}' | grep -qx skillcloud-web; then
  docker exec skillcloud-web nginx -t -q && docker exec skillcloud-web nginx -s reload && echo '   web server reloaded'
fi
