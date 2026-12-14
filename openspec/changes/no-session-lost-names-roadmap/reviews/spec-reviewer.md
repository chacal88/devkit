Verdict: approved
Commit: 5a17841281648ec1500523519a982eccdceeabf0

## Spec review — no-session-lost-names-roadmap

### Findings
- [nit] openspec/specs/roadmap-conductor/spec.md:1109-1111 — Requirement "The repeats of a wake-up end with a new state or with the wait", scenario "A new state wakes at once", still says the run session's next call sends the wake-up, which for a stopping run reads against the added "A call that returns before its wake-ups sends none" (the wording AC-7 fixed only in the sibling requirement); say the next call that reaches its wake-ups.

In-scope specs: openspec/specs/roadmap-coordination/spec.md, openspec/specs/roadmap-conductor/spec.md, openspec/specs/change-state/spec.md, openspec/specs/change-coordination/spec.md, with the four deltas of this change and the deltas of tick-leftover-code-removal they start from.

### Coverage

| Requirement | Status |
|-------------|--------|
| roadmap-coordination: The row of a ready change says whether a session goes on with it (modified) | covered |
| roadmap-coordination: The command to type again names the item's roadmap and round (added) | covered |
| roadmap-conductor: A session that does not take its message is marked lost (modified) | covered |
| roadmap-conductor: A wake-up goes once per state of the item and again after 30 minutes (modified) | covered |
| roadmap-conductor: An item's session starts with its waiting title (modified) | covered |
| roadmap-conductor: A call that returns before its wake-ups sends none (added) | covered |
| change-state: Each entry carries the time its state began (modified) | covered |
| change-state: A hold keeps its start time only through its claim's mark (added) | covered |
| change-coordination: A session sets its title before it carries out the action (added) | covered |

AC-1 to AC-10 of requirements.md each have their code, text, document or test in the diff. AC-6 (test seam `afterClaimRead`), AC-8 (run-index read and the `guard.mjs` comment) and AC-9's title fixture change nothing a spec describes, and each is asked by a roadmap line: no scope creep.

### Notes

- The canonical specs were read at the requirements the diff touches, with searches for the changed texts and behaviours over the rest; they were not read end to end. No test was run; gate results were taken from the proof files.
- The `roadmap-coordination` and `change-state` deltas differ from the texts of tick-leftover-code-removal only by this change's own sentences and scenarios. Archive that change first, as proposal.md states; `openspec validate` reports that the archive would refuse this delta until then.
- requirements.md still says the reading of AC-4's open case (a change that is no item of the round run, and a run file with no round) is not yet answered. The delta writes the reading explicitly and proposal.md put it to the plan approval, so it was not resolved silently.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
