Verdict: approved
Commit: 47b3d4495dcb9ac04259701444f3a2c4bb707f2e

## Architecture review — train-head-gate, round 2 (d3a50cfd..HEAD)

### Findings
- [blocking] plugins/openspec/skills/ship-change/SKILL.md:61 — friction: the `verify` step carried `next.trainHead`, but the `ship-change` `verify` row dispatched `pr-verifier` with a fixed sentence that passed none of it - why: contract changed with a consumer left behind; a delivery driven by `ship-change` recorded no `train head` row and looped on `verify` - direction: have the `verify` row hand `next.trainHead` to the verifier when present, without repeating it where the devkit loop's brief already holds it. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [important] plugins/openspec/hooks/change-loop.mjs:1081 — friction: the red brief of `fix-train-head` (and the `red` half of the `ship-change` row) asserted one cause, asked only for a test fix and named neither the saved output nor the evidence row - why: the implementer was steered away from merging the base and from the failure text - direction: name the recorded output and row, present the join rewrite as the usual cause and allow a base merge. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [important] plugins/openspec/hooks/train-head.mjs:107 — friction: `numberedAt` rewrote the numbered-record rule that `ownRecords` in release-merge.mjs already exports - why: single owner and leverage - direction: ask the existing owner over `repoReader` for the joined head. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/openspec/hooks/train-head.mjs:69 — friction: the "product paths, or every path when all are release files" filter of `classifyJoin` is still a second copy of `pathsDetail` (plugins/openspec/hooks/train-loop.mjs:319) - why: two readings of the same join answer can drift; design D-8 defers the merge because of sibling changes on train-loop.mjs, so this is context only - direction: once the siblings land, have `pathsDetail` format the paths one shared function selects.

Analyzed (re-review: my four round 1 findings and the branch's own work since `d3a50cfd`; what `origin/main` brought is not judged):

- F1: the `ship-change` `verify` row now ends the prompt with the quoted `trainHead` sentence when `next.trainHead` is set and the prompt does not already hold it. The quoted words match the trigger of the `pr-verifier` bullet, and a T14 case pins the row against the three copies of the agent. `proof/handoff-summary.txt` records the real runs of the revised hand-offs.
- F2: `trainHeadBrief(detail, id)` and the `ship-change` `fix-train-head` row both name `proof/train-head.txt` and the `train head` row, give the join rewrite as the usual cause and allow the base merge; `decide` passes `ctx.id`, and `rejoinBrief` ignores the second argument.
- F3: `numberedAt` asks `ownRecords(repoReader(root), head, records)` and lists and matches no names of its own; no import cycle was seen on the new `train-head.mjs` to `release-merge.mjs` edge, and `scripts/test-map.json` links `train-head.test.mjs` to `release-merge.mjs`.
- F4: still open as a nit; both filters are unchanged after the merge.
- New lines of the round 1 fixes: `gatesSection` stays private beside `tableRows` and reuses `fencedLines` (`acceptanceSection` reads another heading by other rules, so no existing owner was passed over). `ciTrainHeadApart` is called by `checkOne`, adds no module import (one name, `readTrainSetting`, from `guard.mjs`) and only tightens which rows count as gate rows; `tasksItem` has two production callers, the local one and the CI one. Deletion test: no new module since round 1.
- The merge `9b979b26`: `build` in `train-loop.mjs` still joins through `joinHead` and maps `JoinError` to `TrainError`; the `held` reason of `rejoin-train` and the `draft-pr` row of train-draft-boarding sit after TH2 and TH1 in `nextStep`, which design D-6 states and J1 to J7 name; `boardedSet` lists a draft as skipped only on `draft-pr`. `flow-check.mjs` still reads no gate row, as D-6 records.
- Structural decisions: ADR [train-head-gate] holds them; no conflict that needs a superseder was found.

No test was run in this review; the gate, simulated-head, mutation and hand-off results are the ones recorded in `evidence.md` and `proof/` (read in part, not rerun).

### Summary
- 4 findings (1 blocking, 2 important, 1 nit) + 0 praise; open: F4; fixed: F1, F2, F3; refuted: none
