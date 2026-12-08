<!-- devkit-stage specs result=passed attempt=1 commit=bec7b9be0d4e4adb79475433ad0068507f2f0211 -->
# Spec Delta

## ADDED Requirements

### Requirement: The train's own-commit rule accepts the Number item the join wrote
In a train commit, the record a boarded change's join numbered SHALL be judged as if its header item
`- Number: <NNNN>, given by the delivery train at the join of change <id>`, with no suffix or
` (train <n>)` of this train, held the `- Number: none` item of its unnumbered form, `<NNNN>` being the
record's number and `<id>` a boarded change. Any other item text SHALL fail as before. A change's own
pull request check SHALL judge its commits as before.

#### Scenario: A join that numbers an ADR and writes its item
- **WHEN** a join of train 4 renames `docs/adr/alpha.md`, whose header holds a three-line `- Number: none; ...` item, to `docs/adr/0027-alpha.md` holding `- Number: 0027, given by the delivery train at the join of change alpha`, `alpha` being boarded
- **THEN** the train's own-commit rule passes for `docs/adr/0027-alpha.md`, and so does the same join with ` (train 4)` at the end of the item

#### Scenario: The written item beside a rewritten citation in the record
- **WHEN** the same join also rewrites, on another line of the record, a citation of a record numbered before it
- **THEN** the train's own-commit rule passes for `docs/adr/0027-alpha.md`

#### Scenario: An item that is not the join's
- **WHEN** the item reads `- Number: 0026, given by ...` for the record numbered 0027, or names a change the train does not board, or ends ` (train 5)` on train 4, or the unnumbered form held no `- Number: none` item
- **THEN** the check fails naming the join commit and `docs/adr/0027-alpha.md`

#### Scenario: A change's own pull request
- **WHEN** a commit on a change's own branch renames its record and writes the same item
- **THEN** that commit is judged as it was before this rule
