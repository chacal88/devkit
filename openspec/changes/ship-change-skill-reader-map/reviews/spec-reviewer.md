Verdict: approved
Commit: 19e8e498a5106c422ec9c7df36be7c97d5933e36

## Spec review — ship-change-skill-reader-map (round 2)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs (INLINE_ROOT_JOIN, liveDocumentReads); requirements.md AC-2 and AC-4 — Partial coverage of AC-2: static reads outside H-3's forms were not seen and were not among the stated limits (the `repoFile` read of ADR 0048 in refused-commit.test.mjs, a folder constant, '../../..' as one segment, new URL); now the reader on an inline join is read and the other static forms are stated in the guard's comment and in proposal.md. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs (EXPORTED_HELPER, comment above skillHelpers); AC-1 and AC-4 — A helper exported by a later `export { name }` list or by `export default` was not found and the stated limits named only the re-export; both forms are now stated as limits in the comment and in proposal.md. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc

In-scope specs: openspec/changes/ship-change-skill-reader-map/requirements.md (AC-1 to AC-4; the change sets `skip_specs: true`), openspec/specs/test-suite/spec.md (read end to end; no requirement of it changes or is affected). ADR cross-check: ADR 0036 decision 1 (the committed map), on the side of the map's data; ADR 0044 Review trigger, which proposal.md now acknowledges and tasks.md sends to the retro.

### Coverage

| Requirement | Status |
|-------------|--------|
| AC-1: a caller of an exported skill helper, direct or through another, missing from the key fails; a new helper is found with no test edit | covered |
| AC-2: a suite test outside the split families that reads a live document and is missing from its key fails, naming test and key | covered, within the limits now stated |
| AC-3: every reader AC-2 finds is in its key; green on the tree | covered |
| AC-4: the limit on run-time-built reads is stated in the new comment and in proposal.md | covered |
| test-suite spec: all requirements | unaffected (no runner behaviour changes) |

### Checks made

- Scope of this round: the two findings of round 1 and the lines the branch changed since 747adca9; the merge of main in that range is not this change's.
- No test file or suite was run. The guard block's functions were extracted to a scratch folder and run read-only over the tree: `liveKeyProblems` returns no problem; `openspec/config.yaml` has 18 readers, 11 of them outside `delivery.live`; 19 ADR files are read; `refused-commit.test.mjs` is found as a reader of `docs/adr/0048-push-after-refused-commit.md`. These match the counts of tasks.md and proposal.md.
- No scope creep: the code added since round 1 (the reader on an inline join and the new test rows) derives from AC-1, AC-2 and AC-4 and is written in tasks.md section 3; the files changed outside the change folder are still the four the plan names.
- The gate results are the recorded ones (evidence gate at 013ee277: 580 of 580; `scripts/check.py` passed).

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: none; fixed: F1, F2; refuted: none
