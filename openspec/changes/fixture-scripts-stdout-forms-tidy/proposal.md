<!-- devkit-stage proposal result=passed attempt=1 commit=3c33a71db70aec8d6e6105f33895c20e5c75c5bd -->
# Proposal

Change: `fixture-scripts-stdout-forms-tidy` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the review findings of the archived change
`openspec/changes/archive/2026-12-08-fixture-scripts-answer-forms/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at
`3c33a71d`, on `main` at `fa3f560d`.

## Why

The code-quality and test-coverage reviews of `fixture-scripts-answer-forms` left two nits in
`plugins/openspec/hooks/fixture-scripts.test.mjs`. First, the comments above the T-1 guard tests say a
form is flagged "beside an exit", and the AC-4 test's comment says "with an exit in the same line or the
next". In fact `stdoutWrites` flags any line holding one of the three forms, whatever the other lines
hold. Second, the two form tests repeat the same negative assertion. A comment that describes a check the
helper does not make misleads the next reader of the guard.

## What Changes

- `plugins/openspec/hooks/fixture-scripts.test.mjs`: the comments above the AC-4 guard test and the form
  tests say the helper flags a line holding one of the three forms (`process.stdout.write`,
  `console.log(`, `process.stdout.end(`). They do not mention an exit (H-1).
- The same file: the two tests `fixture-scripts-answer-forms AC-1 stdoutWrites flags console.log(` and
  `... flags process.stdout.end(` become one table-driven test with one row per form (`console.log(`,
  `process.stdout.end(`). Each row is a named subtest asserting its form is flagged. The negative
  assertion, that `stdoutWrites('answer(x, 1);')` is `[]`, is written once in the test body (H-2). The
  first form, `process.stdout.write`, stays covered by the AC-4 test.
- A scratch mutation of `stdoutForms` that drops one form at a time. Each mutated run is red on that
  form's row and the restored run is green; the runs are kept under `proof/` (H-3). Nothing of the
  mutation is committed.
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: the behaviour of `stdoutWrites` and `stdoutForms` (same forms, same `<line>: <text>` output);
`test-fixtures.mjs` and every product file; the other tests of the file; `scripts/test-map.json` (no
file added or moved: the file keeps its own entry).

## Acceptance criteria

- AC-1: The comments above the T-1 guard tests describe the helper as flagging a line that holds one of the forms, with no mention of an exit.
- AC-2: One table-driven test covers `console.log(` and `process.stdout.end(` with one row per form (the first form keeps its own AC-4 test), each row asserting the form is flagged and that `answer(x, 1);` is not, with the negative assertion written once.
- AC-3: A scratch mutation of the helper that drops one form turns the table-driven test red on that form's row; restored, it is green.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change rewrites comments and merges two tests in one test file. No behaviour of a hook, skill
or agent changes and no spec describes the fixture scripts, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/fixture-scripts.test.mjs` only. No pack's shipped behaviour changes
  (`packs: []`).
- Tests: the guard's tests change shape, not what they prove. `--own-files --direct` and `--own-files`
  select the touched file through its own entry in `scripts/test-map.json`. No other file pins the two
  old test names: at the plan base, with the archive excluded, only `fixture-scripts.test.mjs` holds
  `stdoutWrites flags`, `stdoutWrites` and `stdoutForms`.
- Exit criteria: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at the
  phase gate; `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
  `openspec validate fixture-scripts-stdout-forms-tidy --type change --strict` at the evidence gate.
- Decisions cited: ADR 0036 decision 2 (a change runs the tests its own files map to) and ADR 0037
  decision 5 (the direct tier at the phase gates, the full `--own-files` selection at the evidence gate).
  No ADR is written or needed.
- Dependencies: `fixture-scripts-answer-forms` (delivered,
  `openspec/changes/archive/2026-12-08-fixture-scripts-answer-forms/`), which added `stdoutForms` and the
  two form tests. Open decisions inherited: none.
