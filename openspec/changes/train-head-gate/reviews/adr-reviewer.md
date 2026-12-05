Verdict: rejected
Commit: d3a50cfd4307b329389faa0d15d0b7f48b9529fa

## ADR review — train-head-gate

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:4159 — checkOne (devkit-reviews) calls tasksItem without trainHead, so the exclusion at line 689 does not apply in CI and a passing `train head` row naming `node scripts/test-suite.mjs --own-files` can stand for the change's own gate row of that command; this drifts from ADR 0036 decision 4 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0012 decision 4 (`docs/adr/0012-the-reviews-check-follows-the-change-script.md`), ADR [train-head-gate] decision 7 (`docs/adr/train-head-gate.md`) and the limit stated in specs/delivery-train/spec.md:33 and docs/openspec-flow.md (not blocking: the local loop still holds it before the pull request and boarding, and design D-14 leaves CI unchanged on purpose). Fix: have CI's ordinary gate matching skip train-head rows when the project declares the key, without demanding the row, with a test, or state the CI limit in the record, flow page and spec.
- [nit] plugins/core/agents/pr-verifier.md:40 (and the two CompozyOS copies of the agent) — The step is a new selective test run of minutes, and neither the new bullet nor the record says it takes the conducted run's test slot of ADR 0044 decision 13 (`docs/adr/0044-helper-conductor.md`); the bullet says to run it whole as one command and the command is `node train-head.mjs`, which the generic test-command sentence may not be read to cover. Fix: add one sentence saying that in a conducted run the whole step runs through `roadmap-loop.mjs test-run --kind gate`.
- [nit] docs/adr/train-head-gate.md:50-53 (decision 5) — The record says the row's staleness follows the evidence but omits the added rule that a failing row is set aside once the branch merged its base (design D-5 point 2 and the spec requirement), which sits next to the staleness rules of ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`). Fix: name the rule in the record or cite the spec requirement there.
- [nit] scripts/test-map.json:1415 — The new key for train-head.mjs lists only git-seam, train-head-gate and train-head, so an edit of joinHead or dropHead, moved out of the train's build, no longer selects the delivery-train after, archives, depart and next tests that an edit of build() selected (ADR 0036 decisions 1 and 2, `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`; the train still catches it). Fix: add those files to the key's `files` list, leaving `direct` unchanged.

ADRs reviewed: ADR 0012 `docs/adr/0012-the-reviews-check-follows-the-change-script.md`, ADR 0016 `docs/adr/0016-stage-roles-write-their-own-files.md`, ADR 0018 `docs/adr/0018-the-delivery-model-is-chosen-per-project.md`, ADR 0022 `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`, ADR 0024 `docs/adr/0024-compozy-runs-the-short-loop.md`, ADR 0025 `docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`, ADR 0032 `docs/adr/0032-the-loop-declares-the-decisions-outside-the-stage-gates.md`, ADR 0034 `docs/adr/0034-release-at-merge.md`, ADR 0036 `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`, ADR 0037 `docs/adr/0037-fast-suite.md`, ADR 0038 `docs/adr/0038-fast-suite-own-files-by-content.md`, ADR 0040 `docs/adr/0040-round-29-link-and-criteria-fixes.md`, ADR 0041 `docs/adr/0041-git-seam-tests.md`, ADR 0043 `docs/adr/0043-compozy-driver-gaps.md`, ADR 0044 `docs/adr/0044-helper-conductor.md`, ADR [train-head-gate] `docs/adr/train-head-gate.md`

### Conformance

- ADR 0022: amended with a header line and a dated note; the train stays opt-in and its build behaviour and messages are kept through the shared join.
- ADR 0034 and ADR 0040: the change's record is unnumbered and cited by slug, listed in decisions.md and openspec/config.yaml; no manifest, changelog or pin edits; the simulated head numbered it 0045 in the proof.
- ADR 0041: git runs through the seam (the shell run of the declared command is not git); the join tests run on real git and the gate tests on the fake.
- ADR 0036 and ADR 0037: the new files are mapped, the direct entries and their pins are updated, and each gate part has its own evidence row (see F1 and F4).
- ADR 0025 and ADR 0038: own-files staleness is unchanged (see F3).
- ADR 0032: the new fix-train-head step is declared in the loop's tables, the ship-change skill and the brief.
- ADR 0016, ADR 0018, ADR 0024 and ADR 0043: the verifier writes only its own files, the delivery model choice is unchanged, and the CompozyOS agent copies match.

No superseder is required, the project keeps no open-decisions log, and nothing out of the approved scope was found. This review ran no tests; it relies on the gate results recorded in the change's evidence and proof files.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
