<!-- devkit-stage tasks result=passed attempt=1 commit=b893c27c4075f23e0998f438526f6985c080c1e1 -->
# Tasks

- Change: `board-change-outside-roadmaps`
- Date: 2026-12-06
- Owner: the repository owner
- Links: [proposal.md](proposal.md), [release.md](release.md), the spec deltas [roadmap-coordination](specs/roadmap-coordination/spec.md) and [devkit-panel](specs/devkit-panel/spec.md), the mock [mock/Board.html](mock/Board.html)
- Plan approval: devkit-lite asks no approval of its own: the coordinator relayed the owner's delegation on 2026-12-06 (coordinator-relayed, not typed in this session).

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). Not used here: no stage agent's failure is part of this change. -->

**Run rule** (every task below that runs a test says it applies): check `df -h /` first; run no suite
file at all while `/var/tmp/devkit-suite/whole-suite.lock` exists (another session's whole-suite run holds
it), and check again after each run; start a run only while the 1-minute load is under 8; run the suite
as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 <args>` (`mkdir -p /var/tmp/ds`
first), as a background command of the tool, never with a shell `&`; never run the whole suite (the
train runs it). The panel gate part is `claude plugin test plugins/panel` with the desktop app's bundled
binary, named by absolute path, as CONTRIBUTING.md, "Testing a mod pack", says; before it, `<binary>
plugin test --help` prints `Run a mod's tests`.

