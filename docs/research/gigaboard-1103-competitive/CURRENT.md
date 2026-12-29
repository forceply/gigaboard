# GigaBoard 1.10.3 — current competitive qualification

[Immutable benchmark implementation](https://github.com/forceply/gigaboard/tree/e894d958651208b038368ab00dfa031e6a42fab8/research/competitive-1103) · [Hosted run 52601913185](https://github.com/forceply/gigaboard/actions/runs/52601913185) · [Published archive](https://www.npmjs.com/package/gigaboard/v/1.10.3)

Actual public npm archive SHA256 `92ce26aa55a6fc9216a68dba5c1cfddd9df407d734519be704736e538f374462`, npm SRI `sha512-qJB6C1BZDBrCa69rzHUpS1i+EKZmadF/A3rZkNrpEkRhFBv4kvn+rtz8IxZK/P018fJbUebjo9jeG84CNqZnGg==`. Source runtime f1b46dfe published tag uses exact GigaChess 0.10.1. Public isolated consumer lock, no workspace import. Two independent GitHub-hosted Linux x64 Chromium allocations, Intel Xeon 6975P-C forward and AMD EPYC 7763 reverse; Node24.22.3, React19.2.5. Each 44/44 expected, 0 unexpected, skipped or flaky. All seven rendered controlled positions, all seven cold start placements, actual interactive geometry verified. External renderer contracts differ, no headless-vs-React claim. Version/SPDX table and earlier feature evidence in [preliminary receipt](README.md).

## Matched native and throttled CPU tasks

Milliseconds, median across samples within each independently allocated host (not elapsed paint latency). Four values per row: Intel normal, Intel 4x simulated CPU slowdown, AMD normal, AMD 4x. Parenthesized values are p95. The controlled single-position task uses three full batches (120 positions each); interactive uses 17 moves; eight-board isolated uses 60 input sets after two frames, excludes explicit placement verification task cost. These are Chromium CDP task timings rather than display/input-to-photon latency, without OS-cache-cold or native WebView claims.

| Workload / library | Intel 1x | Intel 4x | AMD 1x | AMD 4x |
| --- | ---: | ---: | ---: | ---: |
| controlled task duration / position / gigaboard | 0.739 (0.803) | 2.578 (2.626) | 1.298 (1.371) | 4.595 (4.726) |
| controlled task duration / position / react-chessboard | 3.412 (3.523) | 11.827 (12.160) | 4.839 (4.958) | 21.421 (22.224) |
| controlled task duration / position / chessiro | 1.154 (1.313) | 4.340 (4.402) | 1.733 (1.863) | 5.977 (7.138) |
| controlled task duration / position / ultrachess | 1.312 (1.347) | 4.084 (4.278) | 2.114 (2.135) | 7.074 (8.042) |
| controlled task duration / position / chessground | 0.586 (0.625) | 1.547 (1.731) | 0.894 (0.904) | 2.924 (3.264) |
| controlled task duration / position / lightsquare | 0.643 (0.681) | 1.891 (1.960) | 0.826 (0.905) | 2.930 (2.975) |
| controlled task duration / position / cm-chessboard | 3.210 (3.281) | 10.771 (10.816) | 4.434 (4.498) | 17.030 (18.519) |
| api task duration / gigaboard | 2.462 (4.123) | 7.839 (14.221) | 2.679 (5.036) | 8.847 (18.715) |
| api task duration / react-chessboard | 5.892 (10.135) | 20.845 (36.096) | 7.862 (13.841) | 32.888 (56.609) |
| api task duration / chessground | 3.787 (6.441) | 12.839 (22.130) | 4.998 (8.227) | 20.412 (31.637) |
| trusted-drag task duration / gigaboard | 15.435 (19.001) | 46.731 (58.619) | 24.114 (25.363) | 73.885 (82.916) |
| trusted-drag task duration / react-chessboard | 35.976 (52.165) | 135.944 (195.123) | 50.248 (79.784) | 192.344 (319.123) |
| trusted-drag task duration / chessground | 14.819 (17.269) | 48.967 (63.469) | 20.028 (24.176) | 65.018 (89.299) |
| 8-board two-frame update task (excl. validation) / gigaboard | 1.530 (2.641) | 5.403 (9.550) | 2.921 (4.542) | 9.530 (15.388) |
| 8-board two-frame update task (excl. validation) / chessiro | 3.592 (4.577) | 12.058 (15.313) | 5.458 (6.882) | 21.622 (27.336) |
| 8-board two-frame update task (excl. validation) / ultrachess | 3.947 (5.402) | 14.884 (18.165) | 6.669 (8.431) | 29.538 (35.564) |
| 8-board two-frame update task (excl. validation) / chessground | 1.136 (1.648) | 3.566 (5.413) | 1.816 (2.711) | 5.929 (9.523) |
| 8-board two-frame update task (excl. validation) / lightsquare | 1.086 (1.630) | 3.323 (5.719) | 1.552 (2.249) | 6.213 (9.068) |
| 8-board two-frame update task (excl. validation) / cm-chessboard | 11.243 (27.940) | 47.937 (70.295) | 16.458 (30.512) | 79.424 (101.534) |
| 120ms animation task incl. validation / gigaboard | 3.523 (4.007) | 11.322 (13.100) | 5.313 (6.444) | 20.541 (24.253) |
| 120ms animation task incl. validation / react-chessboard | 8.702 (10.737) | 27.692 (36.676) | 13.151 (17.580) | 58.629 (79.666) |
| 120ms animation task incl. validation / chessground | 3.314 (3.816) | 10.142 (13.423) | 5.417 (6.209) | 20.112 (22.391) |
| 120ms animation verified settling / gigaboard | 145.700 (146.500) | 142.800 (145.800) | 145.800 (146.500) | 141.800 (145.200) |
| 120ms animation verified settling / react-chessboard | 146.600 (147.200) | 145.900 (147.900) | 145.200 (147.100) | 159.100 (162.500) |
| 120ms animation verified settling / chessground | 129.700 (130.400) | 128.200 (129.600) | 129.200 (129.600) | 126.900 (128.700) |

GigaBoard is the fastest of the four **tested React boards** in the complete controlled-position task on both hosts and both CPU rates, by median and p95. Median speedups against React Chessboard 3.728–4.661x, Chessiro 1.301–1.684x, UltraChess 1.539–1.775x; p95 speedups 3.616–4.703x, 1.359–1.676x, 1.557–1.702x. The two imperative boards Chessground and Lightsquare are consistently faster than GigaBoard on this pure controlled task. Legal moves through API use integrated GigaChess vs Chessground and React Chessboard with external chess.js1.4.0; GigaBoard leads those two by median and p95: respectively 1.538–2.307x and 2.393–3.717x median, 1.556–1.690x and 2.458–3.025x p95. No all-library legal-interaction ranking: only those three had the maintained comparable application path. Drag is faster than React Chessboard in all four median comparisons, 2.084–2.909x, but Chessground leads three of four median comparisons, GigaBoard leads one. In isolated eight-board task, GigaBoard beats Chessiro 1.869–2.348x and UltraChess 2.283–3.099x by median; both imperative leaders still beat GigaBoard. React Chessboard first two-frame check incomplete on Intel 59/60 and AMD20/60 normal, 0/60 each 4x; eventual placement still verified and combined raw timings retained but not ranked in isolated grid. Other six complete 60/60 each. The differences in explicit DOM verification cost are separately retained. Chessground verified animation settling faster than GigaBoard despite similar task time; no claim about skipped frames.

## Cold controlled ready and memory

Three fresh browser contexts per library on each host; no non-local requests for any of the seven. Readiness includes application navigation and verified rendered pieces, image decode separately; shared OS/server caches are not controlled. JS heap includes common harness/React as installed, not process RSS or exclusive library heap.

| Library | Intel ready median/p95 (ms) | AMD ready median/p95 (ms) | Intel/AMD heap median MiB | DOM nodes median |
| --- | ---: | ---: | ---: | ---: |
| gigaboard | 93.86/97.63 | 111.17/115.92 | 2.316/2.316 | 484 |
| react-chessboard | 73.66/77.04 | 106.03/108.93 | 2.996/2.995 | 555 |
| chessiro | 78.86/92.99 | 108.05/109.17 | 2.206/2.206 | 335 |
| ultrachess | 310.69/323.93 | 533.95/539.86 | 2.233/2.233 | 637 |
| chessground | 63.78/72.05 | 76.74/79.03 | 1.254/1.254 | 503 |
| lightsquare | 54.29/65.90 | 61.06/66.33 | 1.271/1.271 | 194 |
| cm-chessboard | 61.10/65.68 | 62.61/64.04 | 1.287/1.287 | 738 |

Current cold readiness and lifecycle mount/destroy do **not** establish superiority. GigaBoard uses ~23% less total measured JS heap than React Chessboard here, but ~84% more than Chessground, and near Chessiro/UltraChess. Marketing should focus on verified warm controlled and rules-backed moves, native Board96/Move2 and independently tested accessibility/audio semantics. No universal speed, native assistive tech, 120Hz or physical audio claims. GigaBoard MIT; scoped Chessground GPL-3.0-or-later; other tested UI package SPDX MIT. No legal conclusion.

## Auditable raw receipts

Forward and reverse directories contain exact workflow source, host, registry manifest/SRI, lock, and all raw Playwright attachments, plus generated summaries including every lifecycle, animation, interaction, controlled, grid, cold and p95 result. Hosted artifact IDs 18179304160 and 18179497367. No production code change.
