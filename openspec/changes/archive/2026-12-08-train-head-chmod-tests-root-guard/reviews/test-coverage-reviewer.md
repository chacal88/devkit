Verdict: approved
Commit: 6445a602ad97a5455359228c6059617230f9a279

## Coverage analysis — train-head-chmod-tests-root-guard

### Findings
- [nit] plugins/openspec/hooks/train-head.test.mjs:808 — As root the H11 test returns and reports ok (no skip shape under ADR 0026), so a root run shows green with the invariant unchecked; only a diagnostic line marks it. Same shape as H25 at line 690, accepted by the plan.
- [praise] plugins/openspec/hooks/train-head.test.mjs:807 — Guard sits before realGit(t) and noted(), body and assertions untouched; normal-user 47/47 and forced-root 47/47 with the H11 diagnostic, mutant without the guard prints none.

In-scope surfaces: plugins/openspec/hooks (train-head.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: guard condition process.getuid() === 0 -> caught by proof/forced-root.txt (diagnostic present) vs proof/mutant-no-guard.txt (absent), by reading; the change adds no production behaviour (mutation runs: 0, suite not run per slot rule)

### Well covered
- Non-root path of the H11 test is unchanged (two added lines, none removed), so its assertions on code 3/error and the output file still protect the invariant for normal users.
- Root path is exercised by a forced-uid scratch copy, with the diagnostic proven to come from the guard.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
