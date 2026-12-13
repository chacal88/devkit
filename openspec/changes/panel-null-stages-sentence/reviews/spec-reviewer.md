Verdict: rejected
Commit: 73a54384be8e40661c307f3572f49e610c10d067

## Spec review — panel-null-stages-sentence

### Findings
- [important] openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md:33 (plugins/panel/hooks/change-panel.ts:57) — Requirement 'The change panel shows the change and its stages', scenario 'An archived change': an archived entry with root null (archivedStandIn, plugins/openspec/hooks/change-loop.mjs:2466: state archived, stages null) still draws the no-worktree line, not 'it is archived', because unreadLine runs first; the scenario's WHEN does not exclude it and no test covers it.
- [nit] plugins/openspec/hooks/project-loop.mjs:575 — Requirement 'The slice archive is refused while the stage check cannot read the slice's stages' is met, but both reused replies tell the person to finish a slice with /ship-change (disclosed as Known limit in proposal.md and left to the retro).
- [nit] openspec/changes/panel-null-stages-sentence/proposal.md:62 — AC-3 (check_local_identity) has no spec delta; the stated reason that no spec covers scripts/check.py is partly inaccurate, since openspec/specs/change-stages/spec.md (from line 772) also states check.py rules besides openspec-cli's one.
- [nit] openspec/changes/panel-null-stages-sentence/proof/mutations.txt — Tasks 1.4 and 2.8 are ticked and ask for a sha256 comparison after the mutation restore, which the proof file does not hold (evidence.md says so; the committed lines are the unmutated ones).

In-scope specs: openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md, openspec/changes/panel-null-stages-sentence/specs/project-definition/spec.md, openspec/specs/devkit-panel/spec.md, openspec/specs/project-definition/spec.md; cross-read: openspec/specs/change-state/spec.md (stages, reasons), openspec/specs/openspec-cli/spec.md and openspec/specs/change-stages/spec.md (check.py rules).

### Coverage
| Requirement | Status |
|-------------|--------|
| devkit-panel: The change panel shows the change and its stages (delta, 10 scenarios) | partial (only the root-less archived entry of 'An archived change', F1) |
| devkit-panel: The stage detail shows the current stage | covered (unchanged behaviour; the absent-stage-list line is covered) |
| devkit-panel: Every label exists in both languages | covered |
| project-definition: The slice archive is refused while the stage check cannot read the slice's stages (added, 2 scenarios) | covered |
| project-definition: The project command's replies use no internal term | covered (existing message keys only) |
| change-state: Each entry lists the stages that apply to the change | covered (not changed; no new field read) |
| AC-3 of requirements.md (no spec requirement) | covered |

### Scope
No scope creep found: the panel change adds no screen element and reads no new field, state and board output are unchanged, and the archive refusal and the check.py rule are each backed by an acceptance criterion of the approved plan. The check.py rule replacing the roadmap line's suggested suite check is recorded as a coordinator decision in requirements.md. ADR resolutions presupposed: none open.

This review ran no test; test results are those of evidence.md and proof/.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
