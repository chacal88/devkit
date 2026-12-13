Verdict: rejected
Commit: 72a8281e8f2664f84cceb8f3b9a4bf823a63db81

## Coverage analysis — delivered-change-release-asked-again (round 1)

### Findings
- [important] plugins/openspec/skills/devkit/SKILL.md:113 — [6] No test reads the session's choice between detail.ownerCommand and detail.command, nor the later-acceptance sentence at line 157 (evidence.md says so for it): delete or invert 'only when this session recorded the current approval from the owner's own message' and every test stays green, so a delegated approval would be recorded 'Accepted by: the owner' (AC-7; only real runs R11, R12, R15 saw it) - write in: plugins/openspec/hooks/change-loop-compozy.test.mjs, reading section(skillText(), '## Loop', '## Owner gates') and the Owner gates section
- [nit] plugins/openspec/hooks/change-loop.mjs:2281 — [4] The delegate form with no or stale approval has no refusal test (the refusals test and lite T9 use only the owner form): narrow 'if (told === null)' to the owner and a delegate run on a stale approval exits 0 and appends 'Left proposed' lines, against the spec's 'either form exits 3' - write in: change-loop-compozy.test.mjs, two more rows of the 'AC-7 refusals' cases (--approved-by delegate with approval none and stale)
- [praise] plugins/openspec/hooks/guard-pr-merge.test.mjs (AC-1 parity) — The parity test runs the loop's collectState against the guard's releaseMergeProblem over delivered, note on head only and note on tip only; with the update-step row tests (N1-N6, no origin/main, tip-only negative) a merge-base-to-tip or removed-return break goes red
- [praise] plugins/openspec/hooks/change-loop-compozy.test.mjs (AC-7) — The accept-decisions tests assert record bytes and approval.md lines through the real CLI and next (delegate, idempotence, not offered again, new approval asks again, active/archived/numbered), and the CompozyOS run-step test pins the owner form
- [praise] plugins/core/skills/review-change/scripts/review-round.test.mjs (AC-6 the reader) — The header is read back with the real parseStageHeader of guard.mjs from both a Workflow-shaped reviewMd and consolidate text, so writer and reader cannot drift silently

In-scope surfaces: plugins/openspec hooks (change-loop, deliver-check, project-loop), plugins/openspec skills (devkit, ship-change), plugins/core (review-round script, review-change skill, commit-and-pr agent and its generated copies). Runner: node:test through scripts/test-suite.mjs.

Blocking gaps (8-10 without a plan): 0

No test was run in this stage (no test slot); the judgement comes from reading the tests and the proof files. Mutation runs by this reviewer: 0.

### Seams checked

- releaseDelivery delivered return to nextStep rows: caught by deliver-check-update-step 'AC-1 state', 'row N5', 'row N6', 'rows N1 to N4' and guard-pr-merge 'AC-1 parity'
- merge base against tip: caught by 'AC-1 state (negative)' tip-only and parity
- delivered state to setup row and delivery row: caught by deliver-check-merge-mode and delivery-row-release 'AC-1' tests (hand-built state a real producer emits)
- two-prs and slice not-ready sentences: caught by delivery-models-rows 'AC-3' and project-loop-documents 'AC-2', negatives included
- ship-change rows and commit-and-pr criteria source: caught by 'AC-3 rows' and 'AC-5' text tests
- leftProposed wiring (approval.md, leftProposedOf, facts, decide): caught by 'AC-7 loop' through next
- CompozyOS runStepCommand to ownerCommand: caught by change-loop-compozy-record 'AC-7 CompozyOS'
- review-md command and both skill texts: caught by the six 'AC-6' tests
- session choice of the accept-decisions form (devkit SKILL.md): gap, F1
- delegate form without a current approval: gap, F2

### Cross-process evidence

R1 to R15 in proof/real-runs.md cover the agent and session parts against a stub gh. The Workflow path of review-md has no real session run; evidence.md declares that limit, and the command itself is tested with a Workflow-shaped result.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 3 praise; open: F1, F2; fixed: none; refuted: none
