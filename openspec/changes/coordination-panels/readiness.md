<!-- devkit-stage readiness result=passed attempt=26 commit=aeb023a788954ac65ef183c5ecbf2a3a04e34288 -->
# Readiness review: coordination-panels

Round 26, on HEAD `aeb023a7`. HEAD revises the plan to attempt 21 in answer to round 25's two blockers and
four optional notes. The revision rewrites D-15's panel table with each case's old and new values, gives
every in-progress row the `state` key (`null` on a row open on another machine) in the ADR's decision 2,
D-1, D-4, D-22, T-25 and both spec deltas, and edits tasks 5.7d and 5.7e.

What I read:
- `git diff 5d32ecea HEAD -- openspec/changes/coordination-panels docs/adr`.
- `plugins/panel/hooks/panel.test.tsx`: the harness (`:117-234`), the helpers (`:242-246`, `noStatesWhen`
  `:437`, `pausedBy` `:571`, `keptAfter` `:630`, `onFeat` `:884`, `flowRuns`, `mark`, `idOf` `:1188-1207`,
  `unreadShown` `:1570`), and every line that asserts a run (`w.runs`, `nodeRuns`, `boardRuns`,
  `stateRuns`, `stateIds`, `flowRuns`, `maxActive`, `mark`) or stubs `w.state`.
- `plugins/panel/hooks/model.ts:46-100` and `:141`, `model.test.tsx:55-72`, `register.tsx:130-150`.
- `plugins/openspec/hooks/change-loop.mjs:984-1020` (`changeState`) and `:2122-2152` (`stateEntries`).
- `plugins/openspec/hooks/roadmap-board.test.mjs:38-60` (test worlds), `:205-209`, `:298-310` and
  `:480-527` (T-20 and its helpers).
- `openspec/config.yaml`: the readiness rule (written only by this agent) and the "Existing tests" context
  rule (`:40`), which I applied.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `python3 scripts/check.py`, before finishing.
- No test file. I settled every claim by reading the code.

The caller gave facts and suggested no verdict. Unlike the caller's "the working tree is clean", `git status`
shows five untracked files under `proof/` (`gate-5-merged.txt`, `live-run-A*.txt`, `live-run-B*.txt`).
They are evidence, not plan files, so they do not affect this review.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. Both round-25 blockers are closed, and the spot checks of the changed cases match
  the test file.

## 2. Scope validation
Classification: correct. The revision only makes the row contract uniform (`state` on every row) and
completes the test lists. It adds no behaviour and no read. No findings.

## 3. Proposal review
No findings. The proposal changed only its stage header.

## 4. Design review
I checked the revised claims against the code:
- **One key set per row.** `changeState` returns the same eight keys on every path (`change-loop.mjs:1021`).
  `stateEntries` adds `change`, `script`, `root`, `branch` and `stages` at `:2151` on every path (`stages`
  is `?? null`). So with `state` on every row, local or remote, `.roadmaps[].groups.inProgress[]` prints
  one key set. T-20's `expected.size === 1` (`roadmap-board.test.mjs:523`) holds as D-15 says. The round-25
  conflict is gone.
- **Which entry wins (D-5, `design.md:307-311`).** "The change's own read wins" matches
  `register.tsx:144-145`, where `answers[shownId]` and `answers[own]` overwrite the board's set.
- **`stateIdsOf`.** Its only references are `model.ts:141` and `register.tsx:24,139`. No test names it, so
  removing it as 5.7e says breaks no test.
- **T-23's precondition** is now written (`design.md:604-608`), matching `runOfId` at `change-loop.mjs:2127`.
- **The test worlds.** `machinesWorld` has an action only for `aaa` (`roadmap-board.test.mjs:59`). `bbb`
  and `ccc` are remote, so they get `state: null`, and `aaa` gets an entry from `agentAct`.

## 5. Specs review
`roadmap-coordination` "The state entry on an in-progress row" and `devkit-panel` "The board's rows carry
the states" now both say that a row open on another machine carries `state` null. This agrees with the ADR's
decision 2, D-1, D-4 step 2 and T-25. No findings.

## 6. Tasks review
5.7d names the changed T-1, T-12 (`:207-210` and `:308`), the phases case, T-22 and T-20, and says that
`:520-527` holds. 5.7e names the harness fill (`machine` null rows from `w.state(id)`, remote rows
`state: null`), the D-15 table, `stateIdsOf`'s removal and D-5's precedence.

