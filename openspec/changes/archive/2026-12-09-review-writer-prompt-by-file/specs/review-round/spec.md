<!-- devkit-stage specs result=passed attempt=1 commit=bf5e3931065c05810f901f8e8a93a75a8cb9bf7c -->
# Spec Delta

## ADDED Requirements

### Requirement: On the agents path each job's prompt is also a file
`review-round.mjs stage1` and `review-round.mjs outcomes`, given `answerDir`, an absolute folder, SHALL write each
job's printed `prompt` to a file, byte for byte, and give its path as the job's `promptFile`:
`<answerDir>/<reviewer>.stage1.prompt.md` for `stage1`, `<answerDir>/<reviewer>.stage3.prompt.md` for `outcomes`.
The folder SHALL be created when missing.

#### Scenario: Stage 1 with an answer folder
- **WHEN** `review-round.mjs stage1` runs with `args` and `answerDir: "/tmp/round"`, a folder that does not exist, for a bench of two reviewers
- **THEN** each job holds `promptFile: "/tmp/round/<reviewer>.stage1.prompt.md"`, and that file's bytes equal the job's `prompt`, answer-file line included

#### Scenario: Stage 3 with an answer folder
- **WHEN** `review-round.mjs outcomes` runs with `args`, `stage1Files`, `votes` and `answerDir: "/tmp/round"` for a bench of two reviewers
- **THEN** each entry of `jobs` holds `promptFile: "/tmp/round/<reviewer>.stage3.prompt.md"`, that file's bytes equal the entry's `prompt`, and `outcomes`, `failed`, `verifiersFailed` and every other key of `jobs` equal the output of the same call without `answerDir`

### Requirement: Without an answer folder no prompt file is written
Without `answerDir`, `review-round.mjs stage1` and `review-round.mjs outcomes` SHALL write no file and give no
`promptFile`; their output SHALL be the one they gave before this change. A relative, empty or non-text
`answerDir` SHALL be an input error on both, refused before any file is read or written.

#### Scenario: No answer folder
- **WHEN** `review-round.mjs stage1` or `review-round.mjs outcomes` runs without `answerDir`
- **THEN** no job holds `promptFile` and the command writes no file

#### Scenario: A relative answer folder on outcomes
- **WHEN** `review-round.mjs outcomes` runs with `answerDir: "answers"`
- **THEN** it exits 3, stderr starts with `review input invalid: answerDir must be an absolute folder`, and no folder `answers` is created

### Requirement: The review skill hands each agent its prompt file
On the `agents` path the `review-change` skill SHALL pass the round's `answerDir` to `stage1` and to `outcomes`,
and SHALL send each stage-1 reviewer and each stage-3 writer an `Agent` call whose prompt names the job's
`promptFile` and tells the agent to read it and follow it exactly, never the printed prompt pasted or retyped.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its first and third `agents` steps name `promptFile` and `Read this file and follow it exactly`, and its third step names `answerDir`

#### Scenario: The flow page
- **WHEN** the line on the `agents` path in `docs/openspec-flow.md` is read
- **THEN** it names `promptFile` beside `answerDir`, `answerFile` and `stage1Files`
