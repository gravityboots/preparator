#!/usr/bin/env bash
# Build the Preparator into dist/ (Cloudflare Pages: build command `bash build.sh`, output directory `dist`).
#   bash build.sh            the web app: dist/index.html, dist/books/*.html, dist/assets/
#   bash build.sh --single   also dist/preparator.html (one self-contained file, for sharing offline)
set -euo pipefail
cd "$(dirname "$0")"
python3 -c 'import bs4' 2>/dev/null || python3 -m pip install -q -r requirements.txt
python3 pipeline/main.py "$@"
echo "done: dist/"
