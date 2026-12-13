Verdict: rejected
Commit: 8a738f52490fb429d405a287397af3f67c9bea2e

## Quality review — approval-words-cut (round 1)

### Findings
- [important] plugins/openspec/hooks/specs-strict.test.mjs:70 — A delta that RENAMEs a requirement and MODIFIEs it under the new name is skipped by `if (!target) continue`, so an over-long one passes this test and fails only after the archive (checked with openspec 2.0.0 in a scratch copy: `validate x --type change --strict` exit 0, `archive` applies it, `validate --specs --strict` exit 1 'Requirement text is very long'), which is the gap AC-5 closes. Fix: apply the delta's RENAMED FROM/TO pairs to the canonical copy before the MODIFIED blocks, with a renamed-and-over-limit test row.
- [nit] plugins/openspec/hooks/specs-strict.test.mjs:55 — The comment says the change's own `openspec validate --strict` refuses a name the canonical lacks, but openspec 2.0.0 exits 0 on it and only prints an INFO ('Archive would refuse this delta ... not found'). Fix: correct the comment, or fail the test on a MODIFIED name found neither in the canonical spec nor as a RENAMED target.
- [nit] plugins/openspec/hooks/specs-strict.test.mjs:27 — `requirementBlocks` toggles its own fence flag on any ``` line, so a `~~~` fence or a ``` line inside a four-backtick fence is misread, while `fenceBlocks` exported by deliver-check.mjs:666 already reads fences as CommonMark does; the plan's H-3 words the simpler rule, so reuse is optional.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3658 — The round-limit fix is one list in the deadlock row only, leaving `rejectedNow` to the `fix-review` row, and T7 pins each neighbouring case (below the limit, passed round, stale approvals, one authorized round) with its own assertion.
- [praise] plugins/openspec/hooks/change-loop-compozy-record.test.mjs:1011 — Mutation M5 survived the planned rows, and the change added the missing root-after-`file://`-host row and recorded why, instead of accepting the green run.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
