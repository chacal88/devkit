# compozy-driver Specification

## Purpose
Says how one devkit change and its review round run on the CompozyOS driver: a short loop that asks
the checker, runs the agent it names and checks the gate, with the owner's gates as CompozyOS requests.

## Requirements

### Requirement: Each turn asks the checker and runs the agent it names
A CompozyOS change run SHALL, on every turn, ask the change's checker what comes next and run, for
a stage handed to a role, the CompozyOS agent whose name is that role, with the checker's brief; it
SHALL keep no table from roles to other agents, and SHALL ask the checker again after the turn.

#### Scenario: A plan stage
- **WHEN** the checker says the proposal is the next stage of the change
- **THEN** the run's node for that turn runs in a session of the agent `change-planner`, with the checker's brief, and the next turn asks the checker again

#### Scenario: A delivery hand-off
- **WHEN** the checker says the next step is to open the pull request, handed to `commit-and-pr`
- **THEN** the turn runs the agent `commit-and-pr`, never another agent of the kit

#### Scenario: A step the coordinator carries
- **WHEN** the checker names a step the coordinator carries itself (the grill's next question, the opening, the retro, a delivery step such as enabling the automatic merge)
- **THEN** the turn runs the agent `change-coordinator` with that step

### Requirement: A stage runs only when the checker confirms it
Before a turn runs an agent, the run SHALL confirm, with the checker itself and not with an agent's
copy, that the step and the agent the turn read are the checker's current ones; when they are not,
the turn SHALL run nothing and the next turn SHALL ask again.

#### Scenario: A copy that differs
- **WHEN** the turn's read names `tdd-implementer` while the checker's current step is the readiness review
- **THEN** no agent runs in that turn and the next turn reads the checker again

### Requirement: An agent hands its stage to the Claude agent of the same name
Each agent of the kit SHALL hand the stage it receives, with the brief unchanged, to the Claude
agent of the same name, so that the devkit hooks judge the work by that agent's role, as they do on
the Claude driver. Only that agent's `failure` outcome SHALL end the turn as a failure; any other
outcome it reports SHALL end the turn as done, and the checker SHALL judge the stage from the files
on the next turn.

#### Scenario: The verifier writes the evidence
- **WHEN** the run hands the evidence stage to the CompozyOS agent `pr-verifier`
- **THEN** `evidence.md` is written by the Claude agent `devkit-core:pr-verifier`, and the hooks allow it as they do in Claude Code

#### Scenario: A red unit-test run
- **WHEN** the run hands the unit tests to `test-runner` and its Claude agent reports `red`
- **THEN** the turn ends done, not as a failure, and the next turn hands the implementer the fix of the failed tests, as the checker says

#### Scenario: The ADR author proposes records
- **WHEN** the run hands the decisions to `adr-author` and its Claude agent reports `proposed 2`
- **THEN** the turn ends done and the next turn asks the checker for the next stage

### Requirement: The run opens a new change and the session never does
When the checker knows no change of the run's name, the run SHALL open the change itself, with the
run's request, through the agent `change-coordinator` and the rule the Claude driver uses to choose
the script; the Claude Code session that started the run SHALL have created nothing of the change.
When an opening turn ends with the change still unknown, the next turn SHALL open nothing and SHALL
ask the owner, as for a blocked change, whether to retry or stop.

#### Scenario: A run with a request
- **WHEN** a run starts for `add-csv-export`, which no checkout knows, with the request "add a CSV export"
- **THEN** its first turn runs the agent `change-coordinator`, which opens the change with that request, and before that turn the project held no folder, branch or worktree of the change

#### Scenario: A run with no request
- **WHEN** a run starts for a name no checkout knows and its request is empty
- **THEN** no change is opened, and the next turn asks the owner, saying the run could not open the change and that it starts again with its request, whether to retry or stop

### Requirement: The grill's questions reach the owner in CompozyOS one at a time
On a change whose requirements stage is next, each turn SHALL record the previous answer in the
requirements file (the owner's as the owner's, a triage answer under its own heading with its
source), then ask the owner, as one CompozyOS human request in the person's language, the grill's
next question that the triage seat did not answer; the requirements stage SHALL pass only after the
owner answered every question passed on to the owner.

#### Scenario: Two questions
- **WHEN** the grill has two questions for the owner
- **THEN** the owner receives the first as a CompozyOS request, and the second only after answering the first, and the requirements file records both answers

#### Scenario: One question answered by the triage
- **WHEN** the grill drafts two questions, the triage seat answers the first with a source and passes the second on
- **THEN** the owner receives only the second as a CompozyOS request, and the requirements file records the first under `### Answered by triage` and the second as the owner's

### Requirement: The plan approval is the owner's answer in CompozyOS
When the plan waits for the owner's approval, the run SHALL ask it as a CompozyOS human request
naming where the plan is. An approval SHALL be written to `approval.md` by the kit's record step,
from the owner's answer, in the form the Claude driver writes; a request for changes SHALL send the
owner's words to `change-planner` and SHALL write no approval. On the short script from its flow
version 3 the same request and record step SHALL serve, with no readiness hash.

#### Scenario: The owner approves
- **WHEN** the owner answers the approval request with approve and a sentence
- **THEN** `approval.md` holds `- Status: APPROVED`, the readiness hash and the owner's sentence, and the next turn hands the implementation

#### Scenario: The owner asks for changes
- **WHEN** the owner answers with changes and a note
- **THEN** no `approval.md` is written, `change-planner` receives the note, and the approval is asked again after the plan is reviewed again

#### Scenario: The owner approves a short-script plan
- **WHEN** a `devkit-lite` change on flow version 3 waits for its approval, the run's view is `approval`, and the owner answers approve and a sentence
- **THEN** the kit's `record-approval` writes `approval.md` with `- Status: APPROVED`, the plan's digest in `- Plan:` and the owner's sentence, no `- Readiness:` line, and the next turn hands the implementation

#### Scenario: The owner asks for changes to a short-script plan
- **WHEN** that change's owner answers with changes and a note
- **THEN** no `approval.md` is written, `change-planner` receives the note, and the approval is asked again once the plan is revised, with no readiness review between

### Requirement: The mock-up approval is the owner's answer in CompozyOS
When the drawn mock-up waits for the owner, the run SHALL ask it as one CompozyOS human request
naming the mock-up's files, and the kit's record step SHALL record the owner's answer in `mockup.md`
in the form the Claude driver writes. After an approval, `change-coordinator` SHALL add the facts
the mock-up settled to the requirements file; after a request for changes, the next turn SHALL hand
the mock-up to `screen-designer` again.

#### Scenario: The owner approves the mock-up
- **WHEN** the owner answers the mock-up request with approve and a sentence
- **THEN** `mockup.md`'s header says `result=passed` with the same attempt, the file holds the owner's approval with the date and the sentence, the next turn runs `change-coordinator` to add the facts the mock-up settled to `requirements.md`, and the change then goes on to its next stage

#### Scenario: The owner asks for changes to the mock-up
- **WHEN** the owner answers the mock-up request with changes and a note
- **THEN** `mockup.md`'s header says `result=failed` with the same attempt, the file holds the owner's notes, and the next turn hands the mock-up to `screen-designer` as a new attempt naming those notes

### Requirement: The run runs the checker's commands itself
When the checker's next step is a command it built (accepting decision records after the owner's approval,
or switching the script), the run SHALL run it itself, with no agent, accepting records with the owner's
form, and SHALL ask the checker again once it succeeds; when it refuses, the run SHALL change nothing
more, SHALL ask the owner, with its reason, whether to retry or stop, and SHALL NOT run it again before
the owner answers retry.

