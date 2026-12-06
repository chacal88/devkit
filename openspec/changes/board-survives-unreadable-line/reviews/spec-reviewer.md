Verdict: approved
Commit: 95adc45bb690f21eb4ec2e005579c8865c891866

## Spec review — board-survives-unreadable-line

### Findings
- [nit] openspec/changes/board-survives-unreadable-line/requirements.md AC-2 vs specs/roadmap-coordination/spec.md scenario 'A change whose script cannot be read here' — AC-2 named a worktree whose branch is not the id, which never reaches the read; requirements.md and the proposal copy were not reworded. · fixed in c5fb6488
- [nit] evidence.md AC-5 row — Known caveats kept: T18 does not assert the openspec stub's call count; T13 and T14 check the blocked line is in lines, not its whole text. Coverage still present.

In-scope specs: openspec/specs/roadmap-coordination/spec.md (change delta: openspec/changes/board-survives-unreadable-line/specs/roadmap-coordination/spec.md); ADR 0039, 0042, 0044 as cited.

### Coverage
| Requirement / scenario | Status |
|---|---|
| A roadmap line whose change cannot be read is shown blocked: JSON board (LoopUsageError, stuck group, exit 0) | covered |
| ...: A change whose script cannot be read here (FlowUsageError) | covered |
| ...: The text board in both languages | covered |
| ...: Every other line and board is as without that failure | covered |
| ...: Any other failure still stops the command | covered |
| ...: A run with such a line | covered |
| ...: A tick with such a line | covered |
| ...: The stop lock of a run with such a line | covered |

Stale-only re-review of 3b125efd..95adc45b. The merge of origin/main (93a318f0) kept both adjacent message keys line.unreadable and line.after-malformed in en and pt-BR (change-loop.mjs 315-316, 640-641); no spec behaviour changed. The plan rewording (c5fb6488) fixes F1 in requirements.md and proposal.md AC-2, and AC-5 now states that the run decision (next) and the stop lock exit 0 with an unreadable line, matching the spec scenarios 'A run with such a line' and 'The stop lock of a run with such a line'; the typed run and tick stay unchanged. No scope creep and no new gap. I ran no suites, as told.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F2; fixed: F1; refuted: none
