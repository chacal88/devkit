<!-- devkit-stage proposal result=passed attempt=1 commit=becf59a16606cab0923ccfcc6c94fb55460a562d -->
# Proposal

Change: `train-head-chmod-tests-root-guard` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the retro of the delivered change
`openspec/changes/archive/2026-12-08-train-head-h25-root-skip/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the branch at
`becf59a1`, opened on `main` at `3784d582` (train 105); `origin/main` as last fetched is that same commit,
and no fetch was made for this plan.

## Why

Test `train-head-gate H11 an error after the command ran leaves the command's output in --output` of
`plugins/openspec/hooks/train-head.test.mjs` (line 806 at the plan base) gives the step a command that ends
with `chmod 500 locked`, so that the removal of the head worktree fails once the run is over and the step
answers an error. Root ignores the mode: as root the folder is deleted, the step does not answer an error and
the test fails for a cause that is not a defect of `train-head.mjs`. H25 of the same file had the same premise
and was given an inline early return for root by `train-head-h25-root-skip`, whose retro declared this line.
A `node:test` `skip` option is not available: `check_no_skipped_tests` of `scripts/check.py` refuses a
skipped test under `plugins/` outside `plugins/compozy` (the suite runs every test, ADR 0026).

## What Changes

- `plugins/openspec/hooks/train-head.test.mjs`: the H11 test named above gains two lines at the top of its
  body, before `realGit(t);`: a comment line naming the premise and an early return,
  `if (process.getuid() === 0) return t.diagnostic('H11 an error after the command ran does not hold as root: a folder of mode 0500 does not stop root');`,
  the shape H25 uses at line 690 (inline, no helper). The test's first line, the rest of its body and every
  assertion stay byte for byte as they are; the file's diff is 2 added lines and 0 removed (H-2 of
  [tasks.md](tasks.md)). As root the body returns before `realGit(t)` and `noted(...)`, so no project is made
  and no `chmod` runs; it prints the diagnostic line and the test is reported as pass, not skipped. As any
  other user the condition is false and the test runs as today.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: any other test of `train-head.test.mjs` (the roadmap line's "the locked-folder step test" is this
same H11 test, `requirements.md`; the file's other `chmodSync` calls set mode `0o755` on hook scripts, or
restore `0o700`, and rely on no blocked deletion); any production file under `plugins/` or `scripts/`,
`train-head.mjs` among them; any other test file; a shared root-guard helper (`requirements.md`, out of
scope); `scripts/test-map.json` (no file is added or moved); a run as root, which this Mac cannot make (the
evidence gives a reasoned note, H-4).

## Acceptance criteria

- AC-1: as a normal user, the H11 test `an error after the command ran leaves the command's output in --output` runs its whole body and passes as before.
- AC-2: as root (uid test forced to 0 on a scratch copy of the test file), the same test prints a `t.diagnostic` line naming H11 and returns before creating a project, and the file's other tests are unaffected.
- AC-3: `python3 scripts/check.py` is clean (no `skip` option under `plugins/`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds an early return for root to one test; no behaviour of a hook, skill or agent changes,
and no requirement of `openspec/specs/` describes the suite's tests, so no spec delta is written and the
change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/train-head.test.mjs` (two lines added, none removed). No pack's shipped
  behaviour changes (`packs: []`).
- The invariant the test pins is unchanged: the file of `--output` holds the command's whole output (the
  comment at line 757), here when the step ends in an error after the command ran. Layer: the hook test of
  `hooks/train-head.mjs` on real git (`realGit(t)`, ADR 0041 decision 5). Suite: `train-head.test.mjs`, in a
  process of its own, listed under `slow` in `scripts/test-map.json`.
- Tests: the own file is a suite test file, so `--own-files` selects it (rule
  S1 of `selectTests` in `scripts/test-suite.mjs`) together with the map's scanners. Grep at the plan base: no
  file under `plugins/` or `scripts/` other than `train-head.test.mjs` names `an error after the command ran`,
  so no other test pins the changed lines.
- Decisions cited: ADR 0026 (the suite runs every test; no `skip`); ADR 0034 (the release note; no version
  bump in a task); ADR 0036 (the selection of a change's own files, each selective gate part its own row);
  ADR 0037 decision 5 (the direct tier); ADR 0041 decision 5 (the test stays on real git). No ADR is written
  or needed.
- Dependencies: `train-head-h25-root-skip` (delivered,
  `openspec/changes/archive/2026-12-08-train-head-h25-root-skip/`), which set the inline shape. Open
  decisions inherited: none.
- Exit criteria: the runs and checks of tasks 1.1 to 1.8 of [tasks.md](tasks.md), the gates of tasks 1.9 and 1.10, and
  `openspec validate train-head-chmod-tests-root-guard --type change --strict`.
