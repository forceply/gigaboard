#!/usr/bin/env bash
# Exact interactive analysis lab bundle; no deployment or publish.
set -euo pipefail
out="${1:?Supply new output directory}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
bun build apps/docs/app/notation/editor/preview-entry.tsx --target browser --format esm --minify --outdir "$out"
cat packages/react/dist/notation.css apps/docs/app/notation/lab.css apps/docs/app/notation/editor/editor.css > "$out/preview-entry.css"
cat > "$out/index.html" <<'HTML'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GigaBoard interactive notation lab</title><link rel="stylesheet" href="preview-entry.css"></head><body style="margin:0"><noscript>This interactive analysis lab requires JavaScript.</noscript><div id="root"></div><script type="module" src="preview-entry.js"></script></body></html>
HTML
test -s "$out/preview-entry.js" && test -s "$out/preview-entry.css"
