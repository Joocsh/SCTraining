#!/usr/bin/env bash
# Builds the React app (app/) into app/dist with a throwaway Node container,
# so the host needs no Node. Run as root: bash /opt/skillcloud/site/deploy/build-app.sh
set -euo pipefail
APP=/opt/skillcloud/site/app
[ -f "$APP/package.json" ] || { echo '   no app/ folder on this branch, skipping the React build'; exit 0; }
# the app reads styles that live next to the plain pages (QuickBooks/, Docusign/ ...), so the
# whole repository is mounted: read-only, except app/
docker run --rm -v "${APP%/app}":/site:ro -v "$APP":/site/app -w /site/app node:22-alpine sh -c 'npm ci --no-audit --no-fund --loglevel=error && npm run build --silent' >/dev/null
echo "   React app built ($(ls "$APP"/dist/app-assets | wc -l) files)"
