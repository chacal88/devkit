<!-- devkit-stage specs result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Spec Delta

## MODIFIED Requirements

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
