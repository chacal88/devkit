# Design

Change: `panel-fence-reader` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, spec delta `specs/devkit-panel/spec.md`, `release.md`).

## Context

`plugins/panel/hooks/phases.ts` (78 lines) reads a `tasks.md` for the stage detail and the band
(`readPhases`, called by `reads.ts:156`). Its fence reading is the checker's rule before
`checker-fence-reader`: ``FENCE_RE = /^\s*(`{3,}|~{3,})/`` (`:9`) on every line, and a private
`fencedLines(lines)` (`:18-44`) that closes a fence on the next run of the same character at least as
long, text after it included, and, when a fence never closes, drops it and reads again from the line
after its opening.

`plugins/openspec/hooks/deliver-check.mjs:638-676` now holds the CommonMark rule, exported:
`fenceOpening(line)` (``/^ {0,3}(([`~])\2{2,})(.*)$/``, a backtick run's info string holding no
backtick), `closesFence(line, opening)` (``/^ {0,3}(([`~])\2{2,})[ \t]*$/``, the same character, at
least as long), `fenceBlocks(text)` (`{ open, close }` 0-based over `String(text).split(/\r?\n/)`,
`close: null` for a fence that never closes, which runs to the end) and `fencedLines(text)` (1-based).
`parseTasks` (`:682`) skips `fencedLines`.

Decisions read: ADR 0042 (decision 4: "The pane runs neither `conduct-check` nor `deliver-check`";
Consequences: the stage detail parses `tasks.md`, "a second reader of formats `flow-check.mjs`
already reads", accepted), ADR 0010 (fenced lines of `tasks.md` are not tasks), ADR 0036 and ADR 0037
(the selective gate parts). No ADR fixes the fence rule; spec `change-delivery` holds it for the
checker, spec `devkit-panel` (scenario "Tasks inside a fenced block") for the panel. The archived
`checker-fence-reader` design (D-1, D-7) is the source of the rule and of this line.

## D-1 The port

`phases.ts` drops `FENCE_RE` and its `fencedLines`, and gains, with the checker's two literals
character for character:

- `fenceOpening(line: string): { char: string; len: number } | null` (module-private): the opening
  literal; `null` when it does not match, or when the run is backticks and the rest holds a backtick.
- `closesFence(line: string, opening: { char: string; len: number }): boolean` (module-private): the
  closing literal, the same character, a run at least `opening.len` long.
- `export type FenceBlock = { open: number; close: number | null }` and
  `export const fenceBlocks = (text: string): FenceBlock[]`: the checker's loop over
  `text.split(/\r?\n/)`; a block's `close` is `null` while open, and stays `null` at the end of the
  text. Declared in `phases.ts`, not in `types/index.d.ts` (a sibling's file).
- `readPhases` keeps its split, and its skip set is built from `fenceBlocks(text)`: every index from
  `open` to `close ?? lines.length - 1`, the fence lines included. `readPhases` calls the exported
  `fenceBlocks`, so the function the tests pin is the one production runs.

Unterminated and empty input (config `Parsers`): a fence that never closes runs to the end of the text,
so no task or heading after its opening line counts; an empty or whitespace-only text has no block and
no phase (the two `model.test.tsx` cases at `:487-488` hold). Not read: fences nested in a list item or
a block quote, a tab before the run (CommonMark expands it to column 4, so a tab-indented line opens
and closes nothing).

The header comment of `phases.ts` (`:1-3`) names `fenceBlocks` of `deliver-check.mjs` as the source and
says why the rule is ported, not imported: the desktop app loads the panel pack apart from the openspec
pack, so a runtime import of another pack's `.mjs` breaks when the two are installed apart or at other
versions, and ADR 0042 decision 4 has the pane run no `deliver-check`.

## D-2 The case table and its tests

A new fixture `plugins/panel/hooks/fixtures/fences.ts` exports `FENCE_CASES`, one row per case:
`{ name, text, blocks: FenceBlock[], done, total, open: string[] }` (`open` the ids of the open tasks).
The type is declared in the fixture, which imports nothing, and uses only syntax Node erases
(no `enum`, no `namespace`), so `node` (v24 strips types) can import it for the AC-1 command (D-4). A
new `plugins/panel/hooks/phases.test.tsx` runs one `test` per row (`test(row.name, ...)`), asserting
`fenceBlocks(text)` equals `blocks` and `readPhases(text)` has `done`, `total` and the open ids
`open`. The header comment names the invariant (the panel reads fences as `deliver-check.mjs` does),
the layer (`phases.ts`, called directly) and the suite (`plugin test plugins/panel`).

In the texts, `B` is three backticks and `T` three tildes. Each row's expected values were computed
with `deliver-check.mjs` (`fenceBlocks`, `parseTasks`) at `9d6ed0cc`, and the last column with the old
`phases.ts` reading on the same text: every row differs from the old reading, so each goes red on it.

| Row | Rule | Text | Blocks | Tasks counted (x done, o open) | Old reading |
| --- | --- | --- | --- | --- | --- |
| F1 | An opening of 0, 1, 2 or 3 spaces opens (one row per indent, F1-0 to F1-3) | `- [x] 1.1 a` / `<n spaces>B` / `- [ ] 1.2 q` | `[{1,null}]` | x1.1 | x1.1, o1.2 |
| F2 | An opening of 4 spaces opens nothing | `    B` / `- [ ] 1.1 q` / `    B` / `- [x] 1.2 a` | `[]` | o1.1, x1.2 | x1.2 |
| F3 | A tab before the run opens nothing | `\tB` / `- [ ] 1.1 q` / `\tB` / `- [x] 1.2 a` | `[]` | o1.1, x1.2 | x1.2 |
| F4 | A tilde run opens | `- [x] 1.1 a` / `T` / `- [ ] 1.2 q` | `[{1,null}]` | x1.1 | x1.1, o1.2 |
| F5 | A run of two opens nothing | two backticks / `- [ ] 1.1 q` / `B` / `- [ ] 1.2 r` | `[{2,null}]` | o1.1 | o1.1, o1.2 |
| F6 | A backtick opening whose info string holds a backtick opens nothing | ``Ba`b`` / `- [ ] 1.1 q` / `B` / `- [x] 1.2 a` | `[{2,null}]` | o1.1 | x1.2 |
| F7 | A tilde opening's info string may hold a backtick | `- [x] 1.1 a` / ``T a`b`` / `- [ ] 1.2 q` | `[{1,null}]` | x1.1 | x1.1, o1.2 |
| F8 | A longer run of the same character closes | `B` / `- [ ] 1.1 q` / four backticks / `- [x] 1.2 a` / `B` / `- [ ] 1.3 r` | `[{0,2},{4,null}]` | x1.2 | x1.2, o1.3 |
| F9 | A shorter run does not close | four backticks / `- [ ] 1.1 q` / `B` / `- [ ] 1.2 r` | `[{0,null}]` | none | o1.1, o1.2 |
| F10a | A tilde run does not close a backtick fence | `B` / `- [ ] 1.1 q` / `T` / `- [ ] 1.2 r` | `[{0,null}]` | none | o1.1, o1.2 |
| F10b | A backtick run does not close a tilde fence | `T` / `- [ ] 1.1 q` / `B` / `- [ ] 1.2 r` | `[{0,null}]` | none | o1.1, o1.2 |
| F11 | A closing line with text after the run closes nothing | `B` / `- [ ] 1.1 q` / `B x` / `- [ ] 1.2 r` | `[{0,null}]` | none | o1.2 |
| F12 | Spaces and tabs after the closing run still close | `B` / `- [ ] 1.1 q` / `B \t` / `- [x] 1.2 a` / `B` / `- [ ] 1.3 r` | `[{0,2},{4,null}]` | x1.2 | x1.2, o1.3 |
| F13a | A closing line of 3 spaces closes | `B` / `- [ ] 1.1 q` / `   B` / `- [x] 1.2 a` / `B` / `- [ ] 1.3 r` | `[{0,2},{4,null}]` | x1.2 | x1.2, o1.3 |
| F13b | A closing line of 4 spaces closes nothing | `B` / `- [ ] 1.1 q` / `    B` / `- [ ] 1.2 r` | `[{0,null}]` | none | o1.2 |
| F14 | A fence that never closes runs to the end, a `## N.` heading included | `## 1. One` / `- [x] 1.1 a` / `B` / `- [ ] 1.2 after` / `## 2. Two` / `- [ ] 2.1 c` | `[{2,null}]` | x1.1, one phase | x1.1, o1.2, o2.1, two phases |
| F15 | CRLF lines read as LF lines | `B` / `- [ ] 1.1 q` / `B` / `- [x] 1.2 a` / `B` / `- [ ] 1.3 r`, every line ending in `\r\n` | `[{0,2},{4,null}]` | x1.2 | x1.2, o1.3 |
| F16 | The fence lines themselves are inside their block | `- [x] 1.1 a` / `B` / `- [ ] 1.2 q` / `B` / `- [x] 1.3 b` / `T` / `- [ ] 1.4 r` | `[{1,3},{5,null}]` | x1.1, x1.3 | x1.1, x1.3, o1.4 |

`/` separates lines; every text ends with a newline. The rows that end in a fence left open (F1, F4,
F7, F8, F12, F13a, F15, F16) are built that way so a rule the old reading shares (an opening, a closing)
still goes red on it: the old reading reads the tail after an unclosed fence, the new one does not, and
the asserted ids also tell a port that breaks the row's own rule from a correct one (F12: a port that
did not close on `B \t` would count o1.3, not x1.2).

### The test table (AC variants)

| Variant | Proof |
| --- | --- |
| AC-1 rule: opening indent 0, 1, 2, 3 | F1-0, F1-1, F1-2, F1-3, one test each, each asserting its blocks and counts |
| AC-1 rule: 4 spaces, tab | F2, F3 |
| AC-1 rule: backtick and tilde | F1 (backtick), F4 (tilde) |
| AC-1 rule: three or more | F5 |
| AC-1 rule: backtick info string with a backtick | F6 |
| AC-1 rule: tilde info string with a backtick | F7 |
| AC-1 rule: closing at least as long / shorter / other character | F8 / F9 / F10a, F10b |
| AC-1 rule: closing with text after / trailing spaces or tabs / closing indent 3 and 4 | F11 / F12 / F13a, F13b |
| AC-1 rule: unclosed runs to the end | F14, and `model.test.tsx` `readPhases reads no line after a fence that never closes` (inverted, D-3) |
| AC-1 rule: lines split on `\r?\n` | F15 |
| AC-1 rule: fence lines inside the block | F16 (`fenceBlocks` asserts `open` and `close` at the fence lines) |
| AC-1 equality with `parseTasks`, unclosed fence | parity case (if delivered) asserting F14; the AC-1 command (task 1.8) prints `equal` for F14 |
| AC-1 equality, fence indented 0 to 3 spaces | parity case asserting F1-0 to F1-3 each; the AC-1 command prints `equal` for each of F1-0 to F1-3 |
| AC-1 equality, closing line with text after it | parity case asserting F11; the AC-1 command prints `equal` for F11 |
| AC-1 equality, backtick opening with a backtick in its info string | parity case asserting F6; the AC-1 command prints `equal` for F6 |
| AC-2 one case per rule | every F row is its own `test` of `phases.test.tsx` |
| AC-2 each red on the old reading | task 1.7: the red run on the base's `phases.ts`, one failing test per F row and the inverted `model.test.tsx` case, saved under `proof/` |
| AC-3 the spec's scenario | `specs/devkit-panel/spec.md`, checked by `openspec validate panel-fence-reader --type change --strict` and by a `grep` that finds no `until the roadmap line` in the delta (task 1.6) |
| AC-4 `plugin test` passes | gate task 1.9 |

## D-3 Tests that pin the old rule (searched by text, function and field names)

Searched `plugins/panel` for `fence`, three backticks, three tildes, `FENCE_RE`, `fencedLines`,
`readPhases` and `TASKS_TEXT`, and the rest of the repository for `phases.ts`, `FENCE_RE` and
`panel/hooks/phases`:

- **Changed**: `model.test.tsx:500-508`, `readPhases reads the lines after a fence that never closes`,
  pins the rescan (total 3, open `1.2` and `2.1`). Inverted and renamed
  `readPhases reads no line after a fence that never closes`: `done` 1, `total` 1, phases
  `[[1, []]]`. It is the only edit of `model.test.tsx`.
- **Kept, same reading under both rules** (checked by running both readings on their texts):
  `model.test.tsx:490` (backtick fence, closed), `:495` (tilde fence, closed), `:510` (a longer run
  closes); `model.test.tsx:451` and `screens.test.tsx:780` on `TASKS_TEXT` (`fixtures/phases.ts`
  holds no fence line: 21 of 23 under both); `screens.test.tsx:1234-1299` and `panel.test.tsx:943`
  (texts with no fence).
- **Not pinning**: `fixtures/config.ts:41` (the config's `Parsers` sentence, a string), the module
  comment of `model.test.tsx:4` ("counts a `tasks.md` as `deliver-check.mjs` does (fences included)",
  still true), `types/index.d.ts:61,70` (comments naming `readPhases`). No test, script or doc outside
  `plugins/panel` names `phases.ts` or its fence pattern; `scripts/check.py`'s `check_panel_parity`
  compares only `grammar.ts`'s literals.

## D-4 The parity case, decided in phase 1

Task 1.1 (the conductor, on the Mac) probes whether a test under `plugins/panel/hooks/` can import
`../../openspec/hooks/deliver-check.mjs` under `plugin test`: a one-test probe file in a scratch copy
of `plugins/panel` and `plugins/openspec/hooks` laid out as in the repository, outside the repository;
the probe's output is saved as `proof/import-probe.txt`. The result decides task 1.5:

- **Imports**: `phases.test.tsx` adds `phases parity: fenceBlocks and the counts equal deliver-check.mjs
  on every row`, one `test` that for each row of `FENCE_CASES` asserts the checker's `fenceBlocks(text)`
  equals the port's, and `parseTasks(text)`'s done count, total and open ids equal `readPhases(text)`'s,
  naming the row in each failure. Its row of the test table asserts each AC-1 variant (F14, F1-0 to
  F1-3, F11, F6).
- **Does not import**: no parity case; the case table alone, its expected values tied to the checker by
  the AC-1 command of task 1.8.

Either way, task 1.8 runs the AC-1 command, which needs no `plugin test`:

```bash
node --input-type=module -e "import { FENCE_CASES } from './plugins/panel/hooks/fixtures/fences.ts'; import { fenceBlocks, parseTasks } from './plugins/openspec/hooks/deliver-check.mjs'; for (const c of FENCE_CASES) { const t = parseTasks(c.text); const same = JSON.stringify(fenceBlocks(c.text)) === JSON.stringify(c.blocks) && t.filter(x => x.done).length === c.done && t.length === c.total && JSON.stringify(t.filter(x => !x.done).map(x => x.id)) === JSON.stringify(c.open); console.log(c.name, same ? 'equal' : 'DIFFERS') }"
```

Run from the worktree root; it prints one line per row, and every line must read `equal`.

**Delivered: the case table alone**. The probe (`proof/import-probe.txt`) reads `result: does not
import`: the plugin test refuses an import outside the plugin's folder, so no parity case is added.
Task 1.8's node command ties the table to the checker.

Review round 1 found that the tie is only a one-time run, so tasks 1.10 to 1.12 add a standing node test in the
openspec hooks suite, `panel-fence-parity.test.mjs`, that loads the fixture and asserts the checker's reading of every row; a
later change of the checker's fence rule turns it red while the panel suite stays green, and the row F17 (a mixed-character
run) pins the backreference of both regexes.

## D-5 Gates and the suite

The panel's own gate is the Mac-run `plugin test plugins/panel` of the desktop app's bundled Claude
Code, named in the gate by the version-agnostic path CONTRIBUTING.md ("Testing a mod pack") requires,
first among the gate's parts. The repository's rules (`openspec/config.yaml`, `Gates`; CLAUDE.md) also
require the selective suite part and `python3 scripts/check.py` at every phase gate. This plan has one
phase, so its gate is the last one, the evidence gate:

`"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py`

The change's own files under `plugins/panel/` fall under the `files` key `plugins/panel/` of
`scripts/test-map.json`, which selects nine `plugins/openspec/hooks` test files; no `direct` entry
narrows them, so `--own-files --direct` would select the same files, and a second phase would only
repeat the run. `--own-files` is its own `pass` row in `evidence.md`, with its `selected` and `suite:`
lines, again after any later base merge that stales the evidence.

`scripts/test-map.json` needs no edit: the suite's folders (`SUITE_FOLDERS` of
`scripts/test-suite.mjs`: `plugins/openspec/hooks`, `plugins/openspec/skills/devkit/scripts`,
`plugins/core/skills/review-change/scripts`, `plugins/compozy/kit/scripts`) do not hold
`plugins/panel`, and the panel's tests (`*.test.tsx`) are not suite files (`*.test.mjs`), so the new
test and fixture add no map entry, and the `plugins/panel/` key already covers them.

## D-6 The sibling change

`change-state-other-machine` edits `roadmap-panel.ts`, `panel.test.tsx`, `screens.test.tsx`,
`types/index.d.ts`, `README.md`, a new `fixtures/remote-run.ts` and adds one case near the top of
`model.test.tsx` (after `:81`); its `devkit-panel` delta modifies other requirements. This change
touches none of those files but `model.test.tsx`, at `:500-508` only, so the two merge without a text
conflict. When it merges first, `origin/main` is merged here before the last verify and review, and the
gate runs again.

## Alternatives considered

- **Import `fenceBlocks` from `deliver-check.mjs` at runtime.** Rejected: the panel pack is loaded by
  the desktop app apart from the openspec pack; ADR 0042 decision 4.
- **Move the fence literals into `grammar.ts` and add them to `check_panel_parity` of
  `scripts/check.py`**, so a later change of the checker's rule fails `check.py` until the panel
  follows. Not taken: it widens the change past the roadmap line and its requirements (a repository
  script); it is a candidate follow-up line for the owner, named in R-2.
- **Keep the old reading and the spec's window.** Rejected: the roadmap line exists to close it.

## Rollback

Revert the merge commit: `phases.ts` returns to the old rule, the new test and fixture go, and the
spec scenario returns to its window. No data, state or other pack depends on the port.

## Implementation plan

Single surface, devkit-panel (no backend, worker or other frontend). Order: probe (decides the parity
case), the fixture and the tests, the port, the inverted case, the spec and design record, the red run,
the AC-1 command, the gate.

**Files**: create `plugins/panel/hooks/fixtures/fences.ts`, `plugins/panel/hooks/phases.test.tsx`;
modify `plugins/panel/hooks/phases.ts`, `plugins/panel/hooks/model.test.tsx` (`:500-508` only),
this change's `design.md` (the Delivered line); proof under
`openspec/changes/panel-fence-reader/proof/`. Delete none.

**Estimate**: optimistic 2 h, likely 3 h, pessimistic 5 h (the pessimistic case: `plugin test` refuses
the scratch copy or the rollout switch needs a refresh, per CONTRIBUTING.md).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Import probe (1.1) | 0.5 | Integration | MEDIUM |
| Fixture `fences.ts` and `phases.test.tsx` (1.2) | 1 | Testing | LOW |
| Port in `phases.ts` (1.3) | 0.5 | Core | LOW |
| Inverted `model.test.tsx` case (1.4) | 0.25 | Testing | LOW |
| Parity case or Delivered line (1.5) | 0.25 | Testing | LOW |
| Spec delta check (1.6) | 0.25 | Documentation | LOW |
| Red run on the base (1.7) | 0.5 | Testing | MEDIUM |
| AC-1 command (1.8) | 0.25 | Testing | LOW |

**Risks**

- R-1 `plugin test` cannot import a `.mjs` of another pack, or its type check refuses an untyped
  `.mjs` import. Probability MEDIUM × impact LOW. Mitigation: the probe of task 1.1 decides before any
  test is written; the case table and the AC-1 command prove AC-1 without it.
- R-2 The checker's rule changes later and the port does not follow. Probability LOW × impact MEDIUM.
  Mitigation: the parity case when delivered; otherwise the follow-up candidate of the Alternatives
  (the literals in `grammar.ts` under `check_panel_parity`), which the review may declare.
- R-3 The red run on the base cannot load `phases.test.tsx`, because the base's `phases.ts` exports no
  `fenceBlocks`, and so shows one file error instead of one failure per row. Probability HIGH ×
  impact MEDIUM. Mitigation: the scratch copy of task 1.7 appends a stub
  `export const fenceBlocks = (_text: string): { open: number; close: number | null }[] => []` to the
  base's `phases.ts`, so every row runs and fails on its `readPhases` counts.
- R-4 The sibling merges first and moves `model.test.tsx` lines. Probability MEDIUM × impact LOW.
  Mitigation: D-6; the case is found by its name, not its line.
- R-5 Node cannot import `fixtures/fences.ts` for the AC-1 command. Probability LOW × impact LOW.
  Mitigation: the fixture uses only erasable syntax and imports nothing (D-2); Node 24 strips types by
  default.

**Assumptions** (where the plan breaks if reality differs)

- `deliver-check.mjs:638-676` is the rule's source at the base (read at `9d6ed0cc`).
- The desktop app's bundled binary on the Mac has `plugin test` (CONTRIBUTING.md, "Testing a mod pack").
- The sibling does not edit `phases.ts` or the case at `model.test.tsx:500` (its diff against
  `9d6ed0cc`, read on its branch, does not).

**Dependencies**: `checker-fence-reader` (archived 2026-12-06, the rule); spec `devkit-panel`
(the scenario modified); spec `change-delivery` (the checker's rule, unchanged).
