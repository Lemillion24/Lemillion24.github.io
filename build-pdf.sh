#!/usr/bin/env bash
# Régénère les deux CV en PDF depuis leur page HTML (nécessite Chromium).
set -euo pipefail
cd "$(dirname "$0")"
profile="$(mktemp -d)"
trap 'rm -rf "$profile"' EXIT
build() {
  chromium --headless --disable-gpu --user-data-dir="$profile" --no-pdf-header-footer \
    --print-to-pdf="$2" "file://$PWD/$1" 2>/dev/null
  echo "$2 créé"
}
build cv.html CV-Harrison-Bageya.pdf
build cv-simple.html CV-Harrison-Bageya-simple.pdf
