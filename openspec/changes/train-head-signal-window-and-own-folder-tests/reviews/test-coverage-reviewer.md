Verdict: approved
Commit: a906d8a208bd74b596697408fa06b54d22397a42

## Coverage analysis — train-head-signal-window-and-own-folder-tests

### Findings
- [praise] plugins/openspec/hooks/train-head.test.mjs:487 — H13 rev-parse signal case goes red on the unguarded onHead (proof/ac1-red.txt) and asserts code, result, no 'running' stderr, no marker, no leftovers.
- [praise] plugins/openspec/hooks/train-head-gate.test.mjs:380 — AC-2 T1/T2 and AC-3 T3/T4 each shown red under a mutation of openspecOnlySince (proof/ac2-mutation.txt, ac3-mutation.txt), for each FAILING row name.
- [nit] plugins/openspec/hooks/train-head-gate.test.mjs:380 — No case for the change's own proof/ files being dropped next to another change's proof/ file; only evidence.md of the other change is pinned. A broken startsWith on proof/ would be caught by existing own-evidence tests only if they include proof/.
- [nit] plugins/openspec/hooks/train-head.test.mjs:491 — The wrapper git depends on ps output of the parent command line containing train-head.mjs; if the step is launched differently the kill is skipped and the test goes red with a misleading message (fails closed, not silent).

In-scope surfaces: plugins/openspec/hooks (train-head step, deliver-check openspecOnlySince)
Blocking gaps (8-10 without a plan): 0
Seams checked: second setImmediate yield before spawn in onHead -> caught by train-head.test.mjs H13 rev-parse case (red proof ac1-red.txt); own-folder filter in openspecOnlySince -> caught by AC-2 T1/T2; resolvesAll guard -> caught by AC-3 T3/T4 (mutation runs: 0 by me, 3 recorded in proof/)

### Well covered
- Signal during synchronous rev-parse/numberedAt: H13 new case.
- Another change's evidence.md still counts as non-own openspec path: AC-2 T1/T2.
- Unresolvable recorded base or branch reads the row as written: AC-3 T3/T4.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F3, F4; fixed: none; refuted: none
