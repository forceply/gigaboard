# Adopt GigaChess 0.9.0

## Why

The released 0.9.0 TypeScript engine improves compatibility adapter performance and corrects context-blocker, SquareSet and castling-projection semantics. GigaBoard must consume the exact registry release rather than duplicate, fork or override its engine. Its existing Board96/moves2 contracts remain unchanged.

## What Changes

- Pin the exact public npm GigaChess 0.9.0 package and integrity in the workspace manifest and lockfile; do not carry a second native engine in a combined consumer.
- Verify the existing rule, interactive illegal-move feedback, square-label accessibility, SSR, performance and package budgets without new UI runtime behavior.
- Test a packed artifact in a fresh React 18 and React 19 consumer with the same public GigaChess dependency and report exact deduplication.
- Refresh repository and package README with the actual dependency and release boundary. Prepare a dependency-only patch; do not publish or tag without owner's explicit release decision.

## Impact

`packages/react/package.json`, `bun.lock`, non-publishing consumer qualification, README and release notes. No runtime implementation or public API change, no alternate PGN/rules implementation, no license change.
