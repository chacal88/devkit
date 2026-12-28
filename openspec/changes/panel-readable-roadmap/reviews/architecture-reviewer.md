Verdict: approved
Commit: 6bfee5de488da086b4800495813dcc8ae3fec2d5

## Architecture review — panel-readable-roadmap (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/board-reads.mjs:91 — friction: `occupiedIds` and `awayIds` repeat the held-places and claim-is-this-machine rule that `probeStates` (plugins/openspec/hooks/roadmap-loop.mjs:2856) still builds by hand - why: single owner (cut, not copy): the probe's selection and the away rule are complements that must stay in step; design.md keeps `probeStates` untouched because of the sibling branch - direction: once that branch lands, have `probeStates` take its held set from `occupiedIds`.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:501 — friction: the loop over `f.away` rebuilds by hand the remote entry (`known`, `where`) that `entriesOf` builds for an `elsewhere` line (roadmap-loop.mjs:227) - why: locality: a field added to a remote entry, such as `waitsForPlace`, has to be added in two places - direction: give both callers one builder of the remote entry when `entriesOf` is next edited.
- [nit] plugins/panel/hooks/model.ts:111 — friction: the pane still parses `rounds` and `places` (with `roundOf` and `PanelsRound`), and no drawer reads either once the rounds strip and the places line are gone - why: a replaced piece left on the pane's side of the board contract; the board may keep printing both, as the ADR says - direction: drop them from the pane's parser and types in a cleanup.
- [nit] plugins/openspec/hooks/board-reads.mjs:37 — friction: the roadmap file format now has a second reader, `roadmapLeadOf` with its own round-heading expression, beside `parseRoadmap` in guard.mjs, which owns the format - why: single owner; the two agree today, and design.md keeps `parseRoadmap` unedited on purpose - direction: move the lead grammar, or at least the heading expression, next to `parseRoadmap` if the format grows again.
- [nit] plugins/panel/hooks/roadmap-panel.ts:104 — friction: the pane reads 'being archived' from a line being in no group and no `outsideLines` row, the absence that `boardPlaces` leaves for an open line with an archived change - why: seam: a later placing with a null group would be drawn with these words; design.md D-8 declares the inference - direction: if another null-group case appears, have the board name the state on the open line.

Analyzed:

- **Owners.** The board's new keys sit on `boardJsonOf` and `outsideJsonOf`. The names, commit day and away rule sit in `board-reads.mjs`, which uses the pack's git seam (`execGit`). The pane gets every name and text from the board and parses no roadmap or data file (ADR 0042 decision 2).
- **Boundaries.** `claimsPlace` is off by default and only the two status boards pass it, so no run, conduct or probe path changes placing; `classifyLines` is not edited. The pane stays read-only: `pick` writes one atom.
- **Contract consumers enumerated.** `status --board` is read by the panel (`parseBoard`, the roadmap panel, the band, the row states in `register.tsx`): keys are only added, `version` stays 1, a board with no `left` draws the update line, and a row that moves to another machine drops out of the states the pane keeps for this clone's rows, so the banner does not count it as waiting. `item.text` readers keep the lead, as listed in design.md D-2.
- **Deletion tests.** `board-reads.mjs`: passes (inlining it would push the lead grammar, data-file tolerance, away rule and commit-day parsing into `roadmap-loop.mjs`). The `press` and `choices` row kinds: pass. `choicesOf`, `selectedOf` and `bannerFigures`: pass (pure rules with their own order).
- **ADR.** The structural decisions are recorded in ADR [panel-readable-roadmap], with `Amended by` lines on 0017, 0039, 0042, 0056 and 0059.

No test suite or test file was run, as the round requires.

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 0 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
