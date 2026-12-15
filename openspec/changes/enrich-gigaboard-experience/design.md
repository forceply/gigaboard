## Context

Target a polished feature release 1.10.0, on the latest main plus qualified GigaChess migration. 1.9.0 remains the published baseline. The earlier dependency-only patch release is superseded; no release tag or publication in this proposal. GigaChess registry availability and verified package identity are a prerequisite to permanent pinning. Research discovery is recorded in research.md.

## Goals / Non-Goals

Goals: improve appearance, analysis/teaching use, interaction consistency and customization; preserve the accessible high-performance default; improve read-only and many-board workloads; provide installable examples and live configuration preview. Non-goals: build a full chess site, game server, engine evaluation service, PGN database, nonstandard chess variants, or replace the React runtime. Do not embed Stockfish, force new dependencies, copy competitor branding, or change original artwork by default.

## Decisions

### A. Visual system (P0)

Add composable presentation tokens for board border/frame/margin, independent inner/outer radii, coordinate location (inside/outside, sides, show/hide), font size/contrast, piece size and shadow; preserve correct square geometry and orientation. Optional portrait/landscape shared-device artwork rotation without changing move coordinates. Provide at least four cohesive original presets: premium tournament, modern dark, editorial study and low-vision high-contrast. Build live playground with theme/piece selection, preview, copyable configuration and reset; previews must be actual component renders, not design mockups. Preserve default Modern Staunton Ebony. Use independently licensed assets or original SVG/CSS; no mandatory remote assets. Verify first paint, no board resizing flash, dark mode, reduced motion, forced colors, 200–400% zoom.

### B. Interaction (P0)

Unify selection and move admission for pointer, keyboard, touch, premove and controlled consumers using a typed pre-commit policy; keep engine legality authoritative and editor separate. Document event sequence and canceled/rejected moves. Optional drag pickup, threshold, snapback and geometry optimizations, touch scroll policy and orientation changes. Test pointer capture loss, resize, scroll, multi-touch, rapid position changes, stale promotion promises, focus recovery and sound/haptic exactly once on confirmed move. Do not repeat existing arrow or drag subsystems. Native WKWebView evidence required before enabling geometry cache default.

### C. Annotation and analysis (P0/P1)

Extend existing arrow model rather than creating a second overlay stack. Typed declarative markers: square fill, outline, ring, dot, icon/text badge, legal/attack heatmap, configurable brushes and ordering; separately owned user/engine/lesson groups with stable ids, atomic position+annotation update and lifecycle/clear policies. Support controlled callbacks and optional serializable export/import for trusted plain data, not arbitrary executable markup. Provide keyboard and touch drawing mode, edit/remove, no conflict with tap move or page scroll, accessible textual summaries on demand. Preserve existing Arrow decorations, no unsafe new raw SVG paths. Optional analysis accessories: evaluation bar (caller supplied score/mate, orientation aware, no engine), variation/best-move labels, captured material, replay controls and lesson overlays; no full app state. Ensure independent optional entrypoints and no base bundle cost for unimported extras.

### D. Editor and accessibility (P0/P1)

Compose a spare-piece palette with accessible buttons and drag, eraser, reset/clear/flip, FEN copy/paste and validated turn/castling/EP/counter controls (including Chess960 if supported by adapter). Allow invalid draft placement, explicitly separate strict playable-position validation; never silently repair rights or clocks. Local undo/redo and status feedback. Provide keyboard-only examples, focused-square and piece labels, localized feedback, non-color-only markers, contrast-safe focus, keyboard promotion dialog and optional coordinate move entry. Manual NVDA/JAWS/VoiceOver and touch testing with receipts; do not claim unexecuted platform coverage. Reuse BlindBase conventions only from authorized scope, keep private source/data out of public docs.

### E. Faster read-only / many boards (P0)

Measure baseline from exact published 1.9.0 and GigaChess 0.8.0-only control to distinguish dependency gains from UI gains. Investigate Lightsquare's fraction-based geometry, zero idle timers, transforms and cached measurements; selectively use lean DOM, static SSR and image reuse. Optional low-overhead diagram/read-only renderer with identical FEN appearance, accessible summary, controlled highlights, no unnecessary listeners, engine instantiation or per-board animation loop; no duplicate playable core. Measure 1/8/100 boards, controlled FEN and orientation changes, first meaningful paint, layout shifts, drag and programmatic latency, CPU, heap/DOM, bundle and long tasks. Compare only equivalent contracts (interactive vs interactive; diagram vs diagram). Preserve existing resource budgets by default; optional modules separately budgeted. Use paired trials, exact positions/output checks, real browsers and negative results. Profile actual bottlenecks first; do not force optimization if unsupported.

### F. Packaging, discovery and governance

Pinned exact competitor revisions and source/artwork/license admission ledger before reuse; preserve copyright notices. MIT projects may be adapted when verified; GPL Chessground public functionality only, no source transfer. Keep GigaChess 0.8.0 registry dependency exact and lock reproducible, existing React 18/19 exports and SSR semantics. Audit upstream ultrachess-react changes since fork. Add cookbook and accessible showcase, quickstart, feature matrix and honest current benchmarks, repo/npm metadata and changelog. Use existing Playwright/FeelLab and independent review; no unsupported "fastest", "120fps", zero hydration or universal accessibility claims. Select final 1.10.0 release only after owner review of actual visual examples and acceptance.

## Risks / Trade-offs

Rendering extras can increase base cost; isolate by subpath and lazy mounting. Input changes can regress controlled/cancelled moves; use one policy and parity tests. Color, texture, audio and decorative badges can reduce accessibility; provide semantic/text alternatives and quiet modes. License boundaries for assets separate from source. Large scope managed as P0/P1 increments with evidence, explicit deferred features, no open-ended polish.
