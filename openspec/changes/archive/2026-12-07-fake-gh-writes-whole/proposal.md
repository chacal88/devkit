<!-- devkit-stage proposal result=passed attempt=1 commit=65493a0d8433ae773fa59962a1a8f8dd0b72ee1c -->
# Proposal

Change: `fake-gh-writes-whole` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `fake-gh-writes-whole` of
`openspec/roadmaps/train.md`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how
is in [tasks.md](tasks.md), H-1 to H-6). Plan base: the branch at `65493a0d` (opened on `main` at
`1faf5682`, train 80); `origin/main` is at `ea12f76e` (fetched 2026-12-07), 14 commits ahead, none of
them touching `plugins/openspec/hooks/test-fixtures.mjs` or the `shared` key of `scripts/test-map.json`;
task 1.1 merges it.

## Why

The simulated `gh` of `plugins/openspec/hooks/test-fixtures.mjs` wrote its contents answer with
`process.stdout.write` and `process.exit` in one line, which a Mac pipe cut at 64 KiB (train 72);
`train-record-body-bound` gave that fake (`SIM_GH`) a whole-write `out` helper. The same pattern stays in
the node fake `gh` (`FAKE_GH`, its merged-body, merged-list and fixture answers) and the fake `compozy`
(`FAKE`), whose answers are small today: the next test that hands one of them a large answer is cut on a
Mac and, as T-3 showed at the base, on a slow-drained pipe on Linux too. One helper and one test close the pattern for every fixture script of the module.

## What Changes

- `plugins/openspec/hooks/test-fixtures.mjs`: one module constant, `ANSWER_SOURCE`, holds the source of
  the one whole-write helper of the fixture scripts, `answer(v, code = 0, err = '')`: the `SIM_GH` loop
  moved there (`writeSync(1, ...)` from `node:fs`, retried on `EAGAIN`), then the stderr answer when there
  is one, then `process.exit(code)`. `FAKE_GH`, `SIM_GH` and `FAKE` each embed it once through a `${...}`
  substitution of their template literal (H-2).
- `FAKE_GH`: its three stdout answers (merged-PR body, merged-list, the fixture answer in `finish`, on the
  sleep path too) go through `answer`, with the same bytes, the same stderr order (stdout, then stderr)
  and the same exit codes.
- `SIM_GH`: its local loop is removed; `out` becomes `const out = (v) => answer(v);`, so every `out(...)`
  call site and every answer stays byte for byte.
- `FAKE`: its stdout answer goes through `answer` with its code; its stderr line stays before it; the
  exit code is the reply's `code` as before (`process.exit` instead of `process.exitCode`).
- A new test file, `plugins/openspec/hooks/fixture-scripts.test.mjs` (four tests, H-4), and its link in
  `scripts/test-map.json` (`shared` key of `test-fixtures.mjs`, H-5).
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: the bash fast path `FAKE_GH_FAST`; the stderr answers (`fail` of `SIM_GH`, the no-fixture
answer of `FAKE_GH`); any fake outside `test-fixtures.mjs` (the stubs of `status-line.test.mjs` and
`kit-installer.test.mjs`, the other `*-fixtures.mjs` modules); the train record's own bound
(`train-record-list-budget`); any hook, skill, agent, document or ADR.

## Acceptance criteria

- AC-1: The node fake `gh` writes each answer on stdout (the merged-PR body answer, the merged-list answer, the fixture answer) through one whole-write helper that loops on `fs.writeSync(1, ...)` and retries on `EAGAIN`, and exits with the fixture's code afterwards; a 200 KiB answer read through a pipe that is drained slowly arrives whole.
- AC-2: The fake `compozy` (`FAKE`) writes its stdout answer through the same helper; its answers and exit codes are unchanged.
- AC-3: `SIM_GH` uses the same helper source as the other fixture scripts, with no second copy of the loop in `test-fixtures.mjs`.
- AC-4: A test fails when a fixture script of `test-fixtures.mjs` writes on stdout and exits in one line (`process.stdout.write(...)` and `process.exit(...)` together, or a write followed by a bare `process.exit` with no whole-write); it is red on the current file and green after the change.
- AC-5: The suites that use the fakes (`delivery-train-next.test.mjs`, the `change-loop` suites, the `compozy-driver` suite) pass unchanged on the selected files of `node scripts/test-suite.mjs --own-files --direct`.

Reading of AC-5 at the plan base (H-6): `test-fixtures.mjs` is a shared helper of the map, so
`--own-files --direct` selects the fast tests that import it (21 files, `compozy-driver.test.mjs` among
them) and no slow one (ADR 0036 decision 2); `delivery-train-next.test.mjs` and the `change-loop` suites
that use the fakes are slow, so task 1.6 runs them by name and the whole-suite runs of task 2.3 run them
again. The outcome AC-5 asks for, those suites passing unchanged, is what the tasks prove.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change edits test fixtures, adds one test file and links it in the test map; no behaviour of a
hook, skill or agent changes, and no requirement of `openspec/specs/test-suite/spec.md` (or any other
spec) describes the fixture scripts, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/test-fixtures.mjs` (three fixture script constants and one new
  constant), `plugins/openspec/hooks/fixture-scripts.test.mjs` (new), `scripts/test-map.json` (one link).
  No pack's shipped behaviour changes (`packs: []`).
- Tests: `--own-files --direct` and `--own-files` both select the 21 fast users of `test-fixtures.mjs`
  plus the new file (S1, S3, S8: `git-seam`, `guard`, `test-suite`, `test-tmp` among them). Tests that
  pin the edited text, found by grep at the plan base: `delivery-train-next.test.mjs` P9 N3
  `train-record-body-bound AC-1` (the installed `SIM_GH` has no write and exit in one line: stays green);
  `git-seam.test.mjs` (`REAL_GIT_SITES`: the `--git-dir` form of `test-fixtures.mjs`, untouched);
  `test-suite.test.mjs` line ~1291 (`test-fixtures.mjs` is a `shared` key: stays one). No test pins
  `process.exitCode`, `gh-node.cjs` or the `out` loop's text.
- `CONTRIBUTING.md` (testing rules): a change to a fixtures module also runs the whole suite once with no
  `TMPDIR` override and once from a developer's Claude Code session with its `DEVKIT_*` and
  `CLAUDE_PLUGIN_OPTION_*` settings left set, before its first review round (task 2.3).
- Decisions cited: ADR 0036 decision 2 (a shared helper selects its fast users and only the slow tests
  linked to it); ADR 0037 decision 5 (the `--direct` tier of the phase gates); ADR 0041 decision 4 (the
  whole-suite runs on real git). No ADR is written or needed: the change follows the existing helper of
  `train-record-body-bound` and decides nothing new; no ADR governs the fixture scripts.
- Dependencies: `train-record-body-bound` (delivered, `openspec/changes/archive/2026-12-06-train-record-body-bound/`),
  which added the `out` loop this change shares. Open decisions inherited: none.
- Exit criteria: the gates of tasks 1.7 and 2.2, the whole-suite runs of task 2.3, and
  `openspec validate fake-gh-writes-whole --type change --strict`.
