<!-- devkit-stage requirements result=passed attempt=1 commit=b0955e54343418f458167de7f3bccaadc5914966 -->
# Requirements

## Request

> found by guard-test-write-before-approval (2026-12-08): `guardEdit` takes the root from the file's path and `resolveChange(root)` returns null when that checkout has no active change folder (an app-made worktree beside the change's own worktree), so a write to product code or to a test file exits 0 before the plan approval. The guard looks at the sibling worktrees (`git worktree list`) for an unapproved `devkit-lite` change and refuses the write. Test: in `plugins/openspec/hooks/guard.test.mjs`, a write in a checkout with no active change folder, with a sibling worktree whose change has no recorded approval, is refused, and the same write after `record-approval` there is allowed.

## Assumptions

Grill: answered from the request, a probe of the guard on a scratch pair of worktrees and the coordinator, the owner's delegate; no question was left for the owner.

- Probe (scratch repository, `devkit-lite` in `openspec/config.yaml`, worktree `wt` on branch `feat` with `openspec/changes/feat/.openspec.yaml` on flow 3 and no `approval.md`, worktree `other` with no change folder): the Write hook (`node plugins/openspec/hooks/guard.mjs edit`) refuses `wt/src/a.test.mjs` (exit 2, "no recorded plan approval") and allows `other/src/a.test.mjs` (exit 0). In `plugins/openspec/hooks/guard.mjs` the allow is `if (!ch) return;` in `guardEdit` (after `resolveChange(root)`, which returns null at `if (changes.length === 0) return null;`) and `if (!ch) return;` in the shell's `judgeTarget`.
- The new predicate runs only where `resolveChange(root)` is null, the root is opted in, and the path classifies as `code` (the guard's own classification: every path outside `openspec/` and `.claude/`). Writes under `openspec/` and `.claude/` stay open as they are today, so the change's own folder is open. A write to `docs/` is `code` for the guard today (it is refused inside a change before approval), so the sibling rule treats it the same; this is the existing classification, not a new one.
- A sibling is a checkout listed by `git worktree list --porcelain` other than the written root. It counts when `resolveChange(sibling)` names one change, that change follows flow 3 of `devkit-lite` (`asksLiteApproval`), and `liteApprovalViolation` for it is not null. The approval is read by that existing function, with no second copy of the reader. A sibling whose change is on the `devkit` schema, a sibling with no active change, a sibling whose several changes make `resolveChange` ambiguous, a sibling on flow 1 or 2, and a repository with no sibling keep the write allowed.
- The refusal reuses the guard's own message and adds the sibling it came from; the guard has no language table for it (only the spend readout has `SPEND_MESSAGES`), so there is one English message.
- A failure of `git worktree list` reads as no sibling (the hook never blocks on its own error, ADR 0011).
- A spec delta adds one requirement to `change-stages` ("The product-code gate follows the change's flow" is the neighbour).

## Acceptance criteria

- AC-1: in a checkout with no active change folder, with a sibling worktree whose `devkit-lite` flow-3 change has no `approval.md` or one not APPROVED, a write to product code and to a test file is refused (exit 2, the "no recorded plan approval" message naming the sibling), for the Edit/Write hook, a shell redirect and a patch target.
- AC-2: after `record-approval` writes `approval.md` with `- Status: APPROVED` in the sibling, the same writes are allowed.
- AC-3: the write stays allowed with no sibling worktree, with a sibling whose change is on the `devkit` schema, with a sibling that has no active change, with a sibling whose change is on flow 1 or 2, and for `openspec/` and `.claude/` paths.
- AC-4: the existing cases of `guard.test.mjs` pass unedited; the predicate the production paths call is the one exported for the tests.
- AC-5: each condition goes red under a scratch mutation recorded in `evidence.md` (the predicate returning null; the approval read inverted).

## Out of scope

- A sibling whose change follows the `devkit` schema (readiness gate): left as it is.
- Any change of what a checkout that has its own active change is gated by.
- The list of worktrees is read with the git seam (`execGit`); no new helper module.
