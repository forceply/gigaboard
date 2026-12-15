#!/usr/bin/env node
/**
 * Native ForcePly interchange benchmark (Board96 binary + moves2) against the
 * existing FEN/UCI path, at BoardModel level (no React, no DOM).
 *
 * Arms
 *   published   gigaboard 1.9.0 from the registry (FEN path, gigachess 0.7.0).
 *               Set GB_PUBLISHED=/path/to/node_modules/gigaboard to enable.
 *   fen         this build, FEN/makeMove path (dependency-only control, 0.8.0).
 *   native      this build, binary/packed path.
 *
 * Conversion-only and end-to-end numbers are reported separately. The caller
 * serialisation cost (produce a FEN string / produce bytes) is included in the
 * "caller" rows, because a real consumer pays it too. Arms are interleaved
 * (A B B A) over several rounds and the median of round medians is reported.
 *
 *   node scripts/bench-native.mjs            # ROUNDS=7 by default
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { arch, cpus, platform } from "node:os";
import { dirname, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as current from "gigaboard/core";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "..", "bench-results");
mkdirSync(out, { recursive: true });
const ROUNDS = Number(process.env.ROUNDS ?? 7);

let published = null;
if (process.env.GB_PUBLISHED) {
  const req = createRequire(resolve(process.env.GB_PUBLISHED, "package.json"));
  published = await import(pathToFileURL(req.resolve("gigaboard/core")).href).catch(
    () => import(pathToFileURL(resolve(process.env.GB_PUBLISHED, "dist/core.js")).href),
  );
}

/** Deterministic game: array of {word, fen, bin, from, to, promo} per ply. */
function game(plies, seed) {
  const a = current.createGigachessAdapter();
  const rows = [];
  let s = seed;
  for (let i = 0; i < plies; i++) {
    const moves = a.legalMoves();
    if (moves.length === 0) break;
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const w = moves[s % moves.length];
    a.playPacked(w);
    rows.push({
      word: w,
      from: w & 63,
      to: (w >> 6) & 63,
      promo: w >> 12,
      fen: a.fen(),
      bin: a.toBinary(),
    });
  }
  return rows;
}
const G100 = game(100, 7);
const G1000 = game(1000, 11);

const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
function timeMs(fn, reps) {
  fn();
  const t0 = performance.now();
  for (let i = 0; i < reps; i++) fn();
  return (performance.now() - t0) / reps;
}
function heapDelta(fn) {
  globalThis.gc?.();
  const h0 = process.memoryUsage().heapUsed;
  fn();
  return process.memoryUsage().heapUsed - h0;
}

/** arms: {name: () => fn}. Interleave A B B A per round. */
function compare(label, arms, reps) {
  const names = Object.keys(arms);
  const prepared = Object.fromEntries(names.map((n) => [n, arms[n]()]));
  const samples = Object.fromEntries(names.map((n) => [n, []]));
  for (let r = 0; r < ROUNDS; r++) {
    const order = r % 2 === 0 ? names : [...names].reverse();
    for (const n of order) {
      const a = timeMs(prepared[n], reps);
      const b = timeMs(prepared[n], reps);
      samples[n].push((a + b) / 2);
    }
  }
  const row = { label, reps };
  for (const n of names) {
    row[n] = {
      medianMs: Number(median(samples[n]).toFixed(5)),
      min: Number(Math.min(...samples[n]).toFixed(5)),
      max: Number(Math.max(...samples[n]).toFixed(5)),
    };
  }
  if (row.fen && row.native) row.nativeVsFen = Number((row.native.medianMs / row.fen.medianMs).toFixed(3));
  console.log(
    `${label.padEnd(54)} ` +
      names.map((n) => `${n}=${row[n].medianMs.toFixed(4)}ms`).join("  ") +
      (row.nativeVsFen ? `  native/fen=${row.nativeVsFen}` : ""),
  );
  return row;
}

const rows = [];
const mk = (lib, fen) => lib.createBoardModel(lib.createGigachessAdapter(fen));

// ---- conversion only (adapter) ----
{
  const fens = G100.map((r) => r.fen);
  const bins = G100.map((r) => r.bin);
  rows.push(
    compare(
      "conversion: adapter load, 100 positions",
      {
        ...(published && {
          published: () => {
            const a = published.createGigachessAdapter();
            return () => {
              for (const f of fens) a.load(f);
            };
          },
        }),
        fen: () => {
          const a = current.createGigachessAdapter();
          return () => {
            for (const f of fens) a.load(f);
          };
        },
        native: () => {
          const a = current.createGigachessAdapter();
          return () => {
            for (const b of bins) a.loadBinary(b);
          };
        },
      },
      200,
    ),
  );
  rows.push(
    compare(
      "caller cost: move + fen() vs move + toBinary(out), x100",
      {
        fen: () => {
          const a = current.createGigachessAdapter();
          return () => {
            for (let i = 0; i < 100; i++) {
              a.makeMove(12, 28);
              a.fen();
              a.undo();
            }
          };
        },
        native: () => {
          const a = current.createGigachessAdapter();
          const buf = new Uint8Array(current.BOARD96_BYTES);
          return () => {
            for (let i = 0; i < 100; i++) {
              a.makeMove(12, 28);
              a.toBinary(buf);
              a.undo();
            }
          };
        },
      },
      200,
    ),
  );
}

