<!-- devkit-stage specs result=passed attempt=4 commit=9459c35a00d98fe3850df69bc1e85d27572e967d -->
# Spec Delta

## ADDED Requirements

### Requirement: The JSON board counts what the roadmap file leaves unticked
Each roadmap of the JSON board SHALL carry `left`, the number of its lines not ticked in the roadmap file,
an id listed twice in one file counted at its first line as in `total`. A line's archive, its checkout, its
machine and its class SHALL change nothing of `left`; `archived` and `total` SHALL keep their meaning, and
the tick SHALL still decide nothing about which line may start.

#### Scenario: Each kind of line
- **WHEN** a roadmap file holds one line of each kind: ticked and archived, ticked with no archive folder, archived and unticked, open in a checkout, claimed by another machine, waiting, stuck, ready, and unticked with its change begun under the previous script
- **THEN** `left` is 7: every kind but the two ticked ones

#### Scenario: The count can be checked in the file
- **WHEN** a roadmap file lists each id once
- **THEN** `left` equals the number of its lines that start with `- [ ]`

#### Scenario: Nothing starts by it
- **WHEN** a line `b` names `after: a` and `a` is ticked with no archive folder
- **THEN** `b` still waits for `a`, and `left` counts `b` and not `a`

### Requirement: The JSON board names each open line
Each roadmap of the JSON board SHALL carry `openLines`, one row `{ id, title, description, text }` per line
`left` counts, in file order: the title in the language asked for, else the roadmap file's title, else
null; the description in that language, else null; and the line's own text and notes, without its title. The
title SHALL be cut at 120 characters and the description at 400, the last one `…`; the text SHALL NOT be cut.

#### Scenario: A translated line
- **WHEN** a line has a title in the roadmap file and a title and a description in the data file of `pt-BR`, and `status --board --lang pt-BR` runs
- **THEN** its row carries the Portuguese title and description, not the file's title, and the text of the file

#### Scenario: Only the file names it
- **WHEN** the data file of the language has no entry for the line
- **THEN** its row carries the roadmap file's title and `description` null

#### Scenario: No title at all
- **WHEN** neither names the line
- **THEN** its row carries `title` null, and the board is printed as with a title

#### Scenario: A delivered line
- **WHEN** a line is ticked
- **THEN** it has no row in `openLines`, whatever the data file holds for its id

### Requirement: A roadmap file may name its lines and itself
In a roadmap file, a line's text MAY start with a short title in bold, and one line before the first round
MAY start with the roadmap's name in bold followed by one sentence. Neither SHALL change a line's id,
`after:`, tick, round or text for any reader, and no check, hook or run SHALL require one or decide anything
by one. The board SHALL cut a title and a name at 120 characters and a sentence at 400, the last one `…`.

#### Scenario: A titled line
- **WHEN** a roadmap holds `- [ ] add-export (after: auth) — **Export the table.** Writes a CSV.`
- **THEN** its title is `Export the table`, its id `add-export` and its dependency `auth`, and the change a run opens for it is asked for with the line's whole text

#### Scenario: A name and a sentence
- **WHEN** the file holds `**Exports.** What leaves the product as a file.` before its first round
- **THEN** the roadmap's name is `Exports` and its sentence `What leaves the product as a file.`

#### Scenario: Two names before the first round
- **WHEN** two lines before the first round each start with a bold
- **THEN** the roadmap's name and sentence are the first line's

#### Scenario: A bold that is no title
- **WHEN** a line's text has a bold that never closes, an empty bold, or a bold that is not at its start
- **THEN** the line has no title and its text is what the file has

#### Scenario: A file with none
- **WHEN** a roadmap file has neither
- **THEN** every command prints what it printed before this requirement, and the board's `title` and `about` are null

### Requirement: A data file per language holds the translated names
`openspec/roadmaps/titles.<lang>.json` MAY hold, for one language, the name and the sentence of each
roadmap and the title and the description of each line. A file that is missing, cannot be read, is not JSON
or has another shape SHALL count as absent, a value that is no text SHALL count as missing, and none of them
SHALL fail the board or list the file as an invalid roadmap. The board SHALL cut a name and a title at 120
characters and a sentence and a description at 400, the last one `…`.

#### Scenario: A malformed file
- **WHEN** `openspec/roadmaps/titles.pt-BR.json` holds text that is not JSON
- **THEN** `status --board --lang pt-BR` exits 0 with the roadmap files' titles, and `invalid` does not list it

#### Scenario: A text over its limit
- **WHEN** the data file gives a roadmap's name and sentence and a line's title and description, each 500 characters long
- **THEN** the board prints the first 119 characters and `…` of the name and of the title, and the first 399 and `…` of the sentence and of the description; a name of exactly 120 characters is printed whole

#### Scenario: A stale entry
- **WHEN** the data file holds an id or a roadmap that no roadmap file holds
- **THEN** the entry is not printed and changes nothing

