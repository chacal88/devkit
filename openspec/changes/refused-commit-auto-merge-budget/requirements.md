<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of refused-commit-auto-merge-on (2026-12-08): the token-budget hold turns the refused disable-auto-merge step into a waiting end, so auto-merge stays on while the run waits; the step comes ahead of the waiting end.

Classification: domain=process type=bug flags=[] (confirmed by the coordinator, who holds the owner's delegation for routine questions)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The token-budget hold is `hold` inside `decide` in `plugins/openspec/hooks/change-loop.mjs`: at or above the cap it turns every `agent` or `session` action into the end `waiting-budget`. The `disable-auto-merge` row that `refused-commit-auto-merge-on` hands the session is a `session` action (`sessionAction`), so the hold turns it into a waiting end and the auto-merge stays on while the run waits.
- The step comes ahead of the waiting end: a session action whose `step` is `disable-auto-merge` and whose `detail.why` is `refused-commit` is not held; every other action keeps the hold. No new step name, no new reason code, no second marker reader.
- A `disable-auto-merge` row without that `why`, and any other session step, stay held at the cap, as before.
- `deliver-check.mjs` is not touched: the checker already answers `disable-auto-merge` with `why` `refused-commit`; only the loop's hold changes.
- The spec delta extends the requirement "The auto-merge step of a held refused commit runs before the build part" of `change-coordination`, where `refused-commit-auto-merge-on` put it (ADR 0048 and its amendment name the rule). No ADR change.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `step-before-wait`: with a cap set and the spend at or above it, a delivery row `disable-auto-merge` with `why` `refused-commit` gives the session step `disable-auto-merge` (exit code 0), not the end `waiting-budget`.
- AC-2 `other-rows-held`: at or above the cap, a `disable-auto-merge` row with no `why`, or with another `why`, and an `enable-auto-merge` row carrying `why` `refused-commit`, still give the end `waiting-budget` (exit code 1).
- AC-3 `blocked-after`: at or above the cap, once the auto-merge is off the row is `blocked` with `why` `refused-commit` and the run ends blocked, as before.
- AC-4 `under-cap-same`: below the cap, or with no cap, the action is the one given before this change.

## Out of scope

- Any change to `deliver-check.mjs`, the marker, or the refused commit.
- The test-branch archive pull request and the `pr`-mode pull request (the next two roadmap lines).