// ---- end to end (BoardModel, includes snapshot build) ----
{
  const fens = G100.map((r) => r.fen);
  const bins = G100.map((r) => r.bin);
  rows.push(
    compare(
      "end-to-end: controlled syncPosition, 100 positions",
      {
        ...(published && {
          published: () => {
            const m = mk(published);
            return () => {
              for (const f of fens) m.syncPosition({ fen: f });
            };
          },
        }),
        fen: () => {
          const m = mk(current);
          return () => {
            for (const f of fens) m.syncPosition({ fen: f });
          };
        },
        native: () => {
          const m = mk(current);
          return () => {
            for (const b of bins) m.syncPosition({ binary: b });
          };
        },
      },
      100,
    ),
  );

  for (const [name, g] of [
    ["100", G100],
    ["1000", G1000],
  ]) {
    const words = Uint16Array.from(g.map((r) => r.word));
    const fensAll = g.map((r) => r.fen);
    rows.push(
      compare(
        `end-to-end: ${name}-ply game, move-by-move`,
        {
          ...(published && {
            published: () => () => {
              const m = mk(published);
              for (const r of g) m.tryMove(r.from, r.to, r.promo || undefined);
            },
          }),
          fen: () => () => {
            const m = mk(current);
            for (const r of g) m.tryMove(r.from, r.to, r.promo || undefined);
          },
          native: () => () => {
            const m = mk(current);
            for (const r of g) m.playPacked(r.word);
          },
        },
        name === "100" ? 40 : 4,
      ),
    );
    const mid = g.length >> 1;
    rows.push(
      compare(
        `end-to-end: ${name}-ply seek to middle (equal input: move list)`,
        {
          fen: () => () => {
            const m = mk(current);
            for (let i = 0; i < mid; i++) m.tryMove(g[i].from, g[i].to, g[i].promo || undefined);
          },
          native: () => () => {
            const m = mk(current);
            m.replayPacked(words, { seek: mid });
          },
          fenPrecomputed: () => {
            const m = mk(current);
            // two distinct positions, so each call is a real load (reported time = 2 loads)
            return () => {
              m.syncPosition({ fen: fensAll[mid - 1] });
              m.syncPosition({ fen: fensAll[mid] });
            };
          },
        },
        name === "100" ? 100 : 10,
      ),
    );
  }
}

// ---- mount / grids ----
for (const count of [1, 8, 100]) {
  const bin = G100[50].bin;
  const fen = G100[50].fen;
  rows.push(
    compare(
      `mount: ${count} model(s) from a position`,
      {
        ...(published && {
          published: () => () => {
            for (let i = 0; i < count; i++) mk(published, fen);
          },
        }),
        fen: () => () => {
          for (let i = 0; i < count; i++) mk(current, fen);
        },
        native: () => () => {
          for (let i = 0; i < count; i++) {
            current.createBoardModel(current.createGigachessAdapter(bin));
          }
        },
      },
      count === 100 ? 5 : 100,
    ),
  );
}

// ---- allocation ----
const alloc = {
  fenLoadBytesPer100: heapDelta(() => {
    const a = current.createGigachessAdapter();
    for (const r of G100) a.load(r.fen);
  }),
  nativeLoadBytesPer100: heapDelta(() => {
    const a = current.createGigachessAdapter();
    for (const r of G100) a.loadBinary(r.bin);
  }),
  note: "single-shot heapUsed delta; run with node --expose-gc for stable numbers",
};
console.log(alloc);

const report = {
  generatedAt: new Date().toISOString(),
  node: process.version,
  platform: `${platform()} ${arch()} ${cpus()[0]?.model ?? ""}`,
  rounds: ROUNDS,
  arms: {
    published: published ? "gigaboard 1.9.0 (gigachess 0.7.0)" : "not run",
    fen: "this build, FEN/makeMove, gigachess 0.8.0",
    native: "this build, Board96/moves2",
  },
  rows,
  alloc,
};
writeFileSync(resolve(out, "native.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log("wrote bench-results/native.json");
