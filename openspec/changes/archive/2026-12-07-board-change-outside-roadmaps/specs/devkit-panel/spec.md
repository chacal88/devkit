<!-- devkit-stage specs result=passed attempt=1 commit=b893c27c4075f23e0998f438526f6985c080c1e1 -->
# Spec Delta

## ADDED Requirements

### Requirement: The roadmap panel draws the changes outside the roadmaps
After the last board and before the who-owes line, the roadmap panel SHALL draw a block headed
`Fora dos roadmaps` (`Outside the roadmaps`) with its count, the note
`Changes não terminadas que nenhum roadmap lista` (`Unfinished changes that no roadmap lists`) and
one line per row of the board's `outside`, drawn as a line under In progress. With no such row the block SHALL not be drawn.

#### Scenario: One change outside
- **WHEN** the board's `outside` holds `loose`, running at its implementation stage, on this clone, and the boards are those of the scenario "Two boards"
- **THEN** after `alpha`'s last line the panel reads the heading `Fora dos roadmaps` with `1`, the note, the line of `loose` with its stage count, sub line and marks as a card under In progress reads them, and its machine row with `Abrir`, then the who-owes line, in English `Outside the roadmaps` and `Unfinished changes that no roadmap lists`

#### Scenario: The press
- **WHEN** the person presses the line of `loose` in the block, or its `Abrir`
- **THEN** the pane shows the change panel of `loose`, and no session is opened, listed or sent to

#### Scenario: A change outside on another machine
- **WHEN** the board's `outside` holds `s` open only on the machine `avell`
- **THEN** its line reads `aberta em avell`, with no machine row and no press

#### Scenario: A change outside never read
- **WHEN** a row of `outside` carries `state` null on this clone
- **THEN** its line has no dots, no stage count and no who-acts text, and still its machine row with its Open press

#### Scenario: Nothing outside
- **WHEN** the board's `outside` is empty, or the board answer has no `outside` key
- **THEN** no heading, note or line of the block is drawn, and the who-owes line follows the last board as before

#### Scenario: The rows carry the states
- **WHEN** the board's `outside` holds `loose` with its state entry, in a session on no change's branch
- **THEN** no `state --change` runs for `loose`, and its line draws from its row's entry

### Requirement: The figures over the boards leave the outside changes out
The counts line under the Now box, the Now box and the band's roadmap line SHALL count only the
roadmaps' changes; a row of the board's `outside` SHALL change none of their figures.

#### Scenario: A change outside waiting for the owner
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds one change waiting for the owner and one running
- **THEN** the counts line still reads `entregues 5 · trabalhando 3 · esperando você 2 · na fila 3 · esperando outra change 1`, the Now box counts 2 changes waiting for the owner, and the band reads the same figures as without them

## MODIFIED Requirements

### Requirement: The roadmap panel ends with who owes the next action
After the last board and the block of the changes outside the roadmaps, and before the help link, the
roadmap panel SHALL draw one line `quem deve: você (n) · agentes (m)` (`who owes: you (n) · agents (m)`),
where n is the Now box's count of the changes waiting for the owner plus the outside changes waiting for
the owner, and m the working count of the counts line plus the other outside changes in progress. With
no roadmap it SHALL draw none.

#### Scenario: The figures of the counts line
- **WHEN** the boards are those of the scenario "Two boards"
- **THEN** after `alpha`'s last line the panel reads `quem deve: você (2) · agentes (3)`, in English `who owes: you (2) · agents (3)`, then the help link's space, then the help link

#### Scenario: Nothing waits
- **WHEN** one board holds `a` and `b` in progress, both running, and nothing stuck
- **THEN** the line reads `who owes: you (0) · agents (2)`

#### Scenario: Changes outside the roadmaps
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds `o1` waiting for the owner, `o2` running, `o3` whose state was never read and `o4` open only on the machine `avell`
- **THEN** the line reads `quem deve: você (3) · agentes (6)`, in English `who owes: you (3) · agents (6)`

#### Scenario: A change outside that is archived
- **WHEN** a row of `outside` carries a state entry whose state is `archived`
- **THEN** it counts neither for you nor for the agents
