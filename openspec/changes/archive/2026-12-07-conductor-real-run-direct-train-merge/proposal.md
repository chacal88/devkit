<!-- devkit-stage proposal result=passed attempt=1 commit=c5c0a96403c6c03a1c8a275408ede8fa2d8a18f6 -->
# Proposal

Change: `conductor-real-run-direct-train-merge` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the roadmap line of
`openspec/roadmaps/coordinator.md`, "Round 30"; helper-conductor's `design.md` D-38 (a)1 and its proof
folder, `openspec/changes/archive/2026-11-30-helper-conductor/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md)). Plan base: the branch at
`c5c0a964`; no fetch was made for this plan.

## Why

The `merge-train` step of `plugins/openspec/hooks/train-loop.mjs` (line 931; helper-conductor D-38
(a)1, defect 15) merges a train pull request GitHub reports `CLEAN` directly, with `gh pr merge <number>
--merge --match-head-commit <head> --body <text>`. No real run has taken it: in round 5 (2026-11-30,
`proof/run-real-6.md` of the archived helper-conductor) both trains' required check was still running
when the train's session read the pull request (`BLOCKED` at 00:03:36, `CLEAN` at 00:03:42,
`run-real-6/train-polls.txt`), so the step was `enable-auto-merge` and GitHub's auto-merge merged them
(merge commit body `train 1: item-m`, `run-real-6/train-1-merge-commit-body.txt`). Only the unit rows of
`delivery-train-next.test.mjs` (lines 237 to 362) and the simulated whole way of
`delivery-train-after.test.mjs` (line 1734) prove it.

## What Changes

- One real conducted run on a fresh scratch project with its own scratch GitHub repository, set up so
  that the train pull request is `CLEAN` when the train's tick session reads it: the repository's only
  required check, `devkit-reviews`, comes from a workflow of the scratch that runs on `push` (no
  `pull_request` trigger) and succeeds at once, so the check is green on the train head from the push of
  `train/<n>`, before `open-train-pr`, and no check of the pull request's own event is pending at the
  read.
- The run's readings, under `openspec/changes/conductor-real-run-direct-train-merge/proof/`: the
  `merge-train` step at the read and its exact call, the merge commit's body on the scratch's `main`,
  the three equal SHAs, the `train-end --kind merged` call and the run file's `train.claim` null after
  it, the scheduled task created and deleted.
- A defect the run finds becomes one line of `openspec/roadmaps/coordinator.md` (not a fix).
- `.openspec.yaml` sets `skip_specs: true`; `release.md` releases no pack (`packs: []`).

Non-goals: fixing any defect the run finds; the other lines of round 30 (the idle train claim,
`write-refused`, the typed train pull request refusals, the owner's typed run); taking the item to its
archive (it may get there, nothing reads it); any merge, train, tag or push in the devkit repository
other than this change's own branch and pull request.

## Acceptance criteria

- AC-1: In the real run, a train pull request whose check is green before the read is merged by the `merge-train` step directly (not by GitHub's auto-merge); the run's proof file shows the step's line and the merge.
- AC-2: The merge commit's body on the scratch repository's `main`, read with `git log -1 --format=%B <sha>`, carries the direct-merge text and not the auto-merge text of round 5; the proof file quotes it.
- AC-3: The three SHAs (train branch head at the read, `headRefOid`, `--match-head-commit` value) are equal; the proof file shows the three values.
- AC-4: The ledger or hook line of the run records `train-end merged` for that train, and the train claim is released.
- AC-5: Every outcome of the run (including any defect it finds) is written in `proof/` before the first review round; a defect found becomes one line of `openspec/roadmaps/coordinator.md`, not a fix.
- AC-6: No behaviour of the product changes: no file under `plugins/` or `scripts/` is edited.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change proves, on a real host, a behaviour helper-conductor already delivered and specified
(its D-38 (a)1 rule: `openspec/specs/roadmap-conductor/spec.md`, requirement "Every end of the train's
drive releases the train's claim", scenario "A train pull request GitHub can merge now");
no requirement text changes, so no spec delta is written, the `specs` stage has no file, and the change
sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: none of the packs. Files written: this change's folder (`proof/`, `evidence.md` by the
  verifier, the reviews) and, only when the run finds a defect, one line of
  `openspec/roadmaps/coordinator.md`. No file under `plugins/`, `scripts/` or `docs/` is edited; no test
  is added or moved, so `scripts/test-map.json` is not edited.
- Outside the repository: the scratch folder `~/devkit-proof/cdm-scratch/` and the private scratch
  repository `chacal88/cdm-scratch`, whose creation is the owner's decision (the first run task waits
  for it); one scheduled task of the desktop app, deleted at the run's end. The scratch repository is
  deleted after the run only on the owner's word.
- Dependencies: helper-conductor (archived 2026-11-30), which delivered `merge-train`, the train claim
  and `train-end`; its recipe `proof/real-run-recipe.md` sections 0, 2, 6b and 6c, used with the setup
  findings of round 5 (`run-real-6.md`, "Findings of the recipe and the run").
- Decisions cited: ADR 0022 (the delivery train), ADR 0044 (a roadmap run conducted by one scheduled
  task), ADR 0034 (the release note), ADR 0036 (the selective gate). Open decisions inherited: none.

Exit criteria: the readings of AC-1 to AC-4 in `proof/` before the first review round; `env
TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3` passes (it selects
no test file); `python3 scripts/check.py` passes; `openspec validate conductor-real-run-direct-train-merge
--type change --strict` passes; `git diff --name-only origin/main` lists no path under `plugins/` or
`scripts/`.
