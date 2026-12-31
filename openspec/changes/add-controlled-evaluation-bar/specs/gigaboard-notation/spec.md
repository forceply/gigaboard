## ADDED Requirements

### Requirement: Controlled stable notation identity
The optional notation controller and UI SHALL consume host-owned typed graph data with opaque stable node IDs, explicit roots, ordered children, selection and provenance/capabilities. They SHALL NOT parse PGN, validate chess legality independently, own the board, mutate data implicitly, or require app-private modules. Root position side/fullmove SHALL determine numbering, including detached setup and black starts.

#### Scenario: Arbitrary starting position and root alternatives
- **WHEN** a root starts with Black to move at fullmove 37 and has two legal child moves supplied by the host
- **THEN** the notation displays 37... for the first actual move and both branch choices are reachable before any main-line move, without fictitious White moves.

#### Scenario: Stable identity under revision
- **WHEN** host reorder/promotion or live append changes ordered children without changing existing node identities
- **THEN** selection and disclosure remain attached to node IDs, not array offsets; missing/invalid graph edges fail safely and cycles cannot block rendering.

### Requirement: Independent responsive notation presentation
The UI SHALL offer compact horizontal mobile, classic paired White/Black rows, and wide multi-column layouts, with score-container sizing and host placement. Inline nested variations SHALL have a single logical anchor/reading order; selected moves SHALL remain reachable and visible inside the score without scrolling the board/page. Host-supplied comments, NAGs, eval, clocks and results SHALL remain optional and text-safe.

#### Scenario: Mobile nested variation
- **WHEN** a narrow mobile score contains a deep active variation
- **THEN** the required branches reveal, the selected move is visible inside the score, touch targets are accessible, and the board/page does not scroll as a side effect.

#### Scenario: Wide score and metadata
- **WHEN** a host requests a multi-column wide layout with comments and NAGs
- **THEN** each move is represented once, reading order follows chess order, metadata is associated with its node and the board geometry remains unchanged.

### Requirement: Accessible scoped reading and focus
Notation SHALL expose concise unique move activation targets, current selection, explicit disclosure, keyboard navigation and deterministic focus restoration without global shortcut hijacking, live-region flooding, or changing focus held outside the component. It SHALL honor reduced motion, forced colors, zoom, localized labels and keyboard/touch parity.

#### Scenario: Collapsing or deleting focused line
- **WHEN** the current focus target becomes unavailable due to branch collapse or a host-confirmed edit
- **THEN** focus returns to its surviving visible fork, ancestor or root rather than the document body, without moving focus owned by another pane.

#### Scenario: Keyboard and screen-reader operation
- **WHEN** a user enters the notation, reads or activates moves/branches and exits
- **THEN** the scoped reading path and board selection are deterministic, each move has concise accessible naming, and host return action is available without stealing editable-field keystrokes.

### Requirement: Official live integrity and controlled edits
Broadcast mode SHALL keep official source lines immutable to personal actions; user analysis and detached contexts SHALL be distinct nodes/roots. Controlled actions SHALL identify node and revision and require host validation. Live provider appends or corrections SHALL NOT overwrite personal history, steal focus, or change selected position except an explicitly host-enabled follow-live policy at the official tip.

#### Scenario: Personal analysis during new official move
- **WHEN** a new official move arrives while a user studies a historical position or personal branch
- **THEN** the official line updates without changing user selection or destroying personal branches.

#### Scenario: Editing and stale revision
- **WHEN** a user promotes/deletes a personal branch or requests an action on a removed node
- **THEN** the host may accept or reject the explicit revision-bound action; the UI does not mutate the official line, invent a successful edit or corrupt the current graph.

### Requirement: Bounded scalable rendering and optional imports
The controller SHALL use iterative bounded graph processing, indexed lookup and an incremental or bounded visible projection. The UI SHALL support at least 20,000-deep and 100,000-node synthetic graphs without stack overflow and keep hot navigation or stable append from full-tree recalculation/reconciliation. Release qualification SHALL report measured latency/memory/bundle and parity, packed React18/19 and real-browser accessibility, with physical AT signoff or explicit owner disposition. Existing board entrypoint behavior and performance budgets SHALL remain unchanged.

#### Scenario: Large graph and stable live append
- **WHEN** a 100,000-node graph is projected and a move selection or one official-tip append occurs
- **THEN** every node is reachable in correct reading order, work is bounded by changed/visible entries, focus remains valid and measured acceptance evidence records actual cost without false benchmark claims.

#### Scenario: Existing consumer import
- **WHEN** an application imports only the original board/root/server/core entries
- **THEN** no notation/evaluation runtime or CSS is included and existing entry output and performance constraints remain unchanged.
