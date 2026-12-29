## Verified competitive benchmarks

Runner: linux x64 — INTEL(R) XEON(R) PLATINUM 8573C; Node v22.23.5

| Scenario | CPU slowdown | Library | Samples | Median (ms) | p95 (ms) |
|---|---:|---|---:|---:|---:|
| 120ms animation task incl. validation | 1x | gigaboard | 34 | 3.787 | 4.404 |
| 120ms animation task incl. validation | 1x | chessground | 34 | 3.890 | 4.461 |
| 120ms animation task incl. validation | 1x | react-chessboard | 34 | 9.767 | 11.290 |
| 120ms animation task incl. validation | 4x | gigaboard | 34 | 13.490 | 23.457 |
| 120ms animation task incl. validation | 4x | chessground | 34 | 13.791 | 19.022 |
| 120ms animation task incl. validation | 4x | react-chessboard | 34 | 39.323 | 48.876 |
| 120ms animation verified settling | 1x | chessground | 34 | 128.900 | 129.500 |
| 120ms animation verified settling | 1x | gigaboard | 34 | 141.500 | 145.800 |
| 120ms animation verified settling | 1x | react-chessboard | 34 | 145.700 | 146.500 |
| 120ms animation verified settling | 4x | chessground | 34 | 126.200 | 127.800 |
| 120ms animation verified settling | 4x | gigaboard | 34 | 140.900 | 144.600 |
| 120ms animation verified settling | 4x | react-chessboard | 34 | 146.100 | 160.700 |
| 8-board grid task duration / update | 1x | lightsquare | 3 | 1.184 | 1.205 |
| 8-board grid task duration / update | 1x | chessground | 3 | 1.237 | 1.267 |
| 8-board grid task duration / update | 1x | gigaboard | 3 | 2.590 | 2.924 |
| 8-board grid task duration / update | 1x | chessiro | 3 | 5.032 | 5.558 |
| 8-board grid task duration / update | 1x | ultrachess | 3 | 5.850 | 6.123 |
| 8-board grid task duration / update | 1x | cm-chessboard | 3 | 16.166 | 16.376 |
| 8-board grid task duration / update | 1x | react-chessboard | 3 | 23.151 | 26.628 |
| 8-board grid task duration / update | 4x | lightsquare | 3 | 3.583 | 3.978 |
| 8-board grid task duration / update | 4x | chessground | 3 | 4.707 | 5.432 |
| 8-board grid task duration / update | 4x | gigaboard | 3 | 8.875 | 9.507 |
| 8-board grid task duration / update | 4x | chessiro | 3 | 18.545 | 18.863 |
| 8-board grid task duration / update | 4x | ultrachess | 3 | 20.653 | 21.450 |
| 8-board grid task duration / update | 4x | cm-chessboard | 3 | 67.395 | 69.781 |
| 8-board grid task duration / update | 4x | react-chessboard | 3 | 190.332 | 194.736 |
| 8-board two-frame update + validation task | 1x | lightsquare | 60 | 1.581 | 2.175 |
| 8-board two-frame update + validation task | 1x | chessground | 60 | 1.757 | 2.435 |
| 8-board two-frame update + validation task | 1x | gigaboard | 60 | 2.873 | 4.173 |
| 8-board two-frame update + validation task | 1x | chessiro | 60 | 5.218 | 6.730 |
| 8-board two-frame update + validation task | 1x | ultrachess | 60 | 6.153 | 7.550 |
| 8-board two-frame update + validation task | 1x | cm-chessboard | 60 | 13.768 | 30.528 |
| 8-board two-frame update + validation task | 4x | lightsquare | 60 | 4.796 | 7.318 |
| 8-board two-frame update + validation task | 4x | chessground | 60 | 5.252 | 8.265 |
| 8-board two-frame update + validation task | 4x | gigaboard | 60 | 9.399 | 13.865 |
| 8-board two-frame update + validation task | 4x | chessiro | 60 | 19.362 | 24.395 |
| 8-board two-frame update + validation task | 4x | ultrachess | 60 | 23.889 | 27.459 |
| 8-board two-frame update + validation task | 4x | cm-chessboard | 60 | 57.444 | 87.257 |
| 8-board two-frame update task (excl. validation) | 1x | lightsquare | 60 | 1.215 | 1.820 |
| 8-board two-frame update task (excl. validation) | 1x | chessground | 60 | 1.386 | 2.064 |
| 8-board two-frame update task (excl. validation) | 1x | gigaboard | 60 | 2.042 | 3.129 |
| 8-board two-frame update task (excl. validation) | 1x | chessiro | 60 | 4.361 | 5.792 |
| 8-board two-frame update task (excl. validation) | 1x | ultrachess | 60 | 5.844 | 7.223 |
| 8-board two-frame update task (excl. validation) | 1x | cm-chessboard | 60 | 13.429 | 30.192 |
| 8-board two-frame update task (excl. validation) | 4x | lightsquare | 60 | 3.929 | 6.416 |
| 8-board two-frame update task (excl. validation) | 4x | chessground | 60 | 4.143 | 6.929 |
| 8-board two-frame update task (excl. validation) | 4x | gigaboard | 60 | 6.657 | 11.127 |
| 8-board two-frame update task (excl. validation) | 4x | chessiro | 60 | 16.127 | 21.220 |
| 8-board two-frame update task (excl. validation) | 4x | ultrachess | 60 | 22.847 | 26.413 |
| 8-board two-frame update task (excl. validation) | 4x | cm-chessboard | 60 | 56.411 | 80.082 |
| 8-board validation task (separate diagnostic) | 1x | ultrachess | 60 | 0.302 | 0.357 |
| 8-board validation task (separate diagnostic) | 1x | cm-chessboard | 60 | 0.330 | 0.379 |
| 8-board validation task (separate diagnostic) | 1x | lightsquare | 60 | 0.348 | 0.582 |
| 8-board validation task (separate diagnostic) | 1x | chessground | 60 | 0.355 | 0.411 |
| 8-board validation task (separate diagnostic) | 1x | gigaboard | 60 | 0.798 | 0.959 |
| 8-board validation task (separate diagnostic) | 1x | chessiro | 60 | 0.843 | 0.936 |
| 8-board validation task (separate diagnostic) | 4x | lightsquare | 60 | 0.862 | 1.364 |
| 8-board validation task (separate diagnostic) | 4x | ultrachess | 60 | 0.908 | 1.469 |
| 8-board validation task (separate diagnostic) | 4x | chessground | 60 | 1.028 | 1.611 |
| 8-board validation task (separate diagnostic) | 4x | cm-chessboard | 60 | 1.210 | 13.052 |
| 8-board validation task (separate diagnostic) | 4x | gigaboard | 60 | 2.632 | 3.305 |
| 8-board validation task (separate diagnostic) | 4x | chessiro | 60 | 3.038 | 3.811 |
| api task duration | 1x | gigaboard | 17 | 2.530 | 5.649 |
| api task duration | 1x | chessground | 17 | 4.594 | 7.928 |
| api task duration | 1x | react-chessboard | 17 | 6.726 | 12.666 |
| api task duration | 4x | gigaboard | 17 | 8.020 | 17.934 |
| api task duration | 4x | chessground | 17 | 14.922 | 24.665 |
| api task duration | 4x | react-chessboard | 17 | 23.707 | 48.583 |
| controlled API completion | 1x | chessground | 120 | 0.000 | 0.100 |
| controlled API completion | 1x | lightsquare | 120 | 0.100 | 0.200 |
| controlled API completion | 1x | gigaboard | 120 | 0.300 | 0.400 |
| controlled API completion | 1x | chessiro | 120 | 0.500 | 0.700 |
| controlled API completion | 1x | ultrachess | 120 | 0.500 | 0.600 |
| controlled API completion | 1x | react-chessboard | 120 | 1.100 | 1.400 |
| controlled API completion | 1x | cm-chessboard | 120 | 33.700 | 34.000 |
| controlled API completion | 4x | chessground | 120 | 0.000 | 0.200 |
| controlled API completion | 4x | lightsquare | 120 | 0.100 | 0.500 |
| controlled API completion | 4x | gigaboard | 120 | 1.000 | 1.600 |
| controlled API completion | 4x | ultrachess | 120 | 1.600 | 2.200 |
| controlled API completion | 4x | chessiro | 120 | 1.700 | 2.200 |
| controlled API completion | 4x | react-chessboard | 120 | 4.000 | 4.800 |
| controlled API completion | 4x | cm-chessboard | 120 | 34.800 | 35.400 |
| controlled task duration / position | 1x | lightsquare | 3 | 0.493 | 0.505 |
| controlled task duration / position | 1x | chessground | 3 | 0.500 | 0.508 |
| controlled task duration / position | 1x | gigaboard | 3 | 0.937 | 1.061 |
| controlled task duration / position | 1x | chessiro | 3 | 1.349 | 1.485 |
| controlled task duration / position | 1x | ultrachess | 3 | 1.552 | 1.552 |
| controlled task duration / position | 1x | cm-chessboard | 3 | 3.378 | 3.747 |
| controlled task duration / position | 1x | react-chessboard | 3 | 3.753 | 3.870 |
| controlled task duration / position | 4x | chessground | 3 | 1.554 | 1.567 |
| controlled task duration / position | 4x | lightsquare | 3 | 1.559 | 1.576 |
| controlled task duration / position | 4x | gigaboard | 3 | 3.080 | 3.129 |
| controlled task duration / position | 4x | chessiro | 3 | 4.717 | 5.111 |
| controlled task duration / position | 4x | ultrachess | 3 | 5.690 | 6.060 |
| controlled task duration / position | 4x | cm-chessboard | 3 | 12.586 | 12.805 |
| controlled task duration / position | 4x | react-chessboard | 3 | 13.097 | 13.555 |
| lifecycle destroy task duration | 1x | chessground | 5 | 0.465 | 0.815 |
| lifecycle destroy task duration | 1x | cm-chessboard | 5 | 0.858 | 1.151 |
| lifecycle destroy task duration | 1x | lightsquare | 5 | 0.885 | 1.148 |
| lifecycle destroy task duration | 1x | chessiro | 5 | 1.043 | 2.011 |
| lifecycle destroy task duration | 1x | gigaboard | 5 | 1.268 | 2.063 |
| lifecycle destroy task duration | 1x | ultrachess | 5 | 1.371 | 2.442 |
| lifecycle destroy task duration | 1x | react-chessboard | 5 | 1.763 | 3.264 |
| lifecycle idle task duration | 1x | chessiro | 5 | 0.108 | 0.256 |
| lifecycle idle task duration | 1x | chessground | 5 | 0.111 | 0.258 |
| lifecycle idle task duration | 1x | react-chessboard | 5 | 0.111 | 0.232 |
| lifecycle idle task duration | 1x | lightsquare | 5 | 0.112 | 0.351 |
| lifecycle idle task duration | 1x | gigaboard | 5 | 0.117 | 0.233 |
| lifecycle idle task duration | 1x | cm-chessboard | 5 | 0.126 | 0.237 |
| lifecycle idle task duration | 1x | ultrachess | 5 | 0.133 | 11.303 |
| lifecycle mount task duration | 1x | chessground | 5 | 3.238 | 3.379 |
| lifecycle mount task duration | 1x | lightsquare | 5 | 3.411 | 3.725 |
| lifecycle mount task duration | 1x | cm-chessboard | 5 | 4.360 | 5.019 |
| lifecycle mount task duration | 1x | chessiro | 5 | 6.563 | 11.783 |
| lifecycle mount task duration | 1x | gigaboard | 5 | 7.402 | 8.684 |
| lifecycle mount task duration | 1x | ultrachess | 5 | 10.346 | 16.840 |
| lifecycle mount task duration | 1x | react-chessboard | 5 | 11.231 | 14.660 |
| lifecycle resize task duration | 1x | react-chessboard | 5 | 2.711 | 2.767 |
| lifecycle resize task duration | 1x | gigaboard | 5 | 2.723 | 2.831 |
| lifecycle resize task duration | 1x | chessground | 5 | 2.824 | 3.781 |
| lifecycle resize task duration | 1x | lightsquare | 5 | 3.145 | 4.174 |
| lifecycle resize task duration | 1x | chessiro | 5 | 3.435 | 3.879 |
| lifecycle resize task duration | 1x | cm-chessboard | 5 | 5.376 | 5.956 |
| lifecycle resize task duration | 1x | ultrachess | 5 | 6.081 | 6.552 |
| trusted-drag task duration | 1x | gigaboard | 17 | 16.441 | 19.639 |
| trusted-drag task duration | 1x | chessground | 17 | 17.431 | 21.234 |
| trusted-drag task duration | 1x | react-chessboard | 17 | 42.938 | 62.516 |
| trusted-drag task duration | 4x | gigaboard | 17 | 54.701 | 70.543 |
| trusted-drag task duration | 4x | chessground | 17 | 57.686 | 69.958 |
| trusted-drag task duration | 4x | react-chessboard | 17 | 154.790 | 243.471 |

Isolated grid completion: gigaboard 1x — 60/60 positions verified at first check.
Isolated grid completion: gigaboard 4x — 60/60 positions verified at first check.
Isolated grid completion: chessground 1x — 60/60 positions verified at first check.
Isolated grid completion: chessground 4x — 60/60 positions verified at first check.
Isolated grid completion: react-chessboard 1x — 42/60 positions verified at first check.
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
