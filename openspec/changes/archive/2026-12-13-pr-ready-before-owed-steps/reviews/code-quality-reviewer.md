Verdict: approved
Commit: ecaad5982ef674b5f81dc57eb2d014bad6ec9d21

## Quality review — pr-ready-before-owed-steps (round 1)

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:1198 — ONLY_END_IS_READY names what the end says only for `pr` mode and a delivery train; a `merge` or `auto-merge` project (this repository ships in `merge`) is not named, so the parenthetical can read as the full list. The text is the one AC-1 and task 1.1 fix, so optional: word it as examples in a later change.
- [nit] plugins/core/agents/commit-and-pr.md:61 — Follow-up outside this change's scope: the agent takes the criterion ids from `proposal.md`, while this devkit-lite change keeps AC-1..AC-7 in `requirements.md` and the new row sentence names no file; a roadmap line could point the agent at `requirements.md`.
- [praise] plugins/openspec/hooks/change-loop.mjs:1530 — The sentence is appended after the language sentence and before the attribution request, so `handOffKey` (guard.mjs:1429) still cuts at the same place and the retry matching of stage-models D-4 is unchanged; one constant, two named steps.
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs:406 — The tests assert the sentence exactly once, the brief still ending in ATTRIBUTION_ASK, its absence on `commit` and `open-archive-pr`, and that the row's id request is scoped to opening the pull request; `scripts/test-map.json` got the new SKILL.md dependency in the same commit (37418585).

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
