<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> flow-readout-loose-ends: review nits of flow-readout-openspec-only. Add a test in plugins/openspec/hooks/flow-check.test.mjs that a conducted train change whose head is not pushed reads not-pushed with no files call (the readout asks for a pull request file list only when the walk reaches the train rows), and reword the invariant comment of the openspec/-only predicate tests so it no longer cites the ids T1 to T8 of the archived plan. Tests and comments only; no behaviour of flow-check.mjs changes.

## Assumptions

Grill: answered from the project's files and by the coordinator, the owner's delegate (`openspec/roadmaps/train.md` line `flow-readout-loose-ends`, `plugins/openspec/hooks/flow-check.mjs`, `plugins/openspec/hooks/flow-check.test.mjs`); no question was left for the owner.

- The readout's order is in `readDelivery` of `plugins/openspec/hooks/flow-check.mjs`: the `not-pushed` return (a pull request whose `headRefOid` is not the local head) comes before the line that calls `openspecOnly?.(pr)`, which is what asks GitHub for `repos/{owner}/{repo}/pulls/<n>/files`. So a head that is not pushed reads `not-pushed` and asks for no file list.
- The new test lives in `plugins/openspec/hooks/flow-check.test.mjs` beside the other `flow-check delivery train` cases, built on `trainChange()` and `conduct()` (a conducted run of a train project whose pull request touches `openspec/` only). It commits locally without pushing, reads the readout through a `gh` wrapper that records its calls, and expects `['delivery', 'not-pushed']` and no call to a `pulls/<n>/files` path. As a control, after the push the same readout no longer reads `not-pushed` and asks for the file list, so the test is not vacuous (owner's delegate, 2026-12-07).
- The comment is the `Invariant (T1 to T8): ...` line above the first `flow-check openspec-only predicate` test. Only the ids `(T1 to T8)` go; the rest of the sentence stays (owner's delegate, 2026-12-07).
- No behaviour of `flow-check.mjs` changes; no new test file, so `scripts/test-map.json` is not edited. No ADR, no spec delta (`skip_specs: true`), no version bump.

## Acceptance criteria

- AC-1: a case of `plugins/openspec/hooks/flow-check.test.mjs` on a conducted change of a train project whose local head is ahead of its pull request's head reads `not-pushed` and records no `gh` call to a `pulls/<n>/files` path; after the push the same readout is not `not-pushed` and asks for the file list.
- AC-2: the case goes red when the `openspecOnly?.(pr)` call is moved before the `not-pushed` return of `readDelivery` (a mutation applied and undone in the worktree, recorded in `evidence.md`).
- AC-3: the invariant comment of the `flow-check openspec-only predicate` tests no longer cites `T1` to `T8`; the rest of its sentence is unchanged.
- AC-4: no behaviour changes: `plugins/openspec/hooks/flow-check.mjs` is not in the diff and the existing cases of `flow-check.test.mjs` pass unedited.

## Out of scope

- Any change of `flow-check.mjs`, of the readout's order or of the predicate.
- The sibling line `auto-merge-requirement-openspec-only` (the spec text of the auto-merge exception).
