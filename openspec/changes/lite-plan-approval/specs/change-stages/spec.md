<!-- devkit-stage specs result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: The short script keeps the grill and has no separate plan approval`
- TO: `### Requirement: The short script keeps the grill and asks the owner's plan approval`

## MODIFIED Requirements

### Requirement: The short script keeps the grill and asks the owner's plan approval
The `devkit-lite` schema SHALL declare, in this order, `requirements`, `proposal`, `specs`,
`tasks`, `approval`, `unit-tests`, `e2e-tests`, `evidence`, `review` and `retro`, SHALL declare no
`mockup`, `decisions`, `design` or `readiness` artifact, and `apply` SHALL require `tasks`. Its flow
SHALL declare the `approval` stage from version 3 on; versions 1 and 2 SHALL stay as released.

#### Scenario: A new devkit-lite change lists the short script
- **WHEN** a change is created with the shipped `devkit-lite` schema and its status is read as JSON
- **THEN** its `artifacts` ids are exactly that list, in that order, none is `mockup`, `decisions`, `design` or `readiness`, and `applyRequires` is `["tasks"]`

#### Scenario: The short script's declaration matches
- **WHEN** the stage declaration of `devkit-lite` is read
- **THEN** it declares no `mockup`, no `decisions` and no `readiness` stage, it declares `unit-tests` and `e2e-tests`, and it declares `approval` right after `tasks`, with the role `owner`

#### Scenario: The released short flows stay as they were
- **WHEN** `flows/1.json` and `flows/2.json` of `devkit-lite` are read, in both schema copies
- **THEN** neither declares an `approval` stage, and each matches the digest `scripts/released-flows.json` records for it

### Requirement: The product-code gate follows the change's flow
The hook that keeps product code closed SHALL ask for an approved readiness exactly when the flow
the change follows declares a readiness stage, and, when that flow is the `devkit-lite` script's
(its `script` is `devkit-lite`) and declares an approval stage, for an `approval.md` that says
`- Status: APPROVED`. A flow of any other script that declares no readiness stage SHALL keep product
code open, as before, whether or not it declares an approval stage. When the change's flow cannot be
read, the hook SHALL decide as before this change, from the installed schema, ask for no plan
approval, and never block on its own error.

#### Scenario: A removed readiness stage still closes the code
- **WHEN** a change records flow version 1, the installed version 2 has no readiness stage, the change has no approved readiness, and the main session edits product code
- **THEN** the edit is refused for the missing approved readiness

#### Scenario: A change opened on a flow without readiness
- **WHEN** a change records flow version 2, which has no readiness stage, and the main session edits product code
- **THEN** the edit is allowed

#### Scenario: A flow of another script with an approval and no readiness
- **WHEN** a `devkit` change records a flow version that declares an approval stage and no readiness stage, has no `approval.md`, and the main session edits product code
- **THEN** the edit is allowed, as before

#### Scenario: An unreadable recorded flow
- **WHEN** a change records a flow version this checkout does not hold and product code is edited
- **THEN** the hook decides from the installed schema, as before this change

#### Scenario: A short-script change on flow 3 before its approval
- **WHEN** a `devkit-lite` change records flow version 3, its `approval.md` is missing or does not say `- Status: APPROVED`, and the main session, `tdd-implementer`, `e2e-tester` or a shell command writes product code
- **THEN** the write is refused, and the reason names the missing plan approval and `openspec/changes/<id>/approval.md`

#### Scenario: A short-script change on flow 3 after its approval
- **WHEN** that change's `approval.md` says `- Status: APPROVED` and the main session or `e2e-tester` writes `src/a.ts`
- **THEN** the write is allowed, with no limit by role, as the short script allowed it before

#### Scenario: A short-script change on flow 1 or 2
- **WHEN** a `devkit-lite` change records flow version 1 or 2, or records none, has no `approval.md`, and the main session writes product code
- **THEN** the write is allowed, as before

#### Scenario: A short-script change whose recorded flow cannot be read
- **WHEN** a `devkit-lite` change records a flow version this checkout does not hold and the main session writes product code
- **THEN** the write is allowed: the hook asks for no plan approval it cannot read from the change's flow

