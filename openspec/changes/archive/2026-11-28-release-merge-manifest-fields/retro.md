<!-- devkit-stage retro result=passed attempt=1 commit=cf6a88055947229a778cf1e3b439caa4bb9baa2d -->
## Retro: release-merge-manifest-fields

1. Went wrong:
   - The conducting session ran in worktree `jolly-noyce-971704` while the change lived in `.claude/worktrees/release-merge-manifest-fields`. The Write tool refused the change files, so the first planner run wrote nothing. The loop then blocked as not-delivered, and only a `next` without `--after` re-handed the stage. The session also had to remove the clean change worktree and switch `jolly-noyce` to the change branch. The worktree part is already recorded (memory `write-tool-other-worktree`); the not-delivered block and its way out are not.
   - Machine load stayed at 14-27, so the coordinator limited the runs to `--concurrency=2`, one run at a time, waiting at most 10 minutes while load was above 12. `tasks.md` gates 1.6 and 2.4 still say `--concurrency=4`, so each gate had to be run against its own text. The load rule itself is already recorded (memory `avell-gate-concurrency`, `suite-timing-alone`). The hard-coded number in `tasks.md` is the new part.
   - The openspec CLI was not on PATH on the Avell: already recorded (memory `avell-openspec-path`).
   - A SendMessage to the coordinator was not delivered: already recorded (memory `coordinator-request-in-last-message`).
   - Review round 1 passed with 3 test-coverage nits: an unreachable `ReleaseError` branch in `mergeManifestFields`, an untested `null` base input, and a docs test pinned to exact phrases. Nothing blocked and no fix round was needed, so nothing is proposed.
2. Better next time: write gate lines in `tasks.md` without a concurrency flag, because the right number depends on the machine's load at run time. When a stage agent writes nothing in a cross-worktree session, hand the stage again with `next` and no `--after`, instead of retrying the agent.
3. Remember: the plan states the gate command; the machine sets its concurrency.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `tasks.md` gates hard-code `--concurrency=4`, which the load made wrong | process-friction | rule | project |
| 2 | A first planner run that wrote nothing blocks the loop as not-delivered until `next` without `--after` | tooling | memory-only | user |
| 3 | Under load above 12: `--concurrency=2`, one run at a time, wait at most 10 minutes | environment | memory-only | user |

## Proposed updates

### `CLAUDE.md` (process-friction)
A plan's gate lines name the command, not its concurrency. This change's gates said `--concurrency=4`, and the coordinator had to override it to 2 under load.
- before: (no rule on the gate command's flags)
+ after: `- A gate line in tasks.md names the command without a --concurrency flag (the commands table above shows the form); the run sets the concurrency from the machine's load, and the evidence row records the value used.`
- Answer: rejected: coordinator under the owner's delegation of 2026-11-28: no real cost in this change; the memory `avell-gate-concurrency` already runs a gate's command at the load's concurrency

### user memory (memory-only)
Extend `write-tool-other-worktree`: when the first stage run in a cross-worktree session writes nothing, the loop blocks as not-delivered. Re-hand the stage with `next` without `--after`; do not rerun the agent.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Extend `avell-gate-concurrency`: when the load stays above 12, the coordinator's limit was `--concurrency=2`, one run at a time, waiting at most 10 minutes for the load to fall (this change's run, load 14-27).
- Answer: approved
- Applied: yes
