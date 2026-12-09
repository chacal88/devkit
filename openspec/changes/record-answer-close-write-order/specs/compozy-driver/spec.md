<!-- devkit-stage specs result=passed attempt=1 commit=a000586a83deb1da5ddf494ad0a0e08fabd04d67 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A grill answer closes the requirements stage only when asked
The grill's record step SHALL change `requirements.md` only when given `--close`, and then only its first line: a stage header `result=pending` SHALL become `result=passed` with the same attempt and the change worktree's current commit. A header already `passed` SHALL be kept. Any other header, a malformed or a missing one SHALL make the step fail with nothing recorded. When the answer cannot be recorded, the step SHALL fail and leave `requirements.md` as it was before the step. When that restoring write itself fails, the step SHALL still fail with the error of the record write, and `requirements.md` keeps the closed header. `--close` SHALL be a usage error with any gate other than the grill.

#### Scenario: The last answer closes a pending grill
- **WHEN** the grill's answer is recorded with `--close` while the header of `requirements.md` is `result=pending attempt=2`
- **THEN** line 1 reads `result=passed attempt=2` with the commit of the change worktree's HEAD, every other line of the file is unchanged, the answer is in the run record, and the next turn no longer asks for the grill

#### Scenario: An answer without the flag
- **WHEN** a grill answer is recorded without `--close`, with or without a source
- **THEN** `requirements.md` is unchanged and the run still asks for the grill

#### Scenario: A header already passed
- **WHEN** the run asks for the grill again while the header of `requirements.md` is already `result=passed`, and an answer is recorded with `--close`
- **THEN** `requirements.md` is unchanged and the answer is in the run record

#### Scenario: A header that cannot be closed
- **WHEN** an answer is recorded with `--close` while the header of `requirements.md` is `result=failed`, `result=not-applicable`, malformed or missing
- **THEN** the step fails, `requirements.md` is unchanged and nothing is recorded in the run record

#### Scenario: The run record cannot be written
- **WHEN** an answer is recorded with `--close` while the header of `requirements.md` is `result=pending` and the run record cannot be written
- **THEN** the step fails with a non-zero exit, `requirements.md` is byte for byte what it was before the step (its header still `result=pending`), no answer is in the run record, and the run still asks for the grill

#### Scenario: The run record and the restoring write both fail
- **WHEN** an answer is recorded with `--close` while the header of `requirements.md` is `result=pending`, the run record cannot be written and writing the old header back fails too
- **THEN** the step fails with the error of the run record write, not that of the restoring write, and the header of `requirements.md` stays `result=passed`

#### Scenario: The flag with another gate
- **WHEN** `--close` is given with `--gate approval` or `--gate retro`
- **THEN** the step fails as a usage error, nothing is written, and the usage line names `--close`
