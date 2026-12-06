Verdict: approved
Commit: 1d9e2d248c3eb6427021b51227c30e18510c78b7

## Coverage analysis — suite-tmpdir-symlink (d6be9451..1d9e2d24)

### Findings
- [nit] plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs:746 — [3] No gate goes red if `realpathSync(t.file)` is reverted to `t.file`: `scripts/test-suite.mjs` gives each file a resolved TMPDIR and, per tasks.md, the Linux CI has no `/var` link, so only a lone `node --test` under a symlinked TMPDIR would show it; a guard case building its own link would go in this file (node:test, `tmpFolder`), and requirements.md puts it out of scope (retro follow-up, not owed by this change).
- [praise] openspec/changes/suite-tmpdir-symlink/proof/before-symlinked.txt:186-210 — The bug is reproduced literally: at 1355d22b under `TMPDIR=/var/tmp/devkit-suite` the case is red (165 tests, 164 pass, 1 fail, `/private/var` actual against `/var` expected), and at da11c887 it is green alone and in the whole file (165/165) under both TMPDIRs (proof/verify-lone-case.txt, proof/verify-whole-file-*.txt).
- [praise] plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs:746 — The assertion is not weakened: it is still an exact deepEqual of spent, cap and file, the expected path is derived from the fixture's own file and not from the loop's output, so a wrong file (for example openspec/config.yaml) or an unresolved root under a symlinked TMPDIR would turn it red.

In-scope surfaces: `plugins/openspec` (one test file, `change-loop-remote-state-budget.test.mjs`); the change folder holds documents and proofs only.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0; no test or suite run by this review, the results are read from evidence.md and proof/):

- `locate` resolved root (`change-loop.mjs:1608-1613`) -> `budgetOf` file (`change-loop.mjs:157-158`) -> `params.file` of the `waiting-budget` end (`change-loop.mjs:1347`): caught by `change-budget AC-1 next at the cap prints the run line and the end line and exits 1`, the exact deepEqual at line 746.
- The same file's other readers of that path: `change-budget AC-2 the reply says ...` (lines 749-759) compares the reply with the action's own `params.file` and an `endsWith` suffix, so the prefix does not affect it; the `budgetOf` unit cases (around lines 536-551) call it with the unresolved dir directly. The whole-file runs under both TMPDIRs show no other case failing.
- No product behaviour added or changed: `proof/no-product-change.txt` and the diff list only the test file under `plugins/` and `scripts/`.

Selective gate as recorded: `proof/verify-gate-own-files.txt` at da11c887 selects 5 files, `suite: 5 files, 515 tests, 515 pass, 0 fail, 48.1s, concurrency 10`. The whole suite is left to the train.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
