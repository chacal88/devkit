<!-- devkit-stage design result=passed attempt=2 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Design

- Change: `board-roadmap-lines-outside-block` · Date: 2026-12-12 · Owner: the repository owner
- PRD / tech spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [decisions.md](decisions.md))
- Plan base: `origin/main` at `96a99218` plus the open commit `3bd026db`

## Context

See [proposal.md](proposal.md), "Why". The state at the plan base:

- `classifyLines` (`plugins/openspec/hooks/roadmap-loop.mjs`) gives each roadmap line a class; the
  three this change is about are `ticked`, `archived-unticked` and `previous`.
- `boardPlaces(f)` is the one placing both boards read (ADR 0042 decision 2). For those three classes
  it files the line in the text block `outside` with the words `say('outside.ticked')`,
  `say('outside.unticked')` and `say('outside.previous')` (the message keys of
  `plugins/openspec/hooks/change-loop.mjs`, in English and Brazilian Portuguese), and the JSON group
  `archived` for `archived-unticked`, none for the other two.
- `boardJsonOf(f, meta)` reads `boardPlaces(f)` for the five groups and builds the per-roadmap
  object `{ name, file, archived, total, places, rounds, groups }`. It already holds
  `classOf`, a `Map` of line id to class.
- `statusBoard` calls `collectRoadmap` per roadmap with `readFlying: true` and `stages: true`, then
  `boardJsonOf`. The `previous` class is known there: `collectRoadmap` reads each open line's next
  action and adds the ids whose action `isPrevious` reports to the `previous` set before it classifies
  the lines again (the loop at the comment "First every open line, to read each one's action"), the
  same code the text `status` runs. A probe at the plan base on a scratch repository, a roadmap
  holding `[ ] p1` (a change whose only file is a headerless `proposal.md`), `[x] t1` (unfinished) and
  `[ ] r1`, called `collectRoadmap` with the options `statusBoard` passes and got the classes
  `previous`, `ticked` and `ready`, and `boardPlaces` filed `p1` and `t1` under `outside` with the
  words the text board prints. Task 1.1's test L-5 proves it through `status --board` itself.
- The panel reads the board only through `parseBoard` (`plugins/panel/hooks/model.ts`, called from
  `readBoard` in `plugins/panel/hooks/reads.ts`), which copies the known keys of each roadmap and drops
  any other; every screen draws from the parsed `Board`.

## Goals / Non-Goals

**Goals:** the `outsideLines` key on every roadmap's board, from the one placing; tests for each
variant of each criterion; the panel fixture following the printed board.

**Non-Goals:** any edit of `boardPlaces`, `classifyLines`, `collectRoadmap`, `statusBoard`,
`outsideJsonOf`, `boardRows` or a message table; any panel source file (`model.ts`,
`types/index.d.ts`, the screens); `scripts/test-map.json`.

## Decisions

**D-1 The rows are read from `boardPlaces` inside `boardJsonOf`.** In the loop over `boardPlaces(f)`
that fills the groups, a place is a row of `outsideLines` when both hold: its `block` is `outside`,
and `classOf.get(p.id)` is one of the three classes (a module constant `OUTSIDE_LINE_KINDS =
['ticked', 'archived-unticked', 'previous']`, placed after `ARCHIVED_CLASSES`). The row is `{ id:
p.id, kind: classOf.get(p.id), text: p.text }`. The check stands beside the group dispatch, not in its
`else if` chain, so an `archived-unticked` place still goes to `groups.archived`. The first condition
keeps the rows to the text block's rows: the run's end line (`@run`) is placed under its first
question's id in the `owner` block, and that id could be a line's. The second keeps out the other
outside rows, a change off the roadmap (`outside.other`, flagged `unlisted`) and a change of another
roadmap that cannot be read. Alternatives: (a) a new field on the place (`kind`) set in `boardPlaces`,
rejected because it changes the place objects that `outside O-15 boardPlaces flags only the place
...` (`roadmap-board.test.mjs`) pins with a `deepEqual`, and touches a function both boards read for a
key only the JSON prints; (b) reading `f.lines` directly in `boardJsonOf`, rejected because it is a
second classification of what the text board shows (ADR 0042 decision 2), and the text would then be
built twice.

