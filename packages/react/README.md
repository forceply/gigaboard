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

**GigaBoard 1.10.3** uses exact [GigaChess 0.10.1](https://forceply.com/libraries/gigachess) as its single external rules engine. Applications sharing an engine should use the matching pair: `gigaboard@1.10.3` and `gigachess@0.10.1`. The prior published GigaBoard1.10.2 remains pinned to GigaChess0.10.0; do not mix exact versions or override its engine. See the [dependency qualification](https://github.com/forceply/gigaboard/blob/main/docs/gigachess-0101-integration.md).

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


## Opt-in evaluation bar

`gigaboard/eval-bar` is a standalone controlled presentation component, not an evaluation engine. Import the optional stylesheet for smooth transform-only motion, reduced motion, and forced-colors support; the bar's geometry and accessible label work without it (instant updates). The main board entry is unchanged.

```tsx
import { EvalBar, type Evaluation } from "gigaboard/eval-bar";
import "gigaboard/eval-bar.css";

const evaluation: Evaluation | null = { kind: "cp", value: 125 };

// Give the wrapper the board height; the bar fills it.
<div style={{ height: 320 }}>
  <EvalBar evaluation={evaluation} orientation="white" />
</div>

<EvalBar evaluation={{ kind: "mate", value: -3 }} direction="horizontal" orientation="black" />
```

* The value is always from White's point of view: positive White, negative Black. `cp` uses centipawns, `mate` uses a nonzero signed integer distance. A pawn moves the split by an eighth, capped at ±400cp; this is not a win-probability bar. A mate fills the winning side. `null`, missing or invalid score means unavailable (neutral overlay and em dash), not 0.0.
* White orientation means White at the bottom (vertical) or left (horizontal), independent of document RTL. The lead-side numeric label stays at that end, flips with orientation and uses bounded magnitude; default label is unsigned visually and the accessible description explicitly names the advantaged side. The optional localized `ariaLabel` and `labelText` override the supplied text; pass a localized unavailable label when evaluation is absent.
* Noninteractive static accessible image, no live region or focus stop. Set `decorative` when an existing engine panel already provides the same score. Hosts own flip buttons, keyboard controls, score freshness and engine subscriptions. Pass `null` on a position/evaluation mismatch; do not display a score from the prior position. If the engine already normalizes White POV, do not invert twice.
* `className`/ `style` let the host size the bar or use CSS custom properties `--gigaboard-eval-thickness`, `--gigaboard-eval-white`, `--gigaboard-eval-black`, `--gigaboard-eval-white-ink`, `--gigaboard-eval-black-ink`, `--gigaboard-eval-border` and `--gigaboard-eval-unknown`. Choose contrasting ink/background colors. Default vertical size fills parent height, horizontal width fills parent width.
* The element can be server rendered with React 18 or 19 and hydrated without an independent client store. No extra dependencies, timers or subscriptions.

For host migration: keep the existing evaluation/source selection and normalize the sign at the host boundary; adapt the app's cp/mate fields into `Evaluation`, use the same board orientation, and render any separately interactive orientation controls beside the bar. Where engine scores are announced by another active region, use `decorative` to avoid duplicate screen-reader output.

## Opt-in move notation and move context

The notation is independent of the chessboard. Import the controller separately in Node or a worker (no React/DOM), and the React view and CSS only where required. The host supplies parsed, legal moves and owns board selection, edits and persistence.

```tsx
import { createNotationController, type NotationGraph } from "gigaboard/notation-controller";
import { Notation, MoveContext } from "gigaboard/notation";
import "gigaboard/notation.css";

const graph: NotationGraph = {
  revision: "game-1",
  rootId: "start",
  startingSide: "black",
  startingFullmove: 37,
  nodes: [
    { id: "start", parentId: null, children: ["a", "b"], provenance: "official" },
    { id: "a", parentId: "start", children: [], san: "Kh7", provenance: "official" },
    { id: "b", parentId: "start", children: [], san: "Kg8", provenance: "personal", operations: ["delete"] },
  ],
};
const controller = createNotationController(graph);
// In React, retain the controller for one admitted graph revision.
<Notation key={controller.rootId} controller={controller} selectedId={selectedId} onSelect={setSelectedId}
  onAction={handleRevisionBoundAction} layout="auto" />
<MoveContext controller={controller} selectedId={selectedId} onSelect={setSelectedId} />
```

* Use opaque stable IDs, not index paths or SAN. Root specifies starting side/fullmove; source nodes and personal/detached nodes remain separate. The first child is continuation for authored lines. An official line admits at most one official child, which must appear first; personal branches remain alternatives even while no official continuation exists. An independent detached setup uses its own root/controller (key the view by root ID when switching games).
* Graph construction validates single-root reachability, identity, parent edges, duplicates, cycles, required SAN and metadata before returning. Catch an invalid graph at the host boundary and retain the last valid controller or display an explicit error. Constructor is iterative and indexes each move once. Rebuild from a validated graph for structural edits/reorder/provider correction. `controller.append` admits a new continuation of a line tail atomically with previous/new revisions, and does not rewrite existing personal branches or select a new board position. The host decides whether to follow the live tip. No PGN parsing/legal move inference is included.
* `layout="auto"` uses score-container width: a separate compact navigator on narrow containers (complete move tiles, adjacent navigation, explicit Main line / Parent line navigation and Variation/Subvariation state; **All moves** expands the main score, **Expand variation** expands the current branch), classic White/Black complete pairs elsewhere. Explicit `compact`, `inline`, `paired`, `wide` overrides are available; wide groups never split a numbered pair. Initial position has its own control, not a fake move, and alternatives follow the move they replace. Host owns placement beside/above/below board, not board geometry. Scroll handling stays within the score; windows and branch pages keep large score rendering bounded. Deep/long expanded lines offer a focused line view with a return-to-parent control. The desktop navigation toolbar may be omitted with `showNavigation={false}` (the setup control remains); compact always retains its adjacent navigation.
* Native buttons provide concise numbered move labels, `aria-current`, expandable branch choices and scoped keyboard arrows/Home/End. Enter/Space activate; optional `onReturn` handles Backspace/Escape inside notation only. Comments are plain text; NAG/eval/clock labels can be supplied, and displayed metadata may be hidden. No global keyboard handlers or live announcement spam. `formatMove`, `formatMoveLabel` and localized `labels` provide host copy/notation. No attempt to override screen-reader commands outside the view.
* The optional `onAction` callback receives an explicit node ID, revision and operation, and only appears for host-authorized operations. Official/detached source nodes are read-only; personal promotion cannot promote across an official parent. Host revalidates, applies or rejects the request and returns a new controller after edits. No implicit data mutation.
* CSS variables `--gb-score-font-size`, `--gb-score-max-height`, `--gb-score-surface`, `--gb-score-subtle`, `--gb-score-ink`, `--gb-score-muted`, `--gb-score-border`, `--gb-score-accent`, `--gb-score-active`, `--gb-score-active-ink` and `--gb-score-radius` can be overridden on the view. Theme defaults respect the local color scheme and forced colors; controls use 44 CSS px minimum height. Host controls text zoom, theme and board dimensions.
* BlindBase/ChessCoachPal adapters should supply their existing game-tree IDs and preformatted SAN, annotations, node-specific evaluation, operations and host move selection. NVChess should map its official/personal/detached workspace and append official moves without following unless the host explicitly enables live follow. Keep application-specific stores, legal chess engine, PGN import/export, speech preferences and shortcut routing outside this library. MoveContext can be used independently above/below a board, or as an opt-in companion to notation: its explicitly labelled Last move is the move arriving at the current position, Next moves shows the normal continuation, and Variations are separate alternatives. Optional comments are provided in the separate context; previous-position navigation stays in the score.

The package contains no new runtime dependencies, parser or chess engine. Existing board-only imports remain independent. The offline review lab can be built from a built workspace with `bash scripts/build-notation-preview.sh /path/to/new-preview-directory` and opened from its index.html; it needs no server or network.

### Optional anchored move action menu

For editable analysis, import `NotationEditor` from `gigaboard/notation-editor` and wrap a controlled `Notation` with the same `controller`, `onSelect`, and `onAction`. Right-click a move or collapsed branch preview, or use Shift+F10 / the context-menu key. The independently bundled popup offers only revision-valid host-authorized actions; arrow keys, Home/End, Escape and native buttons provide keyboard navigation. Existing Notation Actions buttons remain the touch and screen-reader alternative. Host owns all graph mutation, destructive confirmation, annotation UI, history and persistence; the package never imports a chess engine or mutates a game. The optional editor lab demonstrates real Board96/moves2 legal branch creation, local promotion, confirmed deletion, comments and undo.

```tsx
import { NotationEditor } from "gigaboard/notation-editor";
<NotationEditor controller={controller} onSelect={setSelectedId} onAction={onAction}>
  <Notation controller={controller} selectedId={selectedId} onSelect={setSelectedId} onAction={onAction} />
</NotationEditor>
```


Notation's ordinary score uses numbered SAN, individual side tiles and indented branch rails, not repetitive visible explanatory labels; full semantic branch names, parent/root controls and selected state remain accessible. A host placing compact notation above its board can set `--gb-score-compact-details: none` on the notation container to retain a single strip; the labelled expand control still exposes the full annotated current line, including branches and comments. MoveContext is separately opt-in. The optional editor popup scales to the selected move's font size and maintains menu focus even when choosing a previously collapsed branch.
