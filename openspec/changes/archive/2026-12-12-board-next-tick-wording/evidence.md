<!-- devkit-stage evidence result=passed attempt=2 commit=644c6d8a5e9a94937b21c71b05c89a1789e37c52 -->
Commit: 644c6d8a5e9a94937b21c71b05c89a1789e37c52

# Evidence

Change: `board-next-tick-wording`

## Verification

This verification covers the change after the fix of review round 1 (phase 3 of `tasks.md`: a named
roadmap's no-session row names the roadmap). It ran no test file, no `scripts/test-suite.mjs` and no
`train-head.mjs`: the test results are read from the output saved under `proof/`. The evidence gate of
the fix ran at `347b8cb9`, after the last merge of `origin/main` (`d38f61f0`).
`git diff --stat 347b8cb9 HEAD` lists three files, all under `openspec/changes/board-next-tick-wording/`
(`merge-check.json`, `proof/own-files-fix.txt` and the ticks of 3.6 and 3.7 in `tasks.md`), so that gate
ran on the code verified here. `openspec validate` and `python3 scripts/check.py` were run by this
verification at the commit above; both exited 0 ("Change 'board-next-tick-wording' is valid", "all
checks passed").

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `--concurrency=3` at `a0896fcb`, before the fix; `proof/own-files-direct.txt` holds the `selected` lines; `suite: 40 files, 2958 tests, 2958 pass, 0 fail, 981.2s, concurrency 3`; `exit=0` |
| 2.1, 3.6 validate | `openspec validate board-next-tick-wording --type change --strict` | pass: "Change 'board-next-tick-wording' is valid", exit 0 |
| 2.2, 3.6 names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| 2.3 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `--concurrency=3` at `8930db48`, before the fix; `proof/own-files.txt` holds the `selected` lines; `suite: 82 files, 5687 tests, 5687 pass, 0 fail, 1335.9s, concurrency 3`; `exit=0` |
| 3.7 evidence gate of the fix | `node scripts/test-suite.mjs --own-files` | pass: run with `--concurrency=3` at `347b8cb9`; `proof/own-files-fix.txt` holds the `selected` lines; `suite: 82 files, 5696 tests, 5696 pass, 0 fail, 1577.5s, concurrency 3`; `exit=0` |

The 3.7 gate selects the `direct` set too, so phase 3 has no separate `--direct` gate (task 3.7). Before
it, at the same head, `proof/own-files-fix.txt` records three lone file runs, each with 0 failing tests:
`roadmap-loop-sessions.test.mjs` (124 of 124), `change-loop-next.test.mjs` (124 of 124) and
`roadmap-loop.test.mjs` (124 of 124).

### Acceptance criteria

Test names below that start `sessions board wording:` are in
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; that file, `roadmap-loop.test.mjs`,
`roadmap-loop-conductor.test.mjs` and `change-loop-next.test.mjs` are among the `selected` lines of the
3.7 gate. "Real run" is the `status` command of `roadmap-loop.mjs` on a scratch project with a
hand-written run file, saved in `proof/board-rows.txt`. Its AC-1, AC-3 and default-roadmap AC-2 cases
ran at `ffbdccaf`, before the fix (which changed only the no-session branch of the row); its
named-roadmap case ran at `20aa2c41`.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | On the board of an items run, a ready open change whose item holds a live session reads, in `en` and `pt-BR`, that it goes on in its own session, and nothing about a tick | `en`: test "an item with a live session reads that the change goes on in its own session, and its state is unchanged" matches the row and asserts it holds no `tick`; the real run showed, under "Under way", `a   goes on in its own session`. `pt-BR`: the same test matches the row and asserts it holds no `disparo`; the real run showed, under "Em andamento", `a   segue na própria sessão`. State unchanged: the same test and `status --board` of the real run give `running` with the reason `ready` | pass |
| AC-2 | On the same board, a ready open change with no live session (lost, refused, not started yet, or not an item of the run) reads that it has no session and which command, typed again, starts one: `/devkit roadmap` for a change of the default roadmap, its row byte for byte as before, and `/devkit roadmap <name>` for a change of the named roadmap `<name>` | Lost, refused, not started yet and not an item of the run: test "an item with no live session reads that the change has no session and what to type" runs each of the four in `en` and `pt-BR`; the real run showed, for each, `has no session: type /devkit roadmap again to start one` and `não tem sessão: digite /devkit roadmap de novo para abrir uma`. Default roadmap byte for byte: test "the tick text is unchanged and the two session texts exist in both languages" pins both literals with `/devkit roadmap`, and the test "roadmap-loop status: nothing written" of `roadmap-loop.test.mjs` matches the `en` row of a typed run. Named roadmap: test "a change of a named roadmap with no session reads the command with its name, and the default row stays" runs the real `status` command in `en` and `pt-BR`; the real run at `20aa2c41` showed `a1   has no session: type /devkit roadmap alpha again to start one · roadmap alpha` and `a1   não tem sessão: digite /devkit roadmap alpha de novo para abrir uma · do roadmap alpha`, with `a` on the same board still reading the bare command in both languages, and `a1` as `running` with the reason `ready` on `status --board` | pass |
| AC-3 | On the board of a run that records its scheduled task, the same change still reads `running.next-tick`, byte for byte | Task run with no item: the unchanged test "conductor AC-7 board: ..." of `roadmap-loop-conductor.test.mjs`, and the real run. Task run whose item holds a live session: test "a task run whose item holds a live session still reads the tick row" in both languages, and the real run. Both real-run cases showed `goes on at the next tick of the run` and `segue no próximo disparo da rodada`. Byte for byte: test "the tick text is unchanged and the two session texts exist in both languages" compares both literals; `git diff d38f61f0 HEAD` of `change-loop.mjs` only adds four lines and leaves `running.next-tick` as it was | pass |

### Red before the code

`proof/red-green.txt`, both rounds, single-file filtered runs:

- Phases 1 and 2: at `c4548f58` (tests only) the status test of `roadmap-loop.test.mjs` failed
  (`suite: 1 files, 1 tests, 0 pass, 1 fail`) and the four new tests gave `1 pass, 3 fail`, the passing
  one being the task run that keeps the tick row, as task 1.1 expects. After the code the same
  selections gave `1 pass, 0 fail` and `4 pass, 0 fail`.
- Phase 3: at `e24d9a62` (tests only) the five board-wording tests gave `3 pass, 2 fail`, the failing
  ones being the named-roadmap test and the text test, as task 3.1 expects. After the fix the saved
  summaries read `12 tests, 12 pass`, `4 tests, 4 pass` and `5 tests, 5 pass`, each with 0 fail.

### Note on the check of task 3.2

Task 3.2 says `grep -c "{command}" plugins/openspec/hooks/change-loop.mjs` prints 2. It prints 4. Two of
those lines are template literals that were already there at `9dff8550`, where the same count prints 2;
the two added lines are the two texts of H-7. The code is as H-7 states; the count written in the task
is what is wrong. This was recounted by this verification.
