Verdict: approved
Commit: 3807ac2f784aa5343e3c067a23b4bc801450998d

## Spec review — suite-lock-in-runner

### Findings
- [important] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md ("A direct start of the test runner counts gate slots"; scenario "A third direct gate"); scripts/test-suite.mjs#machineSlot — Partial coverage: no test or real run held two gates and started the runner directly on a named file, so the scenarios "A third direct gate" and "A direct run with both gate slots taken" were unproved (now proved by S-13, which passes in proof/fix-1.txt). · fixed in d2c327f5796089bfe5bcca36758210313f54d26a
- [important] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md ("One whole suite at a time on a machine, the train's first", "A whole suite and a gate never run together") — Spec ambiguity resolved silently: the SHALLs said never, while `test-run --change`/`--train` outside a conducted run takes no slot for a command other than the runner (the delta now scopes them to the runs that take a slot and adds the requirement naming those runs). · fixed in 9003e69c8dcd6ecd6b90f79bbe8588a1027d772a
- [nit] openspec/changes/suite-lock-in-runner/specs/test-suite/spec.md ("The runner gives its slot back", scenario "A run that ends"); plugins/openspec/hooks/test-suite.test.mjs — No runner test recorded a bystander's gate slot on a normal end (S-13 now does: its third run ends while the other gate stays recorded). · fixed in d2c327f5796089bfe5bcca36758210313f54d26a
- [nit] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md (scenario "The train first outside a run"); plugins/openspec/hooks/test-suite.test.mjs:3646 — S-10 asserts the two wait lines and then ends both waiters by SIGTERM, so the THEN's start order (the train's run when w ends, the gate only after it) is not asserted outside a run; L-4 and R-8 prove the order for waiting whole suites only.
- [nit] scripts/test-suite.mjs (suite: line); openspec/changes/suite-lock-in-runner/design.md D-6 — The `suite:` line's seconds exclude the slot wait and no requirement or design decision said so (design D-6 now states it). · fixed in 9003e69c8dcd6ecd6b90f79bbe8588a1027d772a
- [nit] openspec/changes/suite-lock-in-runner/specs/test-suite/spec.md ("A runner does not wait for its own caller") — ancestorPids leaves out pid 1 while the requirement said any ancestor process (the requirement now says a process that is pid 1 is no caller). · fixed in 9003e69c8dcd6ecd6b90f79bbe8588a1027d772a
- [nit] plugins/openspec/hooks/test-slots.mjs:152-157 ("A whole suite and a gate never run together") — A change's whole suite queued behind another suite records no suiteWaiting, so when that suite ends a gate whose round comes first is admitted ahead of it; design D-1 now states this, but the delta still does not say which of the two waiters goes first.
- [nit] openspec/changes/suite-lock-in-runner/evidence.md — Stale evidence metadata: it said proof/own-files.txt does not record the scratch DEVKIT_STATE_DIR (the rewritten evidence drops the sentence and the gate row states the variable). · fixed in 3807ac2f784aa5343e3c067a23b4bc801450998d

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/specs/test-suite/spec.md, openspec/specs/delivery-train/spec.md (the departure's report folder, which the runner reads as the train), and the change's deltas openspec/changes/suite-lock-in-runner/specs/{roadmap-conductor,test-suite}/spec.md

Re-review: the previous findings and the lines changed since e3477b1d.

### Coverage
| Requirement | Status |
|-------------|--------|
| test-suite: The runner takes the machine's test slot itself | covered (S-12, S-13) |
| test-suite: A checkout without the ledger module takes no slot | covered |
| test-suite: The runner waits for a taken slot and names its holder | covered |
| test-suite: A runner does not wait for its own caller | covered |
| test-suite: A whole run under its callers' gates takes the whole-suite slot | covered |
| test-suite: The runner gives its slot back | covered |
| roadmap-conductor: One whole suite at a time on a machine, the train's first (modified) | covered |
| roadmap-conductor: The gates and the files at once are capped by the run file (modified) | covered |
| roadmap-conductor: A typed test run takes the machine's slot outside a run (modified) | covered (one scenario proved in part, F4) |
| roadmap-conductor: The test runs that take a slot of the machine (added in this revision) | covered (T-4, S-1) |
| roadmap-conductor: A whole suite and a gate never run together | covered (F7) |
| roadmap-conductor: No test run starts while the train's suite runs or waits | covered |
| roadmap-conductor: A direct start of the test runner counts gate slots | covered (S-13) |
| roadmap-conductor: A nested test run runs under its caller's slot | covered |
| roadmap-conductor: The run's test command gives its slot back on a hang-up | covered |

### Changes since e3477b1d
- `slotHold` replaces the two compositions of the slot protocol; read against the previous code of both callers, no behaviour that a requirement names differs.
- The new exception in "A whole suite and a gate never run together" (the rest of a caller's run after a whole run under its gates ended holds no slot) matches the code and design D-3, and was in the plan that was re-approved.
- No scope creep found in the lines changed.

### Recorded decisions
ADR [suite-lock-in-runner] amends ADR 0044 decision 13 for the runs that take a slot, the same scope as the delta; ADR 0037's rejected global lock stays rejected (two gates still run together). No open decision is touched. No behaviour needs a new spec change.

### Notes
- AC-3 in requirements.md reads wider than the revised spec; evidence.md says so and records that the owner was told and keeps the wording, so it is not raised as a finding.
- evidence.md discloses that the train head row was run before the review fixes and was not repeated.
- No test was run; results were read from proof/ and evidence.md.

### Summary
- 8 findings (0 blocking, 2 important, 6 nit) + 0 praise; open: F4, F7; fixed: F1, F2, F3, F5, F6, F8; refuted: none
