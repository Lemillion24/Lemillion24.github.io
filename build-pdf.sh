#!/usr/bin/env bash
# Régénère le CV en PDF depuis cv.html (nécessite Chromium).
set -euo pipefail
cd "$(dirname "$0")"
profile="$(mktemp -d)"
trap 'rm -rf "$profile"' EXIT
chromium --headless --disable-gpu --user-data-dir="$profile" --no-pdf-header-footer \
  --print-to-pdf=CV-Harrison-Bageya.pdf "file://$PWD/cv.html" 2>/dev/null
echo "CV-Harrison-Bageya.pdf créé"
