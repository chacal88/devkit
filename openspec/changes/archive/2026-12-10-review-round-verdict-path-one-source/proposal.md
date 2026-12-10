<!-- devkit-stage proposal result=passed attempt=1 commit=2d1be13e25285741e244daf9f1db8916bc50f548 -->
# Proposal

Change: `review-round-verdict-path-one-source` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, declared by the
retro of `review-round-agents-path-input-helper`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`:
the how is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the branch at `2d1be13e`, cut from `origin/main` at
`b16e4f2d` (train 116), which already holds the sibling `review-round-inputs-notes`.

## Why

The verdict path `<changeDir>/<verdictDir or reviews>/<reviewer>.md` is written twice: in `writerPrompt`, in the
rules section of `plugins/core/skills/review-change/scripts/review-round.workflow.js` (the file the stage-3 writer
is told to write), and in `verdictFileOf` of `plugins/core/skills/review-change/scripts/review-round.mjs` (the
`file` of each `check-file-<reviewer>.json` that `inputs` writes at `finish`). Only a test keeps the two equal; an
edit of one copy that misses the other makes `check-file` read a file the writer never wrote. ADR 0008 states
that both paths of the round read their rules from the script's one rules section; this rule is the one that
still lives outside it.

## What Changes

- `review-round.workflow.js`, rules section: one new function `verdictFileOf(args, reviewer)`, returning
  `args.changeDir + '/' + (args.verdictDir || 'reviews') + '/' + reviewer + '.md'`, the expression `writerPrompt`
  computes today; `writerPrompt` calls it for the file it names.
- `review-round.mjs`: `verdictFileOf` joins the `NAMES` list and the exported destructuring of `loadRules()`;
  its own `const verdictFileOf` and the comment above it are deleted; `inputsCommand` keeps its call, which now
  reaches the exported rule.
- `review-round.test.mjs` gains three tests: the exported rule (with and without `verdictDir`, no copy left in
  `review-round.mjs`), and one mutation test per reader, each run on a scratch copy of the workflow file whose
  `verdictFileOf` returns a marker path: the writer prompt built from those rules names the marker, and the
  `inputs` CLI run from a scratch copy of `review-round.mjs` and `git-seam.mjs` beside that file writes the marker
  as each `check-file` `file`.
- No behaviour changes: every prompt, every `check-file` input and every verdict path stays byte for byte as it is
  today, with and without `verdictDir`.

Non-goals: the route line and the rest of `writerPrompt`; `answerFileOf`, the answer-file rule; the `inputs`
notes (landed with `review-round-inputs-notes`); the Workflow path's own steps; the CompozyOS `devkit-review`
loop; `SKILL.md` and `docs/openspec-flow.md`, which name the verdict paths and stay true. No ADR: ADR 0008
already places the round's rules in the one rules section; this change moves one more rule there.

## Acceptance criteria

- AC-1 `one-exported-rule`: `verdictFileOf` is exported by `review-round.mjs` from the workflow's rules section, returns `<changeDir>/reviews/<reviewer>.md` without `verdictDir` and `<changeDir>/<verdictDir>/<reviewer>.md` with it, and `review-round.mjs` holds no `verdictFileOf` of its own.
- AC-2 `writer-reads-the-rule`: `writerPrompt` names the file the rule returns: with the rule replaced by a marker in a scratch copy of the workflow file, the prompt names the marker.
- AC-3 `inputs-reads-the-rule`: `inputs` at `finish` writes, as the `file` of each `check-file-<reviewer>.json`, what the rule returns: with the rule replaced by a marker in a scratch copy, the file holds the marker.
- AC-4 `no-behaviour-change`: the P15 test and the seven `inputs` tests of `review-round-agents-path-input-helper` and the five of `review-round-inputs-notes` pass unchanged.

The four criteria are copied as `requirements.md` holds them (the template asks for one to three; the owner's
requirements settle four, and none is dropped).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. `openspec/specs/review-round/spec.md` already requires that each `check-file` input's `file` is "the
verdict path its writer prompt names" (requirement "The inputs command writes the check-file and consolidate
inputs of a finished round", with its resolution-folder scenario), and the writer-prompt requirements name the
same paths; none changes. Where the rule is computed is not observable behaviour, so the change writes no spec
delta and sets `skip_specs: true` in its `.openspec.yaml`, as the refactor `review-round-outcomes-empty-verbatim`
did.

## Impact

- Surfaces: `plugins/core` only: `review-round.workflow.js` (the new function and one line of `writerPrompt`),
  `review-round.mjs` (two list lines, the deleted copy), `review-round.test.mjs` (three tests and one helper).
  No agent, skill text, schema, doc page or generated file changes; `python3 scripts/gen-catalog.py --check` and
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` stay clean.
- Tests: no script or test file is added or moved, so `scripts/test-map.json` is not edited; its `files` entries
  already map `review-round.mjs`, `review-round.workflow.js` and `git-seam.mjs` to `review-round.test.mjs` (H-4).
  The scratch copies of the new tests live in folders made by the file's `tmpFolder` helper and removed with it.
- Dependencies: `review-round-agents-path-input-helper` (archived 2026-12-09: `inputs` and `verdictFileOf`);
  `review-round-inputs-notes` (merged in train 116, not yet archived: the `notes` lines of `inputsCommand`, next
  to the call this change keeps). Decisions cited: ADR 0008 (reviews as a workflow, one rules section), ADR 0034
  (the release note), ADR 0036 (the selective gate), ADR 0041 (the fake git by default), ADR 0052 (the short
  script's plan approval).
- Open decisions inherited: none.

Exit criteria: the gates of [tasks.md](tasks.md) (`node scripts/test-suite.mjs --own-files`, then
`python3 scripts/check.py`) green and saved under `proof/`; the red run, the two mutations of the real files and
the real CLI run saved under `proof/`; `openspec validate review-round-verdict-path-one-source --type change --strict`
passes.
