<!-- devkit-stage specs result=passed attempt=1 commit=a6e45625ffa8db6cf0ffba4df0222ab3c4c378d8 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The inputs command writes the check-file and consolidate inputs of a finished round
With `stage: "finish"`, `review-round.mjs inputs` SHALL compute the outcomes as `review-round.mjs outcomes` does on
the same answers and votes, writing no prompt file, then write `<answerDir>/inputs/check-file-<reviewer>.json`
holding `{ file, outcome }` for each reviewer with an outcome, `file` being the verdict path its writer prompt
names, and `<answerDir>/inputs/consolidate.json` holding `{ args, outcomes, failed, notes }`, `notes` as the call
gives it, `[]` when it gives none.

#### Scenario: The check-file inputs
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` for a bench whose two reviewers both left a usable answer
- **THEN** it writes one `check-file-<reviewer>.json` per reviewer, and `review-round.mjs check-file` run on it exits 0 for the verdict file the writer prompt asks for and exits 2 for a file with another `Verdict:` line

#### Scenario: A verdict folder of a resolution call
- **WHEN** `args.verdictDir` is `reviews/resolution`
- **THEN** each `check-file-<reviewer>.json` names `<args.changeDir>/reviews/resolution/<reviewer>.md`

#### Scenario: The consolidate input
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` for a bench where one reviewer's answer file does not parse
- **THEN** `consolidate.json` holds that reviewer in `failed`, no `check-file` file names it, and `review-round.mjs consolidate` run on it prints the text it prints on the same input built by hand

#### Scenario: The notes of the round
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes: ["Workflow result invalid: x", "Workflow lost: y"]`
- **THEN** it exits 0, `consolidate.json` holds `notes` equal to that list, and `review-round.mjs consolidate` run on it prints the lines `- Workflow result invalid: x` and `- Workflow lost: y`

#### Scenario: A round without notes
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and no `notes` key
- **THEN** `consolidate.json` holds `notes: []`

### Requirement: The review skill passes the files the inputs command writes
On the `agents` path the `review-change` skill SHALL run `review-round.mjs inputs` with `stage` `verify`, `outcomes`
and `finish` and pass the files it writes to `verify`, `outcomes`, `check-file` and `consolidate`, building by hand
only `args`, the `stage1` input, the verifiers' votes and the round's notes (the `notes` key of the `finish`
call). On the missing-answer warning it SHALL tell the session to redo that reviewer's stage 1 once if it
wants its verdict, else to run `inputs` as is.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its `agents` path names `review-round.mjs inputs`, the stages `verify`, `outcomes` and `finish`, and `review inputs warning:`

#### Scenario: The flow page
- **WHEN** the line on the `agents` path in `docs/openspec-flow.md` is read
- **THEN** it names `review-round.mjs inputs`

#### Scenario: The notes of the round in the skill text
- **WHEN** the line of `plugins/core/skills/review-change/SKILL.md` that runs `inputs` with `stage: "finish"` is read
- **THEN** it tells the session to pass the round's notes in the `notes` key of that call, and the skill no longer says that a note goes into the `notes` list of `consolidate.json`

## ADDED Requirements

### Requirement: The inputs command takes a round's notes at the finish stage only
`review-round.mjs inputs` SHALL exit 3 and write no file when its input holds a `notes` key, whatever its value,
with a `stage` other than `finish`, stderr starting `review input invalid: notes belong to stage finish`. With
`stage: "finish"` it SHALL exit 3 and write no file when `notes` is not a list of strings each holding a non-blank
character, stderr starting `review input invalid: notes must be a list of strings`.

#### Scenario: Notes at the verify stage
- **WHEN** `review-round.mjs inputs` runs with `stage: "verify"` and `notes: ["a note"]`
- **THEN** it exits 3, stderr starts with `review input invalid: notes belong to stage finish`, and no folder `inputs` is created

#### Scenario: Notes at the outcomes stage
- **WHEN** `review-round.mjs inputs` runs with `stage: "outcomes"`, votes and `notes: ["a note"]`
- **THEN** it exits 3, stderr starts with `review input invalid: notes belong to stage finish`, and no folder `inputs` is created

#### Scenario: Notes that are not a list
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes` a string, an object or `null`
- **THEN** it exits 3, stderr starts with `review input invalid: notes must be a list of strings`, and no folder `inputs` is created

#### Scenario: An empty or blank note
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes` holding `""`, a string of spaces or a tab
- **THEN** it exits 3, stderr starts with `review input invalid: notes must be a list of strings`, and no folder `inputs` is created

#### Scenario: A note that is not a string
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes` holding a number or `null` beside a string
- **THEN** it exits 3, stderr starts with `review input invalid: notes must be a list of strings`, and no folder `inputs` is created
