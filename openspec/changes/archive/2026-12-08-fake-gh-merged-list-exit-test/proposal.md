<!-- devkit-stage proposal result=passed attempt=1 commit=ebbe54dadd793c52733f562e883ec17deedea445 -->
# Proposal

Change: `fake-gh-merged-list-exit-test` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `fake-gh-merged-list-exit-test`
of `openspec/roadmaps/train.md`; the test-coverage review of the delivered change
`openspec/changes/archive/2026-12-07-fake-gh-writes-whole/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the branch at
`ebbe54da`, opened on `main` at `9d6ed0cc` (train 88); `origin/main` as last fetched is that same commit,
and no fetch was made for this plan. Two sibling changes of the same roadmap, `whole-write-eagain-test`
and `fixture-scripts-answer-forms`, edit the same test file and merge ahead of this one; task 1.1 merges
`origin/main` before the test is written (H-1).

## Why

The node fake `gh` (`FAKE_GH`, installed as `gh-node.cjs` by `fakeGh()` of
`plugins/openspec/hooks/test-fixtures.mjs`) answers `pr list --state merged` from the fixture
`pr-list-state-merged` with
`answer(JSON.stringify(fx.stdout.map(project)), fx.exit === undefined ? 0 : fx.exit)` when its `stdout`
is an array. No test sets an exit code on that fixture together with an array answer: the existing
`fake-gh-writes-whole AC-1` test reads the merged list with exit 0, and the one test that sets an exit on
`pr-list-state-merged` (`deliver-check-archive-phase.test.mjs`) gives it no array, so it takes the plain
fixture answer instead. Dropping `fx.exit` from that line stays green today (checked on a scratch copy at
the plan base: the four tests of `fixture-scripts.test.mjs` pass with the line mutated). One test closes
the gap the review of `fake-gh-writes-whole` named.

## What Changes

- `plugins/openspec/hooks/fixture-scripts.test.mjs`: one new test, appended as its own block after the
  last test of the file, that sets `pr-list-state-merged` to an array `stdout` with a non-zero `exit`,
  runs `pr list --state merged --json number` through `gh-node.cjs`, and asserts the status, the
  projected stdout and an empty stderr (H-2). The file's imports already hold every name the test uses,
  so the import lines stay as they are.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: any edit to `plugins/openspec/hooks/test-fixtures.mjs` (its bytes stay as on `origin/main`;
the red proof mutates a scratch copy only); the `EAGAIN` retry test (`whole-write-eagain-test`); the
answer forms T-1 flags (`fixture-scripts-answer-forms`); the bash fast path `FAKE_GH_FAST`; any other
test file, hook, skill, agent, document, ADR or spec; `scripts/test-map.json`.

## Acceptance criteria

- AC-1: A test in `plugins/openspec/hooks/fixture-scripts.test.mjs` sets the merged-list fixture with an array `stdout` and a non-zero `exit`, runs `pr list --state merged` through the node fake `gh`, and asserts the exit status is the fixture's and the stdout is the answer projected to the requested fields.
- AC-2: That test is red when `fx.exit` is dropped from the merged-list answer of `test-fixtures.mjs` (exit becomes 0) and green on the current file; the red run is recorded in `evidence.md`.
- AC-3: No file other than `plugins/openspec/hooks/fixture-scripts.test.mjs` changes outside the change's own folder; `scripts/test-map.json` already maps the file, so it is not edited.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds one test of a test fixture; no behaviour of a hook, skill or agent changes, and no
requirement of `openspec/specs/` describes the fixture scripts, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/fixture-scripts.test.mjs` (one test appended). No pack's shipped
  behaviour changes (`packs: []`).
- Tests: the own file is a suite test file, so `--own-files --direct` and `--own-files` both select it
  (rule S1 of `selectTests` in `scripts/test-suite.mjs`) and the five scanners of rule S8
  (`git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), six files in both tiers.
  `scripts/test-map.json` already links the file under the `shared` key of `test-fixtures.mjs`, so it
  is not edited (AC-3). Grep at the plan base: no test pins the file's test names or count; the only
  other `pr-list-state-merged` fixture with an `exit` (`deliver-check-archive-phase.test.mjs` line 82)
  is untouched.
- `CONTRIBUTING.md`'s whole-suite runs for a change to a fixtures module do not apply: no fixtures
  module, `test-tmp.mjs` or `scripts/test-suite.mjs` changes.
- Decisions cited: ADR 0036 decision 2 (the selection of a change's own files) and decision 4 (each
  selective gate part its own passing row); ADR 0037 decision 5 (the direct tier); ADR 0034 decision 2
  (the release note). No ADR is written or needed: the change adds a test and decides nothing new.
- Dependencies: `fake-gh-writes-whole` (delivered,
  `openspec/changes/archive/2026-12-07-fake-gh-writes-whole/`), which wrote the line this test pins and
  the test file it extends. Ordering: `whole-write-eagain-test` and `fixture-scripts-answer-forms` merge
  ahead (H-1). Open decisions inherited: none.
- Exit criteria: the runs of tasks 1.3 to 1.6, and
  `openspec validate fake-gh-merged-list-exit-test --type change --strict`.
