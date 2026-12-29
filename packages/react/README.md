<p align="center">
  <img src="https://raw.githubusercontent.com/forceply/gigaboard/main/assets/logo.png" width="220" alt="GigaBoard logo" />
</p>

<h1 align="center">GigaBoard</h1>

<p align="center">
  <strong>High-performance, accessible React chessboard UI.</strong><br />
  Compositor animations · keyboard and screen-reader interaction · synchronous GigaChess integration · static rendering · React 18/19.
</p>

<p align="center">
  <a href="https://github.com/forceply/gigaboard/actions/workflows/ci.yml"><img src="https://github.com/forceply/gigaboard/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/gigaboard"><img src="https://img.shields.io/npm/v/gigaboard?style=flat-square&color=blue" alt="npm version"></a>
  <a href="https://bundlephobia.com/package/gigaboard"><img src="https://img.shields.io/bundlephobia/minzip/gigaboard?style=flat-square" alt="Bundle size"></a>
  <a href="https://github.com/forceply/gigaboard/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://forceply.com/libraries/gigaboard"><strong>Project website</strong></a> · <a href="https://forceply.com/developers">Developer recipes</a> · <a href="https://forceply.com/benchmarks">Benchmarks</a>
</p>

<p align="center">
  <a href="https://forceply.com/playground">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/forceply/gigaboard/main/assets/chessboard-only-dark.png" />
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/forceply/gigaboard/main/assets/chessboard-only-light.png" />
      <img src="https://raw.githubusercontent.com/forceply/gigaboard/main/assets/chessboard-only-light.png" width="440" alt="GigaBoard displaying the chess position after 1. e4 e5 2. Nf3 Nc6." />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://forceply.com/playground"><strong>Try the interactive board</strong></a>
</p>

---

## ⚡ Highlights

* 🏎️ **Compositor-Based Glides**: GPU-accelerated Web Animations API (WAAPI) compositor animations designed to minimize main-thread work.
* 🚀 **1 Commit Per Move & 0 Drag Commits**: Per-byte `Uint8Array(64)` subscription store via `useSyncExternalStore`. Zero React re-renders while dragging pieces.
* 🛡️ **100% Permissive MIT License**: Engineered from the ground up as a pure React-native replacement for `chessground` with permissive MIT licensing.
* 🎯 **Instant Synchronous Engine**: Backed by `gigachess` (`createGigachessAdapter`) — zero WASM lag, sub-millisecond frame-0 render without blank screen flashes.
* ♿ **First-Class Accessibility (WAI-ARIA)**: Roving tabindex, full keyboard navigation (arrows, Enter, Space, promotion keys), and screen-reader `LiveRegion` announcements.
* 🎨 **Modular Themes, Textures & Piece Sets**: 22 zero-runtime themes (~205B–430B/theme) with tactile textures, SVG patterns, and independent piece outline/contrast filters for low vision, plus crisp tree-shakable pieces (~660 B per CDN set; embedded default ~2.9 kB gzipped).
* 🏹 **Hardware Canvas Arrow Engine**: Imperative high-DPI 2D canvas arrows, freehand gestures, knight L-shapes, and customizable highlight overlays.
* 📦 **SSR & React Server Components Ready**: `gigaboard/server` renders static HTML chessboards on Node/Next.js with zero hydration mismatch and zero client JS.

---

> 💡 **Pure TypeScript & Zero WASM Compile Overhead**: Unlike previous engines that mandate WebAssembly compilation, Gigaboard and GigaChess run 100% synchronously. No WASM loaders, no CORS/CSP header friction, and instant SSR support across Next.js, Remix, Node, Bun, and browser workers.

---

## 📦 Installation

