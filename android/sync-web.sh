#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
DEST="android/app/src/main/assets"
rm -rf "$DEST"; mkdir -p "$DEST"; cp -r dist/. "$DEST/"
echo "Aset web tersalin ke $DEST"; du -sh "$DEST"
