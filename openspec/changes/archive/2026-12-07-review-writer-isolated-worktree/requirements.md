<!-- devkit-stage requirements result=passed attempt=1 commit=5a03b62ec4ecb08490543c3675b1536dc015cb0a -->
# Requirements

## Request

> review-writer-isolated-worktree (after: push-after-refused-commit) — found by push-after-refused-commit (2026-12-06): on a session isolated in an app-made worktree, the Write tool of the stage-3 verdict writers is refused for the change's worktree and the files land in the session's own worktree. The plan of that change decides the fix.

## Assumptions

Answered from the files on the coordinator's delegation (no owner question); sources in brackets.

- The stage-3 writer prompt is built in one place, `writerPrompt` in `plugins/core/skills/review-change/scripts/review-round.workflow.js`, re-exported by `review-round.mjs`; the `workflow` and the `agents` paths both use it, so one edit covers both paths. [code]
- The reviewer agents already have Bash (`plugins/core/agents/*-reviewer.md`), so a shell heredoc is a route that needs no new tool. [code]
- The route is written into the writer prompt itself, because the prompt is the only text every stage-3 writer is certain to read; the caller's `args.preamble` is optional and a caller without it left a writer refused (project-archive-rewrite-links, 2026-12-04). [memory of earlier runs, `SKILL.md` line 75]
- The verdict file keeps its one path, `<changeDir>/<verdictDir|reviews>/<reviewer>.md`; the writer never writes it anywhere else, and `check-file` still checks the file at that path. [`writerPrompt`, `SKILL.md` line 180]
- The stage-1 answer file is not in scope: it lives outside the change's worktree (`answerDir`) and its Write is not the refused one. [`review-round.mjs` `answerLine`]
- No ADR is needed: the change adds a sentence to a prompt and a test; it sets no decision of ADR 0016 (stage roles write their own files), which it keeps. [ADR 0016]

## Acceptance criteria

- AC-1: the prompt `writerPrompt` returns for any outcome says, after the target path, that when the Write tool refuses that path the writer writes the same file, with the same content, through a Bash quoted heredoc to that same path, and never to another folder.
- AC-2: the sentence is the same on the `workflow` path and on the `agents` path (the `jobs` of `review-round.mjs outcomes` carry it), whether or not `args.preamble` is set.
- AC-3: the prompt's other lines (verdict line, `Commit:` line, findings, `### Summary` last) are unchanged, so `check-file` still passes on a file written either way.
- AC-4: a test in `plugins/core/skills/review-change/scripts/review-round.test.mjs` goes red without the sentence and green with it, for both paths.
- AC-5: the catalog, the generated CompozyOS agents and `python3 scripts/check.py` stay green.

## Out of scope

- The Write tool's own refusal, the app's worktree isolation and the stage agents other than the stage-3 writers.
- The reviewers of stage 1 and the verifiers (they write no file).
- Any change to ADR 0016 or other accepted ADRs.
