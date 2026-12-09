<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> found by guard-test-write-before-approval (2026-12-08): `guardEdit` takes the root from the file's path and `resolveChange(root)` returns null when that checkout has no active change folder (an app-made worktree beside the change's own worktree), so a write to product code or to a test file exits 0 before the plan approval. The guard looks at the sibling worktrees (`git worktree list`) for an unapproved `devkit-lite` change and refuses the write. Test: in `plugins/openspec/hooks/guard.test.mjs`, a write in a checkout with no active change folder, with a sibling worktree whose change has no recorded approval, is refused, and the same write after `record-approval` there is allowed.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
