<!-- devkit-stage design result=passed attempt=2 commit=0c6a9fb5d8de41543c2e18b3d4f56f612d2de4b3 -->
# Design

Change: `train-failure-record` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, the spec deltas under `specs/`). The record is
`docs/adr/train-failure-record.md`, cited `ADR [train-failure-record]` (D1 to D6 below are its
decisions 1 to 6).

## Context

See `proposal.md` (Why) for the motivation. The state this design starts from, at `ab50de69` (and at
`bad9a2a7`, this branch's merge of `origin/main` at `02f69625`, which changed no code):

- `plugins/openspec/hooks/train-loop.mjs`: `runSuite(worktree, suite, env)` runs the train's command
  through `sh -c` with `cleanOf(env)` and answers `{ ok, output }`, `output` being the last
  `FAILURE_LINES` (80) lines of stdout then stderr (`tailOf`). `departTrain` runs it through its `test`
  closure for the full train and, through `findCulprit(m, probe, redOutput)`, for each probe; it keeps
  only `found.output`, the tail of the smallest red prefix's run, as the culprit's `failure`. A
  culprit first with a red base returns `result: 'base-red'` and writes nothing. An emptied train
  writes `<git common dir>/devkit-trains/<n>.md` (`emptyRecordFile`). A green train writes
  `openspec/trains/<n>.md` in its worktree and commits it alone (`chore(train): record train <n>`).
  `updateTrain` (`depart --update`) parses the record with `parseTrainRecord`, merges the base, runs the
  suite once, rewrites the record from the parsed object plus `readRuns(text)` (the Runs table the
  parser leaves out) and commits it; a red run ends blocked with the tail in the error and nothing of
  the failure in the record.
- `writeTrainRecord(record)` always writes the `## Boarded` heading with its header and separator rows
  (an emptied train's record has them and no data row), writes `## Left` and `## Runs` only when their
  list has an entry, and writes, per left entry with a `failure`, a `## Failure of \`<id>\`` section
  holding one fenced `text` block (`fenceFor` makes the fence one backtick longer than any run that
  starts a line of the text).
- `plugins/openspec/hooks/deliver-check.mjs`: `parseTrainRecord(text)` refuses an unclosed fence,
  reads `## ` sections outside fences, and takes as a left entry's `failure` the first fenced block
  under `## Failure of \`<id>\``; a `###` or `####` heading is no section to it (`/^##\s+/` needs a
  space after two hashes). It refuses a record whose Boarded table has no data row, so the emptied
  train's record does not parse; no hook reads that record back. `trainCheck(root, n, env, facts, parts)` accepts a train commit's path when
  `allowed(p)` (`RELEASE_FILE`, `TRAIN_PIN_FILE`, `isRoadmapFile`, `p === file`) or `releaseOnlyEdit`
  holds; the record is stale only after a commit outside `openspec/` (`staleness`).
- `scripts/test-suite.mjs`: `runFile` spawns `node --test` per file with the reporter of `--reporter=`
  on stdout (and, for a judged file, `scripts/test-suite-ran.mjs` into `<runRoot>/<place>.ran`), strips
  `USER_SETTING_VARIABLES` and `NODE_TEST_CONTEXT` from the child's environment, and prints the file's
  combined output between `=== <file>` lines; the run root is removed at the end.
- The train's command here is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`
  (`openspec/config.yaml`, ADR 0041 decision 4). The train's pull request body is the record
  (`open-train-pr`, `--body-file openspec/trains/<n>.md`).
- `scripts/check.py` scans every `*.md` of the repository, `openspec/trains/*.md` included, for
  Portuguese words outside code spans and fences (`check_language`) and for broken links
  (`check_links`).

## Goals / Non-Goals

**Goals:**

- One opt-in file contract between the departure and any project's suite (D1), written by devkit's
  runner (D2), read by the departure into the record and the folder beside it (D3, D4), at the four red
  ends (a culprit, an emptied train, `base-red`, a red update), bounded (D5) and accepted by
  `devkit-reviews` (D6).
- No change to the result of any run, to the bisection, to the boarding or to the parser's answer for
  a record written before this change.

**Non-Goals:**

- Parsing any runner's output in the departure (ADR [train-failure-record], Alternatives).
- Changing `parseTrainRecord`: the record's new parts are subsections and fenced blocks the parser
  already skips, so `failure` stays the tail and `devkit-reviews` reads a record as before.
- Changing the brief of `rejoin-train` or the A2 stop of an archive: both keep quoting the record's
  `failure` (the tail).
- Reports from `python3 scripts/check.py` or any other part of a command.

## Decisions

### D-1 The report folder and the report format (ADR [train-failure-record] D1)

For each suite run (a full train, a probe, the base's own run, an update) the departure makes an empty
folder `report-<k>` (`k` = the run's number in the Runs table) under the departure's scratch folder
(`departTrain`) or under a scratch folder of its own (`updateTrain`), and runs the command with
`DEVKIT_TRAIN_REPORT_DIR=<that absolute path>` added after `cleanOf(env)`, so an outer value never
leaks in.

A report is a JSON file at the top of the folder, any name ending in `.json`, of this shape (version 1):

```json
{
  "version": 1,
  "tests": [{ "file": "plugins/x/hooks/x.test.mjs", "name": "outer > inner", "error": "AssertionError: ...\n    at ..." }],
  "taps": [{ "file": "plugins/x/hooks/x.test.mjs", "path": "test-suite-4242/07.tap" }]
}
```

- `tests[].file` and `taps[].file`: the test file, relative to the suite's working folder, as text.
- `tests[].name`: the test's full name, the names of its parents joined by ` > `; `null` for a failure
  of the file outside its tests (a crash at load, a leftover).
- `tests[].error`: the error text, any length.
- `taps[].path`: a path relative to the report folder of a regular file inside it.

The departure reads every top-level `*.json` of the folder, sorted by name (`readReport(dir)` in
`train-loop.mjs`). A report that fails one of the checks below is not read at all, and is kept as
`{ name, why }` in the run's `unread` list, `name` being the file's name and `why` the first failing
check's fixed reason, taken from this table only (never an exception's message, never a value of the
report, so no report text reaches the record outside a fence or a code span):

| Check, in this order | `why` (exact text) |
| --- | --- |
| `readFileSync` of the file throws | `not readable` |
| `JSON.parse` throws, or the value is not an object (`null` and arrays included) | `not JSON` |
| `version` is not the number `1` | `version is not 1` |
| `tests` or `taps` is not an array, or an entry is not an object with a text `file` and, for `tests`, a `name` that is text or `null` and a text `error`, for `taps`, a text `path` | `not the shape of version 1` |
| `taps[<i>].path` is absolute, holds a `..` segment, is a symbolic link (`lstatSync`), is no regular file, or its real path (`realpathSync`) is not inside the folder's real path | `taps[<i>].path is outside the report folder or no regular file` (`<i>` the entry's index, in decimal) |

A `taps` path is judged by its real path, so a symbolic link inside the folder cannot point outside
it. The read reports are merged: `tests` in report-name order then file order, stable (a stable sort
by `file`); `taps` sorted by `file`, the first entry of a file kept. `readReport` answers `null` when
the folder holds no `*.json`, else `{ tests, taps: [{ file, from }], unread }` with `from` the absolute
real path of the TAP file.

A run's result is the command's exit code only (`ok = status === 0`); the report never changes it. A
green run's report is read and dropped. A red run with `null`, with no read report, or whose read
reports name no failing test and no TAP file, keeps the tail alone: the record is as before this
change (AC-8), apart from the `### Reports not read` lines when a report could not be read (D-6), and
no TAP folder is made. This is devkit's own train when `python3 scripts/check.py` fails after a green
suite: the suite's report is read and empty, so the leaver's section holds the tail only.

### D-2 devkit's runner writes the report when asked (ADR [train-failure-record] D2)

`scripts/test-suite.mjs`, when `process.env.DEVKIT_TRAIN_REPORT_DIR` is a non-empty value at the start
of `main`:

1. `runFile` adds two reporters to the file's run, after the existing ones:
   `--test-reporter=tap --test-reporter-destination=<runRoot>/<place>.tap` and
   `--test-reporter=<URL of scripts/test-suite-failed.mjs> --test-reporter-destination=<runRoot>/<place>.failed`
   (beside the place's TMPDIR, as `<place>.ran` is, so the leftover check does not see them).
2. `runFile` deletes `DEVKIT_TRAIN_REPORT_DIR` from every child's environment, with or without the
   folder set (a line beside the `USER_SETTING_VARIABLES` loop; the variable is no user setting, so it
   joins no list).
3. In `finish`, for a file whose status is `FAIL` or `LEFT`, the runner reads `<place>.failed` (one JSON
   line per failing test, D-3) into `result.failed`, and copies `<place>.tap` to
   `<report dir>/test-suite-<pid>/<place>.tap`, keeping its path in `result.tap`. A `FAIL` file with no
   failing test line gets one entry `{ name: null, error: <the last 20 lines of the file's combined
   output> }`; a `LEFT` file gets `{ name: null, error: 'left in its TMPDIR: <the names, as the
   summary line gives them>' }`. A missing `.failed` or `.tap` file (the child never started) is read as
   empty and copies nothing. A line of `.failed` that is not JSON, or whose value is not an object with
   a text `name` and a text `error` (a last line cut by a killed child), is skipped, as `testsRan`
   skips one; a `FAIL` file left with no readable line gets the `name: null` entry above.
4. After the summary, when the run was not interrupted, the runner writes
   `<report dir>/test-suite-<pid>.json` (D-1's shape, `tests` and `taps` sorted by file) with a
   `writeFileSync`; a green run writes `{ "version": 1, "tests": [], "taps": [] }`. An interrupted run
   (exit 130 or 143) and a usage error (exit 2) write no report. A run with `--own-files` that selected
   no test file writes the empty report too. The ends before any file runs (refused test-file imports,
   a refused test map, no test file: exit 1) write no report; the departure then keeps the tail alone
   (D-1).
5. Without the variable nothing of this runs: the arguments, the output and the exit code are those of
   today.

The runner does not create the report folder; when it is missing or not writable the write fails, the
runner prints one line `report: <the error>` on stderr and keeps its exit code (the report never
changes the result).

### D-3 The failing tests' reporter: `scripts/test-suite-failed.mjs`

A reporter module beside `scripts/test-suite-ran.mjs`, importing nothing, the default export an async
generator over the events. It keeps the names of the open tests by nesting from `test:start` events
(`names[data.nesting] = data.name`) and, for each `test:fail` event, yields one JSON line
`{ name, error }` where:

- the event is skipped when `data.nesting === 0` and `data.name` is the file itself (the runner's own
  wrapper of the file, as `testsRan` skips it), and when `data.details.error.failureType` is
  `subtestsFailed` (a parent that failed only because a subtest did);
- `name` is `names[0..nesting-1]` and `data.name` joined by ` > `;
- `error` is, for the event's `data.details.error`, its `cause` when it has one (node wraps a test's
  error in `ERR_TEST_FAILURE`), then that value's `stack` when it is a string, else `String(value)`.

### D-4 Where the details live and their names (ADR [train-failure-record] D3, D4)

A red run's details (the `details` object of D-6) are kept under an owner:

| End | Owner of the kept details | Section of the record | TAP name prefix |
| --- | --- | --- | --- |
| a change or archive taken off red | the left entry | `## Failure of \`<id>\`` (exists) | `<kind>-<id>` |
| `base-red` | the base run | `## Failure of the base \`<base>\`` | `base` |
| a red update | the update's run | `## Failure of run <k> after merging \`<base>\`` | `run-<k>` |

A kept TAP file is named `<prefix>__<flat>.tap`, `<flat>` being the test file's path with each `/` made
`.` and each character outside `[A-Za-z0-9._-]` made `_`
(`plugins/x/hooks/x.test.mjs` from `beta` gives `change-beta__plugins.x.hooks.x.test.mjs.tap`).

Where the files go:

- A departing train: `openspec/trains/<n>/` in the train's worktree, added with the record in the
  record's one commit: `git add -- openspec/trains/<n>.md` as today, then, only when the folder
  exists, `git add -f -- openspec/trains/<n>`, so a project's ignore rules (a `*.tap` line) cannot drop
  a file the record names.
- An emptied train and `base-red`: `<git common dir>/devkit-trains/<n>/`. Every such end first removes
  that folder (`rmSync(dir, { recursive: true, force: true })`), whether or not it has a TAP file to
  copy, and creates it (`mkdirSync`, recursive) only before its first copy; so the folder holds this
  departure's files only, and an end that keeps no TAP file leaves no folder of its number, even when
  an earlier departure of the same number left one. The rule holds for every end that writes
  `emptyRecordFile`, including any empty end `train-draft-boarding` adds (task 3.1 reads the landed
  ends). The record beside it is `<git common dir>/devkit-trains/<n>.md` (`emptyRecordFile`).
- A red update: `openspec/trains/<n>/` in the train's worktree, added in the update's record commit
  with the same two `git add` calls. The files already there stay.

The folder does not change the next train's number: `nextNumber` reads only the `<n>.md` names of
`git ls-tree --name-only origin/<base> openspec/trains/` (`/\/(\d+)\.md$/`), and the folder's entry
`openspec/trains/<n>` does not match.

The two section titles the parser must not read as a left entry's failure (`Failure of the base ...`,
`Failure of run ...`) do not match its `/^Failure of `(.+)`$/`: a backtick does not follow
`Failure of `.

### D-5 The limits (ADR [train-failure-record] D5)

Constants of `train-loop.mjs`, beside `FAILURE_LINES`:

| Constant | Value | What the record says past it |
| --- | --- | --- |
| `ERROR_LINES` | 20 | the block ends with `… <k> more lines left out` |
| `TESTS_NAMED` | 50 | `- <k> more failing tests are not named (limit 50).` |
| `TAP_BYTES` | 262144 | the TAP list item ends ` (cut: the first <k> bytes left out)`; the kept file's first line is `# devkit-train: cut to its last 262144 bytes, the first <k> bytes left out` |
| `TAP_FILES` | 20 | `- TAP files not kept (limit 20): \`<file>\`, ...` |
| `TESTS_TEXT_CHARS` | 40000 | `- <k> more failing tests are not named (the record's size limit of 40000 characters).` (D-9) |

The limits apply per owner (a left entry, the base run, an update run). The tests named are the first
50 of the merged list (file order, D-1). The kept TAP files are the first 20 of the sorted `taps`. A cut
keeps the file's last 262144 bytes moved forward to the first line start, so no line is split; the
count `<k>` is the bytes left out.

### D-6 The record's layout (ADR [train-failure-record] D3)

Three helpers of `train-loop.mjs`, written in phase 2 and called by nothing until phase 3, and one
written in phase 3. The objects they pass, by name:

- a **read report**: `readReport`'s answer, `{ tests, taps: [{ file, from }], unread }` (D-1);
- a **run**: `{ ok, output, report, label, head }`, `runSuite`'s answer with `label` and `head` the
  run's Runs row (`changes` and `head`), `report` a read report or `null`: the `test` closure's answer,
  the base's own run (D-7) and the update's run (D-8);
- a **bounded report**: `keepDetails`'s answer, below;
- the **details** of an owner: `{ bounded, taps, label, head }`, `bounded` a bounded report, `taps`
  `copyTaps`'s answer, `label` and `head` the run's. This is the one object a left entry's `details`
  and a `runFailures` entry's `details` hold, and the one `renderDetails` takes.

The helpers:

- `keepDetails(report)` applies D-5's per-owner limits to a read report and answers the bounded report
  `{ total, tests, taps, unread, testsLeftOut, tapsLeftOut }`: `total` the count of failing tests of the
  read report before any limit, `tests` the first 50 in file order with their errors cut at 20 lines,
  `taps` the first 20 of the sorted `taps` (`{ file, from }`), `unread` as read, `testsLeftOut` the
  count past 50, `tapsLeftOut` the test files of the TAP entries past 20.
- `copyTaps(bounded, dir, prefix, shownAs)` copies `bounded.taps` into `dir` under D-4's names,
  creating `dir` (`mkdirSync`, recursive) only before its first copy and cutting one over 262144 bytes
  at a line start under its first line (D-5), and answers the list of `{ file, shown, cut }` (`shown`
  the path the record prints, from `shownAs`; `cut` the bytes left out, `0` for none).
- `renderDetails(details, budget)` answers the markdown of the four subsections below and spends D-9's
  `budget` (`{ left: 40000 }`, one per record) on the test blocks it writes. It answers the empty text
  when no subsection has an item.
- `detailsOf(run, dir, prefix, shownAs)` (phase 3): `null` when `run` is absent or `run.report` is
  `null`, else `{ bounded, taps: copyTaps(bounded, dir, prefix, shownAs), label: run.label, head:
  run.head }` with `bounded = keepDetails(run.report)`.

For an owner with kept details, `writeTrainRecord` (phase 3) writes `renderDetails`'s text after the
owner's existing fenced tail (the first block of the section stays the tail, so `parseTrainRecord`'s
`failure` is unchanged):

````markdown
### Failing tests

2 failing tests in the run of `alpha, beta` at `<40 hex>`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at ...
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`

### Left out

- 10 more failing tests are not named (limit 50).

### Reports not read

- `r.json`: version is not 1
````

- The test's file is a code span made with `spanFor(text)` (a backtick run one longer than the longest
  in the text, with a space inside when the text starts or ends with a backtick); the name and the error
  are inside the fenced block (`fenceFor`), so neither a backtick, a fence, a `|`, a `## ` line nor a
  Portuguese word in them changes the parser's reading or `check.py`'s. The first line is
  `test: <name>`, or `test: (none: the file failed outside its tests)` for a `null` name.
- A TAP file is named by its repository path for a committed record and by its absolute path for a
  record under the git common dir, each as a `spanFor` code span.
- Each subsection is written only when it has an item, and the four are independent:
  - `### Failing tests` only when the run's read reports name at least one failing test. Its first
    line counts every failing test of the run's read reports, before any limit (the named ones and the
    ones left out): `<k> failing tests in the run of <changes> at \`<head>\`.`, and for one test
    `1 failing test in the run of <changes> at \`<head>\`.` (`<changes>` and `<head>` as the run's Runs
    row, `<changes>` in a `spanFor` span). The `#### <i>.` entries follow, as many as D-5 and D-9
    allow; when D-9's budget names none, the subsection holds the count line alone and `### Left out`
    says why.
  - `### TAP files` only when at least one TAP file was kept (copied).
  - `### Left out` only when a limit of D-5 or D-9 left something out.
  - `### Reports not read` only when `unread` has an entry; one line per entry,
    `- <name>: <why>`, the name as `spanFor(<name with each character below U+0020 and U+007F
    written as ?>)` and `why` the fixed text of D-1.
