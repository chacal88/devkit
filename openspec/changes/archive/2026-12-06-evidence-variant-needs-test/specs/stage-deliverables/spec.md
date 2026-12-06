<!-- devkit-stage specs result=passed attempt=1 commit=b990aa09091017882717babecbb2a5b8cc4dafdf -->
# Spec Delta

## ADDED Requirements

### Requirement: The verifier proves each variant a criterion names on its own
Each alternative an acceptance criterion names (a change or an archive, a list of states, types or
sources) SHALL be a variant, a combination of two lists only when the criterion names it. The
verifier SHALL prove each variant with a test or a run that exercises it; reading code, a diff or an
agent's text SHALL prove no behaviour. For a criterion about a file's text, a command that checks
that variant's text SHALL count.

#### Scenario: One variant tested, the other left to reading
- **WHEN** a criterion names two variants, a test exercises one, and only reading covers the other though the environment could run it
- **THEN** the criterion's row in `evidence.md` ends with `fail:` naming the unproven variant, the outcome is `defect-found` and the evidence header says `result=failed`

#### Scenario: Every variant tested
- **WHEN** each variant the criterion names is exercised by a test or a run that passes
- **THEN** the criterion has one row whose proof cell names each variant with its proof and whose last cell starts with `pass`

#### Scenario: A variant the environment cannot produce
- **WHEN** one variant is tested and the other needs what the verifier may not use (a real deploy, a production host)
- **THEN** the row's last cell reads `no proof: <variant>: <reason>`, the outcome is `verified`, and that alone is not a failure

#### Scenario: A criterion about a file's text
- **WHEN** a criterion names variants of a file's text
- **THEN** a command that checks that variant's text in the file is accepted as that variant's proof

### Requirement: The verifier keeps one row per criterion with the worst result
The verifier SHALL write one row per acceptance criterion, whatever its variants: its proof cell
SHALL name each variant with its proof, and its last cell SHALL hold the worst result among them,
`fail` before `no proof` before `pass`, so that it starts with `pass` only when every variant is
proven.

#### Scenario: A failed and an unproducible variant together
- **WHEN** a criterion names three variants, one proven, one left to reading the environment could prove, one the environment cannot produce
- **THEN** the criterion has one row and its last cell starts with `fail:`

### Requirement: The plan names a proof for each variant a criterion names
The planner SHALL name in the plan's test table, for each variant an acceptance criterion names, the
test or the real run that covers it. One test SHALL serve several variants only when it asserts each.
A variant no test can cover SHALL take a real run or a named command, never reading the code.

#### Scenario: A criterion with two variants
- **WHEN** the planner plans a criterion that names two alternatives
- **THEN** the plan's test table names a test or a real run for each of the two, and none of them rests on reading the code

#### Scenario: One test for two variants
- **WHEN** the plan gives one test to two variants
- **THEN** that test's row says it asserts each of them
