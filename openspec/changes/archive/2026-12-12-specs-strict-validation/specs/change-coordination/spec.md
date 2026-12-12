<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: The devkit command reads its verb and runs only its own verbs
`/devkit` SHALL read the first word of its arguments as the verb and the rest as the request. Only
the verbs `change`, `roadmap`, `status`, `setup`, `project` and `train` SHALL run anything
(`roadmap` and `status` as the roadmap-coordination capability says, `project` as the
project-definition capability says, `train` as the delivery-train capability says, `setup` as the
project-setup capability says).

#### Scenario: The roadmap and status verbs
- **WHEN** the person types `/devkit roadmap`, `/devkit roadmap 3`, `/devkit roadmap stop` or `/devkit status` in a project set up for devkit with the `claude` driver
- **THEN** the command's script answers that verb's mode with the rest of the arguments, creates nothing itself, and the session carries on as the roadmap-coordination capability says

#### Scenario: The project verb
- **WHEN** the person types `/devkit project` or `/devkit project billing` in a project set up for devkit with the `claude` driver
- **THEN** the command's script answers the `project` mode with the rest of the arguments, creates nothing itself, and the session carries on as the project-definition capability says

#### Scenario: The train verb
- **WHEN** the person types `/devkit train` in a project set up for devkit with the `claude` driver
- **THEN** the command's script answers the `train` mode, creates nothing itself, and the session carries on as the delivery-train capability says

#### Scenario: The train verb with words after it
- **WHEN** the person types `/devkit train now`
- **THEN** the reply says in one sentence that `/devkit train` takes no words after it, and nothing is created or run

#### Scenario: The setup verb
- **WHEN** the person types `/devkit setup` in any folder of a git repository, set up for devkit or not, whatever its driver (`compozy` included) and the values of its settings, with an `openspec/config.yaml` that is absent or can be read
- **THEN** the command's script answers the `setup` mode, creates nothing itself, and the session carries on as the project-setup capability says, on every driver

#### Scenario: A usage error
- **WHEN** the command's script meets an unknown option, a missing argument or an unreadable `openspec/config.yaml`
- **THEN** it exits 3, its reply says in plain words that the request could not be read and to type `/devkit change` with what the person wants done, the reply holds no script name, no option, no file name and no placeholder for a missing change, the raw message is only in the separate error field, which the session does not show, and nothing is created or run

### Requirement: Another verb of the devkit command runs nothing
Every `/devkit` verb other than `change`, `roadmap`, `status`, `setup`, `project` and `train` SHALL
answer in one plain sentence and create or run nothing.

#### Scenario: A verb of a later round
- **WHEN** the person types `/devkit help`
- **THEN** the reply says in one sentence that the verb is not built yet and names round 23, and no file, branch or worktree is created

#### Scenario: No verb or an unknown verb
- **WHEN** the person types `/devkit` alone or `/devkit` with a word that is not a verb, `/devkit setups` included
- **THEN** the reply says in one sentence that `/devkit change`, `/devkit roadmap`, `/devkit status`, `/devkit setup`, `/devkit project` and `/devkit train` exist and what each is for, and nothing is created or run

### Requirement: The setup verb outside a git repository runs nothing
`setup` outside a git repository SHALL answer in one plain sentence that it runs inside one, and run
nothing.

#### Scenario: The setup verb outside a git repository
- **WHEN** the person types `/devkit setup` in a folder that is in no git repository
- **THEN** the command's script answers the `setup-no-repo` mode, whose reply says in one sentence that `/devkit setup` runs inside a git repository, and nothing is created or run

### Requirement: From the implementation on, each step goes to the role of its stage
From the implementation to the archive, the loop SHALL take the stage from the stage checker and the
step inside it from the delivery checker, with the override the retired `/conduct` applied and
`/devkit change` keeps (a conflict with the base, in the release files or outside them), and hand
each step to the role declared for its stage; the stage checker's blocked ends SHALL win.

#### Scenario: Implementation and fixes
- **WHEN** the delivery checker's step is `implement`, `fix-review`, `fix-defect`, `fix-checks` or `apply-proposals`
- **THEN** the next action hands it to the implementer's agent