**GigaBoard 1.10.2** uses exact [GigaChess 0.10.0](https://forceply.com/libraries/gigachess) as its single external rules engine. Applications sharing an engine should install the matching pair: `gigaboard@1.10.2` and `gigachess@0.10.0`. See the [dependency qualification](https://github.com/forceply/gigaboard/blob/main/docs/gigachess-0100-integration.md).

Development checkout: the next dependency-only patch adopts exact GigaChess 0.10.1, whose PGN producer correctness fixes do not change the Board96/moves2 contract. The published 1.10.2 package remains pinned to 0.10.0; do not install a mismatched pair or override its engine. See the [candidate qualification](https://github.com/forceply/gigaboard/blob/main/docs/gigachess-0101-integration.md).

```bash
# npm
npm install gigaboard

# bun
bun add gigaboard

# pnpm
pnpm add gigaboard

# yarn
yarn add gigaboard
```

> Single-package distribution — `gigaboard` includes the interactive board (`gigaboard`), headless core (`gigaboard/core`), static SSR board (`gigaboard/server`), piece sets (`gigaboard/pieces/*`), and themes (`gigaboard/themes/*`) via subpath exports. The `gigachess` engine is an exact external npm dependency, not a second bundled rules engine.

---

## 🚀 Quick Start

### 1. Interactive Game (Zero-Config)

Render a fully interactive chessboard with rule enforcement, move generation, and sound in just 5 lines:

```tsx
import { Chessboard, useChessGame } from "gigaboard";

export function App() {
  const game = useChessGame();
  return <Chessboard game={game} />;
}
```

### 2. Controlled Board (Online Matches & Analysis)

Hook into moves, broadcast state to your server, or drive the board externally:

```tsx
import { Chessboard, useChessGame } from "gigaboard";

export function OnlineGame({ initialFen, onPlayerMove }) {
  const game = useChessGame({
    fen: initialFen,
    onMove: (move) => {
      console.log(`Played ${move.san} (${move.from} → ${move.to})`);
      onPlayerMove(move);
    },
  });

  return (
    <Chessboard
      game={game}
      orientation="white"
      sound={true}
    />
  );
}
```

### Illegal-move feedback

Use `onIllegalMove` to give users audible or screen-reader feedback when the board rejects a drag, click or keyboard move (including a move that leaves the king in check). It is separate from `onMove` and accepted-move sounds; `showIllegalFlash={false}` does not suppress it. Coordinates are native square indices (`a1 = 0`, `h8 = 63`). Cancelling, changing selection, premoves and programmatic moves do not trigger it.

```tsx
<Chessboard
  game={game}
  onIllegalMove={({ from, to }) => reportRejectedMove(from, to)}
/>
```

---

## 📊 Comparison: Gigaboard vs Alternatives

### Verified 1.10.2 dependency candidate — December 2026

[Validated Chromium comparisons](https://github.com/forceply/gigaboard/actions/runs/52453181913) on the exact dependency candidate (identical compiled board runtime), Linux and Windows, 4× CPU throttle; median task time in milliseconds, lower is better:

| Scenario | Platform | GigaBoard | Chessground | React Chessboard |
|---|---|---:|---:|---:|
| Trusted drag | Linux | **63.121** | 64.131 | 171.310 |
| Trusted drag | Windows | **70.608** | 72.020 | 205.864 |
| Eight-board grid update | Linux | 10.023 | **5.135** | 211.226 |
| Eight-board grid update | Windows | 11.377 | **5.441** | 230.634 |

Drag results use 17 samples per library; eight-board grid uses three samples per library. The latter is directional evidence, not a robust rank estimate. Lightsquare also beats GigaBoard on these grid workloads (5.215 ms Linux, 4.656 ms Windows). Not universally fastest: results vary by workload, machine and browser. These are verified task timings, not input-to-photon latency or native 120 Hz measurements. GigaBoard's 31.98 kB interactive ESM, 6.05 kB core and 4.88 kB SSR size-limit results all fit the existing budgets.

The [same-host Linux model repeat](https://github.com/forceply/gigaboard/actions/runs/52456526567) preserves the checksum (60,755,000) across eight counterbalanced runs. Global+square subscribed move/undo is 2.273→2.200 µs median; ordinary move/undo 1.873→1.934 µs. One isolated knight adapter lane measures 333→360 ns median with variable tail samples; no general speedup is claimed. See the qualification report for the complete evidence and limitations.

### Historical verified 1.8.0 candidate — November 2026

The [cross-platform CI comparison](https://github.com/forceply/gigaboard/actions/runs/46301819822) uses validated positions in headless Chromium on Linux, Windows and macOS, at native and 4× CPU throttling. Lower task time is better.

| Workload (rank, native CPU) | Linux | Windows | macOS |
|---|---:|---:|---:|
| Programmatic moves | **1/3** | **1/3** | **1/3** |
| Mouse dragging | **1/3** | **1/3** | **1/3** |
| Animated updates (120 ms) | **1/3** | 2/3 | **1/3** |
| Controlled FEN positions | 3/7 | 3/7 | 4/7 |
| Eight-board updates, excluding verification | 3/6 | 3/6 | 2/7 |
| Mounting | 4/7 | 4/7 | 5/7 |

Programmatic moves and mouse dragging also rank first in all six 4× and native configurations. The interactive comparison includes GigaBoard, Chessground and react-chessboard; the larger workloads include Lightsquare, cm-chessboard, chessiro and UltraChess. Incomplete first-check updates are not ranked. Lightsquare and Chessground remain faster for several controlled-rendering and mounting workloads. These are browser task timings, not input-to-photon measurements or proof of native 120 Hz performance. See [Board96 migration benchmarks](https://github.com/forceply/gigaboard/blob/main/docs/native-board96-migration.md) for paired 0.6.0 vs 0.7.0 ratios and limitations.

### Historical architecture and resource comparison

Earlier Chromium measurements on Apple Silicon (4× CPU throttle, 40-ply Sicilian Najdorf); not remeasured for this release:

| Feature / Metric | 🚀 **Gigaboard** | 📦 **`react-chessboard`** | ♟️ **`chessground`** |
|---|---|---|---|
| **License** | **100% MIT** | MIT | ⚠️ **GPL-3.0** |
| **Architecture** | **Native React + Byte Store** | React Component | Vanilla JS Imperative Wrapper |
| **React Commits per Move** | **1.00 commit** | 2.83 commits | *(None — imperative DOM)* |
| **React Work during Drag** | **0 work (Refs-only)** | Multiple Re-renders | 0 work |
| **Engine Initialization** | **Instant Sync (<0.5 ms)** | Slow `chess.js` | Bring-Your-Own Engine |
| **100-Board Grid Memory** | **45.3 MB Heap** | 120.6 MB Heap (2.7× larger) | 5.7 MB Heap |
| **100-Board Grid DOM Nodes** | **16,040 nodes** | 53,332 nodes (3.3× more) | 15,939 nodes |
| **Animation Engine** | **Compositor WAAPI (display-dependent)** | CSS Transitions / rAF | Imperative Transforms |
| **Arrow Engine** | **Single 2D Canvas Layer** | SVG Elements | SVG Elements |
| **WAI-ARIA Accessibility** | **Full (Grid, LiveRegion)** | Minimal | Incomplete |
| **Keyboard Move Entry** | **Full Keyboard Parity** | Partial | Partial |
| **SSR / RSC Static Board** | ✅ **Built-in (`gigaboard/server`)** | ❌ None | ❌ None |

*See [`BENCH.md`](https://github.com/forceply/gigaboard/blob/main/BENCH.md) for full Playwright traces, long-task observations, and memory audits.*

---

## 💡 Common Recipes

### 1. Themes & Piece Sets

Mix and match tree-shakable piece sets and CSS-variable themes without bundle bloat:

```tsx
import { Chessboard, useChessGame } from "gigaboard";
import { cburnett } from "gigaboard/pieces/cburnett";
import { newspaper } from "gigaboard/themes/newspaper";

export function CustomBoard() {
  const game = useChessGame();
  return <Chessboard game={game} pieces={cburnett} theme={newspaper} />;
}
```

Available piece sets (`gigaboard/pieces/*`):
* `neo` (crisp chess.com vector style)
* `cburnett` (traditional Lichess silhouette)
* `merida` (wood-tinted tournament set)
* `alpha` (minimalist mobile silhouettes)
* `chesscom` (explicit alias for neo)
* `giga-diagram` (default; original cross-free Modern Staunton Ebony SVG pieces)


### Giga Diagram (default since 1.9.0)

The original, self-contained **Giga Diagram V5 — Modern Staunton Ebony** vector set uses the same six
shapes for White and Black (different palettes only). It includes a wider,
**cross-free king**, three-point queen, short bishop cut, and
refined on-board proportions.

```tsx
import { gigaDiagram } from "gigaboard/pieces/giga-diagram";
<Chessboard game={game} pieces={gigaDiagram} />;
```

The twelve raw SVG sources ship in `dist/pieces-svg/giga-diagram/`.
The renderer uses data URLs so it works offline without separate asset paths.
With strict CSP, allow `img-src data:`.

Available themes (`gigaboard/themes/*` — 22 tree-shakable palettes):
* **Classic**: `green` (default chess.com), `brown` (tournament wood), `blue` (modern cool contrast), `wood` (warm board), `chesscomGreen`, `chesscomBlue`, `ic`
* **Textured SVG Patterns**: `newspaper` (vintage newsprint grain), `espresso` (rich dark roast grain), `cafeCreme` (warm cafe froth pattern)
* **Tactile Materials**: `canvas`, `leather`, `marble`, `walnut`, `darkWood`
* **Modern & Vibrant**: `neon`, `olive`, `pink`, `purple`
* **Accessibility & Low Vision**: `highContrast` (pure black/white + invert filter), `deuteranopia` (red-green safe), `tritanopia` (blue-yellow safe)

#### Square Textures & Piece Filters

All themes are zero-runtime CSS custom-property dictionaries (`Theme = Partial<Record<string, string>>`). You can supply textured backgrounds, gradients, blend modes, and piece drop-shadows or outlines directly:

```tsx
const customTheme = {
  "--gb-sq-light": "#f0d9b5",
  "--gb-sq-dark": "#b58863",
  "--gb-sq-light-image": "radial-gradient(circle, rgba(255,255,255,0.25) 15%, transparent 16%)",
  "--gb-sq-dark-image": "radial-gradient(circle, rgba(0,0,0,0.18) 15%, transparent 16%)",
  "--gb-sq-image-size": "8px 8px",
  "--gb-sq-blend-mode": "multiply",
  "--gb-piece-filter-white": "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.45))",
  "--gb-piece-filter-black": "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.65))",
};

<Chessboard game={game} theme={customTheme} />
```

---

### 2. Drawing Arrows & Brush Highlights

Support right-click drag arrows and square highlights for streaming and analysis:

```tsx
import { Chessboard, useChessGame } from "gigaboard";

export function AnalysisBoard() {
  const game = useChessGame();

  return (
    <Chessboard
      game={game}
      drawable={{
        enabled: true,
        arrows: [
          { from: "e2", to: "e4", color: "green" },
          { from: "g1", to: "f3", color: "blue" },
        ],
        highlights: [
          { square: "e4", color: "rgba(255, 170, 0, 0.4)" },
        ],
      }}
    />
  );
}
```

---

### 3. Premoves & Fast Pacing

Enable bullet and blitz players to queue premoves smoothly:

```tsx
<Chessboard
  game={game}
  allowPremove={true}
  sound={true}
  haptics={true} // Optional mobile vibration feedback
/>
```

---

### 4. Full Keyboard & Screen Reader Accessibility

Gigaboard is designed for keyboard and screen reader chess:
* **Chess grid navigation**: Grid and gridcell roles, roving tabindex, and coordinate indexing. Default square names are concise: `d2 white pawn` or `d4` when empty, including on static boards.
* **LiveRegion Move Announcer**: Automatically speaks moves in Standard Algebraic Notation (SAN) to screen readers.
* **Accessible Promotion Dialog**: Keyboard arrow trapping, auto-focus, and screen-reader announcements.
* **Custom Speech Labels**: Localize square announcements via `getSquareAriaLabel`.

```tsx
<Chessboard
  game={game}
  getSquareAriaLabel={(square, cell) => `Square ${square}, ${cell ? "occupied" : "empty"}`}
  onSquareFocus={(square, cell) => console.log(`Focused ${square}`)}
/>
```

---

### 5. Server-Side Rendering (Next.js & RSC)

Render static chessboards on the server with zero client JavaScript and 100% hydration parity:

```tsx
import { StaticChessboard } from "gigaboard/server";

export default function Page() {
  return (
    <main>
      <h1>Puzzle of the Day</h1>
      <StaticChessboard fen="r1bqk2r/pp1n1ppp/2p1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQK2R w KQkq - 0 7" />
    </main>
  );
}
```

---

### 6. Native ForcePly Interchange (Board96 & `moves2`) & Move Glyphs

Exchange positions directly as 96-byte GigaChess `Board96` snapshots and canonical 16-bit `moves2` words without FEN or UCI conversion, and optionally display caller-supplied move-quality or evaluation glyphs:

```tsx
import { Chessboard, createBoardModel, createGigachessAdapter } from "gigaboard";

const model = createBoardModel(createGigachessAdapter(board96Bytes));
model.replayPacked(moves2Words, { seek: 12 }); // checked, atomic, undoable

export function ForcePlyBoard({ bytes, lastWord }: { bytes: Uint8Array; lastWord: number }) {
  return (
    <Chessboard
      game={model}
      positionBinary={bytes}
      positionTransition={{ move: lastWord, direction: "forward" }}
      moveGlyph={{ glyph: "!!" }}
    />
  );
}
```

See [ForcePly native benchmarks](https://github.com/forceply/gigaboard/blob/main/docs/forceply-native-benchmarks.md) for measured conversion, replay, mount, allocation, and bundle trade-offs.

---

## 🏛️ Monorepo Architecture

Single `gigaboard` package (`packages/react`) with subpath exports — strict isolation, zero bundle pollution:

| Subpath | Role | Description |
|---|---|---|
| `gigaboard` | Primary UI | High-performance React chessboard component, hooks, WAAPI animations, and canvas arrows. |
| `gigaboard/core` | Headless State | Zero-DOM `BoardModel`, per-byte `Uint8Array(64)` subscription store, and `gigachess` adapter. No React/DOM. |
| `gigaboard/server` | Static SSR | Zero-JS `<StaticChessboard />` for RSC with hydration parity. |
| `gigaboard/pieces/*` | Piece Renderers | Ultra-compact URL-based piece renderers (~660 B per CDN set; embedded default ~2.9 kB gzipped). |
| `gigaboard/themes/*` | Visual Themes | Zero-runtime CSS custom-property palettes (`--gb-*`, ~205 B/theme). |

Migration from split packages: `@gigaboard/core` → `gigaboard/core`, `@gigaboard/pieces/*` → `gigaboard/pieces/*`, `@gigaboard/themes/*` → `gigaboard/themes/*`. Runtime APIs (`<Chessboard>`, `createGigachessAdapter`, `BoardModel`) are unchanged.

---

## ForcePly ecosystem

GigaBoard is the presentation layer; choose your backend independently.

- [GigaChess JS/TS](https://github.com/forceply/gigachess) — The synchronous rules and move adapter used by GigaBoard.
- [GigaChess Rust](https://github.com/forceply/gigachess-rs) — Native Rust backend with compatible Board96 and moves2 interchange.
- [ChessDB](https://github.com/forceply/chessdb) — Typed native database queries for a database-backed frontend.

Try the board in the [ForcePly playground](https://forceply.com/playground).

[Explore ForcePly](https://forceply.com/libraries) · [Architecture and compatibility](https://forceply.com/developers#compatibility)

## 🤝 Upstream & Credits

Gigaboard was created as an MIT-licensed fork of **[`ultrachess-react`](https://github.com/yahorbarkouski/ultrachess-react)** by **Yahor Barkouski** (MIT). We are deeply grateful for Yahor's original pioneering work on per-byte React chessboard subscription architectures.

---

## Contributing

Contributions and accessibility feedback are welcome. For a bug report, include a minimal React reproduction, browser and package versions, and the expected interaction or screen-reader behavior. For performance changes, provide a reproducible workload and baseline. Start with [GitHub issues](https://github.com/forceply/gigaboard/issues).

## 📄 License

[MIT](https://github.com/forceply/gigaboard/blob/main/LICENSE) © 2026 Itshak & Yahor Barkouski. Completely free for open-source, commercial, and proprietary projects.