- So a read report with `tests: []` and `taps: []` and no unread report adds nothing, a report with
  tests and no taps adds `### Failing tests` (and `### Left out` when a limit applies) only, and one
  with taps and no tests adds `### TAP files` (and `### Left out` when `TAP_FILES` applies) only. An
  owner whose details render to the empty text is written as before this change (AC-8).
- No table and no link is written in these parts.

The record object `writeTrainRecord` takes gains three optional fields, all absent on a record
written before this change: a left entry's `details` (the details object above, or `null`) and `kept` (raw
text, below), and the record's `runFailures`, a list of `{ title, tail, details }` for new run failure
sections or of raw text for kept ones, written after the Left entries' sections in list order. The
base run's section of `base-red` (D-7) and a red update's section (D-8) are `runFailures` entries.
`leftOf` (`train-loop.mjs`), which today copies only the fields it lists, copies `details` and `kept`
too (`details: l.details ?? null, kept: l.kept ?? null`); it does not copy a left entry's `run` (D-7).
`outLeftFailed`, the output's shape, does not change.

`readFailureDetails(text)` in `train-loop.mjs` (phase 2; the same role as `readRuns`, for what the
parser leaves out) answers `{ byId: { <id>: <raw text> }, runs: [<raw section>] }`: for a `## Failure of \`<id>\``
section, the raw lines after its first closed fence up to the next `## ` heading outside fences; for a
`## Failure of run ...` section, the whole section. `writeTrainRecord` takes a left entry's `kept` (raw
text) and the record's `runFailures` (raw sections, then the new one as `{ title, tail, details }`) and
writes the raw parts verbatim, so a rewrite keeps what was written (AC-5). An unterminated input never
reaches it: `updateTrain` refuses a record the parser refuses, as today.

