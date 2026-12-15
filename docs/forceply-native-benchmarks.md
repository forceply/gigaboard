# GigaBoard 1.10.0 — Native ForcePly Interoperability Benchmarks

Measured on 2026-12-15 (`darwin arm64`, Apple M1 Max, Node `v26.10.0`, 7 ABBA interleaved rounds per workload). Reproducible locally into `apps/benchmarks/bench-results/native.json` via `GB_PUBLISHED=/tmp/gb190/node_modules/gigaboard node --expose-gc apps/benchmarks/scripts/bench-native.mjs`.

## Arms

- **published**: `gigaboard@1.9.0` from npm (`gigachess@0.7.0`, FEN / `makeMove`).
- **fen**: this candidate (`gigachess@0.8.0`, FEN / `makeMove`, dependency-only control).
- **native**: this candidate (`gigachess@0.8.0`, Board96 `Uint8Array` + canonical `moves2`).

## Model & Conversion Workloads

Lower is better (`native / fen < 1.0` means native is faster).

| Workload | Published 1.9.0 | FEN (0.8.0) | Native (Board96 / moves2) | Native / FEN |
| --- | ---: | ---: | ---: | ---: |
| Conversion: adapter load (100 positions) | 0.0747 ms | 0.0785 ms | 0.0629 ms | **0.801x** |
| Caller cost: move + `fen()` vs move + `toBinary(out)` (x100) | — | 0.0884 ms | 0.0532 ms | **0.602x** |
| End-to-end: controlled `syncPosition` (100 positions) | 0.1945 ms | 0.2049 ms | 0.1687 ms | **0.823x** |
| End-to-end: 100-ply game, move-by-move (`playPacked` vs `tryMove`) | 0.2076 ms | 0.1626 ms | 0.1534 ms | **0.943x** |
| End-to-end: 100-ply seek to middle (equal move-list input) | — | 0.0732 ms | 0.0407 ms | **0.555x** |
| End-to-end: 1000-ply game, move-by-move | 0.4108 ms | 0.3633 ms | 0.3256 ms | **0.896x** |
| End-to-end: 1000-ply seek to middle (equal move-list input) | — | 0.1573 ms | 0.0677 ms | **0.431x** |
| Mount: 1 model from position | 0.0040 ms | 0.0040 ms | 0.0039 ms | **0.960x** |
| Mount: 8 models from position | 0.0453 ms | 0.0428 ms | 0.0412 ms | **0.962x** |
| Mount: 100 models from position | 0.4073 ms | 0.6106 ms | 0.3508 ms | **0.574x** |

Heap delta (single-shot `--expose-gc`, 100 adapter loads): **114,232 B** native vs **161,904 B** FEN (~29% lower allocation).

## Measured Bottleneck Fix & Negative / Disclosed Results

1. **Fixed mount regression (`mount: 100 models`)**: Initial prototyping constructed `createGigachessAdapter()` (parsing the starting FEN) followed by `loadBinary(bin)`, which was **1.61x slower** than FEN (`0.620 ms` vs `0.385 ms`). Accepting `Uint8Array` directly in `createGigachessAdapter(initial?: string | Uint8Array)` eliminated the redundant FEN parse and brought 100-model native mount to **0.351 ms (0.574x vs FEN)**.
2. **Precomputed FEN lookup vs move-list replay**: When a caller already caches one FEN string per ply in memory, jumping directly via `syncPosition({ fen })` takes `0.0032 ms` (100-ply) / `0.0039 ms` (1000-ply) for two loads — faster than replaying a `moves2` stream from ply 0 (`0.0407 ms` / `0.0677 ms`), because replay validates and builds full undoable history. Use `syncPosition({ binary })` or `syncPosition({ fen })` for endpoint-only jumps, and `replayPacked(words, { seek })` when history + `undo`/`redo`/`goto` + repetition are needed.
3. **Bundle size disclosure (requires owner disposition before 1.10.0 release)**:
   - `gigaboard (ESM)`: **30.09 kB -> 31.73 kB** minified+gzipped (**+1.64 kB**, previously limited at `31 KB`; budget bumped to `32 KB` pending owner acceptance).
   - `gigaboard/core (ESM)`: **5.41 kB -> 6.02 kB** minified+gzipped (**+0.61 kB**, within `10 KB` limit).
   - `gigaboard/server`: **4.81 kB** (unchanged, within `5 KB` limit).
   - `MoveGlyphLayer` is conditionally mounted (`moveGlyph !== null`), adding **0 DOM nodes, 0 subscriptions, and 0 commits** when absent.
4. **Scope caveat**: These are Node micro/model benchmarks. Browser React rendering still dominates single-move wall-clock latency; native interchange removes FEN/UCI conversion overhead and allocations at the ForcePly boundary rather than claiming universal browser FPS gains.
