Verdict: approved
Commit: 8c8cab7da041f36855205664aedc3c14abd9a8a4

## Coverage analysis — merge-setup-release-note (re-review of 8160cb6f..HEAD)

### Findings
- [important] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:695 — [5] (round 1) The flow setup row -> assign-release -> `release-merge.mjs --assign` -> workflow at HEAD was never exercised; T10 builds a branch behind its base (`behindRepo`), runs the returned command and walks to enable-auto-merge. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:624 — [4] (round 1) No test held that a change with no release note and a dirty file outside openspec/ still gets update-branch; T5 has that case. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:687 — [3] (round 1) Every noted fixture used base `main`; T9 asserts `master` in the step's base, command and reason. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [important] plugins/openspec/hooks/deliver-check.mjs:3742 — [6] (round 2) Nothing pinned that the assign-release line comes after the verify, review and fix-review rows; T8 now has the `evidence missing` (verify) and `a review missing` (review) cases, and proof/mutations-3.txt shows the line moved up turning each red. · fixed in 397f469aefee2fb92dc0c7997e7b92c7f579727e
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:701 — [2] Vacuous assertion, still present: `walkTo` returns at the first step equal to `last`, so `first.taken.indexOf('assign-release') === first.taken.length - 1` cannot fail; drop it (T8 now pins the row order).
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:587 — T2 and T4 assert each remaining guard case by name (no PR, CLOSED, conflict, error, hand, unlanded ADR), and proof/mutations-2.txt shows every condition of `byRelease` and of the line at row N5's place turning a test red.
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:716 — T11 covers both sides of the condition the base merge joined (wrapped citation not landed keeps the stop, landed does not) through the collector, and proof/mutations-4.txt shows each side turning it red.

In-scope surfaces: devkit-openspec hooks (`plugins/openspec/hooks/deliver-check.mjs` and its node:test file `deliver-check-merge-mode.test.mjs`), `docs/openspec-flow.md`, the change folder.

Blocking gaps (8-10 without a plan): 0

Scope: the two open findings of the previous round and what this change did since 8160cb6f (two test commits, the gate and evidence records). The range also holds merges of origin/main, which were not reviewed. `git diff 13b8bb92..HEAD` on `deliver-check.mjs` has no hunk in `nextStep` (its hunks are in the citation and release-state functions).

Seams checked (by reading and from the recorded runs; no test run and no mutation run by this reviewer):

- `assign-release` line after the verify and review rows -> caught by T8 `evidence missing` and `a review missing` (recorded mutations in proof/mutations-3.txt). The fix-review row sits above verify, so a line moved above it is above verify too.
- Base's wrapped-citation detection joined with `byRelease` -> caught by T11 (both sides) and T4 (proof/mutations-4.txt).
- `release-merge.mjs --assign`, changed on the merged base -> T10 runs the step's command; it is in the 4800-test run (proof/own-files-5.txt) and in the real git run of T1 to T11 (proof/real-git-6.txt).

### Well covered

- Row order of the new step against the work rows: T8.
- The merged citation rule at the setup row: T11.
- `proof/own-files-5.txt` records 70 files, 4800 tests, 0 fail at `17857424`.

Note, not a finding: real run R-2 and mutations MA to MO were made before the second base merge and not repeated; evidence.md states this, and the tests cover the R-2 cases on the merged code.

### Summary
- 5 findings (0 blocking, 2 important, 3 nit) + 2 praise; open: F5; fixed: F1, F2, F3, F4; refuted: none
