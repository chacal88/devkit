Verdict: approved
Commit: 256642647631f5c906dc27b748c8938d107b2fcd

## Coverage analysis — suite-tmpdir-nested-root (origin/main..HEAD)

### Findings
- [nit] plugins/openspec/hooks/test-suite.test.mjs:T-1 (last assert) — nestedTmpLimit(1)+RUN_ROOT_NAME_BYTES+placeBytes(1)+NESTED_RUN_ROOT_BYTES === runRootLimit(1) restates the formula (algebraic tautology); runRootLimit values are pinned only indirectly via literal 12 and by the suite-socket-path tests
- [nit] plugins/openspec/hooks/test-suite.test.mjs:T-4 — main() seam is covered only for the no-argument and explicit-file selections; the --own-files branch (selection.kind==='files' feeding chosen, scripts/test-suite.mjs:862) and a run root that fell back to /tmp (dirname of runRoot silent) have no main-level test
- [nit] plugins/openspec/hooks/test-suite.test.mjs:T-4 — end-to-end test asserts only the prefix of the line (TMPDIR <real> takes); bytes and maximum are asserted only in T-3 on the helper, so a main() that passed a wrong fileCount would change the max undetected (nestedTmpLimit(fileCount>100) untested at line level)
- [praise] T-3, T-4 — Each predicate condition has a test: absent without the nesting file (T-3 and T-4 second run), absent at 11 and 12 bytes (T-3), present with real TMPDIR, 21 bytes and max 12 (T-3), once and unchanged exit/run root in main (T-4). Dropping the print, or using all files instead of chosen, turns T-4 red; non-ASCII byte count and the 12/13 boundary are pinned in T-2; the exported helper is the one main() calls (T-4 checks its output through main)

In-scope surfaces: scripts/test-suite.mjs, plugins/openspec/hooks/test-suite.test.mjs, CONTRIBUTING.md line 62.
Blocking gaps (8-10 without a plan): 0
Seams checked: main() prints nestedRunRootLine -> caught by T-4 (once, absent for a selection without the nesting file, exit 0, run root under base); chosen derived from selection/only/files -> T-4 covers only/files, --own-files path is a gap (nit); predicate negatives (no nesting file, 11 and 12 bytes) -> T-3; boundary 12/13 and non-ASCII bytes -> T-2; constants against the nested start() base -> T-1; CONTRIBUTING text -> T-5 (computed number, line name, /var/tmp/ds). Mutation runs: 0 (none requested; reading sufficed).

### Well covered
- Predicate negatives and positive, T-3: assertions on exact prefix and suffix of the line.
- Boundary and byte-vs-character, T-2, at 1 file and the real file count.
- Docs claim tied to the computed limit, T-5.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
