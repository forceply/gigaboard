## Why

GigaBoard 1.9.0 already offers a fast accessible board, editor, sophisticated arrows, themes, local artwork, sounds and SSR. Competing boards expose useful polish, more flexible annotation and input contracts, and low-overhead read-only presentation. The next feature release should be richer and more attractive while retaining the performance and accessibility advantages.

## What Changes

- Add opt-in visual presentation controls, professionally composed theme presets, and a live customization showcase.
- Unify move input policies across mouse, touch, keyboard and assistive technology; improve gesture cancellation and promotion/editor ergonomics.
- Extend existing annotations with typed square markers, badges, layers, persistence and touch/keyboard drawing; add optional analysis and teaching components.
- Improve position-editor tooling, lightweight controlled/read-only views, and multi-board rendering.
- Upgrade to published, verified GigaChess 0.8.0 (not a local archive); keep engine ownership and public API coherent.
- Research and adapt appropriately licensed competitor techniques, with explicit code/artwork provenance; qualify correctness, visual quality, accessibility, resource and interaction performance.
- Deliver documented examples, refreshed competitive benchmarks, README and package metadata.

## Capabilities

### New Capabilities

- `gigaboard-rich-board-experience`: composable visual customization, accessible input, annotations, teaching/editor tools and lightweight views.

### Modified Capabilities

None of the existing behavioral requirements are relaxed. Existing editor, arrows, drag, sound, adapter and null-move specifications remain binding.

## Impact

React 18/19 package, optional subpath exports, examples and docs playground, core interaction state, rendering and test lab. Recommend 1.10.0 rather than the previously contemplated dependency-only 1.9.1; no production release until the feature candidate is qualified and authorized. No duplicate board engine or forced migration to a new framework.
