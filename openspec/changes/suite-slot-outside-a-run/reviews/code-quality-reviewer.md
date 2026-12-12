Verdict: rejected
Commit: c5860dfdafcb279e8875cd29d3258d10518a3ec6

## Quality review — suite-slot-outside-a-run (round 1)

### Findings
- [important] CONTRIBUTING.md:66 — "an inner whole-suite call waits for ever on the slot its outer call holds" is false: the outer entry's `at` is never renewed, so `liveOnly` in test-slots.mjs drops it after `SLOT_MAX_AGE_MS` (2 h) even with its pid alive, and the inner call then takes the slot - fix: say the inner call waits until the outer entry ages out, two hours after it was taken
- [important] openspec/changes/suite-slot-outside-a-run/proof/red.txt:1 — CONTRIBUTING.md requires a first line `# <command> at <git rev-parse HEAD>` in every proof/ file; red.txt, green.txt, touched-files.txt, own-files.txt and real-run.txt start with a load line or prose, so red and green name neither the command nor the tree they ran on - fix: add that header line to each (the plan's load line can follow it)
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2786 — `rootOf(ctx.cwd)` is resolved twice on two adjacent lines, and `!typed && !opts.flag['--train'] && !change` in the usage check above only means `change === ''` - fix: compute `start` first, use `basename(start)`, and write the check as `change === ''`
- [nit] CONTRIBUTING.md:66 — The new paragraph names only another whole suite as what the slot waits for; gate runs and plain runs still start beside it, so it does not give the quiet machine the next paragraphs ask of a whole-suite gate, and it does not say to run it as a background command although wait plus suite can outlast a tool timeout - fix: add one sentence for each
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2806 — Only SIGINT and SIGTERM are handled and the child is `detached`, so a typed session whose terminal hangs up (SIGHUP) or is killed leaves the suite running while its dead pid frees the slot; the behaviour predates this change, which now exposes it to hand-typed calls - fix: handle SIGHUP like SIGTERM, or record it as a follow-up
- [nit] plugins/openspec/hooks/test-slots.test.mjs (T-3) — T-3 has one conducted run, so the branch where a typed call's folder name picks, through `runFileOfChange`, which of two conducted runs gives the caps is not exercised for the typed form - fix: add a two-run case or note it as intentionally incidental
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:2784 — The typed form reuses the existing ledger with one `typed` flag and a `DEFAULT_GATES` fallback: no new lock, no change to admission rules or ledger shape, and the caller's `DEVKIT_TEST_CONCURRENCY` passes through outside a run
- [praise] plugins/openspec/hooks/test-slots.test.mjs (T-4) — T-4 pins the unchanged forms strongly: with a held ledger it compares the file's bytes and asserts no wait line, across both no-run worlds and both `--change` and `--train`, and the holding commands use release files instead of durations

### What was analyzed

- Intent against reality: the diff touches the seven files the plan names plus the change folder. `test-slots.mjs` changes comment lines only. Every task is ticked, and the code matches H-1, H-3 and H-4.
- Architecture: the typed call stays on the existing ledger, so the train still goes first (ADR 0044 decision 13). It is opt-in and a plain suite run takes no lock, so ADR 0037's rejected global lock is not reintroduced. No shape or contract change for other consumers of `test-run`.
- Spec delta: the MODIFIED requirement keeps every scenario of the canonical one and narrows "nothing SHALL be capped" to match the code. No other document in `plugins/`, `docs/` or `CONTRIBUTING.md` still says a run-less clone is never capped.
- Nested suite risk of the documented command: the suite runner clears `DEVKIT_STATE_DIR` for test files, and the `test-run` suite calls opened in the sessions, conductor and slot tests set their own state folder, so they do not wait on an outer held slot.
- Acceptance: AC-1 is shown by the real run (`proof/real-run.txt`: the wait line and ordered timestamps). AC-2 to AC-4 are shown by process tests in `proof/green.txt` and the gate in `proof/own-files.txt`; AC-5 by `proof/greps.txt`.
- Own run for this review: `node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs --concurrency=3` with `TMPDIR=/var/tmp/ss`: `suite: 1 files, 40 tests, 40 pass, 0 fail, 19.7s`.
- F1 is graded important rather than blocking: the advice not to nest holds, only the stated consequence is wrong. F2 is a written project rule; the plan's own proof instructions did not carry it over.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 2 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