#### Scenario: The plan was just approved
- **WHEN** the owner's approval was recorded and `decisions.md` lists two records whose status is proposed
- **THEN** the run sets both to accepted with the approval's date before the implementation is handed, and no agent session runs for that step

#### Scenario: A record the command cannot set
- **WHEN** the approval was recorded and `decisions.md` lists a record that has no status line
- **THEN** no file changes, and the owner is asked, naming that file and saying the decision records could not be marked accepted, whether to retry or stop

#### Scenario: Who approved is noted
- **WHEN** the run accepts the records after the owner's answer
- **THEN** each record says "Accepted by: the owner" and `approval.md` gains the line `- Approved by: the owner`

### Requirement: An answer is recorded only for the question the run asks
A record step SHALL check, with the checker itself and not with a value it is given, that the run
asks the question the answer belongs to at that moment, and SHALL write nothing otherwise: no
`approval.md` unless the plan awaits the owner's approval, no change to `mockup.md` unless the
mock-up awaits the owner's answer, and no answer recorded for another question.

#### Scenario: An approval while the plan does not await it
- **WHEN** the record step of an approval runs while the checker's next step is another one, such as the readiness review
- **THEN** the step fails, no `approval.md` is written, and an `approval.md` already there is left unchanged

#### Scenario: An answer to another question
- **WHEN** an answer is recorded as the grill's while the question the run asks is the plan approval
- **THEN** the step fails and nothing is recorded

