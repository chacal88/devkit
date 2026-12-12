Verdict: approved
Commit: ed90cab32a29358131315d9e9f00cbf94b4d8f20

## Coverage analysis — request-file-test-barrier-bound (fdc8897b..ed90cab3)

### Findings
- [nit] plugins/openspec/hooks/request-file.test.mjs:246 — [2] The 10 s default of `bound` (AC-1) is pinned by no permanent assertion: with `bound = 60_000` every test stays green, because the new test passes `bound: 500` and the race tests never reach the bound; the only proof is the one-off run in proof/default-bound-run.txt, a cost trade-off tasks.md H-2 states.
- [nit] plugins/openspec/hooks/request-file.test.mjs:205 — [2] The parent kill is exercised only when the child's own bound is also broken: dropping the `timeout` spread from `spawn` leaves all 29 tests green, and it takes that plus a lost bound to hang the file; recorded mutation M1 (red at 20.5 s) is its only proof.

In-scope surfaces: `plugins/openspec/hooks` (test code only, `plugins/openspec/hooks/request-file.test.mjs`). No product file changed, so no product behaviour needs new coverage.

Blocking gaps (8-10 without a plan): 0

Seams checked (read from the tests; mutation runs by this reviewer: 0, the test slot is closed):
- barrier loop bound in the child script -> caught by the new test `a barrier child whose sibling exits before its ready file`, `codes` `[2, 3]` (recorded M1: red at 20.5 s with `[null, 3]`)
- timed-out branch exits 2 and prints `barrier-timeout` -> caught by the new test's `codes` and `printed` assertions
- timed-out child writes no request -> caught by the new test's `existsSync(requests) === false` and `printed` `['', 'barrier-timeout']`
- `runAt` returns the exit code, `race()` returns `codes` -> caught by both race tests' `[0, 0]` assertion (recorded M2: both red with `[1, 1]`)
- `runAt` return shape at the answer race callsite (`.then((r) => r.out)`) -> caught by that test's `['already-answered', 'won']` assertion
- default `bound = 10_000` -> no permanent assertion (F1)
- parent `kill` -> no permanent assertion (F2)

### Well covered
- The bound and its non-zero exit (AC-1): the new test drives the real child script with a sibling that dies before its ready file, asserting codes, output and that nothing was written; it mocks nothing.
- Both exit codes in the two race tests (AC-2): asserted in every one of the 15 rounds; the diff of those tests keeps the numbers, files, titles and gates assertions as they were.

Test runs relied on (recorded in `proof/`, not re-run here): the file alone 29/29, the new test at the 10 s default in 10.0 s, mutations M1 and M2 red, the `--own-files` gate 573/573 over 7 files.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
