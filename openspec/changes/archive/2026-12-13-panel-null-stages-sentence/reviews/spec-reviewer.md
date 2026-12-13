Verdict: approved
Commit: bd7bf9e5f044574af98b5fb66b227349d617f1d8

## Spec review — panel-null-stages-sentence

### Findings
- [important] openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md:33 — Requirement 'The change panel shows the change and its stages', scenario 'An archived change': an archived entry with root null still draws the no-worktree line, not 'it is archived', and the scenario's WHEN did not exclude it. · fixed in ce8d9fc8
- [nit] plugins/openspec/hooks/project-loop.mjs:575 — Requirement 'The slice archive is refused while the stage check cannot read the slice's stages' is met, but both reused replies tell the person to finish a slice with /ship-change (disclosed as Known limit in proposal.md and left to the retro).
- [nit] openspec/changes/panel-null-stages-sentence/proposal.md:62 — AC-3 (check_local_identity) has no spec delta; the stated reason that no spec covers scripts/check.py is partly inaccurate, since openspec/specs/change-stages/spec.md (from line 772) also states check.py rules besides openspec-cli's one.
- [nit] openspec/changes/panel-null-stages-sentence/proof/mutations.txt — Tasks 1.4 and 2.8 are ticked and ask for a sha256 comparison after the mutation restore, which the proof file does not hold (evidence.md says so; the committed lines are the unmutated ones).
- [nit] openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md:34 — Requirement 'The change panel shows the change and its stages': only 'An archived change' requires a named worktree; the WHENs of the other cause scenarios, 'A change whose stages cannot be read' above all, do not, while a root-less state draws the no-worktree line, which canonical devkit-panel spec.md line 288 already gives precedence.

Re-check after the merge of the base (`4475a3af`, origin/main `31b0f12a`), range `230a7b7e..HEAD`. The change's own product and test files are as at the previous round except `scripts/check.py`, where the base's widened `HOME_SLUG` now sits above this change's `EXAMPLE_DOMAIN`: two separate definitions, no condition joined, and `check_local_identity` and its call in `main()` are unchanged, so AC-3 is still covered. The base's other changes (five test files, `docs/openspec-flow.md`, `openspec/specs/roadmap-coordination/spec.md`, a roadmap line and a train record) touch no requirement this change delivers; the canonical devkit-panel, project-definition and change-state specs did not change in the range. No new finding.

In-scope specs: openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md, openspec/changes/panel-null-stages-sentence/specs/project-definition/spec.md, openspec/specs/devkit-panel/spec.md, openspec/specs/project-definition/spec.md; cross-read: openspec/specs/change-state/spec.md (stages), openspec/specs/openspec-cli/spec.md and openspec/specs/change-stages/spec.md (check.py rules).

### Coverage
| Requirement | Status |
|-------------|--------|
| devkit-panel: The change panel shows the change and its stages (delta, 10 scenarios) | covered |
| devkit-panel: The stage detail shows the current stage | covered (unchanged behaviour; the absent-stage-list line is covered) |
| devkit-panel: Every label exists in both languages | covered |
| project-definition: The slice archive is refused while the stage check cannot read the slice's stages (added, 2 scenarios) | covered |
| project-definition: The project command's replies use no internal term | covered (existing message keys only) |
| change-state: Each entry lists the stages that apply to the change | covered (not changed; no new field read) |
| AC-3 of requirements.md (no spec requirement) | covered |

### Scope
No scope creep: the merge added no behaviour, screen element, field or rule of this change. No open decision is at play, and nothing contradicts ADR 0017, 0034 or 0042.

This review ran no test; test results are those of evidence.md and proof/.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 0 praise; open: F2, F3, F4, F5; fixed: F1; refuted: none
