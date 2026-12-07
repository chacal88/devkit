<!-- devkit-stage evidence result=passed attempt=2 commit=58d4760236168d87585940e833e4efc7166b5b8e -->
Commit: 58d4760236168d87585940e833e4efc7166b5b8e
# Evidence

Change `board-read-fits-pane-limit` (devkit-lite), revision B. Every row below is built from runs
recorded in this change's `proof/` folder or from the run named in the row; the verifier ran no test and
no suite in this pass (a train holds the whole-suite lock), only `python3 scripts/check.py` and
`openspec validate`. AC-4 is measured: its real-board before/after pairs are in `proof/board-timing.md`.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`, concurrency 3, output in `proof/gate-1.txt`: 16 `selected` lines (lines 2 to 17 of the proof file, from `change-state-since.test.mjs` to `test-tmp.test.mjs`, including `merge-setup`, `roadmap-board-gh-once`, `roadmap-board` and `test-suite`); `suite: 16 files, 1155 tests, 1155 pass, 0 fail, 230.5s, concurrency 3`; exit 0 |
| 1.5 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 2.6 | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`, concurrency 3, output (the `selected` lines and the `suite:` line) in `proof/gate-2.txt`: `suite: 74 files, 4993 tests, 4993 pass, 0 fail, 1202.5s, concurrency 3`; exit 0 |
| 2.6 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 2.4 | `openspec validate board-read-fits-pane-limit --type change --strict` | pass: `Change 'board-read-fits-pane-limit' is valid`, exit 0, run by the verifier at this commit |
| 1.3, 1.4 | search of the tests that pin the touched names (`proof/pinned-search.txt`) | pass: every hit outside this change's own files is accounted for; the `clonewideGhCall` pass finds no hit outside `merge-setup.mjs` and this change's tests |

Runs on real git (`DEVKIT_SUITE_GIT=real`, each file alone, load 2-4, 2026-12-07), recorded from this
session (no `proof/` file holds their output):