I spot-checked the old values in D-15's table (`design.md:986-1006`) against `panel.test.tsx`, and
re-derived each new value under D-22:
- `:363` git, board, state: the new value drops the state read.
- `:374` two `--lang` pairs become one.
- `:463` `toHaveLength(8)`: `onFeat` gives one `feat` read on each of the four triggers, so 4.
- `:622` 1 becomes 0.
- `:639` `['a','b','a','b']`: the new value `['feat','feat']` is the read on open and the read on the turn.
- `:958` `['feat','a']` becomes `['feat']`.
- `:970` and `:974` `maxActive` 4 become 2: git answers first, then the board runs beside the held `feat`.
- `:973`, `:1015`, `:1026`, `:1523` and `:1593`: the board ids drop out.
- `:1609` stays (shown change and session's change). `:1621` becomes `['feat']`.

The counts add up: 22 rows change (19 changed and 3 retired), and 91 stay.

One classification in the table is inaccurate, but it does not change what an implementer edits. Section 10
has the details.

## 7. Omission detection
Covered:
- validation (version 1, `state` null);
- error handling (a failed board keeps the earlier board's entries; a null row draws as never read, with no
  error line);
- idempotency (read-only);
- compatibility (`version` stays 1 before the first release);
- test strategy and evidence (T-23 to T-26, the D-15 table, runs A and B again).

One parser detail is left to inference: what `parseBoard` does with a row whose `state` is absent or not an
object. Section 10 has the note.

## 8. Execution risks (top 5 failures)
1. Cause: `parseBoard` reads a row's `state` with rules that differ from `parseState`'s entry mapping
   (`model.ts:82-100`). Impact: a board entry and an own-read entry for the same change draw differently.
   Prevention: reuse the entry mapping, with null for a non-object (section 10).
2. Cause: the re-targeted `keptAfter` keeps its old drawn-line expectations. With `onFeat` the pane opens on
   `feat`'s change panel, so `statusLines` prints that panel and not the `Em andamento · 2` group. Impact: a
   red run whose cause is the test, not the code. Prevention: rewrite both expected line lists from the
   change panel and band text (D-11 #1), as the table cell says.
3. Cause: the harness fill puts an entry on a remote row. Impact: a remote line draws dots that the contract
   says it has none of. Prevention: already in 5.7e (fill only `machine` null rows).
4. Cause: T-23 runs on test data where another roadmap's run records a change. Impact: a false inequality.
   Prevention: already in 5.7d (each change in its own roadmap's run).
5. Cause: run B's 15 s bound misses again. Impact: the work stops at the coordinator. Prevention: already in
   D-12, 6.1 and 6.2.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low — `design.md:973` and `design.md:1001-1002`. The text says 40 cases count runs and that "the
  remaining 65" have no run count. That is false for eleven cases, which assert runs and are not in the
  run-counting row:
  - `:445`-`:448` (`noStatesWhen`, `stateRuns` empty);
  - `:605` and `:608` (`pausedBy`, `boardRuns`);
  - `:1551` (the change-loop runs after a press, through `mark`);
  - `:1582`-`:1585` (`unreadShown`, `flowRuns` empty).

  Each value still holds under D-22, so no test edit is missing. Correct the count, or add these to the
  "unchanged" row, so the table stays a true claim.
- [ ] Low — `tasks.md:481-482` (5.7e). Say that `parseBoard` maps an object `state` with `parseState`'s entry
  fields, and that it maps an absent or non-object `state` to null. `model.test.tsx:69-71`'s input has no
  `state` key but its new expected value has `state: null`.
- [ ] Low — `design.md:960` (T-12 pure). Besides `state: null` on `bbb` and `ccc`, the local `aaa` row gains
  its `agentAct` entry. Name it, so the new expected value is not inferred.

## 11. Explicitly out of scope
- [ ] A full recapture of `fixtures/board.ts` (5.7d gives the reason).
- [ ] Any change to what `change-loop.mjs state` prints.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. Run B is over its bound because two derivations run in series
   (D-12, D-22).
2. Is the result measurable? Yes. 15 s for runs A and B, from the stream's timestamps.
3. Are error behaviors defined? Yes. A null row draws as never read with no error line, and a failed board
   keeps the earlier entries.
4. Are edge cases covered? Yes. They include the remote row, the missing action, the id with two sources and
   the run file precondition.
5. Are dependencies clear? Yes. The order is 5.7c, 5.7d, 5.7e, 5.8, then phase 6.
6. Are contracts defined? Yes. Every row has the four keys `id`, `machine`, `phases` and `state`, and
   `version` is 1.
7. Can two developers interpret this differently? Only on `parseBoard`'s handling of a malformed `state`
   (section 10), and that does not change what the board prints.
8. Are any decisions implicit instead of written? Only the parser detail of section 10.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? At most the re-targeted `keptAfter`
    lines, which 5.7e already marks as changed.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory. The three Low notes of section 10 can go in with 5.7d and 5.7e.
- Main risk if ignored: the D-15 table's run-counting claim stays inaccurate for eleven cases whose values
  hold.
