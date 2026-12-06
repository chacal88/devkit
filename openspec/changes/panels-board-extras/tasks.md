<!-- devkit-stage tasks result=passed attempt=1 commit=45e7d5b3d58b820e95886752cbac4e1b70333db5 -->
# Tasks

- Change: `panels-board-extras`
- Date: 2026-12-06
- Owner: the repository owner
- Links: [proposal.md](proposal.md), [the spec delta](specs/devkit-panel/spec.md), [release.md](release.md)

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). Not used here: no stage agent's failure is part of this change. -->

**Run rule** (every task below that runs a test says it applies): check `df -h /` first; run no suite
file while `/var/tmp/devkit-suite/whole-suite.lock` exists, and check again after each run; start a run
only while the 1-minute load is under 8; run the suite as
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 <args>`; never run the
whole suite (the train runs it). The panel gate part is `claude plugin test plugins/panel` with the
desktop app's bundled binary, as CONTRIBUTING.md, "Testing a mod pack", says; before it, `<binary>
plugin test --help` prints `Run a mod's tests`.

**The machine-name rule** (every task): this machine's real name is never typed, pasted or captured
into any file, test, fixture, proof or evidence row. Tests use the made-up name `mesa-7` (given as
`mesa-7.local` where a domain is cut). A check that needs the real name computes it inside the command
(`hostname | cut -d. -f1`) and prints only a count.

