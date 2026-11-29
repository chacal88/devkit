<!-- devkit-stage specs result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Spec Delta

## MODIFIED Requirements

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