### D-7 The departure's flow (`departTrain`; phase 3, after both siblings land)

`runSuite(worktree, suite, env, reportDir = null)` and `findCulprit` change in phase 2: with no
`reportDir` the suite gets no variable and the answer's `report` is `null`, and the new `run` field of
`findCulprit` is unread, so `departTrain` as it stands keeps working until phase 3 uses them.

- `test(b, list, label)` makes the run's report folder, calls `runSuite(b.wt, ctx.suite, env, dir)` and
  answers `{ ok, output, report, label, head }`.
- `findCulprit(m, probe, redOutput, redRun = null)` keeps, beside `output`, the run of the smallest red
  prefix and answers `{ index, output, run }` (`run` is `redRun` when no probe is red). Its three
  existing tests in `delivery-train-archives.test.mjs` compare `[found.index, found.output]` and stay as
  they are.
- The culprit's left entry gets `run: found.run` beside its `failure` (`found.output`, as today). At
  the end that writes the record, each left entry's `details` is `detailsOf(l.run, dir, prefix,
  shownAs)` (D-6), `prefix` being `<kind>-<id>` and `dir` and `shownAs` the end's (D-4); a conflict entry has no
  `run` and gets `null`. Then `left.map(leftOf)` hands the entries to `writeTrainRecord`.
- The base's own run makes its own report folder and is a run of D-6 with `label` the base's name and
  `head` `baseSha`, as its Runs row says today. On `base-red` the departure removes the TAP folder
  (D-4), then writes the record of D-4 with the result `base-red`, `baseSha` as `ranAt`, `boarded: []`,
  `left: []`, every run, and `runFailures: [{ title: 'Failure of the base \`<base>\`', tail, details }]`
  (`details` from `detailsOf(baseRun, dir, 'base', shownAs)`), which writes the
  `## Failure of the base \`<base>\`` section (the base run's tail, then its details).
  `writeTrainRecord` is not changed for this end: the record has the `## Boarded` heading with its
  header and separator rows and no data row, as the emptied train's record has today, and no `## Left`
  section, which it writes only for a non-empty list. `left` stays `[]` in the record and the output, as
  the output is today, even when a conflict or an earlier culprit left in the same departure. The end
  returns `{ n, result: 'base-red', record: <file>, boarded: [], left: [], runs: runs.length, reply }`
  (with `version`, `base` and `skipped`, which `result` adds today) with exit 2 as today. The reply is
  `train-base-red` with `{ base, where: <file> }` (D-10).