| Run | Result |
|---|---|
| `merge-setup.test.mjs` at the revision A key (red) | 51 tests, 46 pass, 5 fail: the 5 are U12 to U16 |
| `merge-setup.test.mjs` + `roadmap-board-gh-once.test.mjs` at the revision B key | 57 tests, 56 pass (the one failure is B6 as first written, see Notes) |
| `roadmap-board-gh-once.test.mjs` after the B6 fixture fix | 6 tests, 6 pass |
| `roadmap-board.test.mjs` (pinned, unedited) | 131 tests, 131 pass, 205.8 s |
| `test-suite.test.mjs` after the `DIRECT_ENTRIES` edit | 147 tests, 147 pass |

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | In one `status --board` run no clone-wide read-only `gh` call is made twice from any directory, and no other read-only `gh` call is made twice from the same directory | Unit, each class on the fake `gh`: U1 (once in a scope), U2 (the key; four variants), U3 (the read allowlist), U12 (`clonewideGhCall` names the four classes only), U13 (`gh api repos/{owner}/{repo}...` from two folders: one call), U14 (`pr list` without `--head`), U15 (`pr view <n>`), U16 (`pr checks <n>`), U17 and U18 (`pr view` with no number, `pr list --head`: once per folder, one folder and two folders each), U19 (GraphQL and a call naming a repository: once per folder). Board: B1 (one `status --board` run, each clone-wide read once and each other read once per directory, both halves) and B6 (the board asks both read kinds; two-folder spanning is proved by U13 to U16). Red then green: U12 to U16 failed at the revision A key (5 fail of 51) and pass at revision B (`merge-setup` + `roadmap-board-gh-once`: all pass after the B6 fix; `roadmap-board-gh-once` 6/6). Also in gate 1 and gate 2 (`proof/gate-1.txt`, `proof/gate-2.txt`, 0 fail) | pass |
| AC-2 | The board JSON of `status --board` is byte-for-byte the one it printed before, on a fixture of several roadmaps | B2 (the board is the same bytes with and without the memo, on `boardWorld()` with two roadmaps) in `roadmap-board-gh-once.test.mjs` (6/6 pass); the pinned `roadmap-board.test.mjs` unedited, 131/131 pass (205.8 s) | pass |
| AC-3 | A `gh` call that fails or times out is not remembered; the same failure is returned for the same call and no other read is affected | U6 (a failed read is made again, same `status` 1 and `stderr`), U7 (a read cut by its timeout is made again, `timedOut` true), U8 (failure, then answer, then the memo's answer), U9 (a failure leaves another remembered read alone); all in `merge-setup.test.mjs`, green in the gates | pass |
| AC-4 | The real board of this repository read with the pane's own argv under a 120 s kill ends before the limit, and takes less than the unscoped base measured at the same load: two alternating before/after pairs back to back, the machine load recorded beside each run, with the `gh` call counts of both as the deterministic proof (revised 2026-12-07 on the coordinator's approval under the owner's delegation, no behaviour change) | Run recorded in `proof/board-timing.md` (the pane's argv, `DEVKIT_HOST=app perl -e 'alarm 120; exec @ARGV' node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR`, merged head, whole-suite lock absent, before = origin/main's `merge-setup.mjs` and `roadmap-loop.mjs`, after = this change's, alternated back to back). Pair 1: base 88 s, this change 51 s. Pair 2: base 91 s, this change 57 s. All four runs exit 0 under the 120 s alarm. Machine load 21 to 42 (1-minute figures recorded beside each run), from work outside this repository. The board JSON is byte-identical in both pairs (`cmp`). `gh` calls of one run: 93 before, 40 after (36 distinct by args in both); `gh` time 59.1 s before, 25.1 s after. Reference readings at load 2-3 (head before train 83): base 96.4 s, revision A 80.8 s; the grill's first reading was 57 s at load 12 | pass: both pairs end before the 120 s limit and the change is faster than the base at the same load (51 s vs 88 s, 57 s vs 91 s), with 40 `gh` calls against 93 |
| AC-5 | No command other than `status --board` gets the cache | U4 (`readOnlyGhCall` refuses every other shape), U5 and U5b (a write, and a write answered with exit 0, is made each time), U10 (outside a scope every call is made), U11 (the scope opens, nests, returns and closes; five variants), B3 (only `status --board` runs inside the scope; variants `status --board`, `status`, the roadmap's `next`), B4 (`status` and `next` still repeat what the board asks once), B5 (an injected `gh` receives every call); all green in the gates | pass |

### Notes

- The first `--own-files --direct` run failed one test, `fast-suite AC-8 the repository's map gives each
  hook script its direct entry`: `plugins/openspec/hooks/test-suite.test.mjs` `DIRECT_ENTRIES` pins the
  direct keys of `scripts/test-map.json`, and the plan's pinned search had missed it. Fixed in this
  change; `test-suite.test.mjs` then ran 147/147 on real git, and the gate-1 run in `proof/gate-1.txt`
  is green.
- B6 as first written (the baseline asks a clone-wide read from two folders) failed because the fixture
  has one change worktree. It now asserts that the board asks both read kinds; two-folder spanning is
  proved by U13 to U16.
- Gate 2's run (`proof/gate-2.txt`) and gate 1's (`proof/gate-1.txt`) are the files the rows copy; the
  worktree has these proof files uncommitted at the time of writing (`gate-1.txt`, `gate-2.txt` new,
  `pinned-search.txt` modified), all under `openspec/`.
- Not mapped to a task or a proof file: the real-git runs of the table above have no `proof/` file; the
  proof files `proof/board-tests.txt` and `proof/pinned-board.txt` that tasks 2.1 and 2.3 name are
  not written. `proof/board-timing.md` (task 2.5) is written and holds the AC-4 measurement; it is
  uncommitted at the time of writing, under `openspec/`.
