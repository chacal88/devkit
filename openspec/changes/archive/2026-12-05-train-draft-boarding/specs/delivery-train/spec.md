<!-- devkit-stage specs result=passed attempt=1 commit=a04306522a924748f7f4f982d23255dd22e25822 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A reviewed change boards the train
In a train project, a change SHALL be boarded when every task and gate is done, its reviews are
approved and current at its head, its findings are disposed, its acceptance criteria are proven, its
pull request is open at its local head with a complete body and is not a draft, its conversation is
answered and no check of it fails. Being behind or in conflict with the base, and pending checks, SHALL
not keep it off.

#### Scenario: Boarded with pending checks
- **WHEN** every item above holds and the change's `check` is still running
- **THEN** the change is reported as boarded and its run ends waiting for the train's departure

#### Scenario: Behind the base
- **WHEN** every item above holds and its pull request is behind `main`
- **THEN** the change is reported as boarded, not sent to update its branch

#### Scenario: A failing check keeps it off
- **WHEN** every item above holds but a check of its pull request fails
- **THEN** the change is not boarded and the next step fixes the check, as before this change

#### Scenario: A push after boarding
- **WHEN** a boarded change gets a new commit outside `openspec/`
- **THEN** it is no longer boarded and the next step records the evidence and the review again

#### Scenario: A ready pull request still boards
- **WHEN** every item above holds and GitHub reports the change's pull request as not a draft
- **THEN** the change is reported as boarded, as before this change

### Requirement: A ready archive boards like a change
In a train project, an archive pull request SHALL board when its retro proposals are all answered, its
files pass the archive file check, its head is the local head with nothing uncommitted, it is not a
draft and no check of it fails. No archive branch SHALL be updated because another one merged, and the
archive step of one change SHALL not wait for another change's archive.

#### Scenario: Two archives at once
- **WHEN** two changes reach their archive step at the same time in a roadmap run
- **THEN** both archive branches are created, both archive pull requests open and both board, and neither branch is updated with the base

#### Scenario: A ready archive pull request still boards
- **WHEN** an archive pull request of a train project passes every item above and is not a draft
- **THEN** the archive is reported as boarded, as before this change

### Requirement: A change taken off returns to its own cycle
A change listed as left by a train SHALL, while its head is the one the record lists, wait on GitHub
until that train's pull request is merged or closed, and then be handed to the implementer to merge the
base branch and fix the attached failure, resolve the attached paths, or address the reason the owner
gave when the change was held.

#### Scenario: While its train is open
- **WHEN** `beta` left train 4 at its current head and the pull request of train 4 is still open
- **THEN** `beta`'s run ends waiting on GitHub, naming that pull request, and no stage is handed

#### Scenario: Left on a red train
- **WHEN** `beta` left train 4 as the culprit and the pull request of train 4 merged
- **THEN** `beta`'s next action hands the implementer the merge of `origin/main` and the failure the record attached

#### Scenario: The fix is pushed
- **WHEN** `beta`'s head changed after it left the train
- **THEN** the left entry no longer applies and `beta` follows the ordinary steps until it boards again

#### Scenario: Held by the owner
- **WHEN** train 4 lists `beta` as left `held` at its current head with the reason `red on its own head`, and the pull request of train 4 is open
- **THEN** `beta`'s run ends waiting on GitHub naming that pull request, and is not boarded
- **AND** once that pull request is merged or closed, `beta`'s next action hands the implementer the merge of `origin/main` and the reason `red on its own head`, with no failure and no paths

### Requirement: An archive taken off merges the base or stops for the owner
Once the train an archive left is merged or closed, an archive that left for a conflict SHALL merge the
base branch into its branch when that merge conflicts only in release files, the CI pin or roadmap
ticks, and SHALL otherwise stop for the owner naming the conflicting paths. An archive that left for a
red suite SHALL stop for the owner with the record's failure. An archive the owner held SHALL stop for
the owner with the reason the record gives.

#### Scenario: Only a roadmap tick in the way
- **WHEN** train 4 merged and the archive of `delta`, which left it for a conflict, now conflicts with `main` only in ticked lines of `openspec/roadmap.md`
- **THEN** the next step merges `origin/main` into `chore/archive-delta` with the ticks resolved, then pushes it, and at its new head the archive boards again

#### Scenario: A merge not pushed yet
- **WHEN** train 4 merged, the archive of `delta` left it for a conflict, and the local branch `chore/archive-delta` already holds the merge of `origin/main` while the archive pull request still has the older head
- **THEN** the next step pushes `chore/archive-delta` to `origin`, never with force, and nothing is merged again

#### Scenario: Two archives edit one canonical spec
- **WHEN** train 4 merged with the archive of `gamma` and the archive of `delta`, which left it, conflicts with `main` in `openspec/specs/change-coordination/spec.md`
- **THEN** the run stops for the owner naming the archive of `delta` and that path, nothing is merged, and the archive does not board again at that head

#### Scenario: An archive left on a red train
- **WHEN** the archive of `delta` left train 4 as the culprit and train 4 merged
- **THEN** the run stops for the owner naming train 4 and the failure its record attached

