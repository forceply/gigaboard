## Verified competitive benchmarks

Runner: linux x64 — AMD EPYC 7763 64-Core Processor; Node v24.22.3

| Scenario | CPU slowdown | Library | Samples | Median (ms) | p95 (ms) |
|---|---:|---|---:|---:|---:|
| 120ms animation task incl. validation | 1x | gigaboard | 34 | 5.313 | 6.444 |
| 120ms animation task incl. validation | 1x | chessground | 34 | 5.417 | 6.209 |
| 120ms animation task incl. validation | 1x | react-chessboard | 34 | 13.151 | 17.580 |
| 120ms animation task incl. validation | 4x | chessground | 34 | 20.112 | 22.391 |
| 120ms animation task incl. validation | 4x | gigaboard | 34 | 20.541 | 24.253 |
| 120ms animation task incl. validation | 4x | react-chessboard | 34 | 58.629 | 79.666 |
| 120ms animation verified settling | 1x | chessground | 34 | 129.200 | 129.600 |
| 120ms animation verified settling | 1x | react-chessboard | 34 | 145.200 | 147.100 |
| 120ms animation verified settling | 1x | gigaboard | 34 | 145.800 | 146.500 |
| 120ms animation verified settling | 4x | chessground | 34 | 126.900 | 128.700 |
| 120ms animation verified settling | 4x | gigaboard | 34 | 141.800 | 145.200 |
| 120ms animation verified settling | 4x | react-chessboard | 34 | 159.100 | 162.500 |
| 8-board grid task duration / update | 1x | lightsquare | 3 | 2.160 | 2.248 |
| 8-board grid task duration / update | 1x | chessground | 3 | 2.753 | 2.759 |
| 8-board grid task duration / update | 1x | gigaboard | 3 | 3.597 | 4.036 |
| 8-board grid task duration / update | 1x | chessiro | 3 | 6.304 | 6.584 |
| 8-board grid task duration / update | 1x | ultrachess | 3 | 7.265 | 7.483 |
| 8-board grid task duration / update | 1x | cm-chessboard | 3 | 20.049 | 20.249 |
| 8-board grid task duration / update | 1x | react-chessboard | 3 | 31.890 | 35.386 |
| 8-board grid task duration / update | 4x | lightsquare | 3 | 8.135 | 8.233 |
| 8-board grid task duration / update | 4x | chessground | 3 | 8.136 | 8.344 |
| 8-board grid task duration / update | 4x | gigaboard | 3 | 10.908 | 13.376 |
| 8-board grid task duration / update | 4x | chessiro | 3 | 25.292 | 25.373 |
| 8-board grid task duration / update | 4x | ultrachess | 3 | 30.015 | 30.371 |
| 8-board grid task duration / update | 4x | cm-chessboard | 3 | 90.813 | 93.448 |
| 8-board grid task duration / update | 4x | react-chessboard | 3 | 261.703 | 265.024 |
| 8-board two-frame update + validation task | 1x | lightsquare | 60 | 2.638 | 3.359 |
| 8-board two-frame update + validation task | 1x | chessground | 60 | 2.879 | 3.764 |
| 8-board two-frame update + validation task | 1x | gigaboard | 60 | 3.973 | 5.719 |
| 8-board two-frame update + validation task | 1x | chessiro | 60 | 6.710 | 8.062 |
| 8-board two-frame update + validation task | 1x | ultrachess | 60 | 7.774 | 9.482 |
| 8-board two-frame update + validation task | 1x | cm-chessboard | 60 | 17.519 | 31.475 |
| 8-board two-frame update + validation task | 4x | chessground | 60 | 9.876 | 13.576 |
| 8-board two-frame update + validation task | 4x | lightsquare | 60 | 10.818 | 13.614 |
| 8-board two-frame update + validation task | 4x | gigaboard | 60 | 13.787 | 19.277 |
| 8-board two-frame update + validation task | 4x | chessiro | 60 | 25.796 | 31.798 |
| 8-board two-frame update + validation task | 4x | ultrachess | 60 | 33.936 | 40.104 |
| 8-board two-frame update + validation task | 4x | cm-chessboard | 60 | 83.254 | 115.966 |
| 8-board two-frame update task (excl. validation) | 1x | lightsquare | 60 | 1.552 | 2.249 |
| 8-board two-frame update task (excl. validation) | 1x | chessground | 60 | 1.816 | 2.711 |
| 8-board two-frame update task (excl. validation) | 1x | gigaboard | 60 | 2.921 | 4.542 |
| 8-board two-frame update task (excl. validation) | 1x | chessiro | 60 | 5.458 | 6.882 |
| 8-board two-frame update task (excl. validation) | 1x | ultrachess | 60 | 6.669 | 8.431 |
| 8-board two-frame update task (excl. validation) | 1x | cm-chessboard | 60 | 16.458 | 30.512 |
| 8-board two-frame update task (excl. validation) | 4x | chessground | 60 | 5.929 | 9.523 |
| 8-board two-frame update task (excl. validation) | 4x | lightsquare | 60 | 6.213 | 9.068 |
| 8-board two-frame update task (excl. validation) | 4x | gigaboard | 60 | 9.530 | 15.388 |
| 8-board two-frame update task (excl. validation) | 4x | chessiro | 60 | 21.622 | 27.336 |
| 8-board two-frame update task (excl. validation) | 4x | ultrachess | 60 | 29.538 | 35.564 |
| 8-board two-frame update task (excl. validation) | 4x | cm-chessboard | 60 | 79.424 | 101.534 |
| 8-board validation task (separate diagnostic) | 1x | chessground | 60 | 1.025 | 1.368 |
| 8-board validation task (separate diagnostic) | 1x | cm-chessboard | 60 | 1.036 | 1.107 |
| 8-board validation task (separate diagnostic) | 1x | lightsquare | 60 | 1.043 | 1.331 |
| 8-board validation task (separate diagnostic) | 1x | ultrachess | 60 | 1.052 | 1.430 |
| 8-board validation task (separate diagnostic) | 1x | gigaboard | 60 | 1.058 | 1.159 |
| 8-board validation task (separate diagnostic) | 1x | chessiro | 60 | 1.185 | 1.329 |
| 8-board validation task (separate diagnostic) | 4x | chessground | 60 | 3.735 | 4.944 |
| 8-board validation task (separate diagnostic) | 4x | gigaboard | 60 | 3.858 | 4.908 |
| 8-board validation task (separate diagnostic) | 4x | ultrachess | 60 | 4.164 | 5.631 |
| 8-board validation task (separate diagnostic) | 4x | cm-chessboard | 60 | 4.204 | 14.885 |
| 8-board validation task (separate diagnostic) | 4x | lightsquare | 60 | 4.238 | 6.120 |
| 8-board validation task (separate diagnostic) | 4x | chessiro | 60 | 4.362 | 5.116 |
| api task duration | 1x | gigaboard | 17 | 2.679 | 5.036 |
| api task duration | 1x | chessground | 17 | 4.998 | 8.227 |
| api task duration | 1x | react-chessboard | 17 | 7.862 | 13.841 |
| api task duration | 4x | gigaboard | 17 | 8.847 | 18.715 |
| api task duration | 4x | chessground | 17 | 20.412 | 31.637 |
| api task duration | 4x | react-chessboard | 17 | 32.888 | 56.609 |
| controlled API completion | 1x | chessground | 120 | 0.000 | 0.100 |
| controlled API completion | 1x | lightsquare | 120 | 0.100 | 0.200 |
| controlled API completion | 1x | gigaboard | 120 | 0.400 | 0.600 |
| controlled API completion | 1x | ultrachess | 120 | 0.600 | 0.800 |
| controlled API completion | 1x | chessiro | 120 | 0.600 | 0.700 |
| controlled API completion | 1x | react-chessboard | 120 | 1.600 | 2.100 |
| controlled API completion | 1x | cm-chessboard | 120 | 33.600 | 33.800 |
| controlled API completion | 4x | chessground | 120 | 0.100 | 0.700 |
| controlled API completion | 4x | lightsquare | 120 | 0.300 | 1.000 |
| controlled API completion | 4x | gigaboard | 120 | 1.500 | 2.100 |
| controlled API completion | 4x | chessiro | 120 | 2.100 | 3.000 |
| controlled API completion | 4x | ultrachess | 120 | 2.200 | 3.000 |
| controlled API completion | 4x | react-chessboard | 120 | 7.100 | 8.200 |
| controlled API completion | 4x | cm-chessboard | 120 | 34.700 | 35.500 |
| controlled task duration / position | 1x | lightsquare | 3 | 0.826 | 0.905 |
| controlled task duration / position | 1x | chessground | 3 | 0.894 | 0.904 |
| controlled task duration / position | 1x | gigaboard | 3 | 1.298 | 1.371 |
| controlled task duration / position | 1x | chessiro | 3 | 1.733 | 1.863 |
| controlled task duration / position | 1x | ultrachess | 3 | 2.114 | 2.135 |
| controlled task duration / position | 1x | cm-chessboard | 3 | 4.434 | 4.498 |
| controlled task duration / position | 1x | react-chessboard | 3 | 4.839 | 4.958 |
| controlled task duration / position | 4x | chessground | 3 | 2.924 | 3.264 |
| controlled task duration / position | 4x | lightsquare | 3 | 2.930 | 2.975 |
| controlled task duration / position | 4x | gigaboard | 3 | 4.595 | 4.726 |
| controlled task duration / position | 4x | chessiro | 3 | 5.977 | 7.138 |
| controlled task duration / position | 4x | ultrachess | 3 | 7.074 | 8.042 |
| controlled task duration / position | 4x | cm-chessboard | 3 | 17.030 | 18.519 |
| controlled task duration / position | 4x | react-chessboard | 3 | 21.421 | 22.224 |
| lifecycle destroy task duration | 1x | chessground | 5 | 0.620 | 1.175 |
| lifecycle destroy task duration | 1x | lightsquare | 5 | 0.903 | 1.378 |
| lifecycle destroy task duration | 1x | cm-chessboard | 5 | 0.965 | 1.686 |
| lifecycle destroy task duration | 1x | gigaboard | 5 | 1.392 | 2.173 |
| lifecycle destroy task duration | 1x | chessiro | 5 | 1.425 | 2.537 |
| lifecycle destroy task duration | 1x | ultrachess | 5 | 1.538 | 2.861 |
| lifecycle destroy task duration | 1x | react-chessboard | 5 | 1.916 | 3.338 |
| lifecycle idle task duration | 1x | react-chessboard | 5 | 0.110 | 0.232 |
| lifecycle idle task duration | 1x | ultrachess | 5 | 0.111 | 0.312 |
| lifecycle idle task duration | 1x | lightsquare | 5 | 0.112 | 0.478 |
| lifecycle idle task duration | 1x | chessiro | 5 | 0.113 | 0.245 |
| lifecycle idle task duration | 1x | gigaboard | 5 | 0.116 | 0.262 |
| lifecycle idle task duration | 1x | chessground | 5 | 0.117 | 0.251 |
| lifecycle idle task duration | 1x | cm-chessboard | 5 | 0.123 | 0.273 |
| lifecycle mount task duration | 1x | lightsquare | 5 | 3.704 | 3.848 |
| lifecycle mount task duration | 1x | chessground | 5 | 3.952 | 4.004 |
| lifecycle mount task duration | 1x | cm-chessboard | 5 | 5.232 | 5.820 |
| lifecycle mount task duration | 1x | gigaboard | 5 | 7.899 | 9.925 |
| lifecycle mount task duration | 1x | chessiro | 5 | 8.127 | 11.055 |
| lifecycle mount task duration | 1x | react-chessboard | 5 | 12.336 | 15.129 |
| lifecycle mount task duration | 1x | ultrachess | 5 | 12.791 | 14.528 |
| lifecycle resize task duration | 1x | chessground | 5 | 2.692 | 3.141 |
| lifecycle resize task duration | 1x | react-chessboard | 5 | 2.727 | 2.882 |
| lifecycle resize task duration | 1x | gigaboard | 5 | 2.839 | 2.957 |
| lifecycle resize task duration | 1x | lightsquare | 5 | 3.208 | 4.231 |
| lifecycle resize task duration | 1x | chessiro | 5 | 3.559 | 3.898 |
| lifecycle resize task duration | 1x | cm-chessboard | 5 | 5.435 | 5.859 |
| lifecycle resize task duration | 1x | ultrachess | 5 | 8.366 | 9.058 |
| trusted-drag task duration | 1x | chessground | 17 | 20.028 | 24.176 |
| trusted-drag task duration | 1x | gigaboard | 17 | 24.114 | 25.363 |
| trusted-drag task duration | 1x | react-chessboard | 17 | 50.248 | 79.784 |
| trusted-drag task duration | 4x | chessground | 17 | 65.018 | 89.299 |
| trusted-drag task duration | 4x | gigaboard | 17 | 73.885 | 82.916 |
| trusted-drag task duration | 4x | react-chessboard | 17 | 192.344 | 319.123 |

