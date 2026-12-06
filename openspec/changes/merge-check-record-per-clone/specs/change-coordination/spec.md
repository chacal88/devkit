<!-- devkit-stage specs result=passed attempt=1 commit=53e29e599fd6d3b80e0043f90126837c8835d166 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A green check lets the delivery go on once per merge
When the command's validation exits 0 with the change reported valid, it SHALL record a green check
for that merge in the change folder and commit that record alone on the change branch, and the loop
SHALL then give the step it would have given without the check, and SHALL not give `merge-check`
again until a newer merge commit is on the branch. Only that committed record SHALL read as green; a
red check or one that cannot run SHALL commit nothing.

#### Scenario: Green, then the evidence
- **WHEN** the session runs the `merge-check` step's command and `openspec validate <id> --type change --strict` passes
- **THEN** the command records green for that merge, and the next call of `next` hands `verify` to the verifier's agent

#### Scenario: The same merge is not checked twice
- **WHEN** a green check is recorded for the newest merge and `next` is called again, with or without later commits that are not merges
- **THEN** no action is `merge-check` and the command is not run

#### Scenario: A newer merge is checked again
- **WHEN** a green check is recorded for one merge and the branch then takes another merge of the base
- **THEN** the next action is `merge-check` with the newer merge's sha

#### Scenario: A damaged or foreign record is no record
- **WHEN** the merge-check record in the change folder, as committed at the branch's head, is missing, empty, truncated, not JSON, of another change, of another record version, or holds a result that is not green, and the clone holds no red or cannot-run check of the newest merge
- **THEN** the loop reads it as no record, the next action is `merge-check` for the newest merge, and the record is never read as green

#### Scenario: The green record travels with the branch
- **WHEN** the command's check is green while other files of the worktree are modified or staged
- **THEN** the change folder holds `merge-check.json` naming the merge's sha and the result `green`, one new commit on the change branch, with the message `chore(openspec): merge check of <id>`, holds that file and no other, and every other modified or staged file is left as it was

#### Scenario: A second clone at the same head is not asked
- **WHEN** the branch holding a green record is pushed and `next` runs in a second clone of it at the same head
- **THEN** no action is `merge-check`, and once that clone takes a newer merge of the base the next action is `merge-check` with that merge's sha

#### Scenario: A green check of one clone alone is no green
- **WHEN** the record kept in the clone's git directory says green for the newest merge and the change folder holds no committed record of that merge, or holds one only in the working tree
- **THEN** the next action is `merge-check` for that merge

#### Scenario: A red check and a check that cannot run commit nothing
- **WHEN** the command's check is red, or cannot run, or there is no merge to check
- **THEN** the branch's head and the change folder are as they were before the command, and the red count and the blocked ends `merge-defect` and `merge-check-failed` follow as before

#### Scenario: The record cannot be committed
- **WHEN** the check is green but git refuses the record's commit
- **THEN** the command answers `cannot-run` with git's message as the cause, records no green check, and `next` with that step's progress key ends the run blocked with the reason code `merge-check-failed`

#### Scenario: The record's commit stales nothing
- **WHEN** the evidence and the review verdicts were recorded before the record's commit
- **THEN** after the commit neither the evidence nor any of those verdicts is stale
