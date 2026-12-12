<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: A plan stage is stale when a file of a stage it follows is newer
A stage that declares `staleAfter` stages (the plan readiness after the mock-up, the decisions, the
proposal, specs, design and tasks; the owner's approval after the readiness) SHALL be reported stale
when a file of one of those stages is newer than its own file by more than two seconds.

#### Scenario: A plan file edited after the readiness review
- **WHEN** no task is ticked and `design.md` is newer than `readiness.md` by more than two seconds
- **THEN** the plan readiness is reported stale, naming the design, and it is the next stage

#### Scenario: A plan file within the tolerance
- **WHEN** no task is ticked and `design.md` is newer than `readiness.md` by less than two seconds
- **THEN** the plan readiness is reported passed

#### Scenario: The decisions changed after the readiness review
- **WHEN** no task is ticked and `decisions.md` is newer than `readiness.md` by more than two seconds
- **THEN** the plan readiness is reported stale, naming the decisions, and it is the next stage

#### Scenario: The mock-up changed after the readiness review
- **WHEN** no task is ticked and `mockup.md` is newer than `readiness.md` by more than two seconds
- **THEN** the plan readiness is reported stale, naming the mock-up, and it is the next stage

### Requirement: Plan staleness stops once the work starts and after the merge
The plan staleness check SHALL NOT apply once any task of `tasks.md` is ticked (the implementer
ticks tasks, which changes `tasks.md`), nor in the walk after a merged pull request.

#### Scenario: Ticking a task does not make the plan stale
- **WHEN** one task of `tasks.md` is ticked, others are pending, and `tasks.md` is newer than `readiness.md`
- **THEN** the plan readiness is reported passed and the next stage is the implementation

#### Scenario: No plan staleness after the merge
- **WHEN** the checker runs the walk after a merged pull request
- **THEN** no stage is reported stale by a newer plan file

#### Scenario: The note revised once the work started
- **WHEN** a task is ticked and `release.md` is newer than `readiness.md`
- **THEN** the plan readiness is reported passed, and the note is judged by the hash the approval records

### Requirement: With a release tag the release note counts with the tasks for plan staleness
In a project that names `devkit.release_tag`, the change's `release.md` SHALL count with the files
of the tasks stage for the plan staleness check, so a release note revised after the readiness
review makes the review stale, and a failed review is offered again rather than the same revision of
the plan; `release.md` SHALL NOT be read as a file of the tasks stage otherwise.

#### Scenario: The release note revised after the readiness review
- **WHEN** the project names `devkit.release_tag`, no task is ticked, the readiness review passed and `release.md` is newer than `readiness.md` by more than two seconds
- **THEN** the plan readiness is reported stale, naming the tasks, and it is the next stage

#### Scenario: A readiness review that failed on the note
- **WHEN** the project names `devkit.release_tag`, the readiness review failed on `release.md`, and the planner then changed only `release.md`
- **THEN** the plan readiness is offered again (`rerun-after-fix`), not the revision of the plan

### Requirement: Without a release tag the release note counts for nothing in plan staleness
In a project without the setting `devkit.release_tag`, `release.md` SHALL count for nothing in the
plan staleness check.

#### Scenario: A release note in a project without the setting
- **WHEN** the project names no `devkit.release_tag` and `release.md` is newer than `readiness.md` by more than two seconds
- **THEN** the plan readiness is reported passed

### Requirement: A stage that reaches its attempt ceiling ends the run
A failed stage whose failures in a row reach its ceiling SHALL end the run as blocked with that
reason, naming the attempt, the failures in a row and the ceiling.

#### Scenario: The ceiling is reached
- **WHEN** the review's header says `result=failed attempt=2`, its file was committed with `result=failed` at attempt 1, and its ceiling is 2
- **THEN** the run ends blocked, naming the review, its two failures in a row and its ceiling

#### Scenario: Three failures in a row block a stage with a ceiling of three
- **WHEN** the evidence's header says `result=failed attempt=3`, its file was committed with `result=failed` at attempts 1 and 2, and its ceiling is 3
- **THEN** the run ends blocked with `ceiling-reached`, as before this rule

### Requirement: The code review's ceiling grows by the rounds the owner authorized
A stage's ceiling SHALL be the one the flow version the change follows declares, except the code
review stage (`review`, role `review-bench`), whose ceiling SHALL be that declared ceiling plus the
number of code-review rounds the session recorded as authorized by the owner in the change's record
of declared steps.

#### Scenario: One round authorized for the code review
- **WHEN** the review's header says `result=failed attempt=2` with two failures in a row, its declared ceiling is 2, and one code-review round is recorded as authorized
- **THEN** the run does not end; the checker offers the review's fix stage with the ceiling 3, or the review again once a commit made its header stale

#### Scenario: The authorized round failed too
- **WHEN** the review's header says `result=failed attempt=3` with three failures in a row, its declared ceiling is 2, and one code-review round is recorded as authorized
- **THEN** the run ends blocked, naming the review, its three failures in a row and its ceiling 3

#### Scenario: A pass before the failures
- **WHEN** the review's file was committed with `result=passed`, then with `result=failed attempt=1`, its header now says `result=failed attempt=2`, its declared ceiling is 2, and one code-review round is recorded as authorized
- **THEN** its two failures in a row are below the ceiling 3 and the checker offers the review's fix stage

#### Scenario: Two rounds authorized
- **WHEN** two code-review rounds are recorded as authorized and the review's header says `result=failed attempt=3` with three failures in a row
- **THEN** the run does not end; at `result=failed attempt=4` with four failures in a row it ends blocked with the ceiling 4

#### Scenario: The flow version's own ceiling is the base
- **WHEN** a change follows a flow version whose code review ceiling is 1, one code-review round is recorded as authorized, and the review's header says `result=failed attempt=1`
- **THEN** the run does not end, and at `result=failed attempt=2` with two failures in a row it ends blocked with the ceiling 2

### Requirement: Nothing else changes a stage's attempt ceiling
A round authorized for a conflict resolution's review, a record that cannot be read, and any other
stage or review stage SHALL NOT change a ceiling.

#### Scenario: A round authorized for the resolution's review only
- **WHEN** only a round for a conflict resolution's review is recorded and the review's header says `result=failed attempt=2` with two failures in a row and a declared ceiling of 2
- **THEN** the run ends blocked, naming the review and its ceiling 2

#### Scenario: Other stages keep their ceiling
- **WHEN** one code-review round is recorded as authorized and the plan readiness or the evidence says `result=failed attempt=3` with three failures in a row and a declared ceiling of 3
- **THEN** the run ends blocked at that stage's ceiling 3

#### Scenario: A review stage of another role
- **WHEN** a script's `review` stage has a role other than `review-bench` (the ADR review of a project), its header says `result=failed attempt=2` with two failures in a row, its ceiling is 2, and a code-review round is recorded as authorized
- **THEN** the run ends blocked at the ceiling 2

### Requirement: A stage that comes back with nothing changed ends the run
Given the previous run's progress key, the checker SHALL end the run as blocked when the same stage
comes back and nothing in the working tree or history changed.

#### Scenario: The same stage comes back with nothing changed
- **WHEN** the checker is run with `--after` set to the progress key it printed last and nothing changed
- **THEN** the run ends blocked, naming the stage that came back

### Requirement: A merged pull request of a delivered change switches the checker to the walk after the merge
Off the change's own branch (a default branch, the archive branch or no branch), or on its own
branch when that branch's head is contained in `origin/<base>` (the branch was advanced into the
base after the merge), in the `pr` and `merge` modes, a merged pull request of a delivered change
(its own pull request, every task ticked on the default branch) SHALL switch the checker to the walk
after the merge.

