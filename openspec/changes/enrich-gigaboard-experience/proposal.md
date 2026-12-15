## Why

Make GigaBoard a native ForcePly consumer with less conversion overhead. Current adapter already uses GigaChess Board96 internally, but public controlled positions and transitions primarily use FEN and UCI.

## What Changes

- Pin verified published GigaChess 0.8.0.
- Evaluate native Board96 position input/output and canonical 16-bit moves2 input, transitions and replay.
- Prioritize measured controlled updates, replay, mounting and grids; retain existing fast paths.
- Add optional compact move-quality glyphs (!, ?, !!, ??, !?, ?!, +−, −+, ±, ∓, =), supplied by the caller.
- Defer themes, editor, generalized annotations, accessories and playground. Prior discovery retained in research.md.

## Capabilities

### New Capabilities

- `gigaboard-rich-board-experience`: native ForcePly interoperability, performance qualification and compact move glyphs.

## Impact

Target 1.10.0; existing FEN/UCI APIs and defaults remain. No new engine, wire format or mandatory dependencies. Publication requires qualification and owner approval.
