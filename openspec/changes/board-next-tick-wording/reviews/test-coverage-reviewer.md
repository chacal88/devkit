Verdict: approved
Commit: 616b42fb4ed5e7d4539ab0553b70df8fbc58faf9

## Coverage analysis — board-next-tick-wording (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:495 — [3] No test renders the ready row of a change that a named roadmap's items run holds (H-2 says it gets the same words through status-roadmap-row): the otherRuns fixtures found are empty or task runs, so a later break of the items or task hand-over on this path alone would leave the new tests green; the branch itself is shared and covered and the call at :495 is unchanged; write in roadmap-loop-sessions.test.mjs (or roadmap-named.test.mjs), a status run with a named roadmap whose run file is an items run, asserting status-roadmap-row around running.item-session.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:1302 — T1 to T3 drive the real status command over a run file in both languages and match the whole row of `a`: the lost variant keeps its session string, the no-item variant gives another id a live session, and the task-run case keeps a live session, so dropping the lost check, reading any item or testing the session before the task would each turn a test red.

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs`, `run-file.mjs`, `change-loop.mjs`), `docs/openspec-flow.md`

Blocking gaps (8-10 without a plan): 0

Seams checked (read, not executed; mutation runs: 0; no test file was run, the gate results are read from the saved proof):

- `stateRow` task branch (`run.task` not null) -> caught by "sessions board wording: a task run whose item holds a live session still reads the tick row" and by "conductor AC-7 board" (`placed.c` is `running.next-tick`, a task run with no item).
- `stateRow` live-session branch, with `items` handed from `f.run` into the bound object -> caught by "sessions board wording: an item with a live session ..." (row match in `en` and `pt-BR`).
- `sessionOfItem` rule (session a string, `lost` null, the item of this id) -> caught by "sessions board wording: an item with no live session ..." (lost, refused, not started, no item of the run) and, for the typed `run` producer, by "roadmap-loop status: nothing written".
- JSON board and state reason unchanged -> caught by the `status --board` assertion of T1.
- The two new message keys in both languages and the unchanged tick text -> caught by "sessions board wording: the tick text is unchanged ...".
- Named-roadmap row (`boardPlaces` to `stateRow` with `otherRuns`) -> shares the branch above; no test of its own (F1).
- `export` of `sessionOfItem` -> the import in `roadmap-loop.mjs` fails to load without it, so every board test goes red.

Well covered:

- The red run at `c4548f58` (tests only) shows the status test and three of the four new tests failing before the code, the fourth (the task run) passing as the plan expects (`proof/red-green.txt`).
- The real `status` runs in `proof/board-rows.txt` show the seven cases in both languages with the state unchanged.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