#### Scenario: A pull request that only links the evidence
- **WHEN** the checkout is on the default branch and the only merged pull request naming the change links its evidence without changing a file of the change's folder
- **THEN** the checker does not switch to the walk after the merge and offers no retro

#### Scenario: The own branch advanced into the base after a delivery
- **WHEN** the change was delivered by its merged pull request, its own branch was fast-forwarded to `origin/main`, and `origin/main` holds a commit touching `src/a.ts` after the reviewed head
- **THEN** no stage is reported stale, no review or evidence is asked again, and the next stage is the retro

#### Scenario: The own branch still ahead of the base
- **WHEN** the change was delivered and its own branch holds a commit touching `src/a.ts` that the base does not hold, after the reviewed head
- **THEN** the checker does not switch to the walk after the merge, and the stages that commit makes stale are reported stale, as before

### Requirement: The walk after the merge reads each stage from its header and offers the retro
The walk after the merge SHALL report every stage before the delivery from its header alone, with no
staleness check and no task count, pass the delivery and offer the retro.

#### Scenario: Resuming at the retro after a squash merge
- **WHEN** the checkout is on the default branch, the change's own pull request was squash-merged with every task ticked, and the header commits of the demonstration and the review are no longer in the history
- **THEN** the implementation, the demonstration, the review and the delivery are reported passed, no stage is reported stale, and the next stage is the retro

