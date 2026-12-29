## Verified competitive benchmarks

Runner: win32 x64 — INTEL(R) XEON(R) PLATINUM 8573C; Node v22.24.0

| Scenario | CPU slowdown | Library | Samples | Median (ms) | p95 (ms) |
|---|---:|---|---:|---:|---:|
| 120ms animation task incl. validation | 1x | gigaboard | 34 | 4.783 | 5.420 |
| 120ms animation task incl. validation | 1x | chessground | 34 | 5.356 | 6.316 |
| 120ms animation task incl. validation | 1x | react-chessboard | 34 | 11.905 | 20.550 |
| 120ms animation task incl. validation | 4x | gigaboard | 34 | 23.022 | 26.735 |
| 120ms animation task incl. validation | 4x | chessground | 34 | 26.763 | 35.708 |
| 120ms animation task incl. validation | 4x | react-chessboard | 34 | 67.691 | 77.378 |
| 120ms animation verified settling | 1x | chessground | 34 | 127.000 | 128.000 |
| 120ms animation verified settling | 1x | gigaboard | 34 | 142.200 | 145.300 |
| 120ms animation verified settling | 1x | react-chessboard | 34 | 144.300 | 145.300 |
| 120ms animation verified settling | 4x | chessground | 34 | 124.800 | 139.900 |
| 120ms animation verified settling | 4x | gigaboard | 34 | 140.300 | 143.200 |
| 120ms animation verified settling | 4x | react-chessboard | 34 | 161.300 | 176.600 |
| 8-board grid task duration / update | 1x | lightsquare | 3 | 1.580 | 1.586 |
| 8-board grid task duration / update | 1x | chessground | 3 | 1.675 | 1.681 |
| 8-board grid task duration / update | 1x | gigaboard | 3 | 3.146 | 3.524 |
| 8-board grid task duration / update | 1x | chessiro | 3 | 6.365 | 6.966 |
| 8-board grid task duration / update | 1x | ultrachess | 3 | 7.106 | 7.463 |
| 8-board grid task duration / update | 1x | cm-chessboard | 3 | 19.169 | 20.027 |
| 8-board grid task duration / update | 1x | react-chessboard | 3 | 32.301 | 33.350 |
| 8-board grid task duration / update | 4x | lightsquare | 3 | 7.801 | 7.949 |
| 8-board grid task duration / update | 4x | chessground | 3 | 8.930 | 10.397 |
| 8-board grid task duration / update | 4x | gigaboard | 3 | 14.877 | 16.088 |
| 8-board grid task duration / update | 4x | chessiro | 3 | 32.667 | 34.258 |
| 8-board grid task duration / update | 4x | ultrachess | 3 | 39.453 | 39.479 |
| 8-board grid task duration / update | 4x | cm-chessboard | 3 | 110.275 | 112.170 |
| 8-board grid task duration / update | 4x | react-chessboard | 3 | 338.588 | 340.386 |
| 8-board two-frame update + validation task | 1x | lightsquare | 60 | 2.180 | 2.912 |
| 8-board two-frame update + validation task | 1x | chessground | 60 | 2.267 | 2.918 |
| 8-board two-frame update + validation task | 1x | gigaboard | 60 | 3.569 | 4.918 |
| 8-board two-frame update + validation task | 1x | chessiro | 60 | 6.727 | 7.907 |
| 8-board two-frame update + validation task | 1x | ultrachess | 60 | 7.547 | 8.737 |
| 8-board two-frame update + validation task | 1x | cm-chessboard | 60 | 16.114 | 34.463 |
| 8-board two-frame update + validation task | 4x | lightsquare | 60 | 10.215 | 15.481 |
| 8-board two-frame update + validation task | 4x | chessground | 60 | 11.845 | 16.226 |
| 8-board two-frame update + validation task | 4x | gigaboard | 60 | 17.464 | 23.452 |
| 8-board two-frame update + validation task | 4x | chessiro | 60 | 35.650 | 43.614 |
| 8-board two-frame update + validation task | 4x | ultrachess | 60 | 44.910 | 50.749 |
| 8-board two-frame update + validation task | 4x | cm-chessboard | 60 | 103.599 | 141.159 |
| 8-board two-frame update task (excl. validation) | 1x | lightsquare | 60 | 1.673 | 2.305 |
| 8-board two-frame update task (excl. validation) | 1x | chessground | 60 | 1.800 | 2.451 |
| 8-board two-frame update task (excl. validation) | 1x | gigaboard | 60 | 2.559 | 3.987 |
| 8-board two-frame update task (excl. validation) | 1x | chessiro | 60 | 5.561 | 6.813 |
| 8-board two-frame update task (excl. validation) | 1x | ultrachess | 60 | 7.168 | 8.356 |
| 8-board two-frame update task (excl. validation) | 1x | cm-chessboard | 60 | 15.707 | 34.042 |
| 8-board two-frame update task (excl. validation) | 4x | lightsquare | 60 | 8.176 | 13.488 |
| 8-board two-frame update task (excl. validation) | 4x | chessground | 60 | 9.325 | 13.070 |
| 8-board two-frame update task (excl. validation) | 4x | gigaboard | 60 | 12.676 | 18.775 |
| 8-board two-frame update task (excl. validation) | 4x | chessiro | 60 | 29.927 | 36.394 |
| 8-board two-frame update task (excl. validation) | 4x | ultrachess | 60 | 42.973 | 48.609 |
| 8-board two-frame update task (excl. validation) | 4x | cm-chessboard | 60 | 101.546 | 129.486 |
| 8-board validation task (separate diagnostic) | 1x | ultrachess | 60 | 0.391 | 0.451 |
| 8-board validation task (separate diagnostic) | 1x | cm-chessboard | 60 | 0.399 | 0.451 |
| 8-board validation task (separate diagnostic) | 1x | chessground | 60 | 0.464 | 0.622 |
| 8-board validation task (separate diagnostic) | 1x | lightsquare | 60 | 0.469 | 0.680 |
| 8-board validation task (separate diagnostic) | 1x | gigaboard | 60 | 0.961 | 1.032 |
| 8-board validation task (separate diagnostic) | 1x | chessiro | 60 | 1.114 | 1.216 |
| 8-board validation task (separate diagnostic) | 4x | ultrachess | 60 | 1.970 | 2.359 |
| 8-board validation task (separate diagnostic) | 4x | lightsquare | 60 | 1.991 | 2.773 |
| 8-board validation task (separate diagnostic) | 4x | cm-chessboard | 60 | 2.127 | 13.916 |
| 8-board validation task (separate diagnostic) | 4x | chessground | 60 | 2.380 | 3.664 |
| 8-board validation task (separate diagnostic) | 4x | gigaboard | 60 | 4.551 | 5.605 |
| 8-board validation task (separate diagnostic) | 4x | chessiro | 60 | 5.591 | 8.029 |
| api task duration | 1x | gigaboard | 17 | 3.147 | 6.910 |
| api task duration | 1x | chessground | 17 | 5.082 | 7.805 |
| api task duration | 1x | react-chessboard | 17 | 7.170 | 13.999 |
| api task duration | 4x | gigaboard | 17 | 15.980 | 29.756 |
| api task duration | 4x | chessground | 17 | 25.727 | 40.101 |
| api task duration | 4x | react-chessboard | 17 | 42.592 | 82.074 |
| controlled API completion | 1x | chessground | 120 | 0.000 | 0.100 |
| controlled API completion | 1x | lightsquare | 120 | 0.100 | 0.200 |
| controlled API completion | 1x | gigaboard | 120 | 0.400 | 0.500 |
| controlled API completion | 1x | chessiro | 120 | 0.600 | 0.800 |
| controlled API completion | 1x | ultrachess | 120 | 0.700 | 0.800 |
| controlled API completion | 1x | react-chessboard | 120 | 1.400 | 1.700 |
| controlled API completion | 1x | cm-chessboard | 120 | 34.100 | 35.100 |
| controlled API completion | 4x | chessground | 120 | 0.200 | 0.300 |
| controlled API completion | 4x | lightsquare | 120 | 0.500 | 0.700 |
| controlled API completion | 4x | gigaboard | 120 | 1.900 | 2.600 |
| controlled API completion | 4x | chessiro | 120 | 3.400 | 4.500 |
| controlled API completion | 4x | ultrachess | 120 | 3.400 | 4.200 |
| controlled API completion | 4x | react-chessboard | 120 | 6.900 | 9.200 |
| controlled API completion | 4x | cm-chessboard | 120 | 36.100 | 37.400 |
| controlled task duration / position | 1x | lightsquare | 3 | 0.711 | 0.722 |
| controlled task duration / position | 1x | chessground | 3 | 0.791 | 0.792 |
| controlled task duration / position | 1x | gigaboard | 3 | 1.232 | 1.297 |
| controlled task duration / position | 1x | chessiro | 3 | 1.938 | 1.973 |
| controlled task duration / position | 1x | ultrachess | 3 | 2.192 | 2.301 |
| controlled task duration / position | 1x | cm-chessboard | 3 | 4.257 | 4.540 |
| controlled task duration / position | 1x | react-chessboard | 3 | 4.626 | 4.814 |
| controlled task duration / position | 4x | lightsquare | 3 | 3.561 | 3.750 |
| controlled task duration / position | 4x | chessground | 3 | 3.998 | 4.195 |
| controlled task duration / position | 4x | gigaboard | 3 | 6.604 | 6.621 |
| controlled task duration / position | 4x | chessiro | 3 | 10.578 | 10.719 |
| controlled task duration / position | 4x | ultrachess | 3 | 11.563 | 11.738 |
| controlled task duration / position | 4x | cm-chessboard | 3 | 21.664 | 22.261 |
| controlled task duration / position | 4x | react-chessboard | 3 | 24.334 | 24.340 |
| lifecycle destroy task duration | 1x | chessground | 5 | 0.664 | 0.974 |
| lifecycle destroy task duration | 1x | lightsquare | 5 | 1.039 | 1.445 |
| lifecycle destroy task duration | 1x | cm-chessboard | 5 | 1.159 | 1.547 |
| lifecycle destroy task duration | 1x | chessiro | 5 | 1.433 | 2.401 |
| lifecycle destroy task duration | 1x | gigaboard | 5 | 1.571 | 2.460 |
| lifecycle destroy task duration | 1x | ultrachess | 5 | 1.685 | 2.844 |
| lifecycle destroy task duration | 1x | react-chessboard | 5 | 2.191 | 3.758 |
| lifecycle idle task duration | 1x | react-chessboard | 5 | 0.124 | 0.566 |
| lifecycle idle task duration | 1x | chessiro | 5 | 0.126 | 0.367 |
| lifecycle idle task duration | 1x | lightsquare | 5 | 0.130 | 0.264 |
| lifecycle idle task duration | 1x | cm-chessboard | 5 | 0.132 | 0.304 |
| lifecycle idle task duration | 1x | gigaboard | 5 | 0.140 | 0.234 |
| lifecycle idle task duration | 1x | chessground | 5 | 0.143 | 0.334 |
| lifecycle idle task duration | 1x | ultrachess | 5 | 0.145 | 14.183 |
| lifecycle mount task duration | 1x | chessground | 5 | 3.636 | 4.391 |
| lifecycle mount task duration | 1x | lightsquare | 5 | 3.998 | 4.936 |
| lifecycle mount task duration | 1x | cm-chessboard | 5 | 4.889 | 5.659 |
| lifecycle mount task duration | 1x | chessiro | 5 | 7.146 | 9.530 |
| lifecycle mount task duration | 1x | gigaboard | 5 | 7.738 | 8.964 |
| lifecycle mount task duration | 1x | ultrachess | 5 | 12.303 | 15.522 |
| lifecycle mount task duration | 1x | react-chessboard | 5 | 12.363 | 15.717 |
| lifecycle resize task duration | 1x | react-chessboard | 5 | 2.796 | 3.035 |
| lifecycle resize task duration | 1x | gigaboard | 5 | 2.966 | 3.482 |
| lifecycle resize task duration | 1x | chessground | 5 | 3.127 | 4.128 |
| lifecycle resize task duration | 1x | lightsquare | 5 | 3.352 | 6.151 |
| lifecycle resize task duration | 1x | chessiro | 5 | 3.638 | 4.128 |
| lifecycle resize task duration | 1x | cm-chessboard | 5 | 5.113 | 7.517 |
| lifecycle resize task duration | 1x | ultrachess | 5 | 7.368 | 7.521 |
| trusted-drag task duration | 1x | gigaboard | 17 | 19.523 | 24.276 |
| trusted-drag task duration | 1x | chessground | 17 | 21.370 | 24.777 |
| trusted-drag task duration | 1x | react-chessboard | 17 | 47.650 | 71.747 |
| trusted-drag task duration | 4x | chessground | 17 | 99.532 | 128.548 |
| trusted-drag task duration | 4x | gigaboard | 17 | 101.397 | 129.133 |
| trusted-drag task duration | 4x | react-chessboard | 17 | 274.998 | 387.699 |

