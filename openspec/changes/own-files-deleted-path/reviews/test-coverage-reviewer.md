Verdict: approved
Commit: 735b34f72e8ab54d2a482cbc9dc6aed381138f1f

## Coverage analysis — own-files-deleted-path (round 1)

### Findings
- [nit] plugins/openspec/hooks/git-fake.test.mjs:1342-1362 — the two `show` calls (present map, missing path) run with no assertion on status or stdout, so a fake `show` that returned the wrong blob or status passes this test; only the grep answers are asserted (the DP-15 test of test-suite.test.mjs covers show through baseReader, so the verdict is unaffected)
- [praise] plugins/openspec/hooks/test-suite.test.mjs DP-1..DP-23 — every branch of the DP rule has its own test: exact and folder key, direct tier, emptied entry, name search, git failure at status 0 and 1, rename sides, S8 after DP, exclusions S2/S5/S6, train branch, and end-to-end runs through main() with the deleted lines and start lines asserted

In-scope surfaces: scripts/test-suite.mjs (selectTests rule DP, baseReader, selectOwn wiring, deletedLines), the suite tests, scripts/git-fake.mjs show/grep forms, CONTRIBUTING.md and the ADR header.
Blocking gaps (8-10 without a plan): 0
Seams checked: selectOwn -> baseReader(root, own.base, guard) -> selectTests base (caught by DP-18..DP-22, which run main() and assert the deleted and selected lines and the started files); show at origin/<base> of the map (DP-15, error forms DP-8); git grep -F -e <path> at the remote-tracking ref (DP-16, DP-17 for the failure at status 0 and 1); the reason text of the whole suite with unresolved paths (DP-10, DP-11, DP-12, DP-21, DP-22); the fake's answers to the two forms (git-fake F-1, grep asserted). Mutation runs: 0.

### Well covered
- A deleted mapped module whose key left the map runs its base entry's tests and not the whole suite: DP-18 asserts the deleted line and the started files.
- Direct tier takes only the `direct` entry of the exact key: DP-7 (unit) and DP-19 (end to end, asserts b does not start).
- Git failure never silently becomes an empty result: DP-17 and DP-22.
- Unchanged behaviours stay unchanged: DP-3 and DP-23 (S2, S5, S6, train, folder key), DP-4 (no reader), DP-1 (path on disk does not call the reader).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
