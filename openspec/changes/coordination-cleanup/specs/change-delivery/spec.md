<!-- devkit-stage specs result=passed attempt=2 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Spec Delta

## REMOVED Requirements

### Requirement: Every reader of the plan approval checks the release note
**Reason**: it names the conductor's planning row as a reader, and its scenario "The conductor and the
acceptance of the records" asserts that row; the conductor's planning rows are removed with
`conduct-check.mjs` (ADR [coordination-cleanup]). OpenSpec cannot drop a scenario under MODIFIED, so
the requirement is replaced by "Every reader of the plan approval applies the release note" below.
**Migration**: none; the delivery checker and the loop's acceptance of the decision records keep the
rule, and the scenario "A folder outside a project's layout" is kept word for word.

## ADDED Requirements

### Requirement: Every reader of the plan approval applies the release note
Every reader of the plan approval (the delivery checker and the loop's acceptance of the decision
records) SHALL apply the release note's hash as the delivery checker does, the project's
`devkit.release_tag` read by the approval reader itself, so no caller can leave the note out. The
stage checker's test of a plan revised after the start is the one exception (the requirement "A plan
revised with its note after the start goes back to the readiness review").

#### Scenario: The acceptance of the records
- **WHEN** `release.md` changed after the approval and no task is ticked
- **THEN** the acceptance of the decision records is refused with the reason `release note changed after approval`

#### Scenario: A folder outside a project's layout
- **WHEN** the approval reader is given a change folder that is not under `openspec/changes/` or `openspec/changes/archive/` of a project
- **THEN** it reads no release setting and the approval it returns has no note keys