**No test file or script is added or moved.** The new loop tests go into
`plugins/openspec/hooks/roadmap-board.test.mjs`, the panel's into its `.tsx` test files under
`plugins/panel/hooks/` (outside the suite's folders, ADR 0026), so `scripts/test-map.json` is not edited.
The own files map to `plugins/openspec/hooks/roadmap-loop.mjs` (its `direct` entry, eight files, and its
`files` entry), `plugins/panel/` (`files` only) and `docs/openspec-flow.md` (`files` only).

**The names this plan gives** (one helper per mechanism): `collectRoadmap`'s option `outside` and its
facts key `outsideFacts`; `boardPlaces`' flag `unlisted` on the place it files for a change off the
roadmap; `outsideJsonOf` (roadmap-loop.mjs); `sharedReads`' field `outsideClaims`; the panel's
`outsideRows` (roadmap-panel.ts) and `owesCounts` (model.ts); the labels `roadmap.outside` and
`roadmap.outsideNote` (text.ts). Before writing one, search the module for a helper that already does it.

## Existing tests that pin what changes

Searched for the board's top-level key set (`roadmaps` with `invalid`), the per-roadmap and group key
lists (`ROADMAP_KEYS`, `GROUP_KEYS`), the helpers that compare key paths (`shapeOf`, `printedBoard`,
`fixtureBoard`), the guide's JSON sentence, the owes line and its figures (`owes`, `quem deve`, `who
owes`, `OWES_FIXTURE`), the label tables' key tests, `boardPlaces(` and `collectRoadmap(` in every test
file. Each row is edited in the task named, adding what the row says and changing no other assertion.

| File | Test | Invariant it keeps | Handling | Task |
|---|---|---|---|---|
| `roadmap-board.test.mjs` | `T-15 with no roadmap file roadmaps is empty and the exit code is 0` | no roadmap: an empty board, exit 0 | the expected object gains `outside: []` | 1.4 |
| `roadmap-board.test.mjs` | `T-20 the printed board has every key path the contract names` | the contract's key paths are printed | the list gains `.outside[].id`, `.outside[].machine`, `.outside[].phases`, `.outside[].state` and the state entry's paths under `.outside[].state` | 1.5 |
| `roadmap-board.test.mjs` | the `printedBoard` helper (read by the four T-20 fixture tests) | a board with every path | gains `outside`, printed by `outsideJsonOf` with a row of this clone with a state and phases, one with state and phases null, and one on `avell` | 1.5 |
| `roadmap-board.test.mjs` | `T-20 every key path of fixtures/board.ts ...`, `T-20 every object of fixtures/board.ts has exactly the keys ...`, `T-20 ... state entry's key paths ...`, `T-20 fixtures/board.ts holds no home path` | the fixture follows the printed board | unchanged; they pass once the fixture gains `outside` in the same task | 1.5 |
| `roadmap-board.test.mjs` | `T-21 the guide names status --board and its JSON board` | the guide's sentence names the board's keys | its pattern ends with `"invalid": [...], "outside": [...]}` | 1.6 |
| `plugins/panel/hooks/fixtures/board.ts` | the `BOARD_STDOUT` capture | the panel's tests read the board the loop prints | gains the composed `outside` key | 1.5 |
| `screens.test.tsx` | `panels-board-extras on the fixture the who-owes figures equal actingCount and the working count` | the who-owes figures on the fixture | the agents figure is `counts.working + 1`, the fixture's one outside row (never read) | 3.1 |
| `panel.test.tsx` | `OWES_FIXTURE`, read by `panels-board-extras the counts line follows the Now box ...` and `... read in English with the language option` | the who-owes line closes the boards before the help link | `quem deve: você (2) · agentes (2)` and `who owes: you (2) · agents (2)` | 3.1 |

Unchanged and passing as they are, each one a proof named in the test table below:
`roadmap-board.test.mjs` T-1 to T-14, T-16 to T-19 (T-18b's four: the outside claims read makes no
GitHub call and takes the shared archive dates; `collectRoadmap` without `outside` returns what it did),
T-22 to T-27, `joined board ...`, `AC-18 ...` and every `unreadable-line ...` test; `T-9 <world>
(<lang>): boardOf prints the text it printed at the plan base` (six) and the other T-9 tests;
`roadmap-named.test.mjs`, `roadmap-loop-upfront-check.test.mjs`, `roadmap-loop.test.mjs` and
`stage-models-table.test.mjs`, whose `collectRoadmap` calls pass no `outside`;
`plugins/openspec/hooks/panel-capture-fixtures.mjs` (its `shapeOf` and `captureOf` walk any key, so it is
not edited); `plugins/panel/hooks/fixtures/state.ts` (no state capture is added: the fixture's outside
row carries `state` null); `model.test.tsx` `parseBoard reads version 1: six roadmaps ...`, the seven
`actingCount ...` tests, the `boardCounts` tests, `the two label tables have the same keys` and `no label
of either table is empty`; `screens.test.tsx` `D-7 #19 ...`, `D-11 #2 the roadmap line sums every board
of the fixture ...`, `D-8 #15 ...` and the other `panels-board-extras ...` tests (their boards have no
`outside`); `panel.test.tsx` `AC-11 AC-14 ...` (it presses every roadmap Button, the outside ones too)
and `D-7 a project with no roadmap file reads that it has no roadmap` (no `outside` key reads as none).

## Test table: each variant of each criterion and its proof

Loop tests are in `plugins/openspec/hooks/roadmap-board.test.mjs` under the prefix `outside`, panel
tests under the prefix `outside` in the file named.

| AC | Variant | Proof |
|---|---|---|
| AC-1 | an unlisted change of this clone with phases and a readable action | `outside O-1 status --board lists an unlisted change with its phases and the state command's entry` (repository); `outside O-2 outsideJsonOf gives an unlisted change its phases and state entry` (pure); real run 3.3 |
| AC-1 | none unlisted | `outside O-3 status --board prints outside [] when every unfinished change is listed` (repository); T-15 edited (no roadmap) |
| AC-1 | open only on another machine, claim read here | `outside O-4 status --board lists an unlisted change open only on avell with its machine, after this clone's rows` (repository, a clone opens it, then a fetch) |
| AC-1 | a claim with no machine; a claim not read here | `outside O-5 outsideJsonOf gives a claim with no machine machine null and leaves out a claim read with placed null` (pure); `outside O-6 status --board leaves out an unlisted branch not fetched here and asks GitHub nothing for it` (repository) |
| AC-2 | a change another roadmap lists | `outside O-7 status --board leaves a change alpha lists out of outside` (repository, `heldRepo`); `outside O-8 outsideJsonOf leaves out an id the listed set holds` (pure) |
| AC-2 | ticked but not archived | `outside O-9 status --board leaves a ticked line whose change is unfinished out of outside, the text board filing it outside` (repository); O-10 (pure) |
| AC-2 | archived with its line unticked; begun under the previous script | `outside O-10 outsideJsonOf leaves out the ticked, previous-script and archived-unticked lines of the plain world` (pure; asserts each of the three ids) |
| AC-3 | usage error of the change loop | `outside O-11 status --board survives a LoopUsageError of an unlisted change: exit 0, its row with state null, every board as with it readable` (repository) |
| AC-3 | usage error of the stage checker | `outside O-12 status --board survives a FlowUsageError of an unlisted change` (repository) |
| AC-3 | previous script | `outside O-13 outsideJsonOf gives an unlisted change on the previous script state null` (pure) |
| AC-3 | any other error (negative) | `outside O-14 status --board stops with another error of an unlisted change's next action` (repository, exit 3) |
| AC-4 | the text board, both languages | the six `T-9 ... boardOf prints the text it printed at the plan base` tests, unchanged; `outside O-15 boardOf prints the same text with and without outsideFacts, in en and pt-BR` (pure); real run 3.3 (`diff` against the base's hooks, both languages) |
| AC-4 | `collectRoadmap` without the option | `outside O-16 collectRoadmap without outside returns the facts of today and no outsideFacts key` (repository, as T-19) |
| AC-5 | a board with `outside` | `outside P-1 parseBoard reads the outside rows with the in-progress row mapping` (`model.test.tsx`; asserts a row with a state, one on `avell`, one with no id dropped) |
| AC-5 | a board with no `outside` key, or not an array | `outside P-2 parseBoard reads a board with no outside key, or one that is not an array, as an empty list` (`model.test.tsx`; asserts missing, string, object and null) |
| AC-6 | after the last board and before the owes line, with the count | `outside P-4 the block follows alpha's last line and precedes the who-owes line, its heading counting the rows` (`screens.test.tsx`, pt-BR and en; asserts the order and the heading's `right`) |
| AC-6 | one line per change, drawn as an In-progress line | `outside P-5 a row of this clone is the row In progress gives the same line, but its key` (`screens.test.tsx`; asserts a read card, a never-read card and the machine row) |
| AC-6 | presses to its change panel | `outside P-6 the outside line and its Abrir press show that change's panel` (`screens.test.tsx` press keys and actions; `panel.test.tsx` `outside P-9 a press on an outside line in the pane shows its change panel and runs no session`) |
| AC-6 | a row on another machine | `outside P-7 a row on avell reads aberta em avell with no press and no machine row` (`screens.test.tsx`) |
| AC-6 | absent when empty | `outside P-8 with outside empty or missing no row of the block is drawn and the text is the text without it` (`screens.test.tsx`; asserts both) |
| AC-6 | the rows carry their states; on the fixture and on the pane | `outside P-10 an outside row's state is drawn from the board and no state --change runs for it` (`panel.test.tsx`); `outside P-11 on the fixture the block sits after the last board and before the who-owes line` (`screens.test.tsx`); real run 3.3 |
| AC-7 | owner, running, never read, other machine, archived, an id also on a board, empty | `outside P-12` to `outside P-18` (`model.test.tsx`, one guard each, named in task 3.1) |
| AC-7 | the owes line with outside changes | `outside P-19 the who-owes line of Two boards with o1 to o4 reads you (3) and agents (6)` (`screens.test.tsx`, both languages) |
| AC-7 | header counts, Now box and band unchanged | `outside P-20 the counts line, the Now box and the band read the same with outside changes` (`screens.test.tsx`; asserts each of the three); `D-11 #2 ...` unchanged on the fixture |
| AC-8 | existing in-progress rows | T-1, T-12 (pure and both repository shapes), T-13, T-22 to T-25 and `unreadable-line ...` unchanged; `outside O-17 every roadmap's groups are the same with and without an unlisted change` (repository) |
| AC-8 | the remote/claims branch | `outside O-4` asserts the roadmap's remote line `aaa` still reads `{ id: 'aaa', machine: 'avell', phases: null, state: null }`; T-18b unchanged; task 1.1's check that `git diff` removes no line of the remote and claims statements of `collectRoadmap` |

## 1. The outside list in the JSON board (phase 1)

- [x] 1.1 The next steps of the unlisted changes (AC-1, AC-3, AC-8): in
  `plugins/openspec/hooks/roadmap-loop.mjs`, `collectRoadmap` takes a new option `outside = false`. Only
  when it is true, in a block of its own after the `heldBy` block and before the return, for each `u` of
  `list` whose id no roadmap of `all` lists (`roadmapIds`, the set of every roadmap's line ids, built in
  that block as the `stages` block builds its own), it reads the action as a line does: `unplacedAction(start, u.id)`, else `nextAction(start, u.id, { env, lang: l,
  openspec, gh, fetchBase, stages: true })`; a `LoopUsageError` or `FlowUsageError` leaves the change with
  no action, any other error is thrown; an `isPrevious` action leaves it with none too; else the action,
  `stateFactsOf(start, u.id, { roadmapIds })` and its phase count (`locateChange` and `readPhases`, as the
  lines' phases are read, a count of 0 or an unreadable `tasks.md` giving none) are kept. It returns them
  as one more key, `outsideFacts: { actions, stateFacts, phases }`, present only with `outside`; no other
  key of the facts changes. The function's head comment names the option. Check: under the run rule,
  `node scripts/test-suite.mjs --own-files --direct` passes; in `git diff origin/main --
  plugins/openspec/hooks/roadmap-loop.mjs`, the only removed lines of `collectRoadmap` are its options
  line and its return object's lines (each re-added with the new option or key), and no line of
  `entriesOf`, `boardRows`, `stateRow` or `remoteText` is removed (AC-8: the remote and claims statements,
  `const read =` to `otherOpen`, are untouched).
- [x] 1.2 The flag on the classifier's place (AC-1, AC-4, AC-8): in `boardPlaces`, the place it files for
  an unfinished change off this roadmap that no named roadmap holds here (`outside.other`) gains
  `unlisted: true`; no other place, block, group or text changes (`boardRows` reads only `block`, `id`
  and `text`). The comment above `boardPlaces` names the flag. Check: under the run rule, the T-9 tests
  and `outside O-15` pass.
- [x] 1.3 The list and the command (AC-1, AC-2, AC-3, AC-8): export `outsideJsonOf(f, { listed, remote
  })` beside `boardJsonOf`: the places of `boardPlaces(f)` flagged `unlisted` whose id `listed` (every
  valid roadmap's line ids) does not hold, in that order, each `{ id, machine: null, phases:
  f.outsideFacts?.phases[id] ?? null, state }`, `state` the `stateEntryOf(action, facts, { lang })` of its
  `outsideFacts` action and facts, or `null` with either missing; then, by id, each claim of `remote`
  (a `Map` of `remoteClaims`' claims) whose `placed` is not null, whose id `listed` does not hold and that
  is not a row of this clone or an unfinished change here, as `{ id, machine: claim.machine ?? null,
  phases: null, state: null }`. `sharedReads` gains `outsideClaims: remoteClaims(start, { env, gh:
  OFFLINE_GH, archived: new Set(dates.keys()) })` (no `ids`: every change branch but the default; no
  GitHub call, so a branch not current in this clone's remote-tracking refs reads with `placed` null and
  is left out); its `claims` read does not change. `statusBoard` passes `outside: true` to the first
  roadmap's `collectRoadmap` only and prints `{ version: 1, roadmaps, invalid, outside }`, `outside` being
  `outsideJsonOf(<first roadmap's facts>, { listed, remote: shared.outsideClaims.claims })`, or `[]` with
  no valid roadmap. The comments of `statusBoard`, `sharedReads` and the module head's facts list name the
  key. Check: under the run rule, `node scripts/test-suite.mjs --own-files --direct` passes; `git diff
  origin/main -- plugins/openspec/hooks/change-loop.mjs` prints nothing.
- [x] 1.4 The loop's tests (AC-1 to AC-4, AC-8): in `plugins/openspec/hooks/roadmap-board.test.mjs`, a
  section `outside` whose comment names the invariant (the JSON board lists, once, every change unfinished
  here or claimed elsewhere that no roadmap lists, with an in-progress row's keys; it changes no text line
  and no roadmap's groups), the layer (`roadmap-loop.mjs#collectRoadmap`, `#boardPlaces`, `#outsideJsonOf`
  and `status --board` through `#main`) and the suite (roadmap-board), and the tests O-1 to O-17 of the
  test table, one per guard: O-1 on `boardRepo('plain')` with the default roadmap listing `ph` and `alpha`
  listing `a1`, plus the unlisted `loose` with three phases (its row equals `{ id: 'loose', machine: null,
  phases: 3, state: stateOfCmd(t.main, 'loose') }`); O-4 as T-12 (a clone opens the listed `aaa` and the
  unlisted `zzz` on `avell`, then a fetch), asserting `outside` is `[{ id: 'zzz', machine: 'avell', phases:
  null, state: null }]` and the roadmap's in-progress group is T-12's; O-6 opens `yyy` in the clone after
  the fetch, so its ref is not current here, counts the injected gh's calls and asserts none names `yyy`;
  O-9 on a roadmap with `[x] tk` whose folder is unfinished, asserting the text board's outside block
  holds `tk` and `outside` does not; O-11, O-12 and O-14 with the fixtures of the `unreadable-line AC-1`,
  `AC-2` and `AC-4` tests applied to an unlisted change; O-16 as T-19 with `outside: false` and with no
  option; O-17 compares every roadmap's `groups` of one board with and without the unlisted change. Edit
  T-15 as the table above says. Check: under the run rule, `node scripts/test-suite.mjs --own-files
  --direct` passes, and `git diff origin/main -- plugins/openspec/hooks/roadmap-board.test.mjs` removes
  no line but the T-15 assertion.
- [x] 1.5 The panel's fixture follows (AC-1, AC-5): in `plugins/panel/hooks/fixtures/board.ts`, after
  `"invalid": []`, the key `"outside"` with one row, `{ "id": "roadmap-run-preopens-sessions", "machine":
  null, "phases": null, "state": null }` (the one unfinished change no roadmap listed in this repository on
  2026-12-06, the mock's data, as `status --board` prints a row whose next step it cannot read); the head
  comment says the key is composed, not captured. In `roadmap-board.test.mjs` edit `printedBoard` and the
  T-20 contract list as the table above says. The panel's tests do not read the key before task 2.1.
  Check: under the run rule, the four T-20 fixture tests pass unchanged and the panel gate part passes.
- [x] 1.6 The guide (AC-1): in `docs/openspec-flow.md`, the `status --board` sentence's JSON becomes
  `{"version": 1, "roadmaps": [...], "invalid": [...], "outside": [...]}`, and after the `invalid` clause
  one clause says that `outside` lists, with the keys of an in-progress row, each change unfinished here or
  claimed on `origin` by another machine that no roadmap lists, `[]` with none or with no roadmap. Edit
  T-21's pattern as the table above says; no other test asserts that sentence (searched every test file
  and `scripts/check.py`). Check: `python3 scripts/check.py` passes and T-21 passes.
- [x] 1.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run under the run rule (AC-1, AC-2, AC-3, AC-4, AC-8); the `--direct` part is its own `pass` row with its `selected` and `suite:` lines.

## 2. The block on the roadmap panel (phase 2)

- [x] 2.1 The reader (AC-5): in `plugins/panel/types/index.d.ts`, `PanelsBoard` becomes `{ roadmaps:
  PanelsRoadmap[]; invalid: string[]; outside: PanelsInProgress[] }`, its comment naming the rows no
  roadmap lists; in `plugins/panel/hooks/model.ts`, `parseBoard` returns `outside:
  inProgressOf(read.value.outside)` (a missing or non-array value reads as `[]`, a row with no id is
  dropped, as for `groups.inProgress`); the file's head comment names the key. Tests P-1 and P-2 in
  `plugins/panel/hooks/model.test.tsx`, and on the fixture `FIXTURE_BOARD.outside` equals `[{ id:
  'roadmap-run-preopens-sessions', machine: null, phases: null, state: null }]`. A broken JSON answer
  stays `not-json` (the existing test). Check: under the run rule, the panel gate part passes.
- [x] 2.2 The labels (AC-6): in `plugins/panel/hooks/text.ts`, `roadmap.outside` (`Fora dos roadmaps`,
  `Outside the roadmaps`) and `roadmap.outsideNote` (`Changes não terminadas que nenhum roadmap lista`,
  `Unfinished changes that no roadmap lists`) in `PanelText` and both tables; `hooks/i18n.ts` does not
  change (it holds no label). Test `outside P-3 the block's labels in each language` in `model.test.tsx`.
  Check: under the run rule, the panel gate part passes and the two label-table tests pass unchanged.
- [x] 2.3 The block (AC-6): in `plugins/panel/hooks/roadmap-panel.ts`, `outsideRows(board, v, states,
  text, ctx): Row[]`, beside `boardRows`: none when `board.outside` is empty; else `space('outside', 2)`,
  `{ kind: 'heading', key: 'outside:heading', text: t.outside, right: '<n>' }`, `{ kind: 'caption', key:
  'outside:note', text: t.outsideNote }` and, per row, `inProgressRows('outside', row, v, states, text,
  ctx)` (so a row of this clone presses `changePress(id)`, carries the machine row with `openPress(id)`,
  and a row on another machine reads `aberta em <machine>` with no press); `roadmapRows` pushes it after
  the boards and before the who-owes line's space. The file's head comment names the block. Tests P-4 to
  P-8 and P-11 in `plugins/panel/hooks/screens.test.tsx`, each section's comment naming its invariant, on
  `TWO_BOARDS_VIEW`'s boards with an `outside` and on `FIXTURE_VIEW`. Check: under the run rule, the panel
  gate part passes; `git diff origin/main -- plugins/panel/hooks/screens.test.tsx` removes no line.
- [x] 2.4 The states of the rows and the pane (AC-6): in `plugins/panel/hooks/register.tsx`,
  `rowStatesOf` also takes each `board.outside` row with `machine` null, once per id, so its entry is kept
  as a board row's is; the comment of `rowStatesOf` says so. Tests P-9 and P-10 in
  `plugins/panel/hooks/panel.test.tsx` (the `world` mock's board an answer with an `outside` row
  `loose` carrying a state entry and one `s` on `avell`): on open, `/devkit-panel status roadmap` holds
  `loose`'s line drawn from its row, in `pt-BR` and with `language: en`; no `state --change loose` runs;
  a press on `change:loose` and on `open:loose` in the pane shows `loose`'s panel, runs the processes a
  press on a board line runs, calls no tool and fills no prompt; the pane has no `change:s` or `open:s`.
  Check: under the run rule, the panel gate part passes and `AC-11 AC-14 ...` passes unchanged.
- [x] 2.5 The documents, second part (AC-6): `plugins/panel/README.md`'s roadmap panel bullet names the
  block after the last board (heading with its count, the note, one line per change as under In progress,
  absent when empty) and its "What it reads" item says the board's `outside` rows carry their entries too;
  `docs/openspec-flow.md`'s "What it shows" names the block and its "What it reads" the `outside` rows.
  No test asserts those sentences (searched `plugins/`, `scripts/` and every test file). Check: `python3
  scripts/check.py` passes.
- [x] 2.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run under the run rule (AC-5, AC-6); the `--direct` part is its own `pass` row with its `selected` and `suite:` lines.

## 3. The who-owes line, the base merge, the real run and the evidence gate (phase 3)

- [x] 3.1 The who-owes figures (AC-7): in `plugins/panel/hooks/model.ts` export `owesCounts(board,
  states): { you: number; agents: number }`: `you` starts at `boardCounts(board, states).forYou` and
  `agents` at its `working`; each `board.outside` row, each id once and none already in a board's
  in-progress or stuck group, adds nothing when `states[id]` reads `archived`, one to `you` when
  `whoActs(states[id])` is `owner`, else one to `agents` (a running, never-read or other-machine row).
  `boardCounts`, `owedIds`, `actingCount`, `inProgressSum` and `band.tsx` do not change. In
  `roadmap-panel.ts`, `roadmapRows`' who-owes line reads `owesCounts`; the counts line still reads
  `boardCounts`. Tests in `plugins/panel/hooks/model.test.tsx`, one per guard: `outside P-12` an owner row
  adds to `you`; `P-13` a running row to `agents`; `P-14` a never-read row to `agents`; `P-15` a row on
  `avell` to `agents`; `P-16` an `archived` row to neither; `P-17` an outside id also in a board's
  in-progress group counts once; `P-18` an empty `outside` gives `boardCounts`' `forYou` and `working`.
  Tests P-19 and P-20 in `screens.test.tsx`. Edit the two pinned tests of the table above. Check: under
  the run rule, the panel gate part passes and the seven `actingCount ...` tests pass unchanged.
- [x] 3.2 The documents, third part (AC-7): `plugins/panel/README.md`'s who-owes sentence says n and m
  count the outside changes too (one waiting for you in n, any other in m) while the five counts, the Now
  box and the band count only the roadmaps. No test asserts it (searched as in 2.5). Check: `python3
  scripts/check.py` passes.
- [x] 3.3 Conductor: merge `origin/main` into `board-change-outside-roadmaps` before the final verify, in
  the order the coordinator set against `change-state-other-machine` (Workflow follow-up). When the merge
  moves or renames a file or helper the plan names, the same commit edits `proposal.md` and `tasks.md`;
  when it joins a guard of this change and one of the base into one condition, a test for each side lands
  before the next review round. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git
  status --short` is clean after the merge commit.
- [x] 3.4 Conductor: the real run (AC-1, AC-2, AC-4, AC-6, AC-7). In a scratch folder outside the
  repository: `git clone -q <this worktree> <scratch>/clone`; in the clone commit
  `openspec/changes/outside-probe/.openspec.yaml` (`schema: devkit-lite`) and its `requirements.md`
  stage header, a change no roadmap lists; extract the base's hooks with `git archive origin/main
  plugins/openspec/hooks | tar -x -C <scratch>/base`. Record in
  `openspec/changes/board-change-outside-roadmaps/proof/real-run.md`, extracted lines only, home paths
  redacted: (a) `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en` in the clone,
  its `outside` array and each roadmap's name and in-progress ids (`outside-probe` with `machine` null
  and its state entry, no line of a roadmap under `outside`); (b) `status --lang en` and `--lang pt-BR` in
  the clone with this branch's hooks and with `<scratch>/base`'s, and `diff` of each pair printing nothing
  (AC-4); (c) the wall time of `status --board --lang pt-BR` in this worktree with this branch's hooks
  and with the base's, each run twice with the load under 8, beside the `devkit-panel` spec's 15 s bound
  for the pane's read; (d) one headless session in the clone with the bundled binary, `-p --input-format
  stream-json --output-format stream-json --verbose --plugin-dir <clone>/plugins/panel --model haiku`,
  sending `/devkit-panel`, then `/devkit-panel status roadmap` until its footer says the read landed: the
  roadmap screen's text from the last board to the who-owes line (the block with `outside-probe` and the
  who-owes figures worked out by hand beside the drawn ones), once in `pt-BR` and once with `--settings`
  holding `{"pluginConfigs":{"devkit-panel@inline":{"options":{"language":"en"}}}}`. Probe the binary's
  login with one short run first. Check: the file holds (a) to (d), both `diff`s empty, and
  `grep -nE '/Users/|/home/'` on it prints nothing.
- [x] 3.5 The plan and the packs validate (AC-1 to AC-8): `openspec validate board-change-outside-roadmaps
  --type change --strict`, `claude plugin validate .` and the bundled binary's `plugin validate
  plugins/panel` pass, the last one's `calls:` line naming none of the nouns `plugins/panel/README.md`
  lists as never called. Check: each prints valid.
- [x] 3.6 Conductor: the touched suite test file once alone on real git (AC-1 to AC-4, AC-8), after the
  merge of 3.3 and under the run rule: `DEVKIT_SUITE_GIT=real env TMPDIR=/var/tmp/ds node
  scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/roadmap-board.test.mjs`. Check: it passes,
  and `evidence.md` gets its own row with its `selected` and `suite:` lines.
- [x] 3.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run under the run rule after the merge of 3.3 (AC-1 to AC-8); the `--own-files` part is its own `pass` row with its `selected` and `suite:` lines, again after any later base merge that stales the evidence.

## Workflow follow-up

- Before the implementer starts, the coordinator confirms the order against `change-state-other-machine`,
  which lands after this change and builds on `outside`, `outsideJsonOf`, `outsideRows` and the
  other-machine branch of `inProgressRows` that this change leaves as it is.
- One roadmap candidate for the retro: draw on the boards the three kinds of roadmap line the text outside
  block shows (ticked but not archived, archived with the line unticked, began under the previous script).
- The pr-verifier writes `evidence.md` from the gates' rows, the real-git row and `proof/real-run.md`;
  then the review bench runs (`review-change`), with the gate results passed to the reviewers.
- The delivery reads `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`) and writes the
  versions, the `CHANGELOG.md` entry and the CI pins at the merge; the train runs the whole suite on real
  git.
