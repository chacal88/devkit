<!-- devkit-stage specs result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Spec Delta

## ADDED Requirements

### Requirement: The round writes review.md with its stage header
On both review paths, one command of the review script SHALL append the round's section to `review.md`
and leave line 1 as `<!-- devkit-stage review result=<r> attempt=<n> commit=<sha> -->`, where `<r>` is
`passed` on a PASS consensus and `failed` on FAIL, `<n>` the round and `<sha>` the reviewed head. Every
earlier section SHALL be kept, and an input the command cannot use SHALL write nothing.

#### Scenario: The first round passes
- **WHEN** round 1 of a change with no `review.md` consolidates to PASS at head `<sha>`
- **THEN** `review.md` starts with `<!-- devkit-stage review result=passed attempt=1 commit=<sha> -->` followed by the round's section, and the stage checker reads the review stage as passed at that commit

#### Scenario: A later round fails
- **WHEN** round 2 consolidates to FAIL and `review.md` holds round 1 under a header
- **THEN** line 1 becomes the header with `result=failed attempt=2` and the new head, and round 1's section is still in the file

#### Scenario: A file written without the header
- **WHEN** `review.md` holds sections and no stage header, or a malformed one, on line 1
- **THEN** the header is inserted or replaces that line, and no section is lost

#### Scenario: Both paths
- **WHEN** the round ran as a Workflow and its result carries the section text, or on the `agents` path from the consolidate command's text
- **THEN** the same command writes the file in the same form

#### Scenario: A bad input
- **WHEN** the consensus is neither PASS nor FAIL, the text is not a string, or the round's arguments are invalid
- **THEN** the command exits with the script's input error and writes nothing
