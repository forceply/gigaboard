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

**Registry gate (resolved 2026-12-15):** `gigachess@0.8.0` is published on
npm (MIT, integrity
`sha512-vAWDcWZZJUU+EN9yDQ/+kv/Xg+LNOQ6qqG9JMe3FJuAHfJwnHQJrLX5ABdmq2FbK5DSm1owBN9jNqwTjk2yYEw==`).
`packages/react/package.json` pins `"gigachess": "0.8.0"` and `bun.lock` was
regenerated with Bun 1.3.10 and verified via clean frozen install, typecheck,
full test suite, production build, and size gates. See
[ForcePly native benchmarks](./forceply-native-benchmarks.md) for 1.10.0
native Board96 / `moves2` results.
