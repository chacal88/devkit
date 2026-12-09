<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of kit-manifest-agent-digests-2 (2026-12-08): the review-change round on the agents path needs about ten hand-built input files (the verify, outcomes, check-file and consolidate inputs and the stage-3 writer prompts); a script of the skill writes them from the stage-1 answer files, so the agents path stops needing hand-built JSON.

## Classification

domain=process type=feature flags=[contract] (a new subcommand of the review skill's script; confirmed by the request)

## Assumptions

- The hand-built inputs of the `agents` path today (from `plugins/core/skills/review-change/SKILL.md` and a real round, `openspec/changes/archive/*/reviews/`): `tree` `{ root }`; `verify` `{ args, stage1Files }`; `outcomes` `{ args, stage1Files, votes }`; one `check-file` `{ file, outcome }` per reviewer; `consolidate` `{ args, outcomes, failed, notes }`; and the stage-3 writer prompts (written by the sibling change `review-writer-prompt-by-file`, not here). `args` and the verifiers' `votes` stay the session's own input.
- The one new subcommand is `inputs` of `plugins/core/skills/review-change/scripts/review-round.mjs`: `node review-round.mjs inputs --input <json>` with `{ stage, args, answerDir, votes? }`, `answerDir` an absolute folder holding the stage-1 answers as `<reviewer>.json` (the files `stage1` already names). It writes under `<answerDir>/inputs/` and prints `{ files: { <name>: <absolute path> } }`.
- `stage: "verify"` writes `verify.json` = `{ args, stage1Files }` with `stage1Files` keyed by every bench reviewer to its answer file.
- `stage: "outcomes"` writes `outcomes.json` = `{ args, stage1Files, votes }` (`votes` as given, `{}` when absent).
- `stage: "finish"` runs the same computation as `outcomes` on those inputs, then writes `check-file-<reviewer>.json` = `{ file, outcome }` per passed reviewer (`file` = `<args.changeDir>/<verdictDir or reviews>/<reviewer>.md`) and `consolidate.json` = `{ args, outcomes, failed, notes: [] }`.
- Each written file equals what the session builds by hand today, so the existing `verify`, `outcomes`, `check-file` and `consolidate` commands accept it unchanged and stay as they are. An invalid `stage` or a relative `answerDir` is refused with exit 3 and writes nothing. A missing answer file is not refused (coordinator's decision, 2026-12-09): `inputs` mirrors `verify` and `outcomes`, keeps that reviewer in `stage1Files` so those commands count it as a failed review, and prints one warning line on stderr naming the reviewer.
- `SKILL.md`'s agents path names `inputs` for these files in place of "inputs are JSON files ... build".

## Acceptance criteria

- AC-1 `inputs-verify-file`: `inputs` with `stage: "verify"` writes `inputs/verify.json` and the `verify` command run on it gives the same output as on the hand-built input.
- AC-2 `inputs-outcomes-file`: `stage: "outcomes"` writes `inputs/outcomes.json`, and `outcomes` run on it gives the same output as on the hand-built input, `votes` as given or `{}`.
- AC-3 `inputs-check-file-files`: `stage: "finish"` writes one `inputs/check-file-<reviewer>.json` per passed reviewer, and `check-file` run on it accepts a verdict file the writer wrote and refuses a mismatching one.
- AC-4 `inputs-consolidate-file`: `stage: "finish"` writes `inputs/consolidate.json`, and `consolidate` run on it gives the same text as on the hand-built input.
- AC-5 `inputs-refusals`: an unknown `stage` and a relative `answerDir` are each refused with exit 3 and no file written.
- AC-6 `skill-names-inputs`: `SKILL.md` names `inputs` and its three stages on the agents path, and the tests that pin its text stay green.
- AC-7 `inputs-mirrors-missing-answer`: with one bench reviewer's answer file absent, `inputs` exits 0, writes each file as the hand-built input would (that reviewer kept, so the existing command run on the written file gives the same output as on the hand-built input, the reviewer in `failed`), and prints one warning line on stderr naming the reviewer.

## Out of scope

- `args`, the verifiers' `votes`, the writer prompts (change `review-writer-prompt-by-file`), the Workflow path, the CompozyOS `devkit-review` loop.
