#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════
# SkillCloud Academy: self-hosted install on one Debian host with Docker.
#
#   sudo bash deploy/setup.sh            first install (safe to re-run)
#   PUBLIC_URL=https://academy.example.com sudo bash deploy/setup.sh
#                                        re-run after IT points a domain here
#
# What it builds, all under /opt/skillcloud:
#   site/       this repository (the static site)
#   supabase/   the official self-hosted Supabase stack (Postgres, Auth,
#               REST, Realtime, Storage, Edge Functions, Studio)
#   web/        nginx config for the "web" container
#
# One public port (WEB_PORT, default 8090) serves the site AND the API on the
# same origin: /auth/v1, /rest/v1, /functions/v1, /storage/v1, /realtime/v1
# are proxied to Kong. Nothing secret is printed: the generated keys live in
# /opt/skillcloud/supabase/.env (root only).
# ══════════════════════════════════════════════════════════
set -euo pipefail

BASE=/opt/skillcloud
REPO=https://github.com/Joocsh/SCTraining.git
WEB_PORT=${WEB_PORT:-8090}
LAN_IP=$(hostname -I | awk '{print $1}')
PUBLIC_URL=${PUBLIC_URL:-}

say() { printf '\n\033[1;36m== %s\033[0m\n' "$*"; }

mkdir -p "$BASE" "$BASE/web" "$BASE/backup"
cd "$BASE"

say "1/6 Site"
if [ -d site/.git ]; then git -C site pull --ff-only; else git clone --depth 1 "$REPO" site; fi

say "2/6 Supabase stack"
if [ ! -d supabase ]; then
  rm -rf supabase-src
  git clone --depth 1 --filter=blob:none --sparse https://github.com/supabase/supabase.git supabase-src
  git -C supabase-src sparse-checkout set docker
  cp -r supabase-src/docker supabase
  rm -rf supabase-src
fi
cd supabase

setv() { if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi; }
rnd() { openssl rand -hex "$1"; }
b64url() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }

say "3/6 Secrets"
if [ ! -f .env ]; then
  cp .env.example .env
  JWT_SECRET=$(rnd 32)
  jwt() {
    local now h p s
    now=$(date +%s)
    h=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url)
    p=$(printf '{"role":"%s","iss":"supabase","iat":%s,"exp":%s}' "$1" "$now" $((now + 10 * 365 * 24 * 3600)) | b64url)
    s=$(printf '%s.%s' "$h" "$p" | openssl dgst -sha256 -hmac "$JWT_SECRET" -binary | b64url)
    echo "$h.$p.$s"
  }
  setv POSTGRES_PASSWORD "$(rnd 24)"
  setv JWT_SECRET "$JWT_SECRET"
  setv ANON_KEY "$(jwt anon)"
  setv SERVICE_ROLE_KEY "$(jwt service_role)"
  setv DASHBOARD_USERNAME skillcloud
  setv DASHBOARD_PASSWORD "$(rnd 16)"
  setv SECRET_KEY_BASE "$(rnd 32)"
  setv VAULT_ENC_KEY "$(rnd 16)"
  setv PG_META_CRYPTO_KEY "$(rnd 16)"
  setv LOGFLARE_PUBLIC_ACCESS_TOKEN "$(rnd 24)"
  setv LOGFLARE_PRIVATE_ACCESS_TOKEN "$(rnd 24)"
  setv POOLER_TENANT_ID skillcloud
  echo "   new keys written to $BASE/supabase/.env"
else
  echo "   keeping the existing .env"