**No test file is added** (the panel's tests are `.tsx` files under `plugins/panel/hooks/`, outside the
suite's folders, ADR 0026), so `scripts/test-map.json` is not edited. The own files map to the
`plugins/panel/` entry of its `files`, which has no `direct` entry, so the `--direct` tier and the
`--own-files` tier select the same tests here.

**Existing tests that pin what changes** (searched in `plugins/panel/hooks/screens.test.tsx`,
`panel.test.tsx` and `model.test.tsx` for the line after a card, a group's list of lines, the runs at
open, `actingCount`, the label tables and the row fields). Each row is edited in the task named, adding
what the row says and changing no other assertion; every other test passes unchanged.

| File | Test | Invariant it keeps | Edit | Task |
|---|---|---|---|---|
| `screens.test.tsx` | `D-7 #12 a change with no stage list has no dots and no stage count, and still says who acts` | no marks row under the sub line | the line after the sub is `  esta máquina · Abrir`, not `''` | 2.4 |
| `screens.test.tsx` | `D-13 an in-progress line whose state was never read is drawn without dots, stage count or who-acts text` | no sub, count or marks | the line after the card is `  esta máquina · Abrir`, not `''`; the field list `[right, sub, marks, glyph colour]` stays | 2.4 |
| `panel.test.tsx` | `AC-12 on open the pane reads the branch, then runs the board, ...` | what the opening runs, and nothing else | the `hostname` run (argv `['hostname']`, cwd `/w`, env `DEVKIT_HOST: app`, 10 s) between the branch read and the board | 2.5 |
| `panel.test.tsx` | `D-4 D-13 D-22 a board row with state null draws its line with no dots, ...` | the null-state card has no sub, count or marks | `  esta máquina · Abrir` after `  ✓●` and after `◐ b` in the text form; in the pane, the three rows `◐ b`, `mesa-7 Abrir`, `Prontas para começar 0` | 2.5 |
| `panel.test.tsx` | `D-4 in English a failed and a timed-out state read each name their change: ...` | each error line sits right above its card | `  this machine · Open` after `◐ feat` and after `◐ a` | 2.5 |
| `panel.test.tsx` | `D-13 a stuck line and a line never read: two wait for you, ...` | the never-read card has no sub line | `after(text, '◐ unread')` is `  esta máquina · Abrir`, not `''` | 2.5 |
| `panel.test.tsx` | the `world` mock | every run the pane makes has an answer | a `host: Answer` field, default `ok('mesa-7.local\n')`, answering argv `hostname` | 2.5 |

Tests that stay unchanged and must pass as they are (each relies on a row these tasks add not being
where it looks): `panel.test.tsx` `AC-11 AC-14 read-only` (it presses every roadmap Button, the new `open:<id>` too); `model.test.tsx` `actingCount ...` (seven tests) and `the two label tables have the
same keys`; `screens.test.tsx` `D-7 #6 ...` to `D-13 ...` (the Now box at lines 5 to 8), `D-7 #11 #12 an
in-progress line ...` (sub and marks right after the card), `D-7 #13 ...` (the other machine's two
lines), `D-7 #17 unfolded ...` (the archived list ends at the space before the who-owes line), `D-7 #19
...`, `D-7 #20 ...`, `D-7 a state's error line ...`, `D-7 a project with no roadmap ...` and the
`change-state-time D-9 ...` card tests; `panel.test.tsx` `D-7 the roadmap panel replaces the skeleton
...` (`HEAD`, nine lines, ends at the Now box), `D-7 in English ...`, `D-13 several boards ...`, `D-6 a
line open on another machine has no press; ...` and the `change-state-time D-8 ...` tests (`isPanelsSub`
matches the `:sub` Box only).

## 1. The counts line and the who-owes line (phase 1)

- [ ] 1.1 One helper for the owed ids, and the counts (AC-1, AC-4): in `plugins/panel/hooks/model.ts`
  export `owedIds(board, states): Set<string>` (the body `actingCount` has today: every in-progress id
  whose state says the owner acts and every stuck id, each once) and make `actingCount` return
  `owedIds(board, states).size`; export `type BoardCounts = { delivered; working; forYou; inLine;
  afterAnother }` and `boardCounts(board, states): BoardCounts`: `delivered` is `archivedSum`, `forYou`
  is `owedIds(...).size`, `working` the in-progress ids over every board, each once, that are not in
  `owedIds`, `inLine` the ready ids each once, `afterAnother` the waiting ids each once. Tests in
  `plugins/panel/hooks/model.test.tsx`, one per guard: `delivered` sums two boards' `archived`;
  `working` counts a running id, does not count a `waiting-for-owner` id nor a `blocked` one, counts a
  never-read id and an id open on another machine, counts an id in progress on two boards once, and
  does not count an id running on one board and stuck on another; `forYou` equals `actingCount` on
  `TWO_BOARDS_ONE_ID` and on the fixture's six boards; `inLine` and `afterAnother` count an id on two
  boards once; a board with no roadmap gives five zeros; the scenario "Two boards" of the spec delta
  gives `{ delivered: 5, working: 3, forYou: 2, inLine: 3, afterAnother: 1 }`. Check: under the run
  rule, the panel gate part passes and the seven `actingCount ...` tests pass unchanged.
- [ ] 1.2 The labels (AC-1, AC-4): in `plugins/panel/hooks/text.ts`, `roadmap.counts(delivered, working,
  forYou, inLine, afterAnother)` and `roadmap.owes(you, agents)` in `PanelText` and in both tables:
  `entregues 5 · trabalhando 3 · esperando você 2 · na fila 3 · esperando outra change 1` and
  `quem deve: você (2) · agentes (3)`; `delivered 5 · working 3 · waiting for you 2 · in line 3 ·
  waiting on another change 1` and `who owes: you (2) · agents (3)`. `hooks/i18n.ts` does not change.
  Tests in `plugins/panel/hooks/model.test.tsx`: each label with those figures in each language.
  Check: under the run rule, the panel gate part passes and `the two label tables have the same keys`
  passes unchanged.
- [ ] 1.3 The two lines on the roadmap panel (AC-1, AC-4, AC-7): in
  `plugins/panel/hooks/roadmap-panel.ts`, `boardRows` of the first board pushes, right after
  `nowBox(...)` and before the `after-now` space, `{ kind: 'text', key: 'counts', text: t.counts(...) }`
  from `boardCounts(board, states)`; `roadmapRows`, after the boards and only when `board.roadmaps` is
  not empty, pushes `space('owes')` and `{ kind: 'text', key: 'owes', text: text.roadmap.owes(forYou,
  working) }` from the same `boardCounts` call's figures, then the help link as today. Tests in
  `plugins/panel/hooks/screens.test.tsx`, each with its invariant in the section's comment: the
  scenario "Two boards" reads its counts line in `pt-BR` and `en`, right after `Responda na conversa.
  O painel só mostra.` and followed by an empty line; on the fixture's six boards the counts line is
  line 9, is drawn once and comes before `Rodadas · 54 de 58 completas`, and lines 0 to 8 read as
  before; the who-owes line of "Two boards" in
  both languages, after `alpha`'s last line and an empty line, then the help link's own two-row space, then `› Como usar · comandos`;
  "Nothing waits" reads `who owes: you (0) · agents (2)`; on the fixture its figures equal
  `actingCount` and `boardCounts(...).working`; a board list with no roadmap draws neither line; one
  board with its Archived unfolded lists its ids, then an empty line, then the who-owes line. Tests in
  `plugins/panel/hooks/panel.test.tsx` through `register.tsx` on the fixture: the status text and the
  pane's lines on both surfaces hold the counts line right after the Now box's foot and the who-owes
  line, then the help link's own space, then the help link (the who-owes line is not directly against the help link), in `pt-BR` and, with the option `language: en`, in English. Check:
  under the run rule, the panel gate part passes; `git diff origin/main -- plugins/panel/hooks/*.test.tsx`
  removes no line.
- [ ] 1.4 The README, first part (AC-1, AC-4): the roadmap panel's bullet of `plugins/panel/README.md`
  names the counts line under the Now box and the who-owes line after the last board, with their
  figures. No test asserts that bullet's text (searched `plugins/` for its sentences). Check:
  `python3 scripts/check.py` passes.
- [ ] 1.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run under the run rule (AC-1, AC-4, AC-7); the `--direct` part is its own `pass` row with its `selected` and `suite:` lines.

## 2. The machine and Open on a card (phase 2)

- [ ] 2.1 The name rule (AC-2, AC-6): in `plugins/panel/hooks/model.ts` export `machineOf(stdout:
  string): string | undefined`: the first line, trimmed, up to its first dot, each run of characters
  outside `A-Za-z0-9._-` made one dash, cut at 64; undefined when the result does not match
  `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$` (the `thisMachine` rule of `plugins/openspec/hooks/change-loop.mjs`,
  which falls back to `machine` where this one gives none). Tests in `plugins/panel/hooks/model.test.tsx`,
  one per guard: `mesa-7.local\n` gives `mesa-7`; `mesa-7\n` gives `mesa-7`; `mesa 7\n` gives `mesa-7`;
  `mesa-7\nother\n` gives `mesa-7`; `''`, `'  \n'`, `.local\n` and `-mesa\n` give undefined; 70 letters
  give the first 64. Check: under the run rule, the panel gate part passes.
- [ ] 2.2 The read (AC-6): in `plugins/panel/hooks/reads.ts`, `MACHINE_LIMIT_MS = 10_000`,
  `machineArgv = (): string[] => ['hostname']` and the function declaration `readMachine($: ReadHost,
  root: string): Promise<string | undefined>`: one `$.process.run(machineArgv(), { cwd: root, env: {
  DEVKIT_HOST: 'app' }, timeoutMs: MACHINE_LIMIT_MS })` outside the slots, `machineOf(stdout)` on exit
  0, undefined on another exit or a rejection. The file's head comment names the read. Tests: task 2.5.
  Check: under the run rule, the panel gate part passes.
- [ ] 2.3 The machine row (AC-2, AC-3): in `plugins/panel/hooks/rows.tsx` the `line` row gains
  `machine?: { text: string; open?: { label: string; press: Press } }`; `renderRows` draws it after the
  marks as a Box keyed `${key}:machine` (a row, `paddingLeft={2}`, the text and the press apart): a
  caption Text with the theme's dim (the mock's dim on a tint) and, with `open`, a plain Button keyed
  `open.press.key` with `open.label`; `rowsText` prints it as `  <text> · <label>`, or `  <text>` with no
  `open`, after the marks line. The type comment names it. Tests in `plugins/panel/hooks/panel.test.tsx`
  (`rowsText` and a drawn tree): a line with `machine` and `open` prints `  mesa-7 · Abrir` last; with no
  `open`, `  mesa-7`; with no `machine`, no extra line; the drawn row Box `...:machine` holds the Text
  `mesa-7` and the Button labelled `Abrir`, and a line with no `machine` draws no such Box. Check: under
  the run rule, the panel gate part passes.
