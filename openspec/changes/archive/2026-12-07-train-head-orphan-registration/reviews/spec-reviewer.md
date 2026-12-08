Verdict: approved
Commit: 99b2a7155831cf331d5397d174f06b4a15236a06

## Spec review — train-head-orphan-registration

In-scope specs: openspec/specs/delivery-train/spec.md (requirement "The step leaves no worktree behind"; the change has no spec delta, skip_specs: true)

### Coverage
| Requirement | Status |
|-------------|--------|
| The step leaves no worktree behind — "Pass, fail and conflict" (`git worktree list` shows none after the step) | covered (dropHead now forgets the step's own registration when `git worktree remove` fails; H20, H21) |
| The step leaves no worktree behind — "Interrupted" / "Interrupted during the join" | covered, unchanged (same `finally` path, now via dropHead) |
| The step leaves no worktree behind — "A killed run's leftover" (names it; keeps a running step's worktree) | covered (sweepHeads keeps its owner rule; H22, H17 pin the live-owner side) |

### Findings
- [nit] The stderr line when `wt` stays registered ("train-head: kept the registration of ...") is in no canonical scenario. It is declared in proposal.md (AC-5), is not a JSON field or message key, and the spec says nothing against it. If it is meant to be a lasting contract, name it in the spec in a later change. No action needed here.
- [nit] The canonical scenario "A killed run's leftover" says the new run "names" the removed worktree. The change adds a note only for a registration that is kept, not for one removed. This behaviour is unchanged and not a regression.

### Summary
- 2 findings (0 scope creep, 0 gaps)

Spec review — pass. Full coverage; no scope creep. The change restores the canonical requirement on the one path that broke it; AC-5 and AC-6 narrow the cleanup and do not widen it. No ADR or open decision is touched.
