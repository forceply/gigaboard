## ADDED Requirements

### Requirement: Native ForcePly position interchange
GigaBoard SHALL support qualified native Board96 interchange without requiring FEN conversion on the native path.

#### Scenario: Owned position input
- **WHEN** a valid native position is admitted
- **THEN** its complete state SHALL be preserved and subsequent caller mutation SHALL NOT change the board

#### Scenario: Invalid position
- **WHEN** native input is invalid
- **THEN** the existing position and history SHALL remain unchanged

### Requirement: Canonical packed moves
GigaBoard SHALL support checked canonical moves2 input without UCI conversion or coordinate reinterpretation.

#### Scenario: Replay and special moves
- **WHEN** packed moves are played or replayed
- **THEN** state, history contract, special moves and confirmed callbacks SHALL match the corresponding qualified native engine behavior

### Requirement: Performance qualification
Native and existing paths SHALL be compared using equivalent conversion and end-to-end workloads.

#### Scenario: Measured regression
- **WHEN** native integration or rendering changes introduce material costs
- **THEN** the costs SHALL be disclosed and require explicit acceptance before release

### Requirement: Optional move glyph
GigaBoard SHALL offer optional caller-supplied move-quality and evaluation glyphs without computing evaluations.

#### Scenario: Position transition
- **WHEN** the annotated move changes or is cleared
- **THEN** the glyph SHALL follow the correct destination and accessible description without layout shift