**D-2 Shape, name and place.** `outsideLines` comes last in the roadmap's object, after `groups`:
`{ name, file, archived, total, places, rounds, groups, outsideLines }`, always present, `[]` with
none (the coordinator's answers in [requirements.md](requirements.md)). `version` stays 1: a key is
added and no key changes, and the panel's parser ignores it. Rows keep the order of
`boardPlaces`, which is the file order of the roadmap's lines, the order of the text block.

**D-2a Every roadmap's board, named ones included.** `statusBoard` builds each roadmap's facts with
its own `collectRoadmap` call, and `boardPlaces` of those facts files that roadmap's lines of the three
classes under `outside` with the same `outside.*` words. So a named roadmap's board carries its rows
too, although the text `status` (`statusCmd`, which takes no roadmap option) prints the default
roadmap's lines only and has no row to match them. The spec says so, with a scenario of its own, and
L-5 asserts a ticked line on the named roadmap `alpha`. Emitting rows for the default roadmap only was
considered and rejected: it would hide a named roadmap's stale lines from the JSON, the gap this change
closes, and would need a roadmap-name test in `boardJsonOf` that the one placing does not have.

**D-3 The text is the place's text.** `p.text` is the exact string the text board prints after the id
(`boardRows` prints `id` then `text`), in `normalizeLang(f.lang)`, the language `--lang` set. No
machine suffix applies: `tagged` is not called for those three places.

**D-4 The spec delta adds a requirement and modifies none.** An ADDED requirement in
`roadmap-coordination` carries the key. MODIFIED of "The status command prints every roadmap's board as
JSON" was considered, to name the key in its "One key per field" scenario; rejected because the
scenario says what the object holds, not that it holds only those keys, so it stays true, and a
MODIFIED would copy a 60-line block that sibling changes may also edit.

**D-5 No panel source change; the fixture follows the printed board.** The T-20 test `every object of
fixtures/board.ts has exactly the keys boardJsonOf prints at its path` (`roadmap-board.test.mjs`)
fails once every printed roadmap carries `outsideLines` and the fixture's do not, so
`plugins/panel/hooks/fixtures/board.ts` gains the key on each of its six roadmaps. The values are
composed, not captured, and the head comment says so: the default roadmap's four lines in no group (69
archived and 1 ready of 74) are the four ticked lines that `boardPlaces` files under `outside` on this
repository at the plan base, with the pt-BR text of the fixture's language, in file order:
`evidence-attempts-by-failure`, `own-files-by-content`, `release-pin-is-a-release-file`,
`test-private-tmpdir`, each `"kind": "ticked"`, `"text": "marcada no roadmap, mas não arquivada"`. A
read-only probe at the plan base found them (the same 69 archived ids as the fixture's
`groups.archived` and the ready line `jira-entry-live`); task 1.2's check confirms them by the rule
the classifier applies to a ticked line: they are exactly the `[x]` lines of `openspec/roadmap.md`
with no `openspec/changes/archive/????-??-??-<id>` folder (run at the plan base: those four, in that
order). The other five roadmaps get `"outsideLines": []`: their boards follow the older capture of
2026-11-29, whose own counts leave no line outside their groups, and the head comment says that
this part is not from today's repository.
`plugins/panel/hooks/fixtures/remote-run.ts` is not edited: no test reads its key set (searched every
test file under `plugins/openspec` and `plugins/panel` for the name), and the parser reads it with or
without the key. `plugins/panel/types/index.d.ts` is not edited: `PanelsRoadmap` types the parsed
value, which has no `outsideLines`.

