#!/usr/bin/env bash
# Build an offline interactive review lab from the exact package and synthetic fixture.
set -euo pipefail
out="${1:?Supply a new output directory}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
bun build apps/docs/app/notation/preview-entry.tsx --target browser --format iife --minify --outdir "$out"
# The lab targets modern browsers and must show the actual package CSS. Bun
# 1.3.10's default CSS downleveling rewrites light-dark() into missing custom
# properties for a standalone bundle; use the three exact raw styles instead.
cat packages/react/dist/notation.css packages/react/dist/eval-bar.css apps/docs/app/notation/lab.css > "$out/preview-entry.css"
cat > "$out/index.html" <<'HTML'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GigaBoard notation - interactive qualification preview</title>
<link rel="stylesheet" href="preview-entry.css">
<style>body{margin:0}noscript{display:block;padding:1rem;font-family:system-ui}</style>
</head>
<body>
<noscript>This interactive review requires JavaScript. No connection to a server is needed.</noscript>
<div id="root"></div>
<script defer src="preview-entry.js"></script>
</body>
</html>
HTML
cat > "$out/README.txt" <<'TXT'
GigaBoard 1.11.0 evaluation and notation interactive review lab
UNRELEASED. Synthetic fixture, not a database, engine or complete app.

Open index.html in a modern browser after extracting the entire folder.
The lab operates offline, with no server, account or network needed.
Open Settings to choose auto / compact / inline / paired / wide, Dark,
Large text, above/below board placement, or the optional Last/Next Move context. Click a move to update the
sample board. Desktop shows pairs and inline branches; mobile uses complete
move tiles, and All moves / Expand variation opens the wrapped annotated score. Enter a
variation or return to its parent using the labelled controls. Qualification
tools in Settings offer 20k moves and Live append without stealing selection.
The long synthetic score is a scalability fixture; its board is illustrative.
The interface only reports edit requests in this lab; no actual game files
are changed. Physical screen-reader qualification is still pending.
TXT
test -s "$out/preview-entry.js"
test -s "$out/preview-entry.css"
