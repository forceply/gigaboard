# GigaBoard 1.10.3 competitive evidence — preliminary historical-pin and feature receipts

The production GigaBoard 1.10.3 archive is verified exact SHA256 92ce26aa55a6fc9216a68dba5c1cfddd9df407d734519be704736e538f374462; registry and tag f1b46dfe350b7f2b3166366917738a014e916341, GigaChess0.10.1 single exact engine. No new production code. Official release52600010661 success; fresh actual archive installed with React18.3.1 and19.0.0 each one exact GigaChess and correct Board96/illegal-move preservation/undo/SSR labels. [Release](https://github.com/forceply/gigaboard/releases/tag/v1.10.3).

## Current competitor admission

All registry version and license labels checked 2026-12-29 against actual official npm package metadata. Latest seven-library external application run [52601913185](https://github.com/forceply/gigaboard/actions/runs/52601913185), isolated registry exact lock, two independent reversed-order Linux Chromium runs. This is currently waiting for hosted runners; no current-competitor superiority asserted before raw.

| Library | Version | License | Comparison scope |
| --- | --- | --- | --- |
| [GigaBoard](https://www.npmjs.com/package/gigaboard/v/1.10.3) | 1.10.3 | MIT | React, integrated exact GigaChess rules, native Board96/moves2 |
| [Chessground](https://www.npmjs.com/package/@lichess-org/chessground/v/10.5.0) | 10.5.0 | GPL-3.0-or-later | Framework-agnostic UI; external rules for legal interactive flows |
| [react-chessboard](https://www.npmjs.com/package/react-chessboard/v/5.12.4) | 5.12.4 | MIT | React controlled UI; external rules in interactive flow |
| [Lightsquare](https://www.npmjs.com/package/@kibitzo/lightsquare/v/0.1.9) | 0.1.9 | MIT | Framework-agnostic imperative path (also publishes optional React wrapper and a11y module) |
| [cm-chessboard](https://www.npmjs.com/package/cm-chessboard/v/8.15.8) | 8.15.8 | MIT | Framework-agnostic SVG UI |
| [Chessiro Canvas](https://www.npmjs.com/package/chessiro-canvas/v/0.2.0) | 0.2.0 | MIT | React controlled 2D UI; external rules, no 3D comparison |
| [UltraChess React](https://www.npmjs.com/package/@ultrachess/react/v/1.2.3) | 1.2.3 | MIT | React with exact UltraChess core + engine1.4.0 |

The older unscoped chessground9.2.1 package is deprecated; latest Lichess package is scoped. Labels only, no legal conclusion. Representative current web UI libraries, not exhaustive ecosystem ranking. No restricted source copied; GPL external comparator loaded only in isolated test application. Official public documentation [Chessground](https://github.com/lichess-org/chessground), [react-chessboard](https://github.com/Clariity/react-chessboard), [Lightsquare](https://github.com/kibitzo/lightsquare), [cm-chessboard](https://github.com/shaack/cm-chessboard), [Chessiro Canvas](https://github.com/Bot-Rakshit/chessiro-canvas) and [UltraChess React](https://github.com/yahorbarkouski/ultrachess-react). Native React-only mobile libraries and older React-incompatible packages not compared.

## Actual GigaBoard keyboard, accessibility and sound evidence (not speed claims)

Exact tag runtime main [FeelLab browser interaction job](https://github.com/forceply/gigaboard/actions/runs/52600006199) completed 101 Chromium/WebKit browser tests on Linux (additional actual macOS WebKit lane separate, queued at audit). Both browser engines passed 64 ARIA grid cells with one roving tab stop, arrow-key focus navigation, live "White pawn e2 to e4" announcement, capture cue once on click/drag and real keyboard, no accepted-event cue for rejected moves, quiet/capture-check precedence, controlled capture event with/without UCI, en passant/promotion-capture, mute preserving legal state and rapid confirmed-move behavior. Published actual archive clean SSR consumer confirms 64 labeled grid cells and occupied squares with color/piece label; illegal move state and undo preserved. Cite [exact CI](https://github.com/forceply/gigaboard/actions/runs/52592939572), [native](https://github.com/forceply/gigaboard/actions/runs/52591073990), [visual](https://github.com/forceply/gigaboard/actions/runs/52592944149). These verify browser semantics and positive features, not actual VoiceOver/NVDA/JAWS on a physical device, and not absence of accessibility features in another implementation. Do not infer native WKWebView or audio hardware behavior.

## Prior pinned comparator suite: exact current GigaBoard, older external versions

Automatic main run [52600006098](https://github.com/forceply/gigaboard/actions/runs/52600006098) exact GigaBoard1.10.3 runtime on Linux and Windows x64, Intel Xeon Platinum8573C, Node22.23.5 /22.24.0. Both verified competitive suites 37/37 pass, raw distributions retained; comparator versions pinned prior in production workspace lock: Chessground9.2.1, react-chessboard5.10.0, Lightsquare0.1.8, Chessiro0.1.49, UltraChess1.2.3, cm8.15.8. This is a prior-version comparison, not today's latest peer result. Chromium headless; each runner only comparable within matched scenario/CPU slowdown; prior validation used heterogeneous geometry/logical read and combined task. No universal superiority assertion.

Actual median CDP task time, milliseconds per legal move, typed API or trusted mouse input, full game rules behind UI. GigaBoard uses its own GigaChess, other two use chess.js. Prior verified model position and GigaBoard DOM checks, other competitor DOM geometry verification tightened in separate latest suite.

| Workflow | Linux Giga / Chessground / RCB | Windows Giga / Chessground / RCB |
| --- | ---: | ---: |
| API legal move, normal | 2.530 / 4.594 / 6.726 | 3.147 / 5.082 / 7.170 |
| API legal move, 4x CPU | 8.020 / 14.922 / 23.707 | 15.980 / 25.727 / 42.592 |
| Trusted drag, normal | 16.441 / 17.431 / 42.938 | 19.523 / 21.370 / 47.650 |
| Trusted drag, 4x CPU | 54.701 / 57.686 / 154.790 | 101.397 / 99.532 / 274.998 |
| Controlled task per supplied position, normal | .937 / .500 / 3.753 | 1.232 / .791 / 4.626 |
| 120ms animation verify+task, normal | 3.787 / 3.890 / 9.767 | 4.783 / 5.356 / 11.905 |
| 120ms animation actual elapsed verified settling, normal | 141.5 / 128.9 /145.7 | 142.2 /127.0 /144.3 |
| 8-board grid combined update / validation task, normal | 2.590 / 1.237 /23.151 | 3.146 /1.675 /32.301 |

GigaBoard beats prior RCB on many interactive and controlled tasks; Lightsquare and Chessground frequently use less work on pure UI lifecycle/externally controlled positions. Trusted drag Windows4x narrowly favors Chessground; verified animation settling favors Chessground. Eight-board isolated first-check completeness for RCB is 42/60 and 22/60 normal across Linux/Windows, 0/60 at 4x; do not rank incomplete isolated timing. GigaBoard and other six returned 60/60 each. Combined 8-board timing includes different validation costs, so no blanket "9–10x UI update" inference. Latest independent external suite expands actual DOM parity and includes cold readiness and memory; final marketing decision awaits that raw evidence.
