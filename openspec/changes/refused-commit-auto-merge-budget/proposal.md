<!-- devkit-stage proposal result=passed attempt=1 commit=fea36ea5efdf16350bcdb1b377d0d6453711f90b -->
# Proposal

Change: `refused-commit-auto-merge-budget` · Date: 2026-12-08 · Owner: the owner · PRD / tech spec: n/a
(sources: `requirements.md`, `design.md`, `release.md`, `specs/change-coordination/spec.md`; ADR 0048,
ADR 0055). Script: `devkit-lite`. Plan base: the branch at `fea36ea5` (`origin/main` at `3784d582`,
train 105). Roadmap line: `refused-commit-auto-merge-budget` of `openspec/roadmaps/train.md`.

## Why

`refused-commit-auto-merge-on` made the loop hand the session `disable-auto-merge` (`why`
`refused-commit`) while a refused commit is held and its pull request has auto-merge on. With a token
budget set and the spend at or above the cap, the budget's `hold` in `decide`
(`plugins/openspec/hooks/change-loop.mjs`) turns that session step into the end `waiting-budget`, so
the auto-merge stays on while the run waits for the owner, and GitHub can merge the pull request the
refused-commit hold was meant to stop. The step must come ahead of the waiting end.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`: one exported predicate, `passesBudgetHold(action)`, true
  only for a `session` action whose `step` is `disable-auto-merge` and whose `detail.why` is
  `refused-commit`; the budget's `hold` returns such an action unchanged. Every other hand-off and
  session step is held at the cap as before; below the cap, with no cap, or with an unread spend,
  nothing changes. No new step name, reason code or marker reader; `buildPart` (`refusedOff`) and
  `deliver-check.mjs` are not edited.
- `docs/openspec-flow.md`, the `**The token budget.**` paragraph: one sentence names the step that
  passes the cap. `plugins/openspec/skills/ship-change/SKILL.md` describes no budget hold (its
  `disable-auto-merge` row already names `why` `refused-commit`), so it is not edited.
- `openspec/roadmaps/train.md`: the line `refused-commit-auto-merge-budget` is ticked.

Non-goals: any change to `deliver-check.mjs`, the refusal marker or the refused commit; any other
session step passing the cap; the test-branch archive pull request and the `pr`-mode pull request (the
next two roadmap lines).

## Acceptance criteria

- AC-1 `step-before-wait`: with a cap set and the spend at or above it, a delivery row `disable-auto-merge` with `why` `refused-commit` gives the session step `disable-auto-merge` (exit code 0), not the end `waiting-budget`.
- AC-2 `other-rows-held`: at or above the cap, a `disable-auto-merge` row with no `why`, or with another `why`, and an `enable-auto-merge` row carrying `why` `refused-commit`, still give the end `waiting-budget` (exit code 1).
- AC-3 `blocked-after`: at or above the cap, once the auto-merge is off the row is `blocked` with `why` `refused-commit` and the run ends blocked, as before.
- AC-4 `under-cap-same`: below the cap, or with no cap, the action is the one given before this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-coordination`: the requirement "The auto-merge step of a held refused commit runs before the
  build part" gains the budget clause and its scenarios, and the requirement "The loop stops at the
  budget between hand-offs" names that one step as the exception to its "in place of a stage hand-off
  or a session step" (`specs/change-coordination/spec.md`, design D-4).

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/change-loop.mjs` (the predicate and one condition of
  `hold`). Patch release (`release.md`).
- `plugins/core`, `plugins/compozy`, `plugins/panel`: no file. The CompozyOS driver reads the loop
  with no budget (ADR 0024's accepted limit), so it is never held at the cap and sees no change; the
  callers that read the budget (`next`, and the declared steps' `nextAction` call) get the new action.
- Docs: `docs/openspec-flow.md` (one sentence). `openspec/roadmaps/train.md` (one tick).
- Tests: `plugins/openspec/hooks/change-loop-next.test.mjs` (B-1 to B-7) and
  `plugins/openspec/hooks/refused-commit.test.mjs` (B-8, the flow page sentence). No test file is
  added, so `scripts/test-map.json` is not edited.

## Dependencies

- `refused-commit-auto-merge-on` (archived 2026-12-08, on `origin/main`): the `disable-auto-merge` row
  with `why` `refused-commit`, `refusedOff` in `buildPart`, and the requirement this delta modifies in
  `openspec/specs/change-coordination/spec.md`.
- `change-budget` (archived, on `origin/main`): `hold`, `facts.budget` and the budget requirements.

## Exit criteria

- Phase 1 gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green.
- Phase 2 (evidence) gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`
  green, after the loop's merge of the base if one is due.
- `openspec validate refused-commit-auto-merge-budget --type change --strict`, `claude plugin validate .`
  and `python3 scripts/gen-catalog.py --check` pass.

## Decisions cited

- ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), decision 2 and its Note of
  refused-commit-auto-merge-on (2026-12-08): the `disable-auto-merge` step comes ahead of the hold.
- ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 3 and its amendment line: the hold
  now lives in ADR 0048's dated Note.
- ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), Decision: `ship-change` disables
  auto-merge "as soon as the contract drops below 8/8".
- ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), decision 1: the action is
  derived on every read; nothing is stored.
- ADR 0024 (`docs/adr/0024-compozy-runs-the-short-loop.md`), Consequences, the accepted limit "The
  token budget": a CompozyOS run is never held at the cap, so this change does not reach it.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; no task writes a
  version.

No ADR is written or edited: no recorded decision locks the budget hold (it is a requirement of
`change-coordination`, from change `change-budget`), and ADR 0048's Note already places
`disable-auto-merge` ahead of the refused-commit hold.

## Open decisions inherited

None.
