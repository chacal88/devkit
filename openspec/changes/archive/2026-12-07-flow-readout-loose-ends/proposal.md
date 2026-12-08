<!-- devkit-stage proposal result=passed attempt=1 commit=90d84b85ea9761b44b499345a6100fe1ad84edad -->
# Proposal

## Why

The review of `flow-readout-openspec-only` left two non-blocking nits. First, no case pins that the readout asks GitHub for a pull request's file list only when the walk reaches the train rows: a conducted train change whose head is not pushed reads `not-pushed` before `openspecOnly?.(pr)` is called, but nothing would fail if that order changed. Second, the invariant comment of the `flow-check openspec-only predicate` tests still cites the ids `T1 to T8` of the archived plan, which no reader of the test file can resolve.

## What Changes

- `plugins/openspec/hooks/flow-check.test.mjs`: one new case beside the other `flow-check delivery train` cases. It builds a conducted train change with `trainChange()` and `conduct(p.t.main)`, then makes a local empty commit in the worktree without pushing it. It reads the readout through a `gh` wrapper over `makeGh(wt, p.env)` that records every call, and expects `['delivery', 'not-pushed']` and no `api` call to a `pulls/<n>/files` path. After the push, the same readout is no longer `not-pushed` and does ask for the file list. The case carries an `// Invariant: ... Layer: ... Suite: ...` comment.
- `plugins/openspec/hooks/flow-check.test.mjs`: the comment `// Invariant (T1 to T8): a pull request is openspec/-only exactly when ...` loses `(T1 to T8)` and nothing else.
- No change to `plugins/openspec/hooks/flow-check.mjs`, to `scripts/test-map.json` (no test file is added or moved; `flow-check.test.mjs` is a suite file and selects itself) or to any pack manifest.

## Acceptance criteria

- AC-1: a case of `plugins/openspec/hooks/flow-check.test.mjs` on a conducted change of a train project whose local head is ahead of its pull request's head reads `not-pushed` and records no `gh` call to a `pulls/<n>/files` path; after the push the same readout is not `not-pushed` and asks for the file list.
- AC-2: the case goes red when the `openspecOnly?.(pr)` call is moved before the `not-pushed` return of `readDelivery` (a mutation applied and undone in the worktree, recorded in `evidence.md`).
- AC-3: the invariant comment of the `flow-check openspec-only predicate` tests no longer cites `T1` to `T8`; the rest of its sentence is unchanged.
- AC-4: no behaviour changes: `plugins/openspec/hooks/flow-check.mjs` is not in the diff and the existing cases of `flow-check.test.mjs` pass unedited.

## Non-goals

- Any change of `flow-check.mjs`, of the readout's order or of the openspec/-only predicate (`openspecOnlyOf` of `deliver-check.mjs`).
- The sibling roadmap line `auto-merge-requirement-openspec-only` (the spec text of the auto-merge exception).
- Rewording the other `Invariant (T-<n>, ...)` comments of `flow-check.test.mjs`: they cite their own file's ids, not an archived plan's.

## Capabilities

### New Capabilities

### Modified Capabilities

No spec-level behaviour changes: tests and a comment only, so the change sets `skip_specs: true`.

## Impact

- `plugins/openspec/hooks/flow-check.test.mjs` only (one added case, one comment line edited).
- Packs: none released (`release.md` reads `packs: []`).
- Dependencies: the merged `flow-readout-openspec-only` (the `openspecOnly` argument of `readDelivery` and the `trainChange()`/`conduct()` helpers are on the base, `origin/main` 9d6ed0cc).
- Decisions cited: none constrains the change; no ADR is written. Open decisions inherited: none.
- Exit criteria: the phase gate `node scripts/test-suite.mjs --own-files --direct` and the evidence gate `node scripts/test-suite.mjs --own-files` pass, and `openspec validate flow-readout-loose-ends --type change --strict` passes.
