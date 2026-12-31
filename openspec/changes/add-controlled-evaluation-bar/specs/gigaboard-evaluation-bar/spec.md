## ADDED Requirements

### Requirement: Controlled White-perspective score
The opt-in evaluation component SHALL render only the caller-provided White-perspective evaluation, with finite centipawns or a nonzero signed safe-integer mate distance. Unavailable/invalid input SHALL display a neutral bar with no numeric evaluation, distinct from an equal assessed score. It SHALL cap geometry at ±400cp and saturate to the winning side for mate.

#### Scenario: Equal versus unavailable and extreme evaluations
- **WHEN** a caller provides 0cp, positive/negative finite values, signed mate, then null, NaN or zero mate
- **THEN** the bar SHALL reflect the correct linear/clamped share or mate, and unavailable/invalid input SHALL show an unknown indicator and accessible unavailable label rather than a fake 0.0 or a stale value.

### Requirement: Responsive static accessibility and explicit orientation
The component SHALL support physical white/black orientation in vertical and horizontal layouts, independent of writing direction, stable track size, caller-controlled localized labels and decorative mode. It SHALL have no interactive focus stop or live-region announcements. The optional stylesheet SHALL restrict motion to transforms, honor reduced motion and forced colors.

#### Scenario: Caller flips direction and changes score
- **WHEN** scores update continuously and the host changes orientation and direction in LTR or RTL
- **THEN** side placement and label SHALL match the physical orientation and the root track SHALL not resize on score updates.

#### Scenario: Accessible label, unavailable and reduced motion
- **WHEN** a screen reader navigates the bar, a host supplies a localized label or decorative mode, or the user prefers reduced motion
- **THEN** the bar SHALL provide a static descriptive label or be hidden explicitly, with no automatic announcements; motion SHALL stop under reduced motion.

### Requirement: Isolated optional package surface
The component and optional stylesheet SHALL be separately exported as `gigaboard/eval-bar` and `gigaboard/eval-bar.css`, with no new engine/store dependencies or impact to existing root board, core, server or piece bundles. SSR and hydration SHALL be deterministic and supported for React18/19 consumers.

#### Scenario: Packed external consumer and existing application
- **WHEN** an application installs the candidate archive and imports the new subpath, or keeps importing only the existing board
- **THEN** the evaluation UI SHALL work through ESM, CommonJS, typed consumer and SSR entry, and the unchanged existing board bundles and behavior SHALL satisfy their current size and correctness gates.
