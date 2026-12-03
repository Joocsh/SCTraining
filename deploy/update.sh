#!/usr/bin/env bash
# Deploys the latest main to the server: pulls the site, refreshes the edge
# functions and applies new migrations. Run as root: bash /opt/skillcloud/site/deploy/update.sh
set -euo pipefail
BASE=/opt/skillcloud
git -C "$BASE/site" pull --ff-only
for f in "$BASE"/site/supabase/functions/*/; do
  name=$(basename "$f"); rm -rf "$BASE/supabase/volumes/functions/$name"; cp -r "$f" "$BASE/supabase/volumes/functions/$name"
done
"$BASE/compose.sh" restart functions >/dev/null
bash "$BASE/site/deploy/migrate.sh"
bash "$BASE/site/deploy/web-conf.sh"
echo "Updated to $(git -C "$BASE/site" log -1 --format='%h %s')"
