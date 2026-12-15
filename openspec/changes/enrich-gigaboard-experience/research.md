# Competitive research — 2026-12-15

Baseline: GigaBoard main cbc828388431349c117d0b85142878f9c6db2af3, published 1.9.0, prepared dependency migration 74527ab8f0b16ab08b5551614e42952ada2beaee. Inspected README, public types, exports, editor, annotation types and test inventory. Prior cross-platform browser qualification 46301819822: leading programmatic move/drag lanes, weaker controlled FEN, grids and mounting. Historical results are not new feature-release measurements.

## References and decisions

| Reference (observed public HEAD) | Code license | Useful evidence / opportunity |
|---|---|---|
| https://github.com/Clariity/react-chessboard @ aeba55e99f1d92cb3081fe779dc692ac8ef50181 | MIT | Custom renderers, styling, dimensions, spare pieces, developer examples; compare migration ergonomics and sensor/failure feedback |
| https://github.com/shaack/cm-chessboard @ 1a9e26a7de5fe2830a2d43a7a8bf25cc7afb60f5 | MIT | Extension architecture, markers, promotion, accessible view, SVG sprite loading; borrow composable API ideas, not a replacement renderer |
| https://github.com/kibitzo/lightsquare @ 07b4809d52e9509f7ec91bdd8c4b9c811bfd298c | MIT | Idle-zero-work, transform-only movement, fractional geometry, measurement per drag, modular extras; primary mounting/controlled/grid challenger |
| https://github.com/Bot-Rakshit/chessiro-canvas @ 902c09fcde694b29c84827b655cb2b5472fada05 | MIT | Independent board/frame radius, margin typography, artwork flipping, preloadable sets, annotation/overlay ergonomics |
| https://github.com/mirasen-io/chessboard @ 3f50364bd819bf8878c20885e882e73379a7c6b5 | MIT | Framework-neutral interaction and extension boundary; evaluate shared headless contracts, no mandatory framework rewrite |
| https://github.com/yahorbarkouski/ultrachess-react @ 9651416a89d82e2609af1e875931a52d80b4fea5 | MIT | Upstream fork relationship: audit newer fixes and improvements selectively; retain GigaChess rather than WASM |
| https://github.com/lichess-org/chessground @ b4f605018e1043640c917e82a74b214cb58e4a05 | GPL-3.0-or-later | Public behavior reference only: touch interaction, drawing and premove UX, coordinate layouts, position editing. Independent implementation; no GPL code transfer |
| https://github.com/oakmac/chessboardjs @ bfb9315cd44d22c4a3ccc883ab4c0b42e902557e | MIT | Spare-piece editor patterns, event ergonomics, lightweight diagrams; not a primary performance target |
| https://github.com/justinfagnani/chessboard-element @ cc71bbd66f7f2104dd741cc2088e808a1342aa32 | license not resolved by GitHub metadata | Custom element and render extension ideas only until exact license verified |

Sources: repository README and publicly documented APIs, https://kibitzo.github.io/lightsquare/, https://react-chessboard.vercel.app/, https://chessiro-canvas.vercel.app/. HEADs are discovery receipts, not yet benchmark pins or code-admission approval. Verify specific source license/copyright and dependency/asset terms before adoption. cm-chessboard explicitly distinguishes MIT code from CC BY-NC-SA Staunty and CC BY-SA Wikimedia sprites; do not bundle those into MIT-default assets. Lightsquare pieces also have separate notices. Do not infer artwork/audio/font license from code license. Preserve original Modern Staunton Ebony and verify any additions independently.

## Gap analysis

Already present: 22 themes, textures/filters, custom pieces, local default SVG, SSR, editor placement/keyboard, roving focus, promotion, premoves, confirmed sounds/haptics, custom square rendering, arrows with label/head/split-z/custom SVG and managed ownership, drag options and controlled FEN transitions. Do not reinvent these.

Confirmed public API opportunities: independent frame/margin/coordinate typography controls; typed declarative marker groups independent of current arrow identity; shared pre-commit input policy (current canDragPiece is drag-only); explicit touch/keyboard annotation modes; opt-in ready-to-use palette and position metadata controls; analysis components composed on top of existing board; lightweight diagram grid and controlled update path. Verify implementation/test gaps before coding, as some capabilities may be available internally. No source copying or new performance experiment performed in this discovery phase.

Prioritize user-visible benefits, not indiscriminate feature parity. Optional modules should not burden basic board startup. Keep current theme/piece defaults unless owner explicitly selects a change after reviewing actual previews.
