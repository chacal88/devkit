<!-- devkit-stage proposal result=passed attempt=1 commit=cd68dc4a5c333b2345cd1fd9c071fd1f79c56215 -->
# Proposal

Change: `refused-commit-auto-merge-pr-mode` · Date: 2026-12-09 · Owner: the owner · PRD / tech spec: n/a
(sources: `requirements.md`, `design.md`, `release.md`, `specs/change-delivery/spec.md`; ADR 0048, ADR
0055). Script: `devkit-lite`. Plan base: the branch at `cd68dc4a` (`origin/main` at `68a56f0f`, train
107). Roadmap line: `refused-commit-auto-merge-pr-mode` of `openspec/roadmaps/train.md` (Round 97).

## Why

`refused-commit-auto-merge-on` made the delivery checker turn off an auto-merge while a refused commit
is held, but `collectState` reads the change pull request's auto-merge only in `merge` mode or with a
delivery train. In `pr` mode without a train `state.pr.autoMerge` is never set, so an auto-merge the
owner enabled by hand on the change pull request stays on while the refused commit is held, and GitHub
can still merge that pull request (declared by the retro of `refused-commit-auto-merge-on`,
2026-12-08).

## What Changes

- `collectState` in `plugins/openspec/hooks/deliver-check.mjs`: the refused commits are read once
  before the change pull request (on the heads the change phase judges), and while one is held in `pr`
  mode the pull request is read with the merge fields (`autoMergeRequest`, `mergeStateStatus`,
  `isDraft`) and the state's `pr` carries `autoMerge` and `mergeStateStatus`, as in `merge` mode (design
  D-1). R0 of `nextStep` then gives the existing `disable-auto-merge` with the pull request's `number`
  and the hold's `why` `refused-commit`, `sha` and `refused`, unchanged. No new step name, no second
  marker reader, no edit of `nextStep`.
- With no refused commit held, every `gh` read, state field and report field of a `pr`-mode change is
  what it is today; `plan` mode reads as today with or without a held commit; `merge` mode and a train
  project read and answer as today. The JSON report of a `pr`-mode change gains no field in either case
  (it carries no `merge` object and its `pr` stays `{ number, url }`; design D-2).
- `refused-commit.test.mjs`: the label of refused-commit-auto-merge-on R-3 that names `pr` mode as the
  not-read case is reworded (design "Tests that pin the old behaviour").
- `openspec/roadmaps/train.md`: the line `refused-commit-auto-merge-pr-mode` is ticked.

Non-goals: enabling auto-merge in `pr` mode or any other row of `nextStep`; reading the auto-merge of a
pull request other than the change's own (the archive pull requests are already read; a `two-prs`
change's own pull request to the test branch stays unread); any change to `change-loop.mjs`,
`delivery-row.mjs`, `digestPlan` or the train-number read of a record file name; R0 of `nextStep`
(edited by `refused-commit-auto-merge-test-archive-pr`, PR 515); any edit of `docs/openspec-flow.md`,
`ship-change/SKILL.md` or `docs/adr/` (design D-3, D-4).

## Acceptance criteria

- AC-1 `pr-mode-disabled`: in `pr` mode without a train, with a marked commit unpushed on the change's branch and the change pull request open with auto-merge on, `deliver-check` returns `disable-auto-merge` with that pull request's number and `why` `refused-commit`.
- AC-2 `pr-mode-off-blocked`: with the same commit and auto-merge off, or the pull request not open, it returns `blocked` with `why` `refused-commit`.
- AC-3 `pr-mode-no-refused-same`: with no refused commit in `pr` mode without a train, the state carries no `autoMerge` and the `gh` read asks for the same fields as before.
- AC-4 `merge-and-train-same`: `merge` mode and a train project read and answer as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: the requirement "A commit the commit agent refused holds the delivery checker"
  says that a held commit makes the checker read the change pull request's auto-merge in `pr` mode, and
  that with none held the `pr`-mode read is unchanged; its scenario "A pull request that is not open,
  or an auto-merge not read" no longer names a `pr`-mode change pull request, and four scenarios are
  added (`specs/change-delivery/spec.md`, design D-5).

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/deliver-check.mjs` (`collectState` only). Patch release
  (`release.md`).
- `plugins/core`, `plugins/compozy`, `plugins/panel`: no file. The loop hands every
  `disable-auto-merge` with `why` `refused-commit` to the session whatever the ship mode (`refusedOff`,
  change-loop.mjs line 1541; `deliveryRow`, delivery-row.mjs line 275); L-4 pins that chain in `pr`
  mode.
- Consumer CI: `deliver-check.mjs` gains no import (push-after-refused-commit T11 keeps it so).
- Docs: none (design D-3). `openspec/roadmaps/train.md` (one tick).
- Tests: `plugins/openspec/hooks/refused-commit.test.mjs` (P-1 to P-7, R-3's label) and
  `plugins/openspec/hooks/change-loop-next.test.mjs` (L-4). No test file is added, so
  `scripts/test-map.json` is not edited.

## Dependencies

- `refused-commit-auto-merge-on` (archived 2026-12-08, on `origin/main`): R0's `disable-auto-merge`
  branch and the requirement this delta modifies in `openspec/specs/change-delivery/spec.md`.
- `refused-commit-auto-merge-test-archive-pr` (PR 515, not merged at the plan base): it edits R0 of
  `nextStep` and modifies the same requirement. No line of this change's code overlaps it; the delta is
  re-copied at the base merge before the evidence gate (design D-5, `tasks.md` "Workflow follow-up").

## Exit criteria

- No phase gate: the one selective gate is the evidence gate, `node scripts/test-suite.mjs --own-files`, with `python3 scripts/check.py` run apart.
- Phase 2 (evidence): validation, then the one selective gate `node scripts/test-suite.mjs --own-files`
  green, after the loop's merge of the base.
- `openspec validate refused-commit-auto-merge-pr-mode --type change --strict`,
  `claude plugin validate .` and `python3 scripts/gen-catalog.py --check` pass.

## Decisions cited

- ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), decision 2 and its Note of
  refused-commit-auto-merge-on (2026-12-08): the `disable-auto-merge` step comes ahead of the hold for
  "the pull request the loop judges (the change's, or the archive's after the merge)", in no named ship
  mode.
- ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 3 and its amendment line: the
  marker reading is unchanged; the hold lives in ADR 0048's dated Note.
- ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), Decision: `ship-change` enables
  auto-merge "in that mode, and only there"; this change enables nothing in `pr` mode, it only turns off
  an auto-merge the owner enabled.
- ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), Decision: "In `pr` mode the owner merges the
  archive PR"; unchanged.
- ADR 0018 (`docs/adr/0018-the-delivery-model-is-chosen-per-project.md`), decision 2: in `two-prs`
  (shipped as `pr`) devkit "enables auto-merge on neither" pull request; this change only turns off one
  the owner enabled.
- ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), decision 1: the state is
  derived on every read; nothing is stored.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; no task writes a
  version.

No ADR is written or edited (design, "The ADR scope sentence"; the Consequences example of ADR 0048 is
named in design D-4).

The Consequences example of ADR 0048 of a `pr`-mode pull request without a train, which the checker does
not read for auto-merge, is superseded by this change; the ADR text is left as it is.

## Open decisions inherited

None.
