# GigaChess 0.10.0 dependency update

Source baseline: GigaBoard `277c1f2a602ddd74751376f635e8167c1565d625`, published GigaBoard 1.10.1 consumes GigaChess 0.8.0. The next GigaBoard source patch targets the released [GigaChess 0.10.0](https://www.npmjs.com/package/gigachess/v/0.10.0) package. GigaChess release evidence is linked from the [immutable v0.10.0 release](https://github.com/forceply/gigachess/releases/tag/v0.10.0).

No vendor or runtime implementation changes: the GigaChess package remains external, with a single exact registry dependency and unchanged Board96/moves2 contracts. The old npm GigaBoard 1.10.1 archive is unchanged. A separately approved new GigaBoard version is required before released consumers can upgrade both packages without duplicating the rules engine.

Qualification gates: standard workspace hosted CI (lint, typecheck, unit tests, package inspection and size), visual/keyboard accessibility checks, native engine and regression benchmarks, plus actual packed archive installation in React 18/19 external consumers. Native illegal-move rejection, 96-byte state and undo, static board 64 cells/32 pieces and concise occupied/empty labels are exercised. Automated checks do not imply human assistive-technology verification.

Final candidate and actual results will be recorded after hosted qualification completes. No new GigaBoard release, tag, or publication is implied by source preparation.

## Version-stamped release rehearsal

Candidate runtime 8036ffb50a551bb06d6bc54e3549ee930922a702; baseline 277c1f2a602ddd74751376f635e8167c1565d625. The version-stamped successor is 1.10.2. CI package artifact 18115722923 (run 52453182037), SHA-256 67dfcf30bf055ffd642515a40781771871dff595e3c8e6fbd1198c87e47241ed, had all 358 members compared to registry 1.10.1. Only package.json and README.md differ; the compiled runtime, types, and assets are identical. Exact packed consumer tests passed on React 18.3.1 and 19.0.0 with one engine, native Board96, illegal move rejection and concise SSR labels.

CI 52453182037, visual 52453182016, FeelLab 52453181937 and size 52453181938 all succeeded. Browser validation includes macOS WebKit, not native assistive technology. ESM 31.98/32 kB, core 6.05/10 kB, SSR 4.88/5 kB. ADR 020 remains unchanged.

Performance source run 52453181913: Linux and Windows existing Chromium, competitive browser and core/model jobs passed; macOS core and competitive jobs passed. In the initial macOS model run broad timing changes on unchanged controls motivate a bounded rerun. Initial macOS existing Chromium and adapter runs were cancelled before runner allocation; retries and independent model repeat are tracked separately, not claimed to pass.

Linux repeat 52456526567 (ABBA BAAB, all 8 checksums 60755000) median-run ns / pooled sample p95 ratio: ordinary move+undo 1872.83→1933.85 ns (1.033x; p95 1.030x), subscribed global+square 2273.38→2200.28 ns (0.968x; p95 0.989x), selection toggle +0.65%, arrow +1.03%, all legal moves -8.95%. Knight adapter 332.73→360.35 ns (+8.3%, p95 1.819x), compared with initial Linux 635.68→725.08 ns; separate warm samples show noisy tails. Run medians for baseline 332.5/333.0/335.6/328.1 ns, candidate 344.4/496.1/376.3/332.4 ns. Impossible EP FEN median +0.4%, p95 +29%, driven by one late process. These are microbench samples, not per-click p95. Windows initial move+undo 3216.67→3151.42 ns, global+square 3497.97→3579.24 ns. No universal regression-free or universal speedup claim.

Publication requires final disposition of outstanding Mac infrastructure jobs and exact version-stamped archive rehearsal.

## Final disposition

- Native Board96 matrix 52453188468 attempt 2: Linux, Windows and macOS all passed.
- Performance 52453181913 attempt 2: all actual executed jobs passed; the separate existing Chromium macOS job 162274384699 cancelled before allocation (runner name empty, zero steps). Owner expressly accepted this repeated infrastructure-only exception; the macOS competitive Chromium run and WebKit interaction suite passed independently. Do not state every workflow is green.
- Independent macOS ABBA BAAB repeat 52456526567: checksum 60755000 across all eight runs. Ordinary move+undo 1761.52→1865.51 ns (+5.9%, pooled sample p95 1.372x), subscribed global+square 2146.71→2285.45 ns (+6.46%, p95 1.378x), controlled FEN with animation descriptor 2305.94→2721.66 ns (+18.0%, p95 1.131x). All legal moves -1.9%; readBoard 73.92→95.91 ns, with candidate run medians 117.6/135.1/74.2/71.8 ns, baseline 74.0/73.9/72.7/74.0 ns; selection +9.8%, arrow -6.2%. The broad initial Mac residual shrank substantially, early candidate processes were noisier, and absolute timings remain sub-µs deviations on microbenchmarks (not browser frame or click latency). No demonstrated actionable UI regression; disclose residual rather than asserting zero regression.
- Nonpublishing 1.10.2 rehearsal run 52457013229 (exact checkout 54f38a0c192c45910d7b971d5fc51961bfed8512): full lint/build/typecheck/tests/size/publint/attw passed; external React 18.3.1 and 19.0.0 use a single exact GigaChess 0.10.0. Archive SHA-256 91dab995531ce9e0b18e035a3c1feaf26c53fa18ce2642d6aab681da24f22066; SHA-512 SRI sha512-y/21aVd82oTJwRmHoEyorjLUzvT/Ui4o3UP682zpN5rWxjM4HKaZ3vc6L7KFRKDmeGPusPgAJLHDDoXs+wPoAA==. All 358 members compare to prior candidate; only manifest and README differ. Final disposition modifies only unshipped documentation/specification. No runtime, manifest, package README, lock, or packaged member changes after rehearsal.
- Release authorized by owner, subject to exact registry archive verification after publication.

## Published registry receipt

GigaBoard 1.10.2 published by official tag workflow 52458832105 at commit 160139cb111115ebe6a9766cc2b8169aba7d271b; GitHub release v1.10.2 published 2026-12-29 05:49:01 UTC. Public registry tarball downloaded and compared byte-for-byte with the rehearsed archive: SHA-256 91dab995531ce9e0b18e035a3c1feaf26c53fa18ce2642d6aab681da24f22066, 358 files, SRI sha512-y/21aVd82oTJwRmHoEyorjLUzvT/Ui4o3UP682zpN5rWxjM4HKaZ3vc6L7KFRKDmeGPusPgAJLHDDoXs+wPoAA==. Registry metadata exposes exact GigaChess 0.10.0 and npm SLSA provenance. Fresh external consumers installed from the registry with React 18.3.1 and 19.0.0; each lock resolved a single matching GigaChess 0.10.0 integrity, and Board96 roundtrip, rejected-move state preservation, undo and SSR square labels passed. No published tag or artifact was rewritten.
