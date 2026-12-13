# stage-deliverables Specification

## Purpose
Says what each stage role delivers into a devkit change: the mock-up and its screen files, the
decisions and their records, the unit and E2E runs, and the demonstration as text, so that the
checker, the loop and the owner can rely on each file's form.

## Requirements

### Requirement: The mock-up is drawn as files the owner can open
The screen designer SHALL draw each screen the change alters as one file under the change's `mock/`
folder, in the target's own form (a self-contained static `<screen>.html` for a web page or panel, a
monospaced text `<screen>.md` for a terminal, CLI or band), with a real example's data, and SHALL
write `mockup.md` listing each screen, its file and the data it shows, with `result=pending`.

#### Scenario: A web screen
- **WHEN** the change alters a web page
- **THEN** `mock/<screen>.html` opens in a browser with no network access and no file outside itself, and shows values taken from a real example the change names

#### Scenario: A terminal band
- **WHEN** the change alters a line the session prints above the prompt
- **THEN** `mock/<screen>.md` holds that line in a fenced monospaced block, and `mockup.md` names the example it was drawn from

#### Scenario: No image is kept
- **WHEN** the screen designer finishes any attempt
- **THEN** the change's folder holds no `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp` or `.svg` file it wrote

### Requirement: A redraw answers the owner's notes
On an attempt after the owner asked for changes, the screen designer SHALL redraw from the owner's
notes recorded in `mockup.md`, keep those notes, and write the header with the attempt one more
than the replaced one and `result=pending`; it SHALL never set `result=passed` itself.

#### Scenario: The second attempt
- **WHEN** `mockup.md` says `result=failed attempt=1` and holds the owner's notes for attempt 1
- **THEN** after the screen designer's run its header says `result=pending attempt=2`, the notes of attempt 1 are still there, and the screen files changed

### Requirement: The decisions name each proposed record
The ADR author SHALL write `decisions.md` with one line `- ADR: <path from the repository root>`
in backticks, followed by the record's title, for each record it drafted in the project's ADR
folder with status proposed and `result=passed`; or, when no decision needs a record, one line
saying why and `result=not-applicable`. It SHALL never change an accepted record.

#### Scenario: A change that needs a record
- **WHEN** the change introduces a locked decision the project's records do not hold
- **THEN** a new record in the project's ADR folder follows its naming pattern and says `Status: proposed`, and `decisions.md` lists it on a `- ADR:` line

#### Scenario: A change that needs none
- **WHEN** no decision of the change is hard to reverse, crosses a boundary or contradicts a record
- **THEN** `decisions.md` holds the header with `result=not-applicable` and one line saying why

#### Scenario: A change that contradicts an accepted record
- **WHEN** the change needs what an accepted record rules out
- **THEN** the author drafts a new proposed record that amends or supersedes it, and the accepted record's text is unchanged

### Requirement: The unit run decides its stage from the suite and the target
The test runner SHALL run the unit command the project declares (`devkit.tests.unit`), as declared,
and the declared coverage command, and write `unit-tests.md` with each command, its exit code and
its summary, and the coverage against the target; `result=passed` only when every command exits 0
and, with a target declared, the coverage reaches it; `result=failed` otherwise. It SHALL edit no
file but its own.

#### Scenario: Green and above the target
- **WHEN** the unit command exits 0 and the coverage command reports 87% against a target of 80
- **THEN** `unit-tests.md` lists both commands with exit 0 and their summaries, says 87% against 80, and its header says `result=passed`

#### Scenario: Below the target
- **WHEN** the unit command exits 0 and the coverage reaches 72% against a target of 80
- **THEN** the header says `result=failed` and the file says the coverage is below the target

#### Scenario: A red suite
- **WHEN** the unit command exits 1
- **THEN** the header says `result=failed`, the file names each failing test and the likely cause, and no product or test file changed

#### Scenario: No target declared
- **WHEN** the project declares a unit command and a coverage command and no target, and both exit 0
- **THEN** the coverage is recorded, the file says no target is declared, and the header says `result=passed`