**D-6 AC-5's proof is the parser and the rows.** `parseBoard` is the only reader of the board's text
(the last point of the Context), so a parsed board equal with and without the key proves every screen equal;
the second test draws the roadmap panel from both and compares the rows, so a later parser change
that read the key would be caught by the drawing too.

## Tests

The existing tests that pin the board's shape, found by key and field names (`ROADMAP_KEYS`,
`GROUP_KEYS`, `Object.keys(`, `shapeOf`, `printedBoard`, `fixtureBoard`, `deepEqual(board(`,
`roadmaps`, `groups`, `outside`, `BOARD_STDOUT`, `REMOTE_BOARD_STDOUT`, `boardJsonOf(`, `boardPlaces(`)
in every test file of `plugins/openspec` and `plugins/panel`, and the panel types and fixtures:

| File | Test or helper | What it pins | Breaks with `outsideLines`? | Handling |
|---|---|---|---|---|
| `roadmap-board.test.mjs` | `ROADMAP_KEYS`, read by `T-7 a roadmap object holds exactly name, file, archived, total, places, rounds and groups, and groups the five groups` | the roadmap object's exact key set | yes | `ROADMAP_KEYS` gains `outsideLines` (sorted last); the test's name names it; task 1.1 |
| `roadmap-board.test.mjs` | `GROUP_KEYS` (same test) | the five group keys | no | unchanged |
| `roadmap-board.test.mjs` | `T-20 the printed board has every key path the contract names` | the contract's key paths | no (a list of paths that must exist) | gains `.roadmaps[].outsideLines` and its `[].id`, `[].kind`, `[].text`; task 1.1 |
| `roadmap-board.test.mjs` | `printedBoard` helper (the four T-20 fixture tests) | a printed board with every path | no | unchanged; `jsonOf(plainWorld())` prints three rows, the other two worlds `[]` |
| `roadmap-board.test.mjs` | `T-20 every key path of fixtures/board.ts is one boardJsonOf prints, with a type it prints there` | fixture paths are printed | no | unchanged |
| `roadmap-board.test.mjs` | `T-20 every object of fixtures/board.ts has exactly the keys boardJsonOf prints at its path` | fixture key sets equal printed ones | yes, until the fixture has the key | the fixture gains it (D-5); test unchanged; task 1.2 |
| `roadmap-board.test.mjs` | `T-20 fixtures/board.ts carries the state entry's key paths ...`, `T-20 fixtures/board.ts holds no home path` | state paths; no home path | no | unchanged |
| `roadmap-board.test.mjs` | `T-15 with no roadmap file roadmaps is empty and the exit code is 0` (`deepEqual` of the whole board) | `{ version: 1, roadmaps: [], invalid: [], outside: [] }` | no (no roadmap object) | unchanged |
| `roadmap-board.test.mjs` | `T-1` to `T-8`, `T-9` (the six `boardOf prints the text it printed at the plan base` goldens and the place tests), `T-10` to `T-14`, `T-18`, `T-22` to `T-25`, `joined board ...`, `unreadable-line ...` | groups, counts, rounds, text | no (each reads a named key) | unchanged; proofs of AC-6 |
| `roadmap-board.test.mjs` | `outside O-11`, `O-12` (`deepEqual` of `roadmaps` of two runs), `O-17` (`withIt.roadmaps` against `without.roadmaps`) | the boards with and without an unlisted change | no (both sides print the key; the unlisted change is no roadmap line) | unchanged |
| `roadmap-board.test.mjs` | `outside O-10 outsideJsonOf leaves out the ticked, previous-script and archived-unticked lines of the plain world`, `O-15 boardPlaces flags only the place ...` (`deepEqual` of a place) | the top-level `outside`; the place objects | no (`boardPlaces` unchanged) | unchanged; proofs of AC-6 |
| `roadmap-board.test.mjs` | `T-21 the guide names status --board and its JSON board` | the start of the guide's sentence, up to the top-level keys | no (task 1.3 edits a later clause) | unchanged |
| `roadmap-board-gh-once.test.mjs` | `B2 the board is the same bytes with and without the memo` | two runs of the same code | no | unchanged |
| `roadmap-loop-sessions.test.mjs` | `sessions board wording: ...` | one in-progress row's state | no | unchanged |
| `roadmap-loop-upfront-check.test.mjs` | `change-state-other-machine AC-2 ...`, `AC-3 ...` (`inProgressOf(...)`, `.outside`) | in-progress rows, top-level `outside` | no | unchanged |
| `roadmap-loop-upfront-board.test.mjs` | `unlocated 2: the board and the state command agree ...` (`Object.keys(board)`) | the ids the text board places (`a`, `x`), not the JSON board | no | unchanged |
| `panel-capture-fixtures.mjs` | `shapeOf` | walks any key | no | unchanged |
| `plugins/panel/hooks/fixtures/board.ts` | `BOARD_STDOUT` | the board the panel tests read | yes (T-20 above) | gains the key (D-5) |
| `plugins/panel/hooks/fixtures/remote-run.ts` | `REMOTE_BOARD_STDOUT` | a captured board, parsed by `screens.test.tsx` | no (no shape test reads it; the parser drops the key) | unchanged |
| `plugins/panel/types/index.d.ts` | `PanelsRoadmap`, `PanelsBoard` | the parsed value | no | unchanged |
| `model.test.tsx` | `parseBoard reads version 1: six roadmaps ...`, `inProgressSum`, `archivedSum`, `totalSum`, `actingCount`, `boardCounts` tests on `FIXTURE_BOARD` | parsed values | no (the parser drops the key) | unchanged |
| `screens.test.tsx`, `panel.test.tsx` | every test on `FIXTURE`, `FIXTURE_VIEW`, `BOARD_STDOUT`, `boardOf`, `ONE` | drawn rows of parsed boards | no | unchanged |

