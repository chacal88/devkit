<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of train-head-signal-window-and-own-folder-tests (2026-12-08): on the `agents` path of `review-change` the stage-3 writer prompts printed by `review-round.mjs outcomes` are copied by hand into the `Agent` calls, and a retyped word reached a verdict file that `check-file` accepted; the `stage1` and `outcomes` commands also write each job's prompt to a file under the answer folder and the skill tells the session to hand the writer that path. Test: in `plugins/core/skills/review-change/scripts/review-round.test.mjs`, the files hold exactly the printed prompts.

## Classification

domain=process type=feature flags=[] (confirmed by the request: a skill script and its SKILL.md)

## Assumptions

- The two commands are `stage1Command` and `outcomesCommand` in `plugins/core/skills/review-change/scripts/review-round.mjs`; `writeJobs` and `reviewerPrompt` in `review-round.workflow.js` build the prompts and stay unchanged. (answered by the code)
- `stage1` already takes `answerDir`; `outcomes` takes the same optional `answerDir` (input `{ args, stage1Files, votes, answerDir }`), an absolute folder, refused with `review input invalid: answerDir must be an absolute folder` as `stage1` does.
- With `answerDir`, each job of `stage1` gains `promptFile` = `<answerDir>/<reviewer>.stage1.prompt.md`, and each job of `outcomes` gains `promptFile` = `<answerDir>/<reviewer>.stage3.prompt.md`. The file holds exactly the job's printed `prompt` (for `stage1` the prompt with its answer-file line), byte for byte; the folder is created when missing. Without `answerDir` the output and the disk are unchanged.
- The `verify` jobs (finding verifiers) get no file here; the next roadmap line, `review-round-agents-path-input-helper`, covers the rest of the agents path.
- `SKILL.md`, in the `agents` path, tells the session to hand each writer (and each stage-1 reviewer) the `promptFile` path in the `Agent` call's prompt ("read this file and follow it exactly") instead of pasting the printed prompt, and to pass `answerDir` to `outcomes` too.

## Acceptance criteria

- AC-1 `stage1-prompt-files`: `review-round.mjs stage1` with `answerDir` writes one file per job whose content equals that job's printed `prompt` exactly, and prints its path as `promptFile`.
- AC-2 `outcomes-prompt-files`: `review-round.mjs outcomes` with `answerDir` writes one file per stage-3 job whose content equals that job's printed `prompt` exactly, and prints its path as `promptFile`.
- AC-3 `no-answerdir-unchanged`: without `answerDir`, neither command writes a file or adds `promptFile`; a relative `answerDir` on `outcomes` is refused with exit 3.
- AC-4 `skill-names-the-path`: `SKILL.md` tells the session to hand the writer the `promptFile` path on the agents path, and the review-change skill tests that pin its text stay green.

## Out of scope

- Prompts of the `verify` jobs, the other hand-built inputs (verify, outcomes, check-file, consolidate JSON), and the Workflow path (it never copies a prompt by hand).
