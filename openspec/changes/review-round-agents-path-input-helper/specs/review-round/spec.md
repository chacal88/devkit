<!-- devkit-stage specs result=passed attempt=1 commit=3f87ee7d45b0b933292c3f13a9fb80d31b18de5b -->
# Spec Delta

## ADDED Requirements

### Requirement: The inputs command writes the verify input from the answer folder
`review-round.mjs inputs` given `stage: "verify"`, `args` and `answerDir`, the round's absolute answer folder, SHALL
write `<answerDir>/inputs/verify.json` holding `{ args, stage1Files }`, `stage1Files` mapping every bench reviewer
to `<answerDir>/<reviewer>.json`, and SHALL print `{ files }`, each written file's name to its absolute path.

#### Scenario: The verify input
- **WHEN** `review-round.mjs inputs` runs with `stage: "verify"`, `args` for a bench of two reviewers and `answerDir: "/tmp/round"` holding both answer files
- **THEN** it prints `files.verify: "/tmp/round/inputs/verify.json"`, that file holds `args` and `stage1Files` mapping each reviewer to `/tmp/round/<reviewer>.json`, and `review-round.mjs verify` run on it prints what it prints on the same input built by hand

### Requirement: The inputs command writes the outcomes input from the answer folder
With `stage: "outcomes"`, `review-round.mjs inputs` SHALL write `<answerDir>/inputs/outcomes.json` holding
`{ args, stage1Files, votes, answerDir }`, `stage1Files` as for `verify`, `votes` as given or `{}` when absent, and
SHALL print its path in `files`.

#### Scenario: The outcomes input with votes
- **WHEN** `review-round.mjs inputs` runs with `stage: "outcomes"` and the verifiers' `votes`
- **THEN** `/tmp/round/inputs/outcomes.json` holds those `votes` and `answerDir: "/tmp/round"`, and `review-round.mjs outcomes` run on it prints what it prints on the same input built by hand

#### Scenario: The outcomes input without votes
- **WHEN** `review-round.mjs inputs` runs with `stage: "outcomes"` and no `votes`
- **THEN** `/tmp/round/inputs/outcomes.json` holds `votes: {}`, and `review-round.mjs outcomes` run on it prints what it prints on the same input built by hand

### Requirement: The inputs command writes the check-file and consolidate inputs of a finished round
With `stage: "finish"`, `review-round.mjs inputs` SHALL compute the outcomes as `review-round.mjs outcomes` does on
the same answers and votes, writing no prompt file, then write `<answerDir>/inputs/check-file-<reviewer>.json`
holding `{ file, outcome }` for each reviewer with an outcome, `file` being the verdict path its writer prompt
names, and `<answerDir>/inputs/consolidate.json` holding `{ args, outcomes, failed, notes: [] }`.

#### Scenario: The check-file inputs
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` for a bench whose two reviewers both left a usable answer
- **THEN** it writes one `check-file-<reviewer>.json` per reviewer, and `review-round.mjs check-file` run on it exits 0 for the verdict file the writer prompt asks for and exits 2 for a file with another `Verdict:` line

#### Scenario: A verdict folder of a resolution call
- **WHEN** `args.verdictDir` is `reviews/resolution`
- **THEN** each `check-file-<reviewer>.json` names `<args.changeDir>/reviews/resolution/<reviewer>.md`

#### Scenario: The consolidate input
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` for a bench where one reviewer's answer file does not parse
- **THEN** `consolidate.json` holds that reviewer in `failed`, no `check-file` file names it, and `review-round.mjs consolidate` run on it prints the text it prints on the same input built by hand

### Requirement: The inputs command refuses a bad call and writes nothing
`review-round.mjs inputs` SHALL exit 3 with `review input invalid:` and write no file when `stage` is not `verify`,
`outcomes` or `finish`, when `answerDir` is missing, relative or empty, or when `outcomes` would refuse the same
`args` or `votes`.

#### Scenario: An unknown stage
- **WHEN** `review-round.mjs inputs` runs with `stage: "write"`
- **THEN** it exits 3, stderr starts with `review input invalid: stage must be verify, outcomes or finish`, and no folder `inputs` is created

#### Scenario: A relative answer folder
- **WHEN** `review-round.mjs inputs` runs with `answerDir: "round"`
- **THEN** it exits 3, stderr starts with `review input invalid: answerDir must be an absolute folder`, and no folder `round` is created

### Requirement: The inputs command mirrors a missing answer file with a warning
When a bench reviewer's answer file does not exist, `review-round.mjs inputs` SHALL still write its files, keeping
that reviewer's path in `stage1Files`, so that `verify` and `outcomes` count it as a failed review as they do on
the hand-built input. It SHALL exit 0 and print one warning line on stderr naming that reviewer.

#### Scenario: A missing answer file
- **WHEN** `review-round.mjs inputs` runs with `stage: "verify"` for a bench of two reviewers and the answer folder holds one answer file
- **THEN** it exits 0, stderr holds one line starting `review inputs warning:` that names the other reviewer, `verify.json` maps both reviewers to their answer paths, and `review-round.mjs verify` run on it prints what it prints on the same input built by hand, that reviewer in `failed` as `review stage failed: <reviewer> review`

#### Scenario: A missing answer file at the end of the round
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and one bench reviewer's answer file absent
- **THEN** it exits 0 with the one warning line, writes no `check-file` file for that reviewer, and `consolidate.json` equals the hand-built input, that reviewer in `failed`

### Requirement: The review skill passes the files the inputs command writes
On the `agents` path the `review-change` skill SHALL run `review-round.mjs inputs` with `stage` `verify`, `outcomes`
and `finish` and pass the files it writes to `verify`, `outcomes`, `check-file` and `consolidate`, building by hand
only `args`, the `stage1` input and the verifiers' votes. On the missing-answer warning it SHALL tell the session
to redo that reviewer's stage 1 once if it wants its verdict, else to run `inputs` as is.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its `agents` path names `review-round.mjs inputs`, the stages `verify`, `outcomes` and `finish`, and `review inputs warning:`

#### Scenario: The flow page
- **WHEN** the line on the `agents` path in `docs/openspec-flow.md` is read
- **THEN** it names `review-round.mjs inputs`
