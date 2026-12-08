<!-- devkit-stage tasks result=passed attempt=1 commit=57d1def4f6a68abfe6cf6dbea63ccec45470d397 -->
# Tasks

Change: `change-state-other-machine` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `design.md`, `requirements.md`, `specs/roadmap-coordination/spec.md`,
`specs/devkit-panel/spec.md`, `release.md`, `decisions.md`). Plan base: `57d1def4` on `main` `39087e63`;
merged head of task 1.1: `23d7bd2c` (`origin/main` `64de2284`, train 82). Plan revision of 2026-12-07
(approved by the coordinator as the owner's delegate; design.md D-1 revised): the probe computes a
state only for the changes its machine claims on `origin` or holds a place for. Tasks 1.2, 1.4 and 1.5
were done for the first rule and are reopened; 1.3, 1.6 and 1.7 are revised. Readiness findings F-2 to
F-5 (attempt 1) are folded into tasks 1.2, 1.3, 1.4 and 1.6 (tests J7 and J8, the `runIndex` seam, C3's
decision, the 15 s reference). Second revision of 2026-12-07 (the coordinator, as the owner's delegate,
chose option (ii) on F-1): one `stateEntries` read for the selected ids, through a new `ids` option of
`stateEntries` in `change-loop.mjs` (test N1), and any failure of that read makes every `state` null
(J5, run (4)); tasks 1.2, 1.3, 1.4, 1.7 and 2.6 follow. Third revision of 2026-12-07 (the coordinator,
as the owner's delegate, approved the cost bound AC-7 on `proof/timing-loaded.txt`): task 1.6 states the
bound's result, and the Workflow follow-up names two follow-ups of `main`. Readiness round 3 (head
`81a30430`), artifacts only: the cpu-s figures of 1.6 corrected (F-1); task 1.6 describes the loaded-pair
measurement and `proof/real-run-probe.txt` its record (F-2); task 1.3b runs each test file alone at the
base under the `Red at the base` rule (F-3); tasks 1.3 and 2.2 name their real base and S5's absence.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed in `design.md` (D-1 to D-10 and the test table, rows J, C, B, O, E, K, M, S, H and P) and below.
The line numbers of `design.md` and below are those of the merged head `23d7bd2c`.
The files edited outside this change's folder are those of design.md's file table and no other. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the
release and the delivery numbers `docs/adr/change-state-other-machine.md` (ADR 0034). The ADR and
`decisions.md` are the plan's; no task edits them.

**How every test run is made (this Mac).** Before each run: `df -h /` shows free space;
`/var/tmp/devkit-suite/whole-suite.lock` does not exist (while it exists, run no suite file at all and
wait; check again after the run, and if it appeared during the run, run the step again once it is
gone); the 1-minute load (`uptime`) is under the core count. Node suite files run only through
`env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 ...`, as a background command of the
tool, never with a shell `&`, with no other suite running on the machine. The panel's tests run with the
desktop app's bundled binary, named `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")"`
and written `<claude-bin>` below; before its first run, `<claude-bin> plugin test --help` prints `Run a
mod's tests` (else `CONTRIBUTING.md`'s recipe: one `<claude-bin> -p "ok" --max-turns 1 --model haiku`
call, then check again). No whole-suite run. Each saved output under
`openspec/changes/change-state-other-machine/proof/` starts with `# <command> at <git rev-parse HEAD>`
and ends with `# exit <code>`, holds extracted lines only (no raw transcript), with the home folder
written `~`. Scratch scripts and copies go to the session's scratchpad, never into the tree; end every
task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.4, 1.5, 1.6, 1.7, 1.9 |
| AC-2 | 1.1, 1.2, 1.4, 1.7, 1.9 |
| AC-3 | 1.2, 1.4, 1.7, 1.9 |
| AC-4 | 1.2, 1.4, 1.7, 1.9 |
| AC-5 | 1.7, 2.1, 2.2, 2.3, 2.4, 2.9 |
| AC-6 | 2.1, 2.2, 2.3, 2.4, 2.9 |
| AC-7 | 1.6 |

## 1. The probe and the board carry a remote change's state (phase 1, test-first)

- [x] 1.1 Conductor: once `board-change-outside-roadmaps` has landed on `main` (coordinator's order,
  design D-7), and before any other task of this phase, merge `origin/main` into this branch and commit
  the merge. In the same commit: move design.md's line numbers and test table to the merged files;
  rebase the MODIFIED blocks of `specs/roadmap-coordination/spec.md` and `specs/devkit-panel/spec.md`
  onto the text the sibling's own deltas leave for the same requirements (every sentence and scenario
  the sibling added kept); and write in D-7 how the merged `outsideJsonOf` builds an entry's `state`, so
  task 1.4 routes it through `rowStateOf`. If the merged `outsideJsonOf` gives an entry no `machine`,
  stop and report to the coordinator (a plan revision). Check: `git merge-base --is-ancestor
  origin/main HEAD` exits 0; `git log --oneline origin/main -- openspec/changes/archive` or `git log
  --oneline --grep board-change-outside-roadmaps origin/main` names the sibling; `openspec validate
  change-state-other-machine --type change --strict` passes; `python3 scripts/check.py` passes. Quote
  the merged head and the two checks here when the task is ticked.
  Done: merged head `23d7bd2c` (`git rev-parse HEAD`: `23d7bd2cf32ade289498f96f36dd7180a9a53516`), the
  merge of `origin/main` `64de2284`; `git merge-base --is-ancestor origin/main HEAD` exits 0; `git log
  --oneline --grep board-change-outside-roadmaps origin/main` names `23c1b6fc` and `e98227b1`. The merged
  `outsideJsonOf` carries the claim's machine on its `far` rows (`c.machine ?? null`), so no stop: design
  D-2 and D-7 route every `outside` row through `rowStateOf` (`local = f.outsideFacts`). `openspec validate
  change-state-other-machine --type change --strict`: exit 0, `Change 'change-state-other-machine' is
  valid`, with two INFO lines that archive would refuse the MODIFIED blocks of "The roadmap panel draws
  the changes outside the roadmaps" and "The JSON board lists the unfinished changes no roadmap lists"
  until the sibling's archive (Workflow follow-up). `python3 scripts/check.py`: exit 0, `all checks
  passed`.
- [x] 1.2 Write the openspec tests of design.md's table: J1 to J8 and C1 to C4 in
  `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`; B1 to B9, O1 and the comment edits E2
  and E3 in `plugins/openspec/hooks/roadmap-board.test.mjs`; the edit E1 in
  `plugins/openspec/hooks/roadmap-named.test.mjs` (AC-1 to AC-4). K1 to K4 and K8 are not edited.
  Reopened 2026-12-07: the rule changed (design.md D-1 revised). Done for the first rule in `9a588c5c`:
  B1 to B9, O1, E1 to E3, C2 and C3 stand and are not edited again. Left: in
  `roadmap-loop-upfront-check.test.mjs`, the old J1 (line 341) becomes J1 (`openAt(t.other, 'xxx',
  thisMachine())`), the old J2 (line 354) becomes J5 (one unreadable selected change: every `state`
  null, exit 0, the other keys pinned against a first run, as the table's second-revision row says) and
  the old J3 (line 369) becomes J6, as the table says; N1 is added in `roadmap-named.test.mjs` right
  after `roadmap-named-nits AC-2 R1` (the `ids` option of `stateEntries`); J2, J3 and J4 are added after J1, and J7 (a claim read with no machine name that no run holds
  prints `state: null`) and J8 (the run files unreadable through the `runIndex` seam: every `state`
  null, exit 0, the other keys unchanged) after J4, as the table says, with `remoteClaims` and `OFFLINE`
  added to the file's imports if J7 needs them; C1 (line 380) and C4 (line 406) claim with `thisMachine()` and
  list `thisMachine()` as the `--machines` host through a new helper `machinesAt(host, folder)` beside
  `avelAt` (`avelAt` stays for C2 and C3). Check: `git diff 9a588c5c --stat -- plugins scripts`
  lists only `roadmap-loop-upfront-check.test.mjs` and `roadmap-named.test.mjs`; `git diff 9a588c5c --
  plugins/openspec/hooks/roadmap-named.test.mjs` adds N1 and changes no other line;
  `grep -c "^test('change-state-other-machine AC-1"
  plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` prints 8 (J1 to J8); `git diff 9a588c5c` of that file
  changes no line of C2, C3 or the tests above line 321; `git diff` of `roadmap-board.test.mjs` since
  `23d7bd2c` changes no line of `machinesWorld`, `GOLDEN`, `STATE_PATHS`, `printedBoard`, T-12, T-20,
  T-25, T-26, T-27 or the sibling's `outside O-*` tests but the two comments.
- [x] 1.3 The red run, before any edit of a product file (expected to fail; no gate): in a scratch
  worktree at `origin/main` `ff506cc3` (as `proof/red-1.txt` line 1 records; the plan first named
  `d140894a`, the plan head before any product edit, and the run was made on `origin/main` instead) with
  the three openspec test files of task 1.2 at `3aff8c71` copied in, `env TMPDIR=/var/tmp/ds node
  scripts/test-suite.mjs --concurrency=3
  plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs
  plugins/openspec/hooks/roadmap-named.test.mjs`, saved as `proof/red-1.txt`, replacing the file of the
  first rule. Check: it ends `# exit 1`; J1 to J8, N1, C1, C4, B1, B7 to B9, O1 and E1 fail; C2, B2 to B6, K1
  to K4 and K8 pass. C3 is planned to pass: read on the base code, `boardJsonOf`'s `stateOf`
  (line 508) gives every row with a machine `state: null`, and the text row of `aaa` comes from
  `entriesOf` (line 224) and `remoteText` (line 598), which this change does not edit (design D-3); so
  C3 gives the same result before and after task 1.4, and no product edit of this plan can turn it
  green. The first red run recorded it failing with no message, so this run writes C3's result and, if
  it fails, its assertion message in `proof/red-1.txt`, and the implementer stops and reports them to the
  coordinator before 1.4. The coordinator decides between: C3 stays in the expected-pass list (it
  passed: go on to 1.4); C3's own assertion or fixture is wrong (a test-side fix of C3 written into
  design.md's row and this task, then the red run again, C3 still expected to pass); or the base's text
  board does not read an older answer as D-3 says (stop the change: a defect outside this plan). C3 is
  never moved to the expected-red list, since 1.4's check (the command of 1.3 passes) would then fail
  whatever 1.4 edits.
  Done: `proof/red-1.txt`: `suite: 3 files, 484 tests, 466 pass, 18 fail, 155.5s, concurrency 3`, ends `# exit 1`; C3 is among the 18 failures, on its own regex, the test-side fault the file records (the coordinator's outcome 2: fixed to `/^ *aaa +Proposal · avel$/m`). The run of C3's file alone at the base with that fix, which the `Red at the base` rule asks for, is task 1.3b.
- [x] 1.3b The red and green runs at the base, one test file alone per run (the `Red at the base` rule
  of `openspec/config.yaml`; design.md, "Red and green at the base, per test file"; no gate; made under
  the coordinator's suite slot, with the conditions of "How every test run is made"). Setup: the scratch
  worktree `/var/tmp/ds/red-wt` moved to `origin/main` `a272fc01` (the base merged at `d3b79123`; its
  copied test files of task 1.3 are discarded first, a destructive checkout of a scratch worktree, so
  the conductor asks the coordinator's authorization for it), then this branch's
  `plugins/openspec/hooks/roadmap-board.test.mjs`, `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`,
  `plugins/openspec/hooks/roadmap-named.test.mjs`, `plugins/panel/hooks/model.test.tsx`,
  `plugins/panel/hooks/screens.test.tsx`, `plugins/panel/hooks/panel.test.tsx` and
  `plugins/panel/hooks/fixtures/remote-run.ts` copied in at this worktree's `git rev-parse HEAD`; `git -C
  /var/tmp/ds/red-wt status --short` lists those seven paths and no other. The node runs, from
  `/var/tmp/ds/red-wt`, one at a time: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs
  --concurrency=3 <file>` for each of the three openspec files, saved as `proof/red-1-roadmap-board.txt`,
  `proof/red-1-upfront-check.txt` and `proof/red-1-roadmap-named.txt`. The panel runs: `plugin test`
  takes a folder and runs every `*.test.tsx` under it (`<claude-bin> plugin test --help`: `Usage: claude
  plugin test [dir]`), so for each panel test file a copy of `/var/tmp/ds/red-wt/plugins/panel` at
  `/var/tmp/ds/red-panel-<name>/panel` keeps that file and drops the other two `*.test.tsx`, then
  `<claude-bin> plugin test /var/tmp/ds/red-panel-<name>/panel`, saved as `proof/red-2-model.txt`,
  `proof/red-2-screens.txt` and `proof/red-2-panel.txt`. Each saved file: first line `# <command> at
  <git -C /var/tmp/ds/red-wt rev-parse HEAD>`, a second line naming the branch head the seven files were
  copied from, then the run's `suite:` line (node) or its `pass`, `fail` and `Ran` lines (panel), every
  failing test's line, and last line `# exit <code>`; the home folder written `~`. Check, per design.md's
  table: `red-1-roadmap-board.txt` fails exactly B1, B7, B8, B9 and O1 (5) and ends `# exit 1`;
  `red-1-upfront-check.txt` fails exactly J1 to J8, C1 and C4 (10), C2 and C3 absent from its failing
  lines, and ends `# exit 1`; `red-1-roadmap-named.txt` fails exactly N1 and E1 (2) and ends `# exit 1`;
  `red-2-model.txt` fails none and ends `# exit 0`; `red-2-screens.txt` fails exactly S1 to S5 and S7
  (6) and ends `# exit 1`; `red-2-panel.txt` fails exactly P1 and P2 (2) and ends `# exit 1`; `grep -c
  "/Users"` prints 0 on each. A file that fails a test the table states green, or passes one it states
  red, stops the task and is reported to the coordinator. The pr-verifier writes one row per file, a red
  file's reading "pass: red on the base as the plan expects" and `model.test.tsx`'s "pass: green on the
  base as the plan expects", each with its measured counts.
  Done: made in a NEW scratch worktree `/var/tmp/ds/red-wt2` (detached at `origin/main` `a272fc01`; `red-wt` left as it was), the seven files copied from branch head `38eb0041`, `git status --short` there listing those seven paths. Results match the design's table: `proof/red-1-roadmap-board.txt` 5 fail (B1, B7, B8, B9, O1) of 141, exit 1; `proof/red-1-upfront-check.txt` 10 fail (J1 to J8, C1, C4) of 59, exit 1; `proof/red-1-roadmap-named.txt` 2 fail (N1, E1) of 284, exit 1; `proof/red-2-model.txt` 134 pass, 0 fail, exit 0; `proof/red-2-screens.txt` 6 fail (S1 to S5, S7) of 197, exit 1; `proof/red-2-panel.txt` 2 fail (P1, P2) of 139, exit 1; `grep -c "/Users"` prints 0 on each.
- [x] 1.4 The product edits of design.md D-1, D-2 and D-6 in `plugins/openspec/hooks/roadmap-loop.mjs`:
  `stateEntries` and `runIndexOf` in the import lists, `probeStates`, `statusJson`'s `state`, the exported `remoteStateOf`
  and `rowStateOf` (its fourth parameter `local`, design D-2), `boardJsonOf`'s state through
  `rowStateOf`, every row of the merged `outsideJsonOf` through `rowStateOf` with `local =
  f.outsideFacts ?? {}` (its inline `stateEntryOf` removed), and the comments (AC-1 to AC-4).
  Reopened 2026-12-07: the rule changed (design.md D-1 revised). Done for the first rule in `9a588c5c`:
  `remoteStateOf`, `rowStateOf`, `boardJsonOf`, `outsideJsonOf` and their comments stand. Left:
  `probeStates(ctx, lang, { start, claims, ids })` selects the ids claimed by `thisMachine()` or held in a
  run file's `occupied` (read by `ctx.runIndex(start)` in its own `try`) and, when it selected any, calls
  `stateEntries` once with `ids: selected` inside one `try` (a throw: every `state` null); the `ids`
  option of `stateEntries` in `plugins/openspec/hooks/change-loop.mjs` and its header comment (design
  D-1); `contextOf` takes `runIndex`, default `runIndexOf` (design D-1, for
  J8); `statusJson` reads `unfinished` once into a list and passes its claims and ids; `runIndexOf` is
  imported from `./run-file.mjs`; `statusJson`'s and `probeStates`' comments as D-6 says. Check: the
  command of 1.3 passes (J5, J7, J8 and N1 included); `grep -n "runIndex" plugins/openspec/hooks/roadmap-loop.mjs`
  shows the seam in `contextOf` and its one read in `probeStates`; `git diff origin/main --
  plugins/openspec/hooks/machine-probe.mjs plugins/openspec/hooks/run-file.mjs` is empty; `git diff
  origin/main -- plugins/openspec/hooks/change-loop.mjs` changes only `stateEntries`' signature, its
  list-of-ids line, the `return ids.map` line that reads that list, and its header comment; `grep -c
  "stateEntryOf(" plugins/openspec/hooks/roadmap-loop.mjs` counts one call, inside `rowStateOf`; `grep -n
  "stateEntries(" plugins/openspec/hooks/roadmap-loop.mjs` prints one call, inside `probeStates`, with
  `ids`; `grep -n "function remoteStateOf\|function rowStateOf\|function probeStates"
  plugins/openspec/hooks/roadmap-loop.mjs` prints one line each.
- [x] 1.5 `docs/openspec-flow.md` lines 328 ("Other machines") and 362 ("What it reads"), as design.md D-9
  says (AC-1, AC-2). Reopened 2026-12-07: line 328's sentence written in `9a588c5c` says each machine's
  answer carries "each of its changes' state entry", which the revised rule makes untrue; it becomes the
  sentence of design.md D-9. Line 362 stands. Check: `python3 scripts/check.py` passes; `git diff
  origin/main -- docs/openspec-flow.md` changes only those two lines; `grep -c "each of its changes' state
  entry" docs/openspec-flow.md` prints 0.
- [x] 1.6 The real run of the probe on this repository (design.md D-10, AC-1, AC-7), revised 2026-12-07
  to the loaded-pair measurement the coordinator approved as the owner's delegate (no idle run is owed,
  and the idle three-command run of the first revision is dropped). The run: `git archive` of
  `plugins/openspec` at `origin/main` `ff506cc3^` into the scratchpad as the base pack; from this
  worktree's root at `3aff8c71`, two alternating pairs back to back, base then branch, each command
  `/usr/bin/time -p node <pack>/plugins/openspec/hooks/roadmap-loop.mjs status --json --lang en` with
  git and gh counted by a `PATH` shim and the 1/5/15-minute load saved at its start and end; each
  command's stdout and call log kept in the scratchpad. Saved: `proof/timing-loaded.txt`, the four
  runs' `real`, `user`, `sys`, git and gh calls, changes, changes with a state and load, and each pair's
  delta; `proof/real-run-probe.txt`, extracted by a scratch script from the branch2 run's saved stdout
  and call log and the base2 run's stdout, replacing the file of the first rule (whose base line is kept
  in `proof/base-probe-timeout.txt`): first line `# node plugins/openspec/hooks/roadmap-loop.mjs status
  --json --lang en at 3aff8c71602cc018c19bab218ea6056d42893d71`, last line `# exit 0`, and, per change of
  the branch's answer, whether it is selected, its keys, `state.change`, `state.root` and the length of
  `state.stageResults` or `state null`, and the calls naming it in the base2 and branch2 call logs; the
  count `n` of selected changes; the base2 run's keys. The run saved no claim, so the file reads a
  change as selected (claimed by this machine or placed here) when it carries a state and unselected
  when its state is null, and the call counts show that the branch read no state for an unselected
  change. Check: `proof/real-run-probe.txt` starts and ends with those two lines and `grep -c "/Users"`
  on it prints 0; every change of the branch's run has the keys `id, where, icon, waitsForPlace, state`
  in that order; each selected change has `state.change` equal to its `id` and `state.root` null; each
  unselected change has `state null` and no more calls naming it in branch2 than in base2; the base2
  run has no `state` key. The time check is AC-7's bound on `proof/timing-loaded.txt`: per selected
  change, each pair's delta over `n` is at most 8 cpu-s, 400 git calls and 6 gh calls over the base, the
  call counts deciding, the cpu-s recorded beside them; the probe's 15 s limit (`STATE_TIMEOUT_MS`,
  `plugins/openspec/hooks/machine-probe.mjs` line 36) is context only.
  Probe file: `proof/real-run-probe.txt`: 5 changes, `n = 4` selected with `state.change` equal to the id
  and `state.root` null, `boarded-pr-body-ac-ids` unselected with `state null` and 7 calls naming it in
  both base2 and branch2; every change's keys in order; the base2 run carries no `state`.
  Done: the loaded timing is in `proof/timing-loaded.txt` (per selected change about 10 to 12 s real at load 13 to 38, the base alone 78 to 113 s real, over the 15 s limit without this change). AC-7 against the approved bound, each pair's delta divided by its 4 selected changes: pair 1 cpu 23.4 / 4 = 5.85 s (bound 8: pass), git 1365 / 4 = 341 (bound 400: pass), gh 17 / 4 = 4.3 (bound 6: pass); pair 2 cpu 27.8 / 4 = 6.95 s (pass), git 1301 / 4 = 325 (pass), gh 22 / 4 = 5.5 (pass). AC-7 passes on both pairs.
