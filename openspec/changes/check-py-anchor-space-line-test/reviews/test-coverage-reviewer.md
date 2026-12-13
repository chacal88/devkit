Verdict: rejected
Commit: 92644a27464383f52193113f838bf8b5b3eb46f1

## Coverage analysis — check-py-anchor-space-line-test (af08db81..92644a27)

### Findings
- [important] scripts/check.py:47 — [5] No test tells the literal backslash-n boundary of HOME_SLUG from a bare `n`: relaxed that way B-1 still passes, no negative case has an `n` right before the dashed word (N-1 passes through the name class), and the tree has no such text, so a change file with an ordinary word such as `run-home-page` would be refused with no test red (by reading, not run) - write in plugins/openspec/hooks/check-home-path.test.mjs, one more assertPassedLine case in the dashed-home-boundary-gaps group.
- [nit] plugins/openspec/hooks/guard.test.mjs:2946 — [4] The wire of AC-9 is unpinned: putting the fixtures-key floor test back on `fixturesModules(readdirSync(here), map.shared)` leaves every test green, since all fixtures modules of the tree are in plugins/openspec/hooks today and F-2 and F-3 call suiteFixturesModules themselves; M-19 mutates the helper, not this callsite.
- [nit] plugins/openspec/hooks/guard.test.mjs:2887-2894 — [3] The recursive listing, the node_modules skip and the last-segment match of suiteFixturesModules and fixturesModules have no case: F-2 puts every module directly in a suite folder, so dropping any of the three stays green - write in the F-2 scratch root, one module in a subfolder and one under node_modules.
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:338-364 — Each new boundary character and the digit start has its own case run through the real scripts/check.py, each with its own recorded red run (proof/red-home.txt).

In-scope surfaces: `scripts/check.py`, `plugins/openspec/hooks/` tests, `openspec/specs/roadmap-coordination/spec.md`, `docs/openspec-flow.md`.
Blocking gaps (8-10 without a plan): 0
Seams checked (by reading the tests and the recorded runs; no test run, mutation runs: 0):

- `HOME_SLUG` class characters and the digit start -> caught by B-2 to B-7
- `HOME_SLUG` backslash-n alternative -> its removal is caught by B-1; its widening is a gap (F1)
- anchor line with only spaces after it (`.strip()`) -> caught by the V4 edit of the anchor test
- `conductedOf` and `readSessions` reading only the first item -> caught by the T3 case
- `ROOT_CONSTANT` second declarator, later declaration, two-level nested call -> caught by `root-constant-same-line` R-1 and R-2 and by the `split-parts-guard-reach AC-4 rootConstants` cases
- `SUITE_TEST_FOLDERS` against the runner's list -> caught by F-4; `scripts/test-suite.mjs` map key -> caught by F-1
- floor test calling `suiteFixturesModules` -> gap (F2)
- excuse of "the conductor's tick", the backslash skip, the mixed block -> caught by `removed-reader-prose-nits` R-1 to R-3
- `removed-reader-prose` among the readers of the flow page -> caught by `test-map-hub-links`
- error message kept on the guard's `bash` crash line (no longer asserted by the three rewritten tests) -> still caught by the `EISDIR` match and the two `stub reader failed` equalities of `guard.test.mjs`

### Well covered

- The guard crash line: the rewritten tests assert the shape, and other tests of the same `.catch` still pin the message, so the change loses no protection there.
- The parity of `conductedOf` and `isConducted`: the new case names which side failed.
- The neutral home folder in the spec and fixtures changes no assertion, and the recorded gates select both readers.

The recorded runs (evidence.md, `proof/`) show green pins and red runs by mutation; they were read, not repeated.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