- [ ] 2.4 The card (AC-2, AC-3, AC-5, AC-7): in `plugins/panel/hooks/text.ts`, `roadmap.thisMachine`
  (`esta máquina`, `this machine`) and `roadmap.open` (`Abrir`, `Open`) in `PanelText` and both tables;
  in `plugins/panel/hooks/roadmap-panel.ts`, `RoadmapCtx` gains `machine?: string`, `openPress(id)`
  (`{ key: 'open:<id>', action: { kind: 'change', id } }`) is exported beside `changePress`, and
  `inProgressRows` takes the ctx instead of `now` and sets `machine: { text: ctx.machine ??
  t.thisMachine, open: { label: t.open, press: openPress(id) } }` on both card shapes of this clone (a
  state read and a state never read); the other-machine branch does not change. Tests in
  `plugins/panel/hooks/screens.test.tsx`, one per guard: with `machine: 'mesa-7'` in the ctx the
  `coordination-panels` card reads its head, sub and marks as before, then `  mesa-7 · Abrir`
  (`  mesa-7 · Open` in English), its id's press is still `changePress` and its Open press is `open:<id>`
  with the action `{ kind: 'change', id }`; with no `machine` it reads `  esta máquina · Abrir` (`  this
  machine · Open`); a never-read card carries the row and its press, and `right`, `sub` and `marks`
  stay undefined; a card on another machine (`avell`, and a machine `''`) has no `machine` field and
  no press; a card whose state has a `since` 12 minutes old reads the same sub line and `time` with
  and without a `machine` in the ctx (AC-5). The two `screens.test.tsx` rows of the table above are
  edited here. Check: under the run rule, the panel gate part passes;
  `git diff origin/main -- plugins/panel/types/index.d.ts plugins/panel/hooks/fixtures` prints nothing
  and the `stateEntryOf` and `inProgressOf` of `model.ts` are unchanged (AC-5: no new field is read).
