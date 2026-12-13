Verdict: approved
Commit: 230a7b7e0078c61eaebe97e96b34e0f85bf0303f

## Spec review — panel-null-stages-sentence

### Findings
- [important] openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md:33 — Requirement 'The change panel shows the change and its stages', scenario 'An archived change': an archived entry with root null still draws the no-worktree line, not 'it is archived', and the scenario's WHEN did not exclude it. · fixed in ce8d9fc8
- [nit] plugins/openspec/hooks/project-loop.mjs:575 — Requirement 'The slice archive is refused while the stage check cannot read the slice's stages' is met, but both reused replies tell the person to finish a slice with /ship-change (disclosed as Known limit in proposal.md and left to the retro).
- [nit] openspec/changes/panel-null-stages-sentence/proposal.md:62 — AC-3 (check_local_identity) has no spec delta; the stated reason that no spec covers scripts/check.py is partly inaccurate, since openspec/specs/change-stages/spec.md (from line 772) also states check.py rules besides openspec-cli's one.
- [nit] openspec/changes/panel-null-stages-sentence/proof/mutations.txt — Tasks 1.4 and 2.8 are ticked and ask for a sha256 comparison after the mutation restore, which the proof file does not hold (evidence.md says so; the committed lines are the unmutated ones).
- [nit] openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md:34 — Requirement 'The change panel shows the change and its stages': only 'An archived change' now requires a named worktree; the WHENs of the other cause scenarios, 'A change whose stages cannot be read' above all, do not, while a root-less state draws the no-worktree line ('has no worktree on this clone'), which canonical devkit-panel spec.md line 288 already gives precedence.

Round 2 of 2, range `73a54384..HEAD`: the narrowed archived scenario (`ce8d9fc8`), two new tests and one more case in `check-local-identity.test.mjs` (`9fb6f1ba`), and the review and evidence records. No product code changed since round 1.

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
No scope creep found: the changes since round 1 add no behaviour, screen element, field or rule. The two new tests and the extra case pin what the approved plan's check.py rule already states (a linked worktree is a git checkout, only the local config is read, a trailing '>' is stripped). The narrowed scenario matches the code (`unreadLine` runs before `noStagesLine` on both screens), and the plan was approved again (approval.md). ADR resolutions presupposed: none open.

This review ran no test; test results are those of evidence.md and proof/.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 0 praise; open: F2, F3, F4, F5; fixed: F1; refuted: none
