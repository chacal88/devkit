Verdict: approved
Commit: 92feff2e507c2ffa9128924cd0a8adacc28e0f72

## Quality review — guard-bash-dispatch-rejection-message (round 1)

### Findings
- [praise] plugins/openspec/hooks/guard.mjs:2489 — Promise.resolve().then(() => guardBash(...)) makes one catch cover both the synchronous throw and the rejection; refusals (exit 2 via block) are untouched.
- [praise] proof/red.txt, proof/green.txt, proof/mutation-no-catch.txt — Red before the fix, green after, red again with the catch removed; the refusal test stays green throughout, as an existing-behaviour pin should.
- [nit] plugins/openspec/hooks/guard.mjs:2492 — Exit 1 is a non-blocking hook error for the host, so a guard crash fails open; same as the old Node crash and declared a non-goal, but worth a follow-up decision (exit 2).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