#### Scenario: One language missing
- **WHEN** only `titles.pt-BR.json` exists and `status --board --lang en` runs
- **THEN** the names are the roadmap files' and every description is null

### Requirement: A roadmap line another machine claims is shown there
A line of a valid roadmap whose claim on `origin` names another machine, and for which no run file of this
clone holds a place, SHALL be under way on that machine on the JSON board and, in a project with
`openspec/roadmap.md`, on the text board, also when this clone holds a worktree of it, its state that machine's
answer or null. A claim with no machine or unread SHALL move nothing; an unreadable run file SHALL hold no
place. No read SHALL be added.

#### Scenario: A worktree left here
- **WHEN** in a project with `openspec/roadmap.md` line `a` is unfinished in a worktree of this clone, its claim on `origin` names `linux-box`, and no run file of this clone holds a place for it
- **THEN** the JSON board has `a` in progress with the machine `linux-box` and `state` null, and the text board lists it under way as open on `linux-box`

#### Scenario: A place held here
- **WHEN** the claim names `linux-box` and a run file of this clone, of that roadmap or of another, holds a place for the same change
- **THEN** both boards place it by its state here, as before

#### Scenario: A run file that cannot be read
- **WHEN** the claim names `linux-box` and the run file that held the place is broken
- **THEN** both boards show the line under way on `linux-box`

#### Scenario: A claim with no machine
- **WHEN** the claim names no machine, or neither this clone's refs nor GitHub give it
- **THEN** both boards place the change by its state here, as before

#### Scenario: A branch whose ref here is behind
- **WHEN** the line's branch moved on `origin` since this clone's last fetch, and GitHub gives its claim, which names `linux-box`
- **THEN** both boards show the line under way on `linux-box`

#### Scenario: A line of a named roadmap
- **WHEN** the change is a line of a named roadmap only
- **THEN** the text board of the default roadmap lists it as open on `linux-box`, naming the roadmap, and the named roadmap's JSON board has it in progress there

#### Scenario: A change no roadmap lists
- **WHEN** the change is a line of no roadmap
- **THEN** the text board lists it outside the roadmap with where it stopped, as before, and only the JSON board's `outside` names the machine

#### Scenario: Only named roadmaps
- **WHEN** the project has no `openspec/roadmap.md`, and the change is a line of the named roadmap `alpha`
- **THEN** `/devkit status` prints its reply for a project with no roadmap, the change with where it stopped, as before, and `alpha`'s JSON board has the line in progress on `linux-box`

#### Scenario: A project with no roadmap
- **WHEN** the project has no valid roadmap file
- **THEN** the text board lists its unfinished changes with where they stopped, as before, the JSON board's `roadmaps` and `outside` are empty, and no claim is read

#### Scenario: What a run does
- **WHEN** a run decides its next step in a clone holding that worktree
- **THEN** the changes it starts, drives, counts in its places or declares ended are the ones it chose before this requirement

## MODIFIED Requirements

### Requirement: The board places each open change by its state
`/devkit status` SHALL place the row of each open change by the change's state as the state command
gives it: `waiting-for-owner` in the block of changes waiting for the owner, `blocked` in the blocked
block, `running` and `waiting-on-github` under way; a roadmap line another machine claims SHALL be under way there.
Its blocks, its counts and the words of every row SHALL stay as they are, but for the row of a ready change
of a conducted run, which says how the change goes on.

#### Scenario: One change in each state
- **WHEN** a run holds one change at the plan approval, one claimed and driven by its helper, one waiting on GitHub's checks, one blocked by red tests and one archived
- **THEN** the board lists the first under "Waiting for you", the second and third under "Under way", the fourth under "Blocked", and the archived one in no block

#### Scenario: A change with no session of its own
- **WHEN** a run file written before the run had a task says its changes run in sessions of their own, and open change `a` has no session recorded
- **THEN** that record is not read, and `a`'s row is the one its claim, its waits and its lines give

#### Scenario: A change waiting for the next tick
- **WHEN** in a run whose file records its item sessions and no end, an open roadmap change has no claim and no wait recorded
- **THEN** its row is under "Under way" and says whether a session goes on with it, as "The row of a ready change says whether a
  session goes on with it" gives

#### Scenario: GitHub does not answer
- **WHEN** an open roadmap change waits on GitHub because GitHub did not answer
- **THEN** its row is under "Under way" and says it is waiting on GitHub, which did not answer

#### Scenario: The board and the command agree
- **WHEN** `/devkit status` and the state command run on the same project and run file
- **THEN** every open roadmap change's block on the board is the block of its state in the command's output, but for a roadmap line another machine claims

### Requirement: The status command prints every roadmap's board as JSON
`roadmap-loop.mjs status --board --lang <l>` SHALL print one JSON object with `version` 1 and, per valid
roadmap, `default` first then by name: its names, its archived, total and left line counts, its open lines,
the run's places or null, its rounds with their delivered and total counts, and the groups in progress (each
row with its state entry), ready, waiting (with the id waited for), stuck (with the reason) and archived. It
SHALL write nothing.

