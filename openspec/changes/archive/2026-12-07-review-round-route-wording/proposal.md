<!-- devkit-stage proposal result=passed attempt=1 commit=afb46cf2622a85948b5ca127fc5d3b0d6805555b -->
# Proposal

Change: `review-round-route-wording` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, review nits of
`review-writer-isolated-worktree`, archived as `openspec/changes/archive/2026-12-07-review-writer-isolated-worktree/`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to
H-4). Plan base: the branch at `afb46cf2`, cut from `origin/main` at `9d6ed0cc` (train 88).

## Why

The review of `review-writer-isolated-worktree` left two nits, none blocking. The `review-round` requirement
"The writer prompt names a shell route to the same path when the Write tool refuses it" says the route is
"one quoted heredoc to that same path, written unquoted", which reads as a contradiction: what is quoted is
the heredoc's delimiter, what is unquoted is the redirection target. And the test file
`plugins/core/skills/review-change/scripts/review-round.test.mjs` holds its own copy of the route sentence
(`routeLine`), so a later rewording of the prompt needs two edits that can drift apart.

## What Changes

- The spec sentence is reworded through a MODIFIED delta of the requirement: the route is one heredoc whose
  delimiter is quoted (`<<'DEVKIT_VERDICT_EOF'`) and whose redirection target is that same path, unquoted.
  The requirement's other sentences and all four of its scenarios are copied unchanged.
- The route line gets one home: a function `routeLine(file)` inside the rules section of
  `plugins/core/skills/review-change/scripts/review-round.workflow.js`, returning the exact string
  `writerPrompt` builds today, byte for byte. `writerPrompt` calls it; `review-round.mjs` adds `routeLine` to
  `NAMES` and to its exports; the test imports it and deletes its own copy. The exact text and the edits are
  H-1 and H-2 of [tasks.md](tasks.md).
- Two tests: the test file holds no copy of the route sentence, and `routeLine(file)` is the line right after
  the verdict path line of a writer prompt. The existing route tests keep their structural checks.
- No behaviour changes: every writer prompt, on both paths of the round, is the same bytes as before.

Non-goals: any wording change of the production route line; any other requirement of the `review-round`
spec; the stage-1 answer file and the other stage prompts; the past `CHANGELOG.md` entry of 0.74.1 (it says
"one quoted Bash heredoc to that same path", a release record that stays as written). No ADR is needed: no
decision changes (ADR 0008's one rules section and ADR 0016 are kept as they are).

## Acceptance criteria

- AC-1: no behaviour changes: `writerPrompt` returns the same prompt, byte for byte, for every outcome, as before the change.
- AC-2: `openspec/specs/review-round/spec.md`'s requirement "The writer prompt names a shell route to the same path when the Write tool refuses it" no longer says "quoted heredoc ... written unquoted"; it says the delimiter is quoted and the redirection target is that same path, unquoted, and keeps all its scenarios.
- AC-3: `plugins/core/skills/review-change/scripts/review-round.test.mjs` holds no copy of the route sentence (it contains no "refuses that path"); it reads the route line from the one shared `routeLine` of the rules section, and the existing route tests stay green.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-round`: the requirement "The writer prompt names a shell route to the same path when the Write
  tool refuses it" is MODIFIED, rewording one sentence; its scenarios are unchanged
  ([specs/review-round/spec.md](specs/review-round/spec.md)).

## Impact

- Surfaces: `plugins/core` only: `plugins/core/skills/review-change/scripts/review-round.workflow.js` (the
  rules section: `routeLine` added, `writerPrompt` calls it), `plugins/core/skills/review-change/scripts/review-round.mjs`
  (`NAMES` and the export list) and `plugins/core/skills/review-change/scripts/review-round.test.mjs`. No
  agent, skill text, schema or generated file changes, so the catalog and the CompozyOS agents stay as they
  are.
- Tests: no test file is added or moved, so `scripts/test-map.json` is not edited (its `files` entries for
  `review-round.mjs` and `review-round.workflow.js` already list `review-round.test.mjs`; neither has a
  `direct` entry).
- Dependencies: `review-writer-isolated-worktree` (archived 2026-12-07), which added the route line, its
  requirement and the test copy. Decisions cited: ADR 0008 (reviews as a workflow, the script's one rules
  section), ADR 0016 (stage roles write their own files), ADR 0034 (the release note), ADR 0036 and ADR 0037
  (the selective gate), ADR 0041 (the fake git by default).
- Open decisions inherited: none.

Exit criteria: the evidence gate of [tasks.md](tasks.md) (`node scripts/test-suite.mjs --own-files`,
`python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`)
green and saved under `proof/`; the byte comparison of task 1.4 equal; `openspec validate
review-round-route-wording --type change --strict` passes.
