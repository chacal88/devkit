<!-- devkit-stage readiness result=passed attempt=22 commit=599dc5baa666986ace1134009a5d1868e0a59d6e -->
# Readiness review: helper-conductor (round 22, tasks 7.12 to 7.14, D-34)

## Decision

- Status: APPROVED

Blockers: 0. `openspec validate helper-conductor --strict` is valid; `python3 scripts/check.py` prints `all checks passed`.

## Scope

correct. The delta adds only what defect 9 of the Mac's re-run needs: the boarded end recorded as `boarded`, the merged train dropping boarded holds, two follow-up lines for findings set out of scope. Proposal (lines 76, 89, 157), design D-34, the roadmap-conductor spec delta (requirement at line 427 and its scenarios) and tasks 7.12 to 7.14 agree. The tasks table (line 62) maps AC-18 to 7.12 and 7.13, and 7.8 and 7.9 follow 7.14.

## Claims checked against the code at HEAD (599dc5ba changes only the plan)

- The cause is real. `OWNER_STEP` is a non-exported `const` at `change-loop.mjs:1148` with `boarded: 'waiting-train'` (`:1150`); the owner end is `waiting('waiting-for-owner', OWNER_STEP[step], ...)` at `:1485`; `waiting` passes its key as `why` (`:1242`, `finish` `:1238-1240`). `helperEnd` tests `why === 'boarded'` at `roadmap-loop.mjs:1438`, a value nothing emits, then falls to `safeGate` and `GATE_OF_WHY['waiting-train']` = `train` (`change-loop.mjs:869`), writing the owner line and the `owner` hold (`:1445-1447`). `facts.boarded` (`run-file.mjs:247`) and rule 4a (`:287-288`) therefore never fire. The existing test at `roadmap-loop-conductor.test.mjs:995-996` hand-makes `why: 'boarded'`; it is the only `why: 'boarded'` in the hooks folder, so 7.12's `grep -c` check reaches 0.
- The generalization "every OWNER_STEP value is a GATE_OF_WHY key" holds. The nine values (`waiting-merge`, `waiting-archive-merge`, `waiting-archive-merges`, `waiting-review-dispute`, `waiting-merge-test-branch`, `waiting-merge-base`, `waiting-train`, `waiting-retro`, `waiting-by-hand`) are all keys at `change-loop.mjs:865-871`; the approval keys (`:1479`) and the budget key (`:1283`) are too.
- D-34's table, row by row against the cited lines. `roadmap-loop.mjs:1425-1427` (held), `:1433` (github, with `why === 'train'` params), `:1434` archived, `:1435` not-delivered, `:1436` blocked, `:1438` boarded, `:1439-1447` owner gate: all as stated. Emitters: `:879`, `:894-896`, `:1536` (held); `change-loop.mjs:1471` (github, `what` from `TRAIN_WAITS` at `:1060`), `:1253` (silent), `roadmap-loop.mjs:1469` (`mergeGate`), `change-loop.mjs:1318`/`:1474`/`roadmap-loop.mjs:1572` (archived), `:1274` (K2 through `blocked` `:1241`), `:1473` (`BLOCKED_STEP`), `:1315`, `:1429`, `roadmap-loop.mjs:1516`, `:1537`, `:1573`; `:1589`, `:1585`, `:164`/`:641`/`:2251`, `:2060`; sweep `:1274-1278`, `waiting(id)` `:1310-1312`, `runFiles` use `:1303`. All match. The two "no" rows are true: the `boarded` hold is never written, and `train-end --kind merged` (`:1898-1900`) sets `train.hold` to null and leaves every `boarded` hold; `run-file.mjs:282` makes `boarded` never ready.
- The merged-train rule fits the code. `trainEndCmd` (`:1888-1916`) already deletes a `boarded` hold for `conflict` in its own `updateRun` per change (`:1908-1911`); the new drop is the same shape over `runFiles(start)` (`run-file.mjs:76`) before those writes, so `red` still ends `blocked` with `train-red`. The three K rows (`:937`, `:953`, `:969`) are the existing `train-end` tests.
- `HELD_FOR_TRAIN`: the literal `'train'` appears exactly at `:1278`, `:1433`, `:1469`, as D-34 says, all in `roadmap-loop.mjs`. `conductor AC-22 train-merge` is at `roadmap-loop-conductor.test.mjs:1340`. `rowOf` and `run` are exported by `test-fixtures.mjs:798-799`. K2's builder at `change-loop-next.test.mjs:612-616` matches the plan's description (stage pending `no-file`, `after: 'tasks/tasks@before'`).
- The test-map: no file is added or moved; `roadmap-loop-conductor.test.mjs` and the hooks are already keyed in `scripts/test-map.json` (`:40`). `openspec/roadmaps/coordinator.md` is on `origin/main` and not in this worktree, as 7.14 says; its merge comes before 7.8.

## Findings

1. Low, Fix during implementation. `design.md` D-34's second finding (b) block cites K1 as `change-loop.mjs:1268`; the `no-progress` end is built at `change-loop.mjs:1269` (`:1268` is `if (!after) return action;`). The cited text goes verbatim into a roadmap line only as prose without the line number, so no behaviour changes. Correct the anchor when the design is next touched.
2. Low, Fix during implementation. Task 7.12's check pattern `^conductor (AC-18|AC-4|AC-7|AC-15 sweepRun|AC-19|AC-20|AC-22 train-merge)` selects whole families; it passes only if the new `AC-4`/`AC-7` rows keep those prefixes, which their names do. No change needed beyond keeping the names as written.

## Mandatory questions

1. Problem defined: yes, a reproduced defect with the offline reproduction named. 2. Measurable: red at 9fa54e09, then green, and the two `grep -c` checks. 3. Error behaviour: the `red` and `conflict` paths and the not-delivered K2 end are pinned. 4. Edge cases: archive boarding, a change boarded after departure (one extra drive, stated), a session that omits ids (hence no `--carried`). 5. Dependencies: 7.12 and 7.13 before 7.14, all before 7.8 and 7.9. 6. Contracts: the table, the exported frozen `OWNER_STEP`, the literal follow-up lines. 7. Two readings: no. 8. Implicit decisions: none that change behaviour. 9. The tasks deliver the proposal's fixes. 10. Discovered late: the Mac's re-run of 6.4 on the fixed code, already planned.

## Top production risks

A change boarded after a train departed loses its hold and is driven once more (accepted). The `train-end merged` drop is wider than the carried set (fails safe). A renamed `OWNER_STEP` key moves the reader with it, by design. The coordinator.md merge may collide on a round label (7.14 takes the next free one).
