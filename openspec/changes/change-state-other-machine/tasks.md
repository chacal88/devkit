<!-- devkit-stage tasks result=passed attempt=1 commit=57d1def4f6a68abfe6cf6dbea63ccec45470d397 -->
# Tasks

Change: `change-state-other-machine` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `design.md`, `requirements.md`, `specs/roadmap-coordination/spec.md`,
`specs/devkit-panel/spec.md`, `release.md`, `decisions.md`). Plan base: `57d1def4` on `main` `39087e63`;
merged head of task 1.1: `23d7bd2c` (`origin/main` `64de2284`, train 82).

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
- [ ] 1.2 Write the openspec tests of design.md's table: J1 to J3 and C1 to C4 in
  `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`; B1 to B9, O1 and the comment edits E2
  and E3 in `plugins/openspec/hooks/roadmap-board.test.mjs`; the edit E1 in
  `plugins/openspec/hooks/roadmap-named.test.mjs` (AC-1 to AC-4). K1 to K4 and K8 are not edited. Check: `git
  diff --stat -- plugins scripts` lists only those three test files; `git diff` of
  `roadmap-board.test.mjs` changes no line of `machinesWorld`, `GOLDEN`, `STATE_PATHS`, `printedBoard`,
  T-12, T-20, T-25, T-26, T-27 or the sibling's `outside O-*` tests but the two comments.
- [ ] 1.3 The red run, before any edit of a product file (expected to fail; no gate): `env
  TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3
  plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs
  plugins/openspec/hooks/roadmap-named.test.mjs`, saved as `proof/red-1.txt`. Check: it ends `# exit 1`;
  J1 to J3, C1, C4, B1, B7 to B9, O1 and E1 fail; C2, C3, B2 to B6, K1 to K4 and K8 pass.
- [ ] 1.4 The product edits of design.md D-1, D-2 and D-6 in `plugins/openspec/hooks/roadmap-loop.mjs`:
  `stateEntries` in the import list, `probeStates`, `statusJson`'s `state`, the exported `remoteStateOf`
  and `rowStateOf` (its fourth parameter `local`, design D-2), `boardJsonOf`'s state through
  `rowStateOf`, every row of the merged `outsideJsonOf` through `rowStateOf` with `local =
  f.outsideFacts ?? {}` (its inline `stateEntryOf` removed), and the comments (AC-1 to AC-4). Check: the command of 1.3 passes; `git diff
  origin/main -- plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/machine-probe.mjs` is
  empty; `grep -c "stateEntryOf(" plugins/openspec/hooks/roadmap-loop.mjs` counts one call, inside
  `rowStateOf`; `grep -n "function remoteStateOf\|function rowStateOf\|function probeStates"
  plugins/openspec/hooks/roadmap-loop.mjs` prints one line each.
- [ ] 1.5 `docs/openspec-flow.md` lines 328 ("Other machines") and 362 ("What it reads"), as design.md D-9
  says (AC-1, AC-2). Check: `python3 scripts/check.py` passes; `git diff origin/main --
  docs/openspec-flow.md` changes only those two lines.
- [ ] 1.6 The real run of the probe on this repository (design.md D-10, AC-1): `git archive 39087e63
  plugins/openspec | tar -x -C <scratch>/base`; from this worktree's root, back to back, `/usr/bin/time
  -p node <scratch>/base/plugins/openspec/hooks/roadmap-loop.mjs status --json --lang en` and `/usr/bin/time
  -p node plugins/openspec/hooks/roadmap-loop.mjs status --json --lang en`. Save as
  `proof/real-run-probe.txt` the commands, each change's key list, `state.change`, `state.root` and the
  length of `state.stageResults` of the branch's run, and the two `real` lines. Check: every change of the
  branch's run has the keys `id, where, icon, waitsForPlace, state` in that order, `state.change` equal to
  its `id` and `state.root` null; the base's run has no `state`; the branch's `real` time is under 10 s
  (else report to the coordinator before 1.9).
- [ ] 1.7 The real run of the board through the probe (design.md D-10, AC-2 to AC-5): the scratch script
  of D-10 with its four runs (`localSsh`, `silentSsh`, the base pack's probe, the unreadable change).
  Save as `proof/real-run-board.txt` each run's ssh calls, the JSON rows of `aaa` and `bbb` and the
  `outside` row of `zzz`, run (1)'s `state --change aaa` and `state --change zzz` entries and their
  deep-equal lines. Write run (1)'s board stdout, every folder rewritten
  to `/w/...`, as `REMOTE_BOARD_STDOUT` (a String.raw literal) in the new
  `plugins/panel/hooks/fixtures/remote-run.ts`, under a header comment saying what was run, where and
  when. Check: run (1)'s `aaa` row equals the entry less `stageResults` with `root` null and the ssh
  calls are one `state` call, and its `zzz` row equals that entry the same way; runs (2), (3) and (4)
  give `aaa` and `zzz` `state: null`; `bbb`'s row is the same in the four runs; `grep -c "$HOME" plugins/panel/hooks/fixtures/remote-run.ts` prints 0 and the literal
  holds no backtick.
- [ ] 1.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py`
  green (AC-1 to AC-4). Its `selected` lines and `suite:` line are saved as `proof/gate-1.txt` and are
  their own `pass` row in `evidence.md`.

