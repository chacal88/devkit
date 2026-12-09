Verdict: rejected
Commit: 2927425dc69076dba6474f0ab3847a57f717fa52

## Coverage analysis — test-map-document-keys (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:247-257 — [5] T-10 pins the exact historical sets (12 reported, EXCLUDED keys equal to the list minus 0022/0046, exact [train-head-gate] lists); following its own failure message (add an EXCLUDED entry or a second fast reader to the key) turns it red again. Keep only keyed-or-excluded and includes checks.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:261 — implementation-coupled: asserts reads.has('docs/coordination-design.md') on the real tree; depends on one document staying read in the argument form, which T-8 already pins.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:217-233 — [3] T-9 lacks a case for an argument-form read rooted elsewhere (join(tmp,'docs','x-a.md')) while docs/x-a.md exists on disk, which would be counted as a read; documented limitation, not pinned.

In-scope surfaces: plugins/openspec/hooks (new suite test), scripts/test-map.json (data).
Blocking gaps (8-10 without a plan): 0
Seams checked: documentReads to documentKeyProblems to the real map and tree -> caught by T-10; no key, empty list, folder key -> T-1, T-2, T-3; stale as keyed, unread, read by a fast test -> T-5, T-6, T-7; literal and argument forms, off-disk, node_modules, own file -> T-8, T-9; the two new keys and ten exclusions -> T-10 (red run in proof/red-base.txt); slow tests out of document keys -> hub-links pin in test-suite.test.mjs, untouched; map rules M3 and M6 for the new test's links -> map-problems pin in test-suite.test.mjs (mutation runs: 0)

### Well covered
- No key, empty list and folder-only key: T-1, T-2, T-3 assert the exact { unkeyed, stale } objects; the saved scratch edit removing the rule goes red on exactly those three.
- The three stale conditions: T-5, T-6, T-7, with negatives (a reader outside the suite folders in T-7, a slow reader in T-4).
- The twelve real documents reported at the base: T-10, with proof/red-base.txt showing it fails naming those twelve paths when keys and exclusions are removed.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
