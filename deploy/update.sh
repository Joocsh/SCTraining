#!/usr/bin/env bash
# Deploys the latest commit of the branch the server follows: pulls the site,
# refreshes the edge functions, applies new migrations and builds the React app.
# Run as root: bash /opt/skillcloud/site/deploy/update.sh
set -euo pipefail
BASE=/opt/skillcloud
git -C "$BASE/site" pull --ff-only
for f in "$BASE"/site/supabase/functions/*/; do
  name=$(basename "$f"); rm -rf "$BASE/supabase/volumes/functions/$name"; cp -r "$f" "$BASE/supabase/volumes/functions/$name"
done
"$BASE/compose.sh" restart functions >/dev/null
bash "$BASE/site/deploy/migrate.sh"
bash "$BASE/site/deploy/build-app.sh"
bash "$BASE/site/deploy/web-conf.sh"
echo "Updated to $(git -C "$BASE/site" log -1 --format='%h %s')"
