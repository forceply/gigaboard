## Verified competitive benchmarks

Runner: linux x64 — Intel(R) Xeon(R) 6975P-C; Node v24.22.3

| Scenario | CPU slowdown | Library | Samples | Median (ms) | p95 (ms) |
|---|---:|---|---:|---:|---:|
| 120ms animation task incl. validation | 1x | chessground | 34 | 3.314 | 3.816 |
| 120ms animation task incl. validation | 1x | gigaboard | 34 | 3.523 | 4.007 |
| 120ms animation task incl. validation | 1x | react-chessboard | 34 | 8.702 | 10.737 |
| 120ms animation task incl. validation | 4x | chessground | 34 | 10.142 | 13.423 |
| 120ms animation task incl. validation | 4x | gigaboard | 34 | 11.322 | 13.100 |
| 120ms animation task incl. validation | 4x | react-chessboard | 34 | 27.692 | 36.676 |
| 120ms animation verified settling | 1x | chessground | 34 | 129.700 | 130.400 |
| 120ms animation verified settling | 1x | gigaboard | 34 | 145.700 | 146.500 |
| 120ms animation verified settling | 1x | react-chessboard | 34 | 146.600 | 147.200 |
| 120ms animation verified settling | 4x | chessground | 34 | 128.200 | 129.600 |
| 120ms animation verified settling | 4x | gigaboard | 34 | 142.800 | 145.800 |
| 120ms animation verified settling | 4x | react-chessboard | 34 | 145.900 | 147.900 |
| 8-board grid task duration / update | 1x | lightsquare | 3 | 1.547 | 1.649 |
| 8-board grid task duration / update | 1x | chessground | 3 | 1.555 | 1.570 |
| 8-board grid task duration / update | 1x | gigaboard | 3 | 2.288 | 2.622 |
| 8-board grid task duration / update | 1x | chessiro | 3 | 4.548 | 4.758 |
| 8-board grid task duration / update | 1x | ultrachess | 3 | 4.797 | 5.206 |
| 8-board grid task duration / update | 1x | cm-chessboard | 3 | 14.288 | 14.356 |
| 8-board grid task duration / update | 1x | react-chessboard | 3 | 22.047 | 22.781 |
| 8-board grid task duration / update | 4x | chessground | 3 | 4.898 | 5.443 |
| 8-board grid task duration / update | 4x | lightsquare | 3 | 5.148 | 5.674 |
| 8-board grid task duration / update | 4x | gigaboard | 3 | 8.411 | 8.432 |
| 8-board grid task duration / update | 4x | chessiro | 3 | 13.556 | 14.049 |
| 8-board grid task duration / update | 4x | ultrachess | 3 | 18.090 | 18.511 |
| 8-board grid task duration / update | 4x | cm-chessboard | 3 | 61.018 | 61.158 |
| 8-board grid task duration / update | 4x | react-chessboard | 3 | 164.581 | 171.837 |
| 8-board two-frame update + validation task | 1x | chessground | 60 | 1.798 | 2.302 |
| 8-board two-frame update + validation task | 1x | lightsquare | 60 | 1.831 | 2.330 |
| 8-board two-frame update + validation task | 1x | gigaboard | 60 | 2.119 | 3.268 |
| 8-board two-frame update + validation task | 1x | chessiro | 60 | 4.371 | 5.488 |
| 8-board two-frame update + validation task | 1x | ultrachess | 60 | 4.614 | 6.035 |
| 8-board two-frame update + validation task | 1x | cm-chessboard | 60 | 12.021 | 28.680 |
| 8-board two-frame update + validation task | 4x | chessground | 60 | 5.668 | 8.739 |
| 8-board two-frame update + validation task | 4x | lightsquare | 60 | 5.780 | 8.129 |
| 8-board two-frame update + validation task | 4x | gigaboard | 60 | 7.542 | 12.063 |
| 8-board two-frame update + validation task | 4x | chessiro | 60 | 14.854 | 18.375 |
| 8-board two-frame update + validation task | 4x | ultrachess | 60 | 17.147 | 21.019 |
| 8-board two-frame update + validation task | 4x | cm-chessboard | 60 | 51.243 | 81.563 |
| 8-board two-frame update task (excl. validation) | 1x | lightsquare | 60 | 1.086 | 1.630 |
| 8-board two-frame update task (excl. validation) | 1x | chessground | 60 | 1.136 | 1.648 |
| 8-board two-frame update task (excl. validation) | 1x | gigaboard | 60 | 1.530 | 2.641 |
| 8-board two-frame update task (excl. validation) | 1x | chessiro | 60 | 3.592 | 4.577 |
| 8-board two-frame update task (excl. validation) | 1x | ultrachess | 60 | 3.947 | 5.402 |
| 8-board two-frame update task (excl. validation) | 1x | cm-chessboard | 60 | 11.243 | 27.940 |
| 8-board two-frame update task (excl. validation) | 4x | lightsquare | 60 | 3.323 | 5.719 |
| 8-board two-frame update task (excl. validation) | 4x | chessground | 60 | 3.566 | 5.413 |
| 8-board two-frame update task (excl. validation) | 4x | gigaboard | 60 | 5.403 | 9.550 |
| 8-board two-frame update task (excl. validation) | 4x | chessiro | 60 | 12.058 | 15.313 |
| 8-board two-frame update task (excl. validation) | 4x | ultrachess | 60 | 14.884 | 18.165 |
| 8-board two-frame update task (excl. validation) | 4x | cm-chessboard | 60 | 47.937 | 70.295 |
| 8-board validation task (separate diagnostic) | 1x | gigaboard | 60 | 0.590 | 0.660 |
| 8-board validation task (separate diagnostic) | 1x | ultrachess | 60 | 0.620 | 0.862 |
| 8-board validation task (separate diagnostic) | 1x | chessground | 60 | 0.637 | 0.784 |
| 8-board validation task (separate diagnostic) | 1x | lightsquare | 60 | 0.714 | 1.077 |
| 8-board validation task (separate diagnostic) | 1x | cm-chessboard | 60 | 0.770 | 1.058 |
| 8-board validation task (separate diagnostic) | 1x | chessiro | 60 | 0.814 | 0.937 |
| 8-board validation task (separate diagnostic) | 4x | gigaboard | 60 | 2.018 | 3.072 |
| 8-board validation task (separate diagnostic) | 4x | chessground | 60 | 2.037 | 3.377 |
| 8-board validation task (separate diagnostic) | 4x | ultrachess | 60 | 2.186 | 3.025 |
| 8-board validation task (separate diagnostic) | 4x | lightsquare | 60 | 2.211 | 3.190 |
| 8-board validation task (separate diagnostic) | 4x | chessiro | 60 | 2.676 | 3.499 |
| 8-board validation task (separate diagnostic) | 4x | cm-chessboard | 60 | 2.689 | 14.309 |
| api task duration | 1x | gigaboard | 17 | 2.462 | 4.123 |
| api task duration | 1x | chessground | 17 | 3.787 | 6.441 |
| api task duration | 1x | react-chessboard | 17 | 5.892 | 10.135 |
| api task duration | 4x | gigaboard | 17 | 7.839 | 14.221 |
| api task duration | 4x | chessground | 17 | 12.839 | 22.130 |
| api task duration | 4x | react-chessboard | 17 | 20.845 | 36.096 |
| controlled API completion | 1x | chessground | 120 | 0.000 | 0.100 |
| controlled API completion | 1x | lightsquare | 120 | 0.100 | 0.200 |
| controlled API completion | 1x | gigaboard | 120 | 0.200 | 0.400 |
| controlled API completion | 1x | chessiro | 120 | 0.400 | 0.500 |
| controlled API completion | 1x | ultrachess | 120 | 0.400 | 0.500 |
| controlled API completion | 1x | react-chessboard | 120 | 1.000 | 1.300 |
| controlled API completion | 1x | cm-chessboard | 120 | 33.600 | 33.800 |
| controlled API completion | 4x | chessground | 120 | 0.000 | 0.300 |
| controlled API completion | 4x | lightsquare | 120 | 0.100 | 0.700 |
| controlled API completion | 4x | gigaboard | 120 | 0.900 | 1.300 |
| controlled API completion | 4x | ultrachess | 120 | 1.200 | 1.600 |
| controlled API completion | 4x | chessiro | 120 | 1.600 | 2.100 |
| controlled API completion | 4x | react-chessboard | 120 | 3.600 | 4.600 |
| controlled API completion | 4x | cm-chessboard | 120 | 34.200 | 35.000 |
| controlled task duration / position | 1x | chessground | 3 | 0.586 | 0.625 |
| controlled task duration / position | 1x | lightsquare | 3 | 0.643 | 0.681 |
| controlled task duration / position | 1x | gigaboard | 3 | 0.739 | 0.803 |
| controlled task duration / position | 1x | chessiro | 3 | 1.154 | 1.313 |
| controlled task duration / position | 1x | ultrachess | 3 | 1.312 | 1.347 |
| controlled task duration / position | 1x | cm-chessboard | 3 | 3.210 | 3.281 |
| controlled task duration / position | 1x | react-chessboard | 3 | 3.412 | 3.523 |
| controlled task duration / position | 4x | chessground | 3 | 1.547 | 1.731 |
| controlled task duration / position | 4x | lightsquare | 3 | 1.891 | 1.960 |
| controlled task duration / position | 4x | gigaboard | 3 | 2.578 | 2.626 |
| controlled task duration / position | 4x | ultrachess | 3 | 4.084 | 4.278 |
| controlled task duration / position | 4x | chessiro | 3 | 4.340 | 4.402 |
| controlled task duration / position | 4x | cm-chessboard | 3 | 10.771 | 10.816 |
| controlled task duration / position | 4x | react-chessboard | 3 | 11.827 | 12.160 |
| lifecycle destroy task duration | 1x | chessground | 5 | 0.396 | 0.589 |
| lifecycle destroy task duration | 1x | lightsquare | 5 | 0.739 | 0.884 |
| lifecycle destroy task duration | 1x | cm-chessboard | 5 | 0.765 | 1.063 |
| lifecycle destroy task duration | 1x | gigaboard | 5 | 1.159 | 1.769 |
| lifecycle destroy task duration | 1x | chessiro | 5 | 1.216 | 1.912 |
| lifecycle destroy task duration | 1x | ultrachess | 5 | 1.244 | 2.173 |
| lifecycle destroy task duration | 1x | react-chessboard | 5 | 1.652 | 2.963 |
| lifecycle idle task duration | 1x | chessground | 5 | 0.088 | 0.250 |
| lifecycle idle task duration | 1x | react-chessboard | 5 | 0.089 | 0.201 |
| lifecycle idle task duration | 1x | ultrachess | 5 | 0.095 | 0.113 |
| lifecycle idle task duration | 1x | cm-chessboard | 5 | 0.097 | 0.239 |
| lifecycle idle task duration | 1x | gigaboard | 5 | 0.098 | 0.251 |
| lifecycle idle task duration | 1x | lightsquare | 5 | 0.103 | 0.270 |
| lifecycle idle task duration | 1x | chessiro | 5 | 0.110 | 0.273 |
| lifecycle mount task duration | 1x | chessground | 5 | 2.679 | 2.783 |
| lifecycle mount task duration | 1x | lightsquare | 5 | 2.792 | 2.911 |
| lifecycle mount task duration | 1x | cm-chessboard | 5 | 3.673 | 4.033 |
| lifecycle mount task duration | 1x | chessiro | 5 | 5.481 | 11.260 |
| lifecycle mount task duration | 1x | gigaboard | 5 | 5.759 | 6.770 |
| lifecycle mount task duration | 1x | react-chessboard | 5 | 8.688 | 10.883 |
| lifecycle mount task duration | 1x | ultrachess | 5 | 8.982 | 10.560 |
| lifecycle resize task duration | 1x | react-chessboard | 5 | 2.297 | 2.553 |
| lifecycle resize task duration | 1x | chessground | 5 | 2.392 | 2.717 |
| lifecycle resize task duration | 1x | gigaboard | 5 | 2.425 | 2.680 |
| lifecycle resize task duration | 1x | lightsquare | 5 | 2.748 | 3.576 |
| lifecycle resize task duration | 1x | chessiro | 5 | 2.935 | 3.241 |
| lifecycle resize task duration | 1x | cm-chessboard | 5 | 4.429 | 5.173 |
| lifecycle resize task duration | 1x | ultrachess | 5 | 6.182 | 6.434 |
| trusted-drag task duration | 1x | chessground | 17 | 14.819 | 17.269 |
| trusted-drag task duration | 1x | gigaboard | 17 | 15.435 | 19.001 |
| trusted-drag task duration | 1x | react-chessboard | 17 | 35.976 | 52.165 |
| trusted-drag task duration | 4x | gigaboard | 17 | 46.731 | 58.619 |
| trusted-drag task duration | 4x | chessground | 17 | 48.967 | 63.469 |
| trusted-drag task duration | 4x | react-chessboard | 17 | 135.944 | 195.123 |

