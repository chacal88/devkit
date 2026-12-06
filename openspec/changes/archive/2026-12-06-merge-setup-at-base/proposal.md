<!-- devkit-stage proposal result=passed attempt=1 commit=6b433bf0094fc89d72ec2599697872ba2cc39838 -->
# Proposal

Change: `merge-setup-at-base` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the line of `openspec/roadmaps/coordinator.md`, found by `helper-conductor`'s
real run of 2026-11-29; `release.md`). Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`,
H-1 to H-5). Plan base: `6b433bf` (`main` at `c9d1feb`, which holds `coordination-cleanup`).

## Why

`mergeSetup` (`plugins/openspec/hooks/merge-setup.mjs`) reads the reviews workflow at the change
branch's `HEAD`, so a `/devkit setup` done on the default branch while a change or an archive is open
holds that item at `stop-merge-setup` until its branch merges the base by hand. Reading the file from
the base is no fix: the strict ruleset merges the item only once its branch holds the base, and the
`pull_request` workflow runs from the merge commit, which a branch in conflict does not get. The cure
is the base merge itself, which the loop already does for a branch behind its base (`update-branch`).

## What Changes

- `plugins/openspec/hooks/merge-setup.mjs`: `mergeSetup` returns one more field, `atBase: true`, only
  when the workflow file at `HEAD` is the single missing fact and `git cat-file -e
  origin/<default branch>:.github/workflows/devkit-reviews.yml` succeeds (a local read, no fetch).
  Otherwise the field is absent. `ok`, `missing`, `defaultBranch` and `error` do not change.
- `plugins/openspec/hooks/deliver-check.mjs`, at its two `stop-merge-setup` rows (the change phase,
  before any work, and the archive phase, row P2): with `atBase` the step is `update-branch` with the
  pull request's number in place of the stop, when that pull request is open, the local head is its
  head, nothing in it is uncommitted, it has no conflict with the base, the project runs no delivery
  train, and (in the change phase) the change has no release note. In every other `atBase` case the
  stop stays and its reason adds `the branch must merge origin/<base>, which holds
  .github/workflows/devkit-reviews.yml`. The JSON `merge.setup` object keeps its two keys.
- `docs/openspec-flow.md`: the preflight table, the `update-branch` step line, row P2 and the
  `blocked: merge setup` troubleshooting row say the same.
- New tests in four existing test files (`merge-setup.test.mjs`, `deliver-check-merge-mode.test.mjs`,
  `deliver-check-archive-phase.test.mjs`, `delivery-train-archives.test.mjs`); no test file is added, no
  existing test is edited, and `scripts/test-map.json` is not edited.

Non-goals: reading the workflow at the base as proof that the branch is set up; the other three facts
(auto-merge, the merge method, the required check), which stay blocking; how `update-branch` runs
(`gh pr update-branch`, then `git pull --ff-only`); `project-loop.mjs` and `train-loop.mjs`, which call
`mergeSetup` and read only `ok` and `missing`; the `ship-change` stop row, which reports `next.missing`;
an `assign-release` for a change with a release note and a step for a train project (both keep the stop,
`tasks.md` D-2 and D-3).

## Acceptance criteria

- AC-1: `workflow-only-at-base-updates`: with an open PR, the workflow missing at HEAD, present on `origin/<default>` and the three other facts met, `nextStep` is `update-branch` with the PR number.
- AC-2: `other-fact-keeps-stop`: with the workflow missing at HEAD and at the base but also another fact missing (or the workflow present at the base and another fact missing), `nextStep` is `stop-merge-setup`.
- AC-3: `no-base-ref-keeps-stop`: with no `origin/<default>` locally, or the file absent there, the step stays `stop-merge-setup`.
- AC-4: `no-pr-keeps-stop`: with the workflow only at the base and no open PR, the step is `stop-merge-setup` and its text says the branch must merge `origin/<base>`.
- AC-5: `at-base-field`: `mergeSetup` returns `atBase: true` only in the case of AC-1 and never changes `ok` or `missing`.
- AC-6: `both-phases`: the change phase and the archive phase give the same answer in the case of AC-1.
- AC-7: `consumer-files-alone`: no import outside the three consumer files is added.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: three ADDED requirements, "A reviews workflow committed only on the base updates
  the branch", "The merge setup stop names the base merge when the base alone holds the workflow" and
  "The base's workflow is read locally and only for the workflow fact"
  (`specs/change-delivery/spec.md`). The existing requirement "The delivery checker waits for pending
  checks while merge mode is not set up" is not edited: its scenarios hold for every case that still
  answers `stop-merge-setup`, and the first ADDED requirement states the case that no longer does.

## Impact

- devkit-openspec: `merge-setup.mjs` and `deliver-check.mjs` (`release.md`: patch). Both are two of the
  three files consumer CI downloads alone (`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`); neither
  gains an import of another file (`deliver-check.mjs` adds the name `WORKFLOW_PATH` to its existing
  `./merge-setup.mjs` import).
- Repository: `docs/openspec-flow.md`, four test files.
- Projects: a change or an archive opened before `/devkit setup` committed the workflow on the default
  branch is updated from its base by the loop instead of stopping, once the loop has fetched the base;
  `mergeSetup` runs one more local `git cat-file -e` only when the workflow is the one missing fact.

Dependencies: none open. `helper-conductor` (archived) found the defect. `python3 scripts/check.py`
refuses `docs/adr/coordination-cleanup.md` only when run on the base branch, a defect repaired elsewhere;
on this branch at the plan base it passes, and this change does not touch that file.

Exit criteria: the gates of `tasks.md` (`node scripts/test-suite.mjs --own-files --direct` and `python3
scripts/check.py` at phase 1, `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` at
phase 2), each touched test file alone, the touched test files once on real git, and `openspec validate
merge-setup-at-base --type change --strict`.

Decisions cited: ADR 0002 (merge mode, the strict ruleset, the preflight), ADR 0003 (the archive PR's
auto-merge needs it not behind its base), ADR 0022 decision 2 (a train change is never sent to
`update-branch`), ADR 0034 (the release note; no task bumps a version), ADR 0036 and ADR 0037 (the
selective gates and the map), ADR 0041 (the suite's fake git and its real-git switch), ADR 0048 (the three
files consumer CI downloads import nothing else). No new ADR: the change answers one more case with an
existing step. Open decisions inherited: none.
