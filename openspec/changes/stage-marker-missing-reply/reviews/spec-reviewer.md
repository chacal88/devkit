Verdict: rejected
Commit: 78caf8ad6c844a6534e8a9f42238d945b116b424

## Spec review — stage-marker-missing-reply

### Findings
- [important] plugins/openspec/hooks/flow-check.mjs:525 (appliedStages); openspec/specs/change-state/spec.md, Requirement: Each entry lists the stages that apply to the change — A marker-missing change gets `stages: null` and `stageResults: null` from `state` (appliedStages returns null on isPreviousScript even when pinned), but change-state (scenario "No flow read", and "No flow read" of the stage-results requirement) names only archived, no-folder and previous-script entries for null, and this change says it is not a previous-script one; the delta modifies only change-stages. Say so in a change-state delta, or list the stages.
- [important] plugins/openspec/hooks/flow-check.mjs:650-657; openspec/changes/stage-marker-missing-reply/specs/change-stages/spec.md — The marker-missing report has `stages: []` and the text readout prints no stage line, while change-stages "The checker reports each stage from headers and facts" (SHALL report each declared stage; scenario "A header with alternatives is not a result" says pending with no stage header) and "The readout is plain text" (SHALL print each stage) are not amended; the delta scenario "A stage file that lost its marker" does not say the stage list is empty.
- [nit] docs/openspec-flow.md:134 and :245 — The flow document still says any earliest stage file without a header means the previous script, and names only archived, no-folder and previous-script for `stages: null`; neither mentions the flow-version condition or `marker-missing`.

In-scope specs: openspec/specs/change-stages/spec.md, openspec/changes/stage-marker-missing-reply/specs/change-stages/spec.md (delta), openspec/specs/change-state/spec.md

### Coverage
| Requirement | Status |
|-------------|--------|
| change-stages delta: A change begun under the previous script is recognised (all six scenarios) | covered |
| change-stages: Every run ends in one of four states or names the next stage | covered |
| change-stages: The checker reports each stage from headers and facts, never prose | partial (F2) |
| change-stages: The readout is plain text in Portuguese or English | partial (F2) |
| change-stages: The readout names a newer installed flow | covered (by reading renderText; no test of its own on a marker-missing change) |
| change-state: The state is the loop's own decision (every blocked reason) | covered |
| change-state: Each entry lists the stages that apply to the change | partial (F1) |
| change-state: Each entry carries the result of each stage it lists | partial (F1) |

### Acceptance criteria
AC-1 to AC-4 of requirements.md are each delivered, with a test and a real-run row in evidence.md. The out-of-scope items hold: a malformed header or another stage's header is not null in parseStageHeader, so it does not take the marker-missing branch.

### Scope creep
None found. Every product edit derives from the delta or from AC-1 to AC-4; the other test edits are the table pins that tasks.md names.

### Decisions
No conflict found with ADR 0017 or ADR 0053. No escalation.

### Tests
Not run in this review: the red, green, mutation, own-files and real-run proofs were read.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
