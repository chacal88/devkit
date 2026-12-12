<!-- devkit-stage retro result=passed attempt=1 commit=0c1f10fd168779cab3c94eb5abf83df55626ca3d -->
## Retro: tick-skips-unreadable-line

1. Went wrong: the plan and its release note announced the fix for a conducted roadmap run without checking which runs reach the tick (a typed run never does, ADR 0054), and review round 1 rejected it; with only unreadable lines ready the tick still answers `why: "ready"` with `claim: null`; a real headless tick rewrote a `lines` entry until the skill asked for it character for character.
2. Better next time: before the plan approval, read the newest accepted record about the changed command and say which runs still reach that code; prove any skill sentence that relays printed text in a real session.
3. Remember: a change to the tick names its reach, because a typed run never ticks.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A tick with only unreadable lines ready says `why: "ready"` | bug-class | followup | project |
| 2 | Review nits of the skip: untested variants, one missing doc clause, two undeclared limits | bug-class | followup | project |
| 3 | A plan states which runs reach the code it changes | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
Follow-up line: the reason a tick gives when it left its only ready line.
- before: no line for it
+ after: - [ ] tick-why-unreadable-only (after: tick-skips-unreadable-line) — found by tick-skips-unreadable-line (2026-12-12): when every ready line is one the tick cannot read, it prints `claim: null` with `why: "ready"` beside `lines`; give that reply a reason that says nothing could be claimed, with a test; first check whether the tick code is still there (ADR 0054 decision 10).
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
Follow-up line: the review nits of the skip.
- before: no line for them
+ after: - [ ] tick-skips-review-nits (after: tick-skips-unreadable-line) — review nits of tick-skips-unreadable-line (2026-12-12), none blocking: no tick test has two unreadable lines, an unplaced line, or `lines` on a delegated hand-off reply, in plugins/openspec/hooks/roadmap-loop-conductor.test.mjs, whose skill test also pins neither `character for character` nor `never translate`; docs/openspec-flow.md does not say that `tick` leaves a line it cannot read and names it in `lines`; a line taken over and then left keeps its new worktree with no claim, so later ticks skip the remote check for it; a run whose only ready line is unreadable reaches the model at every firing, against the empty tick of ADR 0044 decision 2.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes

### user memory (memory-only)
Before a plan approval, read the newest accepted ADR about the command the change edits and state which runs still reach that code.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes
