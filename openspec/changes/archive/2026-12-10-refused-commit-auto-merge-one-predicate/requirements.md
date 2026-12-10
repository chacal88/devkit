<!-- devkit-stage requirements result=passed attempt=1 commit=c6e21a64bc48ba0cc54699285adb22296dab1f1d -->
# Requirements

## Request

> declared by the retro of refused-commit-auto-merge-budget (2026-12-09): `buildPart`'s `refusedOff` and `passesBudgetHold` read "the row is a refused-commit `disable-auto-merge`" from `row.next` and from `action.detail`; one exported predicate over the row's step and `why` serves both, with a test that pins both call sites to it.

## Classification

domain=process type=feature flags=[] (confirmed by the coordinator's brief: small, reversible, no contract change).

## Assumptions

- The rule is "the row is a refused-commit `disable-auto-merge`": the step is `disable-auto-merge` and its `why` is `refused-commit`. It is unchanged; only its single home changes.
- One new function is exported from `plugins/openspec/hooks/change-loop.mjs`, taking `(step, why)` and returning a boolean; its name and exact signature are fixed in the plan's `design.md`.
- `passesBudgetHold` (`plugins/openspec/hooks/change-loop.mjs`) keeps its own `kind === 'session'` test and reads `action.step` and `action.detail?.why` into the predicate; `buildPart`'s `refusedOff` reads `facts.row?.next?.step` and `facts.row?.next?.why` into it.
- The existing tests of `passesBudgetHold` (B-4) and of the refused-commit `disable-auto-merge` placement (L-1, L-2 in `plugins/openspec/hooks/change-loop-next.test.mjs`) keep passing unchanged.
- The pin test lives in `plugins/openspec/hooks/change-loop-next.test.mjs`; no new test file, so `scripts/test-map.json` is untouched.
- No version bump, no ADR: `release.md` carries the release.

## Acceptance criteria

- AC-1 `one-predicate` — the exported predicate is true only for step `disable-auto-merge` with why `refused-commit`, and false for another step, another why, or a missing one.
- AC-2 `both-sites-use-it` — `passesBudgetHold` and `buildPart`'s `refusedOff` both go through the predicate: a test that replaces it with one that always answers false flips the behaviour of both call sites, and the test is red when either site keeps its own literal.
- AC-3 `no-behaviour-change` — no behaviour changes: every existing test of both call sites passes as before.

## Out of scope

- Any change to the rule's meaning, to the token budget, to `deliver-check.mjs` or to the message tables.
