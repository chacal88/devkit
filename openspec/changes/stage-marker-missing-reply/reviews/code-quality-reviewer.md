Verdict: approved
Commit: 4b784ded985b2fe4dc66c37dfbafbb6b43e393b1

## Quality review — stage-marker-missing-reply (round 2)

### Findings
- [important] docs/openspec-flow.md:121 — The doc still says a change whose earliest stage file has no header began under the previous script and is finished by ship-change, which is now false for a pinned change (blocked, marker-missing, exit 2) - fix: restrict that sentence to a change with no x-devkit-flow, add the marker-missing end for a pinned one, and say flow <id> refuses to pin a previous-script change. · fixed in 25b1c480
- [nit] plugins/openspec/hooks/change-loop.mjs:2943 — The flow <id> refusal answers with the bare reason fragment ("it began under the previous script; ..."), lowercase and with no change named as subject, unlike the sibling flow replies - fix: a whole-sentence reply such as render 'blocked' with why previous-script, or a key of its own.
- [nit] plugins/openspec/hooks/flow-check.mjs:525 — appliedStages still returns null for a marker-missing change, so the panel explains the missing stage list with "its worktree's branch is not its id" (plugins/panel/hooks/text.ts:438); the change-state delta now states the null, the panel sentence is unchanged and out of this change's scope - fix: a follow-up line, not this change.
- [praise] plugins/openspec/hooks/flow-check.mjs:650 — The recorded flow version is the one discriminator and isPreviousScript stays untouched, so no new Git or GitHub read is added, and moveFlow refuses the one command that would have erased the distinction; each new condition has a test and a mutation that fails it.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F2, F3; fixed: F1; refuted: none
