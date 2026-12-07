<!-- devkit-stage tasks result=passed attempt=1 commit=a4b3617a89d92ce44f5ec5128d0c3bca288e0500 -->
# Tasks

Change: `change-state-stage-results` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `design.md`, `requirements.md`, `specs/change-state/spec.md`,
`specs/devkit-panel/spec.md`, `release.md`, `decisions.md`). Plan base: `a4b3617a` on `main` `8bfb36cd`.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed in `design.md` (D-1 to D-11 and the test table, rows N, F, B, E, K, M, S and P) and below. The
files edited outside this change's folder are those of design.md's file table and no other. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the
release and the delivery numbers `docs/adr/0053-change-state-stage-results.md` (ADR 0034). The ADR and
`decisions.md` are the plan's; no task edits them.

**How every test run is made (this Mac).** Before each run: `df -h /` shows free space;
`/var/tmp/devkit-suite/whole-suite.lock` does not exist (while it exists, run no suite file at all and
wait; check again after the run, and if it appeared during the run, run the step again once it is
gone); the 1-minute load (`uptime`) is under the core count. Node suite files run only through
`env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs ...`, as a background command of the tool,
never with a shell `&`, with no other suite running on the machine. The panel's tests run with the
desktop app's bundled binary, named `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")"`
and written `<claude-bin>` below; before its first run, `<claude-bin> plugin test --help` prints `Run a
mod's tests` (else `CONTRIBUTING.md`'s recipe: one `<claude-bin> -p "ok" --max-turns 1 --model haiku`
call, then check again). No whole-suite run. Each saved output under
`openspec/changes/change-state-stage-results/proof/` starts with `# <command> at <git rev-parse HEAD>`
and ends with `# exit <code>`, with the home folder written `~`. Scratch scripts and copies go to the
session's scratchpad, never into the tree; end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.4, 1.5, 1.7, 1.9, 2.1, 2.9 |
| AC-2 | 1.2, 1.4, 1.7, 1.9, 2.2, 2.9 |
| AC-3 | 1.2, 1.4, 1.7, 1.9 |
| AC-4 | 1.2, 1.4, 1.8, 1.9 |
| AC-5 | 2.2, 2.3, 2.4, 2.9 |
| AC-6 | 2.2, 2.3, 2.4, 2.9 |
| AC-7 | 2.1, 2.2, 2.4, 2.9 |

## 1. The state command carries each stage's result (phase 1, test-first)

- [x] 1.1 Conductor: before the implementer starts, run `git diff HEAD...origin/main --stat --
  plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/flow-check.mjs plugins/panel
  docs/openspec-flow.md openspec/specs/change-state openspec/specs/devkit-panel docs/adr`. When it lists
  a path, merge `origin/main`, commit the merge, and move design.md's line numbers and test table in the
  same commit (CLAUDE.md). Record the coordinator's order for `change-state-other-machine` and
  `panels-board-extras` (design D-10) in this task's line. Check: the command's output and the order are
  quoted here when the task is ticked.
  Done (2026-12-06): `git diff 85897096 HEAD --stat` over those paths listed 18 files (`change-loop.mjs`
  +32/-32, `flow-check.mjs` 7, panel `model.ts`, `reads.ts`, `register.tsx`, `roadmap-panel.ts`, `rows.tsx`,
  `text.ts`, their tests, `docs/openspec-flow.md`, specs `change-state` and `devkit-panel`, ADR 0052): the
  merge of `origin/main` (panels-board-extras PR 351 and others) is committed; every line number above is a
  hint, the implementer re-locates each edit by name. Order (coordinator): `panels-board-extras` first (landed),
  this change second, `change-state-other-machine` third.
