# Design

Change: `checker-fence-reader` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, spec delta `specs/change-delivery/spec.md`, `release.md`).

## Context

`fencedLines(text)` (`plugins/openspec/hooks/deliver-check.mjs`, the comment at `:631-634`, the body at
`:635-662`) returns the 1-based lines inside fenced blocks. Today it matches `/^\s*(`{3,}|~{3,})/` on
every line (any indentation, tabs too, any text after the run), closes on the next such line of the
same character and at least the opening's length, and, when a fence never closes, drops it and rescans
from the line after its opening (`review-writer-prompt` D-8: "an unclosed fence hides nothing").

Its readers: `parseTasks` (`:664`; hence `readPhases`, `tasksItem`, `tasksOnDefault`, the `started`
fact, `runSeveral`), `gatesSection` (`:816`; hence `trainHeadRow`), `parseTrainRecord` (`:1401`,
with its own `FENCE` at `:1395` to find an unclosed opening and the failure block), and, by import,
`countedTasks`/`pendingTasks` of `flow-check.mjs:24-31` and `train-loop.mjs` (`namedChars` `:374`,
`readFailureDetails` `:384`, which add their own `FENCE_LINE` `:366` and `closeOf` `:368`). The
writer, `writeTrainRecord` (`train-loop.mjs:318`), fences each output tail with `fenceAround`
(`:310`): a backtick run one longer than the longest run that starts a line of the tail once every
line's leading whitespace is stripped.

No ADR governs the fence rule. ADR 0010's Note (flow-script-checker) and
`docs/coordination-design.md:365` say only that fenced lines of `tasks.md` are not tasks, which stays
true. The rule lives in spec `change-delivery` ("The delivery checker does not count a checkbox inside a
fenced block"); spec `delivery-train` reads the Gates rows "as the delivery checker reads the fences
of `tasks.md`" and follows it with no edit; spec `reviews-check` ("An unclosed fence in the record":
the check fails) still holds (D-3).

## D-1 The rule

Lines are `String(text).split(/\r?\n/)` (the split `parseTasks` and `parseTrainRecord` use; the line
numbers equal those of a `'\n'` split, and a CRLF line keeps no `\r`).

- **Opening**: `^ {0,3}(`{3,}|~{3,})(.*)$`. For a backtick run, the rest (the info string) holds no
  backtick; for a tilde run it may hold anything. A tab before the run is not one of the 0 to 3 spaces
  (CommonMark expands it to column 4, indented code), so a tab-indented line opens nothing.
- **Closing** an opening `{ char, len }`: `^ {0,3}(run)[ \t]*$` where `run` is `char` repeated at least
  `len` times. Text after the run (an info string included) means no close; a shorter run, the other
  character or 4 or more spaces mean no close. Trailing spaces or tabs are not text (CommonMark's
  "followed only by spaces or tabs"; the requirement's "nothing but spaces" read with the request's
  stated goal, CommonMark).
- **Unclosed**: a fence with no closing line runs to the end of the text; every line from its opening
  line to the last line of the split is inside it, the empty line after a final newline included.
- **Content**: a line inside an open fence is content, whatever it holds; it never opens a fence.
- **Top level only** (D-5).

## D-2 The exports of `deliver-check.mjs`

Next to `fencedLines`, replacing its comment and body:

```js
// The fence an opening line opens, as CommonMark reads one at the top level of the text: 0 to 3 spaces, then three or more
// backticks or tildes; a backtick run's info string holds no backtick. { char, len }, or null. (checker-fence-reader D-1)
export function fenceOpening(line) { ... }
// Whether `line` closes the fence `opening` opened: 0 to 3 spaces, a run of its character at least as long, then only spaces or tabs.
export function closesFence(line, opening) { ... }
// The fenced blocks of `text`, in order: { open, close }, 0-based line indexes of the split on /\r?\n/; `close` is null for a fence
// that never closes, which runs to the end of the text. Fences nested in a list item or a block quote are not read.
export function fenceBlocks(text) { ... }
// The 1-based lines of `text` inside a fenced block, the fence lines themselves included (`fenceBlocks`).
export function fencedLines(text) { ... }
```

The bodies are the implementer's; the comments above are copied. `fencedLines` returns a `Set` as
today, built from `fenceBlocks` (`open + 1` through `(close ?? last index) + 1`). For a text whose
fences all open at column 0 to 3 with no backtick in a backtick info string and close on a bare run,
every result equals today's.

## D-3 The readers in `deliver-check.mjs`

- `parseTasks`, `readPhases`, `gatesSection`, `trainHeadRow` and the stage checker (`flow-check.mjs`)
  get the rule through `fencedLines` with no edit of their own.
- `parseTrainRecord`: the `FENCE` constant (`:1395`) goes. `const blocks = fenceBlocks(src)`; the
  unclosed check becomes `const unclosed = blocks.find((b) => b.close === null)` with the same error,
  `a fenced block opens at line ${unclosed.open + 1} of the train record and never closes`. The failure
  under `## Failure of `<id>`` is the first block whose `open` is after the heading's line:
  `lines.slice(block.open + 1, block.close).join('\n')`, as today when every fence closes. The comment
  above the function names `fenceBlocks` in place of "fenced blocks".

## D-4 `train-loop.mjs`

- `FENCE_LINE` (`:366`) and `closeOf` (`:367-371`) go; the import of `./deliver-check.mjs` (`:26`) adds
  `fenceBlocks` (it keeps `fencedLines`).
- `namedChars(raw)`: a `#### <i>. ` heading outside a fence whose block opens two lines below
  (`fenceBlocks(raw)` has a block with `open === at + 2`) adds `lines.slice(at, (close ?? lines.length - 1) + 1)`.
- `readFailureDetails`: `open` is the first block with `at < open < end`; `rest` starts at
  `(close ?? lines.length - 1) + 1`. Today's `fenced.has(i + 1) && FENCE_LINE.test(l)` finds the same
  opening line for every record the writer writes.
- `fenceAround`'s code stays; its comment becomes: `// A fence no line of `text` closes: one backtick
  longer than the longest run that starts a line once its indentation is stripped, so no line of `text`
  can close it under the reader's rule (`closesFence`: 0 to 3 spaces, then a run as long).` Why the code
  stays: a tail line can close a backtick fence of length `n` only with a run of `n` or more after 0 to
  3 spaces; stripping every indentation counts that run, so the fence is longer than it. Lines indented
  4 or more and lines with text after the run can no longer close, so the fence may be longer than
  needed, never shorter, and no record the writer has written changes.
- AC-4 is then true: `train-loop.mjs` holds no `` `{3,} `` or `~{3,}` pattern; `fenceFor`'s `/^(`+)/gm`
  counts runs to size the writer's fence and reads no fence line.

## D-5 Out of scope: nested fences

A fence inside a list item or a block quote is not read: a line that starts with a list marker
(`- `, `* `, `1. `) or with `>` holds no fence run after 0 to 3 spaces, so D-1 opens nothing there,
and CommonMark's container rules are not implemented. Only fences at the top level of the text are
read. The requirements' Out of scope and the spec delta's rule state it; no case tests nesting.

## D-6 Tests

Before a test changes, its invariant, layer and suite are named in a comment above it.

**New, `plugins/openspec/hooks/deliver-check-items.test.mjs`** (suite: that file; layer: `deliver-check.mjs`
`fenceOpening`/`closesFence`/`fenceBlocks`/`fencedLines` and their readers). The named import list (`:9-13`)
adds `fencedLines`, `trainHeadRow` and `parseTrainRecord`, which exist today; the three new functions are
reached through a namespace import, `import * as DC from './deliver-check.mjs'`, so that before they exist
each case fails on its own instead of the whole file failing to load.
Invariant comment: `// Invariant: the checkers read a fenced block as CommonMark reads one at the top
level (checker-fence-reader D-1); each rule has its own case. Layer: deliver-check.mjs's fence rule.
Suite: this file.` `L(text)` below is `[...fencedLines(text)]`; names start `checker-fence-reader`.

| Case | AC | Input | Expected |
| --- | --- | --- | --- |
| F1 unclosed runs to the end | AC-1 | `'a\n```\nb\nc'`; `'a\n```\nb\nc\n'` | `[2,3,4]`; `[2,3,4,5]` |
| F2 tasks after an unclosed fence | AC-1 | ``'## 1. A\n- [x] 1.1 a\n```\n- [ ] 1.2 b\n- [ ] 1.3 Gate: `node -e 0` green\n'`` | `parseTasks` ids `['1.1']` |
| F3 Gates after an unclosed fence | AC-1 | `### Gates` table with a `fail: x` train-head row for `node x`, then `` ``` `` and a `pass` row; and `` ```\n### Gates\n `` + table + `pass` row | `trainHeadRow(..., 'node x')`: `{ row: 'red', paths: [], ranOn: null }`; `{ row: 'missing', paths: [] }` |
| F4 record with an unclosed fence | AC-1 | `'<!-- devkit-train n=4 base=main result=passed -->\n# Train 4\n\n```text\nnever closed\n\n## Boarded\n'` | `parseTrainRecord(...).error` is `a fenced block opens at line 4 of the train record and never closes` |
| F5 a run with text does not close | AC-2 | `'```\n```js\nx\n```\ny'`; `'```\n``` x\n- [ ] 1.1 a\n```\n'` | `[1,2,3,4]`; `parseTasks` ids `[]` |
| F6 a shorter run does not close | AC-2 | `'````\n```\nx\n````\ny'` | `[1,2,3,4]` |
| F7 the other character does not close | AC-2 | `'```\n~~~\nx\n```\ny'`; `'~~~\n```\nx\n~~~\ny'` | `[1,2,3,4]` both |
| F8 a run indented 4 spaces does not close | AC-2 | `'```\n    ```\nx\n```\ny'` | `[1,2,3,4]` |
| F9 a longer run with 0-3 spaces closes | AC-2 | `'```\nx\n`````\ny'`; `'```\nx\n   ```  \ny'`; `'```\nx\n```\t\ny'`; `'a\r\n```\r\nb\r\n```\r\nc'`; `DC.closesFence('````  ', { char: '`', len: 3 })` | `[1,2,3]` three times; `[2,3,4]`; `true` |
| F10 an opening indented 4 spaces or a tab opens none | AC-3 | `'    ```\n- [ ] 1.1 a\n'`; `'\t```\nx'`; `'   ```\nx\n```\ny'` | `[]` and `parseTasks` ids `['1.1']`; `[]`; `[1,2,3]` (3 spaces open) |
| F11 a backtick in a backtick info string | AC-3 | ``'``` a`b\n- [ ] 1.1 a\n'``; ``DC.fenceOpening('``` a`b')`` | `[]` and ids `['1.1']`; `null` |
| F12 a backtick in a tilde info string | AC-3 | ``'~~~ a`b\nx\n~~~\ny'``; `DC.fenceOpening('  ~~~~ js')` | `[1,2,3]`; `{ char: '~', len: 4 }` |
| F13 the blocks | AC-5 | `DC.fenceBlocks('a\n```\nb\n```\nc\n```\nd')` | `[{ open: 1, close: 3 }, { open: 5, close: null }]` |

**Rewritten, `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`** (`:935-979`, the block
under `// ---- review-writer-prompt D-8: an unclosed fence hides nothing`). Invariant, layer, suite,
written above the block: `// Invariant: an unclosed fence of tasks.md runs to the end of the text
(checker-fence-reader D-1, replacing review-writer-prompt D-8), for every reader of fencedLines: the
delivery checker, the next step and the stage checker. Layer: deliver-check.mjs#fencedLines, read by
parseTasks, readPhases, tasksItem, nextStep and flow-check.mjs#pendingTasks. Suite: this file.` The
section comment becomes `// ---- checker-fence-reader D-6: an unclosed fence runs to the end (spec
change-delivery)`; `UNCLOSED` is kept. Each test's name starts `checker-fence-reader AC-1`:

| Old test (name after `review-writer-prompt AC-9`) | New assertion |
| --- | --- |
| `fencedLines: an opening line with no closing line opens no fence` | renamed `fencedLines: an unclosed fence runs to the end of the text`; `L(UNCLOSED)` is `[6,7,8,9]`, `L('a\n```\nb\nc\n')` is `[2,3,4,5]` |
| `fencedLines: a closed fence after an unclosed one still hides its own lines` | renamed `fencedLines: a tilde fence inside an unclosed backtick fence is content`; `L('a\n```\nb\n~~~\nc\n~~~\nd\n')` is `[2,3,4,5,6,7,8]` |
| `parseTasks counts the task and the gate after an unclosed fence` | renamed `parseTasks counts no task or gate after an unclosed fence`; `[['1.1', true, false]]` |
| `readPhases gives the gate after an unclosed fence to its phase` | renamed `readPhases gives no open task or gate after an unclosed fence`; `p.open` is `[]`, `p.gate` is `null` |
| `tasksItem lists the tasks after an unclosed fence as unticked` | renamed `tasksItem lists no task after an unclosed fence as unticked`; `r.details.unticked ?? []` is `[]` and `r.reason` does not match `/1\.2\|1\.3/` |
| `nextStep is implement and names 1.2 after an unclosed fence` | renamed `nextStep after an unclosed fence names no task behind it`; `n.step` is not `implement` and `n.reason` does not match `/1\.2/` |
| `the stage checker counts the tasks after an unclosed fence as pending` | renamed `the stage checker counts no task after an unclosed fence as pending`; `pendingTasks(open, UNCLOSED)` is `[]` |

The test at `:927-933` (`fencedLines is exported ... flow-check.mjs holds no copy`, `[2, 3, 4]` for a
closed fence) holds unchanged.

**New, `plugins/openspec/hooks/delivery-train-archives.test.mjs`**, after the two indented-fence tests
(`:929-933`), under their invariant comment (writer and reader agree; layer `writeTrainRecord`, read
by `parseTrainRecord` and `readFailureDetails`):

- A1 (AC-4) `checker-fence-reader AC-4 train-loop.mjs holds no fence pattern of its own`: the source of
  `train-loop.mjs` matches neither `` /`\{3,\}/ `` nor `/~\{3,\}/`, holds neither `FENCE_LINE` nor
  `closeOf`, and imports `fenceBlocks` from `./deliver-check.mjs`.
- A2 (AC-4) `checker-fence-reader AC-4 the record's writer and reader agree with fencedLines on the
  fence rules`: for each tail of `['x\n```js\ny', '    ````\nz', '~~~\nw\n~~~', '   ```\n``` x', 'a\n  ````  \nb']`,
  `assertTailsRead(tail, tail)` passes, and every line of the written record that is a line of a tail
  is in `deliver.fencedLines(text)`.

The two indented-fence tests hold: with `'actual:\n   ```\nsuite: 1 fail'` the writer's fence is four
backticks and the three-space ` ``` ` line closes nothing (a shorter run); with
`'expected:\n  ```js\n  ```\nsuite: 1 fail'` the fence is four backticks, and `  ```js` and `  ``` `
close nothing; the line-start test gets a five-backtick fence. The hostile test (`:787-791`) gets a
six-backtick fence and its `    ````` ` line is content. `delivery-train-boarding.test.mjs:867` (an
unclosed fence in a record is an error matching `/fence/`) and `delivery-train-after.test.mjs:704` hold
through D-3's unchanged message.

**Kept, `plugins/openspec/hooks/train-head-gate.test.mjs`**: the T7 cases (`:139-200`) close every fence
they open at column 0 with a bare run, except the last assertion of the test at `:160` (`:164`), whose fence is never
closed: it pinned the old reading, so it now expects `{ row: 'missing', paths: [] }` (the `MISSING` constant of the
file); that one line is the only edit of the file (AC-5). The unclosed fence hides the Gates table, as D-1 says.

## D-7 The panel's copy (decided: option b)

`plugins/panel/hooks/phases.ts:8-44` copies the old rule (`FENCE_RE`, the rescan of an unclosed fence)
so that, by spec `devkit-panel` scenario "Tasks inside a fenced block", "the lines after the unclosed
fence are read, and the counts equal those of the delivery checker on the same file". After this change
the two clauses cannot both hold for a `tasks.md` with an unclosed fence or a CommonMark corner. The
requirements do not name the panel; its tests run only with the desktop app's bundled
`claude plugin test`, which this machine lacks (CONTRIBUTING.md, "Testing a mod pack"). This plan
leaves the panel unchanged. Options were: (a) a fourth phase that ports
D-1 to `phases.ts` with a `devkit-panel` delta and a Mac-run gate, or (b) a follow-up line
`panel-fence-reader` in a named roadmap under `openspec/roadmaps/`, with the panel spec's parity clause
false for those inputs until it lands; after round 1 of the review the delta `specs/devkit-panel/spec.md` states
that window in the scenario itself, so the two specs no longer contradict each other.

**Decision (coordinator's delegated answer of 2026-12-06, the option that stays inside the roadmap line and
`devkit-lite`): (b).** The line `panel-fence-reader` is added to `openspec/roadmaps/train.md` (Round 38) by this change; the
panel spec's parity clause is false for an unclosed fence and the CommonMark corners until that line lands.

## D-8 Fence readers left as they are

Not readers of `fencedLines`, each with its own spec text, out of scope by the requirements:
`criteriaIds` (`deliver-check.mjs:905`, spec `change-delivery` "A fence that is never closed" already
hides the rest), `NOTE_FENCE` of the release note (`:2249`), `change-loop.mjs:1223`,
`request-file.mjs:39`, `standing-answers.mjs:25` (spec `roadmap-conductor`), the review round's
`sections` (spec `review-round`), `archive-links.mjs` and `scripts/check.py`.

## Sentences that state the rule

| Where | Action |
| --- | --- |
| `openspec/specs/change-delivery/spec.md:187-224` | the delta (archive applies it) |
| `deliver-check.mjs:631-634` (`fencedLines` comment), `:1399-1401` (`parseTrainRecord` comment) | D-2, D-3 |
| `train-loop.mjs:309` (`fenceAround` comment), `:366` (`FENCE_LINE` comment) | D-4 |
| `openspec/specs/devkit-panel/spec.md:165-167`, `plugins/panel/hooks/phases.ts:1-3,8,13-17` | D-7, the owner's choice |
| `openspec/specs/delivery-train/spec.md:583`, `openspec/specs/reviews-check/spec.md:397`, `docs/coordination-design.md:365`, ADR 0010's Note | hold, no edit |

No page under `docs/` states the rule itself; `scripts/test-map.json` needs no edit (no file added or
moved).

## Alternatives

- *Keep "an unclosed fence hides nothing" and fix only the closing and opening rules.* Rejected by the
  requirements (AC-1); it is the safer reading for `tasks.md` (R-1), which is why the owner confirms.
- *Report an unclosed fence of `tasks.md` as a blocked tasks item.* Rejected here: a new reason, the
  checker's other behaviour (Out of scope); a candidate for the follow-up R-1 names.
- *Let `fenceAround` use `closesFence` to pick the shortest safe fence.* Rejected: it changes the bytes
  of records for tails that hold indented runs, with nothing to gain; the length rule is already safe
  (D-4).
- *Export only `fencedLines` and let `train-loop.mjs` derive blocks from the line set.* Rejected: a set
  cannot tell two adjacent blocks apart, nor an unclosed fence, which `parseTrainRecord` must report.

## Rollback

Revert the change's commits: the rule, the readers and the tests move back together; no data or
record format changes (the writer's output is byte-identical).

## Implementation plan

**Per surface.** `devkit-openspec` only: `deliver-check.mjs` (rule, exports, `parseTrainRecord`),
`train-loop.mjs` (two readers, a comment), three test files. No frontend, no worker, no migration.

**Files.** Modify: `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/train-loop.mjs`,
`plugins/openspec/hooks/deliver-check-items.test.mjs`,
`plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`,
`plugins/openspec/hooks/delivery-train-archives.test.mjs`. Create: none. Delete: none.

**Estimate.** Optimistic 3 h, likely 5 h, pessimistic 8 h (a base merge with a re-run of the evidence
gate).

| Component | Hours | Type | Risk |
| --- | --- | --- | --- |
| F1-F13 red, archive-summary rewrites red | 1 | Testing | LOW |
| Rule and exports, `parseTrainRecord` (D-2, D-3) | 1 | Core | MEDIUM |
| A1, A2 red; `train-loop.mjs` readers and comment (D-4) | 1 | Core | LOW |
| Files run alone, phase gates | 1 | Testing | LOW |
| Evidence gate, `openspec validate` | 1 | Testing | LOW |

**Risks.**

| Id | Risk | P x I | Mitigation |
| --- | --- | --- | --- |
| R-1 | A `tasks.md` with an unclosed fence hides every task and gate after it, so the tasks item can pass with open work (the reason D-8 of `review-writer-prompt` chose the other reading) | LOW x HIGH | The owner confirms the reversal at plan approval; the readiness review and the implementer see a fence in `tasks.md`; a follow-up that reports an unclosed fence of `tasks.md` can be put in a named roadmap if the owner asks |
| R-2 | A test elsewhere relies on the old reading (an indented 4-space fence, a closing run with text) | LOW x MEDIUM | The grep of D-6 found none; the evidence gate's `--own-files` runs every test `deliver-check.mjs` and `train-loop.mjs` map to |
| R-3 | The panel's counts differ from the checker's for an unclosed fence | MEDIUM x LOW | D-7, the owner's choice |
| R-4 | CRLF lines keep `\r` and stop closing | LOW x MEDIUM | D-1 splits on `/\r?\n/`; F9 has a CRLF case |

**Assumptions.** Every one is in `requirements.md` (Assumptions): CommonMark's unclosed reading,
the closing and opening rules, one exported rule, top-level fences only, the tests and the gates. The
consumer CI downloads `deliver-check.mjs` alone with `guard.mjs` and `merge-setup.mjs`
(`coordination-cleanup` release note); the new exports import nothing.

**Dependencies.** `train-head-gate` (archived 2026-12-05) delivered `gatesSection` on `fencedLines`
and the T7 cases; `review-writer-prompt` (archived 2026-11-22) delivered `fencedLines` in
`deliver-check.mjs` and the tests D-6 rewrites.
