## ADDED Requirements

### Requirement: User-initiated illegal move event
GigaBoard SHALL report a genuine rejected user move from a piece of the side to move through the optional `onIllegalMove` callback exactly once, with its source and target square indices. Rejection MUST NOT advance position or history or emit an accepted-move cue. The event SHALL be independent of visual flash and accepted-move audio settings.

#### Scenario: Move that leaves the own king in check
- **WHEN** a user attempts such a move through drag, click-to-move or native keyboard navigation
- **THEN** the callback receives the attempted squares exactly once and the position remains unchanged.

#### Scenario: Cancellation and other non-moves
- **WHEN** a user changes selection, cancels a drag or promotion, releases off-board or on the origin, queues a premove, or interacts with a view-only board
- **THEN** no illegal-move event is reported.

#### Scenario: Programmatic change or accepted move
- **WHEN** a position changes programmatically or a legal user move is accepted
- **THEN** no illegal-move event is emitted and the existing accepted-move feedback contract remains unchanged.
