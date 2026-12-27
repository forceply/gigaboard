## Why
The board rejects illegal moves internally. Hosts only receive successful moves, so blind and low-vision users can miss the visual red flash entirely.

## What Changes
- Add an optional, typed `onIllegalMove` event for genuine rejected drag, click and native keyboard moves.
- Preserve existing accepted-move sound keys and consumer-owned playback; no new bundled audio or required callback.
- Distinguish gestures, premoves, cancelled promotions and programmatic changes from actual rejected user moves.

## Impact
- Affected spec: confirmed-position-move-feedback.
- Affected code: React board, click-to-move hook, public typings and tests.