fi
chmod 600 .env
[ -n "$PUBLIC_URL" ] || PUBLIC_URL="http://$LAN_IP:$WEB_PORT"
setv API_GW_HTTP_PORT 8000          # gateway (Envoy, alias "kong"); Studio lives behind it
setv KONG_HTTPS_PORT 8444            # only if the Kong override is ever used; 8443 is OpenResty's
setv COMPOSE_FILE docker-compose.yml:docker-compose.skillcloud.yml
grep -q '^REALTIME_DB_ENC_KEY=supabaserealtime$' .env && setv REALTIME_DB_ENC_KEY "$(rnd 8)"
setv DISABLE_SIGNUP true             # accounts are created by admins and coaches only
setv ENABLE_EMAIL_SIGNUP true
setv ENABLE_EMAIL_AUTOCONFIRM true
setv ENABLE_ANONYMOUS_USERS false
setv FUNCTIONS_VERIFY_JWT false      # create-user / manage-user check the caller themselves
setv SITE_URL "$PUBLIC_URL"
setv API_EXTERNAL_URL "$PUBLIC_URL"
setv SUPABASE_PUBLIC_URL "$PUBLIC_URL"
setv ADDITIONAL_REDIRECT_URLS "$PUBLIC_URL/**"

# Values still holding the sample placeholders (names only, never values).
left=$(grep -E '^[A-Z_]+=.*(your-|your_|this_password|super-secret)' .env | cut -d= -f1 | grep -v -E '^(PROXY_DOMAIN|CERTBOT_EMAIL|SMTP_ADMIN_EMAIL)$' || true)
[ -z "$left" ] || { echo "   check these .env entries, they still hold sample values:"; echo "$left" | sed 's/^/     /'; }

say "4/6 Edge functions and web server"
for f in "$BASE"/site/supabase/functions/*/; do
  name=$(basename "$f"); rm -rf "volumes/functions/$name"; cp -r "$f" "volumes/functions/$name"
done
ANON=$(grep '^ANON_KEY=' .env | cut -d= -f2-)
cat > "$BASE/web/default.conf" <<NGINX
map \$http_upgrade \$connection_upgrade { default upgrade; '' close; }
server {
  listen 80;
  server_name _;
  root /site;
  index index.html;
  client_max_body_size 50m;

  # API on the same origin as the site
  location ~ ^/(auth|rest|functions|storage|realtime|graphql|pg)/v1/ {
    proxy_pass http://kong:8000;   # api-gw answers to the kong alias
    proxy_http_version 1.1;
    proxy_set_header Upgrade \$http_upgrade;
    proxy_set_header Connection \$connection_upgrade;
    proxy_set_header Host \$host;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 3600s;
  }

  # Never serve repository internals
  location ~ /\.(git|github) { deny all; }
  location ^~ /deploy/ { deny all; }
  location ^~ /supabase/ { deny all; }

  location / {
    try_files \$uri \$uri/ \$uri.html =404;
    # Point every page at this server's API (sc-db.js reads window.SC_BACKEND)
    sub_filter '<head>' '<head><script>window.SC_BACKEND={key:"$ANON"};</script>';
    sub_filter_once on;
    sub_filter_types text/html;
  }
  location ~* \.html?\$ {
    try_files \$uri =404;
    add_header Cache-Control "no-cache";
    sub_filter '<head>' '<head><script>window.SC_BACKEND={key:"$ANON"};</script>';
    sub_filter_once on;
  }
}
NGINX
cat > docker-compose.skillcloud.yml <<YAML
services:
  web:
    container_name: skillcloud-web
    image: nginx:1.27-alpine
    restart: unless-stopped
    ports:
      - "$WEB_PORT:80"
    volumes:
      - $BASE/site:/site:ro
      - $BASE/web/default.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - api-gw
YAML
cat > "$BASE/compose.sh" <<'SH'
#!/usr/bin/env bash
# docker compose for the whole SkillCloud stack: ./compose.sh ps | logs -f auth | restart functions ...
# (COMPOSE_FILE in supabase/.env already layers docker-compose.skillcloud.yml on top)
cd /opt/skillcloud/supabase && exec docker compose "$@"
SH
chmod +x "$BASE/compose.sh"

say "5/6 Start containers (the first time downloads images, a few minutes)"
"$BASE/compose.sh" pull -q
"$BASE/compose.sh" up -d

say "6/6 Database schema"
bash "$BASE/site/deploy/migrate.sh"

say "Done"
echo "   Site and API:  $PUBLIC_URL   (inside the network: http://$LAN_IP:$WEB_PORT)"
echo "   Studio:        http://$LAN_IP:8000   (user/password: grep DASHBOARD $BASE/supabase/.env)"
echo "   Status:        $BASE/compose.sh ps"
