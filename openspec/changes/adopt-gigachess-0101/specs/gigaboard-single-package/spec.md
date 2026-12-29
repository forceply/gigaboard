## ADDED Requirements

### Requirement: Exact GigaChess producer-correction dependency
The next GigaBoard dependency patch SHALL use the exact publicly released GigaChess0.10.1 with matching immutable registry integrity, without a duplicated engine or override.

#### Scenario: Single matching engine in a clean external consumer
- **WHEN** a supported React18 or React19 consumer installs the candidate archive and exact registry GigaChess0.10.1
- **THEN** its dependency lock SHALL contain a single matching GigaChess engine
- **AND** existing Board96 and moves2, rejected-move state preservation, SSR and accessible square labels SHALL remain unchanged.
