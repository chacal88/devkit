<!-- devkit-stage tasks result=passed attempt=2 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Tasks

- Change: `board-roadmap-lines-outside-block` · Date: 2026-12-12 · Owner: the repository owner
- PRD / tech spec: n/a ([proposal.md](proposal.md), [design.md](design.md), [release.md](release.md), the spec delta [roadmap-coordination](specs/roadmap-coordination/spec.md))
- Plan base: `origin/main` at `96a99218` plus the open commit `3bd026db`. Script: `devkit`. One phase.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each
task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does
not make the approval stale, while any other edit of a plan file does. Notes on a task's result go to
`evidence.md` or `proof/`, never onto a task line.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). Not used here: no stage agent's failure is part of this change. -->

**Who runs what.** A task whose check runs a test says so in its first words (`Conductor:`, runs a
test) and is the conducting session's, run on the machine slot the coordinator hands out; the
implementer's tasks (1.1, 1.2, 1.3, 1.5) have checks that read files and diffs only, and the implementer
runs no test. The implementer makes no design choice beyond [design.md](design.md).

**Run rule** (every task that runs a test applies it): check `df -h /` first; run no suite file at all
while `/var/tmp/devkit-suite/whole-suite.lock` exists or `pgrep -fa "[s]cripts/test-suite.mjs"` shows
another run, and check again after each run; start a run only while the 1-minute load is under the
core count; run the suite as one `env` command with a plain redirect, `env TMPDIR=/var/tmp/ds node
scripts/test-suite.mjs --concurrency=3 <arguments>` (`mkdir -p /var/tmp/ds` first; a `TMPDIR` of at most
12 bytes, since the own-files gate selects `test-suite.test.mjs`), as a background command of the tool,
never with a shell `&`; never run the whole suite (the train runs it). A gate's command is written below
without the `env` prefix and `--concurrency=3`; its `evidence.md` row copies the literal command and
names the prefix and the flag in its result column. The panel's tests run with the desktop app's
bundled binary, named by the version-agnostic form of `CONTRIBUTING.md`, "Testing a mod pack"; before
its first run, `<binary> plugin test --help` prints `Run a mod's tests`.

**Proof files.** Each proof file under `openspec/changes/board-roadmap-lines-outside-block/proof/`
starts with `sysctl -n vm.loadavg` and holds only the extracted lines its task names (the test result
lines named, the `ℹ tests`, `ℹ pass` and `ℹ fail` lines, the `selected` lines, the `suite:` line and an
`# exit <n>` line), never a raw log, every home path replaced by `~`; before it is committed, `grep -nE
'/Users/|/home/'` on it prints nothing.

