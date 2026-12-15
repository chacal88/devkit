# Review: suite-lock-in-runner, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | e3477b1 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | e3477b1 |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | e3477b1 |
| test-coverage-reviewer | rejected | 2 | 0 | 2 | 0 | e3477b1 |
| architecture-reviewer | rejected | 0 | 2 | 2 | 0 | e3477b1 |

Consensus: FAIL (round 1/2)

## Open findings
- spec-reviewer — [important] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md ("A direct start of the test runner counts gate slots"; scenario "A third direct gate"); scripts/test-suite.mjs:814 — Partial coverage: the runner passes DEFAULT_GATES, but no test and no real run holds two gates and starts the runner directly on a named file, so scenarios "A third direct gate" and "A direct run with both gate slots taken" (and the "2 gate slots" SHALL of test-suite's "The runner takes the machine's test slot itself") are unproved: a runner passing another cap would pass S-1 to S-11.
- spec-reviewer — [important] openspec/changes/suite-lock-in-runner/specs/roadmap-conductor/spec.md ("One whole suite at a time on a machine, the train's first", "A whole suite and a gate never run together" vs scenario "A change… — Spec ambiguity resolved silently: the two requirements say never two whole suites and never a whole suite beside a gate, conducted or not, through the run's test command or direct, while the same delta lets `test-run --change`/`--train` outside a conducted run start beside a held whole suite with no slot when the command is not devkit's runner (any other project); the human decides whether to scope the SHALLs (to the runner and slotted calls) or slot those calls.
- code-quality-reviewer — [important] scripts/test-suite.mjs:814 — The direct runner's 2-gate cap (gates: runFile.DEFAULT_GATES) has no test and no real run: the declared scenarios 'A third direct gate' and 'A direct run with both gate slots taken' are unproven, since no runner test or R-n waits on 'waiting for a gate slot (2 of 2 in flight)' and a larger or undefined cap would pass every S-n; fix: add a test-suite.test.mjs case with two sibling gate holders and a named-file run that waits with that line and starts after one release.
- test-coverage-reviewer — [blocking] scripts/test-suite.mjs:952 — [8] No test catches an --own-files selection taking the whole-suite slot: drop `!options.ownFiles &&` and every change gate becomes exclusive, yet S-2 prints the same `waiting for a whole-suite slot (w)` line under its held suite and no other test or real run observes the slot kind of an --own-files selection; write in plugins/openspec/hooks/test-suite.test.mjs (suite-lock-in-runner section): with one gate held by holder(), an --own-files and an --own-files --direct run that select a file start at once with no devkit-test: line and the ledger seen inside holds two gates.
- test-coverage-reviewer — [blocking] scripts/test-suite.mjs:814 — [8] No test or real run holds two gates and starts the runner directly: with `gates` omitted or raised (not runFile.DEFAULT_GATES) a third selective run starts beside two gates and the suite stays green (S-3 waits behind the suiteWaiting entry, R-9 (a) too), so the delta scenarios `A third direct gate` and `A direct run with both gate slots taken` are unverified; write in test-suite.test.mjs: one holder() gate and a named-file run starts at once, two holder() gates and it prints `devkit-test: waiting for a gate slot (2 of 2 in flight)` and starts after one release.
- architecture-reviewer — [important] scripts/test-suite.mjs:808 — friction: the runner and testRunCmd (plugins/openspec/hooks/roadmap-loop.mjs:2778) each compose the same slot protocol (readSlots + ancestorPids + callerPlan, skip if under, pass plan.drop as callers, release only if asked) - why: only the judgement lives in test-slots.mjs, so each caller must know almost all of the module and a change to the protocol must be made twice (locality, leverage, cut not copy) - direction: let test-slots.mjs own one acquire step that takes owner, kind, clone, caps and sleep and hands back the give-back, used by both callers
- architecture-reviewer — [important] plugins/openspec/hooks/train-head.mjs:323 — friction: the simulated train head runs delivery.train_head (this repository's runner with --own-files) in <scratch>/head, so a direct start now records and waits under the holder name 'head', and this consumer is not in the proposal's list of callers whose behaviour changes - why: the wait lines other sessions see (basename of the checkout, scripts/test-suite.mjs:814) then name no change, against the rule's purpose of naming the holder, and its own wait line is not among the lines --output keeps - direction: give that run a holder name that identifies the change (or state 'head' and the new wait as accepted) and list train-head among the affected callers

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: suite-lock-in-runner, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 1 | 0 | 1 | 0 | 3807ac2 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 3807ac2 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 3807ac2 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 3807ac2 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 3807ac2 |

Consensus: FAIL (round 2/2)

## Open findings
- adr-reviewer — [blocking] openspec/changes/suite-lock-in-runner/evidence.md:17 (Gates table, `train head` row) — Violates ADR 0046 (`docs/adr/0046-train-head-gate.md`), decisions 4 and 5: the passing train head row is from branch 91d339b, the product commit d2c327f5 (runner, ledger, test-run, tests) made it stale, and the redone evidence carries it forward unrun (its notes say so) although the delivery checker still accepts it; fix: run train-head.mjs again on the current head and replace proof/train-head.txt and the row before the pull request.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: suite-lock-in-runner, round 3

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 13ca679 |

Consensus: PASS (round 3/3)

Owner's words for round 3: "`Autorizo`"

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.

