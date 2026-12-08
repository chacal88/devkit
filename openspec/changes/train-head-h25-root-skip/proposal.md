<!-- devkit-stage proposal result=passed attempt=1 commit=219dbd48f5c174ad6fe4556e22a0a66651ee233f -->
# Proposal

Change: `train-head-h25-root-skip` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `train-head-h25-root-skip` of
`openspec/roadmaps/train.md`; the code-quality and test-coverage reviews of the delivered change
`openspec/changes/archive/2026-12-07-train-head-orphan-registration/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the branch at
`219dbd48`, opened on `main` at `39107512` (train 96); `origin/main` as last fetched is that same commit,
and no fetch was made for this plan.

## Why

Test H25 of `plugins/openspec/hooks/train-head.test.mjs` (`train-head-gate H25 a head whose folder cannot
be deleted keeps its registration and its administrative folder`, line 688 at the plan base) makes a
folder of mode `0500` inside a head worktree and asserts that `dropHead` throws `EACCES`, `EPERM` or
`ENOTEMPTY`. Root ignores the mode, so as root the folder is deleted, `dropHead` does not throw and H25
fails for a cause that is not a defect of `train-head.mjs`. The reviews of `train-head-orphan-registration`
named this as a nit. The suite skips no test for root outside `plugins/compozy`: `check_no_skipped_tests` of
`scripts/check.py` (the suite runs every test, ADR 0026) refuses a `skip`, `only` or `todo` test under
`plugins/`, and exempts `skip` and `todo` only in `plugins/compozy`, whose tests skip themselves when the
`compozy` program is not installed. The same root guard already exists inside a test body:
`plugins/openspec/hooks/refused-commit.test.mjs` line 433 prints a `t.diagnostic` line instead of its
`0500` case when `process.getuid() === 0`, and H25 takes that shape.

## What Changes

- `plugins/openspec/hooks/train-head.test.mjs`: H25 gains two lines at the top of its body, a comment line
  and an early return,
  `if (process.getuid() === 0) return t.diagnostic('H25 does not hold as root: a folder of mode 0500 does not stop root');`.
  The test's first line, the rest of its body and every assertion stay byte for byte as they are (H-2 of
  [tasks.md](tasks.md)); the file's diff is 2 added lines and 0 removed. As root the body returns before
  `realGit(t)` and the `chmod`, prints the diagnostic line and the test is reported as pass, not skipped:
  a `node:test` `skip` option, the shape first planned, is refused by `scripts/check.py` (ADR 0026), and the
  owner's delegate chose the early return (2026-12-08). As any other user the condition is false and the
  test runs as today.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: any other test of the file, among them `train-head-gate H11 an error after the command ran
leaves the command's output in --output` (line 804), which also relies on `chmod 500` through the step's
command and is left as it is, as `requirements.md` puts every other test out of scope (a later roadmap
line can take it); any production file, under `plugins/` or `scripts/`; `scripts/test-map.json` (no file
is added or moved); a run as root, which this Mac cannot make (the evidence gives a reasoned note, H-4).

## Acceptance criteria

- AC-1: As root, H25 does not run its body: it prints a diagnostic line and is reported as pass (not
  skipped, not failed); ADR 0026 forbids a skipped test, so the roadmap line's `skips itself` is delivered
  as an early return.
- AC-2: As a normal user, H25 still runs and passes, unchanged in what it asserts.
- AC-3: No behaviour of any other test or of production code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds an early return for root to one test; no behaviour of a hook, skill or agent changes, and no
requirement of `openspec/specs/` describes the suite's tests, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/train-head.test.mjs` (two lines added, none removed). No pack's shipped behaviour
  changes (`packs: []`).
- The invariant H25 pins is unchanged: H20 to H25 pin that the step leaves no worktree of its own
  registered, and H25 its edge, that a head whose folder cannot be deleted keeps its registration and its
  administrative folder (the comment at line 573). Layer: the hook test of `hooks/train-head.mjs` on real
  git (`realGit(t)`, ADR 0041 decision 5). Suite: `train-head.test.mjs`, in a process of its own, listed
  under `slow` in `scripts/test-map.json`.
- Tests: the own file is a suite test file, so `--own-files --direct` and `--own-files` both select it
  (rule S1 of `selectTests` in `scripts/test-suite.mjs`) and the five scanners of rule S8 (`git-seam`,
  `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`). Grep at the plan base: no file other than
  `train-head.test.mjs` names H25 or the `train-head-gate H2` tests, so no other test pins the changed lines.
- Decisions cited: ADR 0026 (the suite runs every test; `check_no_skipped_tests` of `scripts/check.py`
  refuses a skipped test outside `plugins/compozy`); ADR 0036 decision 2 (the selection of a change's own files) and decision 4 (each
  selective gate part its own passing row); ADR 0037 decision 5 (the direct tier); ADR 0041 decision 5
  (H25 stays on real git); ADR 0034 decision 2 (the release note). No ADR is written or needed.
- Dependencies: `train-head-orphan-registration` (delivered,
  `openspec/changes/archive/2026-12-07-train-head-orphan-registration/`), which wrote H25. Open decisions
  inherited: none.
- Exit criteria: the runs of tasks 1.2 to 1.6 of [tasks.md](tasks.md), and
  `openspec validate train-head-h25-root-skip --type change --strict`.
