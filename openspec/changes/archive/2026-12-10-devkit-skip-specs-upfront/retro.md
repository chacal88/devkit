<!-- devkit-stage retro result=passed attempt=1 commit=200540164c54fe276afba4d49ee9610c301ce10f -->
## Retro: devkit-skip-specs-upfront

1. Went wrong: the `tdd-implementer` stopped at the first `Conductor:` task (the red run) and did nothing past it, so the conducting session ran the red, green, mutation and gate tasks itself, one dispatch later than planned. Separately, a tick of tasks 2.1 to 2.3 sat in a `sed && git add -A` chain that the guard blocked, so the ticks were lost without a message and the loop kept asking for phase 2 until they were redone.
2. Better next time: when a plan marks tasks `Conductor:`, the conducting session runs them and dispatches the implementer only for the unmarked ones. A tick edit and its commit go in two separate commands, and the ticks are re-read with `grep` before the loop is asked again.
3. Remember: `Conductor:` tasks belong to the conducting session, and a blocked chain loses its first command's effect silently.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan with `Conductor:` tasks is better run by the conductor than handed to the implementer for the whole phase | process-friction | memory-only | user |
| 2 | A guard-blocked `&&` chain can lose a tick edit with no message | tooling | memory-only | user |

## Proposed updates

### user memory (memory-only)
A phase whose tasks are marked `Conductor:` is run by the conducting session (red, green, mutations, gates under the slot); the `tdd-implementer` is dispatched only for the unmarked tasks, which it stops before the first conductor task.
- before: no memory line on who runs `Conductor:` tasks
+ after: one memory line with that sentence
- Answer: approved
- Applied: yes

### user memory (memory-only)
Edit ticks in `tasks.md` and commit in two separate Bash calls, then `grep` the ticks before calling `next`: the guard blocks `git add -A` and a `sed ... && git add -A` chain loses the tick silently.
- before: no memory line on a blocked tick chain
+ after: one memory line with that sentence
- Answer: approved
- Applied: yes
