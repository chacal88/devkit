<!-- devkit-stage proposal result=passed attempt=1 commit=417c464190695a5758e37f4a7a22bb07e1eadb7f -->
# Proposal

Change: `unreadable-action-fake-git` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `unreadable-action-fake-git` of
`openspec/roadmaps/suite.md`; the review of the delivered change
`openspec/changes/archive/2026-12-06-criteria-reader-shapes-and-root-fixture/`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the
branch at `417c4641`, opened on `main` at `5728575d`; `origin/main` as last fetched is that same commit, and
no fetch was made for this plan.

## Why

The test `round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the
board still prints` of `plugins/openspec/hooks/roadmap-named.test.mjs` (line 1296 at the plan base) still
calls `realGit(t)`. Its reason, `R-unreadable`, came from a fixture of mode `000` that the fake git read and
real git did not; `criteria-reader-shapes-and-root-fixture` replaced that fixture by a directory named
`.openspec.yaml`, and its recorded probe (`proof/fake-git-probe.txt` of that change) ran the test on the fake
with the line removed: the four assertions pass. The line is now a stale exception to ADR 0041 decision 3
(the suite's tests run on a fake git by default) that its review named as a nit.

## What Changes

- `plugins/openspec/hooks/roadmap-named.test.mjs`: in that one test, the line
  `realGit(t); // R-unreadable: ...` is removed and the test's then unused parameter `t` goes, so its first
  line ends `board still prints', () => {`. Its name, its fixture and its four assertions stay byte for byte;
  the file's diff is 1 line added and 2 removed (the first line rewritten, the `realGit` line dropped). The
  `realGit` import stays: three other tests of the file (lines 1422, 1428 and 1434 at the plan base) use it.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: the other `realGit(t)` lines of this file and of every other file; splitting
`roadmap-named.test.mjs` (the roadmap line `roadmap-named-split`, a sibling that will touch the same file
later); any production file under `plugins/` or `scripts/`; `scripts/test-map.json` (no file is added or
moved); any document or ADR.

## Acceptance criteria

- AC-1: `unreadable-action-on-both-gits` — that test holds no `realGit` call, keeps its name and assertions,
  and passes on the default git of the suite (the fake) and with `DEVKIT_SUITE_GIT=real`.
- AC-2: `unreadable-action-still-goes-red` — on the fake git the test fails when the `.openspec.yaml` of the
  change stays a readable file, so it still tells an unreadable action from a readable one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change moves one test from real git to the fake the suite already defaults to. The requirement
`The suite's converted tests run on a fake git unless the real-git switch is set` of
`openspec/specs/test-suite/spec.md` already asks for it, and `The real layer stays on real git` does not hold
this test (it reads no repository for real, and its state is one the fake holds, as the probe showed). No
requirement changes, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/roadmap-named.test.mjs` only (one test's first two lines). No pack's
  shipped behaviour changes (`packs: []`). No behaviour changes.
- The changed test's invariant, layer and suite (H-2 of [tasks.md](tasks.md)): it pins that a named
  roadmap's change whose action the board cannot read stays under "Outside the roadmap" and the board still
  prints (the invariant comment at line 1252); its layer is `roadmap-loop.mjs#collectRoadmap` and
  `#boardRows` through `status`; its suite is `roadmap-named.test.mjs`, in a process of its own, under `slow`
  in `scripts/test-map.json`. Only the git it runs on changes, from real to the file's fake (`fakeGitFile()`,
  line 26) by default; with `DEVKIT_SUITE_GIT=real` it still runs on real git.
- Tests: the own file is a suite test file, so `--own-files` selects it (rule S1 of `selectTests` in
  `scripts/test-suite.mjs`) and the six scanners of the map (rule S8). Grep at the plan base: no file but
  `roadmap-named.test.mjs` and the change folders under `openspec/changes/` names `R-unreadable` or this
  test's name, and no file under `plugins/` or `scripts/` holds a regex source for `realGit` (the
  text `realGit\(`), so no scanner counts or pins the dropped line.
- Decisions cited: ADR 0041 decisions 3, 4 and 5 (fake by default, the real-git switch, the real layer);
  ADR 0026 (the suite runs by file); ADR 0036 decision 4 (each selective gate part its own passing row);
  ADR 0034 decision 2 (the release note). No ADR is written or needed.
- Dependencies: `criteria-reader-shapes-and-root-fixture` (delivered,
  `openspec/changes/archive/2026-12-06-criteria-reader-shapes-and-root-fixture/`), which wrote the directory
  fixture and the probe. Open decisions inherited: none.
- Exit criteria: the runs and checks of tasks 1.1 to 1.6 of [tasks.md](tasks.md); the gates
  `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` (tasks 1.7 and 1.8); and
  `openspec validate unreadable-action-fake-git --type change --strict` (task 1.9).
