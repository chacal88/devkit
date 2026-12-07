<!-- devkit-stage specs result=passed attempt=1 commit=a4b3617a89d92ce44f5ec5128d0c3bca288e0500 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The change panel shows the change and its stages
The change panel SHALL show the change's id, the summary line of its proposal, the repository and
branch, the driver and the ship mode, a Now box with who acts, one row per stage of the state's
`stages` marked ✓ passed, – not applicable, ● current or ○ other, "N of M" counted as on the roadmap
panel, the agents the flow names per stage with that stage's state, the documents present (each a press that opens its text) and "›
Roadmap" with the archived and total counts of every roadmap.

#### Scenario: The stage rows
- **WHEN** the state lists 15 stages with `implementation` current and the stage results of the same state entry say `mockup` does not apply
- **THEN** 15 rows are drawn, `mockup` with –, `implementation` with ● and its phase and tasks, the later rows with ○, and "10 of 15" equals the count on the change's roadmap line

#### Scenario: A stage the state does not list
- **WHEN** a stage result names `unit-tests` and the state's `stages` do not
- **THEN** no row is drawn for `unit-tests`

#### Scenario: A change whose stages cannot be read
- **WHEN** the state gives the change no `stages`
- **THEN** the panel draws one line saying its stages cannot be read and no "N of M"

#### Scenario: The agents
- **WHEN** five agents delivered stages before the current one
- **THEN** the three newest are listed with their state and the others fold into "2 that already delivered" (in Portuguese "2 que já entregaram", and "1 que já entregou" for one); the owner is never listed as an agent

#### Scenario: A state with no stage results
- **WHEN** the shown change's state entry lists 15 stages with `implementation` current and carries no `stageResults` key, as an older devkit-openspec prints it
- **THEN** 15 rows are drawn by position (done before the current stage, ● at it, ○ after it) with no stage result, no agent and no document is listed, no error line is drawn, and no `flow-check.mjs` runs

### Requirement: The pane reads the state, the board and the files of the shown and the session's change
The pane SHALL read the boards, whose in-progress rows carry their changes' state entries, and, once
per id, `change-loop.mjs state --change <id>` of the shown change and the session's change, whose entry
carries the shown change's stage results; the shown change's `tasks.md`, proposal summary and, at a
press, one document; the session's change's `tasks.md` on each refresh; every command with `--lang`
set to the pack's language; never `flow-check` and never `deliver-check`.

#### Scenario: The commands run
- **WHEN** the pane reads in a session on the branch of `feat`, its change panel shown, with the pack's language `en`
- **THEN** it runs `change-loop.mjs state --change feat --lang en` together with `roadmap-loop.mjs status --board --lang en`, no `state` read for any other in-progress id of the boards (their rows carry their entries), no `flow-check.mjs`, no other checker and no `state` without `--change`

#### Scenario: The board's rows carry the states
- **WHEN** the boards list `a` in progress on two roadmaps, `s` in progress on the machine `avell`, and `r` ready, in a session on no change's branch
- **THEN** no `state --change` runs; `a`'s line draws from its row's state entry, and `s`, whose row carries `state` null, draws with no state

#### Scenario: The shown change's files wait for its state
- **WHEN** a change panel is shown for `feat`, whose worktree is not the session's
- **THEN** `tasks.md` and `proposal.md` are read only after `state --change feat` answered, in the worktree that answer names; when that read fails or names no worktree, neither is read and the panel shows one line saying the change could not be read, with no stage rows

#### Scenario: A row with no state
- **WHEN** an in-progress row of the board carries `state` null (no readable action or no run facts for its change, or a row open on another machine)
- **THEN** its line shows no dots, no stage count and no who-acts text, with no error line, and the other lines are drawn

#### Scenario: The roadmap panel alone
- **WHEN** a session on no change's branch, with the roadmap panel shown, reads
- **THEN** no `flow-check.mjs` runs and no `tasks.md` or `proposal.md` is read

#### Scenario: The session's change behind the roadmap panel
- **WHEN** a session on the branch of `feat` shows the roadmap panel
- **THEN** each refresh still reads `feat`'s state and its `tasks.md`, runs no `flow-check.mjs` and reads no `proposal.md` for it, and the band reads `feat`'s phase and tasks

#### Scenario: A pressed change is read while it is shown
- **WHEN** a session on the branch of `feat` presses the line of `bar`, then "› Roadmap"
- **THEN** the refreshes while `bar`'s panel is shown read `bar`'s state with its stage results, `tasks.md` and proposal, and `feat`'s state and `tasks.md` only; the refreshes after "› Roadmap" read `feat`'s state and `tasks.md` and nothing of `bar` beyond its line

#### Scenario: A read past its time limit
- **WHEN** a board read passes its time limit after an earlier read succeeded
- **THEN** the roadmap panel keeps the earlier boards drawn under a line saying the read passed its limit, and the states read in the same refresh are drawn

#### Scenario: An older devkit-openspec
- **WHEN** the board command answers a usage error because the installed devkit-openspec has no `status --board`
- **THEN** the roadmap panel shows one line saying devkit-openspec must be updated, and the change panel still draws

#### Scenario: No flow-check on any refresh
- **WHEN** the pane opens on the change panel of `feat`, then refreshes on a press of Refresh, at a turn's end and on the 5-minute timer
- **THEN** no `flow-check.mjs` process runs on any of these reads, and the stage rows, the Now box, the agents and the documents drawn from `feat`'s state entry are those the same stage results drew when they came from `flow-check`
