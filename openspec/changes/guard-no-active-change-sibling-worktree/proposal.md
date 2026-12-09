<!-- devkit-stage proposal result=passed attempt=1 commit=b0955e54343418f458167de7f3bccaadc5914966 -->
# Proposal

Change: `guard-no-active-change-sibling-worktree` · Date: 2026-12-08 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a · Plan base: `origin/main` 3784d582.

## Why

`guard-test-write-before-approval` found that the guard lets a write to product code or to a test file through before the plan approval when the file is in a checkout that holds no active change folder, such as an app-made worktree beside the change's own worktree. `guardEdit` takes the root from the file's path, `resolveChange(root)` returns null there (`plugins/openspec/hooks/guard.mjs`, `if (changes.length === 0) return null;`), and both `guardEdit` and the shell's `judgeTarget` end in `if (!ch) return;`. A probe on a scratch pair of worktrees (the change's worktree and one with no change but a tracked `openspec/changes/archive/`) refused the write in the first and allowed it in the second (exit 0), although the change in the sibling had no approval.

## What Changes

- `plugins/openspec/hooks/guard.mjs`: a new exported predicate `siblingApprovalViolation(root, c, actor, rel)`. When the checkout has no active change and the path classifies as `code`, it lists the checkouts of the repository with the worktree-list command of the git seam (`execGit`, `--porcelain`), and for each other checkout whose single active change (`resolveChange(sibling, {}, branch)`) follows flow 3 of `devkit-lite` (`asksLiteApproval`) it asks the existing `liteApprovalViolation` for that change; the first refusal is returned with the sibling's path added. `guardEdit`, `judgeTarget` and the shell patch branch call it where they now return on `!ch`. A decision record written by `adr-author` stays open, as it is inside a change.
- `plugins/openspec/hooks/guard.test.mjs`: new cases named `guard-no-active-change-sibling-worktree ...`, one per condition and label of the predicate, negatives included.
- A spec delta adds one requirement to `change-stages`.

## Acceptance criteria

AC-1 to AC-5 of `requirements.md`.

## Non-goals

A sibling on the `devkit` schema, a checkout that has its own change, a sibling with several changes, a new helper module.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-stages`: adds the requirement "The product-code gate looks at the sibling worktrees".

## Impact

`plugins/openspec/hooks/guard.mjs` and `guard.test.mjs`; a release note (`release.md`) with no version bump or ADR number here. One worktree listing runs per write to product code in an opted-in checkout with no active change.
