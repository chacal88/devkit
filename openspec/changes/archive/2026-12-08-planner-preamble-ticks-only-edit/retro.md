<!-- devkit-stage retro result=passed attempt=1 commit=83efbc0df026909355d40f5f96b6abc6026e0cd5 -->
## Retro: planner-preamble-ticks-only-edit

1. Went wrong: nothing blocked the change; two small costs. The change-planner subagent could not write the plan into the change's worktree (the write hook refused, since the session was still tied to the app-made worktree), so it drafted the files in the scratchpad and the conducting session copied them in; and the first fixture of the real planner run asked for new behaviour, so the devkit-lite planner escalated to the full schema and the run had to be repeated on a no-behaviour refactor.
2. Better next time: enter the change's worktree right after `open` and before dispatching the planner, and build a real-run fixture for the devkit-lite planner as a no-behaviour refactor with `skip_specs`.
3. Remember: the sentence was applied first and the red run was proven by a scratch revert of the sentence in the three copies, then restored and re-checked with `gen-agents.mjs --check`; red, green and the gate ran in one slot grant.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A real-run fixture for the devkit-lite planner must be a no-behaviour refactor, else the planner escalates to the full schema | process-friction | coordinator memory | user |
| 2 | One-pass sentence, scratch revert for the red run, restore, green and gate in one grant | confirmed-practice | none | project |

## Proposed updates

### coordinator memory (process-friction)
A memory line: a real `claude -p` run of the devkit-lite change-planner needs a fixture that is a no-behaviour refactor (`skip_specs`); a request that adds behaviour makes the planner escalate to the full schema.
- before: (no memory)
+ after: a feedback memory saying so
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
