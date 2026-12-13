<!-- devkit-stage specs result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Spec Delta

## ADDED Requirements

### Requirement: A crash of the hand-off hook blocks the hand-off where devkit is adopted or adoption cannot be told
When the hook on the `Agent` tool fails on an error that its lock did not catch, a rejection
included, it SHALL exit 2 when the session's project opted in to devkit or asking that fails, and
exit 1 when the session's project clearly did not opt in, with one stderr line `devkit guard: <error
message>` and no stack trace. An error the lock catches itself SHALL still let the hand-off through,
and `DEVKIT_BYPASS=1` SHALL still let it run.

#### Scenario: A rejection in an opted-in folder
- **WHEN** the payload is the JSON `null` and the hook runs in the folder of a project whose `openspec/config.yaml` selects `devkit` or `devkit-lite`
- **THEN** the hook exits 2 and its stderr is one `devkit guard:` line

#### Scenario: Adoption that cannot be told
- **WHEN** the payload's `cwd` is the number 5, or the session's project has an `openspec/config.yaml` that is a folder
- **THEN** the hook exits 2 with one `devkit guard:` line

#### Scenario: A project that did not opt in
- **WHEN** the payload is the JSON `null` and the hook runs in a folder with no project root, or in a project whose `schema:` is `spec-driven`
- **THEN** the hook exits 1 with one `devkit guard:` line

#### Scenario: An error the lock catches
- **WHEN** the session's project opted in and the loop module the lock imports throws while it loads
- **THEN** the hand-off is allowed (exit 0)

#### Scenario: The bypass
- **WHEN** the hook runs with `DEVKIT_BYPASS=1` on a crashing payload
- **THEN** it exits 0 and prints nothing

### Requirement: A failure of the ask hook lets the question through
The hook on `AskUserQuestion` SHALL let the question through (exit 0) on any error of its own,
including a payload that is not an object or whose `cwd` is not a path; it blocks only by its own
refusal of a roadmap tick's or item's question.

#### Scenario: A payload that makes the hook fail
- **WHEN** the payload is the JSON `null`, or `{"cwd":5}`, in the folder of an opted-in project
- **THEN** the hook exits 0
