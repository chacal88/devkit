Verdict: approved
Commit: 6b924a9a57fc74467fb0d3e80163675fc22538c4

## ADR review — suite-slot-outside-a-run

### Findings
- [nit] CONTRIBUTING.md:66 — The sentence said an inner whole-suite call "waits for ever" on the slot its outer call holds, but a slot older than two hours is dropped (SLOT_MAX_AGE_MS in test-slots.mjs), so the inner call takes it then; not an ADR violation. Fix: say it waits until the outer slot is two hours old. · fixed in 709adc1e0c4c9088975353655b0e0b27b42dafc2

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`).

### Re-review scope
- Range `c5860dfdafcb279e8875cd29d3258d10518a3ec6..HEAD`: the fix commit 709adc1e, the plan re-approval, the merge of `origin/main` (fa8008fd, merged by 4deee7d1), the merge check, the gate after the merge and the revised `evidence.md`.
- The merge changes nothing this review rested on: it brings no change under `docs/adr/`, `testRunCmd` is the same text as at 615a6b48, `test-slots.mjs` differs from the base only in its header comment, and the capacity paragraph of `docs/openspec-flow.md` differs from the base only by this change.

### Conformance
- ADR 0044 decision 13: the typed call uses the same ledger and admission rules, so one whole suite at a time and the train first still hold among callers that take a slot. The change adds to that decision and contradicts none of it.
- ADR 0037: the rejected global lock is not taken; the typed call is opt-in and a plain run takes no lock.
- ADR 0026: `scripts/test-suite.mjs` is not edited.
- ADR 0034: `release.md` carries the release; no manifest, changelog or ADR number is in the diff.
- ADR 0052: the edit of `tasks.md` was followed by a new approval with a new plan digest (`sha256:170e6c4fda44`); the release note hash is unchanged.

### Considered, not findings
- `approval.md` records owner's words that stop at "corrected to the 2 h", and they are a coordinator-delegated approval; the review cannot verify either from the files, so it is left to the owner and the delivery check.
- `evidence.md` says `proof/greps.txt` was taken at cd8d6695, while the file's own inner header says its two reworded checks ran at d57cee46; no ADR is involved.
- `python3 scripts/check.py` printed `all checks passed` at the reviewed commit. No test was run by this review; the proof files under `proof/` were read, and all six now start with a command and HEAD header line.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: none; fixed: F1; refuted: none
