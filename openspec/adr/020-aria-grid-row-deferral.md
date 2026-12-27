# ADR 020: Defer ARIA role="row" Grid Wrappers to Preserve Concise Square Speech

- **Status:** Accepted (documentation only; no runtime change or release)
- **Date:** 2026-12-24
- **Context:** Automated `axe-core` WCAG 2.2 AA scans on `gigaboard@1.10.0` (`BoardGrid` and `StaticChessboard`) flag `aria-required-children` and `aria-required-parent` because 64 `role="gridcell"` squares render directly inside `role="grid"` without intermediate `role="row"` wrappers.
- **Decision:** Do **not** modify GigaBoard runtime code, add ARIA row containers, alter keyboard navigation, or cut a new GigaBoard release for the `forceply.com` M0.3a launch.
- **Rationale:** Actual spoken screen-reader usability takes precedence over superficial automated compliance. Excessive table/row/column announcements are unacceptable for chess navigation; concise, chess-specific announcements (such as `"A1, white rook"`) are the priority.
- **Revisit & Verification Rule:** Revisit only if real-device assistive-technology testing identifies a concrete problem or demonstrates a superior solution. Any future semantic change requires comparative VoiceOver, JAWS, and NVDA testing on real devices and must preserve concise square announcements. Prior testing notes are not claimed as independently reproduced here.
