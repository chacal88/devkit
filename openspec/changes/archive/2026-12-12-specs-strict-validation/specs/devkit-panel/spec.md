<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: The roadmap panel draws who owes the next action before its help link
After the last board and the block of the changes outside the roadmaps, and before the help link,
the roadmap panel SHALL draw one line `quem deve: você (n) · agentes (m)` (`who owes: you (n) ·
agents (m)`). With no roadmap it SHALL draw none.

#### Scenario: The figures of the counts line
- **WHEN** the boards are those of the scenario "Two boards"
- **THEN** after `alpha`'s last line the panel reads `quem deve: você (2) · agentes (3)`, in English `who owes: you (2) · agents (3)`, then the help link's space, then the help link

### Requirement: The who-owes line counts the owner's waits and the agents' work
In the who-owes line of the roadmap panel, n SHALL be the Now box's count of the changes waiting for
the owner plus the outside changes of this clone waiting for the owner, and m the working count of
the counts line plus the other outside changes in progress, a change open on another machine among
them whatever its row's state says.

#### Scenario: Nothing waits
- **WHEN** one board holds `a` and `b` in progress, both running, and nothing stuck
- **THEN** the line reads `who owes: you (0) · agents (2)`

#### Scenario: Changes outside the roadmaps
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds `o1` waiting for the owner, `o2` running, `o3` whose state was never read and `o4` open only on the machine `avell`
- **THEN** the line reads `quem deve: você (3) · agentes (6)`, in English `who owes: you (3) · agents (6)`

#### Scenario: A change outside on another machine waiting for the owner
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds only `o4`, open only on `avell`, its row's state `waiting-for-owner`
- **THEN** the line reads `quem deve: você (2) · agentes (4)`, and the Now box, the counts line and the band read as without `o4`

#### Scenario: A change outside that is archived
- **WHEN** a row of `outside` of this clone carries a state entry whose state is `archived`
- **THEN** it counts neither for you nor for the agents

## REMOVED Requirements

### Requirement: The roadmap panel ends with who owes the next action
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The roadmap panel draws who owes the next action before its help link", "The who-owes line counts the owner's waits and the agents' work"; every scenario of this requirement is under exactly one of them, unchanged.
