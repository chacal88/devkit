<!-- devkit-stage specs result=passed attempt=1 commit=57d1def4f6a68abfe6cf6dbea63ccec45470d397 -->
# Spec Delta

## ADDED Requirements

### Requirement: The probe carries the state of the changes its machine holds
`roadmap-loop.mjs status --json` SHALL print, for each change it lists, after its other keys, a `state`
key: for a change this machine claims on `origin` or holds a place for in one of this clone's run
files, the entry `change-loop.mjs state` prints for it with `root` null; for any other change, null.
When the states cannot be read, every `state` SHALL be null. It SHALL exit 0 with the other keys as
before.

#### Scenario: A change this machine claims
- **WHEN** `xxx` is open in a clone with its claim on `origin` naming this machine, and `status --json --lang en` and `change-loop.mjs state --change xxx --lang en` run there
- **THEN** `xxx`'s object holds the keys `id`, `where`, `icon`, `waitsForPlace` and `state` in that order, and `state` is the state command's entry for `xxx` with `root` null, its `stageResults` included

#### Scenario: A change placed here
- **WHEN** `xxx` is open in a clone, its claim on `origin` names another machine, and one of the clone's run files holds a place for `xxx` in its `occupied` record
- **THEN** `xxx`'s `state` is the state command's entry for `xxx` with `root` null

#### Scenario: A change no claim names
- **WHEN** `xxx` is unfinished in a clone, no branch on `origin` claims it and no run file of the clone holds a place for it
- **THEN** `xxx`'s `state` is null and its `where`, `icon` and `waitsForPlace` print as they did before this requirement

#### Scenario: A change another machine claims
- **WHEN** `xxx` is open in a clone, its claim on `origin` names another machine, and no run file of the clone holds a place for it
- **THEN** `xxx`'s `state` is null and its `where`, `icon` and `waitsForPlace` print as they did before this requirement

#### Scenario: A claim read with no machine name
- **WHEN** `xxx` is open in a clone, the clone reads its claim on `origin` with no machine name (its remote-tracking branch is not current and GitHub cannot be read), and no run file of the clone holds a place for it
- **THEN** `xxx`'s `state` is null

#### Scenario: The run files cannot be read
- **WHEN** the clone's run files cannot be read, and its open changes are claimed by another machine
- **THEN** `status --json` exits 0, every change's `state` is null, and every change's `where`, `icon` and `waitsForPlace` print as they do when the run files can be read

#### Scenario: A change that cannot be read
- **WHEN** the clone holds two open changes this machine claims and one of them cannot be read by the state command
- **THEN** `status --json` exits 0, every change's `state` is null, the other change's included, and every change's `where`, `icon` and `waitsForPlace` print as they did before this requirement

#### Scenario: Through the probe
- **WHEN** another machine's probe is asked over SSH for its state, and a change open there is claimed by that machine
- **THEN** its answer carries that change's `state` with `root` null

### Requirement: The probe's states cost a bounded amount per change
For each change `roadmap-loop.mjs status --json` computes a `state` for, it SHALL add at most 400 git
calls, 6 gh calls and 8 s of cpu time (user plus sys) over the same command without the probe's states,
on the same repository; the call counts decide, the cpu time is recorded beside them.

#### Scenario: The cost of the selected changes
- **WHEN** on one repository whose clone claims or holds n changes, `status --json --lang en` without the probe's states and with them run back to back, their git and gh calls counted, their user and sys times and the load recorded
- **THEN** the second run's git calls exceed the first's by at most 400 times n and its gh calls by at most 6 times n, and its user plus sys time, recorded beside them, exceeds the first's by at most 8 s times n

## MODIFIED Requirements

### Requirement: The status command prints every roadmap's board as JSON
`roadmap-loop.mjs status --board --lang <l>` SHALL print one JSON object with `version` 1 and, per valid
roadmap, `default` first then by name: its name, archived and total line counts, the run's places or
null when it has no run file, its rounds with their delivered and total counts, and the groups in
progress (each row with its state entry), ready, waiting (with the id waited for), stuck
(with the reason) and archived. It SHALL write nothing.

