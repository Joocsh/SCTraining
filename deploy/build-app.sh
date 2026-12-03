#!/usr/bin/env bash
# Builds the React app (app/) into app/dist with a throwaway Node container,
# so the host needs no Node. Run as root: bash /opt/skillcloud/site/deploy/build-app.sh
set -euo pipefail
APP=/opt/skillcloud/site/app
[ -f "$APP/package.json" ] || { echo '   no app/ folder on this branch, skipping the React build'; exit 0; }
docker run --rm -v "$APP":/app -w /app node:22-alpine sh -c 'npm ci --no-audit --no-fund --loglevel=error && npm run build --silent' >/dev/null
echo "   React app built ($(ls "$APP"/dist/app-assets | wc -l) files)"
