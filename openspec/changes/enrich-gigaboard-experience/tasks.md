## 1. Foundation and competitive research

- [ ] 1.1 Freeze current 1.9.0 and GigaChess-only baseline, review all existing specs and audit actual feature gaps (research.md); establish exact candidate and workload identities.
- [ ] 1.2 Inspect pinned MIT competitor implementations, upstream fork diff, asset licenses and source attribution; record adopt/adapt/reject decisions; public behavior only for GPL/unknown license code.
- [ ] 1.3 Verify GigaChess 0.8.0 actual registry package, exact dependency and lockfile; clean frozen install and baseline regression suite.

## 2. P0 visual and interaction

- [ ] 2.1 Implement frame/coordinate/scale tokens, orientation-safe layouts and original coherent presets; retain current default; verify all piece and board assets and notices.
- [ ] 2.2 Create live responsive playground, preview and copyable configuration; owner reviews actual renders for all presets at desktop/mobile sizes and zoom.
- [ ] 2.3 Unify input permission and lifecycle across drag, click, keyboard and premove; qualify cancellation, stale controlled transitions, touch, focus, promotion and confirmed feedback.
- [ ] 2.4 Audit first paint, size stability, reduced motion, forced colors, contrast and localized speech.

## 3. P0 annotation/editor and P1 accessories

- [ ] 3.1 Extend existing annotation model with typed markers, ownership/layers, atomic updates, controlled events and safe plain-data persistence.
- [ ] 3.2 Add opt-in keyboard/touch annotation gestures, accessible summaries and erase/edit controls; preserve existing arrows.
- [ ] 3.3 Compose position editor palette, metadata validation, import/export and undo/redo; distinguish draft and playable validation; complete keyboard parity.
- [ ] 3.4 Add optional evaluation/material/replay/teaching components or document justified deferral; no embedded evaluation engine or duplicate board state.

## 4. P0 performance

- [ ] 4.1 Profile matched 1/8/100-board, mount, FEN update, orientation and interaction workloads against existing GigaBoard and pinned peers, including Lightsquare.
- [ ] 4.2 Screen lean controlled/read-only path, image reuse, cached geometry and zero-idle-work; retain only verified improvements; no mandatory overhead on interactive default.
- [ ] 4.3 Verify exact position, annotations, SSR/hydration, latency distributions, long tasks, memory, DOM and bundle; disclose negative results and contracts.

## 5. Qualification and release

- [ ] 5.1 Run existing and new unit/differential/React18/19/SSR tests, cross-browser Playwright and FeelLab, touch/mobile, keyboard, screen reader and visual regression matrix; record unavailable real environments.
- [ ] 5.2 Run full build/lint/typecheck/test/size, installed package smoke and representative downstream integrations (BlindBase, ChessCoachPal); preserve source and notices.
- [ ] 5.3 Refresh README, docs, examples, feature/benchmark matrix, npm metadata, GitHub description, changelog and migration guide.
- [ ] 5.4 Independent reviewer verifies correctness, visual/accessible UX, provenance and performance; owner approves visuals, scope and residual tradeoffs. No tag until explicit release authorization.
