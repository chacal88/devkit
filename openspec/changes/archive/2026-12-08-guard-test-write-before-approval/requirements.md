<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> guard-test-write-before-approval: declared by the retro of flow-readout-loose-ends (2026-12-07): a session wrote a product test file while the plan approval was not recorded and the hooks guard did not refuse it; the guard refuses a write to a product test file while the plan approval is not recorded. Test: in `plugins/openspec/hooks/guard.test.mjs`, a write to a test file before `record-approval` is refused and the same write after it is allowed.

## Assumptions

Grill: answered from the project's files, a probe of the guard and the coordinator, the owner's delegate; no question was left for the owner.

- The guard already refuses a write to a product test file while the plan approval is not recorded. `classify` in `plugins/openspec/hooks/guard.mjs` reads every path outside `openspec/` and `.claude/` as `code`, `violationFor` sends `code` to `liteApprovalViolation`, and that returns a refusal while `approval.md` is not `- Status: APPROVED` on a change that follows flow version 3 of `devkit-lite`. A probe on such a change with no `approval.md` refused `plugins/a/flow-check.test.mjs` and `src/a.ts` alike (exit 2). So the roadmap line states a rule the guard keeps; what is missing is a test that pins it for a test file.
- Existing tests pin the refusal for `src/a.ts` (main session, `tdd-implementer`, `e2e-tester`) and for `e2e/a.spec.ts` (`e2e-tester` only). None pins a test file written by the main session or by `tdd-implementer`, nor the allowed half after the approval for a test file.
- Decision (coordinator, owner's delegate, 2026-12-08): option A. Pin the pair and negatives in `plugins/openspec/hooks/guard.test.mjs`; no change to `guard.mjs`; no spec delta (`skip_specs: true`); no new test file, so `scripts/test-map.json` is not edited; no ADR, no version bump.
- Which paths count as test files for the new cases: `plugins/x/flow-check.test.mjs` (the retro's case), `src/a.spec.ts`, `e2e/a.spec.ts` and `tests/a.py`. Which writes stay allowed before the approval: the change's own folder (`openspec/changes/<id>/...`) and the adr-author's decision record, both already pinned for code and re-asserted here for the same state.
- The gap the retro most likely hit is out of scope: `guardEdit` takes the root from the file's path and `resolveChange(root)` returns null when that checkout holds no active change folder (an app-made worktree beside the change's own worktree), so any write there, test or code, exits 0. The retro of this change proposes it as the roadmap line `guard-no-active-change-sibling-worktree`.

## Acceptance criteria

- AC-1: on a flow-3 `devkit-lite` change with no `approval.md`, and with one that is not APPROVED, a write to each of the test paths above is refused (exit 2, the "no recorded plan approval" message) for the main session, `tdd-implementer` and `e2e-tester`, and through a shell redirect.
- AC-2: after `approval.md` says `- Status: APPROVED` the same writes are allowed (exit 0).
- AC-3: the change's own folder and the adr-author's record stay allowed before the approval.
- AC-4: each refused case goes red when `liteApprovalViolation` is made to return null and the allowed-after case goes red when `liteApprovalViolation` returns a refusal for an approved change; the mutations are applied and undone in the worktree and recorded in `evidence.md`.
- AC-5: no behaviour changes: `plugins/openspec/hooks/guard.mjs` is not in the diff and the existing cases of `guard.test.mjs` pass unedited.

## Out of scope

- Any change of `guard.mjs`, including the no-active-change gap above (reproduction: a repository whose branch is `claude/x` and whose `openspec/changes/` has no folder; a write to `src/a.ts` or to a test file exits 0 although the change is open in a sibling worktree).
- The sibling line `refused-folder-not-staged`, which edits the same guard after this change.
