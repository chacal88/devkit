<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> review-round-verdict-path-one-source (after: review-round-agents-path-input-helper) — declared by the retro of review-round-agents-path-input-helper (2026-12-09): `verdictFileOf` in `review-round.mjs` copies the verdict path rule of the workflow's `writerPrompt`, held equal only by a test; both read one exported rule. Test: the parity test becomes a call of the same function, red when either reads its own literal.

## Classification

domain=process type=refactor flags=[] (no behaviour changes: the same verdict path is computed, from one place)

## Assumptions

- Today two places state the verdict path rule `<changeDir>/<verdictDir or reviews>/<reviewer>.md`: `verdictFileOf` in `plugins/core/skills/review-change/scripts/review-round.mjs` (used by `inputs` for the `file` of each `check-file-<reviewer>.json`) and the first line of `writerPrompt` in the rules section of `plugins/core/skills/review-change/scripts/review-round.workflow.js` (the file the writer is told to write). A test holds them equal; nothing else does.
- The one source is a function `verdictFileOf(args, reviewer)` defined once in the rules section of `review-round.workflow.js`, between the `rules: begin` and `rules: end` markers. Why there and not in a shared module beside the two files: the workflow file is run by the Workflow tool as one self-contained script (the rules section is pure: no module loading), so it cannot import from the script or from a new module; `review-round.mjs` already loads that section (`loadRules`) and re-exports each name of its `NAMES` list, so the rules section is the one place both readers can already reach and no new file, no new loader and no map entry is needed.
- `writerPrompt` calls `verdictFileOf(args, outcome.reviewer)` for the file it names; `review-round.mjs` adds `verdictFileOf` to `NAMES` and to its exported destructuring, deletes its own `const verdictFileOf`, and `inputsCommand` calls the exported one. The path it returns is byte for byte what both compute today.
- No behaviour changes: every prompt, every `check-file` input, every verdict path stays as it is today (with and without `verdictDir`).
- The test that pins both readers to the one function is by mutation: it loads the rules from a scratch copy of the workflow file in which `verdictFileOf` returns a marker path, and asserts that (a) `writerPrompt` from those rules names the marker, and (b) the `inputs` CLI, run from a scratch copy of `review-round.mjs` and `git-seam.mjs` placed beside that scratch workflow file, writes the marker as the `file` of `check-file-<reviewer>.json`. A reader that keeps its own literal ignores the marker, so its half is red. The existing P15 test (reviews/ with and without `verdictDir`) stays.

## Acceptance criteria

- AC-1 `one-exported-rule`: `verdictFileOf` is exported by `review-round.mjs` from the workflow's rules section, returns `<changeDir>/reviews/<reviewer>.md` without `verdictDir` and `<changeDir>/<verdictDir>/<reviewer>.md` with it, and `review-round.mjs` holds no `verdictFileOf` of its own.
- AC-2 `writer-reads-the-rule`: `writerPrompt` names the file the rule returns: with the rule replaced by a marker in a scratch copy of the workflow file, the prompt names the marker.
- AC-3 `inputs-reads-the-rule`: `inputs` at `finish` writes, as the `file` of each `check-file-<reviewer>.json`, what the rule returns: with the rule replaced by a marker in a scratch copy, the file holds the marker.
- AC-4 `no-behaviour-change`: the P15 test and the seven `inputs` tests of `review-round-agents-path-input-helper` and the five of `review-round-inputs-notes` pass unchanged.

## Out of scope

- The route line and the rest of `writerPrompt`, the rule for the answer file (`answerFileOf`), the `inputs` notes (landed), the Workflow path, the CompozyOS `devkit-review` loop.
