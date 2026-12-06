Verdict: approved
Commit: 3b125efde415d5623515bc9df9ba27d77b58bd67

## Spec review — board-survives-unreadable-line

### Findings
- [nit] openspec/changes/board-survives-unreadable-line/requirements.md AC-2 vs specs/roadmap-coordination/spec.md scenario 'A change whose script cannot be read here' — AC-2 names a worktree whose branch is not the id, which never reaches the read (proposal.md says it shows as wrong-branch); the spec scenario and tests use a no-flow schema instead. The proposal explains it, but requirements.md AC-2 and the proposal's copy of it were not reworded.
- [nit] evidence.md AC-5 row — Known caveats kept: T18 does not assert the openspec stub's call count; T13 and T14 check the blocked line is in lines, not its whole text. Coverage is still present for the scenarios.

In-scope specs: openspec/specs/roadmap-coordination/spec.md (change delta: openspec/changes/board-survives-unreadable-line/specs/roadmap-coordination/spec.md); ADR 0039, 0042, 0044 as cited.

### Coverage
| Requirement / scenario | Status |
|---|---|
| A roadmap line whose change cannot be read is shown blocked: JSON board with a line it cannot read (LoopUsageError, stuck group, exit 0) | covered |
| ...: A change whose script cannot be read here (FlowUsageError) | covered |
| ...: The text board in both languages (line.unreadable en and pt-BR in change-loop.mjs, blocked block) | covered |
| ...: Every other line and board is as without that failure | covered |
| ...: Any other failure still stops the command (catch limited to LoopUsageError and FlowUsageError, guard test) | covered |
| ...: A run with such a line (entriesOf blocked entry with why unreadable, existing roadmap-blocked line) | covered |
| ...: A tick with such a line (no change to tick; T18 pins same reply and run file) | covered |
| ...: The stop lock of a run with such a line | covered |

Scope: the production diff is 2 lines in change-loop.mjs (one message key in two languages), the try/catch and the unreadable fact in collectRoadmap, one entriesOf branch, one boardPlaces branch, and one test helper. All derive from the spec; no scope creep. No ADR is contradicted; the stop-lock behaviour change is declared in the proposal and spec. Release note present. I ran no suites, as told.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