#### Scenario: A declared selective command
- **WHEN** the project declares as `devkit.tests.unit` a command that runs only the tests of the change's own files, and that command exits 0
- **THEN** `unit-tests.md` records that command as declared, with no whole-suite run added, and its header says `result=passed`

### Requirement: The E2E tests come from the criteria, apart from the implementer
The E2E tester SHALL write E2E tests from the acceptance criteria without reading the test files
the change's diff adds or modifies, write only test files, run the declared E2E command, and write
`e2e-tests.md` with one row per scenario (the scenario, the criterion it covers, its file, its
result) and the command's exit code; a red scenario SHALL make the header `result=failed`.

#### Scenario: Every scenario green
- **WHEN** the change has three criteria that can be exercised end to end and the E2E command exits 0
- **THEN** `e2e-tests.md` has a row per scenario naming its criterion and file with `pass`, and its header says `result=passed`

#### Scenario: A red scenario
- **WHEN** one scenario fails
- **THEN** its row says `fail` with what it observed, the header says `result=failed`, and no product file changed

#### Scenario: A criterion with no end-to-end surface
- **WHEN** a criterion cannot be exercised end to end
- **THEN** `e2e-tests.md` says so for that criterion with the reason, and that alone does not fail the stage

### Requirement: The demonstration is recorded as text
The verifier SHALL record, in `evidence.md` and per acceptance criterion, what it did, what it
observed and whether it passed, as text; it SHALL take no screenshot, keep no image file and post no
pull-request comment, and SHALL keep the stage header, the `Commit:` line on line 2 and the
`### Gates` table in the form the hooks read.

#### Scenario: A screen criterion
- **WHEN** a criterion is about a screen
- **THEN** its row says what was opened, the text and the state the screen showed, and whether it passed, and no image is written anywhere

#### Scenario: The delivery checker reads it
- **WHEN** `deliver-check` reads an `evidence.md` written in this form for the current commit
- **THEN** it counts the gates and the criteria as before and gives the same next step as for today's form

#### Scenario: A pull request exists
- **WHEN** the verifier runs after the change's pull request was opened
- **THEN** it posts no comment on the pull request

### Requirement: The verifier proves each variant a criterion names on its own
Each alternative an acceptance criterion names (a change or an archive, a list of states, types or
sources) SHALL be a variant, a combination of two lists only when the criterion names it. The
verifier SHALL prove each variant with a test or a run that exercises it; reading code, a diff or an
agent's text SHALL prove no behaviour. For a criterion about a file's text, a command that checks
that variant's text SHALL count.

#### Scenario: One variant tested, the other left to reading
- **WHEN** a criterion names two variants, a test exercises one, and only reading covers the other though the environment could run it
- **THEN** the criterion's row in `evidence.md` ends with `fail:` naming the unproven variant, the outcome is `defect-found` and the evidence header says `result=failed`

#### Scenario: Every variant tested
- **WHEN** each variant the criterion names is exercised by a test or a run that passes
- **THEN** the criterion has one row whose proof cell names each variant with its proof and whose last cell starts with `pass`

#### Scenario: A variant the environment cannot produce
- **WHEN** one variant is tested and the other needs what the verifier may not use (a real deploy, a production host)
- **THEN** the row's last cell reads `no proof: <variant>: <reason>`, the outcome is `verified`, and that alone is not a failure

#### Scenario: A criterion about a file's text
- **WHEN** a criterion names variants of a file's text
- **THEN** a command that checks that variant's text in the file is accepted as that variant's proof

### Requirement: The verifier keeps one row per criterion with the worst result
The verifier SHALL write one row per acceptance criterion, whatever its variants: its proof cell
SHALL name each variant with its proof, and its last cell SHALL hold the worst result among them,
`fail` before `no proof` before `pass`, so that it starts with `pass` only when every variant is
proven.

#### Scenario: A failed and an unproducible variant together
- **WHEN** a criterion names three variants, one proven, one left to reading the environment could prove, one the environment cannot produce
- **THEN** the criterion has one row and its last cell starts with `fail:`

### Requirement: The plan names a proof for each variant a criterion names
The planner SHALL name in the plan's test table, for each variant an acceptance criterion names, the
test or the real run that covers it. One test SHALL serve several variants only when it asserts each.
A variant no test can cover SHALL take a real run or a named command, never reading the code.

