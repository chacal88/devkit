Verdict: approved
Commit: 7d82f816b296948e41b6f706953a4fbd3078cf1c

## Coverage analysis — scratch-owned-pin

In-scope surfaces: plugins/openspec/hooks (test helper + train-head.test.mjs), scripts/test-map.json
Blocking gaps (8-10 without a plan): 0
Seams checked: helper writes approval.md via approvalText/planDigest -> caught by S1 (`approvalState.ok`, `status`, `recordedRelease === release`); tasked pin line -> caught by S1 regex on tasks.md; pin tracked by branch -> caught by S1 ls-tree equality (approval.md + pin.test.mjs); approval bound to readiness.md -> caught by S1 second half (`ok` false, `recorded !== readiness`); map entry -> caught by proof/own-files.txt selecting train-head.test.mjs (mutation runs: 0)

### Findings
- [nit] plugins/openspec/hooks/train-head-scratch-fixtures.mjs:11 — the PIN script ("green while docs/adr/foo.md exists") is never run by S1, and the `node pin.test.mjs` gate in `configOf` is not exercised. Deleting `docs/adr/foo.md` or breaking PIN leaves S1 green. The plan only asks for a readable case, so this is not a gap of the change. A later change that runs a real implementer on it should assert the pin exits 0 in the case's worktree.
- [nit] plugins/openspec/hooks/train-head.test.mjs:588 — AC-2 mutates only readiness.md. A plan change in tasks.md (`planDigest`) is not asserted to void the approval. Inherited behavior of approvalState and outside the stated AC.
- [nit] openspec/changes/scratch-owned-pin/evidence.md — AC-1 says the tasks line matches `- [ ] N.N`, but the helper writes `- [x] 1.2` and the regex accepts both. Align the wording.
- [nit] plugins/openspec/hooks/train-head.test.mjs:576 — S1 has two behaviors in one test (AC-1 and AC-2). A failure of the first half hides the second. Acceptable at this size.

### Well covered
- Approval is readable as APPROVED with the recorded release equal to the current one — S1 asserts `ok`, `status` and `recordedRelease === release` (and non-null, so a null === null pass is excluded).
- Approval stales when the plan input changes — S1 appends to readiness.md and asserts `ok` false.
- The base does not hold the pin, and the branch tracks it — S1 asserts both through `ls-tree`.