- [x] 1.7 The real run of the board through the probe (design.md D-10, AC-1 to AC-5), revised
  2026-12-07: the scratch script of D-10 with its five runs (on clones claimed by `thisMachine()`:
  `localSsh`, `silentSsh`, the base pack's probe, the unreadable change; on clones claimed by `avel` with
  `aaa` held in the other clone's `occupied`: `localSsh`). Save as `proof/real-run-board.txt` each run's
  ssh calls, the JSON rows of `aaa` and `bbb` and the `outside` row of `zzz`, the `state --change`
  entries of runs (1) and (5) and their deep-equal lines; this machine's name is written `<me>` in the
  file. Write run (1)'s board stdout, every folder rewritten to `/w/...` and every `<me>` to `avel`, as
  `REMOTE_BOARD_STDOUT` (a String.raw literal) in the new `plugins/panel/hooks/fixtures/remote-run.ts`,
  under a header comment saying what was run, where and when (and that the machine's name was rewritten).
  Check: run (1)'s `aaa` and `zzz` rows equal their entries less `stageResults` with `root` null, and the
  ssh calls are one `state` call; runs (2) and (3) give `aaa` and `zzz` `state: null`; run (4) gives `aaa`
  and `zzz` both `state: null` (one unreadable selected change nulls every state of the answer), the
  other clone's `status --json` exits 0 and its other keys of `aaa` and `zzz` are those design.md D-10
  names; run (5) gives `aaa` its entry (placed here) and `zzz` `state: null`
  (another machine's claim); `bbb`'s row is the same in runs (1) to (4); `grep -c "$HOME"
  plugins/panel/hooks/fixtures/remote-run.ts` and `grep -c "$(hostname -s)"
  plugins/panel/hooks/fixtures/remote-run.ts` print 0, and the literal holds no backtick.
  Done: `proof/real-run-board.txt` and `plugins/panel/hooks/fixtures/remote-run.ts` written from five real runs on real git: (1) one `state` call, `aaa` and `zzz` equal their entries less `stageResults` with `root` null; (2) and (3) `aaa` and `zzz` `state: null`; (4) every state of the answer `null`, exit 0, the other keys as run (1) but `aaa`'s `where` `''` and `icon` `null`; (5) `aaa` its entry, `zzz` `null`; `bbb` the same in runs (1) to (4); the `grep -c` of the home folder and of the host name print 0 in both files.
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py`
  green (AC-1 to AC-4). Its `selected` lines and `suite:` line are saved as `proof/gate-1.txt` and are
  their own `pass` row in `evidence.md`.

## 2. The pane draws a remote change's state (phase 2, test-first; the evidence gate)

- [x] 2.1 Write the panel tests of design.md's table: M1 in `plugins/panel/hooks/model.test.tsx`; S1 to
  S5, S7 and the title edit S6 in `plugins/panel/hooks/screens.test.tsx`; the helper edit H1, P1 and P2
  in `plugins/panel/hooks/panel.test.tsx` (AC-5, AC-6). K5 to K7 are not edited. Check: `git diff --stat --
  plugins/panel` lists only those three test files and the fixture of 1.7; `git diff` of `panel.test.tsx`
  changes no call of `boardWith` outside P1 and no line of `withOutside`.
  Done: M1, S1 to S7, H1, P1 and P2 are in the three test files (S5 written with the fixture in 1.7); the panel's `plugin test` is green with them: `470 pass`, `0 fail`.
- [x] 2.2 The red run, before any edit of a panel product file (expected to fail; no gate):
  `<claude-bin> plugin test plugins/panel`, saved as `proof/red-2.txt`. Check: it exits non-zero, the
  failures name S1 to S4, S7, P1 and P2 (S5 reads the fixture of task 1.7, which this run precedes, so
  it is not in the run; its red at the base is recorded by task 1.3b's `proof/red-2-screens.txt`), and
  M1, S6 and K5 to K7 pass; no product file of `plugins/panel` is in
  `git diff --stat` yet.
  Done: `proof/red-2.txt`: `7 fail`, `# exit 1`, naming S1 to S4, S7, P1 and P2 (S5 is not in it: it needs the real capture of 1.7, written after that run; S5 passes on the product edit of 2.3).
- [x] 2.3 The panel's product edits of design.md D-4 and D-6: `stateLine` and `inProgressRows` in
  `plugins/panel/hooks/roadmap-panel.ts` with their comments, and the `PanelsInProgress` comment in
  `plugins/panel/types/index.d.ts` (AC-5, AC-6). Check: `<claude-bin> plugin test plugins/panel` passes;
  `git diff origin/main -- plugins/panel/hooks/model.ts plugins/panel/hooks/register.tsx
  plugins/panel/hooks/band.tsx plugins/panel/hooks/text.ts` is empty.
- [x] 2.4 `plugins/panel/README.md` lines 20 and 32, as design.md D-9 says (AC-5, AC-6). Check: `python3
  scripts/check.py` passes; `git diff origin/main -- plugins/panel/README.md` changes only those two lines.
- [x] 2.5 The real-git rows: each touched node test file alone, `env TMPDIR=/var/tmp/ds
  DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 <file>` for
  `plugins/openspec/hooks/roadmap-board.test.mjs`, `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`
  and `plugins/openspec/hooks/roadmap-named.test.mjs`, saved as `proof/real-git.txt`. Check: each exits 0;
  each is its own `pass` row in `evidence.md`.
  Done: `proof/real-git.txt`: roadmap-board 141 tests, 141 pass, 270.4s; roadmap-loop-upfront-check 59 tests, 59 pass, 160.0s; roadmap-named 284 tests, 284 pass, 248.4s; each `suite:` line ends `concurrency 3`, each exit 0.
- [x] 2.6 The scope check: `git diff --name-only origin/main`, `git status --short` and `git diff
  origin/main --stat -- docs/adr`, with their commands, saved as `proof/scope.txt`. Check: outside
  `openspec/changes/change-state-other-machine/` every path is in design.md's file table;
  `scripts/test-map.json`, `plugins/openspec/hooks/machine-probe.mjs`,
  `plugins/openspec/hooks/run-file.mjs` and `docs/adr/0042-coordination-panels.md` are not among them;
  `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` touches only `stateEntries`;
  `docs/adr` shows only `docs/adr/change-state-other-machine.md`.
- [x] 2.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && claude plugin validate .`
  green; the evidence gate; covers AC-1 to AC-6 before the verifier's run. The `plugin test` part and the
  `--own-files` part are each their own `pass` row in `evidence.md`, the second with its `selected` lines
  and `suite:` line, saved as `proof/gate-2.txt`.
  Done at `2ba945e7` (merge of `origin/main` `ae7a7fb2`): `plugin test plugins/panel` 470 pass, 0 fail; `--own-files` (run with `TMPDIR=/var/tmp/devkit-suite`) `suite: 80 files, 5430 tests, 5430 pass, 0 fail`, exit 0; `check.py`, `gen-catalog --check` and `plugin validate` pass. The run before the last two base merges is kept as `proof/gate-2-9-stale.txt` (one `merge-setup.test.mjs` flake under load, green alone).

## Workflow follow-up

- Before the implementer starts: `board-change-outside-roadmaps` has landed and is merged here (task
  1.1, `23d7bd2c`); the coordinator runs the short gate parts on the base (`python3 scripts/check.py`, `openspec
  validate change-state-other-machine --type change --strict`), and the owner reads and approves the plan
  (this change is on flow version 2, so the loop asks no approval file; the coordinator waits for the
  owner's word). The owner's acceptance of `docs/adr/change-state-other-machine.md` is written into its
  `Status` and an `Accepted by` line before the first review round; the adr-reviewer reads the record in
  the review round.
- The archive of `board-change-outside-roadmaps` lands on `main` before this change's archive: four of
  this change's MODIFIED requirements (two in each delta) start from the sibling's deltas, and `openspec
  archive` refuses the two the sibling ADDED until they are in `openspec/specs/` (`openspec validate
  --strict` notes it, design D-7). If this change is due to archive first, the coordinator is told.
- The pr-verifier writes `evidence.md`: AC-1 to AC-4 from J1 to J8 (J5 one unreadable change nulling
  every state, J7 the claim read with no machine name, J8 the run files unreadable), N1, C1 to C4, B1 to B9, O1, E1,
  `proof/real-run-probe.txt` and `proof/real-run-board.txt`; AC-5 and AC-6 from the panel's `plugin test`
  run, S5 and S7; AC-7 from `proof/timing-loaded.txt` (one row per figure: cpu-s, git calls, gh calls);
  the six files of task 1.3b as the red and green runs at the base, one row per file, worded as the
  `Red at the base` rule says ("pass: red on the base as the plan expects", or "pass: green on the base
  as the plan expects" for `model.test.tsx`, with the measured counts, never "fail"), `proof/red-1.txt`
  and `proof/red-2.txt` cited as the earlier records of tasks 1.3 and 2.2 with no row of their own;
  each gate part and each real-git file its own row.
- A merge of the base after phase 2 that brings a change of the panel or of `roadmap-loop.mjs` redoes
  2.9's `plugin test` part (the train's command does not run it) and the `--own-files` part.
- The delivery reads `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`), writes the versions,
  the `CHANGELOG.md` entry and the CI pin, numbers the ADR and, since the change adds a decision record,
  runs `devkit.delivery.train_head` on a simulated train head and records its `train head` row (ADR 0046).
- A live look at the pane with a real second machine over SSH is the dogfood of the next run on two
  machines, not a criterion of this change.
- Follow-up of `main` (1), not this change: the base's own `status --json` alone exceeds
  `machine-probe.mjs`' `STATE_TIMEOUT_MS` (15 s) on this repository: 81.8 s real (14.1 s user, 12.0 s
  sys) under load 4 to 20 (`proof/base-probe-timeout.txt`), 78 to 113 s real under load 13 to 45
  (`proof/timing-loaded.txt`), so a machine probed there reads as not answering even without this
  change. The coordinator opens a roadmap line for it (the time of `status --json` per unfinished
  change, or the probe's limit); ADR [change-state-other-machine]'s review trigger "the probe's time
  limit is reached on a real machine" is named in that line.
- Follow-up of `main` (2), not this change: reduce the git calls of `change-loop.mjs state`, about 330
  per selected change (`proof/timing-loaded.txt`: 1365 and 1301 extra git calls for 4 selected changes;
  `proof/base-probe-timeout.txt`: 335 `git -C` calls for one change's state), the bulk of what AC-7 bounds.
- Candidate follow-up: per-change isolation of an unreadable state (one change the state command cannot
  read would null only its own `state`, the others keeping theirs; it would amend ADR
  [change-state-other-machine] decision 1 and its consequence). Measured reason: none yet; it is opened
  only when a real run shows an unreadable change hiding the states of the others.