#### Scenario: The agent of a delivery step comes from the checker's row
- **WHEN** the row the delivery checker returns for a step the loop hands to an agent names that step's agent
- **THEN** the next action's agent is the one the row names

#### Scenario: Commits and pull requests
- **WHEN** the step is `commit`, `open-pr`, `push` or `open-archive-pr`
- **THEN** the next action hands it to the commit-and-pr agent

#### Scenario: A conflict only in release files
- **WHEN** the change's or the archive's pull request conflicts with its base only in release files (versions, changelog, catalog, the CI pin), and the change carries no release note
- **THEN** the next action hands `resolve-release-conflict` to the implementer's agent with the release merge command and the conflicting paths

#### Scenario: A release merge that is not pushed yet
- **WHEN** GitHub still reports the pull request in conflict, the local head already holds the base and the pull request's head is an ancestor of the local head and differs from it
- **THEN** the next action hands `push` (for the change's pull request) or `open-archive-pr` (for the archive's) to the commit-and-pr agent with the command `git push origin <branch>`, which holds neither `--force` nor `--force-with-lease`

#### Scenario: A branch the loop's own rebase rewrote
- **WHEN** the pull request's head is no longer an ancestor of the local head because the branch was rewritten by a rebase, as an earlier version's release step did
- **THEN** the loop hands no push for it: the run ends blocked, saying the pull request's head is not in the local history, for the owner to push by hand

#### Scenario: No step pushes by force
- **WHEN** the loop's rows and every step the delivery checker and the override can return are listed
- **THEN** none of them is `push-rebased` and no command they carry holds `--force` or `--force-with-lease`

#### Scenario: A conflict in any other file
- **WHEN** the change's pull request, or the archive's pull request of an archive that never left a delivery train, conflicts with its base in a file that is not a release file, with or without release files among the conflicting paths, and the change carries no release note
- **THEN** the next action hands `resolve-base-conflict` to the implementer's agent with the base and every conflicting path, and the run does not end blocked for it

#### Scenario: A conflict git cannot classify
- **WHEN** the pull request conflicts and `git merge-tree --write-tree` cannot run (git older than 2.38)
- **THEN** the run ends blocked, saying the conflict cannot be classified, as before

#### Scenario: GitHub reports a conflict the base merges cleanly
- **WHEN** GitHub reports a conflict, the base merges cleanly with the local head, the local head is the pull request's head, the project merges automatically, and the change carries no release note
- **THEN** the next action is the session step `update-branch`

#### Scenario: The demonstration
- **WHEN** the step is `verify`
- **THEN** the next action hands it to the verifier's agent

#### Scenario: The code review
- **WHEN** the step is `review`
- **THEN** the next action is a session step that runs the review skill and sets the review file's stage header

#### Scenario: A phase gate
- **WHEN** the step is `gate`
- **THEN** the next action is a session step carrying the gate's command and task; a green run ticks the task, and a red run is declared by the session, which hands one fix to the implementer the first time and ends the run blocked, saying the phase's tests failed, the second time

#### Scenario: A task the conducting session does
- **WHEN** the step is `conductor-task`
- **THEN** the next action is a session step naming the phase and the tasks the session does itself, and no hand-off to the implementer carries them

#### Scenario: A pull-request or archive step of the session
- **WHEN** the step is `edit-pr-body`, `enable-auto-merge`, `disable-auto-merge`, `update-branch`, `answer`, `retro`, `archive` or `tick-roadmap`
- **THEN** the next action is a session step naming it, done as the shipping skill's row for that step says

#### Scenario: A question on the pull request only the owner can answer
- **WHEN** the session's answer step finds a decision only the owner can take
- **THEN** the run ends waiting for the owner, with a reply naming the comment's link

#### Scenario: A step this version does not know
- **WHEN** the delivery checker returns a step the loop has no row for
- **THEN** the run ends blocked, saying the next step is unknown

#### Scenario: The loop's rows match what the checkers return
- **WHEN** the loop's rows are compared with every step the delivery checker and the override can return
- **THEN** every returnable step has a row and no row names a step that no checker returns

