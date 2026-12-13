<!-- devkit-stage retro result=passed attempt=1 commit=0302a492bc36d7c8c32ce18a0a33a9f23f6e5a89 -->
## Retro: conductor-owner-line-by-hand-request

1. Went wrong: the plan's rule gave no pass row to a `request` that exits 3, and both real ticks exited 3 once on a missing title line the tick rule does not name, so evidence.md first read pass against the plan and round 1 failed; the fix took a second tick, a plan revision and a second approval.
2. Better next time: before a real-run check forbids a retry, read what the skill's rule lets the agent do on that refusal; a tick proof needs a run that records a task, which a typed run no longer writes.
3. Remember: a real-run pass rule names whether a refused call written again in the same drive counts.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The tick rule does not name the draft's `# Request:` title line | bug-class | followup | project |
| 2 | A delegation of `review-round` never reaches an end of gate `dispute` | bug-class | followup | project |
| 3 | The tick's leftover code (ADR 0054 decision 10) has no roadmap line | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
- before: no line for it
+ after: - [ ] request-draft-title-line (after: conductor-owner-line-by-hand-request) — found by conductor-owner-line-by-hand-request (2026-12-13): the rule of `plugins/openspec/skills/devkit/SKILL.md` that has a session draft a gate's request lists its `##` headings but not the title line `# Request: <one line>` that `writeRequest` requires, so in both real runs the first `request` exited 3 `missing-heading` and was written again (`proof/request-call.txt`, `proof/tick-2-request-call.txt`); name the title line wherever the skill lists the draft's headings, with a test that pins the sentence.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
- before: no line for it
+ after: - [ ] dispute-end-review-round-delegation (after: conductor-owner-line-by-hand-request) — found by conductor-owner-line-by-hand-request (2026-12-13): `helperEnd` of `plugins/openspec/hooks/roadmap-loop.mjs` looks a delegation up by the loop's gate, and an end of `stop-review-deadlock` has gate `dispute` while `## Delegations` of `openspec/standing-answers.md` can only name `review-round` (`GATE_IDS`), so a delegated review round is never applied to it; map the gate before the lookup, or say in `docs/openspec-flow.md` that a dispute is never delegated, with a test for the chosen side.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
- before: ADR 0054 decision 10 defers the deletion to "a later roadmap line"; no line of origin/main's roadmaps was found for it
+ after: - [ ] tick-leftover-code-removal (after: conductor-owner-line-by-hand-request) — ADR 0054 decision 10, met again by conductor-owner-line-by-hand-request (2026-12-13): delete the `tick` verb, its prompt hook and the task fields a typed run no longer writes; before it lands, check which open lines about the tick (`tick-bare-prompt-guard-form`, `tick-machines-flag-unread`, `tick-why-unreadable-only`, `tick-task-id-unread-elsewhere`) it makes moot.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes
