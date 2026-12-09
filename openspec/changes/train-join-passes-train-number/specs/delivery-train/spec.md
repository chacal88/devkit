<!-- devkit-stage specs result=passed attempt=1 commit=a35bfd12e4d79b254c7763a0e2e4e41d52a2ff15 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A join that numbers an ADR states the number in the record's header
When a join numbers a boarded change's unnumbered ADR whose header holds an item starting
`- Number: none`, it SHALL replace that item and its continuation lines by the one line
`- Number: <NNNN>, given by the delivery train at the join of change <id>`, adding ` (train <n>)` when
the join is given the train's number `<n>`, and, when it is given none, only when the checkout's branch
is `train/<n>`. A given number SHALL win over the branch. A departure SHALL give each of its joins the
number of the train it builds; the simulated train head SHALL give none. A given number that is not
digits, or a number given to anything but a join, SHALL be refused as a usage error that writes nothing.
No environment variable SHALL be read for the number. The join SHALL leave any other header form, an
item outside the header block and every record it does not number as they are. The release step SHALL
NOT write it.

#### Scenario: A one-line item
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` and its header holds `- Number: none; the delivery numbers it`
- **THEN** that line of `docs/adr/0027-alpha.md` reads `- Number: 0027, given by the delivery train at the join of change alpha` and every other line is what the numbering wrote before this rule

#### Scenario: An item with continuation lines
- **WHEN** the item starting `- Number: none;` runs over three lines, the next two indented by two spaces, and the next header item is `- Relies on: ...`
- **THEN** the three lines become the one written line and `- Relies on: ...` and the lines after it are unchanged

#### Scenario: A departure in a detached worktree
- **WHEN** the departure of train 5 joins `alpha` in its detached scratch worktree
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 5)`
- **AND** the pull request check of `train/5` accepts that item as the train's own work

#### Scenario: A given number on a detached HEAD
- **WHEN** a join is given the number 12 in a checkout whose HEAD is detached
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 12)`

#### Scenario: A given number wins over the branch
- **WHEN** a join is given the number 12 in a checkout whose branch is `train/7`
- **THEN** the item ends ` (train 12)`

#### Scenario: A join on a train branch
- **WHEN** the join is given no number and runs in a checkout whose branch is `train/7`
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 7)`

#### Scenario: No number given and no train branch
- **WHEN** a join is given no number and its checkout's HEAD is detached, or its branch is named otherwise, or a CI variable names a `train/<n>` branch while the checkout's HEAD is detached
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha` with no train suffix

#### Scenario: The simulated train head
- **WHEN** the simulated train head of a change joins it and numbers its record
- **THEN** the item has no train suffix

#### Scenario: A number that is not digits
- **WHEN** a join is given `abc`, `7a`, `-1` or an empty value as the train's number, or is given a number while it is not a join
- **THEN** it exits with a usage error, writes nothing, and the checkout's branch and tree are as they were

#### Scenario: Another Number form or none
- **WHEN** the header's item reads `- Number: the next free number on origin/main when drafted`, or the header holds no `Number:` item, or `- Number: none` stands only in the record's body
- **THEN** the record's text after the join is what the numbering wrote before this rule

#### Scenario: A record the join does not number
- **WHEN** the train's tip holds `docs/adr/0001-old.md` whose header holds `- Number: none; ...` and the joined change cites `ADR 0001`
- **THEN** `docs/adr/0001-old.md` is byte for byte the same after the join

#### Scenario: The release step
- **WHEN** the step `--assign` numbers `docs/adr/alpha.md`, whose header holds `- Number: none; ...`
- **THEN** the item of the numbered record is still `- Number: none; ...`
