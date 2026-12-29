# GigaChess 0.10.0 dependency update

Source baseline: GigaBoard `277c1f2a602ddd74751376f635e8167c1565d625`, published GigaBoard 1.10.1 consumes GigaChess 0.8.0. The next GigaBoard source patch targets the released [GigaChess 0.10.0](https://www.npmjs.com/package/gigachess/v/0.10.0) package. GigaChess release evidence is linked from the [immutable v0.10.0 release](https://github.com/forceply/gigachess/releases/tag/v0.10.0).

No vendor or runtime implementation changes: the GigaChess package remains external, with a single exact registry dependency and unchanged Board96/moves2 contracts. The old npm GigaBoard 1.10.1 archive is unchanged. A separately approved new GigaBoard version is required before released consumers can upgrade both packages without duplicating the rules engine.

Qualification gates: standard workspace hosted CI (lint, typecheck, unit tests, package inspection and size), visual/keyboard accessibility checks, native engine and regression benchmarks, plus actual packed archive installation in React 18/19 external consumers. Native illegal-move rejection, 96-byte state and undo, static board 64 cells/32 pieces and concise occupied/empty labels are exercised. Automated checks do not imply human assistive-technology verification.

Final candidate and actual results will be recorded after hosted qualification completes. No new GigaBoard release, tag, or publication is implied by source preparation.