#### Scenario: A mock-up answer while the mock-up does not await it
- **WHEN** the record step of a mock-up answer runs while the question the run asks is the plan approval
- **THEN** the step fails and `mockup.md` is left unchanged

### Requirement: The retro answers are the owner's answers in CompozyOS
When the retro waits for the owner's answers, the run SHALL ask them as one CompozyOS human request
and SHALL record each answer under its proposal, from the owner's words only.

#### Scenario: The retro of a merged change
- **WHEN** the retro of a merged change lists two proposals
- **THEN** the owner answers both in CompozyOS and the retro file records each answer under its proposal

### Requirement: Any other wait for the owner is a CompozyOS request
When the checker says the change waits for the owner for a reason other than the mock-up approval,
the plan approval or the retro answers, the run SHALL ask the owner the checker's reply as one CompozyOS human request,
SHALL record nothing from the answer, and SHALL ask the checker again once the owner answered.

#### Scenario: A merge left to the owner
- **WHEN** the checker says the pull request is ready and merging it is up to the owner
- **THEN** the owner receives the checker's reply as a CompozyOS request, and once the owner answers, the next turn asks the checker again

### Requirement: The phase gate is checked by the run
When the checker names a phase gate, the run SHALL run that phase's test command itself, tick the
gate task when it is green, and, when it is red, ask the owner as for a blocked change, naming the
phase.

#### Scenario: A red gate
- **WHEN** the test command of phase 2 fails
- **THEN** the gate task stays unticked and the owner's request says the tests of phase 2 are red

### Requirement: A blocked change asks the owner to retry or stop
When the checker says the change is blocked, the run SHALL ask the owner, with the checker's reason,
whether to retry once the cause is fixed or to stop; a retry SHALL forget the last hand-off and the
stage outcomes the run recorded, so the stage can be handed again on its own model, and a stop SHALL
end the run.

#### Scenario: A stage that made no progress
- **WHEN** an agent returned and the checker reports no progress on that stage
- **THEN** the owner is asked with that reason, and answering retry hands the same stage again on the next turn

#### Scenario: A retry after two failures
- **WHEN** the run is blocked because a Sonnet stage's seat failed on `sonnet` and on `opus`, and the owner answers retry
- **THEN** the next turn hands the stage on `sonnet` again, as a first hand-off

#### Scenario: The owner stops
- **WHEN** the owner answers stop to the request of a blocked change
- **THEN** the run ends without being done, no other turn starts, and the change's files are left as they are

### Requirement: The run waits on GitHub with no time limit
When the checker says the change waits on GitHub, the run SHALL wait inside CompozyOS and ask the
checker again, with no time limit and with no shell command that sleeps or polls.

#### Scenario: Checks still running
- **WHEN** the pull request's checks are still running
- **THEN** the run waits, asks again, and hands the next step once the checker's answer changes

### Requirement: The run ends when the change is archived
A CompozyOS change run SHALL end as done when the checker confirms the change is archived; a run the
owner stopped SHALL end without being done.

#### Scenario: The archive merged
- **WHEN** the checker reports the change archived
- **THEN** the run ends done and starts no other turn

### Requirement: The review round runs each reviewer in its own session at once
The review stage on CompozyOS SHALL pick the bench, the prompts and the verdict by the same rules as
the review skill: each reviewer SHALL run as its own agent in its own session, all at the same time;
each blocking or important finding SHALL get three refuting verifiers, each in its own session; each
reviewer SHALL write its own verdict file; and the round SHALL reject while a blocking finding stays
open.

#### Scenario: A round with two reviewers and one blocking finding
- **WHEN** the bench is `code-quality-reviewer` and `test-coverage-reviewer` and the first raises one blocking finding
- **THEN** both reviewers run in two sessions at once, three `finding-verifier` sessions judge that finding, each reviewer writes `reviews/<reviewer>.md`, and `review.md` rejects unless the verifiers refuted the finding

### Requirement: A review round that cannot finish asks the owner
A review round on CompozyOS that cannot finish SHALL write no `review.md` and SHALL ask the owner,
as for a blocked change, whether to retry or stop; a retry SHALL run the round again from the
change's files.

#### Scenario: A round that cannot finish
- **WHEN** the review round fails, for example because a reviewer's verdict file does not match what the reviewer returned
- **THEN** no `review.md` is written by that round, the owner is asked, saying the review could not finish its work, whether to retry or stop, and answering retry runs the round again

