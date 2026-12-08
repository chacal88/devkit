<!-- devkit-stage evidence result=passed attempt=1 commit=375768d09a493266fce243a1b5dfccb8c5a23980 -->
Commit: 375768d09a493266fce243a1b5dfccb8c5a23980

# Evidence

Change: `change-state-other-machine` (devkit-lite). Written from the saved runs under `proof/` and from
three cheap commands run at the head above; no test-suite run was made for this file (the machine's suite
slot belonged to another session). The head above differs from `2ba945e7`, the head of `proof/gate-2.txt`,
only in `merge-check.json`, `proof/gate-2.txt` and `tasks.md` (`git diff --stat 2ba945e7 HEAD`: 3 files, all
under `openspec/changes/change-state-other-machine/`), so the gate-2 runs cover the same code.

## Verification

### Gates

Whole-suite note: the `--own-files` run of `proof/gate-2.txt` imports the three touched node test files
(`roadmap-board`, `roadmap-loop-upfront-check`, `roadmap-named`, each on its own `selected` line there) and
ends `suite: 80 files, 5430 tests, 5430 pass, 0 fail`. The earlier run `proof/gate-2-9-stale.txt` (head
`9d6ed0cc`, 79 files, 5337 pass, 1 fail, a `merge-setup.test.mjs` flake under load, 51/51 alone) is
superseded by it and is not a row.

| Gate | Command | Result |
|---|---|---|
| 1.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `proof/gate-1.txt` (run at branch head `38eb0041`, before the later base merges; not re-run at this head), 40 `selected` lines, `suite: 40 files, 3330 tests, 3330 pass, 0 fail, 840.2s, concurrency 3`, exit 0; flags `--own-files --direct --concurrency=3` |
| 1.9 | `python3 scripts/check.py` | train: proven by the train record |
| 2.9 | `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` | pass: `proof/gate-2.txt` at `2ba945e7`: `470 pass`, `0 fail`, `Ran 470 tests across 3 files. [5.38s]`, exit 0; flag: the folder argument is `plugins/panel` |
| 2.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `proof/gate-2.txt` at `2ba945e7`, 80 `selected` lines (the three touched files among them), `suite: 80 files, 5430 tests, 5430 pass, 0 fail, 1324.8s, concurrency 3`, exit 0; flags `--own-files --concurrency=3`, run with `TMPDIR=/var/tmp/devkit-suite` instead of `/var/tmp/ds` |
| 2.9 | `python3 scripts/check.py` | train: proven by the train record |
| 2.9 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 in `proof/gate-2.txt` at `2ba945e7`, and run again at this head, exit 0 with no output |
| 2.9 | `claude plugin validate .` | pass: `Validation passed` in `proof/gate-2.txt` at `2ba945e7` |
| train head | `node scripts/test-suite.mjs --own-files` | pass: result: passed, exit 0, run in this session; head 633998d8aba8399c1c7af85624d037742cede591; numbered docs/adr/0056-change-state-other-machine.md to docs/adr/0056-change-state-other-machine.md; the selected lines and the suite: line in proof/train-head.txt: suite: 80 files, 5430 tests, 5430 pass, 0 fail, 558.7s, concurrency 10 (base ae7a7fb263ad3a174dc88a46fa8a60f4dd636f9a, branch 375768d09a493266fce243a1b5dfccb8c5a23980) |

The train's other part, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs`, is not a gate part of this
change's tasks. `python3 scripts/check.py` was also run at this head (exit 0, `all checks passed`) and
`openspec validate change-state-other-machine --type change --strict` (exit 0, `Change
'change-state-other-machine' is valid`).

### Real git, each touched node test file alone (task 2.5, `proof/real-git.txt` at `38eb0041`)