### Requirement: A plan revised after the work started goes back to its gates
The owner's approval SHALL record a digest of the plan files (`proposal.md`, `design.md`, `tasks.md`
with every checkbox read as empty, and every `.md` file under `specs/`). Once a task is ticked, a digest
that differs from the recorded one SHALL make the plan readiness stale until it runs again, and then
the approval, so the owner approves the revised plan. An approval that records no digest SHALL be read
as before.

#### Scenario: A design edited after the first tick
- **WHEN** a task is ticked, `approval.md` records the plan's digest and the readiness it approved, and `design.md` is edited
- **THEN** the plan readiness is reported stale because the plan changed after the approval, and it is the next stage

#### Scenario: The readiness ran again
- **WHEN** after that edit the readiness review wrote `readiness.md` again with `- Status: APPROVED`
- **THEN** the next action waits for the owner's approval again, carrying the new readiness hash and the new plan digest

#### Scenario: A tick is no plan edit
- **WHEN** a task is ticked after the approval and no plan file changed otherwise
- **THEN** the plan readiness and the approval stay passed and the implementation goes on

#### Scenario: Evidence and reviews are no plan edit
- **WHEN** `evidence.md`, `review.md` or a file under `reviews/` is written after the approval
- **THEN** the plan readiness and the approval stay passed

#### Scenario: A new task is a plan edit
- **WHEN** a task line is added to `tasks.md` after the first tick
- **THEN** the plan readiness is reported stale

#### Scenario: An approval with no digest
- **WHEN** a task is ticked and `approval.md` records no plan digest
- **THEN** no plan file makes the readiness or the approval stale, as before

#### Scenario: The approval the CompozyOS driver records
- **WHEN** the owner's approval is recorded by the CompozyOS driver's record step
- **THEN** `approval.md` carries the plan's digest in its `- Plan:` line, as the approval the session writes does, and a plan file edited after a task is ticked sends that run back to its gates the same way

#### Scenario: The short script
- **WHEN** a `devkit-lite` change that records flow version 1 or 2, or records none, edits a plan file after a task is ticked
- **THEN** nothing is reported stale and no approval is asked, as before

#### Scenario: The short script on flow 3
- **WHEN** a `devkit-lite` change that records flow version 3 has a task ticked, its `approval.md` records the plan's digest, and `proposal.md`, `tasks.md` (beyond a tick) or a spec delta is edited
- **THEN** the approval is reported stale with the reason `plan-revised`, the run ends waiting for the owner's approval again (`waiting-approval-again`), and no implementer is handed until it is recorded again

#### Scenario: A merge-defect fix is a plan edit
- **WHEN** a task is ticked, `approval.md` records the plan's digest, a merge of the base made the plan's strict validation red, and the planner's fix of that merge defect edits a spec delta
- **THEN** the plan readiness is reported stale because the plan changed after the approval, exactly as for an edit of `design.md`, and after the readiness runs again the owner is asked to approve again

#### Scenario: A merge-defect fix under an approval with no digest
- **WHEN** the same fix is made and `approval.md` records no plan digest
- **THEN** neither the plan readiness nor the approval is reported stale, and the check of the plan after the merge runs again

#### Scenario: A readiness that failed after the start, then a committed plan revision
- **WHEN** a task is ticked, the plan readiness ran again and its `readiness.md` records `result=failed`, committed, and a later commit changes the plan's digest (the planner's fix)
- **THEN** the failed readiness counts as fixed and the readiness review is the next stage again, not the planner, whether `approval.md` is missing, records no plan digest, or approves an earlier readiness

#### Scenario: The fixed readiness passes
- **WHEN** after that revision the readiness review writes `readiness.md` again with `result=passed`, in a script with an approval stage
- **THEN** the next action waits for the owner's approval again, carrying the new readiness hash and the new plan digest

#### Scenario: A failed readiness with no committed revision since
- **WHEN** a task is ticked, the plan readiness records `result=failed`, and nothing committed since the commit that last changed `readiness.md` changes the plan's digest (no edit, a tick alone, or a plan edit not yet committed)
- **THEN** the readiness stays failed and the planner is handed the fix again, as before

#### Scenario: A failed readiness not yet committed
- **WHEN** a task is ticked and `readiness.md` records `result=failed` on disk while its committed copy differs
- **THEN** no plan revision counts against that failure, and the planner is handed the fix