- An emptied train removes `<git common dir>/devkit-trains/<n>/`, then sets each red leaver's `details`
  (its TAP files copied into that folder, made only at the first copy, D-4) before writing its record;
  nothing else of the empty end changes.
- A departing train sets each red leaver's `details` (its TAP files copied into `openspec/trains/<n>/`
  of its worktree), then writes and commits the record with the folder (D-4).
- Every copy happens inside the `try`, before the `finally` removes the scratch folder.

### D-8 The update (`updateTrain`; phase 3)

The update makes a scratch folder (`mkdtempSync(join(ctx.tmp, 'devkit-train-report-'))`, removed in a
`finally`) for its report folder. When the run is red, the rewritten record keeps every left entry's
`kept` text (D-6) and every earlier run failure section, and adds `## Failure of run <k> after merging
\`<base>\`` with the run's tail and details (`detailsOf(run, dir, prefix, shownAs)`, `run` the update's run with its new Runs row, `prefix`
`run-<k>`, `dir` the worktree's
`openspec/trains/<n>/` and `shownAs` the repository path, D-4 and D-6); the TAP files go to that folder
and are added in the one record commit. The blocked error text is unchanged (the test `delivery-train P9 depart
--update: a suite that fails after the base merged ...` in `delivery-train-after.test.mjs` asserts
`/after merging main/` and the tail). A green update rewrites the record with the kept parts and no new
section.

