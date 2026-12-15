# roadmap-conductor Specification

## Purpose
Lets one typed `/devkit roadmap` drive every change of the roadmap: it starts
one waiting session per item and orders each when the item is ready, each driving its item up to its
next wait (the scheduled task's ticks remain only for a task an earlier run left), what needs the
owner waits in one place, and the conductor owns the machine's test capacity. In this capability "the helper" of an item is that drive of the item by the tick's session
that claimed it, and "a helper in flight" is a live claim; no agent sits between a tick's session and
the stage agents.

## Requirements

### Requirement: A helper drives its item to its next wait and releases it
The tick's own session SHALL drive the claimed item, with no session started and no ticket, through
the change loop in its worktree, renewing the claim's heartbeat at each step, up to its next wait:
GitHub's checks, a free place, the load, a dependency, an owner gate, a blocked end or the archive.
The wait SHALL be recorded in the run file and the claim released when the drive ends. A blocked end
SHALL also become a line for the owner; an archived end SHALL write no line and send no push.

#### Scenario: Up to the plan approval
- **WHEN** a helper drives `a` from its grill and its plan's readiness passes
- **THEN** `a`'s plan files are in its worktree, the run file records `a` waiting for the owner's plan approval, and `a` has no claim

#### Scenario: Up to GitHub's checks
- **WHEN** a helper drives `a` to its pull request and the checks run
- **THEN** the run file records `a` waiting on GitHub with the time of its next look, and `a` has no claim

#### Scenario: No free place
- **WHEN** a helper drives `a` to its implementation and every place is held by a change at its implementation, a test stage, the evidence or the review
- **THEN** the run file records `a` waiting for a place, and no implementation is handed

#### Scenario: A blocked end
- **WHEN** a helper drives `a` to a blocked end (a stage file missing after its retry, or a branch of `a`'s id with no change folder)
- **THEN** the run file records `a` blocked with its reason and one line for the owner's decision naming that reason, one push is sent for it when the host offers a notification tool, `a` has no claim, and no tick claims `a` until the owner answers that line

#### Scenario: The owner answers a blocked line
- **WHEN** the owner answers `a`'s blocked line in the session the run was typed in
- **THEN** the line and `a`'s blocked wait are gone from the run file, and the next tick claims `a` and goes on from its files

#### Scenario: An archived end
- **WHEN** a helper drives `a` to its archive
- **THEN** the run file records `a` archived, no line for the owner and no push are written for it, `a` has no claim, and no later tick claims `a`

### Requirement: A tick's session hands each stage one level below it
An item's session SHALL hand each stage of its claimed item to that stage's role as an agent one level
below it, in the background, with no agent in between, ending its turn after each hand-off and going
on when the agent's completion notice wakes it. It SHALL run the review round with the Agent
tool, never as a Workflow.

#### Scenario: The stages of a drive
- **WHEN** an item's session drives `a` from its approved plan
- **THEN** each stage of `a` is handed by that session to its role's agent in the background, the session ends its turn and goes on at each completion notice, no agent hands a stage of `a` on for it, and the session itself writes no product code

#### Scenario: The review round of a drive
- **WHEN** an item's drive of `a` reaches its review
- **THEN** the round runs from the item's session with the Agent tool, each reviewer's file is written by its own agent, and `review.md` names the path that ran

### Requirement: The next tick goes on from the files
No state of a change SHALL live in a session: a tick SHALL decide from the change's folder and the run
file only. A helper killed mid-stage SHALL leave its claim, which goes stale; the tick that takes the
stale claim SHALL go on from the change's files, the stage agent's failure keeping the paths it has
(a missing stage file refused once at the agent's stop, one retry a model up, then a blocked end).

#### Scenario: A killed helper
- **WHEN** `a`'s helper is killed during its design stage and its heartbeat is older than the stale bound
- **THEN** the next tick claims `a`, and its helper hands the design stage again from `a`'s files

#### Scenario: A closed typed session
- **WHEN** the session the owner typed the run in is closed while `a` waits on GitHub
- **THEN** a later tick drives `a` on once the checks pass, with no message from the owner

### Requirement: A helper never asks the owner
No tick's session, no stage agent it hands and no agent of its review round SHALL ask the owner a
question or start a session. A
grill question SHALL be answered by the triage agent from the project's files, then from the owner's
standing answers; a question neither settles SHALL become part of the item's line for the owner,
unless the standing answers delegate the grill. Every answer the conductor writes SHALL name its
source, a file and line.

#### Scenario: A question the files settle
- **WHEN** `a`'s grill asks whether the change may add a cron, and an ADR of the project decides it
- **THEN** `requirements.md` records the answer under the triage's heading with the ADR's path and line, and the owner is not asked

#### Scenario: A question the standing answers settle
- **WHEN** `a`'s grill asks which language the replies use, and `openspec/standing-answers.md` answers it on line 7
- **THEN** `requirements.md` records the answer with the source `openspec/standing-answers.md:7`

#### Scenario: A question nothing settles
- **WHEN** a question of `a`'s grill is settled by no file and the standing answers delegate no grill
- **THEN** no box is opened, the run file holds one line for `a` waiting for the owner with that question, and `a` has no claim

#### Scenario: A delegated grill
- **WHEN** the standing answers delegate the grill and a question is settled by no file
- **THEN** the question is answered by the most conservative reading of the request, the answer names the standing answer's line as its source, and no line for the owner is written

### Requirement: The standing answers are the owner's file
`openspec/standing-answers.md` SHALL be read and never written by the conductor. A missing file SHALL
read as no answer and no delegation. A delegation SHALL name its gate and who decides. Lines inside a
fenced block, and every line after a fence that is never closed, SHALL be ignored.

#### Scenario: No file
- **WHEN** the project has no `openspec/standing-answers.md`
- **THEN** no question is answered from it and no gate is delegated

#### Scenario: An unclosed fence
- **WHEN** the file opens a fence on line 4 and never closes it, and a delegation of the plan approval stands on line 9
- **THEN** no gate is delegated

#### Scenario: The conductor learns an answer
- **WHEN** the owner answers a question in the typed session
- **THEN** the answer is written into the change's `requirements.md`, and `openspec/standing-answers.md` is unchanged

### Requirement: The owner's gates wait in one place
A gate that needs the owner (grill questions nothing settles, the plan approval, the retro answers,
a review round past its ceiling, a pull-request decision, a blocked end, a train's owner merge) SHALL
become one run-file line for its change, shown by `/devkit status` and the session the run was typed
in, with one push per new line when the host offers a notification tool. The owner's answer there
SHALL be recorded and make the item ready.

#### Scenario: A plan waits
- **WHEN** `a` reaches its plan approval in a helper and the standing answers delegate no plan approval
- **THEN** the run file holds one line for `a`'s plan approval, `/devkit status` lists it under the owner's block, and no `approval.md` is written

#### Scenario: Shown in the typed session
- **WHEN** that line is written while the session the owner typed the run in is open
- **THEN** that session shows the line once and asks the owner, naming `a`

#### Scenario: The owner answers
- **WHEN** the owner types the approval in that session
- **THEN** `a`'s `approval.md` records the owner's own words, the line is gone from the run file, and the next tick claims `a`

#### Scenario: One push per line
- **WHEN** the host offers a notification tool and two ticks see the same line
- **THEN** one push was sent for it

### Requirement: A tick's stage agents run on their stages' models
Each stage agent a tick's session hands a stage to SHALL run on that stage's own model, as the stage
table gives it, with a `[1m]` suffix dropped on the call. The tick's session SHALL run on the model the
host starts the task's session on, and the stages it performs itself run there. No session's model
SHALL be switched by the run.

#### Scenario: The unit tests of a drive
- **WHEN** a tick's session hands `a`'s unit tests with no `models:` table set
- **THEN** the unit tests' agent runs on `haiku`

#### Scenario: A 1M stage in a drive
- **WHEN** the project's `models:` holds `implementation: sonnet[1m]` and a tick's session hands `a`'s implementation
- **THEN** the implementation's agent runs on `sonnet`

#### Scenario: No switch
- **WHEN** any decision of a conducted run is made
- **THEN** no action switches the model of a session

### Requirement: A decision travels as a request file, never as a message
A helper that needs a decision SHALL write a request file in the change's folder holding the
question, the facts it rests on and its recommendation; the answer SHALL be a file beside it, written
by the conductor when the standing answers settle or delegate it, else from the owner's typed answer.
No decision of a conducted run SHALL travel by a message between sessions.

#### Scenario: A request the owner answers
- **WHEN** `a`'s helper needs a decision nothing settles
- **THEN** `openspec/changes/a/requests/` holds the request with its recommendation, the run file holds a line for the owner pointing at it, and the owner's typed answer is written as the answer file beside it

#### Scenario: A request the conductor may answer
- **WHEN** `a`'s request asks a decision the standing answers delegate
- **THEN** the next tick writes the answer file, quoting the standing answer's line, and no line for the owner is written

#### Scenario: Another machine
- **WHEN** `e` runs on `avel` and its helper writes a request
- **THEN** the request reaches this machine only through `e`'s branch and the board, never as a session message

### Requirement: A plan approval is asked with a short summary
A line for a plan approval SHALL carry a summary of at most 12 lines: what is built, the acceptance
criteria, the records, the files and the risks; for a short-script change, which has no records, what
is built, the acceptance criteria, the task phases, the files and the risks. The approval recorded
from it SHALL quote the owner's typed words or the delegating standing answer, and its words line
SHALL hold at most 200 characters.

#### Scenario: A summary too long
- **WHEN** a helper asks for a plan approval with a summary of 15 lines
- **THEN** the line is refused, and the helper writes it again within 12 lines

#### Scenario: Long words
- **WHEN** the owner approves with a message of 400 characters
- **THEN** `approval.md`'s words line holds the first 200 characters

#### Scenario: A short-script change in a roadmap run
- **WHEN** a `devkit-lite` change on flow version 3 of a conducted run reaches its plan approval
- **THEN** the drive ends with `waiting-approval` and the gate `approval`, the owner's line or, when the standing answers delegate `approval`, the delegated hold is written as for a full-script change, and its request's `## Summary` names no records

#### Scenario: A delegated short-script approval
- **WHEN** the standing answers delegate `approval` and the tick's sweep runs `record-delegated` for that change
- **THEN** the session writes `approval.md` in the short script's form (no `- Readiness:` line) with the delegated words, and the next drive hands the implementation

### Requirement: Siblings on the same file get an order with their approval
When a plan is approved while another queued change's plan names one of the same files, functions,
spec requirements, test files or message keys, the approval SHALL record an order between them, or
the rule "the second to reach its pull request merges the base first". The order SHALL be the
owner's, never one taken from the run's overlap map.

#### Scenario: Two plans on one file
- **WHEN** `a`'s plan and `b`'s approved plan both name `plugins/openspec/hooks/guard.mjs`, and `a`'s plan is approved
- **THEN** `a`'s `approval.md` names `b`, the shared file and the order

#### Scenario: No shared file
- **WHEN** no other queued plan names a file of `a`'s plan
- **THEN** `a`'s approval names no sibling

#### Scenario: Two plans on one requirement in different files
- **WHEN** `a`'s spec delta and `b`'s both modify the requirement "A tick claims at most one item" of `roadmap-conductor`, their tasks name no common file, and `a`'s plan is approved
- **THEN** `a`'s `approval.md` names `b`, that requirement as the first shared item and the order

#### Scenario: The overlap map sets no order
- **WHEN** the run's overlaps file holds an entry for `a` and `b` whose map proposes `b first`, and the owner gave no order when approving `a`'s plan
- **THEN** `a`'s `approval.md` states the order "the second to reach its pull request merges the base first"

### Requirement: A boarded change gets its train dispatched
When a change of a conducted run boards the delivery train, the next tick, or in a run of item
sessions the run session's next turn, SHALL dispatch the train before it claims or orders any change,
unless a train already runs. No boarded change SHALL wait without a dispatch. A drive that ends with
its change boarded SHALL record the change as boarded, with no line for the owner. Once the train
merges, the changes it carried SHALL no longer wait as boarded, so that each goes on to its retro.

#### Scenario: A boarded change's end holds it boarded
- **WHEN** `a`'s drive reaches the delivery step that boards `a` (its pull request's, or its archive's), and the change loop ends waiting for the next train
- **THEN** the run file records `a` boarded, no line for the owner is written, `a` has no claim, and the next tick, or the run session's next turn, claims the train before any other item

#### Scenario: One change boards
- **WHEN** `a`'s helper ends with `a` boarded and no train runs
- **THEN** the next tick, or the run session's next turn, claims the train and departs it

#### Scenario: A train already runs
- **WHEN** `b` boards while the train's helper has a live claim
- **THEN** no second train is dispatched, and `b` leaves on the next one

#### Scenario: A departed train with its checks running
- **WHEN** the train's helper departs the train and its pull request's checks are running
- **THEN** the run file records the train waiting on GitHub with the time of its next look, the train's claim is released, and no further train is dispatched while that wait stands

#### Scenario: A merged train
- **WHEN** a later look finds the train's pull request merged
- **THEN** the train's wait is cleared, no change of the run waits as boarded any more, a change the train carried goes on (a next tick claims it, or the run's session wakes its item's session, and its drive's next step is its retro, or first the close of its own pull request when GitHub left it open, or the run records it archived when the train carried its archive), and a further train is dispatched only for a change whose drive boards it again

#### Scenario: A change that leaves the train on a conflict
- **WHEN** the train leaves `b` behind because `b` conflicts with the train
- **THEN** `b` no longer waits as boarded, the next tick claims `b` or the run's session wakes `b`'s session, and its drive merges the base into `b` as for any change

#### Scenario: A train that needs the owner
- **WHEN** the train's helper reaches a merge that the project's model leaves to the owner, or finds the base itself red
- **THEN** the run file holds one line for the owner naming the train (its merge, or the red base), the train's claim is released, and no further train is dispatched until the owner answers it

#### Scenario: A red train
- **WHEN** the train's bisection names `b` as the change that makes the train red
- **THEN** the run file records `b` blocked with the reason `train-red` and one line for the owner's decision, the train departs with the other boarded changes, and no tick claims `b` and no order or wake-up reaches `b`'s session until the owner answers

#### Scenario: Outside a conducted run
- **WHEN** a change boards in a project whose run files record no scheduled task and no item session under way
- **THEN** no train is dispatched until the owner types `/devkit train`

### Requirement: An item is checked before it is opened
Before opening an item, the conductor SHALL look for a branch of the same id, in the clone and on
`origin`, and for code that already delivers the item. A parked branch SHALL be reused instead of a
new change; an item already delivered SHALL be recorded `skipped: delivered` with its source and a
line for the owner, and SHALL not be opened.

#### Scenario: A parked branch
- **WHEN** item `a` is ready to open and `origin` holds a branch `a` with `a`'s change folder
- **THEN** no change is opened twice: the worktree is made from that branch and the item goes on from its files

#### Scenario: A branch with no change folder
- **WHEN** item `b` is ready to open and a branch `b` exists that holds no `b` change folder
- **THEN** `b` is not opened, and it ends blocked with the reason that its branch is taken

#### Scenario: Already delivered
- **WHEN** the files show that item `c`'s request is already done in the code
- **THEN** `c` is recorded `skipped: delivered` with the file and line that show it, no change is opened, and the owner's line asks to confirm it

### Requirement: An escalated plan goes on once the decision is recorded
A planner's escalation SHALL end that change's loop `blocked: not-delivered` with a request file for
the decision. Once `requirements.md` holds the decision, the next tick SHALL run the change's plain
next step, and the stage SHALL be handed again.

#### Scenario: The planner escalates
- **WHEN** `a`'s planner returns an escalation and writes no proposal
- **THEN** `a` ends `blocked: not-delivered`, and `a`'s folder holds a request naming the decision

#### Scenario: The decision is recorded
- **WHEN** the answer is written into `a`'s `requirements.md`
- **THEN** the next tick claims `a`, and its helper hands the proposal to the planner again

### Requirement: One whole suite at a time on a machine, the train's first
Among the test runs that take a slot (requirement "The test runs that take a slot of the machine"),
at most one whole-suite run SHALL be in flight on one machine at a time, across every clone of that
machine, whether a run is conducted or not. A test run whose process is gone SHALL hold no slot.

#### Scenario: Two whole suites
- **WHEN** `a`'s whole suite runs and `b`'s evidence starts its whole suite on the same machine
- **THEN** `b`'s run waits, says once that it waits for a whole-suite slot, and starts when `a`'s ends

#### Scenario: The train first
- **WHEN** `a`'s whole suite runs, the train's departure asks for its suite, and then `b` asks for its whole suite
- **THEN** the train's suite starts when `a`'s ends, and `b`'s starts only after the train's

#### Scenario: Gates wait for the train
- **WHEN** the train's departure asks for its suite while one gate of `a` runs, and then `b`'s gate asks to start
- **THEN** the train's suite starts when `a`'s gate ends, `b`'s gate says once that it waits for the train's suite, and starts only after the train's suite ends

#### Scenario: Two clones on one machine
- **WHEN** a second clone of the project on the same machine has its own run, and both runs ask for a whole suite
- **THEN** one whole suite runs at a time

#### Scenario: A killed test run
- **WHEN** a gate's process is killed and leaves its slot recorded
- **THEN** the next test run that asks takes that slot

#### Scenario: A gate under a change's whole suite
- **WHEN** `a`'s whole suite runs and `b`'s gate asks to start, through the run's test command or as a direct start of the test runner
- **THEN** `b`'s gate says once `devkit-test: waiting for a whole-suite slot (a)` and starts only after `a`'s whole suite ends

#### Scenario: A change's whole suite under gates
- **WHEN** the gates of `a` and `b` run and `c` asks for its whole suite, and then `d`'s gate asks to start
- **THEN** `c`'s whole suite says once `devkit-test: the whole suite waits for 2 test runs to end (a, b)` and starts when both gates have ended, and `d`'s gate says once `devkit-test: waiting for a whole-suite slot (c)` and starts only after `c`'s whole suite ends

#### Scenario: The train before a waiting whole suite
- **WHEN** `a`'s gate runs, `c`'s whole suite waits for it, and then the train's departure asks for its suite
- **THEN** once `a`'s gate ends the train's suite starts first, and `c`'s whole suite starts only after the train's suite ends

#### Scenario: A departure outside the run's test command
- **WHEN** a lone `/devkit train` departs, its suite runs in detached worktrees, while `a`'s gate runs and `c`'s whole suite waits for it
- **THEN** each of the departure's suite runs is the train's: it waits with the train's line, and starts before `c`'s whole suite once `a`'s gate ends

### Requirement: The gates and the files at once are capped by the run file
In a conducted run, the gates in flight at once on a machine and each test run's files at once SHALL
be capped by the values the run file records: 2 gates and 4 files unless the owner's pack settings
say otherwise. A typed `/devkit roadmap` SHALL record them again from the settings. Every brief a
helper hands to a stage agent SHALL carry the cap.

#### Scenario: The gates' cap
- **WHEN** the run file records 2 gates and three changes' gates ask to start at once
- **THEN** two run, and the third starts when one of them ends

#### Scenario: The files' cap
- **WHEN** the run file records 4 files at once and a gate of this repository's suite starts through the run's test command with `--concurrency=14`
- **THEN** the run's summary line reads `concurrency 4`

#### Scenario: The defaults and the settings
- **WHEN** the owner types `/devkit roadmap` with no test setting filled, then sets 3 gates and 6 files in the pack's settings and types `/devkit roadmap` again
- **THEN** the run file records 2 gates and 4 files after the first command, and 3 gates and 6 files after the second

#### Scenario: The brief carries the cap
- **WHEN** a helper hands `a`'s implementation to its agent with the run file recording 4 files at once
- **THEN** the brief tells the agent to run every test command through the run's test command and with at most 4 files at once

#### Scenario: A lone change
- **WHEN** a lone `/devkit change` runs a gate command other than the repository's test runner in a project with no conducted run
- **THEN** the gate starts at once, with no slot and no cap

#### Scenario: A change's or the train's call outside a run
- **WHEN** no run is conducted on the clone, another process holds the machine's whole-suite slot, and `test-run --change a --kind suite -- <command>` and then `test-run --train --kind suite -- <command>` are run, `<command>` not the repository's test runner
- **THEN** each command starts at once, neither prints a wait line, and the machine's record of test slots is left as it was

#### Scenario: A plain suite run
- **WHEN** another process holds the machine's whole-suite slot and `node scripts/test-suite.mjs plugins/openspec/hooks/a.test.mjs` is started on its own, not through the run's test command
- **THEN** it says once `devkit-test: waiting for a whole-suite slot (<holder>)`, starts no test file until the holder's slot is free, and leaves no slot of its own recorded after it ends

#### Scenario: A third direct gate
- **WHEN** two gates hold slots on the machine and a third run of named test files is started directly
- **THEN** the third says once `devkit-test: waiting for a gate slot (2 of 2 in flight)` and starts when one of the two ends

### Requirement: The run's test command keeps a command's words
The run's test command SHALL run a command given as one argument under `sh -c`, and a command given
as several arguments as that program with those arguments and no shell, each argument as written.
Every brief that carries the cap SHALL say both forms.

#### Scenario: An inline command
- **WHEN** a stage agent runs `test-run --change a --kind gate -- sh -c 'printf "%s\n" a | grep a'`, and then the same command as the one argument `'printf "%s\n" a | grep a'`
- **THEN** both print `a` and exit 0, and the brief the agent got says both forms

#### Scenario: An empty first word
- **WHEN** `test-run --change a --kind gate -- '' true` is run
- **THEN** it exits 3 and takes no slot

### Requirement: A pull request of openspec files only boards no train
In a conducted run of a project with a delivery train, a ready pull request whose every changed file
is under `openspec/` (an archive, a roadmap edit) SHALL NOT board a train and SHALL NOT run a whole
suite; it SHALL merge on its required checks as in a project with no train. Outside a conducted run
such a pull request SHALL board as before.

#### Scenario: An archive in a conducted run
- **WHEN** `a`'s archive pull request, whose files are all under `openspec/`, is ready in a conducted run of a `trunk-auto` train project
- **THEN** `a` is not boarded, auto-merge is enabled on its pull request, GitHub merges it once `check` and `devkit-reviews` pass, and no train carries it

#### Scenario: A change with code
- **WHEN** `b`'s pull request changes `plugins/openspec/hooks/guard.mjs` and its own change folder, and is ready in the same run
- **THEN** `b` boards the train as before

#### Scenario: Outside a conducted run
- **WHEN** an archive pull request of `openspec/` files only is ready in a train project whose run file records no task
- **THEN** it boards the train as before

### Requirement: An openspec-only pull request merges after the live documents' tests, never during a train
In a conducted run, the conductor SHALL merge a pull request whose files are all under `openspec/`
only after the project's suite test files that read live repository documents (`openspec/roadmap.md`,
`openspec/config.yaml` and its ADR index) passed on its head, run through the machine's test slot. A
red run SHALL become a line for the owner. The conductor SHALL merge nothing while a train is under
way.

#### Scenario: The live documents' tests pass
- **WHEN** `a`'s archive pull request of `openspec/` files only is ready in a conducted run and the project names its live documents' tests
- **THEN** the conductor runs those test files on the pull request's head through a gate slot, and only after they pass enables its merge

#### Scenario: The live documents' tests fail
- **WHEN** those test files fail on `a`'s archive pull request's head
- **THEN** nothing is merged, `a` is blocked, and one line for the owner names it

#### Scenario: A new head
- **WHEN** a commit is pushed to `a`'s pull request after its live documents' tests passed
- **THEN** the conductor runs them again on the new head before any merge

#### Scenario: A train under way
- **WHEN** `a`'s archive pull request of `openspec/` files only is ready while a train of the run has departed and its checks run
- **THEN** the conductor enables no auto-merge and merges nothing for `a` until the train has ended, and `a` waits on GitHub

### Requirement: An item whose id cannot be a change name is blocked at once
An item whose id the opening refuses as a change name SHALL end blocked with the refusal's reason and
a line for the owner before any stage is handed, its claim released in the same write, and SHALL
not be opened.

#### Scenario: An id the opening refuses
- **WHEN** item `a`, an id of one letter, is claimed and its drive starts
- **THEN** `a` is not opened, it ends blocked with the reason that `a` cannot be a change name, its claim is released in the same write, the owner's line names it, and the next tick claims the next ready item

### Requirement: Every end of the train's drive releases the train's claim
Every end of the train's drive SHALL release the train's claim with a recorded wait or a line for
the owner. A train pull request GitHub can already merge SHALL be merged, not left waiting for an
automatic merge GitHub refuses. A train claim whose session ended with no departure at work SHALL
be claimed again by a later tick 15 minutes after its last heartbeat.

#### Scenario: A train pull request GitHub can merge now
- **WHEN** the train's helper finds the train's pull request with its checks passed, its record current and GitHub reporting it mergeable, in `trunk-auto`
- **THEN** the helper merges the pull request with a merge commit pinned to the head GitHub reported mergeable, adding no commit to the train before it, the merge commit's body naming the direct merge and its reason, records the train merged, and the train's claim is released

#### Scenario: A train the loop blocks
- **WHEN** the train's drive ends blocked (a step that came back with nothing changed, or a pull request or record it cannot read)
- **THEN** the run file holds one line for the owner's decision naming the train and the reason, the train's claim is released, and no further train is dispatched until the owner answers it

#### Scenario: A train claim its session left
- **WHEN** a tick's session claimed the train, ended without recording the train's end, no departure holds the train's lock, no train's suite runs or waits on the machine, and a change still waits as boarded
- **THEN** a tick 15 minutes after the claim's last heartbeat claims the train again and its helper goes on from git and GitHub, and before that no tick dispatches a second train

### Requirement: A tick writes the retro's proposals of the change it holds
The tick's session that holds a change's live claim SHALL be able to write that change's retro
proposals; the retro's answers SHALL stay the owner's gate, written by a session only from the
owner's words or after the loop hands the delegated retro.

#### Scenario: The retro's proposals in a tick
- **WHEN** the tick's session that holds `a`'s live claim reaches `a`'s retro and writes `a`'s `retro.md` with its proposals and no answer
- **THEN** the write is allowed, and a write of an answer into it, by that session before the loop hands the delegated retro, or by a session that does not hold `a`'s claim, is refused

#### Scenario: The retro's answers stay the owner's in a tick
- **WHEN** the tick's session that holds `a`'s live claim writes into `a`'s `retro.md` an `- Answer:` line or a header with `result=passed`, or that session or a stage agent writes `openspec/standing-answers.md` to delegate `a`'s retro
- **THEN** each write is refused, and `a`'s retro waits on the owner's line, or on a delegation the owner wrote, which the loop hands as `record-delegated`

### Requirement: A stage whose write the guard refused ends naming the refusal
A stage that comes back with nothing changed after the guard refused a write of the drive's session
SHALL end blocked naming the refused file and the guard's reason, not as a stage that made no
progress.

#### Scenario: A write the guard refused
- **WHEN** the guard refused a write of the tick's session that holds `a`'s claim, and the step it was carrying out comes back with nothing changed
- **THEN** `a` is blocked with a line for the owner's decision that names the refused file and the guard's reason, and `a` has no claim

### Requirement: The session holding the train's claim opens the train's pull request
The pull request hook SHALL let the session that holds the train's live claim (a tick's session, or
in a run of item sessions the session the run was typed in) open the pull request of a `train/<n>`
branch whatever changes are active on the default branch.

#### Scenario: The train's pull request with several active changes
- **WHEN** the tick's session that holds the train's live claim runs the train loop's `gh pr create --base main --head train/3 ...` and two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

#### Scenario: The typed run's session holds the train's claim
- **WHEN** in a run of item sessions the session the run was typed in holds the train's live claim and runs the train loop's `gh pr create --base main --head train/3 ...` while two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

### Requirement: A session without the train's claim is refused the train's pull request
The pull request hook SHALL refuse the pull request of a `train/<n>` branch to any other session, an
item's session included, and to a stage agent while a train claim is live, and to a tick's session
or an item's session that holds no live train claim. A `train/<n>` pull request opened by a session
that is neither a tick's nor an item's while no train claim is live SHALL be judged as before.

#### Scenario: A train's pull request typed by a session that does not hold the train
- **WHEN** another session, an item's session or a stage agent runs `gh pr create --head train/3` while the train's claim is live, or a tick's session or an item's session runs it with no live train claim, with or without an active change
- **THEN** the hook refuses it, naming the pull request of `train/3` and saying that this session does not hold the train's live claim

### Requirement: The owner's roadmap-line pull request is judged by its files
The pull request hook SHALL let through a pull request whose head differs from the default branch
only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md` with a valid roadmap
name), whatever changes are active. A head with no changed file, with any other changed file, or
that cannot be compared with the default branch SHALL be judged as before. Train and slice heads
SHALL keep their own rules.

#### Scenario: A roadmap line with several active changes
- **WHEN** a session runs `gh pr create --base main --head roadmap-line ...` while two change folders are active on `main`, and `roadmap-line` differs from `origin/main` only by `openspec/roadmaps/coordinator.md` and `openspec/roadmap.md`
- **THEN** the hook does not refuse it, and it does not refuse it with one active change or none either

#### Scenario: The head named in any form
- **WHEN** the same head is given as `-H roadmap-line`, `--head=roadmap-line` or `--head me:roadmap-line`
- **THEN** the hook does not refuse it

#### Scenario: A roadmap line with one more file
- **WHEN** the head also changes `README.md`
- **THEN** with two active changes the hook refuses it with `several active OpenSpec changes (...)`, and with one active change it refuses it on that change's reviews, as before

#### Scenario: A file that only looks like a roadmap file
- **WHEN** the head's only changed file is `openspec/roadmaps/sub/x.md`, `docs/roadmap.md` or `openspec/roadmaps/x.txt`, with two active changes
- **THEN** the hook refuses it with `several active OpenSpec changes (...)`

#### Scenario: No changed file
- **WHEN** the head has no commit of its own, with two active changes
- **THEN** the hook refuses it with `several active OpenSpec changes (...)`

#### Scenario: A comparison that cannot be made
- **WHEN** the clone has no `origin` default branch, or the head names a branch that does not exist, with two active changes
- **THEN** the hook refuses it with `several active OpenSpec changes (...)`

### Requirement: A test slot taken more than two hours ago holds no slot
A test slot recorded on the machine SHALL hold no slot once the time it was taken is more than two
hours old, even while a process with its process id is alive. A slot taken two hours ago or less, or
whose recorded time cannot be read as a date, SHALL be judged by its process alone. Every reader of
the machine's test slots and every test run that asks for one SHALL judge a slot alike.

#### Scenario: A process id given again
- **WHEN** a gate's slot was taken three hours ago, a live process now has that slot's process id, and with the gates' cap at 1 another gate asks to start
- **THEN** the new gate starts at once, and the old slot is no longer recorded

#### Scenario: Two hours exactly
- **WHEN** a gate's slot was taken exactly two hours ago, its process is alive, and with the gates' cap at 1 another gate asks to start
- **THEN** the new gate waits for a gate slot

#### Scenario: No readable time
- **WHEN** a whole suite's slot records an empty time, or a time that is not a date, its process is alive, and another whole suite asks to start
- **THEN** the second whole suite waits for the whole-suite slot

#### Scenario: A train's wait past the bound
- **WHEN** the train's wait for the whole-suite slot was recorded three hours ago, its process is alive, the train does not ask again, and a change's whole suite asks to start
- **THEN** the change's whole suite starts at once

#### Scenario: A train's suite past the bound is no work
- **WHEN** a train claim's last heartbeat is older than the idle bound, no departure holds the train's lock, and the only train suite recorded on the machine was taken three hours ago by a live process
- **THEN** the next tick reads no departure at work and claims the train again

### Requirement: Changes that share an edit form one overlap group
Once a queued change's `tasks.md` is written, its plan's functions, spec requirements, test files
and message keys SHALL be read by the one reader the siblings line also uses. Two or more queued
changes joined by shared entries of those four sets, directly or through a chain, SHALL form one
group. A change that shares none of them SHALL be in no group, and a shared path alone SHALL form no
group.

#### Scenario: Two plans on one function
- **WHEN** `a`'s and `b`'s tasks both name `plugins/openspec/hooks/train-loop.mjs#trainCheck`
- **THEN** the overlap check gives one group of `a` and `b`, naming that function as shared

#### Scenario: Nothing shared
- **WHEN** `a`, `b` and `c` share no function, requirement, test file or message key
- **THEN** the overlap check gives no group

#### Scenario: Two separate groups
- **WHEN** `a` and `b` share a test file, `c` and `d` share a message key, and neither pair shares anything with the other
- **THEN** the overlap check gives two groups, `a` with `b` and `c` with `d`

#### Scenario: A chain
- **WHEN** `a` and `b` share a function and `b` and `c` share a requirement
- **THEN** `a`, `b` and `c` form one group

#### Scenario: A plan not written yet
- **WHEN** `b` names the same function as `a` in a draft but has no `tasks.md`
- **THEN** `b` is in no group

### Requirement: One read-only mediator per overlapping group
An item's session SHALL start exactly one mediator for a group of the change
it holds when the group has no recorded map or a member's plan changed since the map was recorded, and
none otherwise. The mediator SHALL run on `haiku`, hold no tool that writes, edits or runs commands,
and dispatch no agent. A change in no group SHALL get no mediator.

#### Scenario: Two overlapping changes
- **WHEN** `a` and `b` share a function, `a`'s drive starts, and the run's overlaps file holds no map for them
- **THEN** one mediator is started for the group of `a` and `b`, and the drive of `b` that follows the recorded map starts none

#### Scenario: No overlap
- **WHEN** `a`'s drive starts and `a` shares nothing with any queued change
- **THEN** no mediator is started

#### Scenario: A third change in another group
- **WHEN** `a` and `b` share a test file, `c` and `d` share a message key, and `c`'s drive starts with no map recorded
- **THEN** one mediator is started, for the group of `c` and `d` only

#### Scenario: The mediator's tools
- **WHEN** the mediator's agent file is read
- **THEN** its model is `haiku` and its tools are only Read, Glob and Grep

#### Scenario: The mediator for another change
- **WHEN** an item's session that holds `a`'s claim hands the mediator with the brief of `c`
- **THEN** the hand-off is refused, naming `a`

#### Scenario: The mediator from an item's session
- **WHEN** an item's session that holds `a`'s claim hands the mediator with `a`'s brief, and then with the brief of `b`
- **THEN** the first hand-off is allowed as the mediator's, with nothing marked under way, and the second is refused

### Requirement: The overlap map is kept in a file beside the run file, one entry per group
The mediator's map SHALL be written into the run's overlaps file (`roadmap-overlaps.json`, or
`roadmap-overlaps-<name>.json`, beside the run file) only through the run's command, under its own
lock, one entry per group. The run file SHALL hold no overlap field. When a member's plan changes,
the next mediator SHALL be given the recorded map; a member that merged or was archived SHALL leave
its group.

#### Scenario: The map is recorded
- **WHEN** the mediator of the group of `a` and `b` returns its map and the item's session that started it records it
- **THEN** the run's overlaps file holds one entry for `a` and `b` with that map

#### Scenario: The run file holds no overlap field
- **WHEN** the map of the group of `a` and `b` is recorded, and the run file is read, including a run file that an earlier build wrote with an `overlaps` key
- **THEN** the run read holds only the fields of the closed list and no `overlaps` field, and the overlaps file beside it holds the entry

#### Scenario: The overlaps file is no run
- **WHEN** the folder of the run files holds `roadmap-overlaps.json` and `roadmap-overlaps-x.json` and no named run file
- **THEN** the run files listed are the default run's only

#### Scenario: A sibling's plan changes
- **WHEN** `b`'s tasks name a new shared function after the map was recorded, and `a`'s next drive starts
- **THEN** one mediator is started with the recorded map and the names of the members whose plan moved, and the entry holds its new map once recorded

#### Scenario: A map for a group that does not exist
- **WHEN** the item's session records a map for a group key that is not a current group of the change it names
- **THEN** the command exits 3 and the overlaps file and the run file are unchanged

### Requirement: A superseded overlap entry is kept until its group's new map is recorded
An entry of the overlaps file whose key is no current group SHALL be kept while a current group with
no entry of its own holds two or more of its members, and given to that group's mediator as the prior
map. It SHALL be removed when that group's map is recorded, or when no such group remains.

#### Scenario: A group changes and its mediator fails
- **WHEN** the map of `a` and `b` is recorded, `c`'s tasks then name the shared function, and the mediator of the new group of `a`, `b` and `c` ends without its outcome line
- **THEN** the overlaps file still holds the entry of `a` and `b`, and `a`'s next drive starts one mediator again with that entry's map as the prior map

#### Scenario: A changed group's map is recorded
- **WHEN** the entry of `a` and `b` is kept as the prior map of the group of `a`, `b` and `c`, and that group's map is recorded
- **THEN** the overlaps file holds the entry of `a`, `b` and `c` and no entry of `a` and `b`

#### Scenario: A sibling merges
- **WHEN** `b`'s pull request merged and `a`'s next drive starts, `a` and `b` being the only members
- **THEN** the run's overlaps file holds no entry for them and no mediator is started

### Requirement: The mediator's proposal decides nothing
No plan approval, retro answer, request answer, delegation or other gate file SHALL be written from
the mediator's proposal, and the mediator SHALL write no file. Its proposal SHALL go only to the
item's session that started it; the planner and the owner's approval decide
what a plan takes from it.

#### Scenario: The mediator tries a gate file
- **WHEN** the mediator, as a subagent, writes `openspec/changes/a/approval.md` or a request's answer file
- **THEN** the write is refused

#### Scenario: A recorded map and a delegated approval
- **WHEN** the run's overlaps file holds a map proposing `b first` and the sweep of the run's session records `a`'s delegated plan approval
- **THEN** the recorded words are the standing answer's, and the siblings line's order is the default rule

### Requirement: A mediator's failure blocks no change
A mediator that returns no usable proposal SHALL leave its group's entry as it was, the next drive of
a member SHALL start it again, and the drive that started it SHALL go on to its next step.

#### Scenario: A mediator that returns nothing usable
- **WHEN** the mediator of the group of `a` and `b` ends without its outcome line
- **THEN** no entry is written or changed, `a`'s drive goes on with `helper-next`, and `b`'s next drive starts a mediator again

### Requirement: One typed command starts one waiting session per item
`/devkit roadmap [<name>] [round <k>] [<n>]`, typed in a project set up for devkit, SHALL start on
that typed turn one session of the project per pending, unticked, unarchived item of the chosen
roadmap and round, an item whose `after:` is not archived included, with no limit of its own, and
SHALL record each item's session in that roadmap's run file. An item the host refuses SHALL be listed
as without a session.

#### Scenario: Two pending items
- **WHEN** the owner types `/devkit roadmap` in a project whose roadmap holds `a` and `b (after: a)` unticked and no run file
- **THEN** two sessions of the project are started on that turn, the run file records one session for `a` and one for `b`, and no change folder, worktree or branch exists for either

#### Scenario: One round of a named roadmap
- **WHEN** the owner types `/devkit roadmap alpha round 2` and `alpha` has unticked lines in rounds 1 and 2
- **THEN** sessions are started only for round 2's unticked lines, recorded in `alpha`'s run file

#### Scenario: Ticked and archived lines
- **WHEN** the roadmap holds `a` unticked, `c` ticked and `d` archived
- **THEN** a session is started for `a` only

#### Scenario: The host refuses one start
- **WHEN** the host refuses the start of `b`'s session and accepts `a`'s
- **THEN** the run file records `a`'s session and `b` without one, and the owner's reply names `b` as without a session with the host's words

#### Scenario: A report of a start the run does not wait for
- **WHEN** the run's session reports a session for `z`, which the run file does not record, and a second session for `a`, whose session is already recorded
- **THEN** neither report changes the run file, `a` keeps its recorded session, and both are listed as ignored

#### Scenario: A report of the starts that is no list
- **WHEN** the run's session reports the host's answers to the starts with a body that is not a JSON array
- **THEN** the report is refused with the loop's usage error and the run file is as it was before the report

#### Scenario: A task report given to the typed run
- **WHEN** the typed run is called with a report of a scheduled task, as an earlier version of the skill made it
- **THEN** the call is refused as an unknown option and nothing is written

### Requirement: Item sessions start only on the typed turn and only on this machine
No item's session SHALL be started on a turn the owner did not type, on another machine, or over SSH.
An item another machine holds SHALL be listed as without a session.

#### Scenario: A report's turn
- **WHEN** an item session's end-of-turn report starts a turn of the run's session and an item has no session
- **THEN** no session is started on that turn, and the item stays without one until the owner types the command again

#### Scenario: An item another machine holds
- **WHEN** `e` has no folder on this machine and its claim on `origin` names the machine `avel`
- **THEN** no session is started for `e`, the reply names `e` as held by another machine, and nothing is run on `avel`

### Requirement: A typed run creates no scheduled task
The typed run SHALL create no scheduled task, install no tick and have no fallback to one. Where the
host offers no session-start tool, one line SHALL say so, and nothing SHALL be written or started. A
typed run on a run file that records a scheduled task from an earlier run SHALL clear that record and
name the task for the owner to delete in the app.

#### Scenario: No task
- **WHEN** the owner types `/devkit roadmap 2`
- **THEN** no scheduled task is created and the run's output asks for none

#### Scenario: A host without the session tool
- **WHEN** the owner types `/devkit roadmap` in a host whose session-start tool does not load
- **THEN** one line says the roadmap needs the app's session tools, no run file is written and no session is started

#### Scenario: A task left by an earlier run
- **WHEN** the default run file records the scheduled task `t-1` and the owner types `/devkit roadmap`
- **THEN** the run file records no task, the reply names `t-1` to delete in the app, and sessions are started for the pending items

### Requirement: A started session waits for its order
Until its order is recorded in the run file, an item's session SHALL print one waiting line on each
turn and end the turn; it SHALL open no change and create no worktree, branch, change folder, claim
or file, and SHALL ask nothing.

#### Scenario: The first turn
- **WHEN** `b`'s session runs its first turn and the run file records no order for `b`
- **THEN** it prints one line saying `b` waits for its order, the run file and the repository are as before the turn, and no question is asked

#### Scenario: A session that is no longer the item's
- **WHEN** a session whose first message names `b` with a marker the run file no longer records for `b` runs its turn
- **THEN** it prints one line saying it is no longer `b`'s session and does nothing else, whatever the order

### Requirement: The run's session orders each item once, when it is ready
The session the run was typed in SHALL record an item's order in the run file and then send the
item's session one message, by itself, only when the item is ready: it has a session, its `after:`
items are archived, a place is free, the machine's load is below its limit or the owner said to
start anyway, the run is not stopping, and no train is ready to depart. An item SHALL be ordered at
most once, except that an order no session took up SHALL be given again after 30 minutes.

#### Scenario: A ready item
- **WHEN** `a` has a session, no `after:`, one place is free and the load is below the limit
- **THEN** the run file records `a`'s order and one message is sent to `a`'s session

#### Scenario: A dependency not archived
- **WHEN** `b (after: a)` has a session and `a` is not archived
- **THEN** no order is recorded for `b` and no message is sent

#### Scenario: No place free
- **WHEN** the run has one place and `a`'s order is recorded and not yet taken up
- **THEN** `c` gets no order

#### Scenario: The machine loaded
- **WHEN** `a` is ready but the load is above the limit and the owner did not say to start anyway
- **THEN** `a` gets no order, and the run's session says that `a` is ready and held by the machine's load, with the load and the limit, and that it starts once the session looks again with the load below the limit; the line does not offer to start anyway

#### Scenario: The machine no longer loaded
- **WHEN** the load is below the limit and `a` is ready
- **THEN** `a` gets its order and no line about the load is said

#### Scenario: A loaded item that waits for its dependency
- **WHEN** the load is above the limit and the only item without an order is `b (after: a)` with `a` not archived
- **THEN** `b` gets no order and no line about the load is said

#### Scenario: The train first
- **WHEN** a change has boarded, no train runs, and `a` is otherwise ready
- **THEN** the run's session claims the train and records no order in that call

#### Scenario: Ordered once
- **WHEN** `a`'s order was recorded less than 30 minutes ago and the run's session runs its call again
- **THEN** no second order is recorded for `a`

#### Scenario: An item without a session
- **WHEN** `b` is ready but the host refused its session
- **THEN** no order is recorded for `b`

### Requirement: A message carries only an order or a wake-up
A message from the run's session to an item's session SHALL say only that the item's session reads its
files again, with the call that reads them; it SHALL carry no decision, no owner's answer and no gate.

#### Scenario: The order's message
- **WHEN** `a`'s order is sent
- **THEN** the message's first line is a complete sentence naming `a`, and the message holds no owner's words and no gate answer

### Requirement: A wake-up goes once per state of the item and again after 30 minutes
Every message after an item's order SHALL be a wake-up, sent only when the item's wait has ended. A
wake-up SHALL be sent once per state of the item, and sent again by the run session's next call that reaches its wake-ups when the
last wake-up recorded for that state is 30 minutes old or more, or its recorded time cannot be read;
nothing SHALL send a wake-up on a timer.

#### Scenario: A wake-up after an owner's answer
- **WHEN** the owner answered `a`'s plan approval in the run's session and `a` holds no live claim
- **THEN** the answer is written in `a`'s files, and `a`'s session gets one wake-up message

#### Scenario: No second wake-up for the same state
- **WHEN** the run's session runs its call twice within 30 minutes with `a`'s state unchanged since the last wake-up
- **THEN** one wake-up was sent

#### Scenario: The wake-up again after 30 minutes
- **WHEN** `a`'s last wake-up was recorded 30 minutes ago or more, `a`'s state is unchanged and its wait has still ended, and the run's session runs its call
- **THEN** `a`'s session gets the wake-up again, the run file records the time of this wake-up, and a call within the next 30 minutes sends none

#### Scenario: A recorded wake-up whose time cannot be read
- **WHEN** the time recorded for `a`'s last wake-up does not parse as a time, `a`'s state is unchanged and its wait has ended, and the run's session runs its call
- **THEN** `a`'s session gets the wake-up again

### Requirement: The repeats of a wake-up end with a new state or with the wait
The repeats SHALL end when the item's state changes (its
session claims it and the claim's time is new, it gets a new hold, or it gets a new session), which
gives one wake-up for the new state at once, or when the item's wait no longer has ended: it holds a
live claim, its hold is not ready, it has no order, it has no session that can be reached, or it is
archived or no longer in the run's queue.

#### Scenario: A new state wakes at once
- **WHEN** `a`'s state changed since its last wake-up, which was recorded a minute ago, and its wait has ended
- **THEN** the run session's next call sends `a`'s session a wake-up and records the new state

#### Scenario: No repeat once the wake-up is no longer due
- **WHEN** `a`'s last wake-up was recorded more than 30 minutes ago and `a` holds a live claim, or holds a hold that is not ready, or has no order, or its session was lost, or it is archived
- **THEN** the run session's call sends `a`'s session no wake-up

### Requirement: An ordered session drives its change with the typed run as its go-ahead
On its order an item's session SHALL claim its item and drive its change as a tick's session does,
opening it with `change-loop.mjs open` with no typed command: the owner's typed `/devkit roadmap` is
that go-ahead. The `devkit` skill SHALL stay not invocable by the model. At each wait the session SHALL
record the wait, release its claim and end its turn.

#### Scenario: The order opens the change
- **WHEN** `a`'s session reads its recorded order and `a` has no folder and no branch
- **THEN** it opens `a` in its own worktree with `change-loop.mjs open`, and no command is typed in that session

#### Scenario: The skill stays typed only
- **WHEN** the `devkit` skill's frontmatter is read
- **THEN** it holds `disable-model-invocation: true`

#### Scenario: A wait
- **WHEN** `a`'s drive reaches its plan approval
- **THEN** the run file holds the owner's line for `a`, `a` has no claim, and `a`'s session ends its turn

### Requirement: Typed again, the command starts sessions only for the items that have none
Typed again, the command SHALL start a session only for an item with none (never started, refused,
lost, closed, or added since), never a second one for an item whose recorded session is open. It
SHALL list only the run's family of sessions and look up each recorded session the list misses; when
the host can do neither, every recorded session SHALL count as open and the reply SHALL say so.

#### Scenario: A line added since
- **WHEN** the run file records open sessions for `a` and `b`, the owner added `c` to the roadmap, and types `/devkit roadmap` again
- **THEN** one session is started, for `c`

#### Scenario: A closed session
- **WHEN** `b`'s recorded session is neither in the host's list of the run's family nor shown open when the host is asked for that session, and the owner types the command again
- **THEN** one session is started for `b`, and the run file records it in place of the closed one

#### Scenario: A session the family list does not show
- **WHEN** the owner types the command again in another session, so the host's list of that session's family does not show `a`'s recorded session, and the host, asked for that session, shows it open
- **THEN** no session is started for `a`

#### Scenario: A session list that cannot be read
- **WHEN** the host's session list errs, is cut or is no list, the host, asked for `a`'s recorded session, shows it open, and the owner types the command again
- **THEN** no session is started for `a`

#### Scenario: Sessions the host can neither list nor look up
- **WHEN** the host's session list does not load, the host's lookup of one session does not load either, and the owner types the command again
- **THEN** no session is started for an item with a recorded session, and the reply says the recorded sessions were kept

#### Scenario: An ordered item whose session closed
- **WHEN** `a`'s order is recorded, its session closed, and the owner types the command again
- **THEN** one session is started for `a`, no second order is recorded, and the new session gets a wake-up and goes on from `a`'s files

### Requirement: The run's session sweeps and dispatches the train on its own turns
On each of its turns while the run is under way (the owner's typed turns, an item session's end-of-turn
report, the end of its watch of the owner's list), the run's session SHALL sweep the run (archived
items, ended GitHub waits, stale claims), hand each gate the standing answers delegate to be recorded,
and dispatch the train when a change has boarded and no train runs. Nothing SHALL run on a timer.

#### Scenario: A boarded change
- **WHEN** `a`'s drive ended with `a` boarded and an item session's report starts the run's session's turn
- **THEN** the run's session claims the train and drives it, before any order

#### Scenario: A delegated gate
- **WHEN** `a`'s drive ended at a plan approval the standing answers delegate
- **THEN** the run's session records the approval with the quoted standing answer, and `a`'s session gets a wake-up

#### Scenario: The run is done
- **WHEN** every queued item is archived and the run's session runs its call
- **THEN** the run file records the run's end and the reply says the roadmap is done, with no line about a scheduled task

#### Scenario: A train already runs
- **WHEN** `b` has boarded while another session holds a live train claim, and `a` is otherwise ready
- **THEN** no train claim is written for the run's session, no train is dispatched, the train's record is as it was, and `a` gets its order

### Requirement: An ordered session claims its item only when nothing holds it back
On a turn after its order, an item's session SHALL claim its item only when the run is not stopping,
no other session holds a live claim on it, and its recorded wait, if any, has ended; otherwise it
SHALL claim nothing, write nothing and end its turn. A session that already holds the item's live
claim SHALL go on with that claim.

#### Scenario: A stopping run
- **WHEN** `a`'s session reads its recorded order while the run is stopping and it holds no claim on `a`
- **THEN** it prints one line saying the run is stopping, records no claim, and ends its turn

#### Scenario: Another session holds the claim
- **WHEN** `a`'s session reads its recorded order while another session holds a live claim on `a`
- **THEN** it records no claim, changes nothing in the run file, and ends its turn

#### Scenario: Its own claim
- **WHEN** `a`'s session reads its recorded order while it holds the live claim on `a`
- **THEN** it gets the claim again and goes on with `a`'s drive

#### Scenario: A wait that has not ended
- **WHEN** `a`'s session reads its recorded order while `a` waits on GitHub and the wait's next look is not due
- **THEN** it prints one line saying `a` waits until the run wakes the session, records no claim, and ends its turn

#### Scenario: A wait that has ended
- **WHEN** `a`'s session reads its recorded order and `a`'s recorded wait has ended
- **THEN** it records its claim on `a`, the wait is gone from the run file, and it goes on with `a`'s drive

### Requirement: A session that does not take its message is marked lost
When the run's session cannot send a message to an item's session, the run SHALL mark that session
lost, keep the item's order, and say that the item lost its session and that typing its run's command
again, as the board's no-session row names it, starts a new one. A mark asked for an item the run does not know, or for one with no recorded session
or already marked, SHALL change nothing.

#### Scenario: A message that errs
- **WHEN** the run's session sends `b`'s order and the host answers with an error
- **THEN** the run file marks `b`'s session lost, `b`'s order is kept, and the reply says `b` lost its session and to type `/devkit roadmap` again

#### Scenario: A message that errs in a named roadmap's run
- **WHEN** the run's session of the named roadmap `alpha` sends `a1`'s order and the host answers with an error
- **THEN** the reply says `a1` lost its session and to type `/devkit roadmap alpha` again, in English and in Brazilian Portuguese

#### Scenario: An item the run does not know
- **WHEN** a mark is asked for `z`, which the run file records no session for
- **THEN** the run file is as it was and no line is said

#### Scenario: A session marked once
- **WHEN** a mark is asked for `b`, whose session is already marked lost
- **THEN** the run file is as it was

### Requirement: A run's end is recorded with no task to delete
After `/devkit roadmap stop` with no claim live and no train claim busy, or on the run session's call
that finds every queued item archived, the run SHALL record its end, and a run that recorded its end
SHALL no longer be under way. A run that records no scheduled task SHALL end with no line about a
task. A stop SHALL let each drive in flight finish its step and record its wait.

#### Scenario: Stop with nothing in flight
- **WHEN** the owner types `/devkit roadmap stop` in a run of item sessions while no claim is live and no train claim is busy
- **THEN** the run file records the run's end with no task, the reply says the run stopped, and no line about a scheduled task is said

#### Scenario: Stop while an item's session drives
- **WHEN** the owner types `/devkit roadmap stop` while `a`'s session holds a live claim
- **THEN** the reply says the run is stopping, `a`'s session finishes its step and records its wait, no new claim or order is recorded, and the run session's next call after that records the run's end as stopped

#### Scenario: Done
- **WHEN** every queued item of a run of item sessions is archived and the run's session runs its call
- **THEN** the run file records the run's end with no task, the reply says the roadmap is done, and no line about a scheduled task is said

#### Scenario: After the end
- **WHEN** a run of item sessions has recorded its end and the session the owner typed it in watches the owner's list
- **THEN** the watch ends saying no run is under way, and no boarded change of that run gets a train dispatched by it

### Requirement: A typed test run takes the machine's slot outside a run
A call of the run's test command that names neither a change nor the train SHALL take its slot of the
machine's test slots in every project, whether a run is conducted on the clone or not, under the same
rules as a change's call, and SHALL record the folder name of the worktree it runs in as the slot's
holder. With no conducted run it SHALL count 2 gate slots and leave the caller's files-at-once setting
as it is; with one, that run's caps SHALL apply.

#### Scenario: Two whole suites outside a run
- **WHEN** no run file is on the clone and two calls of `test-run --kind suite -- <command>` are started together in the worktree folder `w`
- **THEN** the second says once `devkit-test: waiting for a whole-suite slot (w)`, its command starts only after the first command ended, and no slot is recorded after both end

#### Scenario: Three gates outside a run
- **WHEN** no run file is on the clone and three calls of `test-run --kind gate -- <command>` ask to start while the first two still run
- **THEN** the first two run at once, the third says once `devkit-test: waiting for a gate slot (2 of 2 in flight)`, and no command sees `DEVKIT_TEST_CONCURRENCY` unless the caller's environment set it

#### Scenario: Inside a conducted run
- **WHEN** a conducted run on the clone records 1 gate and 5 files at once, and two typed gate calls ask to start
- **THEN** the second says once `devkit-test: waiting for a gate slot (1 of 1 in flight)`, and the first one's command sees `DEVKIT_TEST_CONCURRENCY` set to 5, as a typed whole-suite call's command does

#### Scenario: An empty or missing change id
- **WHEN** `test-run --change '' --kind gate -- true` is run, or `--change` is given no value before `--`
- **THEN** it exits 3 and takes no slot

#### Scenario: The train first outside a run
- **WHEN** no run file is on the clone, a typed whole suite of `w` runs, the repository's test runner on the branch `train/7` asks for the whole suite, and then a typed gate asks to start
- **THEN** the train's run says once `devkit-test: waiting for a whole-suite slot (w)`, the gate says once `devkit-test: waiting for the train's suite`, the train's run starts when `w`'s ends, and the gate only after the train's run

### Requirement: An item's session starts with its waiting title
Each `start-session` action of a roadmap run's typed command SHALL give the host the title `💤 <this machine> · <request word> · <id>` in the call's language, in place of `devkit: <id>`, its other fields unchanged. `started` SHALL record in the run file's `titles` the session and that title for each session it records; a refused start SHALL record no title. A run typed again SHALL keep the `titles` of its queue's items and drop the others.

#### Scenario: The start title
- **WHEN** the typed command of an items run gives a `start-session` action for the item `a` with `--lang en`
- **THEN** its input's title is `💤 <this machine> · request · a`, and with `--lang pt-BR` it is `💤 <this machine> · pedido · a`

#### Scenario: The started session's title is recorded
- **WHEN** `started` records the session `local_a` for the item `a`
- **THEN** the run file's `titles.a` holds the session `local_a`, that title and the time

#### Scenario: A refused start
- **WHEN** `started` records a refused start for the item `b`
- **THEN** the run file holds no `titles.b`

#### Scenario: A run typed again
- **WHEN** the run file records `titles` for `a` and `b`, and a run is typed again whose queue holds `a` and not `b`
- **THEN** the run file still records `titles.a` as it was and records no `titles.b`

#### Scenario: A malformed record
- **WHEN** the run file holds a `titles` entry whose title is not a string, or that has no time, or whose key is no change id
- **THEN** the run file read drops that entry and keeps the whole ones

### Requirement: helper-next gives a title only to the item's own session
`helper-next` SHALL print the change's `sessionTitle` only when `--session` holds the item's live claim, the item has an order and a session not lost, and the title differs from the one `titles` records for the item's session, and SHALL then record it under that session's recorded id. A held action SHALL carry the title with the mark 💤, its `state.title` staying the state's. Every other call SHALL print no `sessionTitle`.

#### Scenario: A new title for the item's session
- **WHEN** `helper-next --change a --session <id>` runs with `<id>` the session id holding the claim of the ordered item `a`, whose recorded session is `local_a`, the change at its plan, another title recorded
- **THEN** the action carries `sessionTitle` `🏃 <machine> · plan · a` and the run file records it for `local_a`

#### Scenario: The same title again
- **WHEN** the same call runs again at the same stage
- **THEN** the action carries no `sessionTitle` and the record is unchanged

#### Scenario: A session that does not hold the claim
- **WHEN** `helper-next --change a` runs with a `--session` that does not hold the item's live claim, the item's recorded `local_a` and the session of a stale claim included
- **THEN** the action carries no `sessionTitle` and the run file records no title

#### Scenario: A claim with no order
- **WHEN** `helper-next --change a --session T1` runs with `T1` holding the claim of a change the run has not ordered, as a scheduled tick does
- **THEN** the action carries no `sessionTitle`

#### Scenario: A lost session
- **WHEN** the item's recorded session is marked lost
- **THEN** the action carries no `sessionTitle`

#### Scenario: A held change
- **WHEN** the change is held for a place, the load or a dependency
- **THEN** the held action's `sessionTitle`, before the call strips or keeps it, starts with 💤 and its `state.title` is `⏳ <id>`

#### Scenario: A drive the stopping run ends
- **WHEN** `helper-next --change a --session <id>` runs on a stopping run, `<id>` holding the claim of the ordered item `a`, whose recorded title is `🏃 <machine> · plan · a`, whether the run read stopping at the call's start or became stopping before its record
- **THEN** the `stopping` end carries `sessionTitle` `💤 <machine> · plan · a`, the run file records it for the item's session, and a `--session` that does not hold the claim gets none

#### Scenario: An end of the drive through helper-next
- **WHEN** `helper-next` run by the item's own session ends the change waiting for the owner's approval of its plan, or holds it for the load or a place
- **THEN** the action carries the title with 🙋, or with 💤 for the hold, and the run file records it for the item's session

### Requirement: The commands that end an item's drive give its session its title
The rule of `helper-next` SHALL reach `owner-wait`, `request` and `roadmap-loop.mjs reply` with an end key: for an item with an order and a live session, each SHALL give its recorded title with the mark of the state it has just recorded, as `changeState` derives it, when that differs from the record, and record it; in `sessionTitle`, or for `reply` on a last line `devkit-title: <title>`. Any other call SHALL print no title.

#### Scenario: The grill's questions
- **WHEN** `owner-wait --change a --gate grill --question q` runs for the ordered item `a`, whose session `local_a` is live and whose recorded title is `🏃 <machine> · build · a`
- **THEN** its JSON carries `sessionTitle` `🙋 <machine> · build · a` and the run file records it for `local_a`

#### Scenario: A request for the owner
- **WHEN** `request --change a --gate decision --file <draft>` runs for the same item, with no delegation of that gate
- **THEN** its JSON carries `sessionTitle` `🙋 <machine> · build · a`

#### Scenario: A delegated request
- **WHEN** `request --change a --gate approval --file <draft>` runs for the same item, the standing answers delegating the approval
- **THEN** its JSON carries `sessionTitle` `💤 <machine> · build · a`, the mark of a change ready for the sweep, as the board reads it

#### Scenario: A red gate declared
- **WHEN** `roadmap-loop.mjs reply blocked --param id=a --param why=tests-red --param phase=1` runs for the same item
- **THEN** the first line is `devkit-end: a blocked` and the last line is `devkit-title: 🙋 <machine> · build · a`

#### Scenario: No order, a lost session or the same title
- **WHEN** `owner-wait` runs for an item with no order, for an item whose session is marked lost, or for an item whose recorded title is already the marked one
- **THEN** its JSON carries no `sessionTitle` and the run file's `titles` is unchanged

### Requirement: The run's session renames the idle item sessions
Each `conduct` SHALL print a `rename` action, `{ kind, change, to, title }`, to an item's recorded live session when `titles` records it and the title differs: an item archived or skipped (`🏁 <this machine> · <archiving word> · <id>`), held for GitHub or boarded (the change loop's title), blocked by a train left red or a red live check (the recorded title marked 🙋), or with no hold and no order (its waiting title). Each SHALL be recorded before it is printed; no other item gets one.

#### Scenario: Four idle items
- **WHEN** `conduct` runs on an items run whose item `a` has no order and no hold, whose item `c` is archived, whose item `s` is skipped and whose item `g` is held for GitHub at its plan, each with another title recorded for its session
- **THEN** the output holds a `rename` to each of their sessions with `💤 <machine> · request · a`, `🏁 <machine> · archiving · c`, `🏁 <machine> · archiving · s` and `🏃 <machine> · plan · g`, and the run file records each

#### Scenario: A second turn
- **WHEN** `conduct` runs again with nothing moved
- **THEN** its output holds no `rename` action

#### Scenario: Items that get no rename
- **WHEN** an item has no recorded title, a lost session, a record naming another session, a live claim, an order with no hold (a turn wakes it, unless the run is stopping), or a hold for the owner, a place, the load, a dependency, a delegation, an escalation, another machine or any other block, with or without an order
- **THEN** `conduct` prints no `rename` for it

#### Scenario: A change a train left red
- **WHEN** an item's change is held blocked because its train left it red, its recorded title `🚂 <machine> · delivery #12 · <id>`
- **THEN** `conduct` prints a `rename` to its session with `🙋 <machine> · delivery #12 · <id>`, and none on the next turn

#### Scenario: A red live check
- **WHEN** an item's change is held blocked because its live check was red, its recorded title `🏃 <machine> · delivery · <id>`
- **THEN** `conduct` prints a `rename` to its session with `🙋 <machine> · delivery · <id>`

#### Scenario: A run with a task
- **WHEN** `conduct` runs on a run with a task and no items
- **THEN** its output holds no `rename` action

#### Scenario: The end turn
- **WHEN** the run's last item is archived and its title moved
- **THEN** the same output holds the `rename` and the `end`

#### Scenario: A turn that records a delegated gate
- **WHEN** the sweep of a `conduct` records a delegated gate and an item's title moved
- **THEN** the output holds that item's `rename` before the delegated action

#### Scenario: Only the items' sessions
- **WHEN** `conduct` gives renames for three items
- **THEN** each `rename` goes to that item's recorded session, and none to the `--session` of the call

### Requirement: An archived item's rename keeps its task key
The title of a `rename` to an archived or skipped item's session SHALL carry the Jira key the change's `requirements.md` records, live or archived, as the title of a change opened from a task carries it; an item whose requirements record no key, or that has no folder, SHALL keep the title with no key.

#### Scenario: An archived change opened from a task
- **WHEN** `conduct` runs on an items run whose archived item `proj-482-add-login` records the task `PROJ-482` in its archived `requirements.md`, another title recorded for its session
- **THEN** the output holds a `rename` to its session with `🏁 <machine> · archiving · PROJ-482 · add-login`

#### Scenario: An archived change with no task
- **WHEN** the same run's archived item `c2` records no task
- **THEN** its `rename` title is `🏁 <machine> · archiving · c2`

### Requirement: A declared end of an item's change is recorded for its session
`change-loop.mjs reply` with an end key SHALL, for a change that is an ordered item of a run with a live session, record its `devkit-title:` title in `titles` for that session before it prints it, and print the line only when the title is new for that session; for any other change it SHALL print the line and record nothing.

#### Scenario: An item's merge-base conflict
- **WHEN** `change-loop.mjs reply blocked --param id=a --param why=base-conflict --param error=x` runs for the ordered item `a`, whose session `local_a` is live and whose recorded title is `🏃 <machine> · plan · a`, at its plan stage
- **THEN** the last line is `devkit-title: 🙋 <machine> · plan · a` and the run file records it for `local_a`

#### Scenario: The same end again
- **WHEN** the same command runs again
- **THEN** it prints no `devkit-title:` line and the record is unchanged

#### Scenario: A change that is no ordered item
- **WHEN** the same command runs with no order for `a`
- **THEN** it prints the `devkit-title:` line and the run file's `titles` is unchanged

### Requirement: Every owner wait's gate can be asked as a request
The run's `request` command SHALL accept every gate an owner wait of a change's drive records, the
train's aside, and the grill: it SHALL write the request file and name it on the change's line for the
owner. A gate that no delegation may name SHALL be recorded as a line for the owner, never as a
delegated hold, whatever the standing answers say. A gate a request does not accept SHALL be refused,
naming every gate a request accepts, and SHALL write nothing.

#### Scenario: A delivery by hand
- **WHEN** `a`'s drive ends waiting for a delivery by hand and its session runs `request --change a --gate by-hand --file <draft>`
- **THEN** the command exits 0, `openspec/changes/a/requests/1-by-hand.md` holds the request, and `a`'s line for the owner names `1-by-hand`

#### Scenario: Every gate of an owner wait
- **WHEN** a request is written for any gate an owner wait records, the train's aside, or for the grill
- **THEN** its file is written and read back with that gate, and an owner wait added later whose gate a request refuses fails a test

#### Scenario: A gate no delegation names
- **WHEN** the standing answers list `by-hand` under `## Delegations` and `a`'s session writes a `by-hand` request
- **THEN** `a` gets a line for the owner naming the request, and no delegated hold

#### Scenario: A gate a request does not accept
- **WHEN** a request names the gate `train`, or a gate no list holds
- **THEN** it is refused `unknown-gate` with every gate a request accepts named, and no request file and no line for the owner are written

### Requirement: An order no session took up is given again after 30 minutes
When an item's recorded order went to its current session, no session took it up, and it was
recorded 30 minutes ago or more or its time cannot be read, the run session's next call SHALL give
the same order again, with the same message, and record its time, but only while the item is ready
as for a first order; its own order SHALL take no place from it. It is the same order: the run file
SHALL keep one record for the item. Nothing SHALL give an order on a timer.

#### Scenario: The order again after 30 minutes
- **WHEN** `a`'s order to its session was recorded 30 minutes ago or more, no session took it up, `a` is otherwise ready, and the run's session runs its call
- **THEN** `a`'s session gets the order's message again, the run file records the time of this order, and a call within the next 30 minutes sends none

#### Scenario: No order again under 30 minutes
- **WHEN** `a`'s order was recorded less than 30 minutes ago and no session took it up
- **THEN** the run's session's call sends `a`'s session nothing, and `a`'s recorded order is unchanged

#### Scenario: An order whose time cannot be read
- **WHEN** the time recorded for `a`'s order does not parse as a time, no session took it up, and `a` is otherwise ready
- **THEN** `a`'s session gets the order again

#### Scenario: An order taken up
- **WHEN** `a`'s session took up its order and the order was recorded 90 minutes ago
- **THEN** no order is given to `a` again

#### Scenario: An order to an earlier session
- **WHEN** `a`'s order, recorded 90 minutes ago, went to a session the run has since replaced, and no session took it up
- **THEN** no order is given to `a` again, and `a`'s current session gets a wake-up as before

#### Scenario: Its own order takes no place
- **WHEN** the run has one place and `a`'s order, recorded 40 minutes ago, is the only order no session took up
- **THEN** `a` gets its order again

#### Scenario: Another order holds the place
- **WHEN** the run has one place, `b`'s order was recorded a minute ago and not taken up, and `a`'s order was recorded 40 minutes ago and not taken up
- **THEN** `a` gets no order again

#### Scenario: An item no longer ready
- **WHEN** `a`'s order was recorded 40 minutes ago and not taken up, and the load is above the limit, or `a`'s `after:` item is not archived, or `a` holds a hold that is not ready, or the run is stopping
- **THEN** `a` gets no order again

### Requirement: A line this checkout cannot read is neither ordered, woken nor claimed
When an item's change is open in the clone and this checkout cannot read its next step, the run's
session SHALL give the item no order and no wake-up, the item SHALL take no place, and the call
SHALL say why and go on to the next ready item. The item's session SHALL claim nothing for it,
write nothing, say why and end its turn, unless it already holds the item's live claim. An item
whose change is not open yet SHALL be ordered and claimed as before.

#### Scenario: The run's session leaves a line it cannot read
- **WHEN** the run has one place, `x` and then `a` are ready, both changes are open, and `x`'s next step cannot be read
- **THEN** `a` gets its order, `x` gets none, and the call says that `x` stopped because its change cannot be read

#### Scenario: No wake-up for a line it cannot read
- **WHEN** `x` was ordered and claimed once, its wait has ended, and its next step cannot be read
- **THEN** `x`'s session gets no wake-up, the run file records none, and the call says why

#### Scenario: The item's session of a line it cannot read
- **WHEN** `x`'s session reads its recorded order, it holds no claim on `x`, and `x`'s next step cannot be read
- **THEN** it says why, records no claim, changes nothing in the run file, and ends its turn

#### Scenario: Its own claim on a line it cannot read
- **WHEN** `x`'s session reads its recorded order while it holds the live claim on `x`, and `x`'s next step cannot be read
- **THEN** it gets the claim again and goes on with `x`'s drive

#### Scenario: A change not open yet
- **WHEN** `a` is ready and its change has no folder in any checkout of the clone
- **THEN** `a` gets its order, and `a`'s session gets the claim

### Requirement: A delegated gate is recorded by the run's session quoting the standing answer
A gate the standing answers delegate by name SHALL be recorded by the run's session on its turn, never
by the drive that reached it or a stage agent, quoting the standing answer and its line and naming who
decides; a gate not delegated SHALL never be recorded by the conductor. A gate handed and not recorded
SHALL NOT be handed again until a turn of the run takes the train's claim. A claim of its item SHALL
drop the delegated wait, and a drive that reaches the gate again records the wait anew.

#### Scenario: A delegated plan approval
- **WHEN** the standing answers delegate the plan approval to the coordinator on line 12 and `a`'s plan is ready
- **THEN** `a`'s drive ends with the gate waiting, the run session's next turn is asked to write `a`'s `approval.md` quoting line 12 and naming who decides, and no line for the owner is written for it

#### Scenario: A delegated gate the run's session does not record
- **WHEN** a turn of the run hands `b`'s delegated plan approval and its session does not record it
- **THEN** the next turn hands it no more, and a turn after one that takes the train's claim hands it again

#### Scenario: An item's session claims a delegated item
- **WHEN** `b`'s item holds an order and a delegated wait, and its session runs `item-turn`
- **THEN** the session claims `b` and the delegated wait is gone

#### Scenario: A retro not delegated
- **WHEN** the standing answers delegate only the plan approval and `a`'s retro waits for answers
- **THEN** no retro answer is written, and the run file holds one line for `a`'s retro answers

### Requirement: A change opens on its own machine and is left to the machine that claims it
A change SHALL be opened on the machine whose session drives it, and its branch SHALL be pushed to
`origin` after the opening. A typed run SHALL start no session for a queued change whose claim on
`origin` names another machine, and SHALL say once that another machine holds it. No step SHALL run on
another machine from this one, and no session of this machine SHALL take over a change that another
machine claimed.

#### Scenario: Opened here
- **WHEN** the machines setting lists `avel` and the item's session of `e` opens `e`
- **THEN** `e` is opened on this machine, its branch is on `origin` and its claim names this machine

#### Scenario: Loaded with another machine listed
- **WHEN** the machines setting lists `avel`, this machine's load is above the limit and `e`'s implementation is ready
- **THEN** `e` is held for the load and not opened for `avel`

#### Scenario: Claimed by another machine
- **WHEN** the owner types `/devkit roadmap` while `e` is queued with no local folder and its claim on `origin` names `avel`
- **THEN** no session is started for `e`, the reply says once that another machine holds `e`, and the run file records no hold for `e`

### Requirement: A run's places count the changes whose stage loads the tests
A conducted run's places SHALL count the changes whose current stage loads the tests (the
implementation, a test stage, the evidence or the review), whether a session drives them or not, and
never sessions as such.

#### Scenario: Places count test load
- **WHEN** the number is 1, `a` is at its review waiting on GitHub with no session driving it, `b` reaches its implementation, and `c`'s session drives its grill
- **THEN** `b` waits for a place, and `c`'s grill goes on

#### Scenario: The place freed by an archive
- **WHEN** the number is 1, `a` holds the place at its review and `b` waits for a place, and then `a` is archived
- **THEN** the run's session's next call orders `b`'s session, and `b`'s next `helper-next` takes the place

### Requirement: A tick a requirement names is the work of the run's session or the item's session
Every roadmap run SHALL be a run of item sessions. Wherever a requirement of this capability names a
tick, a tick's session, a firing or the next tick, the sweep, the delegated gates, the train's dispatch
and the orders SHALL be done by the run's session on its next turn, and a change's drive SHALL be done
by its item's session on its turn after its order or a wake-up, under the same rules. No scheduled task
SHALL serve a run, and no hook SHALL read a firing.

#### Scenario: A change that stopped with work left
- **WHEN** `a`'s session released its claim without recording a wait, and `a`'s next stage is ready
- **THEN** the run session's next call wakes `a`'s session once, and `a`'s session claims `a` and goes on from its files

#### Scenario: A firing of a task an earlier version left
- **WHEN** a scheduled task an earlier version left fires in a project whose run files record item sessions
- **THEN** no hook of the pack reads its prompt, no item is claimed for it, and the run files are byte for byte as before

#### Scenario: The tick verb
- **WHEN** a session runs `roadmap-loop.mjs tick --session T1`
- **THEN** it exits 3 with the usage error of an unknown verb, and no run file is written

### Requirement: A train's pull request outside a conducted train passes on its train record
With no live train claim and outside an item's session, the pull request hook SHALL judge a `train/<n>` pull
request by the train's record alone, whatever changes are active. It SHALL let it through only when
the branch `train/<n>` holds `openspec/trains/<n>.md`, that file reads as a train record, and the
record names train `<n>`. Otherwise it SHALL refuse it with a message naming the missing or invalid
record. The verdict SHALL NOT depend on the folder the command runs in.

#### Scenario: A valid record with two active changes
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --base main --head train/3 ...` at the root checkout while two change folders are active on `main`, and the branch `train/3` holds `openspec/trains/3.md` recording train 3
- **THEN** the hook does not refuse it

#### Scenario: No record on the train's branch
- **WHEN** the same command runs while the branch `train/3` does not exist, or exists and holds no `openspec/trains/3.md`
- **THEN** the hook refuses it with a message saying that the branch `train/3` holds no `openspec/trains/3.md`, and the message does not name several active OpenSpec changes

#### Scenario: No record and no active change
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --base main --head train/3 ...` while no change folder is active on `main` and the branch `train/3` holds no `openspec/trains/3.md`
- **THEN** the hook refuses it with a message saying that the branch `train/3` holds no `openspec/trains/3.md`, where it let it through before

#### Scenario: A record of another train
- **WHEN** the same command runs while `openspec/trains/3.md` on `train/3` records train 4
- **THEN** the hook refuses it with a message saying that the file is the record of train 4

#### Scenario: A record that cannot be read
- **WHEN** the same command runs while `openspec/trains/3.md` on `train/3` does not read as a train record (its first line is not the train's header)
- **THEN** the hook refuses it with a message saying that the file cannot be read and giving the reader's reason

#### Scenario: The record reader cannot be loaded
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --base main --head train/3 ...` while the branch `train/3` holds `openspec/trains/3.md`, and `deliver-check.mjs` cannot be loaded beside `guard.mjs`
- **THEN** the hook refuses it with a message saying that `deliver-check.mjs`, which reads the record, could not be loaded beside `guard.mjs`, and giving the load error, and the message does not name several active OpenSpec changes

#### Scenario: A head that is no train
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --head feat` or `gh pr create --head train/x` while two change folders are active on `main`
- **THEN** the hook refuses it naming the several active OpenSpec changes, as before

#### Scenario: The claim rules stay
- **WHEN** a session runs `gh pr create --head train/3` while another session holds the train's live claim, or an item's session runs it with no live train claim, and the branch `train/3` holds a valid record of train 3
- **THEN** the hook refuses it, saying that the pull request of `train/3` is opened only by the session that holds the train's live claim

#### Scenario: The same verdict in every folder of the clone
- **WHEN** the same `gh pr create --head train/3` input reaches the hook once at the root checkout and once in the worktree of `train/3`, with no live train claim and outside an item's session
- **THEN** both runs give the same verdict: both let it through when `train/3` holds a valid record of train 3, and both refuse it with the same message when it does not

### Requirement: A call that returns before its wake-ups sends none
A call of the run's session that returns before it reaches its wake-ups, as the call of a stopping run
does, SHALL send no wake-up and no repeat; a wake-up due then SHALL be sent by the run session's next
call that reaches its wake-ups.

#### Scenario: A stopping run's call
- **WHEN** `a`'s last wake-up was recorded 30 minutes ago or more, its state is unchanged and its wait has ended, and the run is stopping while another item's session holds a live claim
- **THEN** the run session's call sends `a`'s session no wake-up and the run file's wake-up record of `a` is as it was

#### Scenario: The next call that reaches the wake-ups
- **WHEN** the same run is no longer stopping and the run's session runs its call again
- **THEN** `a`'s session gets the wake-up again and the run file records the time of this wake-up

### Requirement: The test runs that take a slot of the machine
The test runs that take a slot of the machine's test slots SHALL be every run of the repository's
test runner that starts a test file in a checkout holding `plugins/openspec/hooks/deliver-check.mjs`,
however it is started, and every call of the run's test command that names neither a change nor the
train or is made on a clone where a run is conducted. A run under its caller's slot SHALL count as its
caller's run, and any other test command SHALL take no slot.

#### Scenario: Another test command outside a run
- **WHEN** no run is conducted on the clone, another process holds the machine's whole-suite slot, and `test-run --change a --kind suite -- <command>` is run, `<command>` not the repository's test runner
- **THEN** the command starts at once with no wait line, and the machine's record of test slots is left as it was

#### Scenario: The runner started directly
- **WHEN** another process holds the machine's whole-suite slot and `node scripts/test-suite.mjs plugins/openspec/hooks/a.test.mjs` is started on its own
- **THEN** it says once `devkit-test: waiting for a whole-suite slot (<holder>)` and starts no test file until the holder's slot is free

### Requirement: A whole suite and a gate never run together
Among the test runs that take a slot, a whole-suite run and a gate SHALL never be in flight together
on one machine: a gate SHALL wait while a whole suite runs or waits for the gates to end, and a
change's whole suite SHALL wait for the gates in flight, holding back every new gate while it waits.
Excepted is the rest of a caller's run after a whole run under its gates ended: it holds no slot
(test-suite, "A whole run under its callers' gates takes the whole-suite slot").

#### Scenario: A gate beside a whole suite
- **WHEN** `a`'s whole suite runs and `b`'s gate asks to start
- **THEN** `b`'s gate starts only after `a`'s whole suite ends

### Requirement: No test run starts while the train's suite runs or waits
While the train's suite runs or waits to run, no other test run that takes a slot SHALL start on the
machine: a change's whole suite and every new gate SHALL wait for the train's end; the train's SHALL wait only
for the runs already started, and SHALL start before a change's whole suite that waits.

#### Scenario: A gate beside the train's suite
- **WHEN** the train's suite runs and `b`'s gate asks to start
- **THEN** `b`'s gate starts only after the train's suite ends

### Requirement: A direct start of the test runner counts gate slots
The repository's test runner started directly, not through the run's test command, SHALL count 2
gate slots whether a run is conducted on the clone or not, and SHALL cap no files. Outside a
conducted run no other test command SHALL be capped but a call of the run's test command that names
neither a change nor the train.

#### Scenario: A direct run with both gate slots taken
- **WHEN** no run is conducted on the clone, two gates hold slots and the repository's test runner is started directly on a named test file
- **THEN** it starts that file only after one of the two gates ends

### Requirement: A nested test run runs under its caller's slot
A call of the run's test command, or a run of the repository's test runner, whose ancestor process
holds a recorded slot SHALL run under that slot and take none of its own, the caller known by the
process tree alone, so that a caller of an older pack that hands its command nothing counts too. A
whole suite under gate slots only SHALL drop every gate of its ancestors and take the whole-suite
slot.

#### Scenario: A whole suite inside a whole suite's command
- **WHEN** `test-run --kind suite -- node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- <command>` runs
- **THEN** the inner command starts at once, neither call prints a wait line, and while it runs the machine records only the outer call's whole-suite slot

#### Scenario: A gate inside a gate's command, and inside a whole suite's
- **WHEN** a typed gate's command runs `test-run --kind gate -- <command>`, and a typed whole suite's command does the same
- **THEN** each inner command starts at once with no wait line, and while it runs the machine records only the outer call's slot

#### Scenario: A whole suite inside a gate's command
- **WHEN** a typed gate's command runs `test-run --kind suite -- <command>` while no other test run holds a slot
- **THEN** while the inner command runs the machine records the inner call's whole-suite slot and no gate of the outer call, and after both end it records no slot

#### Scenario: A caller of an older pack
- **WHEN** a process records its own whole-suite slot and starts `test-run --kind suite -- <command>` as its child, handing it nothing, as an installed `test-run` older than this change does
- **THEN** the inner command starts at once with no wait line, and the machine records only the outer process's slot while it runs

### Requirement: The run's test command gives its slot back on a hang-up
A call of the run's test command that took a slot SHALL give it back, end its command's process group
and exit with the code of the signal on SIGINT, SIGTERM and SIGHUP alike.

#### Scenario: A hang-up
- **WHEN** a typed `test-run --kind suite -- sh -c 'sleep 30'` gets SIGHUP while its command runs
- **THEN** it exits 129, the `sleep` process is gone, and the machine records no slot of the call
