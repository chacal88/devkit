<!-- devkit-stage proposal result=passed attempt=1 commit=195137e278529221712e728f94589e0073e45f1d -->
# Proposal

Change: `request-file-test-barrier-bound` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `request-file-test-barrier-bound`;
the spec-reviewer nit of `openspec/changes/archive/2026-12-06-request-file-write-race/reviews/spec-reviewer.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to
H-5). Plan base: the branch at `195137e2`, opened on `main` at `fdc8897b`; no fetch was made for this plan.

## Why

The barrier child of `race()` in `plugins/openspec/hooks/request-file.test.mjs` (line 249 at the plan base)
spins on `while (!existsSync(theirs))` with no ceiling: when its sibling dies before writing its ready file,
the survivor spins forever and the test file hangs instead of failing, and nothing asserts that either child
exited cleanly. The review of `request-file-write-race` named it as a nit.

## What Changes

Only `plugins/openspec/hooks/request-file.test.mjs` changes, all of it test code (H-2 of [tasks.md](tasks.md)):

- `runAt` resolves `{ out, code }` (trimmed stdout and exit code, `null` when killed) and takes an optional kill
  delay, passed to `spawn` as its `timeout`. The answer race test reads `.out`; its assertions and its
  start-time wait stay as they are.
- `race()` takes `{ bound = 10_000, quits = false }`. The barrier child prints `barrier-timeout` and exits 2
  when the other's ready file has not appeared `bound` ms after its own ready file; the parent kills a child
  still running `bound + 20_000` ms after spawning it. With `quits`, the second child runs `process.exit(3);`
  and never writes its ready file. `race()` returns `{ printed, codes }`.
- The two race tests assert `codes` is `[0, 0]` in every round, beside their current assertions.
- One new test: a sibling that exits before its ready file; with `bound: 500` the waiting child exits 2.
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: the start-time wait of the answer race test; `plugins/openspec/hooks/request-file.mjs` and every
other product file; every other test file; `scripts/test-map.json`; any document or ADR.

## Acceptance criteria

- AC-1: When one child of `race()` ends before writing its ready file, the other child stops waiting within 10
  seconds and exits non-zero, and the run ends with a failure, never a hang.
- AC-2: The two tests that use `race()` assert that both children exit with code 0, and they keep their current
  assertions (the numbers 1 and 2, the files, the titles and the gates) over 15 rounds each.
- AC-3: No behaviour of product code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change bounds a test helper's wait and asserts exit codes in tests; no requirement of
`openspec/specs/` changes, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/request-file.test.mjs` only. No product code, no behaviour change.
- Release: none. The project has a release note (`devkit.release_tag` in `openspec/config.yaml`), so no task
  bumps a version or edits `CHANGELOG.md` (CONTRIBUTING.md, "Adding or changing an asset", step 5; ADR 0034).
  A test file ships nothing a pack's user runs, so `release.md` states `packs: []`, as the test-only changes
  `2026-12-12-unreadable-action-fake-git` and `2026-12-12-check-py-anchor-blank-tail-test` did. The
  release checker (`deliver-check.mjs`) accepts `packs: []`; `scripts/check.py` reads no diff for a release
  rule (its test-file checks refuse an un-awaited `t.test(` and a skipped test, neither of which this edit adds).
- Test map: no file is added or moved, so `scripts/test-map.json` is not edited; the own file is a suite test
  file, so `--own-files` selects it (rule S1 of `scripts/test-suite.mjs`).
- Invariant, layer, suite (H-2): two processes writing a request at once get distinct numbers and keep both
  files; the layer is `request-file.mjs#writeRequest` (the exclusive claim create); the suite is
  `plugins/openspec/hooks/request-file.test.mjs`, the `direct` entry of `request-file.mjs` in
  `scripts/test-map.json`. The change keeps that invariant and adds one for the harness: a barrier wait ends.
- Decisions cited: ADR 0026 (the suite runs by file), ADR 0034 (the release note), ADR 0036 decision 4 (the
  selective gate is its own passing row). No ADR is written or needed. Open decisions inherited: none.
- Dependencies: `request-file-write-race` (delivered,
  `openspec/changes/archive/2026-12-06-request-file-write-race/`).
- Exit criteria: tasks 1.1 to 1.7 of [tasks.md](tasks.md); the gate `node scripts/test-suite.mjs --own-files`
  (task 1.8); `python3 scripts/check.py` (task 1.9); `openspec validate request-file-test-barrier-bound
  --type change --strict` (task 1.10).
