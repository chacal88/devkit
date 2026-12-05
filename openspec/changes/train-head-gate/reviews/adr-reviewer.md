Verdict: approved
Commit: 47b3d4495dcb9ac04259701444f3a2c4bb707f2e

## ADR review — train-head-gate

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:4159 — checkOne (devkit-reviews) calls tasksItem without trainHead, so the exclusion at line 689 does not apply in CI and a passing `train head` row naming `node scripts/test-suite.mjs --own-files` can stand for the change's own gate row of that command; this drifts from ADR 0036 decision 4 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0012 decision 4 (`docs/adr/0012-the-reviews-check-follows-the-change-script.md`), ADR [train-head-gate] decision 7 (`docs/adr/train-head-gate.md`) and the limit stated in specs/delivery-train/spec.md:33 and docs/openspec-flow.md (not blocking: the local loop still holds it before the pull request and boarding, and design D-14 leaves CI unchanged on purpose). Fix: have CI's ordinary gate matching skip train-head rows when the project declares the key, without demanding the row, with a test, or state the CI limit in the record, flow page and spec. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/core/agents/pr-verifier.md:40 (and the two CompozyOS copies of the agent) — The step is a new selective test run of minutes, and neither the new bullet nor the record says it takes the conducted run's test slot of ADR 0044 decision 13 (`docs/adr/0044-helper-conductor.md`); the bullet says to run it whole as one command and the command is `node train-head.mjs`, which the generic test-command sentence may not be read to cover. Fix: add one sentence saying that in a conducted run the whole step runs through `roadmap-loop.mjs test-run --kind gate`.
- [nit] docs/adr/train-head-gate.md:50-53 (decision 5) — The record says the row's staleness follows the evidence but omits the added rule that a failing row is set aside once the branch merged its base (design D-5 point 2 and the spec requirement), which sits next to the staleness rules of ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`). Fix: name the rule in the record or cite the spec requirement there.
- [nit] scripts/test-map.json:1417 — The key for train-head.mjs lists only git-seam, train-head-gate and train-head, so an edit of joinHead or dropHead, moved out of the train's build, no longer selects the delivery-train after, archives, depart and next tests that an edit of build() selected (ADR 0036 decisions 1 and 2, `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`; the train still catches it). Fix: add those files to the key's `files` list, leaving `direct` unchanged.
- [nit] docs/adr/train-head-gate.md:55-58 (decision 6) — Since e5f56ffa the `fix-train-head` brief and the ship-change row also have a red run merge the base, instead of a test-first fix, when the output shows the failure comes from what the base brought, while decision 6 of ADR [train-head-gate] (`docs/adr/train-head-gate.md`) gives the base merge only to a join conflict; the run is still verified again, so nothing is violated. Fix: add that case to decision 6 in one clause.

ADRs reviewed: ADR 0012 `docs/adr/0012-the-reviews-check-follows-the-change-script.md`, ADR 0022 `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`, ADR 0036 `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`, ADR 0038 `docs/adr/0038-fast-suite-own-files-by-content.md`, ADR 0044 `docs/adr/0044-helper-conductor.md`, ADR 0045 `docs/adr/0045-train-draft-boarding.md`, ADR [train-head-gate] `docs/adr/train-head-gate.md`; the other records of round 1 were not reopened (re-review scope).

### Conformance (re-review)

- F1: at HEAD, `checkOne` passes `trainHeadApart` from `ciTrainHeadApart`, which asks for no row and judges a refused value as no value; T16 covers it, and the spec delta, the flow page and the release note state the rule.
- ADR 0045, brought by the merge in 9b979b26: no conflict found with ADR [train-head-gate], both amending ADR 0022 decision 2. A draft or held change that still needs the row gets `verify` or `fix-train-head` first, and with a passing row keeps `draft-pr` or `rejoin-train` (J1 to J7). The train's build still joins through the shared helper.
- ADR 0022 header and notes and the `ADRs:` line of `openspec/config.yaml` keep both sides of the merge.
- ADR 0034: the change's record stays unnumbered and cited by slug, and its own diff against origin/main edits no manifest, changelog or pin; the evidence's `train head` row records the join numbering it 0046.
- ADR 0036: the own-files and direct gate parts have their own rows in `evidence.md`, and `release-merge.mjs` now selects `train-head.test.mjs` (see F4 for the remaining map gap).

No superseder is required, the project keeps no open-decisions log, and nothing out of the approved scope was found. This review ran no tests; it relies on the gate results recorded in the change's evidence and proof files.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 0 praise; open: F2, F3, F4, F5; fixed: F1; refuted: none
