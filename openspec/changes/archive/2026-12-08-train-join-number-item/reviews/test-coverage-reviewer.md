Verdict: approved
Commit: 6eecc53768008de5519c1dcaa2cf048443cd0d37

## Coverage analysis — train-join-number-item

### Findings
- [nit] plugins/openspec/hooks/release-merge.mjs:141-145 — itemBack guard `written.id !== id` (record holding a join item for another change is left as is) has no named test among T16-T21; breaking it to ignore the id would stay green.
- [praise] plugins/openspec/hooks/release-merge.test.mjs T10-T21 — Every join seam (suffix from checkout branch only, detached HEAD with CI vars, give-back, refusal leaving the tree) has a test with exact-text assertions.
- [praise] plugins/openspec/hooks/delivery-train-after-citations.test.mjs T30-T38 — Train own-commit rule covered on both sides: accepts (real departure, hand join, suffix, citation) and refuses (wrong number, unboarded change, wrong train, no none item), plus T38 pins that the branch's own check is unchanged.

In-scope surfaces: plugins/openspec hooks (deliver-check.mjs, release-merge.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: join writes item at numbering (T10-T15, T30) -> caught; train suffix from symbolic-ref not env (T11-T13) -> caught; step --assign does not write (T17) -> caught; give-back before renumber (T18, T19) -> caught; refusal paths (T20, T21) -> caught; train own-commit rule item acceptance (T31-T33) and refusal (T34-T37) -> caught; own PR check unchanged (T38) -> caught. Mutation runs: 0.

### Well covered
- Join item writing and give-back, with byte-exact assertions on the resulting record.
- Train own-commit acceptance and the four refusal cases of the spec.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