#### Scenario: A criterion with two variants
- **WHEN** the planner plans a criterion that names two alternatives
- **THEN** the plan's test table names a test or a real run for each of the two, and none of them rests on reading the code

#### Scenario: One test for two variants
- **WHEN** the plan gives one test to two variants
- **THEN** that test's row says it asserts each of them

### Requirement: The readiness review asks a combined real run for each ordering rule
An ordering rule is a statement of a plan that says which of two outcomes wins when both hold. For
each ordering rule a plan states, the plan readiness review SHALL require one real-run case that holds
both outcomes together and whose pass condition names the outcome that wins; a real-run case per
outcome SHALL NOT count as that case. A rule without it SHALL be a `Mandatory before implementation`
finding that names the rule.

#### Scenario: A rule with a run per outcome and none for both
- **WHEN** a plan's tasks state that `held` wins over `late`, and its real-run cases hold one item on hold and one item past due but no item that is both
- **THEN** the review's status is `NEEDS-REVISION` and a `Mandatory before implementation` finding names the rule and asks for one real-run case that holds both outcomes

#### Scenario: A rule with a combined case
- **WHEN** the same plan also lists a real-run case of an item both on hold and past due whose expected output is `held`
- **THEN** the review raises no finding about that rule

#### Scenario: A plan with no ordering rule
- **WHEN** a plan states no rule about which of two outcomes wins
- **THEN** this check raises no finding

### Requirement: The plan's tasks preamble allows only ticks after the approval
In OpenSpec mode the planner SHALL write in the preamble of `tasks.md` (the lines before its first
section) that the plan files, `tasks.md` included, are not edited after the plan approval but for
ticks: each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there,
and a tick does not make the approval stale, while any other edit of a plan file does. The planner's
text and its generated CompozyOS copies SHALL say so.

#### Scenario: A planner writes the tasks of an OpenSpec change
- **WHEN** the planner writes `tasks.md` for a change under `openspec/changes/<id>/`
- **THEN** the lines before the first section of that `tasks.md` say that after the plan approval the plan files are edited only by ticks, and that a tick does not make the approval stale

#### Scenario: The generated copies carry the rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text

### Requirement: The plan keeps a gate's extracted lines under proof
The planner SHALL write, in each task of `tasks.md` that saves a gate's output under `proof/`, that the
saved file keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never
the raw log, since a raw log carries paths and names the repository should not publish. The planner's text and its generated CompozyOS copies SHALL
say so.

#### Scenario: A plan whose gate saves its output
- **WHEN** the planner writes `tasks.md` for a change whose plan has a task that saves a gate's or a test run's output under `proof/`
- **THEN** that `tasks.md` says, at that `proof/` mention, that the saved file keeps the extracted lines only and never the raw log

#### Scenario: The generated copies carry the rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text

### Requirement: The plan's grep checks account for the change's own new tests
The planner's tasks guidance SHALL say that a check which greps for a text names, or excludes, the
change's own new test names among its expected hits, since those names may match the same text. The
planner's generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text states the grep rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that a check grepping for a text names, or excludes, the change's own new test names among its expected hits

#### Scenario: The generated copies carry the grep rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text

### Requirement: The plan's gate names each part as its own command line
The planner's tasks guidance SHALL say that a gate names each `&&` part of its command as its own
literal command line, never two parts joined with `&&`, so that `deliver-check` finds an `evidence.md`
row for each literal part. The planner's generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text states the gate rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that a gate names each `&&` part as its own literal command line, never two parts joined with `&&`

#### Scenario: The generated copies carry the gate rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text

### Requirement: The plan's stated counts are recomputed from the planned diff
The planner's tasks guidance SHALL say that, before the plan goes to readiness, the planner recomputes
from the planned diff every count the plan states about a file's lines or entries (lines added, links,
keys, entries) and writes the recomputed figure. The planner's generated CompozyOS copies SHALL say the
same.