| Gate | Command | Result |
|---|---|---|
| 2.5 | `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/roadmap-board.test.mjs` | pass: `suite: 1 files, 141 tests, 141 pass, 0 fail, 270.4s, concurrency 3`, exit 0 |
| 2.5 | `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` | pass: `suite: 1 files, 59 tests, 59 pass, 0 fail, 160.0s, concurrency 3`, exit 0 |
| 2.5 | `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/roadmap-named.test.mjs` | pass: `suite: 1 files, 284 tests, 284 pass, 0 fail, 248.4s, concurrency 3`, exit 0 |

### Acceptance criteria

The openspec tests named below are in the files of the real-git rows and in the `--own-files` run of
`proof/gate-2.txt` (0 failing in 80 files); the panel tests are in the `plugin test` run (470 pass, 0
fail). Neither run lists a line per passing test: a test's status is its file's, 0 fail. Each failing
test of the red runs is named in the red rows below.

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `status --json` prints a `state` key (the entry `state` prints, `root` null) for each change this machine claims or that is placed here, `state` null for every other change; unreadable states: every `state` null, other keys unchanged | Variants, each by its own test in `roadmap-loop-upfront-check.test.mjs`, green in `proof/gate-2.txt` and `proof/real-git.txt`: claimed by this machine (J1); placed here though another machine claims it (J2); no claim and no run (J3, null); another machine's claim (J4, null); claim read with no machine name, not held (J7, null); one selected change unreadable, every `state` null, exit 0, other keys unchanged (J5); run files unreadable, every `state` null, exit 0 (J8); through the injected ssh probe (J6); `stateEntries` with `ids` (N1, `roadmap-named.test.mjs`); E1 (`roadmap-named.test.mjs`, `status --json` keeps its four fields and adds `state`). Real run: `proof/real-run-probe.txt`, 5 changes, `n = 4` selected with `state.change` equal to the id and `state.root` null, 1 unselected with `state null` and 7 calls naming it in base2 and branch2, every change's keys `id, where, icon, waitsForPlace, state` in order, the base2 run has no `state` key, `# exit 0`. `proof/real-run-board.txt` run 4: one unreadable selected change, the other clone's `status --json` exits 0 | pass |
| AC-2 | In `status --board`, an in-progress row open on another machine whose machine answered with a `state` carries it, with no `stageResults` and a null `root` | B1 (`roadmap-board.test.mjs`, rows `outsideJsonOf`/board), C1 (`roadmap-loop-upfront-check.test.mjs`, the machine asked once), O1 (outside row, far row from the answer), all green in the files' real-git runs; `proof/real-run-board.txt` run 1: `aaa` and outside `zzz` states equal their `state --change` entries less `stageResults` with `root` null, `deep-equal ... yes`, one `state` ssh call; C4 (outside change on another machine, null when silent) | pass |
| AC-3 | A remote row whose machine did not answer, or answered with no `state`, has `state` null, the board otherwise the same | B2 (no answer), B3 (no `state` key), B4 (null, string or array reads null), B5 (answer does not list the row), B6 (text board and own row unchanged), C2 (machine does not answer), C3 (older probe with no state, text board as before): all green in the files' real-git runs; `proof/real-run-board.txt` runs 2 (silent ssh) and 3 (base pack probe): `aaa` and `zzz` `state: null`, `bbb` row the same, `yes` | pass |
| AC-4 | A row of this clone is unchanged, built from its own action; no ssh probe for it | B6 and B7/B8 (`rowStateOf` for a row of this clone), C1 (the machine asked once, own row unchanged), green; `proof/real-run-board.txt` run 1: `bbb` (this clone) keeps its entry with `root` `/w/bbb`, the same in runs 1 to 4, and the ssh calls are one `state` call for the remote rows | pass |
| AC-5 | The pane draws a remote row that carries a state with stage title, who acts, count, dots, time and `open on <machine>`, no press and no Open link; with no state the row of today | Panel `plugin test` 470 pass, 0 fail (`proof/gate-2.txt`): S1 (roadmap row, both languages), S3 (unnamed machine), S4 (row's state only, never the `states` map), S5 (the real board of design D-10 from `fixtures/remote-run.ts`, cards of `aaa` and outside `zzz`), S6 (no state: no time), S7 (outside block, waiting for the owner), P1 (end to end, no `state --change`, no `change:s` or `open:s` press), P2 (outside row end to end), M1 (`parseBoard` reads the state), K5 to K7 unchanged and green | pass |
| AC-6 | The Now box and who-owes counts ignore a row open on another machine | S2 (accent, tint, Now box, counts and owes line do not count it), S7 (owes line `quem deve: você (2) · agentes (4)`, counts line, Now box and band unchanged), P1 (Now box reads nothing waits, band count 0), all green in `proof/gate-2.txt` (470 pass, 0 fail) | pass |
| AC-7 | Per selected change, the branch's `status --json` adds at most 8 cpu-s, 400 git calls and 6 gh calls over the base, as a back-to-back pair with the load recorded | `proof/timing-loaded.txt` (two alternating pairs, load 13 to 45), 4 selected changes per pair; rows below, one per figure | pass |

AC-7, one row per figure, from `proof/timing-loaded.txt` (delta of the pair over 4 selected changes):

| Figure | Bound | Pair 1 | Pair 2 | Result |
|---|---|---|---|---|
| cpu-s (user plus sys), recorded beside the call counts | 8 per change | 23.4 / 4 = 5.85 | 27.8 / 4 = 6.95 | pass |
| git calls | 400 per change | 1365 / 4 = 341 | 1301 / 4 = 325 | pass |
| gh calls | 6 per change | 17 / 4 = 4.3 | 22 / 4 = 5.5 | pass |

### Tests of the design's table (all green on the branch)

Green means the file's run has 0 fail in `proof/gate-2.txt` and, for the node files, in `proof/real-git.txt`.

| Test | File | Covers | Result |
|---|---|---|---|
| J1 | `roadmap-loop-upfront-check.test.mjs` | claimed by this machine: entry with `root` null, keys in order | pass |
| J2 | same | placed here though the claim names another machine | pass |
| J3 | same | no claim, no run: `state` null | pass |
| J4 | same | another machine's claim: `state` null | pass |
| J5 | same | one unreadable selected change nulls every `state`, exit 0, other keys unchanged | pass |
| J6 | same | through the injected ssh probe, `root` null | pass |
| J7 | same | claim read with no machine name, not held: null | pass |
| J8 | same | run files unreadable: every `state` null, exit 0 | pass |
| N1 | `roadmap-named.test.mjs` | `stateEntries` with `ids`: order, each run file read once, throws on an unreadable one | pass |
| C1 | `roadmap-loop-upfront-check.test.mjs` | board, machine answered: row state less `stageResults`, machine asked once | pass |
| C2 | same | board, machine does not answer: null | pass |
| C3 | same | older probe with no state: null, text board as before | pass |
| C4 | same | outside change on another machine: its answer, null when silent | pass |
| B1 | `roadmap-board.test.mjs` | remote row with an answered state, keys in the probe's order | pass |
| B2 | same | machine did not answer: null | pass |
| B3 | same | answer without a `state` key: null | pass |
| B4 | same | `state` null, string or array reads null | pass |
| B5 | same | answer does not list the row: null | pass |
| B6 | same | a state in the answer changes neither the text board nor a row of this clone | pass |
| B7 | same | `rowStateOf`: own row from its action, remote row `remoteStateOf` | pass |
| B8 | same | `rowStateOf` reads the facts given as `local` | pass |
| B9 | same | `outsideJsonOf`: a claim with no machine name takes the local branch, null | pass |
| O1 | same | `outsideJsonOf` takes each row's state by `rowStateOf` | pass |
| E1 | `roadmap-named.test.mjs` | `round-29 AC-4 ... status --json keeps its four fields and adds state` | pass |
| E2, E3 | `roadmap-board.test.mjs` | comment-only edits; no behaviour to run | no proof: comments carry no behaviour; the file is green (141 pass, real git) |

### Red and green at the base, one test file alone (task 1.3b)

Base `a272fc01` (detached scratch worktree), the branch's seven files copied from head `38eb0041`.
`proof/red-1.txt` (task 1.3, 18 fail of 484 on the earlier base `ff506cc3`) and `proof/red-2.txt` (task
2.2, 7 fail, 462 pass, `# exit 1`) are the earlier records of tasks 1.3 and 2.2 and have no row.

| File | Run | Result |
|---|---|---|
| `roadmap-board.test.mjs` | `proof/red-1-roadmap-board.txt`: `suite: 1 files, 141 tests, 136 pass, 5 fail`, exit 1; failing: B1, B7, B8, B9, O1 | pass: red on the base as the plan expects (5 of 141) |
| `roadmap-loop-upfront-check.test.mjs` | `proof/red-1-upfront-check.txt`: `suite: 1 files, 59 tests, 49 pass, 10 fail`, exit 1; failing: J1 to J8, C1, C4; C2 and C3 not failing | pass: red on the base as the plan expects (10 of 59) |
| `roadmap-named.test.mjs` | `proof/red-1-roadmap-named.txt`: `suite: 1 files, 284 tests, 282 pass, 2 fail`, exit 1; failing: N1 and E1 | pass: red on the base as the plan expects (2 of 284) |
| `model.test.tsx` | `proof/red-2-model.txt`: `134 pass`, `0 fail`, `Ran 134 tests across 1 file`, exit 0 | pass: green on the base as the plan expects (134 of 134) |
| `screens.test.tsx` | `proof/red-2-screens.txt`: `191 pass`, `6 fail`, `Ran 197 tests across 1 file`, exit 1; failing: S1 to S5 and S7 | pass: red on the base as the plan expects (6 of 197) |
| `panel.test.tsx` | `proof/red-2-panel.txt`: `137 pass`, `2 fail`, `Ran 139 tests across 1 file`, exit 1; failing: P1 and P2 | pass: red on the base as the plan expects (2 of 139) |

A grep for the home-folder prefix over every file of `proof/` found no match at this head.

### Real runs

| Run | Proof | Result |
|---|---|---|
| The probe on this repository (task 1.6) | `proof/real-run-probe.txt` at `3aff8c71`: 5 changes, `n = 4` selected, each with `state.change` equal to its id and `state.root` null; `boarded-pr-body-ac-ids` unselected, `state null`, 7 calls in base2 and 7 in branch2; every change has the keys `id, where, icon, waitsForPlace, state` in order; base2 has no `state` key; `# exit 0` | pass |
| The board through the probe (task 1.7), five runs | `proof/real-run-board.txt` at `66ab76ae`: run 1 one `state` call, `aaa` and `zzz` equal their entries less `stageResults`, `root` null; runs 2 and 3 (silent ssh, base pack's probe) `aaa` and `zzz` null; run 4 (unreadable change) every state null, other clone's `status --json` exit 0; run 5 (claimed by `avel`, `aaa` held here) `aaa` its entry, `zzz` null; `bbb` the same in runs 1 to 4; `# exit 0` | pass |

Limits of this file: the recorded runs were made at `38eb0041` (red, real git, gate 1.9), `3aff8c71` and
`66ab76ae` (real runs, timing) and `2ba945e7` (gate 2.9); none was re-run at this head. Between `38eb0041` and
`2ba945e7` the base's merges changed `change-loop.mjs` (20 lines) and `roadmap-loop.mjs` (5 lines) among
46 files (`git diff --stat`); the gate-2 run covers them, the red, real-git and gate-1 runs do not. A live look at the pane with a real second machine over SSH is the
dogfood of the next run on two machines (tasks.md, Workflow follow-up). The `train head` row records the conducting session's run of `train-head.mjs`.
