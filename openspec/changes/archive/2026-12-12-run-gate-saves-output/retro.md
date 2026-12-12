<!-- devkit-stage retro result=passed attempt=1 commit=fdc8897b989c65a8fb595deb6851e34cf4648138 -->
## Retro: run-gate-saves-output

1. Went wrong: (a) The plan pasted the path rule as a code block, and the implementer copied it: review round 1 found that a first segment such as `@scope` came out as `.@scope` and that a home folder in a `file://` URL or before a sentence's period was kept, and the plan's test rows held none of those forms. The fix cost a second gate run of about 18 minutes, and the pasted block then had to change with the code, which moved the plan digest and needed another approval. (b) The plan said a mutation that drops the real-path form would turn the `run-gate` test P8 red; it did not, because the root `run-gate` receives is already a real path, and correcting the claim needed an approval too.
2. Better next time: the plan states a predicate as a rule with its test rows, not as pasted code, and lists the odd inputs (a path segment outside letters and digits, a URL, a sentence's period); a mutation's expected red tests are claimed only for a path the test can reach.
3. Remember: code pasted in a plan makes every review fix a plan edit.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The gate proof's path rule still keeps a few forms of a home path, and writes a root that ends a sentence as `..` | bug-class | followup | project |
| 2 | A plan that pastes the code of a predicate passes its blind spots on to the code and makes each review fix need a new approval | process-friction | followup | project |

The lines below land with the archive pull request of `plan-short-tmpdir`, which carries every roadmap round of this train; this archive pull request edits no round.

## Proposed updates

### `openspec/roadmaps/suite.md` (followup)
Roadmap line for the path forms the gate proof still keeps.
- before: Round 76 holds no line for the gate proof's path rule
+ after: `- [ ] gate-proof-path-edges (after: run-gate-saves-output) — found by run-gate-saves-output's review (2026-12-12): \`change-loop.mjs#sharedLine\` still keeps a home folder followed by a run of dots (\`<home>...\`) and one in a \`file://<host>/\` URL, writes the repository root before a sentence's period as \`..\`, and no test pins that \`runGate\` hands the run's env to \`machineFolders\`; drop the first two forms, write that root as \`.\`, with a row of the helper test for each and a \`run-gate\` test whose env alone names the folder.`
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
Handed to the archive pull request of `plan-short-tmpdir`; the line is not in this branch.
- Applied: yes


### `openspec/roadmaps/suite.md` (followup)
Roadmap line for code blocks in plans.
- before: Round 76 holds no line for code pasted in a plan
+ after: `- [ ] plan-rules-not-code (after: run-gate-saves-output) — found by run-gate-saves-output (2026-12-12): its tasks.md pasted the path predicate as code, the implementer copied its blind spots and the review's fix then needed the block edited and the plan approved again; make the planner's text (\`plugins/core/agents/change-planner.md\`) and its kit copy ask for a predicate as a rule with its test rows, odd inputs included, not as a code block, with a test that the agent text says so.`
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
Handed to the archive pull request of `plan-short-tmpdir`; the line is not in this branch.
- Applied: yes
