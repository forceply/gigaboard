## ADDED Requirements

### Requirement: Composable visual presentation
GigaBoard SHALL offer optional coherent visual presentation controls while maintaining the default board appearance and square geometry.

#### Scenario: Resize and orientation
- **WHEN** a framed board is resized or flipped
- **THEN** pieces, markers, pointer mapping and coordinates SHALL stay aligned without a transient size or placement flash

#### Scenario: Accessible appearance
- **WHEN** a user selects a contrast preset or reduced motion
- **THEN** focus, check, move and annotation states SHALL remain distinguishable without reliance on color alone and animations SHALL respect the preference

### Requirement: Unified accessible interaction
GigaBoard SHALL apply equivalent input permission and confirmed-move lifecycle semantics across mouse, touch, keyboard and premove.

#### Scenario: Cancelled move
- **WHEN** a drag, selection, or promotion is cancelled or stale
- **THEN** the board SHALL restore coherent focus and position without a confirmed move event or feedback

### Requirement: Composable annotations and editor
GigaBoard SHALL extend the existing annotation model with typed, independently owned marker groups and accessible interaction while preserving arrows and engine state.

#### Scenario: Controlled position and markers
- **WHEN** a position and managed annotations are updated together
- **THEN** the board SHALL display one coherent state and clearing user drawings SHALL NOT erase unrelated managed groups

#### Scenario: Editing a draft
- **WHEN** an editor contains a non-playable position
- **THEN** it SHALL permit draft editing but SHALL report validation errors before exporting it as a verified playable position

### Requirement: Lightweight presentation and evidence
GigaBoard SHALL preserve default interaction performance and support lean read-only presentation with optional extras independently importable.

#### Scenario: Idle diagrams
- **WHEN** an unanimated read-only grid is idle
- **THEN** it SHALL perform no continuous animation work or unnecessary engine initialization and SHALL maintain a usable accessible description

#### Scenario: Competitive qualification
- **WHEN** a candidate is proposed for release
- **THEN** equivalent matched workloads, visual and accessibility evidence, current registry dependency identity, asset/code provenance and all material adverse measurements SHALL be independently reviewed before owner-approved publication