#### Scenario: The loop and the checker name the same agent for each step
- **WHEN** the loop's own step-to-agent rows are compared with the delivery checker's step-to-agent mapping for every step both name as a hand-off to an agent
- **THEN** both name the same agent, and the one step the checker gives to an agent that the loop runs in the session, the retro, is the only one left out

#### Scenario: The delivery checker cannot read the change
- **WHEN** the delivery checker fails with a usage or settings error
- **THEN** the run ends blocked, saying the change cannot be read, and the command exits 3

### Requirement: From the implementation on, the test stages come from the stage checker alone
The unit tests and the E2E tests, which the delivery checker does not know, SHALL be taken from the
stage checker alone.

#### Scenario: The unit tests are next
- **WHEN** the stage checker's next stage is the unit tests, missing, stale or offered again after a fix
- **THEN** the next action hands the stage to `devkit-core:test-runner`, its detail carrying the declared unit command, coverage command and coverage target, whatever step the delivery checker would give

#### Scenario: The E2E tests are next
- **WHEN** the stage checker's next stage is the E2E tests
- **THEN** the next action hands the stage to `devkit-core:e2e-tester`, its detail carrying the declared E2E command

#### Scenario: A red test stage goes back to the implementer
- **WHEN** the stage checker's next stage is the implementation because the unit tests or the E2E tests failed below their ceiling and nothing changed since
- **THEN** the next action hands the step `fix-tests` to the implementer's agent, its detail naming the failed stage and its file

### Requirement: A release-note change whose conflicts the masked merge resolves goes to the release step
For a change with a release note in a project that names `devkit.release_tag` and sets no delivery
train, a pull request behind its base or in conflict with it, when every conflict of its merge with
that base is one the release step's masked merge resolves, SHALL go to the session step
`assign-release` instead of `resolve-release-conflict` or `update-branch`.

#### Scenario: A change with a release note in conflict only in its release lines
- **WHEN** a change with a release note, in a project that names `devkit.release_tag` and sets no delivery train, has its pull request in conflict with its base only where the release step's masked merge resolves the conflict, or GitHub reports a conflict the base merges cleanly with the local head
- **THEN** the next action is the session step `assign-release`, not `resolve-release-conflict` and not `update-branch`

### Requirement: The conflicts the release step's masked merge resolves
For a change with a release note in a project that names `devkit.release_tag` and sets no delivery
train, the conflicts of its merge with the base that the release step's masked merge resolves SHALL
be none, or only conflicts in the release files, the CI pins, the file `devkit.release_tag` names,
and a text holding the change's own numbers whose merge with those numbers masked is clean.

#### Scenario: A conflict only in the lines the masked merge resolves
- **WHEN** a change with a release note, in a project that names `devkit.release_tag` and sets no delivery train, has its merge with the base in conflict only in the release files, the CI pins, the file `devkit.release_tag` names, or a text holding its own numbers whose merge with those numbers masked is clean
- **THEN** that conflict counts as one the release step's masked merge resolves

### Requirement: A release-note change with any other conflict goes to the base-conflict step
For a change with a release note in a project that names `devkit.release_tag` and sets no delivery
train, any other conflict, a pull request behind a base whose merge would conflict elsewhere
included, SHALL go to `resolve-base-conflict` as for a change with no release note, its merge taking
the base's side of every release line in conflict and writing no number, and `assign-release` SHALL
follow it.

#### Scenario: A change with a release note in conflict outside its release lines
- **WHEN** such a change's pull request conflicts with its base in `src/a.ts`, with or without release files among the conflicting paths, or its branch is behind a base whose merge would conflict there
- **THEN** the next action hands `resolve-base-conflict` to the implementer's agent with the base, every conflicting path, the ones outside the release lines and `noted`; its merge takes the base's side of every release line in conflict and writes no number, and once that merge is pushed the next step is `assign-release`

### Requirement: The loop does not repeat a stage that came back unchanged or undelivered
Given the progress key of the previous action, the loop SHALL end the run blocked when the same
action comes back with nothing changed, and when a stage handed to its agent comes back with its
file still missing or pending.

#### Scenario: Nothing changed
- **WHEN** the loop is called with the previous action's progress key and the new action has the same key
- **THEN** the run ends blocked, saying that stage came back with nothing changed

