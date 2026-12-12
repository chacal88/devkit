<!-- devkit-stage specs result=passed attempt=2 commit=8e37d42c612ee0e5a87a08f0e51a3e63a32da69d -->
## MODIFIED Requirements

### Requirement: Each entry lists the stages that apply to the change
Each entry of the state command SHALL carry `stages`: the ids of the stages of the change's own flow
that apply to it, in the flow's order, or `null` when the change's flow is not read (an archived
change, a start with no folder, a change begun under the previous script, a change that ends blocked
as `marker-missing`). A stage applies unless the
stage walk reports it not applicable by a rule (a missing flag or setting, a skipped artifact, a point
already passed, a role not shipped). Every other field keeps its meaning.

#### Scenario: A change with the ui flag and no test settings
- **WHEN** `state --change feat` runs on a `devkit` change whose classification flags are `[ui, contract]` in a project that sets neither `tests.unit` nor `tests.e2e`
- **THEN** `stages` lists the 15 ids from `open` to `retro` in the flow's order, without `unit-tests` and `e2e-tests`

#### Scenario: A condition that does not hold
- **WHEN** the change has no `ui` flag and no `mockup.md`, or the project sets `tests.unit`
- **THEN** `mockup` is not listed in the first case, and `unit-tests` is listed in the second

#### Scenario: The list follows the change
- **WHEN** the same change, with no `mockup.md`, is read before and after its classification line gains the `ui` flag
- **THEN** `mockup` is missing from the first `stages` and listed in the second

#### Scenario: A stage its own file declares not applicable
- **WHEN** the change's `decisions.md` header says `result=not-applicable`
- **THEN** `decisions` is still listed

#### Scenario: No flow read
- **WHEN** the entry is an archived change, a start the run file names with no folder, a change begun under the previous script, or a change that ends blocked as `marker-missing`
- **THEN** its `stages` is `null`

#### Scenario: The other fields and next are unchanged
- **WHEN** the same change is read before and after this field exists
- **THEN** every other field of the entry holds the same value, and the action `next` prints has no `stages` field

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
- **WHEN** the entry is an archived change, a start the run file names with no folder, a change begun under the previous script, or a change that ends blocked as `marker-missing`
- **THEN** its `stageResults` is `null`, as its `stages` is

#### Scenario: The listing
- **WHEN** the state command runs without `--change` over changes that each have a flow
- **THEN** each listed entry carries `stageResults` and equals the one entry `state --change <id>` prints for its id with the same flags

#### Scenario: next and the board are unchanged
- **WHEN** `next --change feat` runs, and `roadmap-loop.mjs status --board` prints a board with `feat` in progress on this clone
- **THEN** neither the action nor the row's state entry holds a `stageResults` key, and both print what they printed before this requirement, byte for byte
