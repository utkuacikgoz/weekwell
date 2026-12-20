#!/usr/bin/env bash
# Makes the WebP copies of site/src/img/*.jpg that the build serves (480 and 780 px wide)
# and records which JPEG each came from, so the build can refuse stale copies.
# Run after apps/mobile/e2e/site-shots.spec.ts regenerates the screenshots. Needs ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/src/img"
manifest="{"
for jpg in *.jpg; do
  name="${jpg%.jpg}"
  convert "$jpg" -resize 480x -strip -quality 78 "$name-480.webp"
  convert "$jpg" -strip -quality 78 "$name-780.webp"
  manifest+="\"$jpg\":\"$(sha256sum "$jpg" | cut -c1-10)\","
done
printf '%s\n' "${manifest%,}}" > webp.json
ls -l *.webp webp.json
