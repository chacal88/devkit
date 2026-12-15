Verdict: approved
Commit: 3807ac2f784aa5343e3c067a23b4bc801450998d

## Quality review — suite-lock-in-runner (round 2)

### Findings
- [important] scripts/test-suite.mjs:814 — The direct runner's 2-gate cap had no test and no real run; S-13 (test-suite.test.mjs:3703) now starts beside one held gate, waits with the 2-of-2 line beside two and starts after one release, and proof/fix-1.txt shows it passing. · fixed in d2c327f5
- [nit] plugins/openspec/hooks/test-slots.mjs:94 — processTable ran ps with no timeout; it now passes timeout: 2000 and the throw still gives an empty ancestor set. · fixed in d2c327f5
- [nit] docs/adr/0060-suite-lock-in-runner.md:146 — The ADR did not state the window after a whole run drops its caller's gate; its Consequences now do. · fixed in 9003e69c
- [nit] CONTRIBUTING.md:66 — The paragraph opened with test-run for the whole suite; it now leads with the plain runner and keeps test-run for other commands. · fixed in d2c327f5
- [nit] openspec/changes/suite-lock-in-runner/evidence.md:15 — The evidence note said proof/own-files.txt did not state the scratch DEVKIT_STATE_DIR; the clause is gone and the gate row agrees with the file's header. · fixed in 3807ac2f
- [nit] scripts/test-suite.mjs:942 — machineSlot is still outside the try that names slot errors, so a checkout whose deliver-check.mjs, change-loop.mjs, run-file.mjs or test-slots.mjs does not load runs no test and ends with a raw stack; fix: catch it and print one devkit-test: line naming the module.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:3332 — Held slots belong to a sibling process, never to the test's own pid, and S-9 asserts both that a parent's slot is used and that a sibling's is waited on, so caller detection cannot pass for the wrong reason.
- [praise] plugins/openspec/hooks/test-slots.mjs:193 — slotHold puts the whole take-and-give-back protocol in the ledger module for both callers, reading owner and clone only when the run asks for its own slot.

### Round 2 scope
- Range e3477b1d..HEAD: the previous findings and the lines changed since. The working tree was clean.
- Code change: `slotHold` in `test-slots.mjs`, used by `scripts/test-suite.mjs#machineSlot` and `roadmap-loop.mjs#testRunCmd`; a 2 s `ps` timeout; tests S-12 and S-13; the lead of one `CONTRIBUTING.md` paragraph.

### Changed lines
- `slotHold` keeps the order of both former callers: plan, owner and clone only when asking, `asked` set before the wait so a signal during the wait gives back what was recorded. An absent `ctx.slotSleep` arrives as `undefined` and `waitForSlot` falls back to its default.
- `roadmap-loop.mjs` holds no other reference to the four imports it dropped.
- The revised scope sentences (spec delta, ADR, design, proposal) match the code: the runner's slot step runs only where `deliver-check.mjs` exists, `testRunCmd` takes a slot only when `slotted`, and `ancestorPids` stops before pid 1.
- No new defect found in the changed lines; no locked decision is contradicted.

### Claims checked against the tree
- No file outside `openspec/` differs between `d2c327f5` and `c14cb130` except the ADR.
- The counts in tasks.md (13 lock-in tests and 168 `test(` in test-suite.test.mjs, 53 in test-slots.test.mjs, 145 in roadmap-loop-conductor.test.mjs) match.
- `proof/fix-1.txt` and `proof/own-files.txt` (88 files, 5974 pass) and the R-1 to R-11 runs in `proof/real-run.txt`, every CHECK line `pass`, are the real output relied on. No test was run by this review.

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 2 praise; open: F6; fixed: F1, F2, F3, F4, F5; refuted: none