- [x] 1.2 Write the openspec tests of design.md's table: N1 to N7 in
  `plugins/openspec/hooks/change-state-stages.test.mjs`, F1 to F3 in
  `plugins/openspec/hooks/flow-check.test.mjs`, B1 and B2 in `plugins/openspec/hooks/roadmap-board.test.mjs`,
  and the edits E1 (`roadmap-board.test.mjs` lines 818 to 825), E5 (its `stateOfCmd`, lines 300 to
  305), E2 and E3
  (`change-loop-remote-state-locate.test.mjs` lines 31 and 267 to 271) and E4
  (`change-loop-remote-state-budget.test.mjs` lines 1292 to 1305). K1 to K7 are not edited (AC-1 to
  AC-4). Check: `git diff --stat -- plugins scripts` lists only those five test files, and `git diff`
  on `roadmap-board.test.mjs` changes no line of lines 510 to 516 or 810 to 816.
- [x] 1.3 The red run, before any edit of a product file (expected to fail; no gate): `env
  TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/change-state-stages.test.mjs
  plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/roadmap-board.test.mjs
  plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs
  plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, saved as `proof/red-1.txt`. Check:
  it ends `# exit 1`; N1 to N5, N7, F1 to F3, B1, E1 to E5 and K7 (through E5's key check) fail; N6,
  B2, K1 to K4 and K6 pass (K5's file is not in this run).
- [x] 1.4 The product edits of design.md D-2 to D-4: `stageResultsOf` in
  `plugins/openspec/hooks/flow-check.mjs` right after `appliedStages`; in
  `plugins/openspec/hooks/change-loop.mjs` the import, `nextAction`'s `stageResults` option and its line
  after line 1812, `stateEntryOf`'s option, and `stateEntries`' two calls (AC-1 to AC-4). Check: the
  command of 1.3 passes every test but K4 (which waits for 1.5); `git diff --
  plugins/openspec/hooks/flow-check.mjs` changes no line of `computeFlow`, `inLanguage` or `main`; `git
  diff -- plugins/openspec/hooks/roadmap-loop.mjs` is empty.
- [x] 1.5 The state capture of design.md D-9: in `plugins/panel/hooks/fixtures/state.ts`, the
  `coordination-panels` entry gains `stageResults`, the projection of `FLOW_STDOUT`
  (`plugins/panel/hooks/fixtures/flow.ts`) for its 15 `stages` to the ten keys in D-1's order, and
  `compozy-driver-gaps` gains `"stageResults": null`, each placed after `stages`; the header comment
  says how the field was added (AC-1). Check: `env TMPDIR=/var/tmp/ds node
  scripts/test-suite.mjs plugins/openspec/hooks/change-state-stages.test.mjs` passes, K4 included; the
  projected `stageResults` ids equal the entry's `stages`.
- [x] 1.6 `docs/openspec-flow.md` line 242 ("A change's state"): the list of fields ends `..., branch`,
  `stages` and `stageResults`, and one sentence after the `stages` sentence says what `stageResults`
  holds (D-1), that it is `null` wherever `stages` is, that `next` and the JSON board's rows have no such
  field, and that the change panel reads the stage results there. Check: `python3 scripts/check.py`
  passes; `git diff -- docs/openspec-flow.md` changes only line 242.
- [x] 1.7 The real run of the state command (AC-1, AC-2, AC-3). In this worktree, back to back:
  `node plugins/openspec/hooks/change-loop.mjs state --change change-state-stage-results --lang <l>` and
  `node plugins/openspec/hooks/flow-check.mjs change-state-stage-results --json --lang <l>` for `<l>`
  `pt-BR` then `en`, and `node plugins/openspec/hooks/change-loop.mjs state --change coordination-panels
  --lang en` (an archived change). A scratch script compares, per language, the entry's `stageResults`
  with flow-check's stages for the ids of `stages` (D-1's projection) and prints one line per stage,
  `equal` or the fields that differ, then the count. Save every command, its output and the script's
  lines as `proof/real-run-state.txt`. Check: the state's `stage` is `implementation`; every stage line
  says `equal` in both languages; at least one `title` differs between `pt-BR` and `en`; the archived
  entry prints `"stages": null` and `"stageResults": null`.
