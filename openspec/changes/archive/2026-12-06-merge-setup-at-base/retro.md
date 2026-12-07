## Retro: merge-setup-at-base

1. Went wrong: the phase-2 gate failed once because `setupStep` built its step names from variables, and `change-loop-next.test.mjs` scans `deliver-check.mjs` for the literal text `step('<name>'`; the fix was a local `step(...)` helper. Most of the elapsed time (about 2h30) was spent waiting on the coordinator's whole-suite locks, not on the work. A release-note branch that lacks the workflow at HEAD still gets `stop-merge-setup` (decision D-3), because `assign-release` cannot be given in one condition.
2. Better next time: the plan names the scan test that reads a file by text before a helper is introduced there; the plan enumerates the files that other tests read by text.
3. Remember: a row-name scan test reads `deliver-check.mjs` by literal `step('<name>'`, so a shared helper keeps a local `step(...)` call.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A release-note branch behind the base with the workflow only at the base still stops; it should get `assign-release` | process-friction | followup | project |
| 2 | The B-rows scan test pins the literal `step('<name>'` text in `deliver-check.mjs`, which a helper refactor breaks | doc-gap | doc-update | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (followup)
Add a roadmap line under Round 51 or later: give `assign-release` to a branch that has a release note, lacks the workflow at HEAD and has it on the base (the follow-up recorded in this change's `tasks.md`).
- before: no line for a release-note branch whose workflow is only on the base
+ after: a line `merge-setup-release-note`, Round 51, naming `setupStep` in `plugins/openspec/hooks/deliver-check.mjs` and its test in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`
- Answer: approved
- Applied: yes

### `docs/openspec-flow.md` (doc-update)
Say in the delivery rows section that `deliver-check.mjs` row names are read by text by a scan test, so a helper that builds a step keeps a local `step('<name>'` call.
- before: the document does not say that a test reads the step names by their literal text
+ after: one sentence under the delivery rows: a row name must appear as a literal `step('<name>'` call in `deliver-check.mjs`; a shared helper keeps a local `step(...)`
- Answer: approved
- Applied: yes
