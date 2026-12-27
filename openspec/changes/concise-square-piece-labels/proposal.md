## Why
VoiceOver touch exploration of occupied squares announces only the coordinate; the 1.10.0 default omits current piece identity. This is a library-wide accessibility defect, not a website defect.

## What Changes
- Name occupied squares using coordinate, color and piece; name empty squares using coordinate only.
- Retain existing grid, roving focus, custom localized label callback, and byte-scoped subscriptions; no row wrappers or extra announcements.
- Match default static-board semantics with interactive board.

## Impact
Interactive and zero-JS static board accessible labels. No public API or new dependencies. The existing move/drag commit budgets remain gates; actual AT speech verification remains separate from automated label tests.
