<!-- devkit-stage specs result=passed attempt=2 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The pane reads the state, the board and the files of the shown and the session's change
The pane SHALL read the boards, whose in-progress rows carry their changes' state entries, and, once
per id, `change-loop.mjs state --change <id>` of the shown change and the session's change; the shown change's `flow-check`,
`tasks.md`, proposal summary and, at a press, one document; the session's change's `tasks.md` on each
refresh; every command with `--lang` set to the pack's language; never `deliver-check`.

#### Scenario: The commands run
- **WHEN** the pane reads in a session on the branch of `feat`, its change panel shown, with the pack's language `en`
- **THEN** it runs `change-loop.mjs state --change feat --lang en` together with `roadmap-loop.mjs status --board --lang en`, no `state` read for any other in-progress id of the boards (their rows carry their entries), and `flow-check.mjs feat --json --lang en` once `feat`'s state answered, and no other checker and no `state` without `--change`

#### Scenario: The board's rows carry the states
- **WHEN** the boards list `a` in progress on two roadmaps, `s` in progress on the machine `avell`, and `r` ready, in a session on no change's branch
- **THEN** no `state --change` runs; `a`'s line draws from its row's state entry, and `s`, whose row carries `state` null, draws with no state

#### Scenario: The shown change's files wait for its state
- **WHEN** a change panel is shown for `feat`, whose worktree is not the session's
- **THEN** `flow-check.mjs feat --json` runs, and `tasks.md` and `proposal.md` are read, only after `state --change feat` answered, in the worktree that answer names; when that read fails or names no worktree, none of them runs and the panel shows one line saying the change could not be read, with no stage rows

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
- **THEN** the refreshes while `bar`'s panel is shown read `bar`'s state, stage results, `tasks.md` and proposal, and `feat`'s state and `tasks.md` only; the refreshes after "› Roadmap" read `feat`'s state and `tasks.md` and nothing of `bar` beyond its line

#### Scenario: A read past its time limit
- **WHEN** a board read passes its time limit after an earlier read succeeded
- **THEN** the roadmap panel keeps the earlier boards drawn under a line saying the read passed its limit, and the states read in the same refresh are drawn

#### Scenario: An older devkit-openspec
- **WHEN** the board command answers a usage error because the installed devkit-openspec has no `status --board`
- **THEN** the roadmap panel shows one line saying devkit-openspec must be updated, and the change panel still draws
