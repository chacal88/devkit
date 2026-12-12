<!-- devkit-stage retro result=pending attempt=1 commit=none -->
## Retro: plan-short-tmpdir

The change merged through train 124 (PR 603 boarded, merged by PR 609 at fdc8897b); the release tag `v0.70.25` was pushed.

1. Went wrong: the first review round rejected the change, because the agent's new sentence has two branches (write a short `TMPDIR`, write none) and only the first had a real run. The short folder the request names, `/var/tmp/d`, resolves on macOS to `/private/var/tmp/d`, 18 bytes, over the nested run-root limit, so a gate run under it prints a `nested run root:` line.
2. Better next time: give each branch of a conditional agent sentence its own real-run task in the plan; measure a `TMPDIR` by its real path before a document says it fits.
3. Remember: a conditional sentence in an agent's text needs one real run per branch.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `CONTRIBUTING.md` says `/var/tmp/ds` fits the nested run-root limit; on macOS its real path is 19 bytes, and `/var/tmp/d` is 18, both over it | doc-gap | followup | project |
| 2 | The planner's new sentence does not say the plan creates the folder before the command that uses it | doc-gap | followup | project |
| 3 | A conditional sentence in an agent's text had a real run for one branch only | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/suite.md` (doc-gap)
Add a follow-up line for the `TMPDIR` advice that does not hold on macOS.
- before: no line
+ after: `- [ ] nested-run-root-macos-tmpdir (after: plan-short-tmpdir) — found by plan-short-tmpdir (2026-12-12): on macOS /var/tmp resolves under /private, so /var/tmp/d is 18 bytes and /var/tmp/ds 19, over the limit a nested run root leaves (11 bytes); correct the sentence of CONTRIBUTING.md that says /var/tmp/ds fits, and the short folder plugins/core/agents/change-planner.md names, to one whose real path is within the limit on both systems, or say that no such folder exists under /var/tmp on macOS.`
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/suite.md` (doc-gap)
Add a follow-up line for the folder the planner's sentence does not create.
- before: no line
+ after: `- [ ] plan-tmpdir-folder-created (after: plan-short-tmpdir) — found by the review of plan-short-tmpdir (2026-12-07): the sentence of plugins/core/agents/change-planner.md names a short TMPDIR folder but does not say the plan creates it before the command; a command run under a folder that does not exist fails. Add that to the sentence and its kit copies, pinned by the existing test.`
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A conditional sentence added to an agent's text needs one real-run task per branch in the plan, the "writes nothing" branch included.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: rejected: the project's CLAUDE.md working rule already asks a real run for every case the plan declares, before the first review round; a memory repeating it adds nothing
