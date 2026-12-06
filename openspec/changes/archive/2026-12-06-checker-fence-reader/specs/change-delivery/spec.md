<!-- devkit-stage specs result=passed attempt=1 commit=499c8ab2f0ba32ba7a1af7fc25d37eda250b489f -->
# Spec Delta

## REMOVED Requirements

### Requirement: The delivery checker does not count a checkbox inside a fenced block
**Reason**: Its fence rule (any indentation, any long enough run closes, an unclosed fence hides nothing) is replaced by CommonMark's; OpenSpec refuses a modified block that drops the two scenarios of the old unclosed reading.
**Migration**: The requirement below keeps the first five scenarios word for word and states the new rule; a `tasks.md` with an unclosed fence closes it, or every line after it is inside it.

## ADDED Requirements

### Requirement: The delivery checker reads fenced blocks of tasks.md as CommonMark does
A checkbox line inside a fenced block of `tasks.md` SHALL NOT count as a task or as a gate for the
delivery checker, in the change's worktree and in the `tasks.md` it reads from the default branch. As
in CommonMark, a fence opens on a line of 0 to 3 spaces and three or more backticks or tildes (no
backtick after a backtick run), closes on a line of 0 to 3 spaces and a run of that character at least
as long with only spaces or tabs after it, and with no such line runs to the end of the text.

#### Scenario: An unticked example in a fence
- **WHEN** every task of `tasks.md` is ticked and an unticked checkbox line sits inside a block fenced with three backticks
- **THEN** `deliver-check.mjs <id>` lists no unticked task in the tasks item and its next step is not `implement`

#### Scenario: A gate in a fence
- **WHEN** a fenced block of `tasks.md` holds the line `- [ ] 9.9 Gate: run it` with no backticked command
- **THEN** the tasks item is not blocked for a gate without a command, and no phase of the report has a gate `9.9`

#### Scenario: A tilde fence
- **WHEN** the unticked checkbox line sits inside a block fenced with `~~~~`
- **THEN** it is not counted either

#### Scenario: The tasks on the default branch
- **WHEN** the change's own pull request is merged and its `tasks.md` on the default branch has every task ticked except a checkbox line inside a fenced block
- **THEN** the change is delivered and `deliver-check.mjs <id>` answers the retro

#### Scenario: A checkbox after the fence closes
- **WHEN** an unticked checkbox line follows the closing fence line
- **THEN** it is counted as an unticked task

#### Scenario: An unclosed fence runs to the end
- **WHEN** a line of `tasks.md` opens a fence with three backticks and no line closes it before the end of the text
- **THEN** every line from that line to the end of the text is inside the fence, for the delivery checker and for the stage checker

#### Scenario: A task and a gate after an unclosed fence are not counted
- **WHEN** `- [x] 1.1 code` is followed by an unclosed fence opening line, then `- [ ] 1.2 more` and `` - [ ] 1.3 Gate: `node -e 0` green ``
- **THEN** the tasks item of `deliver-check.mjs <id>` lists no unticked task, phase 1 has no gate, and the stage checker counts neither `1.2` nor `1.3` as pending

#### Scenario: The next step after an unclosed fence
- **WHEN** the change's plan is approved and the `tasks.md` of the scenario above is its tasks file
- **THEN** the next step of `deliver-check.mjs <id>` is not `implement` and its reason does not name `1.2`

#### Scenario: A closing run followed by text does not close
- **WHEN** a fence opened by three backticks is followed by the line ```` ```js ````, then an unticked checkbox line, then a line of three backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A shorter closing run does not close
- **WHEN** a fence opened by four backticks is followed by a line of three backticks, then an unticked checkbox line, then a line of four backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A run of the other character does not close
- **WHEN** a fence opened by three backticks is followed by a line `~~~`, then an unticked checkbox line, then a line of three backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A closing run indented four spaces does not close
- **WHEN** a fence opened by three backticks is followed by a line of four spaces and three backticks, then an unticked checkbox line, then a line of three backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A longer run with up to three spaces closes
- **WHEN** a fence opened by three backticks is closed by a line of three spaces, five backticks and two trailing spaces, and an unticked checkbox line follows it
- **THEN** the checkbox line is counted as an unticked task

#### Scenario: An opening indented four spaces opens no fence
- **WHEN** a line of four spaces and three backticks is followed by an unticked checkbox line and no other fence line
- **THEN** the checkbox line is counted as an unticked task

#### Scenario: A backtick in a backtick fence's info string
- **WHEN** a line of three backticks followed by `` a`b `` is followed by an unticked checkbox line and no other fence line
- **THEN** that line opens no fence and the checkbox line is counted as an unticked task

#### Scenario: A backtick in a tilde fence's info string
- **WHEN** a line `~~~` followed by `` a`b `` is followed by an unticked checkbox line and a closing `~~~`
- **THEN** that line opens a fence and the checkbox line is not counted
