<!-- devkit-stage proposal result=passed attempt=1 commit=43ebc2e493b7f1189a7c51829cfe30ac74ad3fbd -->
# Proposal

Change: `review-round-route-prompt-wording` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, nits of the
code-quality review of `review-round-route-wording`, archived as
`openspec/changes/archive/2026-12-07-review-round-route-wording/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at
`43ebc2e4`, cut from `origin/main` at `39107512` (train 96).

## Why

The code-quality review of `review-round-route-wording` left two nits. The writer prompt's route line, built
by `routeLine(file)` in the rules section of
`plugins/core/skills/review-change/scripts/review-round.workflow.js`, still says "one quoted heredoc to that
same path", while the `review-round` requirement "The writer prompt names a shell route to the same path when
the Write tool refuses it" says the delimiter is quoted and the redirection target is that same path,
unquoted. And the test `review-round-route-wording AC-3 the test file holds no copy of the route sentence` in
`plugins/core/skills/review-change/scripts/review-round.test.mjs` ends with
`assert.equal(routeLine(f), loadRules().routeLine(f))`, which compares a function with itself and can never
fail.

## What Changes

- `routeLine(file)` carries the spec's wording: the words "one quoted heredoc to that same path" become "one
  heredoc whose delimiter is quoted and whose redirection target is that same path, unquoted"; the rest of
  the line (the `cat > <file> <<'DEVKIT_VERDICT_EOF'` opening, the closing instruction and the folder rule)
  stays as it is. One sentence of one function; `writerPrompt` and both paths of the round keep calling it.
- The self-comparison is deleted from the AC-3 test; a new test checks the line's structure: the heredoc
  opening once, the closing instruction once and after it, the spec's two phrases, and the old wording gone.
  It is red on today's wording, and a scratch mutation of the opening and of the closing instruction each
  turns it red, recorded under `proof/`.
- The writer prompt changes by those words only: a writer reads the reworded route line, on both paths.

Non-goals: the spec (already worded right; not edited, so no spec delta and `skip_specs: true`); any other
line of the writer prompt or any other stage prompt; the past `CHANGELOG.md` entries that quote the old
route text (release records). No ADR: no decision changes.

## Acceptance criteria

- AC-1: `routeLine(file)` says the route is one heredoc whose delimiter is quoted and whose redirection target is that same path, unquoted; it no longer says "one quoted heredoc to that same path".
- AC-2: in `review-round.test.mjs` the self-comparison of `routeLine` with `loadRules().routeLine` is gone; a structural check of the line replaces it and goes red when the heredoc opening text or the closing instruction changes.
- AC-3: the position test (`routeLine is the line right after the verdict path line of a writer prompt`) and every other test of the file stay green; the spec file is not edited.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the code is brought to the wording `openspec/specs/review-round/spec.md` already states, so the change
sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/core` only: `plugins/core/skills/review-change/scripts/review-round.workflow.js` (one
  string of `routeLine`) and `plugins/core/skills/review-change/scripts/review-round.test.mjs` (one assertion
  deleted, one test added). No agent, skill text, schema or generated file changes.
- Tests: no test file is added or moved; `scripts/test-map.json` already maps `review-round.workflow.js` to
  `review-round.test.mjs` (and has no `direct` entry for it), so it is not edited.
- Dependencies: `review-round-route-wording` (archived 2026-12-07), which added `routeLine`, the AC-3 test
  and the spec's wording. Decisions cited: ADR 0008 (reviews as a workflow, one rules section), ADR 0034
  (the release note), ADR 0036 and ADR 0037 (the selective gates), ADR 0041 (the fake git by default),
  ADR 0052 (the short script's plan approval).
- Open decisions inherited: none.

Exit criteria: the evidence gate of [tasks.md](tasks.md) (`node scripts/test-suite.mjs --own-files &&
python3 scripts/check.py`) green and saved under `proof/`; the red run and the two mutation runs recorded
under `proof/`; `openspec validate review-round-route-prompt-wording --type change --strict` passes.