#### Scenario: Two roadmaps
- **WHEN** the project has `openspec/roadmap.md` with a run file of 4 places and `openspec/roadmaps/alpha.md` with no run file, and `status --board --lang en` runs
- **THEN** the output's `roadmaps` lists `default` with `places` 4, then `alpha` with `places` null, each with its own counts, rounds and groups, and the exit code is 0

#### Scenario: The groups
- **WHEN** a roadmap holds one change under way, one ready line, one line after a change not archived, one blocked change and two archived lines
- **THEN** each id is in its group once, the waiting one with the id it waits for, the blocked one with the reason in the person's language, and the archived ids newest first

#### Scenario: One key per field
- **WHEN** the board of any roadmap is printed
- **THEN** its object holds `name`, `file`, `archived` and `total` (the two counts), `places`, `rounds` and one `groups` object holding `inProgress`, `ready`, `waiting`, `stuck` and `archived` (the archived ids), and no key appears twice

#### Scenario: The state entry on an in-progress row
- **WHEN** `status --board --lang en` and `change-loop.mjs state --change a --lang en` run on the same project, `a` under way on this clone
- **THEN** `a`'s in-progress row carries `state`, the same object as the state command's entry for `a` less its `stageResults`, which a row never carries, whichever roadmap's run file records `a`; a row whose change has no readable action carries `state` null

#### Scenario: A change another roadmap's run file records
- **WHEN** `a`'s line is on the roadmap `alpha`, which has no run file, while the default roadmap's run file records `a` (queued for a place, a declared blocked end, or an in-flight wait on GitHub)
- **THEN** `a`'s row in `alpha`'s board carries the same state entry as the state command's for `a` less its `stageResults`, its `state`, `reason`, `stateIcon` and `title` included

#### Scenario: A round with no line
- **WHEN** a roadmap holds a round heading with no line under it
- **THEN** that round is listed with a total of 0

#### Scenario: A change open on another machine
- **WHEN** a line's change is open only on the machine `avell`
- **THEN** it is in the in-progress group with the machine `avell`

#### Scenario: A change open on a machine that answered with its state
- **WHEN** the machines setting lists `avel`, `aaa` is open only on `avel`, and `avel`'s probe answers with `aaa`'s `state`
- **THEN** `aaa`'s in-progress row carries that entry less its `stageResults`, with `root` null, and `avel` was asked once for the whole board

#### Scenario: A machine that did not answer
- **WHEN** `aaa` is open only on `avel` and `avel` does not answer
- **THEN** `aaa`'s row carries `state` null, and the board is otherwise the one printed before this scenario

#### Scenario: An older probe
- **WHEN** `avel` answers with an object whose changes carry no `state`, or whose `state` for `aaa` is null, or does not list `aaa`
- **THEN** `aaa`'s row carries `state` null, and the text board reads `aaa`'s row as before

#### Scenario: A row of this clone beside a remote one
- **WHEN** `bbb` is under way on this clone while `avel` answers with `aaa`'s state
- **THEN** `bbb`'s row carries the entry built from its own action, as without `avel`, and no SSH call is made for `bbb`

#### Scenario: Nothing is written
- **WHEN** `status --board` runs in a project with a run file
- **THEN** `git status`, the run files and the list of worktrees are the same before and after

#### Scenario: With the probe's flag
- **WHEN** `status --board --json` runs
- **THEN** it exits 3 with the usage error and prints no board

#### Scenario: No roadmap
- **WHEN** the project has no roadmap file
- **THEN** `roadmaps` is empty and the exit code is 0

### Requirement: The status board names the roadmap of a named roadmap's open change
When a named roadmap lists an unfinished change that `openspec/roadmap.md` does not, `/devkit
status` SHALL list it in the block its state gives (waiting for the owner, under way or blocked), on
a line that ends by naming that roadmap, and not outside the roadmap. The line of a default
roadmap's change SHALL be unchanged, a change no roadmap lists SHALL stay outside the roadmap with
its text, and this rule SHALL leave `status --json` as it is.

