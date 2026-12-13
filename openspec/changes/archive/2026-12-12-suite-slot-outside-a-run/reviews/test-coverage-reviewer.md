Verdict: approved
Commit: 6b924a9a57fc74467fb0d3e80163675fc22538c4

## Coverage analysis — suite-slot-outside-a-run (round 2, origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2805 — [4] The typed call's owner, 'the folder name of the worktree', is asserted only with cwd at the root of a main checkout (test-slots.test.mjs T-1, T-2), so basename(ctx.cwd) or basename(mainRoot(start)) would leave every test green while a call from a subfolder or a linked worktree printed the wrong holder in the wait line; admission does not depend on it and proof/real-run.txt shows the linked-worktree name. Write in: plugins/openspec/hooks/test-slots.test.mjs, one typed call on clone({ task: undefined }) with cwd in a subfolder of a `git worktree add` folder, asserting suite.owner.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2810 — [2] No typed call runs with two conducted run files, so replacing the lookup by folder name with conducted[0] stays green: a typed call in a change's worktree of a named roadmap would then take the default run's gates and concurrency (they differ only if the pack's test settings changed between the two typed runs). Write in: plugins/openspec/hooks/test-slots.test.mjs, beside the roadmap-run-alpha.json case.

In-scope surfaces: plugins/openspec/hooks (roadmap-loop.mjs `testRunCmd` and `USAGE`, test-slots.mjs header comment), CONTRIBUTING.md, docs/openspec-flow.md, plugins/openspec/README.md

Blocking gaps (8-10 without a plan): 0

Seams checked (read from the tests; mutation runs: 0, no test run by this review, results read from proof/):

- typed form accepted (`--kind` alone) -> caught by T-1 and T-2 (exit 0 and a slot held, not exit 3)
- `slotted = typed || conducted` -> caught by T-1 and T-2 (ledger entry and wait line with no run file); `--train` wrongly read as typed -> caught by T-4 (no ledger made)
- `gates: caps?.gates ?? DEFAULT_GATES` -> caught by T-2 (A and B hold together, C waits at 2 of 2) and T-3 (waits at 1 of 1)
- child environment with no run -> caught by T-2 (`unset`, and a caller's 7 passes through); with a run -> T-3 (`5` for a gate and a suite)
- usage check (`--change ''`, `--change` with no value, no kind, `--train` with `--change`) -> caught by the edited `capacity AC-22 test-run: no -- or an empty command` test
- `--change` and `--train` outside a run stay unslotted -> caught by T-4, both worlds, with no ledger and with a held one
- a plain `node scripts/test-suite.mjs` stays unrecorded -> caught by T-5 (ledger bytes and state folder listing)
- typed owner is the worktree folder name -> caught by T-1 at the root of a main checkout only (F1)
- typed call's run file among several conducted runs -> gap (F2)

### Round 2 check (c5860df..HEAD)

- No test file, `test-slots.mjs`, `scripts/test-suite.mjs` or `scripts/test-map.json` changed since round 1, so F1 and F2 stand as they were.
- CONTRIBUTING.md nested-call sentence: it now matches the code. `testRunCmd` never renews a slot's `at` (the heartbeat it renews is the train claim's), and `test-slots.mjs` drops an entry older than two hours; the expiry itself is covered by the existing `helper-conductor-nits AC-1` tests (S0, S1, S5, S10).
- The merge of origin/main (4deee7d1) changes `roadmap-loop.mjs` and `run-file.mjs` around hold times and claim marks, not `testRunCmd`, `capacityOf`, `DEFAULT_GATES` or `runFileOfChange`; nothing the round 1 verdict rested on moved. `proof/touched-files.txt` (197 of 197) and `proof/own-files.txt` (85 files, 5682 of 5682) were both taken again after the merge, at b64ce1c7, and no path outside openspec/ changed since.
- The proof/ header lines name command and commit. The red, green and real runs predate the merge (27d48ae0); the whole-file run after the merge covers the same tests.
- The plan edit (tasks.md) and evidence.md add no behaviour that needs a test.

### Well covered

- Two whole suites taking turns: T-1 asserts the order file `a-start`, `a-end`, `b-start`, the wait line once and an empty ledger at the end.
- Gate cap and environment outside a run: T-2 asserts that the third command never ran and what each command saw in `DEVKIT_TEST_CONCURRENCY`.
- Unchanged forms: T-4 compares the held ledger's bytes, so a rewrite of the ledger by `--change` or `--train` goes red.
- proof/red.txt shows T-1, T-2 and T-3 failing before the code; proof/green.txt and proof/touched-files.txt show them passing.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
