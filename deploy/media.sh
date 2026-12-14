#!/usr/bin/env bash
# Brings the training videos in deploy/media.txt from Google Drive (shared by
# link) into site/media, which git ignores: they are too big for the repository.
# Only missing files are downloaded. Each one gets a poster image, and a video
# over 6 Mbit/s is made lighter so it plays on a home connection.
# Run as root: bash /opt/skillcloud/site/deploy/media.sh
set -euo pipefail
SITE=/opt/skillcloud/site
MEDIA="$SITE/media"
mkdir -p "$MEDIA"
new=0
while read -r file bytes id; do
  case "$file" in ''|\#*) continue;; esac
  out="$MEDIA/$file"
  [ -s "$out" ] && continue
  mkdir -p "$(dirname "$out")"
  curl -sSL --fail --retry 3 -o "$out.part" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t"
  got=$(stat -c %s "$out.part")
  [ "$got" = "$bytes" ] || { echo "   $file: expected $bytes bytes, got $got" >&2; exit 1; }
  mv "$out.part" "$out"
  new=$((new + 1)); echo "   $file"
done < "$SITE/deploy/media.txt"

docker run --rm -v "$MEDIA":/media alpine:3.20 sh -c '
  apk add -q --no-cache ffmpeg
  find /media -name "*.mp4" ! -name "*.tmp.mp4" | while read -r f; do
    p="${f%.mp4}.jpg"; [ -s "$p" ] && continue
    rate=$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 "$f")
    if [ "$rate" -gt 6000000 ]; then
      echo "   making ${f##*/} lighter"
      ffmpeg -nostdin -v error -y -i "$f" -vf "scale=-2:min(1080\,ih)" -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$f.tmp.mp4"
      mv "$f.tmp.mp4" "$f"
    fi
    ffmpeg -nostdin -v error -y -ss 12 -i "$f" -frames:v 1 -vf "scale=min(1280\,iw):-2" -q:v 4 "$p"
  done'
chmod -R a+rX "$MEDIA"
echo "   videos: $(find "$MEDIA" -name '*.mp4' | wc -l) ($new new), $(du -sh "$MEDIA" | cut -f1)"
