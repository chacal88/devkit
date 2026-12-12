Verdict: approved
Commit: 8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7

## Spec review — merge-setup-release-note

### Findings
- [nit] openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md (ADDED requirement "A change with a release note assigns its release when only the base holds the reviews workflow") — The requirement listed "nothing is uncommitted" as a condition, while the code holds only for the change folder and for files outside openspec/; it now says "with the change folder committed", with a separate scenario for a file outside openspec/. · fixed in bc856e3eb07ace3e7681c41896198db93195c3d5
- [nit] openspec/changes/merge-setup-release-note/tasks.md task 1.11 — Task 1.11 names proof/check-py.txt for the gate's output line, but the committed file is proof/check.txt (task 2.7 and the current evidence.md name proof/check-2.txt, which exists).
- [nit] openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md (ADDED requirement 1) and plugins/openspec/hooks/deliver-check.mjs (byRelease) — The requirement says a noted change passes the setup row when its PR is open without a conflict and no release row blocks, but byRelease also keeps the stop when item 5 is blocked for another reason (an open PR whose head is not in local history), a case no requirement or scenario of the delta names.

In-scope specs: openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md, openspec/specs/change-delivery/spec.md, openspec/specs/change-coordination/spec.md (the release-note conflict requirements, "From the fetched base a release-note change's step is the release step" and the session step of `assign-release`). The canonical specs were read by the requirement blocks that touch the merge setup row, the release steps and the delivery row, not the whole files.

Round 2 scope: my two earlier findings and this change's own edits since fd358cef (the revised plan, `nextStep`, `docs/openspec-flow.md`, the tests and the new proof files). The other changes brought by the merges of origin/main were not reviewed. No test was run; the recorded proof was read.

Recorded decision: docs/adr/0034-release-at-merge.md decision 1 words `assign-release` as the last step before `enable-auto-merge`. The revised plan quotes that sentence and states where the step now sits (tasks.md D-10, evidence.md): the place of row N5, after the work, verification and reviews, with row N6 still assigning last. Judging whether that conforms is the ADR reviewer's remit; from the spec side the delta states the place explicitly, so nothing is assumed silently.

### Coverage
| Requirement | Status |
|-------------|--------|
| ADDED: A change with a release note assigns its release when only the base holds the reviews workflow (8 scenarios) | covered (T1, T5, T6, T8, T9, T10, real run R-2 cases 1, 4 and 5) |
| ADDED: A change's held release keeps the merge setup stop (3 scenarios) | covered (T4, T6, real run R-2 case 2) |
| MODIFIED: A reviews workflow committed only on the base updates the branch (3 scenarios) | covered (the lines for a change with no note and the archive call are as on main; T5) |
| MODIFIED: The merge setup stop names the base merge when the base alone holds the workflow (4 scenarios) | covered (T2, T3, T7, real run R-2 case 3) |
| The base's workflow is read locally and only for the workflow fact | covered (merge-setup.mjs not edited) |
| The delivery checker waits for pending checks while merge mode is not set up | covered (still only at `stop-merge-setup`; a noted change that goes on gets `assign-release`, never a wait) |
| With no train the release is assigned by one step before the merge / The release step merges the base and commits only release lines | covered (same step builder as rows N5 and N6; the release step is not edited; T10 runs its command) |
| The refusal markers are read with the three downloaded files alone | covered (no new import) |
| change-coordination: the release assignment is a session step; from the fetched base the noted change's step is the release step | covered (the step keeps its name and fields; delivery-row.mjs not edited) |

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 0 praise; open: F2, F3; fixed: F1; refuted: none
