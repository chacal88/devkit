Verdict: approved
Commit: c32bb16a98a1d9c8122f17f9bdde553ef26d17f2

## Security audit — train-pr-guard-several-changes (round 1)

### Findings
- [nit] plugins/openspec/hooks/guard.mjs:1096-1105 — The promise from judgeTrainHeads is not awaited or caught by the dispatch; an unexpected throw (outside the guarded gitRead and import) would be an unhandled rejection, exit 1, which a hook treats as non-blocking. No current trigger found: parseTrainRecord is total over strings and n is digits only.

Triaged scope: high: plugins/openspec/hooks/guard.mjs (pull request guard, a gate). Low: tests and change docs.

Categories walked: injection, authn/authz, exposure, crypto, secret, config.

Injection: n comes from /^train\/\d+$/, so it is digits only; gitRead is called with an argv array (no shell); the import path is a fixed literal. Authz: a head with a live claim or in a tick keeps its old refusal; only the no-claim, no-tick case is judged by the record, and each failure path (no record, unreadable, wrong n, import failure) refuses with exit 2 (fail-closed). The guard is a workflow gate for agents, not a trust boundary against the repo owner, so a record created on a local branch is not an exploit. Exposure: refusal text carries only a branch name and an error message.

Discarded false positives: authz — skipping prViolation for a train head with a valid record is the intended design (D-39); config — no fail-open default added, import failure refuses.

No exploitable finding.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
