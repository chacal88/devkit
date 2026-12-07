<!-- devkit-stage proposal result=passed attempt=1 commit=5a03b62ec4ecb08490543c3675b1536dc015cb0a -->
# Proposal

Change: `review-writer-isolated-worktree` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line found by the retro of
`push-after-refused-commit`, item 5 of `openspec/changes/archive/2026-12-06-push-after-refused-commit/retro.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to
H-4). Plan base: the branch at `5a03b62e`, cut from `origin/main` at `1faf5682` (train 80); the local
`origin/main` ref now reads `ea12f76e` (train-head-selection-nits), which touches none of this change's files.

## Why

On a session isolated in an app-made worktree, the Write tool refuses the change's worktree to the stage-3
verdict writers of `review-change`, and in the review of `push-after-refused-commit` four of six verdict
files landed in the session's own worktree and had to be moved by hand (its `review.md`). The writer prompt
names only the target path, so a refused writer has no route that keeps the file at that path; the caller's
optional `args.preamble` is the only place a route was ever given, and a caller without it left a writer
refused (project-archive-rewrite-links, 2026-12-04).

## What Changes

- `writerPrompt` in `plugins/core/skills/review-change/scripts/review-round.workflow.js` (inside the rules
  section that `review-round.mjs` loads, so one edit reaches both paths) gains one line, right after the
  `Write your verdict file <path>, overwriting it, and write nothing else.` line: when the Write tool refuses
  that path, the writer writes the same file, with the same content, through the Bash tool as one quoted
  heredoc to that same path, and never to another folder. The exact text is H-2 of [tasks.md](tasks.md).
- Two tests in `plugins/core/skills/review-change/scripts/review-round.test.mjs`: the prompt's line for
  every kind of outcome, and the two paths with and without a preamble.
- Nothing else changes: `writeJobs`, `review-round.mjs outcomes`, the Workflow script's write stage, the
  CompozyOS `devkit-review` loop, `check-file`, the reviewer agents, `SKILL.md` and `scripts/test-map.json`
  keep their text (H-1, H-4).

Non-goals: the Write tool's own refusal and the app's worktree isolation; the stage-1 answer file and its
`answerLine` (written outside the change's worktree, not the refused write); the verifiers and the stage-1
reviewers (they write no verdict file); any ADR. No ADR is needed: the change adds one instruction to a
prompt and its tests, and every decision it touches stays as recorded. ADR 0008 decision 4 keeps "each
`reviews/<reviewer>.md` is written by that reviewer's agent type, verifiers write nothing, the session writes
only `review.md`, and ... the hooks' writer rules stay as they are": the heredoc is run by the same
reviewer agent, to the same path, and the guard judges a shell write by the same writer rule as an edit
tool's ("Writing it through the shell is gated the same way", `plugins/openspec/hooks/guard.mjs`). ADR 0016's
title, "Stage roles write their own files", is kept on the writer's side: the role still writes
its own file, only the tool differs.

## Acceptance criteria

- AC-1: the prompt `writerPrompt` returns for any outcome says, after the target path, that when the Write tool refuses that path the writer writes the same file, with the same content, through a Bash quoted heredoc to that same path, and never to another folder.
- AC-2: the sentence is the same on the `workflow` path and on the `agents` path (the `jobs` of `review-round.mjs outcomes` carry it), whether or not `args.preamble` is set.
- AC-3: the prompt's other lines (verdict line, `Commit:` line, findings, `### Summary` last) are unchanged, so `check-file` still passes on a file written either way.
- AC-4: a test in `plugins/core/skills/review-change/scripts/review-round.test.mjs` goes red without the sentence and green with it, for both paths.
- AC-5: the catalog, the generated CompozyOS agents and `python3 scripts/check.py` stay green.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-round`: one ADDED requirement, the writer prompt names the shell route to the same path when the
  Write tool refuses it ([specs/review-round/spec.md](specs/review-round/spec.md)). No existing requirement's
  text changes; "The prompt names no second header line" still holds, because the new line names neither
  `Verdict:` nor `Commit:`.

## Impact

- Surfaces: `plugins/core` only. `plugins/core/skills/review-change/scripts/review-round.workflow.js`
  (`writerPrompt`, shared by the Workflow script's write stage, by `writeJobs`, and so by
  `review-round.mjs outcomes` on the `agents` path and by the CompozyOS `devkit-review` loop through
  `.compozy/bin/devkit-kit review-round`) and its test file. No agent, skill text, schema, manifest or
  generated file changes, so the catalog and the CompozyOS agents stay as they are (AC-5).
- Tests: no file is added or moved, so `scripts/test-map.json` is not edited; its `files` entry for
  `review-round.workflow.js` already lists `review-round.test.mjs`, and it has no `direct` entry.
- Dependencies: `push-after-refused-commit` (archived 2026-12-06), whose retro found the refusal;
  `review-writer-text` and `review-writer-prompt` (archived), which shaped the prompt's other lines.
  Decisions cited: ADR 0008 (reviews as a workflow, decision 4), ADR 0016 (stage roles write their own
  files), ADR 0034 (the release note), ADR 0036 and ADR 0037 (the selective gate), ADR 0041 (the fake git
  by default).
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3
scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green, saved
under `proof/`; the real run of task 1.4 recorded in `proof/real-run.md`; `openspec validate
review-writer-isolated-worktree --type change --strict` passes.