**No test file or script is added or moved,** so `scripts/test-map.json` is not edited: the loop's
tests go into `plugins/openspec/hooks/roadmap-board.test.mjs`, the panel's into its `.tsx` files under
`plugins/panel/hooks/` (outside the suite's folders, ADR 0026 decision 6). The own files select the
suite's tests through the `direct` and `files` entries of `plugins/openspec/hooks/roadmap-loop.mjs` and
the `files` entries of `plugins/panel/` and `docs/openspec-flow.md`.

**Names this plan gives** (one helper per mechanism; search the module before writing one): the
constant `OUTSIDE_LINE_KINDS` and the board key `outsideLines` (`roadmap-loop.mjs`); the test prefix
`outside lines` with the ids L-1 to L-5 and P-1, P-2. The tests that pin the board's shape, each
named with what happens to it, are the first table of [design.md](design.md), "Tests"; the variants
of each criterion and their proofs are its second table; the mutations M-1 and M-2 its third.

## 1. The roadmap lines outside the block in the JSON board (phase 1)

- [x] 1.1 The loop's tests (AC-1, AC-2, AC-3, AC-4, AC-6): in
  `plugins/openspec/hooks/roadmap-board.test.mjs`, a section `outside lines` after the `outside` section,
  whose comment names the invariant (every roadmap's JSON board, named ones included, lists in file
  order its lines of the classes `ticked`, `archived-unticked` and `previous`, each `{ id, kind, text }`
  with the words the text board prints under "Outside the roadmap" for that class, and nothing else;
  `[]` with none), the layer
  (`roadmap-loop.mjs#boardJsonOf` on the worlds, and `status --board` through `#main` on `boardRepo`)
  and the suite (roadmap-board). The tests: L-1 for `en` and `pt-BR`, on `plainWorld(lang)`, asserting
  `outsideLines` is exactly `[{ id: 't', kind: 'ticked', text: render(lang, 'outside.ticked') }, { id:
  'p', kind: 'previous', text: render(lang, 'outside.previous') }, { id: 'd2', kind:
  'archived-unticked', text: render(lang, 'outside.unticked') }]` and that each `text` is the words
  after the id on that id's row of `RL.boardOf(plainWorld(lang))`; L-2 on `archivedWorld()`, asserting
  `a2`'s row and that `groups.archived` still holds `a2`; L-3 asserting `[]` on `conductedWorld()` and
  `machinesWorld()`; L-4 on `{ ...plainWorld(), run: conductedRun({ ownerWaits: { '@run':
  ownerLine('task-left', { questions: ['t'] }) } }) }`, asserting `t` is in `outsideLines` once, with
  `render('en', 'outside.ticked')`; L-5 for `en` and `pt-BR`, on `boardRepo('plain', { text:
  ROUND_ONE('[x] tk', '[ ] d1', '[ ] p1', '[ ] m1'), named: { alpha: ROUND_ONE('[ ] a1', '[x] a2'),
  beta: ROUND_ONE('[ ] b1') }, files: { ... } })` whose files are `openspec/changes/tk/.openspec.yaml`
  (`schema: devkit\n`), `openspec/changes/a2/.openspec.yaml` (`schema: devkit\n`),
  `openspec/changes/archive/2026-12-01-d1/.openspec.yaml` (`schema: devkit\n`),
  `openspec/changes/p1/.openspec.yaml` (`schema: devkit\n`) and `openspec/changes/p1/proposal.md`
  (`# Proposal\n`, no stage header), asserting the default board's `outsideLines` is exactly the rows of
  `tk`, `d1` and `p1` with their kinds and `render(lang, ...)` texts, that each text ends the id's row
  under the outside block of `cmd(t.main, ['status', '--lang', lang])`, that `d1` is in
  `groups.archived` and `p1` in no group; that the named roadmap `alpha`'s `outsideLines` is exactly
  `[{ id: 'a2', kind: 'ticked', text: render(lang, 'outside.ticked') }]` (a named roadmap's row,
  though the text `status` lists the default roadmap's lines only) and `a2` in none of `alpha`'s
  groups; that `beta`'s `outsideLines` is `[]`; and that `version` is 1. Edit the pinned tests as design.md's first table says: `ROADMAP_KEYS` becomes `['archived',
  'file', 'groups', 'name', 'outsideLines', 'places', 'rounds', 'total']` and T-7's name says `...
  rounds, groups and outsideLines, and groups the five groups`; T-20's contract list gains
  `'.roadmaps[].outsideLines', '.roadmaps[].outsideLines[].id', '.roadmaps[].outsideLines[].kind',
  '.roadmaps[].outsideLines[].text'`; the file's header invariant names `outsideLines` beside the five
  groups. Check (reads files only): `git diff origin/main --
  plugins/openspec/hooks/roadmap-board.test.mjs` removes no line but the `ROADMAP_KEYS` line, T-7's
  name line, the T-20 list line it extends and the header invariant lines it rewrites; `grep -c "outside lines L-" plugins/openspec/hooks/roadmap-board.test.mjs`, 0 at the plan base, prints at least 5 (the new tests' own names are its only hits).
- [x] 1.2 The panel's fixture and tests (AC-5): in `plugins/panel/hooks/fixtures/board.ts`, after each
  roadmap's `groups`, the key `outsideLines`: on `default` the four rows of design.md D-5
  (`evidence-attempts-by-failure`, `own-files-by-content`, `release-pin-is-a-release-file`,
  `test-private-tmpdir`, each `"kind": "ticked"` and the pt-BR text of `outside.ticked`,
  `"text": "marcada no roadmap, mas não arquivada"`, in that order), on the other five `[]`; the head comment gains two lines saying the key
  is composed, not captured: the default board's four rows are the ticked lines with no archive folder
  of the default roadmap on this repository at the plan base, and the other five boards take `[]`, as
  their own counts in the older capture leave no line outside their groups. In
  `plugins/panel/hooks/model.test.tsx`, P-1: the fixture's raw default board holds four `outsideLines`
  rows; `parseBoard(BOARD_STDOUT)` equals `parseBoard` of the fixture with every roadmap's
  `outsideLines` deleted; and a one-roadmap board carrying a row of each kind parses equal to the same
  board without the key. In `plugins/panel/hooks/screens.test.tsx`, P-2: `roadmapRows` of `viewOf` the
  parsed fixture and of `viewOf` the parsed fixture without the key, with `coordination-panels` read,
  are equal, once with `PT_BR` and once with `EN`. Each test's comment names its invariant (the pane
  draws nothing from `outsideLines`), its layer (`model.ts#parseBoard`; `roadmap-panel.ts#roadmapRows`)
  and its suite (the panel's tests, `plugin test plugins/panel`). P-1 and P-2 pass with the base's
  panel code, since the parser is unchanged: no red run is owed for them. Check (reads files only): `git
  diff --numstat origin/main -- plugins/panel/hooks/fixtures/board.ts` reads `35 6`; `git diff
  origin/main -- plugins/panel/hooks/model.test.tsx plugins/panel/hooks/screens.test.tsx` removes no
  line; `git diff origin/main --stat -- plugins/panel` names only those three files; and the four
  ids are the default roadmap's ticked lines with no archive folder, in file order: for each id that
  `grep -oE '^- \[x\] [a-z0-9-]+' openspec/roadmap.md` lists, `find openspec/changes/archive
  -maxdepth 1 -name "????-??-??-<id>"` prints nothing for exactly those four ids, and for every other
  ticked id it prints a folder.
- [x] 1.3 The guide (AC-1 to AC-4): in `docs/openspec-flow.md`, in the `status --board` sentence, after
  the `groups` parenthesis and before `each line placed by the one function`, one clause naming the
  roadmap's `outsideLines`, on every roadmap's board, named ones included: each line of the roadmap
  that is ticked but not archived, archived with its line unticked or begun under the previous script,
  as `{ id, kind, text }`, its `kind` one of `ticked`, `archived-unticked` and `previous`, its `text`
  the words the text board prints under "Outside the roadmap" for that class, and `[]` with none. The sentence's start, which T-21 (`roadmap-board.test.mjs`) asserts, does not
  change; no other test or `scripts/check.py` asserts the sentence (searched every test file under
  `plugins/` and `scripts/` for `each line placed by the one function` and `lists the invalid roadmap
  files by path`). Check (reads files only): `grep -c "outsideLines" docs/openspec-flow.md`, 0 at the
  plan base, prints 1, and `git diff origin/main -- docs/openspec-flow.md` changes that one line only.
- [x] 1.4 Conductor (runs a test): the red half, after 1.1 and 1.2 and before 1.5, under the run rule:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`. Check: the run fails;
  its failing tests are the L-1 to L-5 tests, the edited T-7 test, the edited `T-20 the printed board
  has every key path the contract names`, and `T-20 every key path of fixtures/board.ts is one
  boardJsonOf prints, with a type it prints there` and `T-20 every object of fixtures/board.ts has
  exactly the keys boardJsonOf prints at its path` (the fixture carries a key the base does not print),
  and no other; `proof/red-run.md` holds those names, the `ℹ` lines, the `suite:`
  line and `# exit 1`. The evidence row reads `pass: red on the base as the plan expects` with the counts.
- [x] 1.5 The rows (AC-1 to AC-4, AC-6): in `plugins/openspec/hooks/roadmap-loop.mjs`, after `const
  ARCHIVED_CLASSES = ...`, `const OUTSIDE_LINE_KINDS = ['ticked', 'archived-unticked', 'previous'];`
  with a one-line comment; in `boardJsonOf`, an `outsideLines` list filled in the loop over
  `boardPlaces(f)`, beside the group dispatch and not in its `else if` chain, with `{ id: p.id, kind:
  classOf.get(p.id), text: p.text }` for each place where `p.block === 'outside' &&
  OUTSIDE_LINE_KINDS.includes(classOf.get(p.id))`, and returned as the last key of the object, after
  `groups`; the comment above `boardJsonOf` names the key and where its rows come from (design.md D-1 to
  D-3). Check (reads files only): `git diff -U0 origin/main -- plugins/openspec/hooks/roadmap-loop.mjs`
  has hunks only at the new constant, the comment above `boardJsonOf` and the body of `boardJsonOf`;
  no line of `boardPlaces`, `classifyLines`, `collectRoadmap`, `statusBoard`, `outsideJsonOf`,
  `boardRows`, `tickCmd`, `readAction`, `itemTurnCmd`, `helperEnd`, `helperNext` or `conductCmd` is
  removed or added; `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` prints nothing.
- [x] 1.6 Conductor (runs a test): the green run and the mutations (AC-1, AC-4), under the run rule.
  First `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`, which passes; then
  each mutation of design.md's third table as a scratch edit of `boardJsonOf`, its literal replacement
  text as the table gives it, run with `node scripts/test-suite.mjs
  plugins/openspec/hooks/roadmap-board.test.mjs --test-name-pattern="^outside lines"`, restored by Edit
  and checked restored with `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` equal to
  the diff before the edit. Check: the green run's `suite:` line counts no failed file; M-1 fails `outside
  lines L-4 ...` and M-2 fails both `outside lines L-1 ...` tests, as the table expects;
  `proof/mutations.md` holds, per run, the scratch edit, the failing test names, the `suite:` line and
  the exit line.
- [ ] 1.7 Conductor: merge `origin/main` into `board-roadmap-lines-outside-block` before the final
  verify, after a fetch and, with siblings in flight, after asking the coordinator for a pause of the
  base merges. When the merge moves or renames a file, test or helper this plan names, the same merge
  commit edits `proposal.md`, `design.md` and `tasks.md` to the new path; when it joins a condition of
  this change and one of the base, a test for each side lands before the next review round; when it
  changes a world of `roadmap-board.test.mjs` the L tests read, 1.6 runs again. Check: `git merge-base
  --is-ancestor origin/main HEAD` exits 0 and `git status --short` is clean after the merge commit.
- [ ] 1.8 Conductor (runs the hooks, no test file): the real run (AC-1, AC-2, AC-3, AC-4, AC-6), after
  1.7. In a scratch folder `<scratch>` outside the repository: `git clone -q <this worktree>
  <scratch>/clone`; in the clone add and commit, staged by name, `openspec/roadmaps/probe.md` holding
  one round with `[x] probe-ticked`, `[ ] probe-archived`, `[ ] probe-previous` and `[ ] probe-ready`,
  `openspec/changes/probe-ticked/.openspec.yaml` (`schema: devkit-lite`),
  `openspec/changes/archive/2026-12-12-probe-archived/.openspec.yaml` (`schema: devkit-lite`),
  `openspec/changes/probe-previous/.openspec.yaml` (`schema: devkit`) and
  `openspec/changes/probe-previous/proposal.md` (`# Proposal`, no stage header); extract the base's
  hooks with `git archive origin/main plugins/openspec/hooks` into `<scratch>/base`. Record in
  `proof/real-run.md`, extracted lines only: (a) in the clone, `node
  plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en` and `--lang pt-BR`: the `version`,
  the `probe` board's `outsideLines` (`probe-ticked`, `probe-archived`, `probe-previous` with their
  kinds and texts, in that order), its `groups.archived` holding `probe-archived`, its `groups.ready`,
  and every other board's `outsideLines` whole. Each row of those other boards is checked against the
  roadmap files, not against a fixed list: a `ticked` row's id is a `[x]` line of that board's roadmap
  file with no `openspec/changes/archive/????-??-??-<id>` folder, an `archived-unticked` row's id a
  `[ ]` line with such a folder, a `previous` row's id a `[ ]` line whose change folder has no stage
  header on its files; and every `[x]` line of each roadmap file with no archive folder is a `ticked`
  row of its board. At the plan base the classifier gives, all `ticked`: default
  `evidence-attempts-by-failure`, `own-files-by-content`, `release-pin-is-a-release-file`,
  `test-private-tmpdir`; compozy `claude-md-four-loops`; coordinator `lite-task-checks-before-commit`;
  panels `status-roadmap-of-open-change`, `status-waiting-row-text`; suite `own-files-scan-tests`,
  `acceptance-ids-from-list-items`; train `train-renumber-links`, `archive-rewrite-links`,
  `train-steps-in-an-isolated-session`, `kit-manifest-agent-digests`; a merge at 1.7 may move these,
  and the rule above decides; (b)
  `status --lang en` and `status --lang pt-BR` in the clone with the clone's hooks and with
  `<scratch>/base`'s, and a `diff` of each pair that prints nothing; (c) `status --board --lang en` and
  `--lang pt-BR` with both hooks, the branch's output with every roadmap's `outsideLines` deleted by a
  one-line `node -e` script, and a `diff` of each pair that prints nothing. Check: the file holds (a) to
  (c), every row of (a) meets the rule and no line the rule names lacks its row, the four `diff`s
  empty, and `grep -nE '/Users/|/home/'` on it prints nothing.
- [ ] 1.9 Conductor (runs a test): the touched suite test file once alone on real git (AC-1 to AC-4,
  AC-6), after 1.7, under the run rule: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs
  plugins/openspec/hooks/roadmap-board.test.mjs`, as one `env` command. Check: it passes, and
  `proof/real-git.md` holds its `ℹ` lines, its `suite:` line and `# exit 0`.
- [ ] 1.10 The plan and the packs validate (AC-1 to AC-6): `openspec validate
  board-roadmap-lines-outside-block --type change --strict` and `claude plugin validate .` (runs no
  test). Check: each prints that it is valid.
- [ ] 1.11 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` green, after 1.7 (AC-5); P-1 and P-2 among its passing tests.
- [ ] 1.12 Gate: `node scripts/test-suite.mjs --own-files` green, under the run rule after 1.7 (AC-1, AC-2, AC-3, AC-4, AC-6); its own `pass` row with its `selected` lines and its `suite:` line, again after any later base merge that stales the evidence.
- [ ] 1.13 Gate: `python3 scripts/check.py` green, after 1.7 (AC-1 to AC-6).

## Workflow follow-up

- The pr-verifier writes `evidence.md` from the gate rows, `proof/red-run.md`, `proof/mutations.md`,
  `proof/real-run.md` and `proof/real-git.md`; then the review bench runs (`review-change`), with the
  gate results passed to the reviewers.
- The delivery reads [release.md](release.md) and writes the versions, the `CHANGELOG.md` entry and
  the CI pins at the merge; the train runs the whole suite on real git.
- Retro candidate, already decided by the owner: a roadmap line that draws `outsideLines` on the
  roadmap panel, reading the key this change adds.