### D-9 The record's size against the pull request body (ADR [train-failure-record] D5)

The train's pull request body is the record (`open-train-pr`), and GitHub refuses a body over 65,536
characters. D-5's other limits allow 50 tests of 20 lines each per owner, about 100,000 characters at
100 characters a line, so a green train with one red leaver could fail to open its pull request.
ADR [train-failure-record] decision 5 bounds the failing-test text of one record at 40,000 characters,
the constant `TESTS_TEXT_CHARS = 40000` of `train-loop.mjs`:

- What counts: the characters of every `#### <k>. ...` heading and its fenced block written in the
  record, over every owner, the kept raw text of earlier owners (D-6, `kept` and `runFailures`) counted
  first, then the owners in the record's order (Left entries, then run failure sections).
- A test whose heading and block would take the count past 40,000 is not named, nor is any test after
  it in that record; each owner with such tests gets the line
  `- <k> more failing tests are not named (the record's size limit of 40000 characters).` in its
  `### Left out` subsection, beside the 50-test line when both apply.
- The output tails, the TAP list and the `### Left out` and `### Reports not read` lines do not count
  and are always written. Kept raw text is never cut: a rewrite (D-8) that finds it at or past the bound
  names no new test and counts them all.

### D-10 The reply `train-base-red` (`plugins/openspec/hooks/change-loop.mjs`, `MESSAGES`; phase 3)

- en: `The suite fails on {base} itself, so no train departs and no change was taken off: fix {base} first. What failed is in {where}.`
- pt-BR: `A suíte falha em {base} sozinha, então nenhum trem sai e nenhuma change foi tirada: conserte {base} primeiro. O que falhou está em {where}.`

The test `delivery-train P8: a culprit first with a red base blocks, nobody leaves and nothing is created`
(`delivery-train-depart.test.mjs`) renders the reply with `{ base: 'main' }` and changes to
`{ base: 'main', where: r.out.record }`. Its invariant: the base-red end's reply is the message of its
key with the departure's facts; the layer: `departTrain` and `MESSAGES`; its suite:
`delivery-train-depart.test.mjs`. `delivery-train loop: the new train replies exist in both languages,
each with its own text` (`delivery-train-after.test.mjs`) keeps passing: the key list is unchanged.

### D-11 `trainCheck` accepts the train's own folder (ADR [train-failure-record] D6; phase 4)

The shape is the sibling `train-ci-citation-allowlist`'s, as the coordinator fixed it: that change
rewrites `trainCheck`'s loop over the train's commits and its refusal message, and moves the accepted
paths into `trainOwnAccepts` (beside `trainCommitOutside`, `joinCitationEdit`,
`citationLinesNumbered`, and `rewriteCitations` moved into `deliver-check.mjs`). This change adds one
entry to `trainOwnAccepts`: a path under `openspec/trains/<n>/` of the pull request's own number
(`p.startsWith(\`openspec/trains/${n}/\`)`) is the train's own record. A path under another number's
folder matches no entry and fails, as any other path does. Where the sibling's refusal message lists
the accepted paths and names the record, the folder is named after it
(`${file} and its folder openspec/trains/${n}/`); phase 4 copies the sibling's landed words and adds
only those. No test of the sibling's or of `main` asserts the folder's absence (grep of
`own commits change only` and `the roadmap files and` over `plugins/**/*.test.mjs` at `ab50de69` finds
none; task 4.1 greps again on the merged base). The record stays required: `raw === null` still fails
before any path is judged. Staleness is unchanged: the folder is under `openspec/`.

The CI sentence of `docs/openspec-flow.md` ("when a commit of the train that no boarded head holds
changes a path other than release files, the CI pin, `openspec/roadmap.md` and the record, ...") gains
`(with its folder \`openspec/trains/<n>/\` of the same number)` after `the record`, so the regex
`/release files, the CI pin, \`openspec\/roadmap\.md\` and the record/` of `delivery-train docs: the
documents follow` (`delivery-train-after.test.mjs`) still matches. If the sibling rewrites that
sentence, phase 4 puts the same words after its words for the record.

### D-12 Documents

- `docs/openspec-flow.md`, "The delivery train": "The record." says the `## Failure of` section holds,
  after the last 80 lines, the failing tests and the TAP files kept in `openspec/trains/<n>/` when the
  suite writes a report, with the limits; "A red train." says the report folder
  (`DEVKIT_TRAIN_REPORT_DIR`, the format's version, opt-in for any project's suite), the emptied
  train's folder and the `base-red` record and reply; "The departure." says a red update's failure
  section and TAP files. The regexes of `delivery-train docs: the documents follow` keep matching (the
  subsection keeps `openspec/trains/<n>.md`, `<git common dir>/devkit-trains/<n>.md`, `bisect`, `left`).
  The CI sentence is phase 4's (D-11).
- `CONTRIBUTING.md`, the suite's environment paragraph (the one naming `DEVKIT_CLAIM_STALE_MS` ...):
  the runner also removes `DEVKIT_TRAIN_REPORT_DIR` from each file and, when it is set, writes the
  report of D-1 with each failing file's TAP. The measured-time sentences are not touched (the test
  `suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the measured time` reads them).
- `scripts/test-suite.mjs`'s header comment: one line for the report.
- `CLAUDE.md` is the owner's file; this change does not edit it.

### D-13 The test map (`scripts/test-map.json`)

