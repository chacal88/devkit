<!-- devkit-stage specs result=passed attempt=1 commit=b893c27c4075f23e0998f438526f6985c080c1e1 -->
# Spec Delta

## ADDED Requirements

### Requirement: The JSON board lists the unfinished changes no roadmap lists
`roadmap-loop.mjs status --board` SHALL print a top-level `outside` array beside `roadmaps` and
`invalid`, `version` still 1: one row per change unfinished in this clone, or open on another machine by
its claim on `origin`, that no valid roadmap lists, with the keys `id`, `machine`, `phases` and `state` of
an in-progress row. A row of this clone SHALL carry the state command's entry for the change.

#### Scenario: A change no roadmap lists
- **WHEN** the change `loose` is unfinished in this clone with three phases in its `tasks.md`, the roadmaps `default` and `alpha` do not list it, and `status --board --lang en` runs
- **THEN** it exits 0 and `outside` is `[{ "id": "loose", "machine": null, "phases": 3, "state": <entry> }]`, `<entry>` the object `change-loop.mjs state --change loose --lang en` prints for `loose` less its `stageResults`

#### Scenario: Every unfinished change is listed
- **WHEN** every unfinished change of the project is a line of some roadmap
- **THEN** `outside` is an empty array

#### Scenario: No roadmap
- **WHEN** the project has no valid roadmap file
- **THEN** `roadmaps` and `outside` are empty arrays and the exit code is 0

#### Scenario: A change another roadmap lists
- **WHEN** `a1` is unfinished in this clone and only the named roadmap `alpha` lists it
- **THEN** `a1` is not under `outside`, and `alpha`'s board places it as before

#### Scenario: Roadmap lines the text board files outside
- **WHEN** a roadmap holds a line ticked but not archived, a line archived with its line unticked and a line whose change began under the previous script
- **THEN** none of the three is under `outside`

#### Scenario: A change open only on another machine
- **WHEN** a change no roadmap lists is not unfinished here and its branch on `origin`, current in this clone's remote-tracking refs, holds a claim naming the machine `avell`
- **THEN** `outside` holds `{ "id": <id>, "machine": "avell", "phases": null, "state": null }`, after the rows of this clone

#### Scenario: A claim this clone cannot read
- **WHEN** a branch on `origin` that no roadmap lists has a remote-tracking ref that is missing or not current here
- **THEN** it is not under `outside`, and no GitHub call is made to read it

### Requirement: The JSON board survives an outside change it cannot read
When the next step of an unfinished change that no roadmap lists cannot be read because of a usage error
of the change loop or of the stage checker, or names the previous script, `status --board` SHALL exit 0,
keep that change's row under `outside` with `state` null, and print every board as without it. Any other
error SHALL still stop the command.

#### Scenario: A usage error of the change loop
- **WHEN** reading the next step of the unlisted change `x` fails with the change loop's usage error, and `status --board --lang en` runs
- **THEN** it exits 0, `outside` holds `x` with `state` null, and every roadmap's board is the same as with `x` readable

#### Scenario: A usage error of the stage checker
- **WHEN** `x` names a script that has no flow and is not a devkit script
- **THEN** `status --board` exits 0 and `outside` holds `x` with `state` null

#### Scenario: Any other error
- **WHEN** reading `x`'s next step fails with any other error
- **THEN** `status --board` exits 3 with that error

### Requirement: The outside list leaves the text board and the roadmaps' boards as they are
The `outside` key SHALL change no line of the text `/devkit status`, in either language, and no row of
any roadmap's groups in the JSON board, the rows of lines open on another machine included.

#### Scenario: The text board
- **WHEN** `status` runs on a project with an unfinished change no roadmap lists, in `en` and in `pt-BR`
- **THEN** it prints, byte for byte, the text it printed before this requirement, that change a row of "Outside the roadmap" (`Fora do roadmap`)

#### Scenario: The roadmaps' groups
- **WHEN** `status --board` runs on a project with a line under way here, a line open only on the machine `avell` and an unlisted change open only on `avell`
- **THEN** every roadmap's `groups` are what they are without the unlisted change, the remote line still `{ "id": <id>, "machine": "avell", "phases": null, "state": null }` in its board's in-progress group
