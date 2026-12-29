# Adopt exact GigaChess 0.10.1

## Why
GigaChess fixes PGN producer corruption in its owning library; GigaBoard must converge on the exact released engine to preserve single-engine deduplication in consumers.

## What Changes
- Pin registry GigaChess0.10.1 and exact SRI in the workspace package and frozen lock.
- Qualify existing Board96/moves2, rejected-move and accessibility boundaries, SSR, packed React18/19 and one-engine lock without changing GigaBoard runtime source.
- Keep existing GigaBoard1.10.2 immutable; separate version stamp/publication decision.

## Impact
- Affected specs: gigaboard-single-package.
- Affected code: package manifest and lock only; docs and qualification evidence.