### Requirement: A boarded change ends its CompozyOS run waiting for the train
In a train project, when the checker reports a change or its archive as boarded, its CompozyOS run
SHALL end without being done, with the checker's reply that the change is boarded and that
`/devkit train` departs the train, and SHALL ask the owner nothing. A change on an open train SHALL
still wait on GitHub.

#### Scenario: Boarded at the end of its review
- **WHEN** `alpha`'s review round approved at its head and the checker reports `alpha` boarded
- **THEN** the view of `alpha` is the `boarded` kind with the checker's `waiting-train` reply, the run ends without being done, and no CompozyOS request is opened

#### Scenario: Riding an open train
- **WHEN** `alpha` is listed in the record of the open pull request of `train/4` at its head
- **THEN** the view of `alpha` is the `github` kind, and the run waits on GitHub

### Requirement: A stage agent runs on the stage's model
Every view that hands a stage to an agent, and every grill view, SHALL carry the model the Claude
driver's action carries for that stage, without a `[1m]` suffix; every other view SHALL carry an
empty model. The seat SHALL pass a non-empty model on its Agent call; CompozyOS itself SHALL be given
no model.

#### Scenario: The design stage
- **WHEN** the view hands the design stage to `change-planner` and the project sets no model table
- **THEN** the view's model is `opus`, and the seat's Agent call to `devkit-core:change-planner` names `opus`

#### Scenario: A 1M variant
- **WHEN** the change's table sets the implementation stage to `sonnet[1m]`
- **THEN** the view that hands the implementation carries `sonnet`

#### Scenario: A view with no stage agent
- **WHEN** the view is a phase gate, a command, a wait on GitHub or a question to the owner
- **THEN** its model is empty

### Requirement: A failed stage seat is handed once more a model up
When the seat of a stage handed on Haiku or Sonnet returns `failure` and no earlier hand-off of the
same brief failed in a row with it, the next view of the same progress key SHALL hand the same stage
with the next family up (Haiku to Sonnet, Sonnet to Opus). A seat that returns `done` SHALL reset the
count. Each outcome SHALL be kept in the change's existing run record, and no other file SHALL be
written for it.

#### Scenario: A failure on Sonnet
- **WHEN** the seat of the readiness review, handed on `sonnet`, returns `failure` without `readiness.md`
- **THEN** the next view hands the readiness review again with the same progress key and the model `opus`, instead of asking the owner

#### Scenario: A success after a failure
- **WHEN** a stage's seat failed, its retry returned `done`, and a later hand-off of the same brief fails
- **THEN** the next view hands that stage once more a model up

#### Scenario: A stage file written as failed
- **WHEN** the seat returns `failure` after its agent wrote the stage file with `result=failed`
- **THEN** the next view is the stage's fix as the checker gives it, on the fix's own model, with no retry

### Requirement: A second failure or a failure on Opus ends the CompozyOS run blocked
When the seats of the same brief failed twice in a row, or the newest one failed on Opus, the next
view SHALL be the blocked kind with the reason that the stage could not finish its work
(`role-failed`), and the owner SHALL be asked to retry or stop.

#### Scenario: The retry fails too
- **WHEN** the readiness review failed on `sonnet` and its retry on `opus` failed
- **THEN** the view is blocked with the `role-failed` reply naming the readiness review, and no third hand-off is made

#### Scenario: A failure on Opus
- **WHEN** the design seat, handed on `opus`, returns `failure`
- **THEN** the next view is blocked with the `role-failed` reply, with no retry

### Requirement: A grill question goes to the triage seat before the owner
On a change whose flow lists the triage helper for the grill, the grill view SHALL name that helper,
and the run SHALL hand each drafted question to the `requirements-triage` seat before the owner. A
question the seat answers with a source SHALL NOT reach the owner; one it passes on, or answers with
no source, SHALL be asked of the owner. A change whose flow lists no triage SHALL keep its grill
with no triage.

#### Scenario: A question an ADR settles
- **WHEN** the grill drafts a question that an ADR of the project decides, on a change of flow 2
- **THEN** the triage seat answers it naming the ADR's path, no CompozyOS request asks it, and the next grill turn writes it under `### Answered by triage` with that source

#### Scenario: A question nothing written settles
- **WHEN** the triage seat answers `owner` for a drafted question
- **THEN** the question is asked of the owner as one CompozyOS request

