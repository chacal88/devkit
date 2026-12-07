Verdict: approved
Commit: 9bec0395d601ffbc23bc0171a2031ed129f622eb

## Spec review — refused-marker-unwritable

### Findings
- [nit] plugins/openspec/skills/ship-change/SKILL.md:116; docs/openspec-flow.md Attribution paragraph — Doc edits derive from plan task 2.4 (H-3), not from a spec requirement; they are consistent with the spec, so only a documentation-target note.

In-scope specs: openspec/changes/refused-marker-unwritable/specs/change-delivery/spec.md, openspec/changes/refused-marker-unwritable/specs/commit-attribution/spec.md (baselines openspec/specs/change-delivery, openspec/specs/commit-attribution), docs/adr/0048-push-after-refused-commit.md.

### Coverage
| Requirement | Status |
|---|---|
| A commit the commit agent refused holds the delivery checker (modified: both folders) | covered |
| The refusal markers are read with the three downloaded files alone | covered |
| A refusal marker in the working tree holds as the shared one does (added) | covered |
| A refusal after the commit leaves a marker the loop reads (modified: fallback write, marker not written only when both fail) | covered |
| The commit agent never stages a refusal marker (added) | covered |

AC-1 to AC-6 map to implemented code (refusalMarkers/refusedCommits reading both folders, deduped with common dir winning; agent Method steps 1-3), tests in refused-commit.test.mjs and real runs R1-R4 in evidence.md. No scope creep found; ADR 0048 amended as the owner decided. Note: the diff against the moved local origin/main shows train-86 files as deletions; the merge-base diff (f02d154b) is clean of them.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