## 2. The pane draws a remote change's state (phase 2, test-first; the evidence gate)

- [ ] 2.1 Write the panel tests of design.md's table: M1 in `plugins/panel/hooks/model.test.tsx`; S1 to
  S5, S7 and the title edit S6 in `plugins/panel/hooks/screens.test.tsx`; the helper edit H1, P1 and P2
  in `plugins/panel/hooks/panel.test.tsx` (AC-5, AC-6). K5 to K7 are not edited. Check: `git diff --stat --
  plugins/panel` lists only those three test files and the fixture of 1.7; `git diff` of `panel.test.tsx`
  changes no call of `boardWith` outside P1 and no line of `withOutside`.
- [ ] 2.2 The red run, before any edit of a panel product file (expected to fail; no gate):
  `<claude-bin> plugin test plugins/panel`, saved as `proof/red-2.txt`. Check: it exits non-zero, the
  failures name S1 to S5, S7, P1 and P2, and M1, S6 and K5 to K7 pass; no product file of `plugins/panel` is in
  `git diff --stat` yet.
- [ ] 2.3 The panel's product edits of design.md D-4 and D-6: `stateLine` and `inProgressRows` in
  `plugins/panel/hooks/roadmap-panel.ts` with their comments, and the `PanelsInProgress` comment in
  `plugins/panel/types/index.d.ts` (AC-5, AC-6). Check: `<claude-bin> plugin test plugins/panel` passes;
  `git diff origin/main -- plugins/panel/hooks/model.ts plugins/panel/hooks/register.tsx
  plugins/panel/hooks/band.tsx plugins/panel/hooks/text.ts` is empty.
- [ ] 2.4 `plugins/panel/README.md` lines 20 and 32, as design.md D-9 says (AC-5, AC-6). Check: `python3
  scripts/check.py` passes; `git diff origin/main -- plugins/panel/README.md` changes only those two lines.
- [ ] 2.5 The real-git rows: each touched node test file alone, `env TMPDIR=/var/tmp/ds
  DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 <file>` for
  `plugins/openspec/hooks/roadmap-board.test.mjs`, `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`
  and `plugins/openspec/hooks/roadmap-named.test.mjs`, saved as `proof/real-git.txt`. Check: each exits 0;
  each is its own `pass` row in `evidence.md`.
- [ ] 2.6 The scope check: `git diff --name-only origin/main`, `git status --short` and `git diff
  origin/main --stat -- docs/adr`, with their commands, saved as `proof/scope.txt`. Check: outside
  `openspec/changes/change-state-other-machine/` every path is in design.md's file table;
  `scripts/test-map.json`, `plugins/openspec/hooks/change-loop.mjs` and
  `docs/adr/0042-coordination-panels.md` are not among them; `docs/adr` shows only
  `docs/adr/change-state-other-machine.md`.
- [ ] 2.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && claude plugin validate .`
  green; the evidence gate; covers AC-1 to AC-6 before the verifier's run. The `plugin test` part and the
  `--own-files` part are each their own `pass` row in `evidence.md`, the second with its `selected` lines
  and `suite:` line, saved as `proof/gate-2.txt`.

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
- The pr-verifier writes `evidence.md`: AC-1 to AC-4 from J1 to J3, C1 to C4, B1 to B9, O1, E1,
  `proof/real-run-probe.txt` and `proof/real-run-board.txt`; AC-5 and AC-6 from the panel's `plugin test`
  run, S5 and S7; `proof/red-1.txt` and `proof/red-2.txt` as the red runs; each gate part and each real-git
  file its own row.
- A merge of the base after phase 2 that brings a change of the panel or of `roadmap-loop.mjs` redoes
  2.9's `plugin test` part (the train's command does not run it) and the `--own-files` part.
- The delivery reads `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`), writes the versions,
  the `CHANGELOG.md` entry and the CI pin, numbers the ADR and, since the change adds a decision record,
  runs `devkit.delivery.train_head` on a simulated train head and records its `train head` row (ADR 0046).
- A live look at the pane with a real second machine over SSH is the dogfood of the next run on two
  machines, not a criterion of this change.
