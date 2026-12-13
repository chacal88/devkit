Verdict: approved
Commit: cbbd10138089ca41767dfad78814d6064d581677

## Spec review — mediator-from-item-session

### Findings
- [nit] openspec/changes/mediator-from-item-session/tasks.md, section Workflow follow-up; openspec/specs/roadmap-conductor/spec.md:904-906 — Requirement "The overlap map is kept in a file beside the run file, one entry per group", scenario "A map for a group that does not exist", also says "the tick's session records a map", but the Workflow follow-up (and the proposal's non-goals) name only the scenario "The map is recorded"; no behaviour gap, since "In a run of item sessions the run's session and the item's session do the tick's work" already covers it, so name both scenarios in the retro's roadmap line.

In-scope specs: `openspec/specs/roadmap-conductor/spec.md`, with the change's delta `openspec/changes/mediator-from-item-session/specs/roadmap-conductor/spec.md`. No other canonical spec names the mediator. The change produces no product code (skill text, agent description, documents and one text test), so no cross-cutting contract is touched.

### Coverage
| Requirement | Status |
|-------------|--------|
| One read-only mediator per overlapping group (modified; five scenarios kept, "The mediator from an item's session" added) | covered |
| The mediator's proposal decides nothing (modified; both scenarios unchanged) | covered |
| The overlap map is kept in a file beside the run file, one entry per group (unchanged) | covered, see F1 |
| A superseded overlap entry is kept until its group's new map is recorded (unchanged) | covered |
| A mediator's failure blocks no change (unchanged) | covered |
| Changes that share an edit form one overlap group (unchanged) | covered |
| An ordered session drives its change with the typed run as its go-ahead (unchanged) | covered |
| In a run of item sessions the run's session and the item's session do the tick's work (unchanged) | covered |
| AC-1 skill-names-the-item-mediator | covered |
| AC-2 spec-names-both-drivers | covered |
| AC-3 documents-name-both-drivers | covered |

### Checks made
- A `diff` of the two canonical requirement blocks against the delta shows only the intended edits: the driver's session in both bodies and the one added scenario. No other text was lost or changed.
- The added scenario matches existing behaviour: `conductedAgent` in `plugins/openspec/hooks/roadmap-loop.mjs` allows the mediator for a driver's session with a claim, and the test `sessions T-35 hand-off: an item's session with a claim ...` asserts the allow, nothing under way and the refusal of another change's brief.
- The new skill sentence adds no rule beyond "A tick" step 2 ("as that step says"); ADR 0054 decision 5 says what the proposal quotes, and ADR 0057 names no session. No recorded decision is contradicted and no open decision is touched.
- `docs/openspec-flow.md`'s overlap sentence names no session for the mediator, as the proposal states.
- No scope creep: every changed file outside the change folder is named by AC-1 to AC-3. The refusal texts and the comment in `roadmap-loop.mjs` that still say "a tick's session" are declared out of scope in `requirements.md`.
- No test was run in this round; the gate outputs were read from `proof/`.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
