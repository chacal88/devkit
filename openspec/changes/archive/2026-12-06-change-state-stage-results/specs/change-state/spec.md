<!-- devkit-stage specs result=passed attempt=1 commit=a4b3617a89d92ce44f5ec5128d0c3bca288e0500 -->
# Spec Delta

## ADDED Requirements

### Requirement: Each entry carries the result of each stage it lists
Each entry of the state command SHALL carry `stageResults`: one object per id of `stages`, in the same
order, holding the stage's `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`,
`reasonCode` and `reason` as the stage checker reports them, with `title` and `reason` in the language
of `--lang`, or `null` wherever `stages` is `null`. `next`'s action and the JSON board's rows SHALL NOT
carry it.

#### Scenario: A change in the middle of its flow
- **WHEN** `state --change feat --lang en` runs on a change at its implementation stage
- **THEN** `stageResults` holds one object per id of `stages`, in the same order, and each object's `state`, `result` and `attempt` equal those of the same stage in `flow-check feat --json --lang en` run in the same checkout

#### Scenario: The fields of one stage
- **WHEN** the same command runs
- **THEN** each object has exactly the keys `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode` and `reason`, and its `title` and `reason` equal the `titleText` and `reasonText` of the same stage in `flow-check feat --json --lang en`

#### Scenario: The person's language
- **WHEN** the same command runs with `--lang pt-BR` and with `--lang en`
- **THEN** each `title` is the stage's title in that language and each `reason` is the stage checker's reason in that language, and every `state`, `result`, `attempt` and `reasonCode` is the same in both

#### Scenario: A stage its own file declares not applicable
- **WHEN** the change's `decisions.md` header says `result=not-applicable`
- **THEN** `decisions` is listed in `stages` and its object in `stageResults` has the state `not-applicable`

#### Scenario: No flow read
- **WHEN** the entry is an archived change, a start the run file names with no folder, or a change begun under the previous script
- **THEN** its `stageResults` is `null`, as its `stages` is

#### Scenario: The listing
- **WHEN** the state command runs without `--change` over changes that each have a flow
- **THEN** each listed entry carries `stageResults` and equals the one entry `state --change <id>` prints for its id with the same flags

#### Scenario: next and the board are unchanged
- **WHEN** `next --change feat` runs, and `roadmap-loop.mjs status --board` prints a board with `feat` in progress on this clone
- **THEN** neither the action nor the row's state entry holds a `stageResults` key, and both print what they printed before this requirement, byte for byte
