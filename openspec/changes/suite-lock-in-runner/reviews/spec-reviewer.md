Verdict: rejected
Commit: e3477b1d1554598d75124f3c41a87dbe6d29117c

## Spec review — suite-lock-in-runner

### Findings
- [important] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md ("A direct start of the test runner counts gate slots"; scenario "A third direct gate"); scripts/test-suite.mjs:814 — Partial coverage: the runner passes DEFAULT_GATES, but no test and no real run holds two gates and starts the runner directly on a named file, so scenarios "A third direct gate" and "A direct run with both gate slots taken" (and the "2 gate slots" SHALL of test-suite's "The runner takes the machine's test slot itself") are unproved: a runner passing another cap would pass S-1 to S-11.
- [important] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md ("One whole suite at a time on a machine, the train's first", "A whole suite and a gate never run together" vs scenario "A change… — Spec ambiguity resolved silently: the two requirements say never two whole suites and never a whole suite beside a gate, conducted or not, through the run's test command or direct, while the same delta lets `test-run --change`/`--train` outside a conducted run start beside a held whole suite with no slot when the command is not devkit's runner (any other project); the human decides whether to scope the SHALLs (to the runner and slotted calls) or slot those calls.
- [nit] openspec/changes/suite-lock-in-runner/specs/test-suite/spec.md ("The runner gives its slot back", scenario "A run that ends"); plugins/openspec/hooks/test-suite.test.mjs:3411 — The scenario keeps another gate's slot recorded while the run ends normally; S-1 ends with an empty ledger and no other runner test records a bystander's slot on a normal end (only on signals, S-7).
- [nit] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md (scenario "The train first outside a run"); plugins/openspec/hooks/test-suite.test.mjs:3646 — S-10 asserts the two wait lines and then ends both waiters by SIGTERM, so the THEN's start order (the train's run when w ends, the gate only after it) is not asserted outside a run; L-4 and R-8 prove the order for waiting whole suites only.
- [nit] scripts/test-suite.mjs:964 — The `suite:` line's seconds now exclude the slot wait; no requirement or design decision says so ("then run as it would have" is the nearest) and no test pins it.
- [nit] plugins/openspec/hooks/test-slots.mjs:103 ("A runner does not wait for its own caller") — ancestorPids leaves out pid 1 (design D-4) while the requirement says any ancestor process: a caller running as pid 1 in a container is not known and its nested run waits on it; the requirement does not state the exclusion.
- [nit] plugins/openspec/hooks/test-slots.mjs:152-157 ("A whole suite and a gate never run together") — A change's whole suite queued behind another suite records no suiteWaiting (it returns before the write), so when that suite ends a gate whose 15 s round comes first is admitted ahead of it; this follows design D-1 and the letter of "waits for the gates", but the delta does not say which of two waiters goes first here.
- [nit] openspec/changes/suite-lock-in-runner/evidence.md:53 — Evidence metadata is stale: it says proof/own-files.txt does not record the scratch DEVKIT_STATE_DIR, but the file's third header line records it (added in e3477b1d, the evidence commit).

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/specs/test-suite/spec.md, openspec/specs/delivery-train/spec.md (the departure's report folder, which the runner now reads as the train), and the change's deltas openspec/changes/suite-lock-in-runner/specs/{roadmap-conductor,test-suite}/spec.md

### Coverage
| Requirement | Status |
|-------------|--------|
| test-suite: The runner takes the machine's test slot itself | partial (direct gate cap of 2 unproved, F1) |
| test-suite: A checkout without the ledger module takes no slot | covered |
| test-suite: The runner waits for a taken slot and names its holder | covered |
| test-suite: A runner does not wait for its own caller | covered |
| test-suite: A whole run under its callers' gates takes the whole-suite slot | covered |
| test-suite: The runner gives its slot back | covered (one scenario proved in part, F3) |
| roadmap-conductor: One whole suite at a time on a machine, the train's first (modified) | covered (wording conflict, F2) |
| roadmap-conductor: The gates and the files at once are capped by the run file (modified) | partial (scenario "A third direct gate", F1) |
| roadmap-conductor: A typed test run takes the machine's slot outside a run (modified) | covered (one scenario proved in part, F4) |
| roadmap-conductor: A whole suite and a gate never run together | covered (F2, F7) |
| roadmap-conductor: No test run starts while the train's suite runs or waits | covered |
| roadmap-conductor: A direct start of the test runner counts gate slots | partial (implemented, unproved, F1) |
| roadmap-conductor: A nested test run runs under its caller's slot | covered |
| roadmap-conductor: The run's test command gives its slot back on a hang-up | covered |
| roadmap-conductor: A test slot taken more than two hours ago holds no slot (unchanged) | covered (the new waiting entry is judged alike, L-7) |
| test-suite: The runner writes a failure report only when asked; The whole-suite runs that guard the base run on real git (unchanged) | covered (not altered) |
| delivery-train: The departure hands each suite run a report folder (unchanged) | covered (read as the train's owner name) |

Both canonical scenario sets of the three modified requirements are kept; the sentences removed from them reappear in the added requirements. The one reversed scenario ("A plain suite run") is declared in the delta.

### Recorded decisions
ADR [suite-lock-in-runner] (accepted by the plan approval) amends ADR 0044 decision 13 and leaves ADR 0037's rejected global lock rejected; the change stays on that side (two gates still run together). No open decision is touched. No behaviour needs a new spec change.

### Scope
No behaviour of the diff is without a requirement or a design decision beyond F5. Documents (AC-6) and the test map carry no behaviour. Test results were read from proof/ and evidence.md; no test was run.

### Summary
- 8 findings (0 blocking, 2 important, 6 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6, F7, F8; fixed: none; refuted: none