#### Scenario: A stage that was not delivered
- **WHEN** the previous action handed a stage to its agent and that stage's file is still missing or still says it is pending
- **THEN** the run ends blocked, saying the stage ended without delivering its result

#### Scenario: An implementer task left
- **WHEN** the same re-hand comes back and one of its handed tasks is plain work
- **THEN** the run ends blocked, saying that stage came back with nothing changed

### Requirement: An unchanged re-hand with no plain work names a mis-written gate
When the action that comes back unchanged hands a phase's tasks to the implementer and none of the
tasks it hands is plain work, the loop SHALL read those tasks first: a task whose text starts with
the word `gate`, in any case, but not with `Gate:` SHALL end the run blocked naming that task as a
mis-written gate.

#### Scenario: A gate written in another form
- **WHEN** the same re-hand comes back and its one open task reads `1.9 Gate (no test command is declared): ...`
- **THEN** the run ends blocked, naming task 1.9 as a gate whose text does not start with `Gate:`

#### Scenario: A gate written in lower case or with a space before its colon
- **WHEN** the same re-hand comes back and its one open task reads `1.9 gate: run the checks`, or `1.9 Gate : run the checks`
- **THEN** the run ends blocked, naming task 1.9 as a gate whose text does not start with `Gate:`

#### Scenario: A word that only begins with Gate
- **WHEN** the same re-hand comes back and its one open task reads `1.9 Gatehouse rules are written`
- **THEN** the run ends blocked, saying that stage came back with nothing changed

#### Scenario: A near-miss is not the phase's gate
- **WHEN** phase 1's tasks are `1.7 gate: run the checks`, `1.8 Gate : run the checks` and `` 1.9 Gate: `node -e 0` green ``
- **THEN** the phase's gate is task 1.9, and tasks 1.7 and 1.8 are open tasks of the phase

### Requirement: An unchanged re-hand whose tasks read a commit hands the commit
When the action that comes back unchanged hands a phase's tasks to the implementer, none of them
plain work and none a mis-written gate, and every handed task's text reads a commit (a range or an
ancestor of `HEAD`) while the change has uncommitted paths outside `openspec/`, the loop SHALL hand
the commit of those paths instead of ending the run; otherwise it SHALL end the run blocked for no
progress.

#### Scenario: The only open task reads a commit
- **WHEN** phase 1 is handed to the implementer again with nothing changed, its one open task's check reads `git diff --name-only origin/main...HEAD`, and `docs/x.txt` is untracked
- **THEN** the loop hands the commit of `docs/x.txt`, naming phase 1 and that task, and the next hand-off of phase 1 has a new progress key

#### Scenario: Nothing to commit
- **WHEN** the same re-hand comes back with every handed task reading a commit and no uncommitted path outside `openspec/`
- **THEN** the run ends blocked, saying that stage came back with nothing changed

### Requirement: The session waits on GitHub in the background with no time limit
When a run ends waiting on GitHub, the session SHALL start a background wait that holds no state but
the first decision, has no limit of its own, and ends with the new action as soon as the decision
changes; the reply SHALL say the session is waiting and that calling the command again is safe.

#### Scenario: The reply that starts the wait
- **WHEN** a run ends waiting on GitHub
- **THEN** its reply says the session keeps waiting with no time limit and that calling `/devkit change` again is safe

#### Scenario: A host with no monitor of its own
- **WHEN** a run ends waiting on GitHub and the host gives the session no pull-request monitor
- **THEN** the session starts the background wait as before

#### Scenario: GitHub has not answered
- **WHEN** the decision is still the same wait on the checks or the merge at every poll
- **THEN** the wait keeps polling, whatever the number of polls

#### Scenario: The checks pass in merge mode
- **WHEN** the checks pass and auto-merge is not on
- **THEN** the wait ends with the action that turns auto-merge on

#### Scenario: The checks pass in pr mode
- **WHEN** the checks pass and the project merges by hand
- **THEN** the wait ends and the run waits for the owner to merge

#### Scenario: A check fails
- **WHEN** a check of the pull request fails
- **THEN** the wait ends with the action that hands the fix to the implementer's agent