- [x] 1.8 The real run of the board and of `next`'s shape before and after (AC-4). Copy the plan base's
  pack into the scratchpad with `git archive a4b3617a plugins/openspec | tar -x -C <scratch>/base`. From
  this worktree's root, back to back: `node <scratch>/base/plugins/openspec/hooks/roadmap-loop.mjs status
  --board --lang en` and `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en`, each
  stdout to a scratch file, then `cmp` the two. If they differ, run the base's command a second time
  and `cmp` the two base runs, to show whether the difference is the change's. Save the commands, the
  `cmp` lines and `grep -c stageResults` of the branch's output as `proof/real-run-board.txt`. Check:
  `cmp` reports no difference (or the two base runs differ in the same place, recorded), and the grep
  counts 0.
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
  green (AC-1 to AC-4). Its `selected` lines and `suite:` line are saved as `proof/gate-1.txt` and are
  their own `pass` row in `evidence.md`.

## 2. The change panel reads the stage results from the state (phase 2, test-first; the evidence gate)

- [x] 2.1 The real capture of AC-7 (design.md D-9). With phase 1 in place and this change at its
  implementation stage, in this worktree, back to back and twice: `node
  plugins/openspec/hooks/change-loop.mjs state --change change-state-stage-results --lang pt-BR` and
  `node plugins/openspec/hooks/flow-check.mjs change-state-stage-results --json --lang pt-BR`. Write the
  second pair into the new `plugins/panel/hooks/fixtures/real-run.ts` as `REAL_STATE_STDOUT` and
  `REAL_FLOW_STDOUT` String.raw literals, every root and home folder rewritten to
  `/w/change-state-stage-results`, under a header comment saying what was run, where and when. Save both
  pairs, as printed but for the home folder, as `proof/real-run-capture.txt`. Check: each pair's two
  runs are equal; the state's `stage` equals flow-check's `next.stage`; the literals hold no backtick and
  no home folder (`grep -c "$HOME" plugins/panel/hooks/fixtures/real-run.ts` prints 0).
- [x] 2.2 Write the panel tests of design.md's table: `resultsOfCapture` in
  `plugins/panel/hooks/fixtures/flow.ts` and its header comment (D-9); M1 to M6 in
  `plugins/panel/hooks/model.test.tsx`; S1 to S6 in `plugins/panel/hooks/screens.test.tsx`; P1 to P9 in
  `plugins/panel/hooks/panel.test.tsx` (AC-2, AC-5, AC-6, AC-7). S2's edits change the setup of each
  listed test and none of its expected lines. Check: `git diff --stat -- plugins/panel` lists only
  those three test files, `fixtures/flow.ts` and the files of 1.5 and 2.1; `git diff` of
  `fixtures/flow.ts` changes no line inside a String.raw literal.
- [x] 2.3 The red run, before any edit of a panel product file (expected to fail; no gate):
  `<claude-bin> plugin test plugins/panel`, saved as `proof/red-2.txt`. Check: it exits non-zero, and the
  failures (or the type errors) name M5, M6, S1 to S6 and P1 to P9's new or rewritten tests; no
  product file of `plugins/panel` is in `git diff --stat` yet.
- [x] 2.4 The panel's product edits of design.md D-6 to D-8: `plugins/panel/types/index.d.ts`,
  `plugins/panel/hooks/model.ts`, `reads.ts`, `register.tsx`, `change-panel.ts`, `stage-detail.ts` and
  `document-screen.ts` (AC-5, AC-6, AC-7). Check: `<claude-bin> plugin test plugins/panel` passes; `git
  grep -n -e flow-check -e flowArgv -e readFlow -e parseFlow -e FLOW_LIMIT_MS -e PanelsFlow --
  plugins/panel/types plugins/panel/hooks/model.ts plugins/panel/hooks/reads.ts
  plugins/panel/hooks/register.tsx plugins/panel/hooks/change-panel.ts plugins/panel/hooks/stage-detail.ts
  plugins/panel/hooks/document-screen.ts` prints nothing; `<claude-bin> plugin validate plugins/panel`'s
  `calls:` line names none of the nouns `plugins/panel/README.md` lists under "What it never does".
- [x] 2.5 The documents that say the pane runs `flow-check`, or that a board row's entry is the one
  `state --change` prints (design.md, Per surface). `plugins/panel/README.md`: line 32 says a row carries
  the change's state entry less its stage results; line 33 says the `state --change` entry carries the
  stage results; line 34 drops `flow-check.mjs <id> --json there and` (the change shown reads its
  `tasks.md` and `proposal.md` there); line 48's last sentence says the stage names and reasons come from
  the state command in that language. `docs/openspec-flow.md` line 358 ("What it reads") drops
  `flow-check.mjs <id> --json there with` and says the shown change's state carries its stage results.
  `docs/conventions.md` line 23 (the `panel` row) drops `, \`flow-check\`` from the scripts it reads over.
  Check: `python3 scripts/check.py` passes; `git diff -- plugins/panel/README.md docs/conventions.md`
  changes only those lines; `git diff -- docs/openspec-flow.md` changes only lines 242 and 358;
  `git grep -n "flow-check" -- plugins/panel/README.md docs/conventions.md` prints nothing, and
  `docs/openspec-flow.md` line 358 no longer names it.
