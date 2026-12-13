<!-- devkit-stage retro result=passed attempt=1 commit=1f1dff2f6b6f83ff9a8b2c4f7533f5fff7300dae -->
## Retro: suite-slot-outside-a-run

1. Went wrong: two verification greps of the plan did not print what the plan claimed, so the plan was revised and approved again; three new tests first failed in the green run on their own teardown; a sentence added to `CONTRIBUTING.md` said a nested call waits for ever, when the slot expires after two hours, and the proof files lacked the header line `CONTRIBUTING.md` requires (both `important` in review round 1). The plan approvals were the coordinator's, while `openspec/standing-answers.md` delegates only the retro.
2. Better next time: run every verification command of the plan at the base before the approval; before writing how long a wait lasts, read the rule that expires what it waits on; name the proof header line in the first prompt of whoever writes a proof file.
3. Remember: a plan's check is a claim about the tree; run it before the approval.

The release tag `v0.70.31` was already on `origin` at the merge commit `d628bd47` (train 129, PR 634) when the loop asked for it; this session pushed no tag.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A typed `test-run --kind suite` inside another one waits until the outer slot is two hours old | bug-class | followup | project |
| 2 | Review nits of the typed slot: two untested variants, one handler gap, three wording or shape points | bug-class | followup | project |
| 3 | A plan's verification command is run at the base, and a proof writer is told the header line | process-friction | memory-only | user |

## Proposed updates

Answered by the coordinator session: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".

### `openspec/roadmaps/coordinator.md` (bug-class)
A nested typed whole-suite call waits on its own outer slot; `CONTRIBUTING.md` only says not to nest it.
- before: no line.
+ after: `- [ ] test-run-nested-slot (after: suite-slot-outside-a-run) — found by suite-slot-outside-a-run (2026-12-12): a `test-run --kind suite` started inside another one's command waits on the slot its outer call holds until that slot is two hours old (`SLOT_MAX_AGE_MS`, `plugins/openspec/hooks/test-slots.mjs`), and `CONTRIBUTING.md` only tells a session not to nest them; make the inner call run under the outer slot or refuse at once naming the holder; its test: a `test-slots.test.mjs` case with a call nested in another's command.`
Handed to the archive PR of `board-run-index-nits` (Round 87 of `openspec/roadmaps/coordinator.md`); the line is not in this branch.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
Non-blocking review nits of the change, left open at round 2.
- before: no line.
+ after: `- [ ] suite-slot-nits (after: suite-slot-outside-a-run) — review nits of suite-slot-outside-a-run (2026-12-12), none blocking: `testRunCmd` of `plugins/openspec/hooks/roadmap-loop.mjs` handles SIGINT and SIGTERM and not SIGHUP, so a typed session whose terminal hangs up leaves its detached suite running while its dead pid frees the slot; it resolves `rootOf(ctx.cwd)` twice and its `change` usage check only means `change === ''`; in `test-slots.test.mjs` the typed owner name is asserted only at the root of a main checkout, and no typed call runs with two conducted run files; the `CONTRIBUTING.md` paragraph does not say that gate runs and plain runs still start beside a whole suite, nor to run it as a background command; the `roadmap-conductor` requirement says a typed call takes the slot under the same rules as a change's call without a scenario of the train going first outside a run.`
Handed to the archive PR of `board-run-index-nits` (Round 87 of `openspec/roadmaps/coordinator.md`); the line is not in this branch.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Before asking for a plan approval, run each of the plan's verification commands at the base; give a proof writer the header line (`# <command> at <sha>`, `# exit <code>`) in its first prompt.
Written to the memory note on plan gates; no repository file.
- Answer: approved
- Applied: yes
