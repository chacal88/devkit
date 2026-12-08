<!-- devkit-stage specs result=passed attempt=1 commit=bec7b9be0d4e4adb79475433ad0068507f2f0211 -->
# Spec Delta

## ADDED Requirements

### Requirement: A join that numbers an ADR states the number in the record's header
When a join numbers a boarded change's unnumbered ADR whose header holds an item starting
`- Number: none`, it SHALL replace that item and its continuation lines by the one line
`- Number: <NNNN>, given by the delivery train at the join of change <id>`, adding ` (train <n>)` only
when the checkout's branch is `train/<n>`. It SHALL leave any other header form, an item outside the
header block and every record it does not number as they are. The release step SHALL NOT write it.

#### Scenario: A one-line item
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` and its header holds `- Number: none; the delivery numbers it`
- **THEN** that line of `docs/adr/0027-alpha.md` reads `- Number: 0027, given by the delivery train at the join of change alpha` and every other line is what the numbering wrote before this rule

#### Scenario: An item with continuation lines
- **WHEN** the item starting `- Number: none;` runs over three lines, the next two indented by two spaces, and the next header item is `- Relies on: ...`
- **THEN** the three lines become the one written line and `- Relies on: ...` and the lines after it are unchanged

#### Scenario: A join on a train branch
- **WHEN** the join runs in a checkout whose branch is `train/7`
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 7)`

#### Scenario: A departure in a detached worktree
- **WHEN** a departure joins `alpha` in its detached scratch worktree, or the branch is named otherwise, or a CI variable names a `train/<n>` branch while the checkout's HEAD is detached
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha` with no train suffix

#### Scenario: Another Number form or none
- **WHEN** the header's item reads `- Number: the next free number on origin/main when drafted`, or the header holds no `Number:` item, or `- Number: none` stands only in the record's body
- **THEN** the record's text after the join is what the numbering wrote before this rule

#### Scenario: A record the join does not number
- **WHEN** the train's tip holds `docs/adr/0001-old.md` whose header holds `- Number: none; ...` and the joined change cites `ADR 0001`
- **THEN** `docs/adr/0001-old.md` is byte for byte the same after the join

#### Scenario: The release step
- **WHEN** the step `--assign` numbers `docs/adr/alpha.md`, whose header holds `- Number: none; ...`
- **THEN** the item of the numbered record is still `- Number: none; ...`

### Requirement: A record that holds the join's item is given back before it is numbered again
When a joined head holds a record the join numbered, with the item the join wrote, the join SHALL give
that record its original `- Number: none` item, read from the newest commit of the head, not on the
train, that holds the unnumbered record, before it numbers the record again. When no such commit holds
that record with that item, the join SHALL refuse, naming the record, and leave the tree as it was.

#### Scenario: A head joined again over a train that took the number
- **WHEN** a head holds `docs/adr/0027-alpha.md` with the item a join wrote, and the train's tip it is joined into already holds `docs/adr/0027-other.md`
- **THEN** the train holds `docs/adr/0028-alpha.md` whose item reads `- Number: 0028, given by the delivery train at the join of change alpha`, and no line names 0027 for `alpha`

#### Scenario: No original to give back
- **WHEN** the head holds `docs/adr/0027-alpha.md` with the item a join wrote and no commit of the head that is not on the train holds `docs/adr/alpha.md` with a `- Number: none` item
- **THEN** the join exits 2 with an error naming `docs/adr/0027-alpha.md`, and the train's branch and tree are as they were