#### Scenario: The planner's text states the recount rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that every count the plan states about a file's lines or entries (lines added, links, keys, entries) is recomputed from the planned diff before readiness, and that the recomputed figure is the one written

#### Scenario: The generated copies carry the recount rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text

### Requirement: The plan's TMPDIR in a task's command is a short folder
The planner's tasks guidance SHALL say that a `TMPDIR` the plan writes into a task's command is a short
folder such as `/var/tmp/d`, never one built from the change id, and that a command the project runs with
no `TMPDIR` gets none. The guidance SHALL NOT hold the prefix `/var/tmp/devkit-`. The planner's generated
CompozyOS copies SHALL say the same.

#### Scenario: The planner's text states the short TMPDIR rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that a `TMPDIR` written into a task's command is a short folder such as `/var/tmp/d`, never one built from the change id, and that a command run with no `TMPDIR` gets none

#### Scenario: No copy of the planner's text holds the long prefix
- **WHEN** the planner's text, its generated `change-planner` seat and its installed copy are read
- **THEN** none of them holds `/var/tmp/devkit-`, and each names `/var/tmp/d`

#### Scenario: A planner run on a project that asks for a TMPDIR of its own
- **WHEN** the planner plans a change in a project whose instructions ask for a `TMPDIR` of its own for test runs
- **THEN** every `TMPDIR` its `tasks.md` writes into a command is a short folder, none built from the change id, and its `tasks.md` holds no `/var/tmp/devkit-`

### Requirement: The plan creates its TMPDIR folder before the command and counts its real path
The planner's tasks guidance SHALL say that a task creates the `TMPDIR` folder it writes into a command
before that command runs, and that a folder's real path is what counts: on macOS, where `/tmp` and
`/var/tmp` resolve under `/private`, no folder under `/var/tmp` fits a limit of 11 bytes. The planner's
generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text makes the folder first
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that the task creates the `TMPDIR` folder (`mkdir -p <folder>`) before the command, since a command run under a folder that does not exist fails

#### Scenario: The planner's text names the macOS real path
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that on macOS `/tmp` and `/var/tmp` resolve under `/private` and that no folder under `/var/tmp` there fits a limit of 11 bytes

#### Scenario: The generated copies carry the same sentence
- **WHEN** the planner's text, its generated `change-planner` seat and its installed copy are read
- **THEN** each holds the folder-first clause and the macOS clause

### Requirement: The plan states a predicate as a rule with its test rows
The planner's guidance SHALL ask that a predicate the change needs (which paths a check takes, what a
reader accepts, when a guard fires) is written in the plan as a rule in words with its test rows, one row
per case, odd inputs included, and never as a code block for the implementer to copy. The planner's
generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text asks for a rule, not code
- **WHEN** the planner's guidance is read
- **THEN** it holds a bullet that asks for a predicate as a rule in words with its test rows, odd inputs included, never as a code block for the implementer to copy, right after the bullet on the proof of each variant

#### Scenario: The generated copies carry the same bullet
- **WHEN** the planner's text, its generated `change-planner` seat and its installed copy are read
- **THEN** each holds the same rule

### Requirement: The evidence writer's brief names a shell route to the same evidence.md
The brief the `ship-change` skill gives the evidence writer at its `verify` step SHALL say that when the
Write tool refuses `evidence.md` the writer writes the same file, with the same content, through the Bash
tool as one heredoc whose delimiter is quoted (`<<'DEVKIT_EVIDENCE_EOF'`) and whose redirection target is
that file's full path in the change's worktree, and never writes it to another folder.

#### Scenario: The verify brief carries the route
- **WHEN** the `verify` row of the `ship-change` skill is read
- **THEN** after its `no PR comment` clause it names the Bash route, the quoted `DEVKIT_EVIDENCE_EOF` delimiter, the target `<worktree>/openspec/changes/<id>/evidence.md` and the ban on another folder

#### Scenario: A writer refused by the Write tool keeps the file at its path
- **GIVEN** a session isolated in a worktree other than the change's
- **WHEN** the Write tool refuses the evidence writer's `evidence.md`
- **THEN** the brief tells the writer to write that same file at that same path through one quoted heredoc, and to write it nowhere else
