Verdict: rejected
Commit: d103352e6ff7ae8207d4d9e10e0264921a6efd3e

## Spec review — coordination-panels

### Findings
- [important] devkit-panel spec, Requirement: The help panel lists the commands that work, Scenario: The commands; plugins/panel/hooks/text.ts:294-295,459-460; design.md:450 — The spec names `/devkit roadmap [<name>] [<n>]` as one of seven commands; the panel draws two lines for it (`[<name>]` and `[<name>] <n>`), eight command lines, a choice from the mock that the design records but the spec never states. Fix the spec wording or draw one line.
- [important] devkit-panel spec, Requirement: The help panel lists the commands that work (This project); plugins/panel/hooks/help-panel.ts:70, text.ts:319,484 — Scope creep against the spec delta: "This project" also draws a Jira line (`Jira tasks: through the session's connector`); the requirement lists only driver, delivery, files' language and E2E command. requirements.md (assumption on the help panel) names the Jira setting, so extend the spec delta or drop the line.
- [praise] evidence.md, all 18 AC rows; roadmap-board.test.mjs, panel.test.tsx, screens.test.tsx, model.test.tsx — Every requirement and scenario of the four deltas has a named test or a live-run line; the change-coordination REMOVED title matches the baseline requirement at openspec/specs/change-coordination/spec.md:503, and the shared-helper refactors in change-loop.mjs, detail.ts, report.ts and pane.tsx trace to D-3, D-18 and D-22.

In-scope specs: openspec/changes/coordination-panels/specs/devkit-panel/spec.md, openspec/changes/coordination-panels/specs/roadmap-coordination/spec.md, openspec/changes/coordination-panels/specs/change-stages/spec.md, openspec/changes/coordination-panels/specs/change-coordination/spec.md (REMOVED of openspec/specs/change-coordination, requirement 'The conduct command is no longer shipped', and its ADDED replacement), baseline openspec/specs/change-state and ADR 0017 for the state entry.

### Coverage
| Requirement | Status |
|-------------|--------|
| devkit-panel: The pane draws only in a devkit project | covered |
| devkit-panel: The session's branch decides the panel shown first | covered |
| devkit-panel: The roadmap panel draws one board per roadmap | covered |
| devkit-panel: The figures for the whole project count every roadmap | covered |
| devkit-panel: A line under In progress shows the change's stages and who acts | covered |
| devkit-panel: The change panel shows the change and its stages | covered |
| devkit-panel: The stage detail shows the current stage | covered |
| devkit-panel: A document opens in the second pane | covered |
| devkit-panel: The help panel lists the commands that work | partial (F1, F2) |
| devkit-panel: The band shows one line and only opens the pane | covered (desktop look is a Workflow follow-up, AC-17) |
| devkit-panel: The pane is read-only | covered |
| devkit-panel: The pane reads the state, the board and the files of the shown and the session's change | covered |
| devkit-panel: The pane reads on open, on Refresh, at a turn's end and every 5 minutes | covered (10.1 s live against 15 s) |
| devkit-panel: The panels show no time a command does not give | covered |
| devkit-panel: Every label exists in both languages | covered |
| devkit-panel: The status command and tool print the last read | covered |
| roadmap-coordination: The status command prints every roadmap's board as JSON | covered |
| roadmap-coordination: The JSON board and the text board place every line alike | covered |
| change-stages: The JSON readout carries the stage titles and reasons in the chosen language | covered |
| change-coordination: The conduct command is not shipped (REMOVED + ADDED) | covered |

The old pane's files left on disk are the recorded D-3 and the roadmap item coordination-cleanup; register.tsx imports none of them, so they are no scope creep. The numbered ADR 0042 is a recorded exception in decisions.md. No open decision or ADR conflict found. I did not run any test; the proofs in proof/ were read through evidence.md.

### Summary
- 2 findings (0 blocking, 2 important, 0 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
