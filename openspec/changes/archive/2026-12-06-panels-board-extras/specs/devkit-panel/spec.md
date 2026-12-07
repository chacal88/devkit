<!-- devkit-stage specs result=passed attempt=1 commit=45e7d5b3d58b820e95886752cbac4e1b70333db5 -->
# Spec Delta

## ADDED Requirements

### Requirement: The roadmap panel counts the work of every board in one line
Once, under the Now box and above the first board's rounds strip, the roadmap panel SHALL draw one
line of five counts over every roadmap, an id on two boards counted once: delivered (the archived
lines), working (the changes in progress not waiting for the owner), waiting for you (the Now box's
count), in line (Ready to start) and waiting on another change. With no roadmap it SHALL draw none.

#### Scenario: Two boards
- **WHEN** `default` has 3 archived lines, in progress `a` running, `w` waiting for the owner, `s` open on the machine `avell` and `u` whose state was never read, ready `r1` and `r2`, `x` waiting for `a` and `k` stuck, and `alpha` has 2 archived lines, `a` in progress and `r1` and `r3` ready
- **THEN** the line reads `entregues 5 · trabalhando 3 · esperando você 2 · na fila 3 · esperando outra change 1`, in English `delivered 5 · working 3 · waiting for you 2 · in line 3 · waiting on another change 1`

#### Scenario: The line keeps the Now box and the rounds in place
- **WHEN** the roadmap panel is drawn on the six boards of this repository's board fixture
- **THEN** the counts line comes right after the Now box's last line and before the rounds heading, it is drawn once, and the title, the first board's header and the Now box read as before

#### Scenario: No roadmap
- **WHEN** the board lists no roadmap
- **THEN** no counts line is drawn

### Requirement: The roadmap panel ends with who owes the next action
After the last board and before the help link, the roadmap panel SHALL draw one line
`quem deve: você (n) · agentes (m)` (`who owes: you (n) · agents (m)`), where n is the Now box's count
of the changes waiting for the owner and m the working count of the counts line. With no roadmap it
SHALL draw none.

#### Scenario: The figures of the counts line
- **WHEN** the boards are those of the scenario "Two boards"
- **THEN** after `alpha`'s last line the panel reads `quem deve: você (2) · agentes (3)`, in English `who owes: you (2) · agents (3)`, then the help link's space, then the help link

#### Scenario: Nothing waits
- **WHEN** one board holds `a` and `b` in progress, both running, and nothing stuck
- **THEN** the line reads `who owes: you (0) · agents (2)`

### Requirement: A card of this clone names its machine and opens its change
Each line under In progress of a change on this clone SHALL carry one more row, after its stage marks:
this machine's name and an `Abrir` (`Open`) press that shows that change's panel in the pane, as the
press on the card's id does, and opens no session. A line open on another machine SHALL keep its
`aberta em <machine>` row and carry no Open press. The row SHALL change no other text of the card.

#### Scenario: A card with a machine name
- **WHEN** the pane draws a running card of this clone with stage marks and a `since` 12 minutes old, and this machine's name is `mesa-7`
- **THEN** the card reads its id, its stage count, its sub line ending `· Claude age · 12 min` and its marks as before, then a row `mesa-7` with the press `Abrir`

#### Scenario: A card never read
- **WHEN** a card of this clone has no state read
- **THEN** it still carries the machine row with its Open press, and no sub line, stage count or marks

#### Scenario: A card on another machine
- **WHEN** the board lists `s` open only on the machine `avell`
- **THEN** its card reads `aberta em avell` as before, with no machine row and no press, Open or other

#### Scenario: The Open press
- **WHEN** the person presses `Abrir` on the card of `a`
- **THEN** the pane shows the change panel of `a`, and no session is opened, listed or sent to

### Requirement: The pane reads this machine's name once and draws it only on the pane
When the pane opens in a devkit project it SHALL run `hostname` once, with no `--lang`, and take its
first line up to its first dot, each character outside letters, digits, `.`, `_` and `-` made a dash,
at most 64 characters. It SHALL keep the name in memory only and draw it only on the pane; the text of
`/devkit-panel status` and the status tool SHALL read `esta máquina` (`this machine`) in its place.

#### Scenario: Once per opening
- **WHEN** the pane opens, then Refresh is pressed, a turn ends and the timer ticks
- **THEN** `hostname` ran once, after the branch read and before the board read, and a second opening runs it once more

#### Scenario: A name with a domain
- **WHEN** `hostname` prints `mesa-7.local`
- **THEN** the cards of this clone read `mesa-7`

#### Scenario: No name
- **WHEN** `hostname` fails, passes its time limit, prints nothing, or prints a name that does not start with a letter or digit
- **THEN** the cards of this clone read `esta máquina` (`this machine`), and the other reads of the opening still run

#### Scenario: The text form never names the machine
- **WHEN** `hostname` prints `mesa-7` and the session sends `/devkit-panel status roadmap`, or the model calls the status tool
- **THEN** each card of this clone prints `esta máquina · Abrir`, and no printed line holds `mesa-7`

#### Scenario: Outside a devkit project
- **WHEN** the pane opens in a project that did not choose devkit
- **THEN** `hostname` does not run
