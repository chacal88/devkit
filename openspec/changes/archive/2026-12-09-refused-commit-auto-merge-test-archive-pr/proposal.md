<!-- devkit-stage proposal result=passed attempt=1 commit=bfcb01abf5261d86a0466f39f34453aa6a0bd0d4 -->
# Proposal

Change: `refused-commit-auto-merge-test-archive-pr` · Date: 2026-12-08 · Owner: the owner · PRD / tech
spec: n/a (sources: `requirements.md`, `design.md`, `release.md`, `specs/change-delivery/spec.md`;
ADR 0048, ADR 0055). Script: `devkit-lite`. Plan base: the branch at `bfcb01ab` (`origin/main` at
`68a56f0f`, train 107). Roadmap line: `refused-commit-auto-merge-test-archive-pr` of
`openspec/roadmaps/train.md` (Round 97).

## Why

`refused-commit-auto-merge-on` made the delivery checker turn off an auto-merge while a refused commit
is held, but after the merge it reads one archive pull request only, the one to the default branch
(`state.archive.pr`). In a `two-prs` archive the checker also reads the archive pull request to the
test branch (`state.archive.testPr`); an auto-merge the owner enabled on it by hand stays on while the
refused commit is held, so GitHub can still merge that pull request (declared by the retro of
`refused-commit-auto-merge-on`, 2026-12-08).

## What Changes

- `nextStep` in `plugins/openspec/hooks/deliver-check.mjs`, row R0: after the merge (`state.archive`
  set) the rule reads the archive pull requests in order, the one to the default branch
  (`state.archive.pr`) first and the one to the test branch (`state.archive.testPr`) second; the first
  of them that is `OPEN` with `autoMerge === true` gives the existing `disable-auto-merge`, with its
  `number` and the hold's `why` `refused-commit`, `sha` and `refused`, and the reason the rule already
  writes. With neither, R0 answers `blocked` exactly as today. Before the merge (no `state.archive`) it
  reads `state.pr` alone, as today. No new step name, no second marker reader, no new fact read from
  GitHub (`testArchiveFacts` already builds `testPr` with `archivePrFacts`, so `state`, `number` and
  `autoMerge` are read as for the default branch's).
- `openspec/roadmaps/train.md`: the line `refused-commit-auto-merge-test-archive-pr` is ticked.

Non-goals: reading the commits of the test-branch archive branch for the marker (the marker reader is
unchanged); the change's own test-branch pull request before the merge; the `pr`-mode change pull
request without a train (the next roadmap line, `refused-commit-auto-merge-pr-mode`); the token-budget
hold (the previous line, `refused-commit-auto-merge-budget`); any change to `change-loop.mjs`,
`delivery-row.mjs`, `digestPlan` or the train-number read of a record file name in
`deliver-check.mjs`; any edit of `docs/openspec-flow.md` or `ship-change/SKILL.md` (design D-3: no
sentence there names which archive pull request is read).

## Acceptance criteria

- AC-1 `test-archive-disabled`: in a `two-prs` project whose change is merged, with a marked commit unpushed on `chore/archive-feat`, the archive pull request to the default branch not open with auto-merge on, and the test-branch archive pull request open with auto-merge on, `nextStep` returns `disable-auto-merge` with that pull request's number and `why` `refused-commit`.
- AC-2 `default-first`: with both archive pull requests open with auto-merge on, the step names the pull request to the default branch; once it is off, the next step names the test-branch one; once both are off, `blocked` with `why` `refused-commit`.
- AC-3 `test-archive-not-read`: a test-branch archive pull request that is not open, whose auto-merge is off, or that does not exist gives `blocked`, never `disable-auto-merge`.
- AC-4 `no-archive-same`: with no `state.archive` (the change not merged) the rule reads `state.pr` alone, and a project without a test branch is unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: the requirement "A commit the commit agent refused holds the delivery checker"
  names the test-branch archive pull request as the second pull request judged after the merge, and
  gains four scenarios (`specs/change-delivery/spec.md`, design D-4).

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/deliver-check.mjs` (R0 of `nextStep` only). Patch
  release (`release.md`).
- `plugins/core`, `plugins/compozy`, `plugins/panel`: no file. The loop (`change-loop.mjs`) hands
  every `disable-auto-merge` with `why` `refused-commit` to the session whatever its `number`
  (`refusedOff`, refused-commit-auto-merge-on D-3), and the CompozyOS driver reads the same action.
- Consumer CI: `deliver-check.mjs` gains no import (push-after-refused-commit T11 keeps it so).
- Docs: none (design D-3). `openspec/roadmaps/train.md` (one tick).
- Tests: `plugins/openspec/hooks/refused-commit.test.mjs` (Q-1 to Q-4, C-1). No test file is added,
  so `scripts/test-map.json` is not edited (`refused-commit.test.mjs` is in the `direct` entry of
  `deliver-check.mjs`).

## Dependencies

- `refused-commit-auto-merge-on` (archived 2026-12-08, on `origin/main`): the `disable-auto-merge`
  branch of R0 and the requirement this delta modifies in `openspec/specs/change-delivery/spec.md`.
- `delivery-models` (archived, on `origin/main`): `testArchiveFacts` and `state.archive.testPr`.

## Exit criteria

- No phase gate: the one selective gate is the evidence gate, `node scripts/test-suite.mjs --own-files`, with `python3 scripts/check.py` run apart.
- Phase 2 (evidence): validation, then the one selective gate `node scripts/test-suite.mjs --own-files`
  green, after the loop's merge of the base if one is due.
- `openspec validate refused-commit-auto-merge-test-archive-pr --type change --strict`,
  `claude plugin validate .` and `python3 scripts/gen-catalog.py --check` pass.

## Decisions cited

- ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), decision 2 and its Note of
  refused-commit-auto-merge-on (2026-12-08): the `disable-auto-merge` step comes ahead of the hold for
  "the pull request the loop judges (the change's, or the archive's after the merge)".
- ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 3 and its amendment line: the
  hold now lives in ADR 0048's dated Note; the marker reading is unchanged.
- ADR 0018 (`docs/adr/0018-the-delivery-model-is-chosen-per-project.md`), decision 2: in `two-prs`
  devkit enables auto-merge on neither archive pull request, so an auto-merge on the test-branch one
  is the owner's own; this change only turns it off.
- ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), Decision: an archive PR's auto-merge is
  disabled "as soon as one of those stops holding".
- ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), decision 1: the step is
  derived on every read; nothing is stored.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; no task writes a
  version.

No ADR is written or edited: ADR 0048's Note already names "the archive's" pull request after the
merge, and a `two-prs` archive has two (design, "The ADR scope sentence").

## Open decisions inherited

None.