The variants of each criterion and their proofs. New loop tests are in
`plugins/openspec/hooks/roadmap-board.test.mjs` under the prefix `outside lines`, new panel tests in the
file named, under the same prefix.

| AC | Variant | Proof |
|---|---|---|
| AC-1 | `ticked`, `en` | `outside lines L-1 (en) boardJsonOf lists t, p and d2 of the plain world with their kinds and the words of their text rows` (pure; asserts the three rows and that each `text` equals the text board's row words for that id); `outside lines L-5 (en) status --board lists a ticked, an archived-unticked and a previous-script line with the words of status` (repository; asserts `tk`); real run 1.8 |
| AC-1 | `ticked`, `pt-BR` | `outside lines L-1 (pt-BR) ...` and `outside lines L-5 (pt-BR) ...` (the same assertions in Portuguese); real run 1.8 |
| AC-2 | the row, and the id still in `groups.archived` | L-1 (`d2`); `outside lines L-2 an archived-unticked line is in outsideLines and still in groups.archived` (pure, on `archivedWorld`, asserts both for `a2`); L-5 (repository, asserts both for `d1`); real run 1.8 |
| AC-3 | `previous` | L-1 (`p`, pure); L-5 (repository, `p1` a change with a headerless `proposal.md`, through `status --board`, so the `previous` class is shown known by the command itself); real run 1.8 |
| AC-4 | no such line, `[]` and `version` 1 | `outside lines L-3 a roadmap with none of the three kinds has outsideLines [] (conducted and machines worlds)` (pure, asserts each world); L-5 (repository: the named roadmap `beta` has `[]`, and the board's `version` is 1); `T-7` edited (the key always present) |
| AC-1 | a named roadmap's line (rows on every board, not only the default) | L-5 (repository, both languages: the named roadmap `alpha`'s `[x] a2`, unfinished, is `alpha`'s one row, `ticked`, with the `outside.ticked` words, and in none of `alpha`'s groups); real run 1.8 (a) (every named board's rows checked against its roadmap file) |
| AC-4 | the guard on the text block (the run's end line on a ticked line's id) | `outside lines L-4 the run's end line naming a ticked line's id adds no row: the line once, with its outside words` (pure; mutation M-1 proves the `block` condition) |
| AC-4 | the guard on the kinds (a change off the roadmap under `outside`) | L-1 asserts the rows are exactly `t`, `p`, `d2`, never `off` (mutation M-2 proves the kind condition) |
| AC-5 | the parsed board | `outside lines P-1 parseBoard reads the fixture with its outsideLines as without them, and a board with a row of each kind as without the key` (`model.test.tsx`; asserts the fixture's default board carries four rows before the comparison, so it is not vacuous, and asserts each of the two boards) |
| AC-5 | the drawn rows | `outside lines P-2 the roadmap panel draws the same rows for the fixture with and without outsideLines, in pt-BR and en` (`screens.test.tsx`; `roadmapRows` of both views compared whole, in each language) |
| AC-6 | text `status`, both languages | the six `T-9 <world> (<lang>): boardOf prints the text it printed at the plan base` tests, unchanged; real run 1.8 (b): `status` with this branch's hooks and with the base's, `diff` empty, `en` and `pt-BR` |
| AC-6 | the five groups | T-1 to T-8, T-12, T-13, T-22 to T-25, unchanged; real run 1.8 (c): `status --board` with both hooks, each roadmap's `outsideLines` removed, `diff` empty, `en` and `pt-BR` |
| AC-6 | the top-level `outside` | `outside O-1` to `O-17`, unchanged; real run 1.8 (c), the same `diff` |

Mutations (a floor; the implementer may add one per guard it finds), each a scratch edit of the
condition in `boardJsonOf`, run by `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs --test-name-pattern="^outside lines"`, then restored:

| Id | Scratch edit (literal) | Expected in the extracted lines |
|---|---|---|
| M-1 | `p.block === 'outside' && OUTSIDE_LINE_KINDS.includes(classOf.get(p.id))` becomes `OUTSIDE_LINE_KINDS.includes(classOf.get(p.id))` | `outside lines L-4 ...` fails; the `suite:` line counts one failed file |
| M-2 | `p.block === 'outside' && OUTSIDE_LINE_KINDS.includes(classOf.get(p.id))` becomes `p.block === 'outside'` | `outside lines L-1 (en) ...` and `outside lines L-1 (pt-BR) ...` fail; the `suite:` line counts one failed file |

## Risks / Trade-offs

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A sibling change edits `boardJsonOf` or the T-7 / T-20 tests at the same time | LOW × MEDIUM | the plan touches no function the in-flight siblings edit (proposal, Impact); task 1.7 merges `origin/main` before the final verify, and a joined condition gets a test for each side before the review round (CLAUDE.md) |
| The composed fixture drifts from what the loop prints | LOW × LOW | T-20's key-set and type tests compare its keys and types with the printed board; task 1.2's check matches the four ids against the default roadmap's ticked lines with no archive folder |
| A later panel change reads `outsideLines` and changes the pane while this change claims it does not | LOW × LOW | P-1 and P-2 stay in the panel's tests; that change edits them on purpose |
| The real run calls a real `gh` in the scratch clone | MEDIUM × LOW | the board survives a failed `gh` (the archive is read from the folder); the run records only the lines named, and the base and the branch run under the same conditions, so the `diff` compares like with like |
| The `previous` class on the repository path differs from the pure path | LOW × MEDIUM | L-5 proves it through `status --board`; the plan-base probe already showed it |

Rollback: revert the change's commit; the key disappears, the panel never read it, and the fixture's
key goes with the T-7 and T-20 edits in the same commit.

## Implementation plan

Order: the loop's tests and the panel's fixture and tests first (task 1.1, 1.2), the red run (1.4),
then the one code edit (1.5), the guide (1.3), the mutations, the base merge, the real run and the gates.

- Backend (devkit-openspec): `boardJsonOf` and one constant; no other function of
  `roadmap-loop.mjs`. The functions in-flight siblings edit (`collectRoadmap`, `tickCmd`,
  `readAction`, `itemTurnCmd`, `helperEnd`, `helperNext`, `conductCmd`) are not touched; neither are
  `boardPlaces`, `classifyLines`, `statusBoard`, `outsideJsonOf` and `boardRows`.
- Frontend (devkit-panel): the fixture and two tests; no source file.
- Workers/integrations: none.

File structure (none created or deleted besides the change's own files):

| Action | Path |
|---|---|
| modify | `plugins/openspec/hooks/roadmap-loop.mjs` (`boardJsonOf`, its comment, `OUTSIDE_LINE_KINDS`) |
| modify | `plugins/openspec/hooks/roadmap-board.test.mjs` (header invariant, `ROADMAP_KEYS`, T-7's name, T-20's list, section `outside lines`) |
| modify | `plugins/panel/hooks/fixtures/board.ts` (head comment, `outsideLines` on six roadmaps) |
| modify | `plugins/panel/hooks/model.test.tsx` (P-1), `plugins/panel/hooks/screens.test.tsx` (P-2) |
| modify | `docs/openspec-flow.md` (one clause) |
| create | `openspec/changes/board-roadmap-lines-outside-block/proof/red-run.md`, `proof/mutations.md`, `proof/real-run.md`, `proof/real-git.md` |

The fixture's planned diff, recomputed: the head comment gains 2 lines; each of the six roadmaps'
`groups` closing line `      }` becomes `      },` (6 lines changed); the default roadmap gains 22
lines (`"outsideLines": [`, four rows of five lines each, `]`), each other roadmap 1 line
(`"outsideLines": []`). `git diff --numstat` reads 35 added and 6 removed.

Estimate: optimistic 3 h, likely 5 h, pessimistic 8 h (a base merge that moves the tests, or a red
panel gate on the host).

| Component | Hours | Type | Risk |
|---|---|---|---|
| `boardJsonOf` rows and constant (1.5) | 0.5 | Core | LOW |
| Loop tests L-1 to L-5, T-7 and T-20 edits (1.1) | 1.5 | Testing | LOW |
| Fixture and panel tests P-1, P-2 (1.2) | 1 | Testing | LOW |
| Guide clause (1.3) | 0.25 | Documentation | LOW |
| Red run, mutations, real-git run (1.4, 1.6, 1.9) | 0.75 | Testing | MEDIUM |
| Base merge and real run (1.7, 1.8) | 1 | Integration | MEDIUM |

Assumptions (each a place the plan breaks if reality differs):

- The panel's only reader of the board is `parseBoard` (`plugins/panel/hooks/reads.ts`, `readBoard`).
- `claude plugin test plugins/panel` with the desktop app's bundled binary runs the panel's tests
  (`CONTRIBUTING.md`, "Testing a mod pack").
- The plain-world fixtures of `roadmap-board.test.mjs` (`plainWorld`, `archivedWorld`,
  `conductedWorld`, `machinesWorld`) keep their lines at the last base merge; task 1.7 corrects the
  plan when a merge changes them.
- `--own-files` selects `roadmap-board.test.mjs` through the `direct` and `files` entries of
  `plugins/openspec/hooks/roadmap-loop.mjs` and the `files` entry of `plugins/panel/` in
  `scripts/test-map.json`, so no map edit is needed.

Dependencies: board-change-outside-roadmaps (archived 2026-12-07: the top-level `outside` key, the
fixture's `outside` row and the `outside O-*` tests); ADR 0042 decision 2.
