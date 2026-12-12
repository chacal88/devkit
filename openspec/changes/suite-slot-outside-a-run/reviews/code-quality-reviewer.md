Verdict: approved
Commit: 6b924a9a57fc74467fb0d3e80163675fc22538c4

## Quality review — suite-slot-outside-a-run (round 2)

### Findings
- [important] CONTRIBUTING.md:66 — "an inner whole-suite call waits for ever on the slot its outer call holds" is false: the outer entry's `at` is never renewed, so `liveOnly` in test-slots.mjs drops it after `SLOT_MAX_AGE_MS` (2 h) even with its pid alive, and the inner call then takes the slot - fix: say the inner call waits until the outer entry ages out, two hours after it was taken · fixed in 709adc1e0c4c9088975353655b0e0b27b42dafc2
- [important] openspec/changes/suite-slot-outside-a-run/proof/red.txt:1 — CONTRIBUTING.md requires a first line `# <command> at <git rev-parse HEAD>` in every proof/ file; red.txt, green.txt, touched-files.txt, own-files.txt and real-run.txt start with a load line or prose, so red and green name neither the command nor the tree they ran on - fix: add that header line to each (the plan's load line can follow it) · fixed in 709adc1e0c4c9088975353655b0e0b27b42dafc2
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2805 — `rootOf(ctx.cwd)` is resolved twice on two adjacent lines, and `!typed && !opts.flag['--train'] && !change` in the usage check above only means `change === ''` - fix: compute `start` first, use `basename(start)`, and write the check as `change === ''`
- [nit] CONTRIBUTING.md:66 — The new paragraph names only another whole suite as what the slot waits for; gate runs and plain runs still start beside it, so it does not give the quiet machine the next paragraphs ask of a whole-suite gate, and it does not say to run it as a background command although wait plus suite can outlast a tool timeout - fix: add one sentence for each
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2825 — Only SIGINT and SIGTERM are handled and the child is `detached`, so a typed session whose terminal hangs up (SIGHUP) or is killed leaves the suite running while its dead pid frees the slot; the behaviour predates this change, which now exposes it to hand-typed calls - fix: handle SIGHUP like SIGTERM, or record it as a follow-up
- [nit] plugins/openspec/hooks/test-slots.test.mjs:403 — T-3 has one conducted run, so the branch where a typed call's folder name picks, through `runFileOfChange`, which of two conducted runs gives the caps is not exercised for the typed form - fix: add a two-run case or note it as intentionally incidental
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:2803 — The typed form reuses the existing ledger with one `typed` flag and a `DEFAULT_GATES` fallback: no new lock, no change to admission rules or ledger shape, and the caller's `DEVKIT_TEST_CONCURRENCY` passes through outside a run
- [praise] plugins/openspec/hooks/test-slots.test.mjs:427 — T-4 pins the unchanged forms strongly: with a held ledger it compares the file's bytes and asserts no wait line, across both no-run worlds and both `--change` and `--train`, and the holding commands use release files instead of durations

### What was analyzed

- Re-review scope: the two important findings of round 1 and what the change altered since c5860df (709adc1e: the `CONTRIBUTING.md` sentence, the `proof/` header lines, the plan text; then the merge 4deee7d1 and the refreshed proof and `evidence.md`).
- F1: the sentence now says the inner call waits until the outer slot is two hours old, which matches `SLOT_MAX_AGE_MS` and `liveOnly` in `test-slots.mjs`; `tasks.md` H-4 and the follow-up line say the same, and `approval.md` records the re-approved plan.
- F2: all six `proof/` files now open with a header line naming what ran and the commit, and end with an exit line. Red, green and the real run name 27d48ae0 and state the uncommitted files on top; that commit predates their load-line times.
- Merge of `origin/main` (fa8008fd): `testRunCmd` is the same text as at 615a6b48 and `test-slots.mjs` has no diff since then; the `roadmap-loop.mjs` changes it brought are the held marks of `tickCmd` and `itemTurnCmd`, outside `test-run`. Nothing the round 1 verdict rested on changed, and no document says again that a run-less clone is never capped. `proof/touched-files.txt` and `proof/own-files.txt` were re-run at b64ce1c7, after the merge.
- `evidence.md`: its claims about what changed between b64ce1c7 and the verified commit, and about `testRunCmd` and `test-slots.mjs`, agree with git.
- Own run for this review: `node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs --concurrency=3` with `TMPDIR=/var/tmp/ss`: `suite: 1 files, 40 tests, 40 pass, 0 fail, 19.7s`.
- The four nits of round 1 stand as written (line numbers updated); none blocks.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 2 praise; open: F3, F4, F5, F6; fixed: F1, F2; refuted: none
