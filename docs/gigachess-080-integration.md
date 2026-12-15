# GigaChess 0.8.0 integration — prepublication receipt

2026-12-15. Current GigaBoard main cbc828388431349c117d0b85142878f9c6db2af3
(package 1.9.0) still depends on gigachess 0.7.0. This branch directly
adopts the 0.8.0 migration, including corrected null-move clock expectations,
without an intervening 0.7.1 migration.

- Accepted GigaChess source: 6a23ed96f9474bdc15de1d080b259032fb268883.
- Qualified runtime: b920b2668fb219b14b1195a42637ce3ea7ef49c2.
- Exact candidate archive SHA256:
  86a521782f15fed9f9d2b22ec6022bf11ddfda70996af4b83c284d0b3c28d85b.
- Applied migration 608bb15103fab7b216aaf5c477bba94fe9b6b950 on current main.
- Frozen Bun install; replaced only the installed gigachess symlink with
  the accepted archive extracted into the React workspace. No other
  dependency or tracked lockfile changed.
- React package typecheck, full test suite (42 files, 490 tests), 1000
  random-game differential and production build (including declarations)
  all passed. This is the current-main retest, not the older 489-test result.

**Registry gate:** GigaChess 0.8.0 remains unpublished pending the
owner-requested competitor refresh
https://github.com/itshak/gigachess/actions/runs/49594738645.
The tracked package and bun.lock deliberately still use the published
0.7.0 until the real 0.8.0 registry package exists. Do not merge this
migration alone into a production release. Do not commit local tarballs,
file dependencies, or fabricate a registry integrity value.

After publication, verify the registry package and accepted runtime identity
(the final README refresh may change the archive checksum), set the
packages/react dependency to exact 0.8.0, regenerate the Bun lockfile
using the repository-pinned Bun 1.3.10, review that only the intended
dependency entries change, then perform a clean frozen install and
rerun typecheck, tests, build and size gates before merging/releasing.
No universal rendering performance claim follows from these tests.
