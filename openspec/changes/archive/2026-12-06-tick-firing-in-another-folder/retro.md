<!-- devkit-stage retro result=passed attempt=1 commit=3afcce5f98efb1bcdbb6cc703fe8fb8087814c27 -->
## Retro: tick-firing-in-another-folder

1. Went wrong: the first review pass found that the code contradicted two accepted ADRs (0004 and 0044 decision 2), which the plan had not recorded; it cost a plan revision, a new proposed ADR and a second review round. That first pass also wrote no verdict files, so the whole round was redone. The ADR's acceptance came after the PR was boarded, which stalled the train and forced a refresh of the evidence and a second round of reviews on a docs-only commit.
2. Better next time: search the accepted ADRs for the rule a plan changes before the plan is approved, and when one is contradicted, propose the amending ADR in the same plan; ask for the ADR's acceptance before boarding, not after.
3. Remember: a firing from another folder is blocked, but the `task-id-unread` branch still stays silent there, and a few test and doc nits stayed open on purpose because any edit would stale every review.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The `task-id-unread` branch of the tick gate stays silent from another folder while the new branch blocks | bug-class | followup | project |
| 2 | Open nits: no test for a firing with no run file from another folder, none for an empty payload `cwd`, the ADR heading `## Alternatives`, `proposed` left in `design.md` and `proposal.md` | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
Add a roadmap line that gives the silent `task-id-unread` branch, fired from another folder, an owner (decide whether it blocks like the folder-mismatch branch).
- before: the file ends with the Round 51 section
+ after: a `## Round 52: follow-ups of tick-firing-in-another-folder` section with the line `- [ ] tick-task-id-unread-elsewhere (after: tick-firing-in-another-folder) — found by tick-firing-in-another-folder's retro (2026-12-06): a firing whose tag is no task id of the root stays silent from another folder while the folder-mismatch branch blocks; decide in `plugins/openspec/hooks/tick-gate.mjs` whether it blocks too, with a test for each side.`
- Delegated: answered by the coordinator session under openspec/standing-answers.md:7, not typed by the owner
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
Add a roadmap line for the open review nits of the change.
- before: the Round 52 section holds one line
+ after: the Round 52 section also holds `- [ ] tick-folder-mismatch-nits (after: tick-firing-in-another-folder) — review nits of tick-firing-in-another-folder (2026-12-06), none blocking: a test of a firing with no run file from another folder (the block must still come first), a test of an empty-string payload `cwd`, the heading `## Alternatives considered` in the ADR numbered at the merge, and the status `proposed` still named in the archived `design.md` and `proposal.md`.`
- Delegated: answered by the coordinator session under openspec/standing-answers.md:7, not typed by the owner
- Answer: approved
- Applied: yes