#### Scenario: Two roadmaps
- **WHEN** the project has `openspec/roadmap.md` with a run file of 4 places and `openspec/roadmaps/alpha.md` with no run file, and `status --board --lang en` runs
- **THEN** the output's `roadmaps` lists `default` with `places` 4, then `alpha` with `places` null, each with its own counts, rounds and groups, and the exit code is 0

#### Scenario: The groups
- **WHEN** a roadmap holds one change under way, one ready line, one line after a change not archived, one blocked change and two archived lines
- **THEN** each id is in its group once, the waiting one with the id it waits for, the blocked one with the reason in the person's language, and the archived ids newest first

#### Scenario: One key per field
- **WHEN** the board of any roadmap is printed
- **THEN** its object holds `name`, `title` and `about` (the roadmap's name and sentence in the language asked for, or null), `file`, `archived`, `total` and `left` (the three counts), `places`, `rounds`, one `groups` object holding `inProgress`, `ready`, `waiting`, `stuck` and `archived` (the archived ids), `openLines` and `outsideLines`, and no key appears twice

#### Scenario: The state entry on an in-progress row
- **WHEN** `status --board --lang en` and `change-loop.mjs state --change a --lang en` run on the same project, `a` under way on this clone and claimed by no other machine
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

### Requirement: The JSON board's outside array lists the unfinished changes no roadmap lists
`roadmap-loop.mjs status --board` SHALL print a top-level `outside` array beside `roadmaps` and
`invalid`, `version` still 1: one row per change unfinished in this clone, or whose branch on `origin` holds
its unarchived folder, that no valid roadmap lists, with the keys `id`, `machine`, `phases` and `state` of an
in-progress row and `lastCommit`: the day of the branch's last commit as this clone knows it, null for a change
placed on this clone or when it does not know.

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

#### Scenario: A claim this clone cannot read
- **WHEN** a branch on `origin` that no roadmap lists has a remote-tracking ref that is missing or not current here
- **THEN** it is not under `outside`, and no GitHub call is made to read it

#### Scenario: The day of the last commit
- **WHEN** a branch no roadmap lists has no checkout here, and the last commit of its remote-tracking ref in this clone was made on 2026-11-24 by the committer's own clock
- **THEN** its row carries `"lastCommit": "2026-11-24"`; when the commit cannot be read, or the change is placed on this clone, `"lastCommit": null`

#### Scenario: A claim that names no machine
- **WHEN** such a branch's claim names no machine
- **THEN** its row carries `machine` null and the day in `lastCommit`

#### Scenario: Claimed by another machine with a worktree here
- **WHEN** an unfinished change of this clone that no roadmap lists is claimed by `linux-box` on `origin`, its remote-tracking ref current here, and no run file of this clone holds a place for it
- **THEN** it has one row, with `machine` `linux-box`, `phases` null and the day in `lastCommit`

### Requirement: An outside row open on another machine takes its state from that machine's probe
A row of the JSON board's `outside` array open on another machine SHALL take its `state` by the rule
of an in-progress row open on another machine: the entry its machine's probe answered for the change
less its `stageResults` and with `root` null, or null when that machine was not asked, did not
answer, did not list the change or answered with no `state`.

#### Scenario: A change open only on another machine
- **WHEN** a change no roadmap lists is not unfinished here and its branch on `origin`, current in this clone's remote-tracking refs, holds a claim naming the machine `linux-box`, and no machine answers with its state
- **THEN** `outside` holds `{ "id": <id>, "machine": "linux-box", "phases": null, "state": null, "lastCommit": <day> }`, after the rows of this clone

#### Scenario: A change open only on a machine that answered with its state
- **WHEN** the machines setting lists `avel`, `zzz` is on no roadmap and open only on `avel` by its claim on `origin`, and `avel`'s probe answers with `zzz`'s `state`
- **THEN** `outside`'s row of `zzz` is `{ "id": "zzz", "machine": "avel", "phases": null, "state": <entry>, "lastCommit": <day> }`, `<entry>` that answer's entry less its `stageResults` with `root` null, and `avel` was asked once for the whole board

### Requirement: An outside row of this clone carries the state command's entry
A row of the JSON board's `outside` array for a change of this clone SHALL carry the state command's
entry for the change, or `state` null when its next step cannot be read or it began under the previous script.

#### Scenario: A change no roadmap lists
- **WHEN** the change `loose` is unfinished in this clone with three phases in its `tasks.md`, the roadmaps `default` and `alpha` do not list it, and `status --board --lang en` runs
- **THEN** it exits 0 and `outside` is `[{ "id": "loose", "machine": null, "phases": 3, "state": <entry>, "lastCommit": null }]`, `<entry>` the object `change-loop.mjs state --change loose --lang en` prints for `loose` less its `stageResults`
