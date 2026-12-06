<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: criteria-reader-shapes-and-root-fixture

1. Went wrong: nothing blocked the change; review round 1 approved with nits only. Two loose ends stayed: the
   unreadable-action test keeps `realGit(t)` although the probe in the change shows the fake git gives the same outcome
   (three reviewers flagged it), and `proof/root-run.txt` does not hold the full docker command of the root run (it was
   added afterwards as a "how" note). The implementer also restored a mutated `deliver-check.mjs` with `git checkout --`,
   which the project asks to be authorized first.
2. Better next time: a mutation proof restores the file from a saved copy, not with `checkout --`; a proof file written
   by hand records the exact command and the way its inputs were made while it is run, not afterwards. The root run
   went through docker (`node:22-alpine` plus git and the host's openspec package), which is the way to prove a
   fixture for uid 0 on a machine where `sudo` and `unshare` are refused.
3. Remember: a fixture that depends on file modes needs a uid-independent form (a directory in place of the file).

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `realGit(t)` stays on a test the fake git also passes | doc-gap | followup | project |
| 2 | Mutation proofs restore from a copy, and a proof file records its command as it is run | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/suite.md` (doc-gap)
A roadmap line for the loose end.
- before: no line for the `realGit(t)` of the unreadable-action test
+ after: under `## Round 51: follow-ups of criteria-reader-shapes-and-root-fixture`: `- [ ] unreadable-action-fake-git (after: criteria-reader-shapes-and-root-fixture) — found by its review (2026-12-06), a nit: the unreadable-action test of roadmap-named.test.mjs keeps realGit(t) although its probe shows the fake git gives the same outcome; drop the line or state why the test needs real git.`
- Answer: approved
Answered by the coordinator session on its delegation of 2026-12-06 (roadmap lines of Round 51 onward): `P1: approved`.
- Applied: yes
