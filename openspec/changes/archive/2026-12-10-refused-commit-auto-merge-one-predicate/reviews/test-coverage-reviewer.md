Verdict: approved
Commit: 27101334974643b26ca6373c28ce8eec8a62754d

## Coverage analysis — refused-commit-auto-merge-one-predicate

### Findings
- [nit] plugins/openspec/hooks/change-loop-next.test.mjs:P-2 — implementation-coupled: P-2's source half matches change-loop.mjs line shapes (export const isRefusedCommitOff =, const refusedOff =), so a legitimate reformat breaks it; this is intended by the plan to pin one-home, and the behaviour half guards the contract.
- [praise] proof/mutations.txt M1-M3 — Each seam (predicate, passesBudgetHold, refusedOff) is proven red by a mutation; the behaviour half of P-2 plus B-1, B-4, L-1, L-3, L-4 go red when the predicate is broken.

In-scope surfaces: plugins/openspec/hooks (change-loop.mjs and change-loop-next.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: isRefusedCommitOff definition -> caught by P-1 and M1 (8 tests red); passesBudgetHold call -> caught by P-2 (M2) and B-4; buildPart refusedOff call -> caught by P-2 (M3) and L-1/L-3/L-4; mutation runs: 0 by me, 3 from the change's proof/mutations.txt read.

No personal path or hostname in the added lines (grep of the diff found none).

### Well covered
- Predicate truth table (step, why, missing arguments) - P-1 asserts each case.
- Both readers keep no literal of their own - P-2 source half, mutation-proven for each site.
- Behaviour parity of the two readers on the same inputs - P-2 behaviour half, with B-1, B-4 and L-1 to L-4 as pre-existing guards.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
