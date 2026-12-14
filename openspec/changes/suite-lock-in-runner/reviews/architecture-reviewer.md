Verdict: rejected
Commit: e3477b1d1554598d75124f3c41a87dbe6d29117c

## Architecture review — suite-lock-in-runner (origin/main...HEAD)

### Findings
- [important] scripts/test-suite.mjs:808 — friction: the runner and testRunCmd (plugins/openspec/hooks/roadmap-loop.mjs:2778) each compose the same slot protocol (readSlots + ancestorPids + callerPlan, skip if under, pass plan.drop as callers, release only if asked) - why: only the judgement lives in test-slots.mjs, so each caller must know almost all of the module and a change to the protocol must be made twice (locality, leverage, cut not copy) - direction: let test-slots.mjs own one acquire step that takes owner, kind, clone, caps and sleep and hands back the give-back, used by both callers
- [important] plugins/openspec/hooks/train-head.mjs:323 — friction: the simulated train head runs delivery.train_head (this repository's runner with --own-files) in <scratch>/head, so a direct start now records and waits under the holder name 'head', and this consumer is not in the proposal's list of callers whose behaviour changes - why: the wait lines other sessions see (basename of the checkout, scripts/test-suite.mjs:814) then name no change, against the rule's purpose of naming the holder, and its own wait line is not among the lines --output keeps - direction: give that run a holder name that identifies the change (or state 'head' and the new wait as accepted) and list train-head among the affected callers
- [nit] scripts/test-suite.mjs:804 — friction: the runner loads run-file.mjs, the conductor's run-file module, only to read DEFAULT_GATES - why: the ledger's default cap sits outside the ledger module, widening the runner's seam into conductor internals that the ADR's alternatives table says a direct start avoids loading (design D-5 does name this import) - direction: a later change could let test-slots.mjs own the default cap and have run-file.mjs import it
- [nit] plugins/openspec/hooks/test-slots.mjs:124 — friction: the caller's gate entry dropped for a whole run is not recorded again when the inner suite ends, so the rest of that gate's command (or the outer runner's files, when a test file starts a whole inner run) runs with no entry and another whole suite may start beside it - why: ADR decision 3 decides the drop, but its Consequences do not say what holds after the inner run ends, while decision 2 says the two never overlap - direction: record this window in the ADR's Consequences or as a follow-up line

Analyzed:

- Owners: the machine's test capacity stays with `plugins/openspec/hooks/test-slots.mjs` (rule, waiting entry, caller detection); no second lock file and no new module. The runner and `test-run` are its two acquiring callers (F1).
- Boundaries: `scripts/test-suite.mjs` loads pack hook modules by the path precedent `selectOwn` already used; no hook imports the repository's script. A checkout without `deliver-check.mjs` takes no slot, as ADR decision 1 states (F3 on the `run-file.mjs` import).
- Contract consumers enumerated: ledger readers (`run-file.mjs#trainAtWorkOf`, unaffected by `suiteWaiting`; installed older packs, stated in the ADR); callers of the runner (`train-loop.mjs#runSuite`, takes the slot as `@train`; `train-head.mjs`, F2; `delivery.live` through `live-check`; `test-run`); readers of the new output (`train-head.mjs` keeps the ledger-error line in its `tail`, and no `devkit-test:` line matches its `KEPT_LINE`).
- Deletion tests: `callerPlan` passes (one rule for two callers); `ancestorPids` passes (hides the process-table walk); `hookModules` passes (two callers in the runner); `machineSlot` passes (keeps the slot lifecycle out of `main`).
- ADR: the structural decision has one (`docs/adr/suite-lock-in-runner.md`); no locked ADR is contradicted without the stated amendment.

Outside the remit of this review and not judged: test bodies (only the two small test diffs were seen) and the recorded proof runs. No test was run.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
