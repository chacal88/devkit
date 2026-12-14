Verdict: rejected
Commit: e3477b1d1554598d75124f3c41a87dbe6d29117c

## Quality review — suite-lock-in-runner (round 1)

### Findings
- [important] scripts/test-suite.mjs:814 — The direct runner's 2-gate cap (gates: runFile.DEFAULT_GATES) has no test and no real run: the declared scenarios 'A third direct gate' and 'A direct run with both gate slots taken' are unproven, since no runner test or R-n waits on 'waiting for a gate slot (2 of 2 in flight)' and a larger or undefined cap would pass every S-n; fix: add a test-suite.test.mjs case with two sibling gate holders and a named-file run that waits with that line and starts after one release.
- [nit] plugins/openspec/hooks/test-slots.mjs:94 — processTable runs ps with execFileSync and no timeout, so a hung ps blocks the runner and test-run with their signal handlers unable to run; fix: pass a timeout as the existing ps call of roadmap-loop.mjs does (timeout: 2000), the throw already giving an empty ancestor set.
- [nit] plugins/openspec/hooks/test-slots.mjs:123 — A whole run under a caller's gate removes that gate and never restores it, so whatever the caller's command does after the inner run ends holds no slot and a whole suite can start beside it; ADR decision 3 decides the drop but its Consequences do not state this window; fix: record it as a follow-up or a documented limit.
- [nit] CONTRIBUTING.md:66 — The paragraph still opens by telling a session to run the whole suite through test-run --kind suite and then says the runner takes the slot itself and needs no test-run; fix: lead with the plain runner and keep test-run for other commands.
- [nit] openspec/changes/suite-lock-in-runner/evidence.md:53 — The note says proof/own-files.txt does not state the scratch DEVKIT_STATE_DIR, but its third line does: e3477b1d added that line by hand in the same commit as the note; it understates the proof and changes no result; fix: drop that clause and say the header line was added after the run.
- [nit] scripts/test-suite.mjs:953 — machineSlot is outside the try that names slot errors and now runs for whole and named-file runs too, so a checkout whose deliver-check.mjs, change-loop.mjs, run-file.mjs or test-slots.mjs does not load (a change mid-edit) runs no test and ends with a raw stack; fix: catch it and print one devkit-test: line naming the module that failed to load.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:3332 — Held slots belong to a sibling process, never to the test's own pid (an ancestor of the run), and S-9 asserts both that a parent's slot is used and that a sibling's is waited on, so the caller detection cannot pass for the wrong reason.

### Context and task check
- The diff matches the proposal: the eleven files of design.md outside the change folder and the ADR; test-map.json gains the two runner test files under test-slots.mjs.
- No file outside openspec/ differs between the evidence gate's commit 92cda273 and HEAD.
- The one test removed on each side (a gate beside a whole suite; a plain run takes no slot) pins the rule this change reverses, and new tests assert the reverse.

### Architecture
- The rule stays in its owner, test-slots.mjs, shared by test-run and the runner; no second lock file.
- ADR suite-lock-in-runner amends ADR 0044 decision 13 and stays on its stated side of ADR 0037 (two gates still run together). No locked decision is contradicted.
- Ledger readers: an added suiteWaiting key with no version change; an older pack drops it on write, which release.md and the ADR state.

### Line-by-line
- Checked the wait order in tryTakeSlot for deadlocks between a waiting whole suite, the train and nested callers: none found with a readable process tree.
- Signal paths: the abort ends a wait at once, the kill timer is unref'd, and a run releases only when it asked for its own slot.
- Reuse: no existing process-tree helper; the only other ps call reads one process's command.

### Acceptance
- AC-1 to AC-8 each have real output in proof/real-run.txt, proof/own-files.txt (88 files, 5972 pass) and proof/train-head.txt, or a grep in proof/greps.txt. No test was run by this review.
- The direct runner's gate cap is a spec scenario outside the AC list and has no demonstration (F1).

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
