# Add controlled evaluation and notation presentation components

## Why
ForcePly consumers need the same polished, accessible chess presentation primitives without each application's duplicate score layout, navigation or evaluation bar. GigaBoard is the reusable chess UI library, not an application, engine, PGN parser or game persistence service. Promote reusable presentation behavior of the owner’s BlindBase and NVChess into clean independent APIs; let each product own game/position state and data admission.

## What Changes
- An optional `gigaboard/eval-bar` component and `gigaboard/eval-bar.css`: controlled White-perspective CP/mate score, honest unavailable state, orientation, vertical/horizontal display, explicit localized labels and reduced-motion/high-contrast behavior. This component is implemented and separately testable.
- A proposed opt-in `gigaboard/notation` UI plus a renderer-independent controller (separate subpath, final names subject to API review). Explicit stable node IDs, ordered children, current node and externally owned edit and navigation actions; safe projection of arbitrary starting positions and main lines with nested variations. A live application's official line cannot be changed by personal edits. No notation runtime implementation until proposal review.
- Compact horizontal mobile, classic White/Black paired rows, wider multi-column and inline variation layouts, controlled disclosure and selection, optional comments/NAGs/evaluation/clock/result rendering; host placement and board sizing remain independent.
- Accessibility-first, scalable reading and navigation, real keyboard/AT/device qualification, explicit live-follow semantics, and packed package/bundle gates.
- No new root imports, mandatory dependencies, duplicate PGN/SAN parser, chess rules, data persistence or global keyboard shortcuts.

## Impact and sequencing
Single additive minor release candidate 1.11.0, including both capabilities, not an EvalBar-only release. First qualify the already implemented isolated evaluation component and approve the notation contract; then implement and independently qualify notation, validate representative consumer adapters, and seek separate owner authorization. No merge, tag, publish or consumer migration prior to the agreed review and release gates. Existing board APIs and package entrypoint bytes/budgets must remain unchanged.
