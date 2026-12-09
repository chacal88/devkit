<!-- devkit-stage proposal result=passed attempt=1 commit=440f6e3651dca616c21a6f309687380cf76fa998 -->
# Proposal

Change: `merge-setup-timeout-test-load` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1, declared by the retro of `change-state-other-machine`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to
H-6). Plan base: the branch at `440f6e36`, opened on `main` at `3784d582` (train 105); the local
`origin/main` is that same commit.

## Why

Test `board-read-fits-pane-limit U7: a read cut by its timeout is made again` in
`plugins/openspec/hooks/merge-setup.test.mjs` proves that a `gh` read cut by its timeout is not remembered
inside `withReadOnceGh`, but it proves it by racing the wall clock: a fake `gh` that sleeps 2000 ms under a
300 ms timeout, counted by a `calls.log` the fake writes only once its process has started. Under load a
start slower than 300 ms is killed before it logs, the count reads 1 instead of 2, and the test fails though
the runner is right. It failed once on a machine at a load above 11 and took train 95 off its pull request
(alone it passed, U7 at 621 ms). The invariant needs no clock: the test should not depend on one.

## What Changes

- `plugins/openspec/hooks/merge-setup.mjs#makeGh`: an optional fourth parameter, the spawner,
  `spawn = spawnSync`, used in place of the direct `spawnSync` call (H-2). Every production caller passes
  three arguments or fewer and keeps `spawnSync`; the result object, the read-once memo and every other
  line are unchanged. No import is added.
- `plugins/openspec/hooks/merge-setup.test.mjs`: U7 keeps its name and its three asserts (two calls reach
  the spawner, both report `timedOut: true`) and hands `makeGh` a fake spawner that answers at once with
  `error.code === 'ETIMEDOUT'` and counts its calls (H-3). No `sleep` fixture, no `skip`, no larger timeout.
- `.openspec.yaml` sets `skip_specs: true`; `release.md` releases `devkit-openspec` as a patch.

Non-goals: the other timing-dependent tests of the suite; the fake `gh` fixtures of
`plugins/openspec/hooks/test-fixtures.mjs` (their `sleep` part stays); any caller of `makeGh`;
`scripts/test-map.json`, since no file is added or moved (H-5).

## Acceptance criteria

- AC-1: U7 passes without sleeping or racing a timeout: the fake spawner reports the timeout, two identical read-only calls inside `withReadOnceGh` reach it twice, and both results have `timedOut: true`.
- AC-2: With the machine under load above 11 (synthetic `yes > /dev/null` processes), `node --test plugins/openspec/hooks/merge-setup.test.mjs` passes three runs in a row; one run on the base commit under the same load is recorded beside them.
- AC-3: No behaviour changes: `makeGh` called with three arguments returns what it returned before, and the rest of the merge-setup suite passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirement "A GitHub read that fails is asked again" of
`openspec/specs/roadmap-coordination/spec.md`, scenario "A read that times out" ("`gh` receives it twice and
both calls report the timeout"), already states what U7 proves; the runner keeps that behaviour, and only
the test's way of standing in for `gh` changes (the fake spawner is the `gh` start the scenario counts). No
requirement text changes, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `devkit-openspec` only (`plugins/openspec/hooks/merge-setup.mjs`, one signature, one call and
  its comment, and its test file). No agent, skill, document, ADR or other pack changes. `merge-setup.mjs`
  is one of the three files consumer CI downloads (ADR 0048's context); it gains no import, so that stays
  three files.
- Tests: at `--own-files --direct` the own files select the two `direct` entries of `merge-setup.mjs`
  (`merge-setup.test.mjs`, `roadmap-board-gh-once.test.mjs`) plus the five `scanners` of rule S8 (the own
  test file is a test file under `plugins/`): 7 files expected. At `--own-files`, the 64 `files` entries of
  `merge-setup.mjs` (the test file among them) plus the scanners: 67 expected. The runs' `selected` lines
  are the record (H-5).
- Decisions cited: ADR 0041 decisions 1 to 3 (a test of a decision takes the facts a tool would give and
  starts no tool where it can; a converted test keeps its name and what it asserts; the ADR's context
  already names `makeGh` as the hooks' injectable `gh`), ADR 0026 (the suite runs every test, no skip),
  ADR 0036 and ADR 0037 decision 5 (the gates' selections; the runner holds new files while the load is at
  or above the core count, which is why the load runs of AC-2 call `node --test` directly), ADR 0034 (the
  release note). No ADR is written or needed: the change adds a test seam of the kind ADR 0041 already
  decided, to a runner that ADR already calls injectable.
- Dependencies: `board-read-fits-pane-limit` (delivered,
  `openspec/changes/archive/2026-12-07-board-read-fits-pane-limit/`), which wrote U7 and the read-once memo.
  Overlap: the in-flight `train-pr-guard-loose-ends` names `merge-setup.mjs` in its proposal as one of the
  three downloaded files, but does not edit it. Open decisions inherited: none.
- Exit criteria: the gates of tasks 1.6 and 2.3, each part its own `pass` row in `evidence.md`; the red runs
  of tasks 1.2 and 1.5 and the load runs of task 2.2 recorded there with their proof files;
  `openspec validate merge-setup-timeout-test-load --type change --strict`.
