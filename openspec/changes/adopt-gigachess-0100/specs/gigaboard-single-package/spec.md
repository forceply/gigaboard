## ADDED Requirements

### Requirement: Exact shared GigaChess dependency
The GigaBoard package SHALL use the exact, integrity-qualified GigaChess registry release and avoid bundling an alternate rules engine or requiring package overrides.

#### Scenario: Combined application uses the same published GigaChess version
- **WHEN** a consumer installs the candidate GigaBoard archive together with the exact released GigaChess 0.10.0 and supported React 18 or 19
- **THEN** the package-manager lock graph resolves a single GigaChess instance and the Board96, moves2, interactive legality and accessible SSR contracts remain valid

#### Scenario: Dependency update before publication
- **WHEN** the dependency update is being qualified or merged before a new owner-approved tag
- **THEN** no immutable existing npm version is overwritten or newly published, and documentation distinguishes current registry packages from unreleased main source