- New key `scripts/test-suite-failed.mjs`:
  `["plugins/openspec/hooks/delivery-train-depart.test.mjs", "plugins/openspec/hooks/test-suite.test.mjs"]`
  (the files that copy or import it). Without it the new script would select the whole suite (S7) and
  the map check M5 does not apply (`scripts/` is no suite folder).
- `scripts/test-suite-ran.mjs` gains `plugins/openspec/hooks/delivery-train-depart.test.mjs` (T-12
  copies it into its project).
- `scripts/test-suite.mjs` already lists `delivery-train-depart.test.mjs` and `test-suite.test.mjs`;
  `train-loop.mjs`, `change-loop.mjs`, `deliver-check.mjs`, `delivery-train-fixtures.mjs`,
  `docs/openspec-flow.md` and `CONTRIBUTING.md` have keys; none changes. The hub lists that
  `test-map-hub-links` pins (`KEPT_HUB_READERS`, the readers of `CONTRIBUTING.md` and
  `docs/openspec-flow.md`) are untouched.
- No test file is added, moved or removed, so no `scanners` or `slow` entry changes and
  `test-tmp.test.mjs` needs no run by name (a test file added during implementation would need it,
  task 5.4).

### D-14 The tests

Test first: each new test is written, seen failing on the code before its task, then made to pass.
Names start with `train-failure-record AC-<n>`. Every scenario of a departure runs on real git, as
today: `delivery-train-depart.test.mjs` installs no fake git, and the departure tests of
`delivery-train-after.test.mjs`, a file that calls `fakeGitFile()`, start with `realGit(t)`; the new
tests there that run git (T-15, T-18) start with `realGit(t)` too. The helper tests in
`delivery-train-archives.test.mjs` (T-16, T-17, T-19 to T-21) run no git.

| Id | File | Test | AC | New or changed |
| --- | --- | --- | --- | --- |
| T-1 | `test-suite.test.mjs` | `train-failure-record AC-9 without DEVKIT_TRAIN_REPORT_DIR the runner writes no report and runs as before` | AC-9 | new |
| T-2 | `test-suite.test.mjs` | `train-failure-record AC-9 a failing test is reported with its file, full name and error, and only its file's TAP is kept` | AC-9 | new |
| T-3 | `test-suite.test.mjs` | `train-failure-record AC-9 a file that throws at load or leaves a file is reported with no test name and the end of its output or its names` | AC-9 | new |
| T-4 | `test-suite.test.mjs` | `train-failure-record AC-9 a green run writes an empty report and exits 0; the report never changes the exit code` | AC-9 | new |
| T-5 | `test-suite.test.mjs` | `train-failure-record AC-9 a test file does not see DEVKIT_TRAIN_REPORT_DIR` | AC-9 | new |
| T-6 | `test-suite.test.mjs` | `train-failure-record D-3 the failed reporter names a nested test by its parents, skips the file wrapper and a parent failed only by its subtests` | AC-9 | new |
| T-7 | `delivery-train-depart.test.mjs` | `train-failure-record AC-1 AC-2 a red leaver's record names its failing tests and the record's commit adds their TAP files` | AC-1, AC-2 | new |
| T-8 | `delivery-train-depart.test.mjs` | `train-failure-record AC-1 the named tests are those of the smallest red prefix's run` | AC-1 | new |
| T-9 | `delivery-train-depart.test.mjs` | `train-failure-record AC-7 past each limit, the record's size limit included, the record says what it left out` | AC-7 | new |
| T-10 | `delivery-train-depart.test.mjs` | `train-failure-record AC-8 no report, a red part after a green report or an unread report keeps the tail only and creates no folder, an unread report is named, and a green run's report changes nothing` | AC-8 | new |
| T-11 | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 an emptied train keeps the TAP files beside its record, replaced by the next empty departure and removed by one that keeps none` | AC-3 | new |
| T-12 | `delivery-train-depart.test.mjs` | `train-failure-record AC-10 a departure on devkit's own runner names the failing test and keeps its file's TAP` | AC-10, AC-1, AC-2 | new |
| T-13 | `delivery-train-depart.test.mjs` | `train-failure-record AC-4 a red base writes its record outside the checkout and the reply names it` | AC-4 | new |
| T-14 | `delivery-train-depart.test.mjs` | `delivery-train P8: a culprit first with a red base blocks, nobody leaves and nothing is created` | AC-4 | changed (D-10) |
| T-15 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 a red update records its failing tests and commits their TAP, keeping the leaver's details` | AC-5 | new |
| T-16 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 the details parse away: failure is still the tail, fences and backticks in a name or an error hold, and a rewrite keeps the text` | AC-1, AC-5 | new |
| T-17 | `delivery-train-archives.test.mjs` | `train-failure-record D-1 readReport merges reports, refuses a path outside the folder and names what it did not read with its fixed reason` | AC-8 | new |
| T-18 | `delivery-train-after.test.mjs` | `train-failure-record AC-6 a train commit under its own folder passes, another train's folder fails naming it, and the folder without the record fails` | AC-6 | new |
| T-19 | `delivery-train-archives.test.mjs` | `train-failure-record D-5 D-9 keepDetails, copyTaps and renderDetails apply each limit, cut a large TAP at a line start and spend one record's 40000-character budget` | AC-7 | new |
| T-21 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 renderDetails writes a subsection only when it has an item` | AC-8 | new |
| T-20 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 readFailureDetails takes the raw text after each tail and every run failure section, reading headings outside fences only` | AC-5 | new |

Phases: T-1 to T-6 in phase 1; T-17, T-19, T-20 and T-21 in phase 2 (the helpers, on hand-built
reports and record texts); T-7 to T-16 in phase 3; T-18 in phase 4. T-9 and T-16 exercise through
`writeTrainRecord` what T-19, T-20 and T-21 prove on the helpers.

What the new tests assert beyond their names, for the three fixes of the first readiness review:

- T-17 asserts each `why` of D-1's table as the exact text, one report per row (an unreadable file, a
  file of `{"a":` followed by a newline and `## x`, `{"version":2}`, a `tests` entry with no `error`,
  `taps[0].path` of `../x.tap`, an absolute path and a symbolic link to a file outside the folder),
  and that no `why` holds a newline or a character of the report.
