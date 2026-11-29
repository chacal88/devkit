<!-- devkit-stage specs result=passed attempt=1 commit=b0f3a71888e94516a1a52e767a7a9f5e2f9504da -->
# Spec Delta

## MODIFIED Requirements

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
- **WHEN** a `devkit-lite` change edits a plan file after a task is ticked
- **THEN** nothing is reported stale and no approval is asked, as before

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
