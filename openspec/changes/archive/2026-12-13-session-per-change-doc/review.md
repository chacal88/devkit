# Review: session-per-change-doc, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 3aa8ec8 |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | 3aa8ec8 |
| code-quality-reviewer | rejected | 1 | 1 | 2 | 0 | 3aa8ec8 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 3aa8ec8 |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] docs/openspec-flow.md:331 ("Other machines."); plugins/openspec/README.md:28 (`devkit` skill row, `machines`) — Drifts from ADR 0054 decision 8 and ADR 0044 decision 10, which decision 9 keeps (`docs/adr/0054-roadmap-run-preopens-sessions.md`, `docs/adr/0044-helper-conductor.md`): the paragraph still opens by saying a run opens changes on other machines, on the one with the fewest open changes, with a start held only when no machine can take it, which contradicts the sentence this change added below it (sessions only on the typed machine) and the code (`roadmap-loop.mjs` helper drive: always this machine); the README row repeats 'other machines ... a roadmap run may open changes on'. Fix: say a conducted run opens every item on this machine and places none on the `machines` list, keeping that setting's use to what still applies (a plan revision, since tasks.md H-1 left these sentences).
- spec-reviewer — [important] docs/openspec-flow.md:331; plugins/openspec/README.md:28 — AC-1 partial: the edited 'Other machines' paragraph still states that a loaded machine sends new changes elsewhere, that a change opens on the machine with the fewest open changes and that a start is held only when no machine can take it (the pack README devkit row likewise says a run 'may open changes on' the listed machines), against roadmap-coordination 'A change opens on the machine with the fewest open changes' scenario 'Loaded while a listed machine answers' and roadmap-conductor 'A change splits over machines by its pushed branch' scenario 'Loaded with another machine listed' (ADR 0044 decision 10; roadmap-loop.mjs openingOf: the machines setting places nothing).
- code-quality-reviewer — [blocking] docs/openspec-flow.md:325 ("The load.") — The new claim that after start anyway the held changes "are ordered by its next `conduct` whatever the load" is false for a ready item never ordered: it has no `load` hold, so `next --start-anyway` records `anyway: []` and the next `conduct` still holds it (reproduced on a scratch project with --load-limit 1); fix: say start anyway reaches only a change whose drive recorded a `load` hold (the next `conduct` wakes it) and that an item not yet ordered waits for the load to fall.
- code-quality-reviewer — [important] docs/openspec-flow.md:331 ("Other machines."); plugins/openspec/README.md:28 — The edited paragraph still says a loaded machine sends new changes elsewhere and a change opens on the machine with the fewest open changes, which is false for a typed run (ADR 0044 decision 10, ADR 0054 decision 8, `helperNext` opens always on this machine) and contradicts the new sentence after it; the same edited README row says a roadmap run may open changes on the listed machines; fix: state that a typed run opens nothing elsewhere and holds a loaded start, and scope the placement sentences to the path that still places.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: session-per-change-doc, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 82c0692 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 82c0692 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 82c0692 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 82c0692 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
