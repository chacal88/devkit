<!-- devkit-stage retro result=passed attempt=1 commit=c72072061c02ca17a919540a0f69106597f4b1c3 -->
## Retro: guard-test-write-before-approval

1. Went wrong: the roadmap line claimed the hooks guard did not refuse a write to a product test file before the plan approval, but a probe showed it already does (every path outside `openspec/` reads as code, and `liteApprovalViolation` refuses code until `approval.md` says APPROVED). The retro that declared the line had not reproduced the gap. The one real gap is different and not test-specific: when the file's checkout holds no active change folder (an app-made worktree beside the change's own worktree), `resolveChange` returns null and any write exits 0. The change shrank to tests that pin the existing refusal, with the gap recorded as out of scope.
2. Better next time: a roadmap line that declares a missing guard rule carries a reproduction (the input and the exit code the guard gave); probe the guard on that input before the plan, as this change did, and say in the grill what the probe found.
3. Remember: a tests-only change that pins existing behaviour has no natural red half; its red proof is a scratch mutation of the branch it pins, one per half.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The guard already refuses test and code writes before the approval; the gap is a checkout with no active change folder, and the roadmap line described the wrong gap | tooling | followup | project |
| 2 | A line that declares a missing guard rule needs a reproduction, and a pin of existing behaviour needs a mutation per half | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
A line under a new `## Round 93: follow-ups of guard-test-write-before-approval` section: the guard refuses a write while the plan approval is not recorded also when the file's checkout holds no active change folder.
- before: no line for the gap
+ after: - [ ] guard-no-active-change-sibling-worktree (after: refused-folder-not-staged) — found by guard-test-write-before-approval (2026-12-08): `guardEdit` takes the root from the file's path and `resolveChange(root)` returns null when that checkout has no active change folder (an app-made worktree beside the change's own worktree), so a write to product code or to a test file exits 0 before the plan approval. The guard looks at the sibling worktrees (`git worktree list`) for an unapproved `devkit-lite` change and refuses the write. Test: in `plugins/openspec/hooks/guard.test.mjs`, a write in a checkout with no active change folder, with a sibling worktree whose change has no recorded approval, is refused, and the same write after `record-approval` there is allowed.
- Answer: approved
  - Scope: a Round 93 section of `openspec/roadmaps/train.md` with that line as written
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
A roadmap line that declares a missing guard rule gets a probe of the guard on its input before the plan, and a test that pins existing behaviour is proven red by a scratch mutation per half.
- Answer: approved
  - Scope: a lesson (brief note, memory scope), no repository file
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
