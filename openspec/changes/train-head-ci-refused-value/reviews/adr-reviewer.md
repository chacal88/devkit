Verdict: approved
Commit: d12eada4f26b289788539c045b63786fc473d639

## ADR review - train-head-ci-refused-value

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`, decisions 2 and 5, via 0046's amendment note). No open-decisions log touched.

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs `trainHeadRefusal` (about line 784) and `checkOne` (line 4290), with docs/openspec-flow.md "The simulated train head" - drifts from ADR 0046 (`docs/adr/0046-train-head-gate.md`) § Decision 1
  - What is wrong: decision 1 says a change that adds no ADR sees no new step, refusal or row. `trainHeadRefusal` fails item 1 on a refused value for every change on a devkit script with the train on, whether or not the branch adds an ADR. This matches the local checker, which already refuses before `addedAdrs` runs, so it is not a violation. But `decisions.md` calls the ADR silent on this, and decision 1 is arguably not silent.
  - Fix: add one sentence to `design.md` or `decisions.md` saying the refusal follows the local checker and applies to every change, so the reading of decision 1 is on record. No code change.
- [nit] decisions.md - the "no record needed" reasoning could cite ADR 0046 decision 1 next to "says nothing on how CI judges a refused value", so the reader sees it was checked.

No blocking findings. The change keeps decisions 4 to 7 as they are: the row, its staleness and the two layers are untouched. It makes CI agree with the existing local contract and adds no new stack, key or pattern. Nothing needs a superseder.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit)