#### Scenario: Any script with a readiness stage
- **WHEN** the change follows a script that declares a plan readiness stage and no approval stage, a task is ticked, the readiness failed and a later commit changes the plan's digest
- **THEN** the readiness review is the next stage again

### Requirement: The reader's newest versions match the shipped flows
The newest version the reader knows for each shipped script SHALL equal the `version` of that
script's shipped `flow.json`, and this release SHALL leave every shipped `flow.json` byte-identical
to its released `flows/<version>.json`.

#### Scenario: The reader and the shipped versions agree
- **WHEN** the reader's newest version for `devkit`, `devkit-lite` and `devkit-project` is compared with the `version` of each shipped `flow.json`, in both schema copies
- **THEN** they are equal, and a test fails naming the script when they are not

#### Scenario: The shipped flows stay as released
- **WHEN** the `flow.json` of `devkit` and of `devkit-lite`, in both schema copies, is compared with the kept file of its version
- **THEN** `devkit` is version 2 and byte-identical to its `flows/2.json`, `devkit-lite` is version 3 and byte-identical to its `flows/3.json`, and neither names a `readerRelease`

## ADDED Requirements

### Requirement: The short script stops for the owner's plan approval from flow version 3
On a `devkit-lite` change that records flow version 3 or later, once its tasks are written, the loop
SHALL end `waiting-for-owner` with the why `waiting-approval` and the stage `approval`, and SHALL hand
no implementer until an approval is recorded. Its reply SHALL say the plan is written, not that it was
reviewed.

#### Scenario: The plan of a short-script change is written
- **WHEN** a `devkit-lite` change records flow version 3, its requirements, proposal, specs and tasks have passed headers and it has no `approval.md`
- **THEN** `change-loop.mjs next` ends `waiting-for-owner` with `end.why` `waiting-approval`, `stage` `approval` and a `detail` that carries the plan's digest in `plan`, `readiness` null and, with a release note, its hash in `release`, and no action names `tdd-implementer`

#### Scenario: The reply names no review
- **WHEN** that end is printed in `en` and in `pt-BR`
- **THEN** its reply says the plan is written and asks the owner to approve it, and does not say the plan was reviewed

#### Scenario: The approval recorded
- **WHEN** `approval.md` then says `- Status: APPROVED` with the current plan digest in `- Plan:`
- **THEN** the next `next` hands `implement` to `tdd-implementer`

#### Scenario: The delivery row of a plan written and not approved
- **WHEN** the change loop reads a `devkit-lite` change that records flow version 3, has its tasks written and has no `approval.md`
- **THEN** its row is the delivery checker's `stop-plan-approval` with the reason `no recorded owner approval` and `readiness` null, the plan approval step, not `implement`

### Requirement: The short script's approval records the plan and no readiness
An approval of a `devkit-lite` change whose flow declares an approval stage SHALL hold
`- Status: APPROVED`, `- Plan:` with the plan's digest, `- Release note:` with the note's hash when the
change carries a note, the date and the owner's words, and no `- Readiness:` line. It SHALL be current
exactly when its status, plan digest and note hash match the change now.

#### Scenario: The record step writes it
- **WHEN** `change-loop.mjs record-approval` runs on a `devkit-lite` change on flow version 3 that has no `readiness.md`
- **THEN** it writes `approval.md` with the stage header, `- Status: APPROVED`, `- Plan:`, the date and the owner's words, and no `- Readiness:` line, and refuses nothing for the missing `readiness.md`

#### Scenario: A full-script approval is read as before
- **WHEN** the approval reader is called on a change without saying the flow has no readiness stage
- **THEN** its result has the same keys and values as before this rule

#### Scenario: The acceptance of the records
- **WHEN** `change-loop.mjs accept-decisions` runs on a `devkit-lite` change on flow version 3 whose current approval records the plan's digest
- **THEN** the approval is read as current and the records are accepted, as on the full script

### Requirement: The short script's approval goes stale on a plan edit, before and after the start
On a `devkit-lite` change on flow version 3, an edit of `proposal.md`, of `tasks.md` other than a tick,
of a spec delta or of `release.md` after the approval SHALL make the loop ask for the approval again,
whether or not a task is ticked. A tick, `evidence.md`, `review.md` and the files under `reviews/` and
`proof/` SHALL NOT.

