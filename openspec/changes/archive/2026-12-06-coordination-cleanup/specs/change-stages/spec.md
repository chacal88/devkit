<!-- devkit-stage specs result=passed attempt=2 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Spec Delta

## MODIFIED Requirements

### Requirement: Today's flow reads a change written with the header
A stage header SHALL change no step that `deliver-check`, the change loop's delivery row and the hooks
give for the same change: they ignore the header line.

#### Scenario: deliver-check gives the same step
- **WHEN** `deliver-check` runs over a change folder twice, once with and once without a stage header on every stage file
- **THEN** both runs give the same `next.step`

#### Scenario: The readiness gate is unchanged
- **WHEN** `readiness.md` starts with a stage header and says `- Status: NEEDS-REVISION`
- **THEN** a product code edit is still refused
