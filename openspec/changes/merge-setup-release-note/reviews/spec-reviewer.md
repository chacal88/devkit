Verdict: approved
Commit: fd358cef43208f259078d53f5c1143aa355c18d0

## Spec review — merge-setup-release-note

### Findings
- [nit] openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md (ADDED requirement "A change with a release note assigns its release when only the base holds the reviews workflow") — The requirement lists "nothing is uncommitted" as a condition, but the code (deliver-check.mjs, the merge setup row) holds only for the change folder and for files outside openspec/, so an uncommitted openspec/ file of another folder still gets assign-release; the proposal and docs/openspec-flow.md row N5 state the narrower rule, and neither delta requirement says what that case gets (scenario "An uncommitted file outside the change folder" speaks of files outside openspec/ only).
- [nit] openspec/changes/merge-setup-release-note/tasks.md task 1.11 — Task 1.11 names proof/check-py.txt for the gate's output line, but the file committed and cited by evidence.md is proof/check.txt.

In-scope specs: openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md, openspec/specs/change-delivery/spec.md, openspec/specs/change-coordination/spec.md (the delivery row and the session step of `assign-release`). Recorded decision checked: docs/adr/0034-release-at-merge.md decision 1. The canonical specs were read by the requirement blocks that touch the merge setup row, the release steps and the delivery row, not the whole files. No test was run; the recorded proof under `proof/` was read.

### Coverage
| Requirement | Status |
|-------------|--------|
| ADDED: A change with a release note assigns its release when only the base holds the reviews workflow (4 scenarios) | covered (T1, T5, T6, real run cases 1 and 4) |
| ADDED: A change's held release keeps the merge setup stop (4 scenarios) | covered (T2, T4, T6, real run case 2) |
| MODIFIED: A reviews workflow committed only on the base updates the branch | covered (no-note path and archive call unchanged; T5) |
| MODIFIED: The merge setup stop names the base merge when the base alone holds the workflow | covered (T2, T3, T7, real run case 3) |
| The base's workflow is read locally and only for the workflow fact | covered (merge-setup.mjs not edited) |
| The delivery checker waits for pending checks while merge mode is not set up | covered (watch target unchanged, still only at `stop-merge-setup`) |
| With no train the release is assigned by one step before the merge / The release step merges the base and commits only release lines | covered (same step builder as rows N5 and N6; the release step is not edited) |
| The refusal markers are read with the three downloaded files alone (no new import) | covered |
| change-coordination: the release assignment is a session step; the delivery row classifies a noted change's conflict | covered (existing override applies to the step; delivery-row.mjs not edited) |

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