#### Scenario: A plan edit before the start
- **WHEN** no task is ticked and `proposal.md` is newer than `approval.md` by more than two seconds
- **THEN** the approval is reported stale and the run ends `waiting-for-owner` with `waiting-approval-again`

#### Scenario: A plan edit after the start
- **WHEN** a task is ticked and a task line is added to `tasks.md` after the approval
- **THEN** the run ends `waiting-for-owner` with `waiting-approval-again`, and the delivery checker answers `stop-plan-approval` with the reason `plan changed after approval`

#### Scenario: The note edited after the start
- **WHEN** a task is ticked, the project names `devkit.release_tag`, and `release.md` changed after the approval that recorded its hash
- **THEN** the delivery checker answers `stop-plan-approval` with the reason `release note changed after approval`, and the run waits for the owner's approval again

#### Scenario: A tick and the evidence
- **WHEN** a task is ticked and `evidence.md` is written after the approval, and no plan file changed otherwise
- **THEN** the approval stays current and the implementation goes on

### Requirement: The delivery checker asks the short script's approval
For a `devkit-lite` change whose flow declares an approval stage, the delivery checker SHALL answer
`stop-plan-approval` whenever its approval is not current, before or after the start, with
`readiness` null, the plan's digest in `plan`, the note's hash in `release` when there is a note,
and the approval file in `file`. `ship-change` SHALL take that recorded approval as the go-ahead.

#### Scenario: No approval
- **WHEN** `deliver-check.mjs` runs on a `devkit-lite` change on flow version 3 with its tasks written, no task ticked and no `approval.md`
- **THEN** its next step is `stop-plan-approval` with the reason `no recorded owner approval`, it exits 1, and its JSON carries the `approval` object

#### Scenario: A current approval
- **WHEN** the same change has a current `approval.md`
- **THEN** its next step is `implement`

#### Scenario: Outside the loop
- **WHEN** the owner asks in a message to ship such a change and the delivery checker answers `stop-plan-approval`
- **THEN** `ship-change` stops for the plan approval and the message that asked to ship is not taken as the approval

#### Scenario: An older short flow
- **WHEN** `deliver-check.mjs` runs on a `devkit-lite` change on flow version 1 or 2, or with no recorded flow
- **THEN** it never answers `stop-plan-approval` and its JSON has no `approval` object, as before

#### Scenario: Another script's flow without readiness
- **WHEN** `deliver-check.mjs` runs on a `devkit` change whose recorded flow declares an approval stage and no readiness stage
- **THEN** its state's `approval` is null and it never answers `stop-plan-approval`, as before

### Requirement: The short script's approval summary shows the plan it has
The summary shown to the owner for a short-script plan approval SHALL hold the proposal's What
Changes, the acceptance criteria, the phases of the tasks, the files the tasks name and the risks,
and SHALL name no design and no decision records; in a roadmap run's request it SHALL fit in the
`## Summary` of at most 12 lines.

#### Scenario: The session asks the approval
- **WHEN** `ship-change` or the `devkit` skill stops at `stop-plan-approval` or `waiting-approval` for a `devkit-lite` change
- **THEN** the skill's row tells the session to show What Changes, the acceptance criteria, the task phases, the files and the risks, and no design or records

#### Scenario: The schema's instruction
- **WHEN** `openspec instructions approval --change <id>` is read for a `devkit-lite` change
- **THEN** the instruction names the same five parts, the `- Plan:` line and no `- Readiness:` line

### Requirement: A short-script change on flow 1 or 2 is asked no approval
A `devkit-lite` change that records flow version 1 or 2, or records none, SHALL be asked no plan
approval by the stage checker, the delivery checker or the loop, and its
product code SHALL stay open as before, until the owner moves it with `change-loop.mjs flow <id>`.

#### Scenario: A change on flow 2 with its tasks written
- **WHEN** a `devkit-lite` change records flow version 2, its tasks are written and it has no `approval.md`
- **THEN** `change-loop.mjs next` hands `implement` to `tdd-implementer`, and the readout lists no approval stage

#### Scenario: A change moved to flow 3 on request
- **WHEN** the owner moves a `devkit-lite` change on flow 2 to the installed flow with `change-loop.mjs flow <id>`
- **THEN** its `.openspec.yaml` records `x-devkit-flow: 3` and its next run asks for the plan approval when it has none