- [x] 2.6 The scope and record check: run `git diff --name-only origin/main`, `git status --short` and
  `git diff origin/main --stat -- docs/adr`, with their commands, saved as `proof/scope.txt`. Check:
  outside `openspec/changes/change-state-stage-results/` every path is in design.md's file table;
  `scripts/test-map.json` and `docs/adr/0042-coordination-panels.md` are not among them; `docs/adr` shows
  only `docs/adr/0053-change-state-stage-results.md`.
- [x] 2.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && claude plugin validate .`
  green; the evidence gate; covers AC-1 to AC-7 before the verifier's run. The `plugin test` part and the
  `--own-files` part are each their own `pass` row in `evidence.md`, the second with its `selected` lines
  and `suite:` line, saved as `proof/gate-2.txt`.

## Workflow follow-up

- Before the plan is approved, the coordinator merges `origin/main` (no fetch was made for this plan),
  orders this change against `change-state-other-machine` and `panels-board-extras` (design D-10), and
  runs the short gate parts on the base (`python3 scripts/check.py`, `openspec validate
  change-state-stage-results --type change --strict`).
- The owner reads the plan and approves it before the implementer starts (`devkit-lite` asks no approval
  file; the coordinator waits for the owner's word). The owner's acceptance of
  `docs/adr/0053-change-state-stage-results.md` is written into its `Status` and an `Accepted by` line before
  the first review round, and the `decisions.md` header is set then; the adr-reviewer reads the record in
  the review round.
- The pr-verifier writes `evidence.md`: AC-1 to AC-4 from N1 to N7, F1 to F3, B1, B2, E1 to E4,
  `proof/real-run-state.txt` and `proof/real-run-board.txt`; AC-5 to AC-7 from the panel's `plugin test`
  run, `proof/real-run-capture.txt` and S5; `proof/red-1.txt` and `proof/red-2.txt` as the red runs;
  each gate part its own row.
- A merge of the base after phase 2 that brings a change of the panel or of `change-loop.mjs` redoes
  2.9's `plugin test` part (the train's command does not run it) and the `--own-files` part.
- The delivery reads `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`), writes the
  versions, the `CHANGELOG.md` entry and the CI pin, numbers the ADR and, since the change adds a
  decision record, runs `devkit.delivery.train_head` on a simulated train head and records its `train
  head` row (ADR 0046).
- A live look at the pane in a session (the pack linked into the session's dev-mods folder) is the
  next panel change's dogfood, not a criterion of this change.
