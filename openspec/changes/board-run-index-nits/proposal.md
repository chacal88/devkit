<!-- devkit-stage proposal result=passed attempt=1 commit=0c8794f7cebcdec6d19519b3b3c1eef8a75055c3 -->
# Proposal

Change: `board-run-index-nits` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec:
n/a ([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md)). Script: `devkit-lite` (no
`design.md`: the how is in `tasks.md`, H-1 to H-5). No spec delta: `skip_specs: true` in `.openspec.yaml`.

## Why

`roadmap-named-nits` (2026-12-06) made the state command read each roadmap run file once per call through
`runIndexOf`, but the board's own reader, `collectRoadmap` in `plugins/openspec/hooks/roadmap-loop.mjs`, still calls
`stateFactsOf` without an index, so `status --board` reads the run files again for every open line with an action and
for every unlisted change. The review of that change also left four nits: two missing tests and two comments.

## What Changes

- `collectRoadmap` (the only function of `roadmap-loop.mjs` this change edits) reads the run files once, through one
  `runIndexOf(start)` index made on the first state fact it needs, and passes it to both of its `stateFactsOf` calls:
  the `stages` loop and the `outside` loop. The own-roadmap `readRun` at its top and the `otherRuns` reads stay. The
  returned `stateFacts` and `outsideFacts` do not change.
- `stateFactsOf` in `plugins/openspec/hooks/change-loop.mjs` gets a one-line comment on its fallback to `readRun`; its
  code does not change.
- The header comment of `readRoadmap` in `plugins/openspec/hooks/guard.mjs` goes from 5 lines to 3 and keeps each of
  its facts; the code does not change.
- `plugins/openspec/hooks/roadmap-named-readers.test.mjs` gets the tests: three read-count tests of `collectRoadmap`
  (red at the base), one test of `runFileOfChange` with an index for an id on a roadmap line and recorded in no run file,
  and one test of a line with two malformed `after:` tokens (both green at the base, each proven red by a scratch
  mutation).

Non-goals (requirements.md, Out of scope): every other read of a run file (`readRun` of the own roadmap, `otherRuns`,
`placeFacts`, `run-file.mjs`), `boardJsonOf`, and the functions of `roadmap-loop.mjs` the sibling changes in flight
edit: `session-titles-show-stage` (`conductCmd`, `helperNext`, `endTitleForItem`, `replyCmd` and others) and
`board-roadmap-lines-outside-block` (`boardJsonOf`). No new test file, so `scripts/test-map.json` is not edited.

## Acceptance criteria

- AC-1: `collectRoadmap` with `stages` (and `outside`) reads the run files for the state facts from one `runIndexOf` index: the read count of each run file does not grow with the number of open lines that have an action, and the returned `stateFacts` and `outsideFacts` equal today's.
- AC-2: A test shows `runFileOfChange` with an index, for an id on a roadmap line and recorded in no run file, returns that roadmap's run file and reads no run file.
- AC-3: A test shows that for a line with two malformed `after:` tokens the problem names the first one.
- AC-4: The `stateFactsOf` fallback to `readRun` in `plugins/openspec/hooks/change-loop.mjs` has a one-line comment, and the header comment of `readRoadmap` in `plugins/openspec/hooks/guard.mjs` is shorter and keeps its facts.
- AC-5: No other behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The read count is not a specified behaviour. `openspec/specs/roadmap-coordination/spec.md`, scenarios "The
state entry on an in-progress row" and "A change another roadmap's run file records", already say that a row's state
entry is the state command's whichever run file records the change; this change keeps that and cites it only.

## Impact

- **`devkit-openspec`** (release note: patch): `plugins/openspec/hooks/roadmap-loop.mjs` (`collectRoadmap` only),
  `plugins/openspec/hooks/change-loop.mjs` (a comment in `stateFactsOf`), `plugins/openspec/hooks/guard.mjs` (the
  comment above `readRoadmap`).
- **Tests**: `plugins/openspec/hooks/roadmap-named-readers.test.mjs` (five new tests, one new import line of
  `./roadmap-loop.mjs`). The tests that pin what this change touches, searched at the plan base, are listed in
  `tasks.md` (H-5); none of them is edited.
- **Other surfaces**: none (no panel, skill, agent, document, schema or CI file).
- **Cost**: none added; for its state facts `status --board` reads each run file once per roadmap, whatever the
  number of its lines.

## Exit criteria

The evidence gate `node scripts/test-suite.mjs --own-files` (one selective gate, ADR 0036; the selection computed from
`scripts/test-map.json` at the plan base is 85 test files), `python3 scripts/check.py` and
`openspec validate board-run-index-nits --type change --strict` exit 0, each run alone with its own row in
`evidence.md`. No whole-suite run: the train runs it at the merge.

## Decisions cited

ADR 0042 (`docs/adr/0042-coordination-panels.md`), decision 2: the board reads each change's run facts with the one
lookup the state command makes (`stateFactsOf`); the index keeps that lookup. ADR 0017
(`docs/adr/0017-a-change-state-is-derived-in-one-place.md`): the state is derived in one place. ADR 0039
(`docs/adr/0039-multi-roadmaps.md`), decision 4: one run file per roadmap, which the index lists. ADR 0034 (the
release note), ADR 0036 (the selective gate), ADR 0052 (the plan approval of the short script). No new ADR. Open
decisions inherited: none.