### Requirement: A merged pull request of a change not delivered does not switch the walk
A merged pull request of a change that is not delivered SHALL NOT switch the checker to the walk
after the merge.

#### Scenario: Advanced but not delivered
- **WHEN** the change's own branch was advanced into the base and a task is still unticked on the default branch
- **THEN** the checker does not switch to the walk after the merge

### Requirement: The product-code gate asks for a readiness exactly when the flow declares one
The hook that keeps product code closed SHALL ask for an approved readiness exactly when the flow
the change follows declares a readiness stage, and, when that flow is the `devkit-lite` script's
(its `script` is `devkit-lite`) and declares an approval stage, for an `approval.md` that says `-
Status: APPROVED`.

#### Scenario: A removed readiness stage still closes the code
- **WHEN** a change records flow version 1, the installed version 2 has no readiness stage, the change has no approved readiness, and the main session edits product code
- **THEN** the edit is refused for the missing approved readiness

#### Scenario: A change opened on a flow without readiness
- **WHEN** a change records flow version 2, which has no readiness stage, and the main session edits product code
- **THEN** the edit is allowed

#### Scenario: A short-script change on flow 3 before its approval
- **WHEN** a `devkit-lite` change records flow version 3, its `approval.md` is missing or does not say `- Status: APPROVED`, and the main session, `tdd-implementer`, `e2e-tester` or a shell command writes product code
- **THEN** the write is refused, and the reason names the missing plan approval and `openspec/changes/<id>/approval.md`

#### Scenario: A short-script change on flow 3 after its approval
- **WHEN** that change's `approval.md` says `- Status: APPROVED` and the main session or `e2e-tester` writes `src/a.ts`
- **THEN** the write is allowed, with no limit by role, as the short script allowed it before

#### Scenario: A short-script change on flow 1 or 2
- **WHEN** a `devkit-lite` change records flow version 1 or 2, or records none, has no `approval.md`, and the main session writes product code
- **THEN** the write is allowed, as before

### Requirement: A flow of another script without a readiness stage keeps product code open
A flow of any other script that declares no readiness stage SHALL keep product code open, as before,
whether or not it declares an approval stage.

#### Scenario: A flow of another script with an approval and no readiness
- **WHEN** a `devkit` change records a flow version that declares an approval stage and no readiness stage, has no `approval.md`, and the main session edits product code
- **THEN** the edit is allowed, as before

### Requirement: An unreadable change flow leaves the product-code gate as it was
When the change's flow cannot be read, the hook that keeps product code closed SHALL decide as
before this change, from the installed schema, ask for no plan approval, and never block on its own
error.

#### Scenario: An unreadable recorded flow
- **WHEN** a change records a flow version this checkout does not hold and product code is edited
- **THEN** the hook decides from the installed schema, as before this change

#### Scenario: A short-script change whose recorded flow cannot be read
- **WHEN** a `devkit-lite` change records a flow version this checkout does not hold and the main session writes product code
- **THEN** the write is allowed: the hook asks for no plan approval it cannot read from the change's flow

## REMOVED Requirements

### Requirement: A plan stage is stale after a plan file changes, until the work starts
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A plan stage is stale when a file of a stage it follows is newer", "Plan staleness stops once the work starts and after the merge", "With a release tag the release note counts with the tasks for plan staleness", "Without a release tag the release note counts for nothing in plan staleness"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: Attempt ceilings and no progress stop the run
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A stage that reaches its attempt ceiling ends the run", "The code review's ceiling grows by the rounds the owner authorized", "Nothing else changes a stage's attempt ceiling", "A stage that comes back with nothing changed ends the run"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: After a merge the walk resumes at the retro
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A merged pull request of a delivered change switches the checker to the walk after the merge", "The walk after the merge reads each stage from its header and offers the retro", "A merged pull request of a change not delivered does not switch the walk"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The product-code gate follows the change's flow
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The product-code gate asks for a readiness exactly when the flow declares one", "A flow of another script without a readiness stage keeps product code open", "An unreadable change flow leaves the product-code gate as it was"; every scenario of this requirement is under exactly one of them, unchanged.