- T-21 asserts, on `renderDetails`: a read report with `tests: []`, `taps: []` and no unread entry
  answers the empty text; tests and no taps answer `### Failing tests` only; taps and no tests answer
  `### TAP files` only; the count line in its plural form for two tests and its singular form for one,
  counting the tests left out by `TESTS_NAMED` too; an unread entry alone answers `### Reports not
  read` only, its name a code span with a newline of the name written as `?`.
- T-10 includes devkit's own case: a command `<suite that writes an empty report and exits 0> && false`
  red with `beta`, whose `## Failure of` section is the tail only, with no `###` subsection and no
  folder `openspec/trains/1/` on the train branch.
- T-11 runs a third empty departure of the same number whose suite writes no report, and asserts that
  `<git common dir>/devkit-trains/<n>/` no longer exists.
- T-13 asserts that the `base-red` record's `## Boarded` section holds its header and separator rows
  and no data row, that the record has no `## Left` section, and that the first fenced block under
  `## Failure of the base \`main\`` is the base run's tail.

T-7 to T-11, T-13 and T-15 use a shell suite that writes a report with `printf` into
`"$DEVKIT_TRAIN_REPORT_DIR"`, built by a new `reportingSuite({ fail, tests, taps })` helper in
`delivery-train-fixtures.mjs` (shared by `delivery-train-depart` and `delivery-train-after`). T-12 puts
copies of `scripts/test-suite.mjs`, `scripts/test-suite-ran.mjs` and `scripts/test-suite-failed.mjs`
in the project and a test file `plugins/openspec/hooks/red.test.mjs` that fails only on `beta`'s branch,
sets the train's command to `node scripts/test-suite.mjs`, and gives the departure a `TMPDIR` short
enough for the inner run root (as `start` of `test-suite.test.mjs` does with `devkit-b-`).

Existing tests read and kept: `delivery-train AC-7: two changes that pass alone and fail together ...`
(the leaver's `failure` stays the tail); `delivery-train P8: a train that empties ...` (the record's
first line, the Boarded table with its header and separator rows and no data row, the Left section,
`## Failure of` blocks matching `not-green`, the root status); `train-empty-failure-text AC-4: ...`;
`delivery-train record: the record the departure writes parses back ...`
(`parseTrainRecord(writeTrainRecord({ ...r, runs }))` equals `r` for entries with no details, and the
record with no left entry holds no `## Left`, `## Runs` or `## Failure`); the three `delivery-train P8
bisect` tests; the three `delivery-train P9 depart --update: ...` tests; `suite-speed env: a test file does not see the user settings ...`
(`DEVKIT_SUITE_GIT` stays the only `DEVKIT_` variable a file sees; the new deletion keeps it so);
`delivery-train docs: the documents follow`. Greps run for the plan: `train-base-red`, `the roadmap
files and`, `own commits change only`, `80 lines`, `last 80`, `recorded as failed`, `findCulprit`,
`runSuite`, `writeTrainRecord`, `USER_SETTING` over `plugins/**/*.test.mjs`.

### Overlap with the siblings

Landing order, fixed by the coordinator: `train-ci-citation-allowlist` first, `train-draft-boarding`
second, this change third.

- `train-ci-citation-allowlist`: `deliver-check.mjs` (`trainCheck`'s loop over the train's commits and
  its refusal message; new `trainOwnAccepts`, `trainCommitOutside`, `joinCitationEdit`,
  `citationLinesNumbered`; `rewriteCitations` moved in from `release-merge.mjs`, which imports and
  re-exports it), its tests in `delivery-train-after.test.mjs` and `release-note.test.mjs`, and one
  ADDED `reviews-check` requirement, "The train's citation rewrites are judged line by line". This
  change touches none of these but adds one entry to `trainOwnAccepts` and the folder's words to the
  message (phase 4), and its `reviews-check` delta is a requirement of its own that neither modifies
  "The train's own commits change only releases, the roadmap and its record" nor touches the sibling's.
- `train-draft-boarding`: `train-loop.mjs` (`boardedSet`, `departTrain`, `depart`, `context`,
  `parseArgs`, maybe `writeTrainRecord`) and `deliver-check.mjs` (`PR_FIELDS`, `parseTrainRecord`).
  This change edits `writeTrainRecord`, `leftOf`, `departTrain` and `updateTrain`, and adds `detailsOf`, only in phase 3, after both
  siblings land and the base is merged; it never edits `boardedSet`, `depart`, `context`, `parseArgs`,
  `PR_FIELDS` or `parseTrainRecord`.
- Before the siblings land (phases 1 and 2): `scripts/test-suite.mjs`, the new
  `scripts/test-suite-failed.mjs`, and in `train-loop.mjs` only `runSuite`, `findCulprit`, the
  constants and the new helpers `readReport`, `keepDetails`, `copyTaps`, `renderDetails`,
  `readFailureDetails` and `spanFor`, which no sibling names.

### Alternatives considered

| Option | Why not |
| --- | --- |
| The departure parses the TAP or the spec output | The record's own Alternatives: ties the train to one runner (ADR [train-failure-record]). |
| `scripts/test-suite.mjs` writes the record's markdown | The record and its limits are the departure's (D5); the report stays data any suite can write. |
| One TAP stream of the whole run (`--reporter=tap` on stdout) | The run's stdout is the human output the tail and the evidence rows copy; a second destination per file keeps it as it is. |
| A MODIFIED delta of "The train's own commits change only releases, the roadmap and its record" | Allowed by the coordinator, but a MODIFIED block replaces the whole requirement at archive and would have to copy its text as it stands after the siblings; an ADDED requirement that defines the record as the file and its folder states the one addition and leaves that block and the sibling's ADDED one untouched. |
| Changing `parseTrainRecord` to return the failing tests | `train-draft-boarding` edits it; no reader needs the tests from it; `readFailureDetails` keeps the rewrite's needs in `train-loop.mjs`, as `readRuns` does. |
| The TAP folder per change (`openspec/trains/<n>/<id>/`) | A flat folder with an owner prefix is one listing and one path rule; both fit "under `openspec/trains/<n>/`". |

