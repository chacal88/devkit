Verdict: approved
Commit: c94948a8e61853d0e963f29587715689a1de6afd

## Coverage analysis — approval-words-cut (round 2, 8a738f5..HEAD)

### Findings
- [important] scripts/test-map.json:192 — [6] The `openspec/changes/` map key that makes a change's own gate run the AC-5 check had no test; T18 (test-suite.test.mjs:1515) now asserts the repository map's entry and is red with the key renamed (M12, proof/6.1-review-fixes.txt). · fixed in 58c2a016f2ef947e5cd04820fb05132eb158f082
- [important] plugins/openspec/hooks/specs-strict.test.mjs:108 — [5] A renamed and over-limit modified requirement was skipped by the applied-spec check; appliedRoot now applies the RENAMED pairs first, T16 and T17 cover it (red before the helper and under M11), and T12 covers a rename of a name the canonical lacks. · fixed in 58c2a016f2ef947e5cd04820fb05132eb158f082
- [nit] plugins/openspec/hooks/specs-strict.test.mjs:216 — [4] T14's own loop is the gate and nothing pins it: a wrong `specs` path, an inverted `applied.length` skip or a dropped `[WARNING]` assert leaves every test green, since the fixtures call appliedRoot and strictRun directly; moving the loop into a helper that takes the repo root would let a fixture drive it.
- [nit] plugins/openspec/hooks/change-loop-declared-rounds.test.mjs:115 — [3] T8's `no round 1 is handed` assert cannot fail there, because the action after the declare is `verify` (proof/real-run-r1.txt), not `review`; round 3 is really pinned only by the rewritten `resume` test in deliver-check-items.test.mjs.
- [nit] plugins/openspec/hooks/change-loop-compozy-record.test.mjs:111 — [3] No fixture separated UTF-16 code units from code points; T4 now refuses 101 emoji and is red under the code-point count (M9). · fixed in 58c2a016f2ef947e5cd04820fb05132eb158f082
- [nit] plugins/openspec/hooks/deliver-check-records.test.mjs:446 — [3] No row had a stale DECLINED review at the limit; T6 now asserts it is not listed as rejecting and is red when only APPROVED counts as not rejecting (M10). · fixed in 58c2a016f2ef947e5cd04820fb05132eb158f082
- [nit] plugins/openspec/hooks/specs-strict.test.mjs:108 — [2] No fixture renames a requirement without modifying it, so a rename that drops the body (`() => [header]`) keeps every test green (T16 overwrites the block); on a delta that renames one requirement and modifies another it would turn T14 falsely red. Write in: specs-strict.test.mjs, a fixture beside T16.

In-scope surfaces: the round 1 fixes of commit 58c2a016 (specs-strict.test.mjs, test-suite.test.mjs, change-loop-compozy-record.test.mjs, deliver-check-records.test.mjs, proposal, tasks, spec delta) and the change's later evidence, approval and merge-check records. The merge of train 138 is the base's work and was not reviewed.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs by this reviewer: 0, no test file run; M9 to M12 and the gate result were read from proof/):

- `openspec/changes/` map key: caught by T18 (M12).
- RENAMED pairs applied before the MODIFIED blocks: caught by T16 (M11).
- `renamedPairs` edges (section, bullet and backtick form, fence, TO without FROM, section reset): caught by T17.
- Rename of a name the canonical lacks: caught by T12.
- Body kept by a rename with no modification: gap (nit F7).
- Approval length counted in UTF-16 code units: caught by T4 (M9).
- Stale DECLINED review at the round limit: caught by T6 (M10).

### Well covered
- A requirement renamed and modified past the limit: T16 first shows the change's own strict validation passing, then asserts what was applied and the length warning on the applied copy.
- The map key that selects the applied-spec check is now pinned against the repository's own map.

### Summary
- 7 findings (0 blocking, 2 important, 5 nit) + 0 praise; open: F3, F4, F7; fixed: F1, F2, F5, F6; refuted: none
