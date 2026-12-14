<!-- devkit-stage retro result=passed attempt=1 commit=c8b2d7e990de2473149af883c6599709a983aff3 -->
## Retro: ship-change-skill-reader-map

1. Went wrong:
   - The plan listed several forms for the new reader function (`const`, `let` or `var`, `async`, a bare
     parameter, `...name`, never a quoted part), and the tests used one of them. Round 2 rejected the
     change for it, and round 3 needed the owner.
   - The first plan did not say which static reads stay unseen; two reviewers found them in round 1.
   - The line `ship-change-skill-reader-map` of `openspec/roadmaps/suite.md` was already ticked as
     delivered by `specs-strict-map-every-spec` when this package picked it up.
   - Review nits left open: a doc comment attributed to the previous export, `resolve(REPO_ROOT, ...)`
     not named among the unseen static forms, `liveDocumentReads` repeating the walk of `liveReaders`,
     and `evidence.md` counting three merges of `main` where there were four.
2. Better next time: turn every listed form and refusal of a new predicate into its own test row before
   the first review, and drop each one in a mutation. The derivation now lives inside
   `guard.test.mjs`; a next edit of it could move it to a module of its own.
3. Remember: a predicate's listed forms are each a test row.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Each form a new predicate reads or refuses needs its own test row | process-friction | rule | project |
| 2 | Tests that read `openspec/config.yaml` are missing from `devkit.delivery.live`, the trigger ADR 0044 names | bug-class | followup | project |

## Proposed updates

### `CONTRIBUTING.md` (process-friction)
A new predicate's listed forms each get a test row and a mutation. Added as its own paragraph after the one about deleting a test file.
- before: (no rule)
+ after: A plan that lists the forms a new predicate reads or refuses names one test row per form and per refusal in its test table, and the phase's scratch mutations drop each of them in turn: a form with no row of its own is removed without any test going red.
- Answer: approved
- Applied: yes
delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"

### `openspec/roadmaps/suite.md` (bug-class)
A new open line under a new round, numbered after the last round of the roadmaps.
- before: (no line)
+ after: - [ ] delivery-live-config-readers — found by ship-change-skill-reader-map's review (2026-12-14): 11 of the 18 suite tests listed under `files["openspec/config.yaml"]` of `scripts/test-map.json` are not in `devkit.delivery.live` of `openspec/config.yaml`, so a pull request of `openspec/` files merged off the train does not run them (ADR 0044, decision 13 and its review trigger); add the readers to the command, or derive it from the map. Test: a live reader of a live document left out of the command fails a test.
- Answer: approved
- Applied: yes
delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
