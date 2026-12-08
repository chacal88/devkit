Verdict: approved
Commit: b2b7113fbc8c1a7dc4be714d9e43c31c0e445397

## Quality review — train-record-failures-first (round 1)

### Findings
- [nit] plugins/openspec/hooks/train-loop.mjs:83 — PASS_LINE hardcodes the runner's `pass <seconds>s ` shape; the runner builds it in scripts/test-suite.mjs:762 (`${status} ${seconds.toFixed(1)}s ${file}`), so a format change there silently stops the filter. The comment names the source and T-1..T-6 pin the shape, which is enough; a shared constant is optional.
- [praise] plugins/openspec/hooks/train-loop.mjs:84 — the filter runs before `slice(-FAILURE_LINES)`, the single `tailOf` caller is `runSuite` (:95), so the record section, the failure field and the `depart --update` reply all get the same tail. The change stays inside scope (boardedSet, budgets, renderDetails, train-head untouched).
- [praise] plugins/openspec/hooks/delivery-train-depart-failures.test.mjs:452+ — negatives are covered one per guard (word `pass` elsewhere, `pass 1.0s` without file, LEFT stays, 79-pass-line window count, no-pass-line unchanged, update path), and 5 of them were red at base as planned.

### Summary
- 3 findings (0 blocking, 0 important, 1 nit) + 2 praise
- Justification: the regex matches the runner's real output (`toFixed(1)` seconds, one space, file), the filter order matches the spec delta scenarios and the docs sentence, and only `runSuite` consumes the tail. The tasks and evidence AC-1..AC-4 each carry a real-run output and the red-at-base proof. Suite results were taken as given (not re-run, as instructed).
