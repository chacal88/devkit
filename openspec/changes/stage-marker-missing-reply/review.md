# Review: stage-marker-missing-reply, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 78caf8a |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 78caf8a |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 78caf8a |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | 78caf8a |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] docs/openspec-flow.md:121 — The doc still says a change whose earliest stage file has no header began under the previous script and is finished by ship-change, which is now false for a pinned change (blocked, marker-missing, exit 2) - fix: restrict that sentence to a change with no x-devkit-flow, add the marker-missing end for a pinned one, and say flow <id> refuses to pin a previous-script change.
- test-coverage-reviewer — [important] plugins/openspec/hooks/change-loop.mjs:2943 — [7] The `isPreviousScript` side of the new guard `pinned === null && isPreviousScript(...)` has no test: if it were dropped or always true, `flow <id>` on an unpinned current-script (headed) change would exit 2 saying it began under the previous script and no test would go red (every successful `flow` test moves a pinned change; M4 covers only the `pinned === null` side) - write in: plugins/openspec/hooks/version-pin.test.mjs, next to the `AC-6 flow` cases: `variant(shared({ pin: null, to2: true, stages: PLAN_V1 }), () => {})`, then `flowCommand` exits 0 and the yaml holds `x-devkit-flow: 2`.
- spec-reviewer — [important] plugins/openspec/hooks/flow-check.mjs:525 (appliedStages); openspec/specs/change-state/spec.md, Requirement: Each entry lists the stages that apply to the change — A marker-missing change gets `stages: null` and `stageResults: null` from `state` (appliedStages returns null on isPreviousScript even when pinned), but change-state (scenario "No flow read", and "No flow read" of the stage-results requirement) names only archived, no-folder and previous-script entries for null, and this change says it is not a previous-script one; the delta modifies only change-stages. Say so in a change-state delta, or list the stages.
- spec-reviewer — [important] plugins/openspec/hooks/flow-check.mjs:650-657; openspec/changes/stage-marker-missing-reply/specs/change-stages/spec.md — The marker-missing report has `stages: []` and the text readout prints no stage line, while change-stages "The checker reports each stage from headers and facts" (SHALL report each declared stage; scenario "A header with alternatives is not a result" says pending with no stage header) and "The readout is plain text" (SHALL print each stage) are not amended; the delta scenario "A stage file that lost its marker" does not say the stage list is empty.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: stage-marker-missing-reply, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 4b784de |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 4b784de |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 4b784de |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 4b784de |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