#### Scenario: An archive held by the owner
- **WHEN** train 4 lists the archive of `delta` as left `held` at its head with the reason `wait for the owner's review` and train 4 merged
- **THEN** the run stops for the owner with a reply naming train 4 and that reason, nothing is merged, and the archive does not board again at that head

## ADDED Requirements

### Requirement: A draft pull request waits for the owner to mark it ready
In a train project, a change or an archive whose pull request is a draft and meets every other boarding
item SHALL not be boarded: its run SHALL end waiting for the owner to mark the pull request ready for
review, and no step of the flow SHALL mark a pull request ready. In a project with no train, and for a
pull request that boards no train (in a conducted run, one whose every file is under `openspec/`), a
draft SHALL change no step.

#### Scenario: A draft change
- **WHEN** a change of a train project meets every boarding item and GitHub reports its pull request as a draft
- **THEN** the change is not boarded, its run ends waiting for the owner with a reply naming the pull request and saying it boards once marked ready for review, and no command marks it ready

#### Scenario: A draft archive
- **WHEN** an archive pull request of a train project passes every boarding item and is a draft
- **THEN** the archive is not boarded and its run ends waiting for the owner the same way

#### Scenario: An earlier step still comes first
- **WHEN** a draft change of a train project has a failing check
- **THEN** the next step fixes the check, as for a pull request that is not a draft

#### Scenario: A project with no train
- **WHEN** a project with no `devkit.delivery.train` has a change whose pull request is a draft
- **THEN** the change's next step is the one it would be if the pull request were not a draft

#### Scenario: A conducted archive with only openspec files
- **WHEN** in a conducted run of a train project an archive pull request whose every file is under `openspec/` is a draft and passes every other item
- **THEN** it boards no train, and its next step is the one it would be if the pull request were not a draft

### Requirement: A departure lists a draft as skipped
A departure SHALL not join a pull request that is a draft and SHALL list it in `skipped` with the reason
`its pull request is a draft`.

#### Scenario: A draft beside a ready change
- **WHEN** `alpha` is boarded and `beta` meets every boarding item but its pull request is a draft
- **THEN** the train joins `alpha` only, and the departure's `skipped` lists `beta`'s pull request with the reason `its pull request is a draft`

### Requirement: A departure takes a boarded pull request off on the owner's request
`train-loop.mjs depart` SHALL take `--leave <number> --why <reason>` pairs, repeatable, added only on the
owner's written request. Each named boarded pull request SHALL not be joined, the others SHALL depart as
before, and the record SHALL list each taken-off one in its `## Left` table with `Why` `held` and the
trimmed reason in `Detail`, with no failure block.

#### Scenario: One pull request taken off
- **WHEN** `alpha` and `beta` are boarded and the departure runs with `--leave <beta's number> --why "red on its own head"`
- **THEN** the train joins `alpha` only, and the record's `## Left` table has a row of kind `change` for `beta` with its pull request number, its head, `Why` `held` and `Detail` `red on its own head`

#### Scenario: Two pairs
- **WHEN** `alpha`, `beta` and `gamma` are boarded and the departure names `beta` and `gamma`, each with its reason
- **THEN** the train joins `alpha` only and the record lists `beta` and `gamma` as `held`, each with its own reason, in boarding order

#### Scenario: Every boarded pull request taken off
- **WHEN** every boarded pull request is named with `--leave`
- **THEN** the departure ends with the result empty, runs no suite, creates no train branch, worktree or commit, writes its record under `<git common dir>/devkit-trains/<n>.md` with each one `held`, and its reply says the train emptied and that those pull requests stay boarded for the next departure

### Requirement: A bad request to take a pull request off is refused before anything is built
A departure SHALL refuse, with a reply naming what is wrong and without creating a branch, worktree,
commit or lock: a `--leave` number outside the boarded set, a `--leave` value that is not a pull request
number, a number given twice, a `--leave` without its `--why`, a `--why` without a `--leave` before it,
an empty reason, a reason holding `|`, a backtick or a line break, and `--leave` with `--update`.

#### Scenario: A number outside the boarded set
- **WHEN** the departure runs with `--leave 99 --why "x"` and pull request 99 is not boarded
- **THEN** the departure is refused naming 99, and no train branch, worktree, commit or lock exists afterwards

#### Scenario: A value that is not a pull request number
- **WHEN** the departure runs with `--leave abc --why "x"`
- **THEN** the departure is refused naming `abc` as not a pull request number, and nothing is built

#### Scenario: A number given twice
- **WHEN** the departure runs with `--leave 12 --why "x" --leave 12 --why "y"`
- **THEN** the departure is refused naming 12 as given twice, and nothing is built

#### Scenario: A reason that would break the record
- **WHEN** the reason of a `--leave` is empty, or holds `|`, a backtick or a line break
- **THEN** the departure is refused naming the pull request and what its reason holds, and nothing is built

#### Scenario: An unpaired flag
- **WHEN** a `--leave` has no `--why` before the next `--leave` or the end, or a `--why` has no `--leave` before it
- **THEN** the departure is refused naming the flag that has no pair, and nothing is built

#### Scenario: Taking off an open train
- **WHEN** `depart --update` is run with `--leave`
- **THEN** it is refused, saying to close the train's pull request and depart again, and the open train is unchanged
