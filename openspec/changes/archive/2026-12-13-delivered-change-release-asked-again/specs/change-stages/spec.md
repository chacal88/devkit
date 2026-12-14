<!-- devkit-stage specs result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The short script's approval records the plan and no readiness
An approval of a `devkit-lite` change whose flow declares an approval stage SHALL hold
`- Status: APPROVED`, `- Plan:` with the plan's digest, `- Release note:` with the note's hash when the
change carries a note, the date and the owner's words, and no `- Readiness:` line. It SHALL be current
exactly when its status, plan digest and note hash match the change now. The lines `accept-decisions`
appends (`- Approved by:`, `- Left proposed:`) SHALL leave it current.

#### Scenario: The record step writes it
- **WHEN** `change-loop.mjs record-approval` runs on a `devkit-lite` change on flow version 3 that has no `readiness.md`
- **THEN** it writes `approval.md` with the stage header, `- Status: APPROVED`, `- Plan:`, the date and the owner's words, and no `- Readiness:` line, and refuses nothing for the missing `readiness.md`

#### Scenario: A full-script approval is read as before
- **WHEN** the approval reader is called on a change without saying the flow has no readiness stage
- **THEN** its result has the same keys and values as before this rule

#### Scenario: The acceptance of the records
- **WHEN** `change-loop.mjs accept-decisions --approved-by owner` runs on a `devkit-lite` change on flow version 3 whose current approval records the plan's digest
- **THEN** the approval is read as current and the records are accepted, as on the full script, and the approval is still current after the line the command appends
