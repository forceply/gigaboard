## 1. Native foundation
- [ ] 1.1 Verify registry GigaChess 0.8.0 identity, pin and lock; qualify dependency-only baseline.
- [ ] 1.2 Audit Board96 and moves2 contracts against Rust/JS shared fixtures, including variant, null, EP, promotion and castling.
- [ ] 1.3 Prototype owned binary/native position admission/export and controlled synchronization; compare against FEN and choose supported API.
- [ ] 1.4 Prototype checked packed move/transition and stream replay/seek; preserve history semantics, atomic rejection and callbacks.

## 2. Performance
- [ ] 2.1 Benchmark conversion and end-to-end workloads with published, dependency-only and native controls; profile controlled updates, mount and grids.
- [ ] 2.2 Optimize measured bottlenecks only; qualify drag, replay, heap, allocation, bundle, SSR and browser latency; record negative results.
- [ ] 2.3 Independently verify state, ownership, undo/redo, repetition, special moves and existing API parity.

## 3. Small visual addition
- [ ] 3.1 Implement optional move glyph badge and accessible description; verify orientation, animation, lifecycle, contrast and no default cost.

## 4. Release
- [ ] 4.1 Full tests, browser/React matrix, package smoke and ForcePly downstream integration.
- [ ] 4.2 Update README, examples, benchmark report and changelog; independent review and owner disposition before 1.10.0 release.
