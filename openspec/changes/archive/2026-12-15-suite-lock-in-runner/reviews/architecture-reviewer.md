Verdict: approved
Commit: 3807ac2f784aa5343e3c067a23b4bc801450998d

## Architecture review — suite-lock-in-runner (round 2, e3477b1d..HEAD)

### Findings
- [important] scripts/test-suite.mjs:808 — friction: the runner and testRunCmd (plugins/openspec/hooks/roadmap-loop.mjs:2778) each composed the same slot protocol - why: each caller had to know almost all of the module and a protocol change had to be made twice (locality, leverage, cut not copy) - direction: let test-slots.mjs own one acquire step used by both callers · fixed in d2c327f5
- [important] plugins/openspec/hooks/train-head.mjs:323 — friction: the simulated train head runs the runner in <scratch>/head, so it records and waits under the holder name 'head', and this consumer was not listed among the callers whose behaviour changes - why: the wait line then names no change and is not among the lines --output keeps - direction: name the holder after the change (or state 'head' and the new wait as accepted) and list train-head among the affected callers · fixed in 9003e69c
- [nit] scripts/test-suite.mjs:803 — friction: the runner loads run-file.mjs, the conductor's run-file module, only to read DEFAULT_GATES - why: the ledger's default cap sits outside the ledger module, widening the runner's seam into conductor internals (design D-5 does name this import) - direction: a later change could let test-slots.mjs own the default cap and have run-file.mjs import it
- [nit] plugins/openspec/hooks/test-slots.mjs:124 — friction: the caller's gate entry dropped for a whole run is not recorded again when the inner suite ends, so another whole suite may start beside the rest of the caller's run - why: the ADR's Consequences did not say what holds after the inner run ends - direction: record this window in the ADR's Consequences or as a follow-up line · fixed in 9003e69c

Analyzed:

- Owners: the slot lifecycle (caller plan, skip under a caller, wait, give back once) now sits in `plugins/openspec/hooks/test-slots.mjs#slotHold`. `scripts/test-suite.mjs#machineSlot` and `roadmap-loop.mjs#testRunCmd` pass only their own owner and clone, gate cap, `sleep` and `env`. No non-test code outside the ledger module calls `waitForSlot`, `releaseSlots`, `callerPlan` or `ancestorPids`; `run-file.mjs` still only reads the ledger through `readSlots`.
- Parity of the cut: `testRunCmd` keeps its `env`, its optional `ctx.slotSleep` (an undefined value falls to `waitForSlot`'s default), its caps and its give-back on signals; the runner keeps the abort signal in `sleep`, the ledger-error path through `give`, and the release warning in its `finally`.
- Boundaries: no new module and no new import direction; the pack module imports nothing from the repository's script.
- Contracts: the revised plan and ADR scope the rule to the runs that take a slot, matching `testRunCmd`'s `slotted`, which the code did not change. The train head check is listed as an affected caller, its holder name `head` stated as accepted.
- Deletion tests: `slotHold` passes (inlining it would put the protocol back in both callers); `machineSlot` passes (keeps module loading and the owner rule out of `main`).
- ADR: the structural decision has its record, amended in this range; no other locked ADR is contradicted.

Outside the remit of this review and not judged: test bodies beyond the diff of `test-suite.test.mjs` (S-12, S-13), the recorded proof runs under `proof/`, and the other reviewers' verdict files. No test was run.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F3; fixed: F1, F2, F4; refuted: none
