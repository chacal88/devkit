Verdict: approved
Commit: 4b784ded985b2fe4dc66c37dfbafbb6b43e393b1

## Spec review — stage-marker-missing-reply

### Findings
- [important] plugins/openspec/hooks/flow-check.mjs:525 (appliedStages); openspec/specs/change-state/spec.md, Requirement: Each entry lists the stages that apply to the change — A marker-missing change gets `stages: null` and `stageResults: null` from `state` (appliedStages returns null on isPreviousScript even when pinned), but change-state (scenario "No flow read", and "No flow read" of the stage-results requirement) names only archived, no-folder and previous-script entries for null, and this change says it is not a previous-script one; the delta modifies only change-stages. Say so in a change-state delta, or list the stages. · fixed in 123dc10b2856a961a36d7c78454bd1c207c5974b
- [important] plugins/openspec/hooks/flow-check.mjs:650-657; openspec/changes/stage-marker-missing-reply/specs/change-stages/spec.md — The marker-missing report has `stages: []` and the text readout prints no stage line, while change-stages "The checker reports each stage from headers and facts" (SHALL report each declared stage; scenario "A header with alternatives is not a result" says pending with no stage header) and "The readout is plain text" (SHALL print each stage) are not amended; the delta scenario "A stage file that lost its marker" does not say the stage list is empty. · fixed in 123dc10b2856a961a36d7c78454bd1c207c5974b
- [nit] docs/openspec-flow.md:134 and :245 — The flow document still says any earliest stage file without a header means the previous script, and names only archived, no-folder and previous-script for `stages: null`; neither mentions the flow-version condition or `marker-missing`. · fixed in 25b1c48037d3bc2ce209fead76e1368467d9e8da

In-scope specs: openspec/specs/change-stages/spec.md, openspec/specs/change-state/spec.md, openspec/changes/stage-marker-missing-reply/specs/change-stages/spec.md (delta), openspec/changes/stage-marker-missing-reply/specs/change-state/spec.md (delta)

### Coverage
| Requirement | Status |
|-------------|--------|
| change-stages delta: A change begun under the previous script is recognised (all six scenarios) | covered |
| change-stages: Every run ends in one of four states or names the next stage | covered |
| change-stages: The checker reports each stage from headers and facts, never prose | covered (the delta states the marker-missing exception: no walk, no stage listed) |
| change-stages: The readout is plain text in Portuguese or English | covered (the delta states that no stage line is printed) |
| change-stages: The readout names a newer installed flow | covered (by reading renderText; no test of its own on a marker-missing change) |
| change-state: The state is the loop's own decision (every blocked reason) | covered |
| change-state delta: Each entry lists the stages that apply to the change | covered |
| change-state delta: Each entry carries the result of each stage it lists | covered |

### Acceptance criteria
AC-1 to AC-4 of requirements.md are each delivered, with a test and a real-run row in evidence.md. The product code did not change in the re-review range, so the real run still stands.

### Re-review
The range 78caf8ad..HEAD changes the two spec deltas, the proposal, the tasks, the approval, docs/openspec-flow.md, three test files and the evidence and proof files. The change-state delta adds only the marker-missing case to the two requirements' text and scenarios. No new finding.

### Scope creep
None found. The added tests pin the delta scenarios and the unpinned side of the `flow <id>` guard (tasks 2.2 and 2.3).

### Tests
Not run in this review: the green, mutation, own-files and real-run proofs were read.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: none; fixed: F1, F2, F3; refuted: none