#### Scenario: A change on flow 1
- **WHEN** the grill of a change whose `.openspec.yaml` records `x-devkit-flow: 1` drafts a question
- **THEN** the grill view names no helper, no triage seat runs, and the question is asked of the owner

#### Scenario: The triage seat cannot run
- **WHEN** the triage seat's session fails for a drafted question
- **THEN** the question is asked of the owner, and nothing is recorded as a triage answer

### Requirement: The grill's record step closes the requirements header only with the close flag
The grill's record step SHALL change `requirements.md` only when given `--close`, and then only its
first line: a stage header `result=pending` SHALL become `result=passed` with the same attempt and
the change worktree's current commit. A header already `passed` SHALL be kept.

#### Scenario: The last answer closes a pending grill
- **WHEN** the grill's answer is recorded with `--close` while the header of `requirements.md` is `result=pending attempt=2`
- **THEN** line 1 reads `result=passed attempt=2` with the commit of the change worktree's HEAD, every other line of the file is unchanged, the answer is in the run record, and the next turn no longer asks for the grill

#### Scenario: An answer without the flag
- **WHEN** a grill answer is recorded without `--close`, with or without a source
- **THEN** `requirements.md` is unchanged and the run still asks for the grill

#### Scenario: A header already passed
- **WHEN** the run asks for the grill again while the header of `requirements.md` is already `result=passed`, and an answer is recorded with `--close`
- **THEN** `requirements.md` is unchanged and the answer is in the run record

### Requirement: A requirements header the grill's record step cannot close fails the step
With `--close`, any other header of `requirements.md`, a malformed or a missing one SHALL make the
grill's record step fail with nothing recorded.

#### Scenario: A header that cannot be closed
- **WHEN** an answer is recorded with `--close` while the header of `requirements.md` is `result=failed`, `result=not-applicable`, malformed or missing
- **THEN** the step fails, `requirements.md` is unchanged and nothing is recorded in the run record

### Requirement: A grill answer that cannot be recorded leaves the requirements as they were
When the answer cannot be recorded, the grill's record step SHALL fail and leave `requirements.md`
as it was before the step. When that restoring write itself fails, the step SHALL still fail with
the error of the record write, and `requirements.md` keeps the closed header.

#### Scenario: The run record cannot be written
- **WHEN** an answer is recorded with `--close` while the header of `requirements.md` is `result=pending` and the run record cannot be written
- **THEN** the step fails with a non-zero exit, `requirements.md` is byte for byte what it was before the step (its header still `result=pending`), no answer is in the run record, and the run still asks for the grill

#### Scenario: The run record and the restoring write both fail
- **WHEN** an answer is recorded with `--close` while the header of `requirements.md` is `result=pending`, the run record cannot be written and writing the old header back fails too
- **THEN** the step fails with the error of the run record write, not that of the restoring write, and the header of `requirements.md` stays `result=passed`

### Requirement: The close flag belongs to the grill alone
`--close` SHALL be a usage error with any gate other than the grill.

#### Scenario: The flag with another gate
- **WHEN** `--close` is given with `--gate approval` or `--gate retro`
- **THEN** the step fails as a usage error, nothing is written, and the usage line names `--close`

### Requirement: The phase gate's run saves the proof lines of each part
Each time the run runs a phase gate, green or red, it SHALL write `proof/gate-<task>.txt` in the change
folder, replacing any earlier file of that task. Per part run, in order, the file SHALL hold the line
`# <part> at <commit>`, the part's lines that start with `selected ` or `suite: ` outside a test file's
`=== <file>` block, and `# exit <code>`, and nothing else. No part after a red one is listed, and the
gate's reply and tick stay as before.

#### Scenario: A green gate of two parts
- **WHEN** the gate `sh a.sh && sh b.sh` of task 1.2 is green, and each part prints a `selected` line, a `suite:` line and other lines on standard output and standard error
- **THEN** `proof/gate-1.2.txt` holds, for `sh a.sh` then `sh b.sh`, the header naming the part and the worktree's commit, that part's `selected` and `suite:` lines and `# exit 0`, and no other line; the task is ticked and the reply is the green reply of before

#### Scenario: A part that prints neither line
- **WHEN** a part of a green gate prints only `all checks passed`
- **THEN** the file holds that part's header followed by `# exit 0`

#### Scenario: A gate red at a middle part
- **WHEN** the gate `sh a.sh && sh red.sh && sh b.sh` stops at `sh red.sh`, which exits 3
- **THEN** the file holds the lines of `sh a.sh` and of `sh red.sh`, ending with `# exit 3`; no line names `sh b.sh`, the task is not ticked, and the reply names the red part and its output tail as before