## Risks / Trade-offs

| Risk | P | I | Mitigation |
| --- | --- | --- | --- |
| A record over the pull request body's limit blocks a green train | LOW | HIGH | D-9 bounds the failing-test text at 40,000 characters (ADR [train-failure-record] decision 5); T-9 asserts the bound and the line it writes; the tails stay at 80 lines each, as before this change |
| `delivery-train-depart.test.mjs` grows past the 180 s CONTRIBUTING sets | MEDIUM | MEDIUM | the new scenarios use one or two changes and shell suites; T-12 alone runs a nested runner; task 5.3 reads the file's time from the evidence gate and, past 160 s, splits the new section into `delivery-train-report.test.mjs` with the map edit and a run of `test-tmp.test.mjs` by name |
| Node's reporter events differ by version (`cause`, `failureType`) | LOW | MEDIUM | T-6 runs the reporter on the installed Node; D-3 falls back to `String(value)` and the TAP file holds the raw text anyway |
| A nested runner in T-12 leaves files or a long socket path | MEDIUM | LOW | a short `devkit-b-` TMPDIR from `tmpFolder`, as `test-suite.test.mjs` does; the leftover check of the outer run catches a leak |
| A report path that escapes the folder copies another file into the repository | LOW | HIGH | D-1 refuses absolute paths, `..` segments and non-regular files; T-17 |
| The siblings' landed code differs from the shapes the coordinator fixed | MEDIUM | MEDIUM | phases 3 and 4 start only after both land on `main`; task 3.1 merges the base, records the landed shapes in `proof/sibling-shape.md`, and edits the plan files in the same commit when a name moved |
| `train-draft-boarding` changes `departTrain` or `writeTrainRecord` in ways the record layout must follow (a new `why`, a new Left column) | MEDIUM | MEDIUM | the layout of D-6 is subsections after the tail, independent of the Left table's columns; phase 3 runs every existing `delivery-train` test on the merged base |
| Committed `.tap` files grow the repository | LOW | LOW | bounded by D-5; accepted by the record's Consequences |

Rollback: revert the change's commits. Records written before keep parsing (the parser is unchanged);
`.tap` files already on `main` stay as documents; a suite that keeps writing reports is harmless when
no departure sets the variable.

## Implementation plan

**Per surface.** Repository scripts: the runner's reporters, the report write and the variable's
removal (D-2, D-3). devkit-openspec hooks: the departure's report folder, reader, limits, record layout
and TAP copies at the four ends (D-1, D-4 to D-8), the reply (D-10), and in phase 4 `trainCheck`
(D-11). Docs: D-12. No frontend, no worker, no migration.

**File structure.**

- Create: `scripts/test-suite-failed.mjs`.
- Modify: `scripts/test-suite.mjs`, `scripts/test-map.json`, `plugins/openspec/hooks/train-loop.mjs`,
  `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/deliver-check.mjs` (phase 4),
  `plugins/openspec/hooks/delivery-train-fixtures.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`,
  `plugins/openspec/hooks/delivery-train-depart.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after.test.mjs`,
  `plugins/openspec/hooks/delivery-train-archives.test.mjs`, `docs/openspec-flow.md`,
  `CONTRIBUTING.md`.
- Delete: none.

**Estimate.** Optimistic 15 h, likely 21.5 h, pessimistic 32 h (the pessimistic case: a split of the
depart tests and one more round on the Node reporter events).

| Component | Hours | Type | Risk |
| --- | --- | --- | --- |
| Failed reporter and runner report (D-2, D-3), T-1 to T-6 | 5 | Core | MEDIUM |
| Report reader, limits, TAP copies and the details' text (D-1, D-5, D-9), T-17, T-19, T-20 | 3 | Core | MEDIUM |
| Record layout in `writeTrainRecord` (D-6), T-16 | 2 | Core | MEDIUM |
| Departure ends: culprit, empty, base-red, reply (D-7, D-10), T-7 to T-11, T-13, T-14 | 4 | Core | MEDIUM |
| Update (D-8), T-15 | 1.5 | Core | LOW |
| End-to-end on the real runner, T-12 | 1.5 | Testing | MEDIUM |
| `trainCheck` and its doc sentence (D-11), T-18 | 1 | Integration | LOW |
| Base merges after the siblings land, with their gates | 1.5 | Integration | MEDIUM |
| Docs and map (D-12, D-13) | 1 | Documentation | LOW |
| Gates, whole-suite runs and proof | 1 | Testing | LOW |

**Assumptions** (where the plan breaks if reality differs):

- Node's test runner emits `test:start` and `test:fail` events with `nesting`, `name` and
  `details.error` (`cause` set by `ERR_TEST_FAILURE`), and accepts several `--test-reporter` pairs
  (`scripts/test-suite.mjs` already passes two for a judged file).
- `parseTrainRecord` skips `###` and `####` headings and fenced blocks
  (`plugins/openspec/hooks/deliver-check.mjs`, `parseTrainRecord`).
- GitHub's pull request body limit is 65,536 characters (D-9).
- `scripts/test-suite.mjs` run with no `--own-files` calls no git (its one git helper,
  `trackedSuitePaths`, serves the map check of `--own-files`), so T-12's inner runner needs no git of
  its own in the train's worktree.
- The sibling `train-ci-citation-allowlist` lands `trainOwnAccepts` as a list of accepted paths that one
  entry extends, and `train-draft-boarding` keeps `writeTrainRecord`'s `## Failure of` section with its
  fenced tail first (the shapes the coordinator fixed).

**Dependencies.** ADR 0022 (the train and its record), ADR 0026 (the runner by file), ADR 0041 (the
seam; the train's real-git switch), ADR [train-failure-record] (this change's decisions), the sibling
`train-ci-citation-allowlist` (phase 4) and `train-draft-boarding` (phase 3), both landed on `main`
first, the specs `delivery-train`, `reviews-check` and `test-suite`.
