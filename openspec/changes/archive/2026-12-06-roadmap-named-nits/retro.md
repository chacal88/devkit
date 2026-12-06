<!-- devkit-stage retro result=passed attempt=1 commit=0c9f6b577a277dca7bd82628f788d191af782891 -->
## Retro: roadmap-named-nits

1. Went wrong: (a) The implementer stopped before any edit because `whole-suite.lock` was held by a train run, so phase 1 waited about 20 minutes for the lock; the wait was a background loop and the implementer resumed once it was gone. (b) The first verification found the base moved (train 62 landed after the plan's merge), so `evidence.md` was `failed` on the join and the own-files gate ran twice (494.7s, then 1256.5s under load). (c) The shell function `claude` of the worktree session is broken (`$__claude_bin` unset), so `claude plugin validate .` failed once until the binary was called by path.
2. Better next time: the conductor merges `origin/main` right before the first long gate (the plan commit and the merge were already done, but the train landed between the plan and the gate); a change that names the lock in its task lines should say the conductor waits with a background loop and resumes the implementer, so the stop is not read as a failure.
3. Remember: a long gate run before the last merge of the base is run twice; merge the base first.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The board's per-id run-facts lookup (`roadmap-loop.mjs#collectRoadmap`) still reads each run file per id; the review's four nits (index path with an unrecorded id, two malformed tokens on one line, a comment on the `stateFactsOf` fallback, a long header comment) are left open | tooling | followup | project |
| 2 | The `claude` shell function of the worktree session fails; the binary at `~/.nvm/versions/node/v22.22.0/bin/claude` works | environment | memory-only | user |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (followup)
The answers below were given by the coordinator session on 2026-12-06 under the owner's standing delegation (a message to this session, not typed by the owner); the round is 50 because 49 is taken by a sibling.
Roadmap line for the board's run-file lookup and the four review nits.
- before: the Round 48 section ends with the follow-ups of coordination-cleanup
+ after: a section `## Round 50: follow-ups of roadmap-named-nits` with `- [ ] board-run-index-nits (after: board-survives-unreadable-line) — left open by roadmap-named-nits (2026-12-06): `roadmap-loop.mjs#collectRoadmap` re-reads every run file per id and could take the `runIndexOf` index that `stateEntries` now uses; the review's nits: a test of `runFileOfChange` with an index for an id that is on a roadmap line and recorded in no run file, a test with two malformed `after:` tokens on one line (the first is the one named), a one-line comment on the `stateFactsOf` fallback to `readRun`, and a shorter header comment on `readRoadmap` in `guard.mjs`.`
- Answer: approved
- Applied: yes

### user memory (memory-only)
In a worktree session the `claude` shell function fails (`$__claude_bin` empty): call the binary by its path under the active Node's bin folder.
- Answer: approved
- Applied: yes