### Cold controlled ready and memory (fresh contexts)

| Library | Verification | Ready median (ms) | Ready p95 (ms) | Assets ready median (ms) | JS heap median (MiB) | DOM nodes median |
|---|---|---:|---:|---:|---:|---:|
| gigaboard | rendered | 93.863 | 97.633 | 98.468 | 2.316 | 484 |
| chessground | rendered | 63.782 | 72.046 | 68.031 | 1.254 | 503 |
| react-chessboard | rendered | 73.665 | 77.038 | 77.858 | 2.996 | 555 |
| lightsquare | rendered | 54.289 | 65.898 | 58.425 | 1.271 | 194 |
| cm-chessboard | rendered | 61.104 | 65.676 | 65.495 | 1.287 | 738 |
| chessiro | rendered | 78.858 | 92.989 | 82.805 | 2.206 | 335 |
| ultrachess | rendered | 310.693 | 323.926 | 315.023 | 2.233 | 637 |

Isolated grid completion: gigaboard 1x — 60/60 positions verified at first check.
Isolated grid completion: gigaboard 4x — 60/60 positions verified at first check.
Isolated grid completion: chessground 1x — 60/60 positions verified at first check.
Isolated grid completion: chessground 4x — 60/60 positions verified at first check.
Isolated grid completion: react-chessboard 1x — 59/60 positions verified at first check.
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
