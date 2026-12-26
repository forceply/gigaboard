## ADDED Requirements

### Requirement: Concise accessible chess square names
Interactive and static boards SHALL expose the coordinate plus color and piece for an occupied square and the coordinate alone for an empty square, without adding row or column speech to the name. Custom host label callbacks SHALL remain authoritative. Interactive labels SHALL update on changed square bytes.

#### Scenario: Touch or keyboard exploration
- **WHEN** a screen reader encounters a square occupied by a white pawn
- **THEN** the accessible name identifies its coordinate and white pawn, without additional descriptive text

#### Scenario: Empty square after a move
- **WHEN** the pawn moves away from its original square
- **THEN** that square has only its coordinate as the accessible name, and the destination identifies the pawn

#### Scenario: Host localization
- **WHEN** a host supplies a custom square label callback
- **THEN** the exact callback output is rendered, including localized names
