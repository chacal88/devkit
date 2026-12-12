<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: guard-failure-blocks-or-opens

1. Went wrong: the plan was approved twice. Task 2.2 checked the record for `- Status: proposed`, but approving the plan makes the loop mark every record listed in `decisions.md` accepted, so the check could not hold and the wording-only fix moved the digest. `approval.md` then cut the owner's words short, before the word of acceptance. The decision collided with ADR 0004 (the hooks block nothing outside a devkit project), which the grill's triage found before any plan was written.
2. Better next time: a plan check on a record listed in `decisions.md` expects the status the loop leaves (`accepted`), not the draft's; a grill question about a hook that blocks asks where ADR 0004 bounds it.
3. Remember: `guard.mjs bash` exits 2 on its own crash in a session project that adopted devkit or whose adoption cannot be told, and exits 1 where the project clearly did not; the other modes are unchanged.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The roadmap line is delivered and still unticked | doc-gap | doc-update | project |
| 2 | The `edit`, `agent` and `ask` modes still open on a crash | tooling | followup | project |
| 3 | Four review nits were left open so as not to stale the verdicts | tooling | followup | project |
| 4 | A plan check pinned a record's draft status that the approval changes | process-friction | doc-update | project |
| 5 | `record-approval` cuts the owner's words | tooling | followup | project |

Answers: the coordinator's on 2026-12-12, under the retro delegation of `openspec/standing-answers.md`. The last proposal (the cut approval words) is covered by the line `approval-words-cut` of `openspec/roadmaps/coordinator.md`, which the archive of `overlap-mediator-adr` writes.

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Tick the line of this change, now that PR 582 is on main (train 121, v0.70.17).
- before: `- [ ] guard-failure-blocks-or-opens (after: guard-bash-dispatch-rejection-message) — ...`
+ after: `- [x] guard-failure-blocks-or-opens (after: guard-bash-dispatch-rejection-message) — ...`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A line for the other modes of the guard that open on a crash.
- before: (no line)
+ after: `- [ ] guard-other-modes-crash (after: guard-failure-blocks-or-opens) — declared by the retro of guard-failure-blocks-or-opens (2026-12-12): only the bash mode of guard.mjs blocks on its own crash; an uncaught crash of the edit, agent or ask mode still exits 1, which lets the tool call run unguarded; decide for each of the three whether it fails open or closed, keeping the run locks' fail-open reads of ADR 0011, and pin it with a test.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
One line for the four nits the review left open.
- before: (no line)
+ after: `- [ ] guard-crash-exit-nits (after: guard-failure-blocks-or-opens) — declared by the retro of guard-failure-blocks-or-opens (2026-12-12): a comment in guard.test.mjs cites the record without brackets, so the delivery's numbering does not rewrite it; the Troubleshooting row of docs/openspec-flow.md says every shell command is refused, though a defect may refuse only some; the crash tests provoke the crash with a numeric command and pin the internal message cmd.split is not a function; approval.md holds a cut note in place of the owner's word, kept in full only in requirements.md.`
- Answer: approved
- Applied: yes

### `CONTRIBUTING.md` (process-friction)
State which status a plan check expects of a record the change lists.
- before: (no sentence)
+ after: A plan check on a record listed in the change's `decisions.md` expects `- Status: accepted`: the plan's approval marks it so, and a check for `proposed` cannot hold afterwards.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A line for the cut approval words.
- before: (no line)
+ after: `- [ ] record-approval-full-words (after: guard-failure-blocks-or-opens) — declared by the retro of guard-failure-blocks-or-opens (2026-12-12): change-loop.mjs record-approval writes only the start of the owner's words into approval.md, so a long quoted question loses the answer that follows it; keep the words whole, or refuse words over the limit and say the limit, with a test.`
- Answer: rejected: a duplicate; the retro of `overlap-mediator-adr` writes the line `approval-words-cut` for the same defect in `openspec/roadmaps/coordinator.md`, in its own archive
