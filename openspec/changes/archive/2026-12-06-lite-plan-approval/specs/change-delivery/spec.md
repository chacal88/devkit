<!-- devkit-stage specs result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The plan approval covers the release note
For a change that carries a release note, on a script with a readiness stage or on the short script
from its flow version 3, the recorded plan approval SHALL hold the hash of the note it approved, and
the delivery checker SHALL ask the owner's approval again (`stop-plan-approval`) whenever the note's
hash differs from the recorded one, whether or not a task is ticked, with the reason `release note
changed after approval`. An approval recorded for a change with no note SHALL be read as before.

#### Scenario: The note edited after the approval
- **WHEN** `approval.md` records the hash of `release.md`, tasks are ticked, and `release.md` then changes
- **THEN** the next step is `stop-plan-approval` with the reason `release note changed after approval` and the new hash in its `release` field

#### Scenario: A note added after the approval
- **WHEN** `approval.md` records no note and the change now carries `release.md`
- **THEN** the next step is `stop-plan-approval` with the same reason

#### Scenario: No note
- **WHEN** a change with no `release.md` has an approval with no note line
- **THEN** the approval is read exactly as before this rule

#### Scenario: The short script's note
- **WHEN** a `devkit-lite` change on flow version 3 in a project that names `devkit.release_tag` has an `approval.md` that records the plan's digest and the hash of `release.md`, a task is ticked, and `release.md` then changes
- **THEN** the next step is `stop-plan-approval` with the reason `release note changed after approval`, `readiness` null and the new hash in its `release` field
