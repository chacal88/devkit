Verdict: approved
Commit: 7fddce2062a62a89bf14464f5e205606d1ab78c0

## Architecture review — panel-readable-roadmap (round 2, 6bfee5de..HEAD)

### Findings
- [nit] plugins/openspec/hooks/board-reads.mjs:91 — friction: `occupiedIds` and `awayIds` repeat the held-places and claim-is-this-machine rule that `probeStates` (plugins/openspec/hooks/roadmap-loop.mjs:2856) still builds by hand - why: single owner (cut, not copy): the probe's selection and the away rule are complements that must stay in step; design.md keeps `probeStates` untouched because of the sibling branch - direction: once that branch lands, have `probeStates` take its held set from `occupiedIds`.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:501 — friction: the loop over `f.away` rebuilds by hand the remote entry (`known`, `where`) that `entriesOf` builds for an `elsewhere` line (roadmap-loop.mjs:227) - why: locality: a field added to a remote entry, such as `waitsForPlace`, has to be added in two places - direction: give both callers one builder of the remote entry when `entriesOf` is next edited.
- [nit] plugins/panel/hooks/model.ts:111 — friction: the pane still parses `rounds` and `places` (with `roundOf` and `PanelsRound`), and no drawer reads either once the rounds strip and the places line are gone - why: a replaced piece left on the pane's side of the board contract; the board may keep printing both, as the ADR says - direction: drop them from the pane's parser and types in a cleanup.
- [nit] plugins/openspec/hooks/board-reads.mjs:37 — friction: the roadmap file format now has a second reader, `roadmapLeadOf` with its own round-heading expression, beside `parseRoadmap` in guard.mjs, which owns the format - why: single owner; the two agree today, and design.md keeps `parseRoadmap` unedited on purpose - direction: move the lead grammar, or at least the heading expression, next to `parseRoadmap` if the format grows again.
- [nit] plugins/panel/hooks/roadmap-panel.ts:104 — friction: the pane reads 'being archived' from a line being in no group and no `outsideLines` row, the absence that `boardPlaces` leaves for an open line with an archived change - why: seam: a later placing with a null group would be drawn with these words; design.md D-8 declares the inference - direction: if another null-group case appears, have the board name the state on the open line.

Analyzed (the lines changed since 6bfee5de and the previous findings):

- **Owners.** Clearing the pick sits in `register.tsx#readOnce`, which owns the `picked` atom and is where a board read lands; `selectedOf` stays a pure rule. The outside row's three-way rule stays in `roadmap-panel.ts#outsideRow`. No new module or home.
- **Boundaries.** The pane still parses no roadmap or data file and writes only `$.state`. No product line under `plugins/openspec/hooks/` changed in the range, only two tests.
- **Contract consumers.** No board key, type shape or command is added, removed or narrowed; `types/index.d.ts` changes a comment. `status roadmap <name>` on a board with no roadmap now prints the roadmap screen instead of a refusal with an empty list. The outside row with no machine, day or state loses its press; the one consumer of that press, the read-only sweep in `panel.test.tsx`, gives its row a state.
- **Inference.** `outsideRow` reads that a row is of this clone from a state being present, and draws no press when none is. design.md, "Review round 1", gives the reason for adding no `here` key to the board, so it is not a finding.
- **Deletion tests.** No new module or home in the range.
- **ADR.** The ADR [panel-readable-roadmap] edits narrow decision 6 to what the code does; no locked record is contradicted.

The five previous findings were not changed by the fixes (`board-reads.mjs`, `roadmap-loop.mjs` and `model.ts` are not in the range, and the `roadmap-panel.ts` line F5 names is unedited) and stand as they were.

No test suite or test file was run, as the round requires.

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 0 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
