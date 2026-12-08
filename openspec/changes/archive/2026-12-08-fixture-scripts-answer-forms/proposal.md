<!-- devkit-stage proposal result=passed attempt=1 commit=none -->
# Proposal

Change: `fixture-scripts-answer-forms` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `fixture-scripts-answer-forms` of
`openspec/roadmaps/train.md`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how
is in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at `48182c5e`, on `main` at `9d6ed0cc`.

## Why

T-1 of `plugins/openspec/hooks/fixture-scripts.test.mjs` (`fake-gh-writes-whole` AC-4) guards the fixture
scripts of `test-fixtures.mjs` against an answer that is cut on a Mac pipe. Its helper `stdoutWrites`
flags only a line holding the literal `process.stdout.write`, so a fixture script that answers with
`console.log(x);` then `process.exit(0);`, or with `process.stdout.end(x);` then `process.exit(0);`,
passes the guard and reopens the cut it exists to close. The code-quality and test-coverage reviews of
`fake-gh-writes-whole` found it as a nit.

## What Changes

- `plugins/openspec/hooks/fixture-scripts.test.mjs`: `stdoutWrites` also flags a line holding
  `console.log(` and a line holding `process.stdout.end(`, matched as literal substrings of a source line
  as `process.stdout.write` is; the helper keeps its name and its `<line>: <text>` output (H-1).
- The same file gains two tests, one per new form (H-2), each with a scratch script and an `answer(x, 1);`
  control that is not flagged; `stdoutWrites(MODULE)` stays `[]`.
- The red proof of the two new tests against the old `stdoutWrites`, kept under `proof/` (H-3).
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: `test-fixtures.mjs` and every product file (the module has no `console.log(` or
`process.stdout.end(` line); the whole-write helper; writes through other forms (`fs.writeSync`,
`process.stderr.write`); the sibling change `whole-write-eagain-test`, which edits the same file;
`scripts/test-map.json` (no new test file).

## Acceptance criteria

- AC-1: `stdoutWrites` flags a line holding `console.log(`, and a line holding `process.stdout.end(`, as it flags `process.stdout.write`; a scratch script `console.log(x);\nprocess.exit(0);` returns one flagged line, and `answer(x, 1);` returns none.
- AC-2: The test is red on the scratch script with `console.log` then `process.exit` when the two new forms are removed from `stdoutWrites`, and green with them; the red run is kept as proof.
- AC-3: `stdoutWrites(MODULE)` stays empty: no fixture script of `test-fixtures.mjs` uses any of the three forms.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change edits one test helper and adds two tests; no behaviour of a hook, skill or agent changes
and no spec describes the fixture scripts, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/fixture-scripts.test.mjs` only. No pack's shipped behaviour changes
  (`packs: []`).
- Tests: `--own-files --direct` and `--own-files` select the touched file through its own entry; no other
  test pins `stdoutWrites` (search by name at the plan base: only `fixture-scripts.test.mjs` holds it).
- Exit criteria: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at the
  phase gate; `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
  `openspec validate fixture-scripts-answer-forms --type change --strict` at the evidence gate.
- Decisions cited: ADR 0036 decision 2 and ADR 0037 decision 5 (the selective gates, as in
  `fake-gh-writes-whole`). No ADR is written or needed. Dependencies: `fake-gh-writes-whole` (delivered,
  `openspec/changes/archive/2026-12-07-fake-gh-writes-whole/`), which added T-1 and the helper. Open
  decisions inherited: none.