### Cold controlled ready and memory (fresh contexts)

| Library | Verification | Ready median (ms) | Ready p95 (ms) | Assets ready median (ms) | JS heap median (MiB) | DOM nodes median |
|---|---|---:|---:|---:|---:|---:|
| ultrachess | rendered | 533.953 | 539.855 | 540.067 | 2.233 | 637 |
| chessiro | rendered | 108.051 | 109.173 | 114.298 | 2.206 | 335 |
| cm-chessboard | rendered | 62.606 | 64.042 | 69.997 | 1.287 | 738 |
| lightsquare | rendered | 61.062 | 66.325 | 67.512 | 1.271 | 194 |
| react-chessboard | rendered | 106.028 | 108.932 | 112.627 | 2.995 | 555 |
| chessground | rendered | 76.736 | 79.034 | 84.817 | 1.254 | 503 |
| gigaboard | rendered | 111.167 | 115.924 | 117.098 | 2.316 | 484 |

Isolated grid completion: ultrachess 1x — 60/60 positions verified at first check.
Isolated grid completion: ultrachess 4x — 60/60 positions verified at first check.
Isolated grid completion: chessiro 1x — 60/60 positions verified at first check.
Isolated grid completion: chessiro 4x — 60/60 positions verified at first check.
Isolated grid completion: cm-chessboard 1x — 60/60 positions verified at first check.
Isolated grid completion: cm-chessboard 4x — 60/60 positions verified at first check.
Isolated grid completion: lightsquare 1x — 60/60 positions verified at first check.
Isolated grid completion: lightsquare 4x — 60/60 positions verified at first check.
Isolated grid completion: react-chessboard 1x — 20/60 positions verified at first check.
Isolated grid completion: react-chessboard 4x — 0/60 positions verified at first check.
Isolated grid completion: chessground 1x — 60/60 positions verified at first check.
Isolated grid completion: chessground 4x — 60/60 positions verified at first check.
Isolated grid completion: gigaboard 1x — 60/60 positions verified at first check.
Isolated grid completion: gigaboard 4x — 60/60 positions verified at first check.

Isolated grid task timings exclude the explicit placement read from the update interval. Validation can itself force layout; report its task cost separately and retain the combined result. Two frames are not a direct presentation-latency measurement. The adapters' verification methods differ. Incomplete first-check workloads are not ranked.

Compare only within the same scenario, CPU slowdown and runner. API completion is not paint latency. Missing or failed workloads are not ranked. Headless Chromium results do not establish native WebView or 120 Hz performance.