#### Scenario: The pull request merges
- **WHEN** the change's pull request merges
- **THEN** the wait ends with the retro as the next action

#### Scenario: The archive pull request merges
- **WHEN** the archive pull request merges
- **THEN** the wait ends and the run ends archived

#### Scenario: The pull request is closed
- **WHEN** the pull request is closed without merging
- **THEN** the wait ends and the run ends blocked, naming the pull request

#### Scenario: A comment asks something
- **WHEN** a new comment or review on the pull request needs an answer
- **THEN** the wait ends with the answer step as the next action

#### Scenario: GitHub cannot be read
- **WHEN** GitHub cannot be read at three polls in a row, each poll failing or giving the wait that says GitHub did not answer
- **THEN** the wait ends and the run ends blocked, quoting the error

#### Scenario: A wait that began with GitHub silent
- **WHEN** the run ended waiting because GitHub did not answer, and at a later poll GitHub answers with the checks still pending
- **THEN** the wait ends with the wait on the checks, and the session starts a new wait for it

### Requirement: A host's own pull-request monitor holds the wait on GitHub
When a run ends waiting on GitHub and the host's own instructions give the session a pull-request
monitor and tell it not to poll, the session SHALL start no wait and SHALL end the turn; the turn
the host's event or the owner's next message starts SHALL run the loop again.

#### Scenario: A host with its own pull-request monitor
- **WHEN** a run ends waiting on GitHub and the host's instructions give the session a pull-request monitor and tell it not to poll the checks
- **THEN** the session starts no background wait, says the reply and that the host's monitor holds the wait, and ends the turn; the turn the host's event starts runs the loop's next action and goes on

### Requirement: A change on its archive branch is unfinished until its archive is on the default branch
The command SHALL still list a change on its archive branch whose archive is not on the default
branch yet.

#### Scenario: An archive pull request not merged yet
- **WHEN** a worktree sits on `chore/archive-baz` and the default branch has no archived folder of `baz`
- **THEN** `change-loop.mjs start` lists `baz` as being archived

