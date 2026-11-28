<!-- devkit-stage specs result=passed attempt=1 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Spec Delta

## ADDED Requirements

### Requirement: On the agents path each reviewer is given a stage-1 answer file
`review-round.mjs stage1` given `answerDir`, an absolute folder, SHALL give each job an `answerFile`,
`<answerDir>/<reviewer>.json`. Its prompt SHALL ask the reviewer to write its stage-1 object there as JSON. Without
`answerDir` the jobs SHALL be as before. A relative or empty `answerDir` SHALL be an input error. The Workflow
script's prompts SHALL not change.

#### Scenario: Stage 1 with an answer folder
- **WHEN** `review-round.mjs stage1` runs with `args` and `answerDir: "/tmp/round"` for a bench of two reviewers
- **THEN** each job holds `answerFile: "/tmp/round/<reviewer>.json"` and its prompt names that file

#### Scenario: Stage 1 without an answer folder
- **WHEN** `review-round.mjs stage1` runs with `args` alone
- **THEN** its jobs and prompts are the ones it gave before this change

#### Scenario: A relative answer folder
- **WHEN** `review-round.mjs stage1` runs with `answerDir: "round"`
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: The Workflow script
- **WHEN** the Workflow script builds its stage-1 prompts
- **THEN** no prompt names an answer file

### Requirement: The verify and outcomes commands read the stage-1 answers from files
`verify` and `outcomes` given `stage1Files`, an object from reviewer to absolute path, SHALL read each reviewer's
stage-1 answer from its file, as JSON or as a text whose last fenced `json` block holds it. They SHALL give the same
jobs, `failed`, outcomes and writer jobs as the same answers passed in `stage1`. A missing, unreadable or unparseable
file SHALL be `review stage failed: <reviewer> review`. Passing both inputs SHALL be an input error.

#### Scenario: The same answers from files and inline
- **WHEN** `verify` and `outcomes` run once with `stage1` holding two answers and once with `stage1Files` naming files that hold the same answers
- **THEN** both runs give the same output

#### Scenario: A reviewer that left no file
- **WHEN** `verify` runs with `stage1Files` naming a path that does not exist for one reviewer
- **THEN** that reviewer is in `failed` as `review stage failed: <reviewer> review` and no job names it

#### Scenario: A file that does not parse
- **WHEN** a reviewer's file holds text that is neither JSON nor a text with a fenced `json` block
- **THEN** that reviewer is in `failed` the same way

#### Scenario: Both inputs
- **WHEN** `verify` runs with both `stage1` and `stage1Files`
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: A relative path
- **WHEN** `stage1Files` maps a reviewer to `answers/cq.json`
- **THEN** it exits 3 and stderr starts with `review input invalid:`
