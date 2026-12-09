Verdict: approved
Commit: 16ac7a4707b773b8c1a5b01dc25a5e661cd1982c

## Coverage analysis — test-map-document-keys round 2 (2927425d..HEAD)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:247-257 — T-10 pinned exact historical sets (12 reported, EXCLUDED keys, train-head-gate lists) · fixed in ada2a636a6357e09ed94b53867be2999dd6c8e77
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:232 — implementation-coupled: asserts reads.has('docs/coordination-design.md') on the real tree; depends on one document staying read in argument form, which T-8 already pins
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:217-233 — T-9 lacks a case for an argument-form read rooted elsewhere while docs/x-a.md exists on disk; documented limitation, not pinned

In-scope surfaces: plugins/openspec/hooks/test-map-documents.test.mjs (only test file changed since the previous Commit; other changes are the base merge).
Blocking gaps (8-10 without a plan): 0
Seams checked: documentReads to documentKeyProblems to the real map and tree -> caught by T-10 (now only keyed-or-excluded, non-empty EXCLUDED reasons, the coordination-design read); other seams unchanged since round 1 (mutation runs: 0)

### Well covered
- T-10 after the fix keeps the contract (every read document is keyed or excluded with a reason) without pinning history, so a legitimate follow-up no longer turns it red for the wrong reason.
- No key, empty list, folder-only key and the three stale conditions: T-1 to T-7, unchanged.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F2, F3; fixed: F1; refuted: none
