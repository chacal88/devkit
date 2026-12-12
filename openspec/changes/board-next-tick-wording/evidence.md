<!-- devkit-stage evidence result=passed attempt=1 commit=ffbdccafd575587e37d3ca8257e5d4a6326ea723 -->
Commit: ffbdccafd575587e37d3ca8257e5d4a6326ea723

# Evidence

Change: `board-next-tick-wording`

## Verification

The test gates were run by the conducting session and are read here from their saved output; no test
file was run by this verification. The phase gate ran at `a0896fcb` and the evidence gate at
`8930db48`, after the last merge of `origin/main` (`e06cb94e`). `git diff --stat a0896fcb HEAD` and
`git diff --stat 8930db48 HEAD` list only files under `openspec/changes/board-next-tick-wording/`
(ticks, proof files and the merge-check record), so both ran on the code verified here.
`openspec validate` and `python3 scripts/check.py` were run by this verification at the commit above;
both exited 0.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `--concurrency=3` at `a0896fcb`; the `selected` lines are in `proof/own-files-direct.txt`; `suite: 40 files, 2958 tests, 2958 pass, 0 fail, 981.2s, concurrency 3`; `exit=0` |
| 2.1 validate | `openspec validate board-next-tick-wording --type change --strict` | pass: "Change 'board-next-tick-wording' is valid", exit 0 |
| 2.2 names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| 2.3 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `--concurrency=3` at `8930db48`; the `selected` lines are in `proof/own-files.txt`; `suite: 82 files, 5687 tests, 5687 pass, 0 fail, 1335.9s, concurrency 3`; `exit=0` |

### Acceptance criteria

Test names below start `sessions board wording:` and are in
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; that file, `roadmap-loop.test.mjs` and
`roadmap-loop-conductor.test.mjs` are among the `selected` lines of both gates. "Real run" is the
`status` command of `roadmap-loop.mjs` on a scratch project with a hand-written run file, saved in
`proof/board-rows.txt`.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | On the board of an items run, a ready open change whose item holds a live session reads, in `en` and `pt-BR`, that it goes on in its own session, and nothing about a tick | `en`: test "an item with a live session reads that the change goes on in its own session, and its state is unchanged" matches the row and asserts it holds no `tick`; the real run showed, under "Under way", `a   goes on in its own session`. `pt-BR`: the same test matches the row and asserts it holds no `disparo`; the real run showed, under "Em andamento", `a   segue na própria sessão`. State unchanged: the same test and `status --board` of the real run give `running` with the reason `ready` | pass |
| AC-2 | On the same board, a ready open change with no live session (lost, refused, not started yet, or not an item of the run) reads that it has no session and that typing `/devkit roadmap` again starts one | Test "an item with no live session reads that the change has no session and what to type" runs each of the four variants in `en` and `pt-BR`. The real run showed, for each, `has no session: type /devkit roadmap again to start one` and `não tem sessão: digite /devkit roadmap de novo para abrir uma`: lost; refused by the host; not started yet (also the typed-run test "roadmap-loop status: nothing written" of `roadmap-loop.test.mjs`); not an item of the run | pass |
| AC-3 | On the board of a run that records its scheduled task, the same change still reads `running.next-tick`, byte for byte | Task run with no item: the unchanged test "conductor AC-7 board: ..." of `roadmap-loop-conductor.test.mjs`, and the real run. Task run whose item holds a live session: test "a task run whose item holds a live session still reads the tick row" in both languages, and the real run. Both real-run cases showed `goes on at the next tick of the run` and `segue no próximo disparo da rodada`. Byte for byte: test "the tick text is unchanged and the two session texts exist in both languages" compares both literals; `git diff e06cb94e HEAD` of `change-loop.mjs` only adds four lines and leaves `running.next-tick` as it was | pass |

### Red before the code

`proof/red-green.txt`: at `c4548f58` (tests only) the status test of `roadmap-loop.test.mjs` failed
(`suite: 1 files, 1 tests, 0 pass, 1 fail`) and the four new tests gave `1 pass, 3 fail`, the passing
one being the task run that keeps the tick row, as task 1.1 expects. After the code the same
selections gave `1 pass, 0 fail` and `4 pass, 0 fail`.