#### Scenario: A named roadmap's change under way
- **WHEN** `openspec/roadmaps/alpha.md` lists `a1`, `a1` is open at its design stage, and the language is English
- **THEN** the block "Under way" holds the row `a1` with the text `Design · roadmap alpha`, and no row `a1` is under "Outside the roadmap"

#### Scenario: A named roadmap's change waiting for the owner
- **WHEN** `a1` waits for the owner's plan approval
- **THEN** its row is in the block "Waiting for you", its text the reason that block gives today followed by ` · roadmap alpha`

#### Scenario: The default roadmap's change
- **WHEN** `openspec/roadmap.md` lists `d2`, which is open, beside the named roadmap `alpha`
- **THEN** the row of `d2` is byte for byte the row it had before this rule

#### Scenario: A change no roadmap lists
- **WHEN** an unfinished change `loose` is on no roadmap
- **THEN** it is listed under "Outside the roadmap" with the text `not on the roadmap: <where>`, as before

#### Scenario: In Portuguese
- **WHEN** the language is pt-BR
- **THEN** the row of `a1` ends with ` · do roadmap alpha`

### Requirement: The JSON board lists the unfinished changes no roadmap lists
`roadmap-loop.mjs status --board` SHALL print a top-level `outside` array beside `roadmaps` and
`invalid`, `version` still 1: one row per change unfinished in this clone, or open on another machine by
its claim on `origin`, that no valid roadmap lists, with the keys `id`, `machine`, `phases` and `state` of
an in-progress row. A row of this clone SHALL carry the state command's entry for the change. A row open
on another machine SHALL take its `state` by the rule of an in-progress row open on another machine: the
entry its machine's probe answered for the change less its `stageResults` and with `root` null, or null
when that machine was not asked, did not answer, did not list the change or answered with no `state`.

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
- **WHEN** a change no roadmap lists is not unfinished here and its branch on `origin`, current in this clone's remote-tracking refs, holds a claim naming the machine `avell`, and no machine answers with its state
- **THEN** `outside` holds `{ "id": <id>, "machine": "avell", "phases": null, "state": null }`, after the rows of this clone

#### Scenario: A change open only on a machine that answered with its state
- **WHEN** the machines setting lists `avel`, `zzz` is on no roadmap and open only on `avel` by its claim on `origin`, and `avel`'s probe answers with `zzz`'s `state`
- **THEN** `outside`'s row of `zzz` is `{ "id": "zzz", "machine": "avel", "phases": null, "state": <entry> }`, `<entry>` that answer's entry less its `stageResults` with `root` null, and `avel` was asked once for the whole board

#### Scenario: A claim this clone cannot read
- **WHEN** a branch on `origin` that no roadmap lists has a remote-tracking ref that is missing or not current here
- **THEN** it is not under `outside`, and no GitHub call is made to read it

### Requirement: The outside list leaves the text board and the roadmaps' boards as they are
The `outside` key SHALL change no line of the text `/devkit status`, in either language, and no row of
any roadmap's groups in the JSON board, the rows of lines open on another machine included.

#### Scenario: The text board
- **WHEN** `status` runs on a project with an unfinished change no roadmap lists, in `en` and in `pt-BR`
- **THEN** it prints, byte for byte, the text it printed before this requirement, that change a row of "Outside the roadmap" (`Fora do roadmap`)

#### Scenario: The roadmaps' groups
- **WHEN** `status --board` runs on a project with a line under way here, a line open only on the machine `avell` and an unlisted change open only on `avell`, and no machine is asked
- **THEN** every roadmap's `groups` are what they are without the unlisted change, the remote line still `{ "id": <id>, "machine": "avell", "phases": null, "state": null }` in its board's in-progress group
