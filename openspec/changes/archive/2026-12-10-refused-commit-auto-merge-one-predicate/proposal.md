<!-- devkit-stage proposal result=passed attempt=1 commit=c6e21a64bc48ba0cc54699285adb22296dab1f1d -->
# Proposal

Change: `refused-commit-auto-merge-one-predicate` · Date: 2026-12-10 · Owner: the owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [design.md](design.md), [tasks.md](tasks.md),
[release.md](release.md); ADR 0048, ADR 0034). Script: `devkit-lite`. Plan base: the branch at `c6e21a64`
(`origin/main` at `fa134c42`). Roadmap line: `refused-commit-auto-merge-one-predicate` of
`openspec/roadmaps/train.md` (Round 101).

## Why

The rule "the row is a refused-commit `disable-auto-merge`" (step `disable-auto-merge`, `why`
`refused-commit`) is written twice in `plugins/openspec/hooks/change-loop.mjs`: in `buildPart`'s
`refusedOff` (the step goes ahead of a test stage, refused-commit-auto-merge-on) and in
`passesBudgetHold` (the step passes the token budget's cap, refused-commit-auto-merge-budget). Two
readers of one fact can drift apart; the retro of refused-commit-auto-merge-budget asked for one home.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`: one new exported predicate,
  `isRefusedCommitOff(step, why)`, placed after `detailOf` and before `passesBudgetHold`, true only for
  step `disable-auto-merge` with `why` `refused-commit`. `passesBudgetHold` keeps its own `kind`
  condition and reads `action.step` and `action.detail?.why` through it; `buildPart`'s `refusedOff`
  reads `facts.row?.next?.step` and `facts.row?.next?.why` through it. No other line of the file
  changes: `ROWS`, the message tables, `hold` and the refused `blocked` end are not edited.
- `plugins/openspec/hooks/change-loop-next.test.mjs`: two new tests, P-1 (the predicate's truth table)
  and P-2 (both call sites pinned to it, by their source lines and by their behaviour). The existing
  tests B-4, L-1 and L-2 are not edited. No test file is added, so `scripts/test-map.json` is not
  edited.
- `openspec/roadmaps/train.md`: the line `refused-commit-auto-merge-one-predicate` is ticked.

Non-goals: any change to the rule's meaning, to the token budget, to `deliver-check.mjs` or
`delivery-row.mjs`, to the message tables or `ROWS`; a predicate for the refused `blocked` row
(`refusedStep`), which reads another step.

## Acceptance criteria

- AC-1 `one-predicate` — the exported predicate is true only for step `disable-auto-merge` with why `refused-commit`, and false for another step, another why, or a missing one.
- AC-2 `both-sites-use-it` — `passesBudgetHold` and `buildPart`'s `refusedOff` both go through the predicate: a test that replaces it with one that always answers false flips the behaviour of both call sites, and the test is red when either site keeps its own literal.
- AC-3 `no-behaviour-change` — no behaviour changes: every existing test of both call sites passes as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change moves one rule to a single function with no behaviour change, so no requirement of
`openspec/specs/change-coordination/spec.md` changes ("The auto-merge step of a held refused commit runs
before the build part" and "The loop stops at the budget between hand-offs" stay true word for word).
The change's `.openspec.yaml` sets `skip_specs: true`.

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/change-loop.mjs` (one export, two call sites). Patch
  release (`release.md`).
- `plugins/core`, `plugins/compozy`, `plugins/panel`, `.compozy/`: no file.
- Tests: `plugins/openspec/hooks/change-loop-next.test.mjs` (P-1, P-2), which the `files` and `direct`
  entries of `plugins/openspec/hooks/change-loop.mjs` in `scripts/test-map.json` already select.
- Docs: none; `openspec/roadmaps/train.md` (one tick).

## Dependencies

- `refused-commit-auto-merge-on` (archived 2026-12-08): `refusedOff` in `buildPart`.
- `refused-commit-auto-merge-budget` (archived 2026-12-09): `passesBudgetHold` and its test B-4.
- `refused-commit-auto-merge-pr-mode` (archived 2026-12-09): test L-4, which reads `refusedOff`.

## Exit criteria

- The one selective gate (the evidence gate): `node scripts/test-suite.mjs --own-files` green, after the loop's merge of
  the base if one is due.
- `python3 scripts/check.py`, `openspec validate refused-commit-auto-merge-one-predicate --type change --strict`,
  `claude plugin validate .` and `python3 scripts/gen-catalog.py --check` exit 0.

## Decisions cited

- ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), its Note of refused-commit-auto-merge-on
  (2026-12-08): the `disable-auto-merge` step comes ahead of the refused-commit hold. The rule the
  predicate holds is that step's; this change does not alter it.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; no task writes a version.

No ADR is written or edited: the change records no decision, it gives an existing rule one home.

## Open decisions inherited

None.