#### Scenario: A part killed by a signal
- **WHEN** a part is ended by the signal SIGTERM
- **THEN** the file's last line is `# exit SIGTERM` and the gate is red

#### Scenario: A second run of the same task
- **WHEN** the gate of a task runs red, then runs again green with other lines
- **THEN** the file holds the second run's lines only

#### Scenario: Lines inside a test file's block
- **WHEN** a part prints `=== plugins/x.test.mjs`, then a `selected` and a `suite:` line, then `=== plugins/x.test.mjs: pass 1.0s`, then a `suite:` line
- **THEN** only the last `suite:` line of those is in the file

#### Scenario: A block that never closes
- **WHEN** a part's standard output opens a `=== <file>` block that no closing line ends
- **THEN** no line of that stream after the opening line is in the file

#### Scenario: A proof file that cannot be written
- **WHEN** the change folder holds a file named `proof`
- **THEN** the step fails and the task is not ticked

### Requirement: The gate's proof lines hold no path of the machine
A kept line SHALL write a path under the repository root, read as the run sees it or by its real path, as a
path relative to that root, and the root itself, also right before a sentence's period, as `.`. A kept line that
then still holds a path under the home folder or a temporary folder (`TMPDIR`, the system temporary folder,
`/tmp`, `/var/tmp`, `/var/folders`, their `/private` forms), as the run's environment or the process names it,
SHALL NOT be written.

#### Scenario: A path under the root
- **WHEN** a part prints `selected <root>/plugins/a.test.mjs by <real path of the root>/plugins/a.mjs`
- **THEN** the file holds `selected plugins/a.test.mjs by plugins/a.mjs`

#### Scenario: A home path outside the root
- **WHEN** a part prints a `selected` line naming a file under the home folder and outside the root
- **THEN** that line is not in the file

#### Scenario: A temporary path outside the root
- **WHEN** a part prints a `suite:` line naming a folder under `TMPDIR`, or a `selected` line naming a folder beside the root whose name starts with the root's
- **THEN** that line is not in the file, and the file holds no absolute path under the home folder or a temporary folder

#### Scenario: A line under the root that also names a home path
- **WHEN** a `selected` line names a file under the root and a file under the home folder
- **THEN** that line is not in the file

#### Scenario: A home folder followed by a run of dots
- **WHEN** a kept line names the home folder followed by `...`
- **THEN** that line is not in the file

#### Scenario: A home folder in a file URL with a host
- **WHEN** a kept line names the home folder right after `file://<host>`
- **THEN** that line is not in the file

#### Scenario: The root before a sentence's period
- **WHEN** a part prints `suite: at <root>.`
- **THEN** the file holds `suite: at .`

#### Scenario: A folder only the run's environment names
- **WHEN** the run's environment sets `TMPDIR` to a folder the process's own environment does not name, and a part prints a `selected` line under that folder
- **THEN** that line is not in the file

### Requirement: The plan approval's record step refuses words over 200 characters
The kit's `record-approval` SHALL count the owner's words after their white space is collapsed to
one space and trimmed, in UTF-16 code units. Words of more than 200 SHALL be refused before anything
is read or written: the step exits non-zero naming the limit and the length it got, and leaves
`approval.md` and the run record as they were. Words of 200 or fewer SHALL be written whole. The
approval request SHALL tell the owner that the words hold at most 200 characters.

#### Scenario: Words of 201 characters
- **WHEN** `record-approval` runs at the run's approval with words of 201 characters
- **THEN** it exits non-zero with a message that holds 200 and 201, and `approval.md` and the run record are absent or byte for byte unchanged

#### Scenario: Words of 200 characters
- **WHEN** `record-approval` runs at the run's approval with words of 200 characters
- **THEN** `approval.md`'s words line holds all 200 of them

#### Scenario: The length is read after the white space is collapsed
- **WHEN** the words hold runs of spaces and line breaks and are 200 characters once each run is one space and the ends are trimmed
- **THEN** they are accepted and written whole, and words that are 201 characters once collapsed are refused

#### Scenario: A shorter answer after a refused one
- **WHEN** `record-approval` refused words of 201 characters and runs again with shorter words
- **THEN** it writes `approval.md` with the shorter words

#### Scenario: The request states the limit
- **WHEN** the run asks the owner for the plan approval
- **THEN** the request's prompt says that the words hold at most 200 characters
