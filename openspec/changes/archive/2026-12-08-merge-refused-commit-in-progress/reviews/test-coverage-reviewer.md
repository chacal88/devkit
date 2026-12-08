Verdict: approved
Commit: 6fef52c9a90f5212b09c5a06b95244219be1ffa1

## Coverage analysis — merge-refused-commit-in-progress

### Findings
- [nit] plugins/openspec/hooks/deliver-check-items.test.mjs T8 — implementation-coupled: T8 asserts the source text of deliver-check.mjs (the literal 'MERGE_HEAD' appears once, supportState body contains 'mergeInProgress(') instead of a behaviour; a legitimate refactor turns it red. Acceptable as a plan-declared single-reader guard, T7 already proves the behaviour.
- [nit] plugins/openspec/hooks/deliver-check.mjs:1586 — mergeInProgress: the second git call (diff --name-only --diff-filter=U) is outside the try; a failure there would throw out of collectState. No test forces it; low likelihood, score 3.
- [praise] deliver-check-items.test.mjs T1-T7; change-loop-next.test.mjs T10-T12 — Seams are caught: the three commitStep rows (T1/T3/T4 with and without unmerged paths, T5 baseline), the collectState to nextStep wire on real git across conflict, staged and committed (T7), no-merge no-key (T9), the decide hold under row override and merge-check and unit-tests stage (T11/T12), both languages and detail (T10), refused-commit precedence (T6).

In-scope surfaces: plugins/openspec hooks (deliver-check.mjs, change-loop.mjs), ship-change skill text.
Blocking gaps (8-10 without a plan): 0
Seams checked: commitStep in the 3 commit rows -> caught by T1/T3/T4 (mutation: return step('commit') would turn them red); collectState mergeInProgress field -> caught by T7 (real git, CLI --json too) and T9; decide hold on row.next and row.delivered.next -> caught by T11 (both operands) ; unit-tests stage keeps place -> T12; refused-commit precedence -> T6 and T12; supportState reuse of mergeInProgress -> T8 (source text) plus the existing supportState merging tests; message keys in en and pt-BR -> T10 (differs, no backtick or git). Mutation runs: 0.

The SKILL.md line is prose, not testable here.

### Well covered
- A merge in progress holds only commit answers; implement, gate, verify, review, ready unchanged (T6).
- Real git lifecycle conflict, all staged, committed (T7).

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