### Requirement: Whether a change is archived on the default branch is read from every source
Whether a change's archived folder is on the default branch SHALL be read as the union of every
source that can be read (GitHub's default branch, the remote-tracking default branch, the local
default branch and the main checkout's working tree; a source that cannot be read adds nothing).

#### Scenario: The main checkout's default branch is behind
- **WHEN** the main checkout's local default branch is eight commits behind the remote one, which archived `foo`
- **THEN** `change-loop.mjs start` does not list `foo`

#### Scenario: GitHub cannot be read
- **WHEN** `gh` fails and the remote-tracking default branch holds the archived folder of `foo`
- **THEN** `change-loop.mjs start` does not list `foo`

### Requirement: A change archived on the default branch is not unfinished, whatever old checkout holds it
The command SHALL NOT list as unfinished a change whose archived folder
(`openspec/changes/archive/<date>-<id>/`) is on the default branch, whatever old checkout still
holds its active folder, sits on its branch or its archive branch, except a new change reusing the
id (next requirement).

#### Scenario: An old worktree holds the active folder
- **WHEN** `foo` is archived on the default branch and a worktree on another branch still holds the old copy of `openspec/changes/foo/`
- **THEN** `change-loop.mjs start` does not list `foo`

#### Scenario: An old worktree on the change's branch
- **WHEN** `bar` is archived on the default branch and a worktree on branch `bar` still holds the old copy of `openspec/changes/bar/`
- **THEN** `change-loop.mjs start` does not list `bar`

#### Scenario: An archive branch whose pull request merged
- **WHEN** `foo` is archived on the default branch and a worktree still sits on `chore/archive-foo`
- **THEN** `change-loop.mjs start` does not list `foo`

#### Scenario: Resuming an archived change by its id
- **WHEN** `/devkit change foo` names a change archived on the default branch
- **THEN** the run continues `foo` as before this change, ending archived

### Requirement: At the budget cap the loop ends the run in place of a hand-off
When a cap applies and the run's spend is at or above it, the loop's next action SHALL be an end
waiting for the owner, with the reason budget reached, in place of a stage hand-off or a session
step, except the session step `disable-auto-merge` of a held refused commit (`why`
`refused-commit`), which SHALL be given as with no cap (see "At the budget cap the auto-merge step
of a held refused commit is still handed").

#### Scenario: At the cap
- **WHEN** the cap is 2000000, the spend is 2000000, and the next action would hand a stage to its agent
- **THEN** the run ends waiting for the owner with the reason budget reached, the exit code is 1, and the output's first line is `devkit-run: <id>` and its second `devkit-end: <id> waiting-for-owner`

#### Scenario: Above the cap with a session step ready
- **WHEN** the spend is above the cap and the next action would be a session step
- **THEN** the run ends waiting for the owner with the reason budget reached

#### Scenario: The auto-merge step of a held refused commit
- **WHEN** the spend is at or above the cap and the next action would be the session step `disable-auto-merge` with `why` `refused-commit`
- **THEN** that session step is given, as with no cap

#### Scenario: The turn can end
- **WHEN** the loop ended the run at the budget and the session then tries to end its turn
- **THEN** the stop is allowed at the first attempt

#### Scenario: A hand-off that crosses the cap
- **WHEN** a stage agent's own work takes the spend past the cap
- **THEN** nothing stops that agent, and the loop's next call ends the run at the budget

### Requirement: Below the budget cap the loop gives the action it gives with no cap
Below the cap, or when the spend cannot be read, the action SHALL be the one given with no cap.

#### Scenario: Under the cap
- **WHEN** the spend is below the cap
- **THEN** the next action is the one the loop gives with no cap

#### Scenario: No transcript to read
- **WHEN** a cap is set and the session's transcript cannot be found or read
- **THEN** the next action is the one the loop gives with no cap

#### Scenario: The roadmap coordinator's own reading
- **WHEN** the roadmap coordinator reads a change's next action for its run or its board
- **THEN** no budget applies to that reading

### Requirement: The budget cap leaves the grill and every end unchanged
When a cap applies, the grill and every end SHALL be unchanged.

#### Scenario: The grill and the ends
- **WHEN** the spend is above the cap and the next action is the grill or an end
- **THEN** that action is given unchanged

#### Scenario: A stage that made no progress
- **WHEN** the loop is called with the previous action's progress key, the same action comes back, and the spend is above the cap
- **THEN** the run ends blocked, saying that stage came back with nothing changed

### Requirement: Every grill asks the triage agent before anyone else
In every grill whose flow lists the triage agent, of a lone `/devkit change` or of a roadmap run,
the questions SHALL first go to the triage agent, which reads the project's files and answers each
one they settle, naming its source.

#### Scenario: A question an ADR answers
- **WHEN** a grill question asks whether the change may use a cron, and an ADR of the project decides it
- **THEN** the owner is not asked, and `requirements.md` records the answer as answered by triage with the ADR's path as its source

### Requirement: A grill question nothing written settles goes to the owner
In a lone change only the questions nothing written settles SHALL be asked of the owner; in a
roadmap run they SHALL go to the owner's standing answers, then to a line for the owner, as the
roadmap conductor says.

#### Scenario: A question nothing written settles
- **WHEN** in a lone `/devkit change` a grill question asks what the owner wants to see when a change is done, and no file says it
- **THEN** the question is asked of the owner, one at a time

#### Scenario: A question nothing written settles in a roadmap run
- **WHEN** in a roadmap run the same question is settled by no file and by no standing answer
- **THEN** no box is opened, and the question is written in the change's line for the owner in the run file

### Requirement: Each triage answer is recorded apart from the owner's answers
Each triage answer SHALL be recorded in `requirements.md` under its own heading, apart from the
owner's answers.

#### Scenario: The summary
- **WHEN** the grill ends
- **THEN** its summary lists the answers by triage apart from the owner's, each with its source

### Requirement: The loop fetches the base branch before it judges any delivery step
When the change command's `next` decides a step of a change in its delivery part, it SHALL first
fetch the default branch from the `origin` remote into that remote's tracking ref, so that every
delivery step, the release-conflict step and the archive steps among them, is judged from the
remote's current base.

#### Scenario: A base that moved on the remote
- **WHEN** the remote's `main` holds a commit that conflicts with the change in a release file, the local tracking ref of `main` is one commit behind, `next` runs for the change in delivery, and the change carries no release note
- **THEN** the tracking ref moves to the remote's commit and the action hands the release-conflict step, not the update of the branch saying the base merges cleanly

#### Scenario: The same base without the fetch
- **WHEN** the loop decides the same change from the stale tracking ref without fetching
- **THEN** the action is the update of the branch, which is the step the fetch corrects

#### Scenario: A successful fetch is recorded without a line
- **WHEN** the fetch succeeds
- **THEN** the action records that the base was fetched, and its reply holds no extra line

#### Scenario: A change before its delivery
- **WHEN** `next` runs for a change whose stage is still in the plan
- **THEN** nothing is fetched

#### Scenario: A repository without a remote
- **WHEN** the repository has no `origin` remote
- **THEN** nothing is fetched, the action records no fetch and its reply is the one of today

### Requirement: The fetch before a delivery step writes only the base's tracking ref
The fetch of the default branch that `next` makes before it judges a delivery step SHALL write that
one tracking ref and nothing else.

#### Scenario: Only the base's tracking ref changes
- **WHEN** the fetch succeeds while the remote also holds a new tag and a moved branch other than the base
- **THEN** only the base's tracking ref differs afterwards: no tag is created, no other remote branch moves, and the working tree and the index are as they were

### Requirement: From the fetched base a release-note change's step is the release step
For a change that carries a release note, in a project that names `devkit.release_tag` and sets no
delivery train, the step judged from the fetched base SHALL be `assign-release` wherever the
delivery checker answers it, in place of the release-conflict step and of the update of the branch,
unless the merge of the fetched base conflicts where the release step's masked merge does not
resolve it, which goes to `resolve-base-conflict`.

#### Scenario: A base that moved on the remote, for a change with a release note
- **WHEN** the same remote commit and stale tracking ref meet a change with a release note, in a project that names `devkit.release_tag` and sets no delivery train
- **THEN** the tracking ref moves to the remote's commit and the action is the session step `assign-release`, not the release-conflict step and not the update of the branch

#### Scenario: A base that moved on the remote with a conflict outside the release lines, for a change with a release note
- **WHEN** the remote's `main` holds a commit that conflicts with such a change in `README.md`, the local tracking ref of `main` is one commit behind, and `next` runs for the change in delivery
- **THEN** the tracking ref moves to the remote's commit and the action hands `resolve-base-conflict` to the implementer's agent, not the session step `assign-release`

### Requirement: The auto-merge step of a held refused commit goes ahead of a test stage
When the delivery row's next step is `disable-auto-merge` with `why` `refused-commit`, the loop
SHALL hand it to the session as it hands every `disable-auto-merge` step (a session step of the
delivery stage carrying the row's `number`), ahead of a test stage the stage checker names, and
SHALL take no place and run no check of the plan after a merge of the base for it.

#### Scenario: Ahead of a test stage
- **WHEN** the stage checker's next stage is `unit-tests` and the delivery row is `disable-auto-merge` with `number` 12, `why` `refused-commit` and a `sha`
- **THEN** the loop's action is the session step `disable-auto-merge` of the delivery stage, its detail holding `number` 12, with exit code 0, not a hand-off of the unit tests

#### Scenario: No place and no check after a merge
- **WHEN** the change records its places and has not taken one, or the branch holds a merge of the base whose check is not recorded, and the delivery row is that step
- **THEN** the loop's action is the session step `disable-auto-merge`, not `take-place` nor `merge-check`

#### Scenario: The next pass once auto-merge is off
- **WHEN** the session turned the auto-merge off and the delivery row's next step is `blocked` with `why` `refused-commit`
- **THEN** the run ends blocked with the reason code `refused-commit` and exit 2, as before this change

### Requirement: A disable-auto-merge row with no why keeps its place behind a test stage
A `disable-auto-merge` row with no `why` SHALL keep its place behind a test stage, as before this
change.

#### Scenario: Another disable-auto-merge row
- **WHEN** the stage checker's next stage is `unit-tests` and the delivery row is `disable-auto-merge` with no `why`
- **THEN** the loop hands the unit tests, as before this change

### Requirement: At the budget cap the auto-merge step of a held refused commit is still handed
When a token budget's cap applies and the run's spend is at or above it, the loop SHALL still hand
the `disable-auto-merge` step with `why` `refused-commit` to the session, not end the run waiting
for the owner at the budget.

#### Scenario: At the budget cap the step is still handed
- **WHEN** the cap is 2000000, the spend is 2000000 or 2100000, and the delivery row is `disable-auto-merge` with `number` 12, `why` `refused-commit` and a `sha`, with or without a pending `unit-tests` stage
- **THEN** the loop's action is the session step `disable-auto-merge` of the delivery stage, its detail holding `number` 12, with exit code 0, not the end waiting for the owner at the budget

#### Scenario: At the budget cap once auto-merge is off
- **WHEN** the spend is at or above the cap and the delivery row's next step is `blocked` with `why` `refused-commit`
- **THEN** the run ends blocked with the reason code `refused-commit` and exit 2, as before this change

### Requirement: At the budget cap every other row of a held refused commit ends the run
When a token budget's cap applies and the run's spend is at or above it, every other stage hand-off
and session step, a `disable-auto-merge` row with no `why` or another `why` and a row of another
step carrying `why` `refused-commit` included, SHALL end the run at the budget as before this
change.

#### Scenario: At the budget cap every other row stays held
- **WHEN** the spend is at or above the cap and the delivery row is `disable-auto-merge` with no `why`, `disable-auto-merge` with another `why`, or `enable-auto-merge` with `why` `refused-commit`
- **THEN** the run ends waiting for the owner with the reason budget reached and exit code 1

### Requirement: Below the budget cap the rows of a held refused commit are as before
Below the cap, with no cap, or when the spend cannot be read, the action for these rows SHALL be the
one given before this change.

#### Scenario: Below the budget cap or with no cap
- **WHEN** the spend is below the cap, no cap applies, or the spend cannot be read, and the delivery row is any of the rows above
- **THEN** the loop's action is the one it gave before this change

## REMOVED Requirements

### Requirement: The devkit command reads its verb
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The devkit command reads its verb and runs only its own verbs", "Another verb of the devkit command runs nothing", "The setup verb outside a git repository runs nothing"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: From the implementation on, the step inside the stage goes to its role
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "From the implementation on, each step goes to the role of its stage", "From the implementation on, the test stages come from the stage checker alone", "A release-note change whose conflicts the masked merge resolves goes to the release step", "The conflicts the release step's masked merge resolves", "A release-note change with any other conflict goes to the base-conflict step"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The loop does not repeat a stage that made no progress
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The loop does not repeat a stage that came back unchanged or undelivered", "An unchanged re-hand with no plain work names a mis-written gate", "An unchanged re-hand whose tasks read a commit hands the commit"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The session waits on GitHub with no time limit
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The session waits on GitHub in the background with no time limit", "A host's own pull-request monitor holds the wait on GitHub"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A change archived on the default branch is not unfinished
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A change on its archive branch is unfinished until its archive is on the default branch", "Whether a change is archived on the default branch is read from every source", "A change archived on the default branch is not unfinished, whatever old checkout holds it"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The loop stops at the budget between hand-offs
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "At the budget cap the loop ends the run in place of a hand-off", "Below the budget cap the loop gives the action it gives with no cap", "The budget cap leaves the grill and every end unchanged"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: Every grill asks the triage agent first
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "Every grill asks the triage agent before anyone else", "A grill question nothing written settles goes to the owner", "Each triage answer is recorded apart from the owner's answers"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The loop fetches the base branch before it judges a delivery step
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The loop fetches the base branch before it judges any delivery step", "The fetch before a delivery step writes only the base's tracking ref", "From the fetched base a release-note change's step is the release step"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The auto-merge step of a held refused commit runs before the build part
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The auto-merge step of a held refused commit goes ahead of a test stage", "A disable-auto-merge row with no why keeps its place behind a test stage", "At the budget cap the auto-merge step of a held refused commit is still handed", "At the budget cap every other row of a held refused commit ends the run", "Below the budget cap the rows of a held refused commit are as before"; every scenario of this requirement is under exactly one of them, unchanged.