- [ ] 2.5 The read at open, kept in memory, drawn on the pane only (AC-2, AC-3, AC-6, AC-7): in
  `plugins/panel/hooks/register.tsx`, a module variable `let thisMachine: string | undefined` (never an
  atom of `$.state`), set by `readOnce` on an opening, after `readSessionChange` and before the board,
  to `await readMachine($, root)`; `drawnNow($, isPane = false)` puts `machine: thisMachine` in the ctx
  only when `isPane`, and only the main pane's `ui.render` hook passes `true`, so `/devkit-panel
  status`, the status tool and the second pane draw `esta máquina`. The file's head comment says what is
  read when the pane opens and that the name is kept only in memory and drawn only on the pane. Tests in
  `plugins/panel/hooks/panel.test.tsx`, the `world` mock answering `hostname` with `w.host`: the opening
  runs `hostname` once between the branch read and the board, and Refresh, a turn's end and a tick add
  none, while closing and opening again adds one; the pane's lines on both surfaces hold `mesa-7 Abrir`
  after the `coordination-panels` card; `/devkit-panel status`, `status roadmap` and the status tool
  hold `  esta máquina · Abrir` and no line containing `mesa-7`, and in English `  this machine ·
  Open`; with `w.host` an exit 1, a rejection (`timed out after 10000 ms`), an empty output and `-x`,
  the pane reads `esta máquina Abrir` and the board read still runs; outside a devkit project and with
  no scripts no `hostname` runs (the three `D4 ...` tests, unchanged, assert no run at all); a press on
  `open:a` in the pane shows `a`'s change panel (the next status text is `a`'s), runs the same
  processes a press on `change:a` runs in a twin world and no `hostname`, calls no tool and fills no
  prompt (`w.calls` and `w.forbidden` empty), and with `s` on `avell` the
  pane has no `open:s` and no `change:s`. The five `panel.test.tsx` rows of the table above are edited
  here. Check: under the run rule, the panel gate part passes; `git diff origin/main --
  plugins/panel/hooks/register.tsx` adds no `$.fs.write`, `atom(` or `update(` that names the machine.
- [ ] 2.6 The README, second part (AC-2, AC-3, AC-6): in `plugins/panel/README.md`, the roadmap panel's
  bullet names the machine row with `Abrir` on a card of this clone; "What it reads" adds `hostname`
  when the pane opens, with no `--lang`, beside the branch read; the closing paragraph says the
  machine's name is kept in the module's memory only and the text form prints `esta máquina` in its
  place; the opening paragraph's list of what the pane reads names this machine's name. No test asserts
  those sentences (searched `plugins/`). Check: `python3 scripts/check.py` passes.
- [ ] 2.7 The name is in no file the change writes (AC-6): Check:
  `git diff origin/main -- plugins/panel openspec/changes/panels-board-extras ':(exclude)openspec/changes/panels-board-extras/.openspec.yaml' | grep '^+' | grep -cwF "$(hostname | cut -d. -f1)"`
  prints `0`, and `git ls-files --others --exclude-standard -- plugins/panel openspec/changes/panels-board-extras | xargs grep -lwF "$(hostname | cut -d. -f1)"`
  prints nothing.
- [ ] 2.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run under the run rule (AC-2, AC-3, AC-5, AC-6, AC-7); the `--direct` part is its own `pass` row with its `selected` and `suite:` lines.

## 3. The base merge, the real run and the evidence gate (phase 3)

- [ ] 3.1 Conductor: merge `origin/main` into `panels-board-extras` before the final verify, in the
  order the coordinator set against the siblings (Workflow follow-up). When the merge moves or renames a
  file or helper the plan names, the same commit edits `proposal.md` and `tasks.md`; when it joins a
  guard of this change and one of the base into one condition (the other-machine branch of
  `inProgressRows`, if `change-state-other-machine` landed first), a test for each side lands before the
  next review round. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and
  `git status --short` is clean after the merge commit.
- [ ] 3.2 Conductor: the headless real run (AC-1, AC-2, AC-3, AC-4, AC-6), with the bundled binary as
  `coordination-panels` ran it: in this worktree, one live session `-p --input-format stream-json
  --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel --model haiku`, send
  `/devkit-panel`, then `/devkit-panel status` until its footer says the read landed, then
  `/devkit-panel status roadmap`; once more with `--settings <file>` holding
  `{"pluginConfigs":{"devkit-panel@inline":{"options":{"language":"en"}}}}`. Record in
  `openspec/changes/panels-board-extras/proof/real-run.md` the messages sent and the roadmap screen's
  text of each run (not the stream's events), and, run right after in the same worktree,
  `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR` reduced to the figures the
  counts need (archived per board, the in-progress, ready, waiting and stuck ids) with the counts and
  who-owes figures worked out by hand beside the drawn ones; then the two host lines
  `hostname >/dev/null; echo "hostname exit $?"` and
  `hostname | cut -d. -f1 | grep -Eq '^[A-Za-z0-9]' && echo 'first label usable: yes'`. Every card of
  this clone reads `esta máquina · Abrir` in the text form by design; the drawn name on the desktop pane
  is the owner's look (Workflow follow-up). Check: the file holds both runs' counts and who-owes lines
  equal to the hand figures, `hostname exit 0` and `first label usable: yes`, and task 2.7's check
  passes on it.
- [ ] 3.3 The plan and the packs validate (AC-1 to AC-7): `openspec validate panels-board-extras --type
  change --strict`, `claude plugin validate .` and the bundled binary's `plugin validate plugins/panel`
  pass, the last one's `calls:` line naming none of the nouns `plugins/panel/README.md` lists as never
  called. Check: each prints valid.
- [ ] 3.4 The name scan after the merge (AC-6): task 2.7's check again on the merged tree, the proof
  included. Check: it prints `0` and nothing.
- [ ] 3.5 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run under the run rule after the merge of 3.1 (AC-1 to AC-7); the `--own-files` part is its own `pass` row with its `selected` and `suite:` lines, again after any later base merge that stales the evidence.

## Workflow follow-up

- Before plan approval, the coordinator orders this change against the open siblings on the same code:
  `change-state-other-machine` (the other-machine branch of `inProgressRows`, which task 2.4 leaves
  as it is), `change-state-stage-results` and `panels-owner-look`.
- The owner's look at the desktop pane, where this machine's name is drawn, belongs to
  `panels-owner-look`; nothing of it is recorded in a file.
- The pr-verifier writes `evidence.md` from the gates' rows and `proof/real-run.md`; then the review
  bench runs (`review-change`), with the gate results passed to the reviewers.
- The delivery reads `release.md` (`devkit-panel: minor`) and writes the version and the
  `CHANGELOG.md` entry at the merge; the train runs the whole suite on real git.
