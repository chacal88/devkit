Verdict: rejected
Commit: e3477b1d1554598d75124f3c41a87dbe6d29117c

## Coverage analysis — suite-lock-in-runner (origin/main...HEAD)

### Findings
- [blocking] scripts/test-suite.mjs:952 — [8] No test catches an --own-files selection taking the whole-suite slot: drop `!options.ownFiles &&` and every change gate becomes exclusive, yet S-2 prints the same `waiting for a whole-suite slot (w)` line under its held suite and no other test or real run observes the slot kind of an --own-files selection; write in plugins/openspec/hooks/test-suite.test.mjs (suite-lock-in-runner section): with one gate held by holder(), an --own-files and an --own-files --direct run that select a file start at once with no devkit-test: line and the ledger seen inside holds two gates.
- [blocking] scripts/test-suite.mjs:814 — [8] No test or real run holds two gates and starts the runner directly: with `gates` omitted or raised (not runFile.DEFAULT_GATES) a third selective run starts beside two gates and the suite stays green (S-3 waits behind the suiteWaiting entry, R-9 (a) too), so the delta scenarios `A third direct gate` and `A direct run with both gate slots taken` are unverified; write in test-suite.test.mjs: one holder() gate and a named-file run starts at once, two holder() gates and it prints `devkit-test: waiting for a gate slot (2 of 2 in flight)` and starts after one release.
- [nit] plugins/openspec/hooks/test-slots.mjs:134 — [3] The order `waiting train before waiting whole suite` (design D-1) is pinned by no test for a gate (lines 134-136) or a second whole suite (lines 153-154): swapping them only changes the holder named and stays green; write in test-slots.test.mjs L-4, asking a gate and a second whole suite while both trainWaiting and suiteWaiting are recorded and expecting the train's line.
- [nit] scripts/test-suite.mjs:964 — [3] `startedAt` set after the slot wait, so the summary's seconds leave the wait out, has no assertion: moving it back above the slot step stays green; write in test-suite.test.mjs S-1, which already waits about 15 s, asserting the `suite:` line's seconds are below that wait.

In-scope surfaces: the devkit-openspec hooks (`plugins/openspec/hooks/test-slots.mjs`, `roadmap-loop.mjs#testRunCmd`), the repository runner (`scripts/test-suite.mjs`), their tests, `scripts/test-map.json` and the three documents.

Blocking gaps (8-10 without a plan): 2 (F1, F2)

Seams checked (read, not run; mutation runs: 0, no test file was run as the caller required, results read from `proof/` and `evidence.md`):

- runner, whole run takes the whole-suite slot -> caught by S-3 and S-4
- runner, named files take a gate slot -> caught by S-5 and S-9 (ledger seen inside)
- runner, `--own-files` selection takes a gate slot -> gap (F1)
- runner, gate cap of a direct start -> gap (F2)
- runner, owner `@train` by report folder or `train/<n>` branch, else the folder name -> caught by S-4, S-10, S-3
- runner, run under an ancestor's slot and drop of the callers' gates -> caught by S-5, S-6, S-9
- runner, skip with no `deliver-check.mjs`, no slot for a run that starts no file -> caught by S-8
- runner, ledger error exits 1, give-back error only warns -> caught by S-11
- runner, SIGINT, SIGTERM, SIGHUP waiting or running -> caught by S-2, S-3, S-7
- ledger, gate and whole suite exclusion, `suiteWaiting`, train first, release, stale entries -> caught by L-1 to L-8; wait-line order in the combined state partly (F3)
- `callerPlan`, `ancestorPids` -> caught by L-10, L-11
- `test-run`, run under a caller, SIGHUP, typed owner, caps of two run files, empty `--change` -> caught by P-3, P-4, P-5, P-6, P-7 and `capacity AC-22 test-run: no -- or an empty command`
- `trainAtWorkOf` ignores a waiting change suite -> caught by L-9

### Well covered
- Caller detection: the process tests hold slots with sibling processes and parents of the installed-pack kind, and S-9 asserts that a sibling's slot is no caller, so a run cannot pass by waiting on nothing or by running under its own test.
- Signals and give-back: S-7 and P-5 assert the ledger content and the exit code, and keep another process's entry.
- The existing tests that start the runner or `test-run` now get a state folder of their own, and the two tests the rule reverses were replaced by tests of the reverse rule (L-1, S-1).

### Summary
- 4 findings (2 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