Isolated grid completion: gigaboard 1x — 60/60 positions verified at first check.
Isolated grid completion: gigaboard 4x — 60/60 positions verified at first check.
Isolated grid completion: chessground 1x — 60/60 positions verified at first check.
Isolated grid completion: chessground 4x — 60/60 positions verified at first check.
Isolated grid completion: react-chessboard 1x — 22/60 positions verified at first check.
Isolated grid completion: react-chessboard 4x — 0/60 positions verified at first check.
Isolated grid completion: lightsquare 1x — 60/60 positions verified at first check.
Isolated grid completion: lightsquare 4x — 60/60 positions verified at first check.
Isolated grid completion: cm-chessboard 1x — 60/60 positions verified at first check.
Isolated grid completion: cm-chessboard 4x — 60/60 positions verified at first check.
Isolated grid completion: chessiro 1x — 60/60 positions verified at first check.
Isolated grid completion: chessiro 4x — 60/60 positions verified at first check.
Isolated grid completion: ultrachess 1x — 60/60 positions verified at first check.
Isolated grid completion: ultrachess 4x — 60/60 positions verified at first check.

Isolated grid task timings exclude the explicit placement read from the update interval. Validation can itself force layout; report its task cost separately and retain the combined result. Two frames are not a direct presentation-latency measurement. The adapters' verification methods differ. Incomplete first-check workloads are not ranked.

Compare only within the same scenario, CPU slowdown and runner. API completion is not paint latency. Missing or failed workloads are not ranked. Headless Chromium results do not establish native WebView or 120 Hz performance.
