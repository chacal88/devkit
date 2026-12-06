<!-- devkit-stage retro result=passed attempt=1 commit=bae38cbf0d4317bd2ae17f50662d5ce8bbb69b47 -->
## Retro: guard-adrs-line-pin-order

1. Went wrong: (a) The plan's test prefix (`TMPDIR=/var/tmp/devkit-<change>`) is longer than `test-suite.test.mjs` allows for a run root (100 bytes against a 71 limit), so the first phase gate failed with 12 tests of that file and was re-run with a shorter `TMPDIR`. (b) `change-loop.mjs run-gate` returns only `green` and saves no output, so the verifier had to run both gates again to have proof files. (c) The `adr-reviewer` wrote its verdict into the session's own worktree, not the change's, because it resolved the working folder from its own cwd.
2. Better next time: the planner writes a short `TMPDIR` (such as `/var/tmp/d`) in the gate commands; a gate that the loop runs for the session leaves its output under `proof/`.
3. Remember: the pins of the `ADRs:` line already found their entries by name on `main` when this change started; only the adjacency of the round-29 entry and the end anchor of the AC-14 tail were still positional, so the roadmap line's text was older than the code.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A long `TMPDIR` prefix in a plan's gate commands breaks `test-suite.test.mjs` | process-friction | followup | project |
| 2 | `run-gate` saves no output of the gate it runs | tooling | followup | project |

## Proposed updates

### `openspec/roadmaps/suite.md` (followup)
Roadmap line for the `TMPDIR` prefix of a plan's gate commands.
- before: the Round 53 section does not exist
+ after: `- [ ] plan-short-tmpdir (after: guard-adrs-line-pin-order) — found by guard-adrs-line-pin-order (2026-12-06): its tasks.md named \`TMPDIR=/var/tmp/devkit-<change>\` for every gate run, and that prefix is longer than the run root \`test-suite.test.mjs\` allows (100 bytes against 71), so 12 tests of that file failed in the first phase gate; make the planner's text (\`plugins/core/agents/change-planner.md\`) and its kit copy name a short \`TMPDIR\` such as \`/var/tmp/d\`, with a test that the agent text holds no \`/var/tmp/devkit-\` prefix.`
Delegated answer: delegated to the coordinator session in openspec/standing-answers.md:7: approved
- Answer: approved
- Applied: yes

### `openspec/roadmaps/suite.md` (followup)
Roadmap line for the output of `run-gate`.
- before: the Round 53 section holds no line for the gate's output
+ after: `- [ ] run-gate-saves-output (after: guard-adrs-line-pin-order) — found by guard-adrs-line-pin-order (2026-12-06): \`change-loop.mjs run-gate\` prints only \`"green": true\` and keeps the output of the run it made, so the verifier ran both gates again to have proof files; make \`run-gate\` write the run's \`selected\` and \`suite:\` lines to \`proof/gate-<task>.txt\` of the change, with a test.`
Delegated answer: delegated to the coordinator session in openspec/standing-answers.md:7: approved
- Answer: approved
- Applied: yes
