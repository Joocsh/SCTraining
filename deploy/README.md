# Self-hosted deployment

The academy runs on our own server (Debian 12 + Docker, managed with 1Panel) as one stack:

| Piece | What it is | Port on the host |
|---|---|---|
| `skillcloud-web` | nginx serving the site **and** proxying the API on the same origin | **8090** (the only one to publish) |
| Supabase (self-hosted) | Postgres, Auth, REST, Realtime, Storage, Edge Functions | gateway 8000 (Studio, internal only), pooler 5432/6543 (internal only) |

Everything lives in `/opt/skillcloud` (`site/`, `supabase/`, `web/`, `backup/`). Secrets are generated on the server in `/opt/skillcloud/supabase/.env` (root only) and are never committed.

## Commands (run as root on the server)

```bash
# first install, or re-run after IT points a domain at port 8090
PUBLIC_URL=https://academy.example.com bash /opt/skillcloud/site/deploy/setup.sh

# deploy the latest main (site, edge functions, new migrations)
bash /opt/skillcloud/site/deploy/update.sh

# copy accounts and data from the Supabase cloud project (asks for the connection string)
bash /opt/skillcloud/site/deploy/import-cloud.sh

# status / logs / restart
/opt/skillcloud/compose.sh ps
/opt/skillcloud/compose.sh logs -f auth
```

How the site finds the API: nginx injects `window.SC_BACKEND = { key }` into every page and `assets/js/sc-db.js` then talks to `location.origin`. Without it (Vercel, local), the site keeps using the cloud project.

## Training videos

The videos of Real Estate Virtual Assistant are too big for the repository. They live in `site/media/` on the
server (git ignores it) and nginx serves them from `/media/` to signed-in people only.

- `deploy/media.txt` lists each file, its size and its Google Drive id (shared by link).
- `bash /opt/skillcloud/site/deploy/media.sh` downloads the missing ones and makes their posters. `update.sh` does not run it.
- To add a video: put it in `media.txt`, give its lesson a `sec` in `virtual-assistant.data.js` (and remove its `yt`, if it had a YouTube video), deploy, run `media.sh`.
- Backups of the database do not include this folder; the originals are in Drive.
