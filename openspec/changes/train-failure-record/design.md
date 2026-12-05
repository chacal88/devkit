<!-- devkit-stage design result=passed attempt=6 commit=00a80403d978007ccc795146e1d4485bf6c252e4 -->
# Design

Change: `train-failure-record` · Date: 2026-12-04, revised 2026-12-05 after the merge of `origin/main` at
`d2ca7f80` · Owner: Kaue (chacal88) · PRD / tech spec: n/a (`proposal.md`, `requirements.md`,
`decisions.md`, the spec deltas under `specs/`). The record is `docs/adr/train-failure-record.md`, cited
`ADR [train-failure-record]` (D1 to D6 below are its decisions 1 to 6).

## Context

See `proposal.md` (Why) for the motivation. This design reads the tree of this branch with `origin/main`
at `d2ca7f80` merged: trains 41, 42 and 44 landed the three siblings `train-ci-citation-allowlist`,
`train-draft-boarding` and `train-head-gate`, and this branch holds phases 1 and 2 (`63d83c55`,
`c9f01c0d`). `proof/sibling-shape.md` records the landed shapes; the ones this change builds on:

- `plugins/openspec/hooks/train-loop.mjs`, `departTrain` (as `train-draft-boarding` left it):
  - A departure whose boarded set is empty returns `{ result: 'nothing' }` with exit 1 before a train
    number, a scratch folder or a record exists. `boardedSet` skips a draft, so a departure that finds
    only drafts is this end.
  - `held` is the boarded entries `--leave` names (`why: 'held'`, the owner's reason as `detail`,
    `failure: null`); `kept` is the others; `left` starts as `[...held]`.
  - The closure `emptied()` is the one writer of `emptyRecordFile` (`<git common dir>/devkit-trains/<n>.md`).
    It is reached in two places: at once when `kept.length === 0` (every boarded one is held: no
    worktree is built and no suite runs), and in the loop when the run list empties (every kept one
    left for a conflict at the join or red). Its reply is `train-empty`, plus `train-held-stay` when
    something is held.
  - `test(b, list, label)` calls `runSuite(b.wt, ctx.suite, env)` with no report folder, pushes the
    Runs row and answers `runSuite`'s result; `findCulprit(list.length, probe, r.output)` gets no
    `redRun`; the base's own run calls `runSuite` directly and pushes its row `{ changes: base, head:
    baseSha }`. On `base-red` it drops the worktree and returns `{ n, result: 'base-red', boarded: [],
    left: [], runs, reply: train-base-red { base } }` with exit 2 and writes no record.
  - The passed end writes `openspec/trains/<n>.md` in the scratch worktree, `git add -- <record>`,
    commits `chore(train): record train <n>`, cuts `train/<n>` and adds the worktree
    `.claude/worktrees/train-<n>`. The `finally` prunes worktrees and removes the scratch folder.
  - `build` wraps `joinHead` of the new `plugins/openspec/hooks/train-head.mjs`.
- `updateTrain` (`depart --update`): parses the record at the train's worktree, runs `release-merge.mjs
  --base`, returns `current` when the head did not move, else runs `runSuite(wt, ctx.suite, env)` once,
  rewrites the record from the parsed object plus `readRuns(text)`, `git add -- <record>`, commits
  `chore(train): record train <n> after merging <base>`; a red run then ends blocked with the tail in
  the error and nothing of the failure in the record.
- `writeTrainRecord(record)`, `leftOf` and the phase 2 helpers (`readReport`, `keepDetails`,
  `copyTaps`, `renderDetails`, `readFailureDetails`, `findCulprit(m, probe, redOutput, redRun = null)`
  answering `{ index, output, run }`, `runSuite(worktree, suite, env, reportDir = null)`) are as
  D-1, D-5, D-6 and D-9 say. `writeTrainRecord` always writes the `## Boarded` heading with its header
  and separator rows, writes `## Left` and `## Runs` only for a non-empty list, and one `## Failure of
  \`<id>\`` section per left entry with a `failure`. A held entry has `failure: null` and gets none.
- `plugins/openspec/hooks/deliver-check.mjs`:
  - `parseTrainRecord` accepts the left reason `held`. It skips `###` and `####` headings and every
    fenced block after the first under `## Failure of \`<id>\``.
  - `trainOwnAccepts(root, { record, releaseFile, changes })` answers six items in order, each
    `{ id, says, accepts(path, before, after) }`: `release-file` ("release files"), `ci-pin` ("the CI
    pin"), `roadmap` ("the roadmap files"), `record` (`says` is `record`, the path
    `openspec/trains/<n>.md`), `release-edit` (`says: null`, `releaseOnlyEdit`) and `join-citations`
    ("the citations of an ADR numbered at the join", `joinCitationEdit`).
  - `trainCheck(root, n, env, facts, parts)` fails at once on a missing record (`<file> is missing
    (the departure writes it: /devkit train)`), and builds its refusal list from the items' `says`
    (the non-null ones, all but the last joined with ", ", then " and "): `<sha7> (<subject>) changes
    <paths>: the train's own commits change only <list>`. `trainCommitOutside` reads a merge commit
    against Git's own merge of its two parents, so the files a merge of the base brings are not
    judged.
  - `trainHeadRow(text, command)` reads the rows of the `Gates` sections of `evidence.md` whose first
    cell starts with `train head` and that name the command in backticks.
- `plugins/openspec/hooks/release-merge.mjs`: the numbering of the step and of the join rewrites the
  citations of the numbered records, and of the records the change cites that the target numbered, in
  every tracked file `git grep -I` finds under `CITATION_PATHSPEC` (`.`, minus `openspec/changes/`,
  minus any name matching `*.test.*` or `*-fixtures.*` and any folder named `test` or `tests`).
- `scripts/test-suite.mjs` and `scripts/test-suite-failed.mjs`: phase 1 of this change (D-2, D-3).
- `openspec/config.yaml`: the train's command is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs &&
  python3 scripts/check.py` (ADR 0041 decision 4), and `devkit.delivery.train_head` is
  `"node scripts/test-suite.mjs --own-files"` (ADR 0046). The train's pull request body is the record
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
- No change to the result of any run, to the bisection, to the boarding, to the held entries' rows or
  to the parser's answer for a record written before this change.

**Non-Goals:**

- Parsing any runner's output in the departure (ADR [train-failure-record], Alternatives).
- Changing `parseTrainRecord`: the record's new parts are subsections and fenced blocks the parser
  already skips, so `failure` stays the tail and `devkit-reviews` reads a record as before.
- Changing the brief of `rejoin-train` or the A2 stop of an archive: both keep quoting the record's
  `failure` (the tail).
- Reports from `python3 scripts/check.py` or any other part of a command.
- Changing what `release-merge.mjs` rewrites (D-15 reads it and states the result).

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

### D-2 devkit's runner writes the report when asked (ADR [train-failure-record] D2; phase 1, done)

`scripts/test-suite.mjs`, when `process.env.DEVKIT_TRAIN_REPORT_DIR` is a non-empty value at the start
of `main` (`report = { dir, name: 'test-suite-<pid>', error: null }`):

1. `runFile` names each reporter's destination once more than one reporter runs: the reporter of
   `--reporter=` gets `--test-reporter-destination=stdout`, then come, for a judged file,
   `scripts/test-suite-ran.mjs` into `<runRoot>/<NN>.ran`, and, with the variable set,
   `--test-reporter=tap --test-reporter-destination=<runRoot>/<NN>.tap` and
   `--test-reporter=<URL of scripts/test-suite-failed.mjs> --test-reporter-destination=<runRoot>/<NN>.failed`.
   `<NN>` is the file's place padded to two digits; the file's TMPDIR is `<runRoot>/<NN>`, so the three
   outputs sit beside it and the leftover check does not see them. A lone reporter keeps no
   destination, as before this change (Node refuses a run whose reporters and destinations differ in
   count).
2. `runFile` deletes `DEVKIT_TRAIN_REPORT_DIR` from every child's environment, with or without the
   folder set (a line beside the `USER_SETTING_VARIABLES` loop; the variable is no user setting, so it
   joins no list).
3. When a file ends with a status other than `pass`, `fileReport` reads `<NN>.failed` (one JSON line
   per failing test, D-3) into `failed` and copies `<NN>.tap` to `<report dir>/test-suite-<pid>/<NN>.tap`
   (the folder `test-suite-<pid>` made, not recursively, at the first copy), keeping that relative
   path as `tap`. A `LEFT` file adds `{ name: null, error: 'left in its TMPDIR: <the names, as the
   summary line gives them>' }`; any other file with no failing test line gets `{ name: null, error:
   <the last 20 lines of the file's combined output> }`. A missing `.failed` or `.tap` (the child never
   started) is read as empty and copies nothing; a line of `.failed` that is not JSON, or whose value is
   not an object with a text `name` and a text `error` (a last line cut by a killed child), is skipped.
4. After the summary, when the run was not interrupted, `writeReport` writes
   `<report dir>/test-suite-<pid>.json` (D-1's shape, `tests` and `taps` sorted by file); a green run
   writes `{ "version": 1, "tests": [], "taps": [] }`. An interrupted run (exit 130 or 143) and a usage
   error (exit 2) write no report. A run with `--own-files` that selected no test file writes the empty
   report too. The ends before any file runs (refused test-file imports, a refused test map, no test
   file: exit 1) write no report; the departure then keeps the tail alone (D-1).
5. Without the variable nothing of this runs: the arguments, the output and the exit code are those of
   before this change.

The runner does not create the report folder; when it is missing or not writable the write fails, the
runner prints one line `report: <the error>` on stderr and keeps its exit code (the report never
changes the result).

### D-3 The failing tests' reporter: `scripts/test-suite-failed.mjs` (phase 1, done)

A reporter module beside `scripts/test-suite-ran.mjs`, importing nothing, the default export an async
generator over the events. It keeps the names of the open tests by nesting from `test:start` events
(`names[data.nesting] = data.name`) and, for each `test:fail` event, yields one JSON line
`{ name, error }` where:

- the event is skipped when it is the runner's own wrapper of the file (a crash at load, a bad exit):
  `data.nesting === 0` and `<process.cwd()>/<data.name>` equals `data.file` (Node sends the relative
  path as the name and the absolute one as `file`; a reporter gets no file argument, so the two are
  related here), when `data.details.error.failureType` is `subtestsFailed` (a parent that failed
  only because a subtest did), and when `data.todo` is set (a failing todo test is no failing test;
  phase 6, review round 1);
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

A held entry and an entry that left for a conflict have no run, so they own no details, no failure
section and no TAP file, at every end.

A kept TAP file is named `<prefix>__<flat>.tap`, `<flat>` being the test file's path with each `/` made
`.` and each character outside `[A-Za-z0-9._-]` made `_`
(`plugins/x/hooks/x.test.mjs` from `beta` gives `change-beta__plugins.x.hooks.x.test.mjs.tap`).

**The name's limit and its uniqueness (phase 6, review round 1).** A file system refuses a name past
255 bytes, and two paths can flatten alike (`a/b.test.mjs` and `a.b.test.mjs`). The constant
`TAP_NAME_BYTES = 200` of `train-loop.mjs` bounds a name's length, measured in UTF-8 bytes
(`Buffer.byteLength`), and `tapName(prefix, file, taken)` answers, for the report's test file path
`file`:

- the plain name `<prefix>__<flat>.tap` when it is at most 200 bytes and not taken;
- else the hashed name `<head>-<hash>.tap`: `<hash>` the first 8 hex digits (lower case) of the
  SHA-256 of `file` (UTF-8), `<head>` the longest run of whole characters from the start of
  `<prefix>__<flat>` that takes at most 187 bytes (200 less the 13 bytes of `-<hash>.tap`). A hashed
  name is at most 200 bytes; one given for a taken plain name of at most 187 bytes before `.tap`
  keeps `<prefix>__<flat>` whole (`change-beta__a.b.test.mjs-<hash>.tap`).

A name is taken when an entry of that name exists in `dir` (`existsSync`) when the file's turn comes;
a taken name is never written. `copyTaps` names and copies the files one after the other in the sorted
order of `taps` (file order, D-1), so an earlier file of the same call holds its name by then: of two
paths that flatten alike the first in that order keeps the plain name (`a.b.test.mjs` before
`a/b.test.mjs`) and the second is hashed, and a file an earlier departure or update left in the folder
is never overwritten. A hashed name that
is taken too (8 hex digits of two paths' SHA-256 equal) makes that file not kept, as a copy error does.

**A copy error is the file's alone (phase 6).** `copyTaps` copies each file on its own: the
`mkdirSync(dir, { recursive: true })` and the copy (`copyTail`) of one file run in a `try`. An error (a
source gone, a `dir` whose path is a regular file, a full disk) answers that file `{ file, shown: null,
cut: null }`, removes a regular file the failed copy made at its name (`rmSync`, `force`; the name was
not there before, being untaken), and the next file is copied. No read or write error of a TAP copy
leaves `copyTaps`, so a departure (every end) and `depart --update` go on as they would with that file
not kept, and the record names it (D-6). A `dir` that did not exist when the call began and holds no
copied file when it ends (every copy of the call failed) is removed by the call (`rmSync`, recursive,
`force`), so an end that keeps no TAP file leaves no folder of its number, as D-4's ends and the
emptied train's requirement say; a `dir` that existed before the call is left as it was, the TAP files
it held included. A test makes the error without file permissions, which root
ignores: a `from` path that no longer exists, or a `dir` path held by a regular file (a change or the
base commits a file at `openspec/trains/<n>`).

Where the files go:

- A departing train: `openspec/trains/<n>/` in the train's scratch worktree, added with the record in
  the record's one commit: `git add -- openspec/trains/<n>.md` as today, then, only when the folder
  exists, `git add -f -- openspec/trains/<n>`, so a project's ignore rules (a `*.tap` line) cannot drop
  a file the record names.
- The ends that commit nothing: `<git common dir>/devkit-trains/<n>/`, beside `emptyRecordFile`. These
  ends are the two calls of `emptied()` (every boarded one held; the run list emptied) and `base-red`.
  Each of them first removes that folder (`rmSync(dir, { recursive: true, force: true })`), whether or
  not it has a TAP file to copy, and creates it (`copyTaps`, recursive `mkdirSync`) only before its first
  copy. So the folder holds this departure's files only, and an end that keeps no TAP file leaves no
  folder of its number, even when an earlier departure of the same number left one. A train emptied by
  held entries only, or by held entries and conflicts only, ran no suite: it removes a stale folder of
  its number and creates none. A departure that ends `nothing` (no boarded pull request, drafts only
  included) reaches none of these ends: it takes no number and touches nothing under
  `<git common dir>/devkit-trains/`.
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

**The two name lists (phase 6, review round 1).** The constant `NAMES_LIST_CHARS = 4000` of
`train-loop.mjs` bounds each of the two lists that name items one by one, per owner, through one helper
`namesWithin(items, joiner)`:

- the names of `- TAP files not kept (limit 20): ...` (each `spanFor(oneLine(file))`, joined by `, `);
- the lines of `### Reports not read` (each `- <spanFor(oneLine(name))>: <why>`, joined by a newline).

What is measured: the length (JavaScript `String.length`, UTF-16 code units) of the list's written items
joined by their joiner; the label `- TAP files not kept (limit 20): `, the heading and the count text
are not measured. Items are taken in order, whole, while the joined text with the next item stays at
most 4,000: under 4,000 and at exactly 4,000 every item is named; the first item that would take it
past 4,000 is not named, nor is any after it, and the rest are counted. The TAP list then goes on
`, and <k> more (the list's limit of 4000 characters)`, or, when no name fits, reads `- TAP files not
kept (limit 20): <k> more (the list's limit of 4000 characters)`; the reports get a last line `- <k> more
reports not read (the list's limit of 4000 characters)`. A list within the bound is written as before.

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
  the path the record prints, from `shownAs`; `cut` the bytes left out, `0` for none), a file it could
  not copy answered `{ file, shown: null, cut: null }` (D-4, phase 6).
- `renderDetails(details, budget)` answers the markdown of the four subsections below and spends D-9's
  `budget` (`{ left: 40000 }`, one per record) on the test blocks it writes. It answers the empty text
  when no subsection has an item.
- `detailsOf(run, dir, prefix, shownAs)` (phase 3): `null` when `run` is absent or `run.report` is
  `null`, else `{ bounded, taps: copyTaps(bounded, dir, prefix, shownAs), label: run.label, head:
  run.head }` with `bounded = keepDetails(run.report)`.

For an owner with kept details, `writeTrainRecord` (phase 3) writes `renderDetails`'s text after the
owner's existing fenced tail (the first block of the section stays the tail, so `parseTrainRecord`'s
`failure` is unchanged). The tail's fence (`fenceFor`) is sized on the tail with each line's leading
blanks removed, as a test block's fence is (`namedWithin`): the record's fence reader (`fencedLines`,
unchanged) reads an indented fence line as a fence, so a tail line of blanks and three backticks can
neither close the tail's block early nor leave the record unreadable. This holds for every failure section's tail:
a left entry's, the base run's and a red update's (phase 6, review round 1):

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
  - `### TAP files` only when `copyTaps` answered at least one entry: a copied file as
    `- <spanFor(shown)>` (with its cut note), a file not copied as `- <spanFor(oneLine(file))> (not
    kept: the copy failed)` (phase 6).
  - `### Left out` only when a limit of D-5 or D-9 left something out.
  - `### Reports not read` only when `unread` has an entry; one line per entry,
    `- <name>: <why>`, the name as `spanFor(<name with each character below U+0020 and U+007F
    written as ?>)` and `why` the fixed text of D-1, within D-5's 4,000-character list bound.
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

### D-7 The departure's flow (`departTrain`; phase 3)

The edits follow the landed `departTrain` (Context). Nothing before the boarded set changes: the
`nothing` end (drafts only included), the `--leave` refusals, the `held` and `kept` split and `left`
starting as `[...held]` stay as they are.

- `reportDir()`, a closure: makes and answers `join(scratch, \`report-${runs.length + 1}\`)`, the folder
  of the run about to be pushed (so `k` is the run's row in the Runs table). It lives under the
  scratch folder the `finally` removes.
- `test(b, list, label)` calls `runSuite(b.wt, ctx.suite, env, reportDir())`, pushes the Runs row as
  today and answers the run of D-6: `{ ok, output, report, label, head }`, `head` being the row's.
- The full train's red run is handed to the bisection: `findCulprit(list.length, probe, r.output, r)`,
  so `found.run` is the run of the smallest red prefix (a probe's, or the full train's when no probe is
  red). Its three tests in `delivery-train-archives.test.mjs` compare `[found.index, found.output]`
  and stay as they are.
- The culprit's left entry gets `run: found.run` beside its `failure` (`found.output`, as today). A held
  entry and a conflict entry get no `run`.
- `detailed(dir, shownAs)`, a closure used by every end that writes a record with left entries:
  `left.map((l) => ({ ...l, details: detailsOf(l.run, dir, \`${l.kind}-${l.id}\`, shownAs) }))`;
  `detailsOf` answers `null` for an entry with no `run`, so held and conflict entries copy nothing.
  The record gets `detailed(...).map(leftOf)`; `leftOf` copies `details` and `kept` (D-6) and never
  `run`. The output's `left` stays `left.map(outLeftFailed)` (or `outLeft` at the passed end), as
  landed.
- `outside()` names `<git common dir>/devkit-trains/<n>` (`emptyRecordFile(root, env, n)` without its
  `.md`); `clearOutside()` removes it (`rmSync`, recursive, `force`).
- `emptied()`, both calls: `clearOutside()`, then the record written with `left: detailed(outside(),
  outside()).map(leftOf)` (a TAP file is named by its absolute path there, D-6); the rest of the end
  (the `mkdirSync` of the record's folder, the result `empty`, the output and the reply with
  `train-held-stay`) is unchanged. When every boarded one is held, `emptied()` is reached before any
  worktree or run: `left` holds held entries only, so the folder is removed and not created. When the
  run list empties after conflicts only, the same holds. When it empties after red leavers, each red
  leaver's TAP files are copied there.
- The base's own run: `runSuite(bare.wt, ctx.suite, env, reportDir())`, its Runs row as today, and the
  run `{ ...check, label: base, head: baseSha }`. On `base-red`, after the worktree is dropped:
  `clearOutside()`, then `writeTrainRecord({ n, base, result: 'base-red', baseSha, suite: ctx.suite,
  ranAt: baseSha, boarded: [], left: [], runs, runFailures: [{ title: \`Failure of the base
  \`${base}\`\`, tail: check.output, details: detailsOf(baseRun, outside(), 'base', outside()) }] })` is
  written to `emptyRecordFile(root, env, n)` (its folder made as `emptied()` makes it), and the end
  returns `result(2, { n, result: 'base-red', record: <file>, boarded: [], left: [], runs: runs.length,
  reply: ctx.say('train-base-red', { base, where: <file> }) })`.
- What the `base-red` record lists, decided here from the landed code and ADR [train-failure-record]
  decision 4 ("no change is taken off at `base-red`"): no left entry. Not a held one, not one that left
  for a conflict at a join, and not one taken off red earlier in the same departure: the record has no
  `## Left` section (`writeTrainRecord` writes none for `left: []`) and no `## Failure of \`<id>\``
  section, and no TAP file of an earlier red run is copied (its `run` is never passed to
  `detailsOf`). The Runs table still lists every run of the departure, the earlier red runs included,
  so what ran stays visible; the `## Boarded` section holds its header and separator rows and no data
  row. The output's `left` stays `[]`, as landed, and the reply is `train-base-red` alone (no
  `train-held-stay`: no train departed, so every boarded pull request, a held one included, is still
  boarded for the next departure).
- The passed end: `const dir = join(b.wt, 'openspec', 'trains', String(n))`; the record gets `left:
  detailed(dir, \`openspec/trains/${n}\`).map(leftOf)`; after `git add -- openspec/trains/<n>.md`, when
  `existsSync(dir)`, `git add -f -- openspec/trains/<n>`; then the one commit as today.
- Every copy happens inside the `try`, before the `finally` removes the scratch folder that holds the
  report folders.

### D-8 The update (`updateTrain`; phase 3)

The update makes a scratch folder (`mkdtempSync(join(ctx.tmp, 'devkit-train-report-'))`, removed in a
`finally` around everything after it), makes in it the run's report folder `report-<k>`, `k` being the
run's row in the new Runs table (`readRuns(text).length + 1`), and runs `runSuite(wt, ctx.suite, env,
<that folder>)`. The run is `{ ...r, label: idsOf(record.boarded), head: ranAt }`. From the record text it read, `readFailureDetails(text)` gives `byId` and `runs`.

The rewritten record is `writeTrainRecord({ ...record, left, runFailures, baseSha, ranAt, result, runs })`
with:

- `left`: `record.left` (the parser's, held rows included) with `kept: byId[l.id] ?? null` for each
  entry, so a red leaver's details written by its departure are written back verbatim and a held row
  is written back as it was (no failure section, as before);
- `runFailures`: the raw `runs` sections, then, when the run is red, `{ title: \`Failure of run ${k}
  after merging \`${base}\`\`, tail: r.output, details: detailsOf(run, join(wt, 'openspec', 'trains',
  String(n)), \`run-${k}\`, \`openspec/trains/${n}\`) }`.

The TAP files go to that folder and are added in the one record commit (`git add -- <record>`, then `git
add -f -- openspec/trains/<n>` when the folder exists). The files already in the folder stay. A green
update writes the kept parts the same way and no new section. The blocked error text is unchanged (the
test `delivery-train P9 depart --update: a suite that fails after the base merged ...` in
`delivery-train-after.test.mjs` asserts `/after merging main/` and the tail), and the `current` end
(nothing merged) runs no suite and writes nothing, as landed.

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
  and are always written; the two name lists are bounded on their own (D-5, 4,000 characters each).
  The kept run sections of earlier runs (`runFailures` raw text) spend the budget like a kept left
  entry's text (T-54). Kept raw text is never cut: a rewrite (D-8) that finds it at or past the bound
  names no new test and counts them all. T-41 proves it through `depart --update`.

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

`trainOwnAccepts(root, { record, releaseFile, changes })` keeps its signature and gains one item,
immediately after `record`, derived from `record`:

```js
const folder = record.replace(/\.md$/, '/'); // openspec/trains/<n>/
{ id: 'record-folder', says: `its folder ${folder}`, accepts: (path) => path.startsWith(folder) },
```

The list is then seven items: `release-file`, `ci-pin`, `roadmap`, `record`, `record-folder`,
`release-edit`, `join-citations`. `trainCheck`'s refusal is built from the `says` as landed, so it reads
`... the train's own commits change only release files, the CI pin, the roadmap files,
openspec/trains/<n>.md, its folder openspec/trains/<n>/ and the citations of an ADR numbered at the
join`; no code of `trainCheck` changes. The landed scenario "The refusal says what the train's own
commits may change" of "The train's citation rewrites are judged line by line"
(`openspec/specs/reviews-check/spec.md`) quotes that line for train 2, so `specs/reviews-check/spec.md`
holds a MODIFIED block of that requirement, copied whole as it stands at `d2ca7f80`, its scenario's
THEN reading `... the roadmap files, openspec/trains/2.md, its folder openspec/trains/2/ and the
citations of an ADR numbered at the join`; no other line of it changes. The record stays required (`raw === null` fails before any
path is judged) and staleness is unchanged (the folder is under `openspec/`).

**The write steps that put files where the folder rule judges.** Every path a train commit changes
that no item before `record-folder` accepts is judged by it; these are the steps that write such
paths, each with its test:

| Step | Commit | Paths | Judged by | Test |
| --- | --- | --- | --- | --- |
| W1 the departure's record (D-4, D-7) | `chore(train): record train <n>` | `openspec/trains/<n>.md`, `openspec/trains/<n>/<kind>-<id>__<flat>.tap` | `record`, `record-folder` | T-18a |
| W2 a red update (D-8) | `chore(train): record train <n> after merging <base>` | `openspec/trains/<n>.md`, `openspec/trains/<n>/run-<k>__<flat>.tap` | `record`, `record-folder` | T-18f |
| W3 the update's merge of the base (`release-merge.mjs --base`) | a merge commit | an earlier train's `openspec/trains/<m>.md` and `openspec/trains/<m>/` the base brings | not judged: a merge is read against Git's own merge of its parents, which holds them | T-18g |
| W4 a later join's citation rewrite (D-15) | `chore(train): join ...` | an earlier train's `openspec/trains/<m>/<file>.tap` | `release-edit`, `join-citations`; not `record-folder` | T-29a, T-29b |

The ends that commit nothing (D-4) write under `<git common dir>/devkit-trains/`, outside every
checkout, so no commit carries them.

**What the folder rule refuses** (each with its test; the path matches no item, so the commit fails
naming its short sha, its subject and the path):

| Path on `train/<n>` | Why it is not the folder | Test |
| --- | --- | --- |
| `openspec/trains/<n-1>/<file>.tap` | another number's folder | T-18b, T-26 |
| `openspec/trains/<n>x/<file>.tap` | a folder whose name only starts with the number | T-18c, T-26 |
| `openspec/trains/<n>0/<file>.tap` | a longer number | T-26 |
| `openspec/trains/<n>.md.bak` | a sibling of the record under another name | T-18d, T-26 |
| `openspec/trains/<n>` (a file) | the folder's name as a file | T-26 |
| `x/openspec/trains/<n>/<file>.tap` | the folder's path under another folder | T-26 |

A file in a subfolder of `openspec/trains/<n>/` passes (T-26): the requirement covers every file under
the folder, and the departure writes no subfolder.

**Tests that assert the list or the message** (grep of `trainOwnAccepts`, `own commits change only`,
`commits change only` and `the citations of an ADR numbered at the join` over `plugins/**/*.test.mjs`
and `*-fixtures.mjs` on the merged tree): two, both in `delivery-train-after.test.mjs`; D-14 names them
(T-27, T-28). `joinItem` in the same file finds its item by id and `refusedFor` matches up to the
path, so neither changes. No other test, document or agent file quotes the list.

**`docs/openspec-flow.md`, the CI section.** The landed sentence reads "when a commit of the train that
no boarded head holds changes a path other than release files, the CI pin, `openspec/roadmap.md` and
the record, beyond the numbering a join writes ...". Phase 4 keeps every landed word and inserts,
right after "and the record", a space and these words:

> (with its folder `openspec/trains/<n>/` of the same number, which the refusal names right after the
> record: every file under that folder passes, while another number's folder, a folder such as
> `openspec/trains/<n>x/` and a file such as `openspec/trains/<n>.md.bak` do not)

The regexes of `delivery-train docs: the documents follow` (`delivery-train-after.test.mjs`) keep
matching: `/release files, the CI pin, \`openspec\/roadmap\.md\` and the record/` matches the landed
words before the insertion, and the line rule, the earlier record, the renamed record, the boarded
entries and the train parts sentences are not touched. T-34 pins the inserted words.

### D-12 Documents

- `docs/openspec-flow.md`, "The delivery train" (phase 3), with no `**` added inside a paragraph (the
  docs test slices "A red train." up to the next `**`):
  - "The departure.": the sentence of the red update ("a suite that fails then is recorded as failed and
    ends blocked naming the base's merge") goes on: its record holds a `## Failure of run <k> after
    merging <base>` section with the run's tail and failing tests, their TAP files are committed in
    `openspec/trains/<n>/` in the same commit, and every failure section the record held is kept.
  - "The record.": after "holding the last 80 lines of the failing run", the failing tests (file, name,
    error) of that run when its suite wrote a report, and each failing file's TAP kept in
    `openspec/trains/<n>/`, committed with the record and named in it.
  - "A red train.": every suite run of a departure or an update gets a new empty folder named in
    `DEVKIT_TRAIN_REPORT_DIR`; a suite may write a version 1 report there (devkit's runner
    `scripts/test-suite.mjs` does); a report never changes a run's result, and a run with none, or with
    one the departure cannot read (named in the record with its reason), keeps the tail alone; the
    limits (20 lines of error per test, 50 tests named, 256 KB per TAP file with its end kept, 20 TAP
    files, 40,000 characters of failing-test text per record), each saying what it left out. The
    emptied train's TAP files are in `<git common dir>/devkit-trains/<n>/`, a folder each end that
    commits nothing removes first and makes only for a TAP file it keeps, so a train emptied by held
    entries alone leaves none. The `base-red` sentence goes on: its record, with `result=base-red`, the
    base run's tail and failing tests and no left entry, not even a held one, is written at
    `<git common dir>/devkit-trains/<n>.md` with the base run's TAP files beside it, and the reply
    names it.
  - The regexes of `delivery-train docs: the documents follow` keep matching (the subsection keeps
    `openspec/trains/<n>.md`, `<git common dir>/devkit-trains/<n>.md`, `bisect`, `left`, `held` in "A
    red train." and the departure's draft and held sentences). T-33 pins the new words.
- `docs/openspec-flow.md`, the CI section (phase 4): D-11.
- `CONTRIBUTING.md`, the suite's environment paragraph (phase 1, done): the runner also removes
  `DEVKIT_TRAIN_REPORT_DIR` from each file and, when it is set, writes the report of D-1 with each
  failing file's TAP. The measured-time sentences are not touched (the test `suite-speed AC-8 CLAUDE.md
  and CONTRIBUTING.md state the measured time` reads them).
- Phase 6 (task 6.7), the record and the docs that state the limits and the TAP rules, every landed
  word kept:
  - `docs/adr/train-failure-record.md`, decision 3 gains, after its last sentence: "A TAP file that
    cannot be copied is named in the record as not kept, and neither the departure nor the update
    stops for it."; decision 5 gains, before "The limits are constants of the departure, not
    settings.": "The TAP files not kept and the reports not read are named up to 4,000 characters per
    list and owner, the rest counted, and a kept TAP file's name takes at most 200 bytes and is unique,
    cut and ended with 8 hex digits of its path's SHA-256 when needed."
  - `docs/openspec-flow.md`, "A red train.", after "and past each limit it says what was left out.":
    "The TAP files not kept and the reports not read are named up to 4,000 characters per list, the
    rest counted; a kept TAP file's name takes at most 200 bytes and is unique, and a TAP file that
    cannot be copied is named as not kept without stopping the departure or the update."
  - `design.md` D-4, D-5 and D-6, `release.md` and `proposal.md` say the same (this revision).
- `scripts/test-suite.mjs`'s header comment: one line for the report (phase 1, done).
- `CLAUDE.md` is the owner's file; this change does not edit it.
- `openspec/config.yaml`: not edited. Its `ADRs:` list stays as the base holds it, and no number is
  written for ADR [train-failure-record]: the delivery numbers it at the merge (`release.md`, ADR 0034).

### D-13 The test map (`scripts/test-map.json`)

- Done in phase 1: the key `scripts/test-suite-failed.mjs`:
  `["plugins/openspec/hooks/delivery-train-depart.test.mjs", "plugins/openspec/hooks/test-suite.test.mjs"]`.
  The merge of `d2ca7f80` kept both sides of the map (the union); this branch's diff over the base is
  that key alone.
- Phase 3 (task 3.9): `scripts/test-suite-ran.mjs` gains `plugins/openspec/hooks/delivery-train-depart.test.mjs`
  (T-12 copies it into its project).
- On the merged map, `train-loop.mjs` selects `delivery-train-after`, `-archives`, `-depart`, `-next`,
  `git-seam` and `train-head` tests (its `direct` list all but `git-seam`); `deliver-check.mjs`,
  `change-loop.mjs`, `delivery-train-fixtures.mjs`, `scripts/test-suite.mjs`, `docs/openspec-flow.md`
  and `CONTRIBUTING.md` have keys; none changes. The hub lists `test-map-hub-links` pins
  (`KEPT_HUB_READERS`) are untouched.
- No test file is added, moved or removed, so no `scanners` or `slow` entry changes and
  `test-tmp.test.mjs` needs no run by name (a split of task 5.6 would need it, task 5.7).

### D-14 The tests

Test first: each new test of phases 3 and 4 is written before the code of its task and run on the code
before it; that run is the implementer's working order, not a recorded proof. The one recorded red
proof of every test of the table below, new or changed, is its mutation row in `proof/mutations.md`. A
test that pins landed behaviour (T-18g, T-29a, T-29c) passes on the code before its task. The sixteen
tests of phases 1 and 2 (T-1 to T-6, T-17, T-19, T-20, T-21 and T-35 to T-40) have no recorded red run
before their code (T-1 is green on the code before the report by design: it holds the "without the
variable" half of AC-9); their red proof is the mutation of task 5.5. Names start with `train-failure-record AC-<n>` or `train-failure-record D-<n>`,
then a label ending in a colon where one AC has several tests, so each test is its own name pattern.
Every scenario of a departure runs on real git, as today: `delivery-train-depart.test.mjs` installs no
fake git, and the departure and CI tests of `delivery-train-after.test.mjs`, a file that calls
`fakeGitFile()`, start with `realGit(t)`. The helper tests in `delivery-train-archives.test.mjs` and the
pure tests T-26, T-27, T-33 and T-34 run no git.

**Proof rules of this round.** One test per guard and per label, with its negatives: each limit, each
end, each write step and each refused path has its own test (no test asserts two guards). Every variant
an acceptance criterion or a scenario names has its own test before review round 1. Each test of the
table, new or changed, is proved by mutation: the implementer makes the one edit the test's guard names
(the table's last column, `<file>#<function>: <edit>`, the file under `scripts/` for the runner and its
reporter, under `plugins/openspec/hooks/` for the others, `docs/openspec-flow.md` for the page), runs
that test alone by its name pattern and its file (`node scripts/test-suite.mjs
--test-name-pattern="<pattern>" <test file>`) and sees it fail, then undoes it and sees it pass. The edit is
applied and undone without destructive git: the file is first copied to the session's scratch folder
(`cp <file> <scratch>/<name>.orig`), edited in place, and copied back after the failing run
(`cp <scratch>/<name>.orig <file>`), never with `git checkout`, `git restore`, `git stash` or
`git reset`; `git status --short` then shows the file as before the edit; `proof/mutations.md` gets one row per row of
this table, new and changed, 80 rows (the sixteen of phases 1 and 2 in task 5.5; the 44 of phases 3
and 4 in their tasks, 30 in tasks 3.3 to 3.11 and 14 in tasks 4.2 to 4.6, T-14, T-27 and T-28
included; the 20 of phase 6 in tasks 6.1 to 6.6): the test's name, the file and function edited, the edit in one line, the failing run's
`suite:` line and the passing run's `suite:` line. No mutation is committed. Where a mutation run's
output goes: the runner prints to the tool's output only (the implementer copies the two `suite:`
lines into the row); `DEVKIT_TRAIN_REPORT_DIR` is not set, so the runner writes no report; every
fixture project, train worktree and `devkit-trains/` folder a test makes lives under the run's
per-file TMPDIR, which the runner removes. One edit writes into the tree: T-1's makes the outer runner
(the same edited script) write `test-suite-<pid>.json`, and `test-suite-<pid>/` with the failing file's
TAP, into the worktree root; right after T-1's failing run, before the copy back, the implementer
removes those two names (`rm -r -- test-suite-<pid>.json test-suite-<pid>`, the pid read from
`git status --short`), so the tree holds no untracked file outside `openspec/`. Each test file a phase touches is also run
alone (`node scripts/test-suite.mjs <file>`) before the phase gate, its output in
`proof/alone-<phase>-<file name>.txt`.

| Id | File | Test | AC | New or changed | Mutation |
| --- | --- | --- | --- | --- | --- |
| T-1 | `test-suite.test.mjs` | `train-failure-record AC-9 without DEVKIT_TRAIN_REPORT_DIR the runner writes no report and runs as before` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#main`: `report` set to `{ dir: root, name: ..., error: null }` when the variable is unset (the tree's copy writes a report; the outer run's two files in the worktree root are removed, as stated above) |
| T-2 | `test-suite.test.mjs` | `train-failure-record AC-9 a failing test is reported with its file, full name and error, and only its file's TAP is kept` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#runFile`: `fileReport` called for every status, `pass` included |
| T-35 | `test-suite.test.mjs` | `train-failure-record AC-9 D-2 with the folder set, a whole-suite run's file keeps its own reporter on stdout beside the two report reporters` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#runFile`: the first reporter's `stdout` destination dropped for a file that is not judged (a judged file keeps it, so the outer run, whose file is judged, still runs; the tree's whole-suite run is refused by Node) |
| T-3 | `test-suite.test.mjs` | `train-failure-record AC-9 a file that throws at load or leaves a file is reported with no test name and the end of its output or its names` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#fileReport`: the `LEFT` branch pushes no entry (`if (status === 'LEFT') {}`) |
| T-36 | `test-suite.test.mjs` | `train-failure-record AC-9 a line of the failed reporter's file that is cut or is no failing test is skipped` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#failedTests`: the type check removed and every parsed value pushed as it is (`tests.push(value)`) |
| T-4 | `test-suite.test.mjs` | `train-failure-record AC-9 a green run writes an empty report and exits 0; the report never changes the exit code` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#main`: the last `writeReport` call skipped when every result passes |
| T-37 | `test-suite.test.mjs` | `train-failure-record AC-9 an interrupted run writes no report` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#main`: `if (report) writeReport(report, results)` added before the interrupted return |
| T-5 | `test-suite.test.mjs` | `train-failure-record AC-9 a test file does not see DEVKIT_TRAIN_REPORT_DIR` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite.mjs#runFile`: `delete env[REPORT_VARIABLE]` removed |
| T-6 | `test-suite.test.mjs` | `train-failure-record D-3 the failed reporter names a nested test by its parents, skips the file wrapper and a parent failed only by its subtests` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite-failed.mjs#failed`: the `subtestsFailed` skip removed |
| T-38 | `test-suite.test.mjs` | `train-failure-record D-3 the wrapper is told by relating the relative name to the absolute file; a test named like the end of the path is kept` | AC-9 | new (phase 1, task 5.5) | `scripts/test-suite-failed.mjs#isFileWrapper`: `data.file.endsWith(data.name)` instead of the full path |
| T-17 | `delivery-train-archives.test.mjs` | `train-failure-record D-1 readReport merges reports, refuses a path outside the folder and names what it did not read with its fixed reason` | AC-8 | new (phase 2, task 5.5) | `train-loop.mjs#readReportFile`: the version check removed |
| T-39 | `delivery-train-archives.test.mjs` | `train-failure-record D-1 runSuite hands the suite its report folder, only when given one, and answers the report` | AC-8 | new (phase 2, task 5.5) | `train-loop.mjs#runSuite`: `delete clean[REPORT_DIR]` removed |
| T-19 | `delivery-train-archives.test.mjs` | `train-failure-record D-5 D-9 keepDetails, copyTaps and renderDetails apply each limit, cut a large TAP at a line start and spend one record's 40000-character budget` | AC-7 | new (phase 2, task 5.5) | `train-loop.mjs#namedWithin`: `budget.left` not decreased |
| T-21 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 renderDetails writes a subsection only when it has an item` | AC-8 | new (phase 2, task 5.5) | `train-loop.mjs#renderDetails`: `### TAP files` written with no TAP file |
| T-20 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 readFailureDetails takes the raw text after each tail and every run failure section, reading headings outside fences only` | AC-5 | new (phase 2, task 5.5) | `train-loop.mjs#readFailureDetails`: headings read inside fences too (`!fenced.has(i + 1)` removed) |
| T-40 | `delivery-train-archives.test.mjs` | `train-failure-record AC-1 findCulprit keeps the run of the smallest red prefix beside its output` | AC-1 | new (phase 2, task 5.5) | `train-loop.mjs#findCulprit`: `run = r` removed from the red branch |
| T-7 | `delivery-train-depart.test.mjs` | `train-failure-record AC-1 AC-2 a red leaver's record names its failing tests and the record's commit adds their TAP files` | AC-1, AC-2 | new | `train-loop.mjs#departTrain`: the passed end's `git add -f -- openspec/trains/<n>` call removed |
| T-8 | `delivery-train-depart.test.mjs` | `train-failure-record AC-1 the named tests are those of the smallest red prefix's run` | AC-1 | new | `train-loop.mjs#departTrain`: the culprit's `run` set to the full train's run `r` instead of `found.run` |
| T-31 | `delivery-train-depart.test.mjs` | `train-failure-record AC-1 held: a held entry beside a red leaver, both in Left, a failure section and TAP files for the red one only` | AC-1, AC-2 | new | `train-loop.mjs#departTrain` (`detailed`): an entry with no `run` given the culprit's `found.run` |
| T-9a | `delivery-train-depart.test.mjs` | `train-failure-record AC-7 tests: past 50 failing tests the record names 50 and counts the rest` | AC-7 | new | `train-loop.mjs#keepDetails`: `tests` not sliced to `TESTS_NAMED` |
| T-9b | `delivery-train-depart.test.mjs` | `train-failure-record AC-7 error: an error over 20 lines keeps 20 and says how many lines were left out` | AC-7 | new | `train-loop.mjs#cutError`: returns the error whole |
| T-9c | `delivery-train-depart.test.mjs` | `train-failure-record AC-7 tap bytes: a TAP file over 256 KB is cut at a line start and the record marks it cut` | AC-7 | new | `train-loop.mjs#copyTail`: copies the whole file (the `TAP_BYTES` branch removed) |
| T-9d | `delivery-train-depart.test.mjs` | `train-failure-record AC-7 tap files: past 20 failing files 20 TAP files are kept and the rest are named` | AC-7 | new | `train-loop.mjs#keepDetails`: `taps` not sliced to `TAP_FILES` |
| T-9e | `delivery-train-depart.test.mjs` | `train-failure-record AC-7 size: two leavers past 40000 characters name tests while the text fits and count the rest per leaver` | AC-7 | new | `train-loop.mjs#writeTrainRecord`: one budget per owner instead of per record |
| T-10a | `delivery-train-depart.test.mjs` | `train-failure-record AC-8 no report: the tail only, and the train branch holds no folder` | AC-8 | new | `train-loop.mjs#departTrain`: the passed end's `git add -f -- openspec/trains/<n>` run without its `existsSync(dir)` test (Git refuses the missing folder and the departure stops) |
| T-10b | `delivery-train-depart.test.mjs` | `train-failure-record AC-8 other part: a red part after a green report keeps the tail only` | AC-8 | new | `train-loop.mjs#renderDetails`: `### Failing tests` and its count line written when `bounded.total` is 0 (the `if (bounded.total)` test removed) |
| T-10c | `delivery-train-depart.test.mjs` | `train-failure-record AC-8 unread: a report the departure cannot read is named with its reason and the result is that of no report` | AC-8 | new | `train-loop.mjs#readReportFile`: the version check removed |
| T-10d | `delivery-train-depart.test.mjs` | `train-failure-record AC-8 green: a green run whose report names a failing test counts as passed` | AC-8 | new | `train-loop.mjs#runSuite`: `ok` also needs a report with no failing test |
| T-11a | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 emptied: an emptied train keeps its leavers' TAP files beside its record, with no commit and the root status unchanged` | AC-3 | new | `train-loop.mjs#departTrain` (`emptied()`): the record's `left` not passed through `detailed` |
| T-11b | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 replaced: the next empty departure of the same number replaces the folder` | AC-3 | new | `train-loop.mjs#departTrain` (`emptied()`): `clearOutside()` removed |
| T-11c | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 none kept: an empty departure that keeps no TAP file removes the folder of its number` | AC-3 | new | `train-loop.mjs#departTrain` (`emptied()`): `clearOutside()` called only when a left entry has details |
| T-22 | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 held only: a train emptied by held entries only removes a stale folder of its number and makes none` | AC-3 | new | `train-loop.mjs#departTrain` (`emptied()`): `clearOutside()` skipped when `runs.length === 0` |
| T-23 | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 conflict only: a train emptied by a conflict only removes a stale folder of its number and makes none` | AC-3 | new | `train-loop.mjs#departTrain` (`emptied()`): `clearOutside()` skipped when `runs.length === 0` |
| T-32 | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 held and red: a train emptied by a held entry and a red leaver keeps the red one's TAP files only` | AC-3 | new | `train-loop.mjs#departTrain` (`emptied()`): `detailed` gives an entry with no `run` the last red run |
| T-30 | `delivery-train-depart.test.mjs` | `train-failure-record AC-3 drafts only: a departure that boards only drafts ends nothing and leaves devkit-trains as it was` | AC-3 | new | `train-loop.mjs#departTrain`: before the `nothing` end returns, `<git common dir>/devkit-trains/<nextNumber(ctx)>` removed (`rmSync`, recursive, `force`) |
| T-12 | `delivery-train-depart.test.mjs` | `train-failure-record AC-10 a departure on devkit's own runner names the failing test and keeps its file's TAP` | AC-10, AC-1, AC-2 | new | `train-loop.mjs#runSuite`: `if (reportDir) clean[REPORT_DIR] = reportDir` removed |
| T-13a | `delivery-train-depart.test.mjs` | `train-failure-record AC-4 report: a red base writes its record outside the checkout with its failing tests and TAP files, and the reply names it` | AC-4 | new | `train-loop.mjs#departTrain`: the `base-red` end's `writeFileSync` of the record removed (its `record` field kept) |
| T-13b | `delivery-train-depart.test.mjs` | `train-failure-record AC-4 no report: a red base with no report writes the tail only and removes a stale folder of its number` | AC-4 | new | `train-loop.mjs#departTrain`: the `base-red` end's `clearOutside()` removed |
| T-13c | `delivery-train-depart.test.mjs` | `train-failure-record AC-4 earlier entries: a red base after held, conflicted and earlier red entries lists none of them and keeps the base's TAP files only` | AC-4 | new | `train-loop.mjs#departTrain`: the `base-red` record gets `left: detailed(outside(), outside()).map(leftOf)` instead of `[]` |
| T-14 | `delivery-train-depart.test.mjs` | `delivery-train P8: a culprit first with a red base blocks, nobody leaves and nothing is created` | AC-4 | changed (D-10) | `train-loop.mjs#departTrain`: `ctx.say('train-base-red', { base })`, without `where` |
| T-16 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 the details parse away: failure is still the tail, fences and backticks in a name or an error hold, and a rewrite keeps the text` | AC-1, AC-5 | new | `train-loop.mjs#writeTrainRecord`: the details written before the tail's fenced block |
| T-15 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 a red update records its failing tests and commits their TAP, keeping the leaver's details` | AC-5 | new | `train-loop.mjs#updateTrain`: no `runFailures` entry for the red run |
| T-24 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 held: a red update of a record with a held row and a red leaver's details keeps both` | AC-5 | new | `train-loop.mjs#updateTrain`: `kept: null` instead of `byId[l.id]` |
| T-25 | `delivery-train-after.test.mjs` | `train-failure-record D-8 green: a green update keeps the record's failure details and adds no failure section` | AC-5 | new | `train-loop.mjs#updateTrain`: `kept` and the raw run sections passed only when the run is red |
| T-41 | `delivery-train-after.test.mjs` | `train-failure-record D-9 bound: a red update of a record whose kept failing-test text already reaches 40000 characters keeps it whole, names no new test and counts them all` | AC-5, AC-7 | new | `train-loop.mjs#writeTrainRecord`: the kept raw text not counted against the budget |
| T-33 | `delivery-train-after.test.mjs` | `train-failure-record D-12 the delivery train section names the report folder, the failing tests, the TAP folders, the limits and the base-red record` | AC-1 to AC-5, AC-7 | new | `docs/openspec-flow.md` ("A red train."): the words `40,000 characters of failing-test text per record` removed |
| T-18a | `delivery-train-after.test.mjs` | `train-failure-record AC-6 W1: the departure's record commit with its TAP files passes devkit-reviews` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: the `record-folder` item removed |
| T-18f | `delivery-train-after.test.mjs` | `train-failure-record AC-6 W2: a red update's commit with its TAP files passes the train's own-commit rule` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: the `record-folder` item removed |
| T-18g | `delivery-train-after.test.mjs` | `train-failure-record AC-6 W3: an update that merged a base holding an earlier train's folder passes devkit-reviews` | AC-6 | new | `deliver-check.mjs#trainCommitOutside`: a merge read against its first parent (`before = parents[0]`, the `autoMergeTree` call removed) |
| T-18b | `delivery-train-after.test.mjs` | `train-failure-record AC-6 other number: a file under another train's folder fails naming the commit and the path` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: `record-folder` accepts every path under `openspec/trains/` |
| T-18c | `delivery-train-after.test.mjs` | `train-failure-record AC-6 prefix: a folder whose name only starts with the train's number fails naming the commit and the path` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: `record-folder`'s folder without its last `/` |
| T-18d | `delivery-train-after.test.mjs` | `train-failure-record AC-6 sibling: openspec/trains/<n>.md.bak fails naming the commit and the path` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: `record` accepts `path.startsWith(record)` |
| T-18e | `delivery-train-after.test.mjs` | `train-failure-record AC-6 no record: the folder without the record fails saying the record is missing` | AC-6 | new | `deliver-check.mjs#trainCheck`: the `... is missing` problem not pushed when `openspec/trains/<n>/` exists |
| T-26 | `delivery-train-after.test.mjs` | `train-failure-record D-11 the record-folder item accepts every file under openspec/trains/<n>/ and nothing beside it` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: `record-folder` accepts `path.startsWith(record.replace(/\.md$/, ''))` |
| T-27 | `delivery-train-after.test.mjs` | `delivery-train citations D-1: trainOwnAccepts lists the seven items in order with what each says` (was `... the six items ...`) | AC-6 | changed | `deliver-check.mjs#trainOwnAccepts`: the `record-folder` item moved after `release-edit` |
| T-28 | `delivery-train-after.test.mjs` | `delivery-train citations AC-4: the refusal line reads in full` | AC-6 | changed | `deliver-check.mjs#trainOwnAccepts`: `record-folder`'s `says` set to `null` |
| T-29a | `delivery-train-after.test.mjs` | `train-failure-record D-15 rewrite: a join's citation rewrite in an earlier train's TAP file passes devkit-reviews` | AC-6 | new (pins landed behaviour) | `deliver-check.mjs#trainOwnAccepts`: both `release-edit` and `join-citations` removed |
| T-29b | `delivery-train-after.test.mjs` | `train-failure-record D-15 rewrite and word: an earlier train's TAP file with a word changed beside the rewrite fails naming the commit and the path` | AC-6 | new | `deliver-check.mjs#trainOwnAccepts`: `record-folder` accepts every path under `openspec/trains/` |
| T-29c | `delivery-train-after.test.mjs` | `train-failure-record D-15 join: a departure's join rewrites the citation in an earlier train's TAP file named without .test. and leaves one named with .test. as written` | AC-6 | new (pins landed behaviour) | `deliver-check.mjs#TEST_PATHSPEC_EXCLUDES`: `':(exclude,glob)**/*.test.*'` removed, so `CITATION_PATHSPEC` takes the `.test.` file and the join rewrites it (`holdsCitations` is not read by the join's rewrite) |
| T-34 | `delivery-train-after.test.mjs` | `train-failure-record D-11 docs: the CI section names the train's folder after the record and what is not part of it` | AC-6 | new | `docs/openspec-flow.md` (the CI section): the inserted words of D-11 removed |
| T-42 | `delivery-train-archives.test.mjs` | `train-failure-record D-4 names: a TAP name of 199 or 200 bytes is kept as it is, one of 201 bytes becomes a 200-byte name ending in 8 hex of the path's SHA-256` | AC-2 | new (phase 6) | `train-loop.mjs#tapName`: the 200-byte test removed (the plain name kept whatever its length) |
| T-43 | `delivery-train-depart.test.mjs` | `train-failure-record AC-2 long path: a failing file whose TAP name passes 200 bytes is committed under its 200-byte hashed name and the train departs` | AC-2, AC-8 | new (phase 6) | `train-loop.mjs#tapName`: the 200-byte test removed |
| T-44 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 long path: a red update commits a failing file's TAP under its 200-byte hashed name` | AC-5, AC-8 | new (phase 6) | `train-loop.mjs#tapName`: the 200-byte test removed |
| T-45 | `delivery-train-archives.test.mjs` | `train-failure-record D-4 collision: two paths that flatten alike keep two TAP files, the later in file order hashed; two that do not keep their plain names` | AC-2 | new (phase 6) | `train-loop.mjs#copyTaps`: an entry already in `dir` not counted as taken (the second copy overwrites the first) |
| T-46 | `delivery-train-archives.test.mjs` | `train-failure-record D-4 in the folder: a name already in the folder is not overwritten and the copy is hashed; another file in the folder changes no name` | AC-2 | new (phase 6) | `train-loop.mjs#copyTaps`: an entry already in `dir` not counted as taken |
| T-47 | `delivery-train-archives.test.mjs` | `train-failure-record D-4 copy error: a TAP file whose source is gone, or whose folder is a file, is answered as not kept, leaves no file and the next one is copied` | AC-8 | new (phase 6) | `train-loop.mjs#copyTaps`: the per-file `try` removed (the error thrown) |
| T-48 | `delivery-train-depart.test.mjs` | `train-failure-record AC-8 copy error: a departure whose TAP folder path is held by a file names the failing file as not kept and departs` | AC-8, AC-2 | new (phase 6) | `train-loop.mjs#copyTaps`: the per-file `try` removed |
| T-49 | `delivery-train-after.test.mjs` | `train-failure-record AC-8 copy error: a red update whose TAP folder path is held by a file names the failing file as not kept and commits the record` | AC-8, AC-5 | new (phase 6) | `train-loop.mjs#copyTaps`: the per-file `try` removed |
| T-50 | `delivery-train-archives.test.mjs` | `train-failure-record D-5 not kept list: the TAP files not kept are named whole while their text is at most 4000 characters, all at exactly 4000, the rest counted past it` | AC-7 | new (phase 6) | `train-loop.mjs#renderDetails`: the TAP files not kept written whole, without `namesWithin` |
| T-51 | `delivery-train-archives.test.mjs` | `train-failure-record D-5 reports list: the reports not read are named whole while their lines take at most 4000 characters, all at exactly 4000, the rest counted on a last line` | AC-7 | new (phase 6) | `train-loop.mjs#renderDetails`: the reports' lines written whole, without `namesWithin` |
| T-52 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 no report: a red update whose suite writes no report records the run's section with its output tail and commits no folder` | AC-5, AC-8 | new (phase 6, pins landed behaviour) | `train-loop.mjs#updateTrain`: the run's failure entry added only when `r.report` is set |
| T-53 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 ignored: a red update in a project whose .gitignore holds *.tap commits its TAP files` | AC-5 | new (phase 6, pins landed behaviour) | `train-loop.mjs#updateTrain`: `-f` removed from the folder's `git add` |
| T-54 | `delivery-train-archives.test.mjs` | `train-failure-record D-9 kept runs: a kept run section's failing-test text spends the record's budget before a new owner's` | AC-7 | new (phase 6, pins landed behaviour) | `train-loop.mjs#writeTrainRecord`: the kept run sections (`runFailures` strings) not counted |
| T-55 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 indented fence: a tail with one or two indented fence lines, in a left entry's section and in a run section, parses back whole` | AC-1, AC-5 | new (phase 6) | `train-loop.mjs#writeTrainRecord`: the tail's fence sized on the tail as written (`fenceFor(tail)`) |
| T-56 | `delivery-train-archives.test.mjs` | `train-failure-record D-6 fence at line start: a tail with fence lines of three and four backticks at the line start parses back whole` | AC-1, AC-5 | new (phase 6, pins landed behaviour) | `train-loop.mjs#fenceFor`: `+ 1` removed (the fence as long as the longest run) |
| T-57 | `delivery-train-after.test.mjs` | `train-failure-record AC-5 indented fence: a red update whose output holds an indented fence line writes a record the next update reads` | AC-5 | new (phase 6) | `train-loop.mjs#writeTrainRecord`: the tail's fence sized on the tail as written |
| T-58 | `test-suite.test.mjs` | `train-failure-record D-3 todo: a failing todo test is not reported, a failing test beside it is` | AC-9 | new (phase 6) | `scripts/test-suite-failed.mjs#failed`: the `data.todo` skip removed |
| T-59 | `delivery-train-depart.test.mjs` | `train-failure-record AC-2 archive: an archive taken off red keeps its TAP files under the prefix archive-<id>` | AC-2 | new (phase 6, pins landed behaviour) | `train-loop.mjs#departTrain` (`detailed`): the prefix written `change-${l.id}` instead of `${l.kind}-${l.id}` |
| T-60 | `delivery-train-archives.test.mjs` | `train-failure-record D-4 none copied: a call whose every copy fails removes the folder it created` | AC-3, AC-8 | new (phase 6) | `train-loop.mjs#copyTaps`: the folder this call created not removed when no file was copied |
| T-61 | `delivery-train-archives.test.mjs` | `train-failure-record D-4 folder kept: a call whose every copy fails leaves a folder that already held TAP files as it was` | AC-2, AC-5 | new (phase 6) | `train-loop.mjs#copyTaps`: the folder removed whenever no file was copied (the test that this call created it removed) |

The changed tests, each named before it is changed (CLAUDE.md):

- T-14: invariant, the base-red end's reply is the message of its key with the departure's facts;
  layer, `departTrain` and `MESSAGES` (`change-loop.mjs`); suite, `delivery-train-depart.test.mjs`.
  Change: `render('en', 'train-base-red', { base: 'main' })` becomes `{ base: 'main', where:
  r.out.record }`; every other assertion stays (no train ref, no worktree, `left` empty, no scratch).
- T-27: invariant, what a train commit may change is one list, in this order, and the refusal is built
  from its words; layer, `trainOwnAccepts` (`deliver-check.mjs`); suite, `delivery-train-after.test.mjs`.
  Change: its title says seven items instead of six, and the expected list gains `['record-folder',
  'its folder openspec/trains/7/']` right after `['record', 'openspec/trains/7.md']`.
- T-28: invariant, the refusal says everything the train's own commits may change; layer, `trainCheck`'s
  message, built from the items' `says` (`deliver-check.mjs`); suite, `delivery-train-after.test.mjs`.
  Change: the expected line's list reads `release files, the CI pin, the roadmap files,
  openspec/trains/2.md, its folder openspec/trains/2/ and the citations of an ADR numbered at the join`.

What the new tests assert beyond their names:

- T-17 (phase 2, done) asserts each `why` of D-1's table as the exact text, one report per row.
- T-8 boards `alpha`, `beta` and `gamma` with a suite red with `beta` whose report names a test
  holding its run's number (`reportingSuite`'s `counter`, `{run}` in `tests`): run 1 is the full train,
  run 2 the red prefix `alpha, beta`, run 3 the green `alpha`; the record's `### Failing tests` of
  `beta` names run 2's test and not run 1's, and its count line names `alpha, beta`.
- T-10c's suite writes `{"version":2,"tests":[],"taps":[]}` as its report and exits 1 with `beta`: the
  record's `## Failure of \`beta\`` holds the tail, then `### Reports not read` with the line
  `- \`<name>.json\`: version is not 1` and no other subsection, and the commit adds no folder.
- T-21 (phase 2, done) asserts on `renderDetails` each subsection alone and the count line's two forms.
- T-31 boards `alpha`, `beta` and `gamma`, `--leave` names `alpha`, and the suite fails only with
  `beta`: the train departs with `gamma`; `## Left` lists `alpha` `held` then `beta` `red`; the record
  has `## Failure of \`beta\`` with `### Failing tests` and no `## Failure of \`alpha\``; the commit's
  files under `openspec/trains/1/` all start `change-beta__`.
- T-32 is T-31's emptied end (every kept one red): `<git common dir>/devkit-trains/1/` holds
  `change-beta__` files only, and the reply adds `train-held-stay` for `alpha`.
- T-22 plants `<git common dir>/devkit-trains/1/stale.tap` and holds every boarded pull request: the
  end is `empty` with no run, the record lists each `held`, and `devkit-trains/1/` does not exist
  after it. T-23 plants the same file and lets the only kept change conflict at the join: no run, and
  no folder after it.
- T-30 plants `devkit-trains/1/stale.tap`, makes every pull request a draft: the result is `nothing`,
  `devkit-trains/1.md` does not exist and `devkit-trains/1/stale.tap` is still there.
- T-10b is devkit's own case: a command `<suite that writes an empty report and exits 0> && false` red
  with `beta`, whose `## Failure of` section is the tail only, with no `###`
  subsection and no folder `openspec/trains/1/` on the train branch.
- T-11b runs two empty departures of the same number, the first red with `beta` and the second red
  with `gamma` (each with a report and a TAP file): after the second, `devkit-trains/<n>/` holds
  `change-gamma__` files only.
- T-11c runs a third empty departure of the same number whose suite writes no report, and asserts that
  `<git common dir>/devkit-trains/<n>/` no longer exists.
- T-13a asserts that the `base-red` record's `## Boarded` section holds its header and separator rows
  and no data row, that the record has no `## Left` section, that the first fenced block under
  `## Failure of the base \`main\`` is the base run's tail, that `record` names
  `<git common dir>/devkit-trains/1.md`, and that the root checkout's status and refs are unchanged.
- T-13c uses `SUITE_COUNTER()` and a suite that passes on its second run only: `alpha` held, `gamma`
  conflicting at the join, `beta` and `delta` kept; run 1 (`beta, delta`) red, run 2 (probe `beta`)
  green, so `delta` leaves red; run 3 (`beta`) red with one change, so the culprit is first, and run 4
  (the base) red. The record has no `## Left`, no `## Failure of \`delta\``, four Runs rows and only
  `base__` files in `devkit-trains/1/`; the output's `left` is `[]` and the reply is `train-base-red`
  alone.
- T-24 writes, through a departure, a record with `alpha` held and `beta` red with details, then makes
  the update red: the held row is byte-equal, `beta`'s section and `change-beta__` files are unchanged,
  and the new `## Failure of run <k> after merging \`main\`` section and `run-<k>__` files are in the
  update's one commit. T-25 is the same with a green update: the record's text up to the Runs table and
  every failure section are byte-equal, and no `Failure of run` section is added.
- T-42 calls `copyTaps` with prefix `run-2` on three files whose plain names take 199, 200 and 201
  bytes: the first two keep them, the third is the first 187 bytes of `run-2__<flat>` then
  `-<hash>.tap`, 200 bytes, `<hash>` computed in the test with `node:crypto`. T-43 and T-44 use a
  `reportingSuite` tap whose `file` is a 300-character path (`plugins/` and folders of 40 `a`s); the
  committed file under `openspec/trains/1/` is that hashed name, the record names it, and the result is
  that of the same run with a short path (`passed` with the leaver red; `blocked` for the update).
- T-45 copies `a.b.test.mjs` and `a/b.test.mjs` (both flatten to `a.b.test.mjs`): two files,
  `<prefix>__a.b.test.mjs.tap` holding the first's TAP and `<prefix>__a.b.test.mjs-<hash of
  a/b.test.mjs>.tap` the second's; then `a/b.test.mjs` and `a/c.test.mjs`: two plain names. T-46 plants
  `<prefix>__a.test.mjs.tap` in `dir` and copies `a.test.mjs`: the planted file is byte-equal after, the
  copy is hashed; a planted `other.tap` changes no name.
- T-47 copies three files, the second's `from` removed before the call: the first and third are copied,
  the second answered `{ file, shown: null, cut: null }`, and `dir` holds two files; then a call whose
  `dir` is a regular file answers every file not kept and throws nothing. `renderDetails` on the first
  answer lists the second as `(not kept: the copy failed)`. T-48: `alpha`, kept, commits a regular file
  `openspec/trains/1`, `beta` leaves red with a report and a TAP: the train departs (`passed`), the
  record's `### TAP files` names `beta`'s file as not kept, and no `.tap` is committed. T-49: the base
  brings a regular file `openspec/trains/1` into the update, which is red with a report: it ends
  `blocked` as a red update does, and its one commit holds the record naming the file as not kept.
- T-60 calls `copyTaps` with a `dir` that does not exist and two files whose `from` paths are gone:
  both answered not kept, and `dir` does not exist after the call. T-61 calls it with a `dir` that
  already holds `change-beta__a.test.mjs.tap` and one file whose `from` is gone: the file is answered
  not kept, and `dir` still holds `change-beta__a.test.mjs.tap`, byte-equal.
- T-50 renders, for one owner, `tapsLeftOut` lists whose names, as written with `, `, take 3,999
  (under), 4,000 (at) and 4,001 (over by the last name) characters: all named, all named, and all but
  the last named with `, and 1 more (the list's limit of 4000 characters)`; and one name of 4,100
  characters alone: `- TAP files not kept (limit 20): 1 more (the list's limit of 4000 characters)`.
  T-51 does the same with `unread` lines joined by newlines, the over case ending
  `- 1 more reports not read (the list's limit of 4000 characters)`.
- T-52 is the `delivery-train P9 depart --update` red case with the suite `echo base-broke-it; exit 1`
  (no report): the record's `## Failure of run <k> after merging \`main\`` section's first block is
  the tail holding `base-broke-it`, the section has no `###` subsection, and the commit adds nothing
  under `openspec/trains/1/`. T-53 gives the project a committed `.gitignore` of `*.tap` before the
  departure and asserts the update's commit adds its `run-<k>__` file.
- T-54 writes, with `writeTrainRecord`, a record whose `runFailures` holds a kept run section with
  `#### ` entries of 40,000 characters or more and a new red run with one failing test: the new section
  names none, counts it, and says `1 more failing tests are not named (the record's size limit of
  40000 characters).`.
- T-55 writes a left entry's tail of three lines, `actual:`, a line of three spaces and three
  backticks, and `suite: 1 fail` (one indented fence line), and a run section's tail holding two
  indented fence lines (two spaces then three backticks and `js`; two spaces then three backticks),
  and asserts that `parseTrainRecord` reads the record with no error, that the left entry's `failure`
  equals its tail, and that `readFailureDetails`'s run section holds its whole tail. T-56 does the same
  with tails holding a line of three backticks and a line of four backticks, each at the line start.
  T-57 makes an update red with a suite that prints a line of three spaces and three backticks, then
  makes the base green and runs a second update: it reads the record and ends `passed`.
- T-58 runs the failed reporter (as T-6) on a probe holding a failing test and a failing todo test
  (the `todo` option built from pieces, so `check.py`'s scan finds no todo test): one line, the
  failing test's.
- T-59 boards an archive (`addArchive`) and a change, the suite red with the archive and writing a
  report and a TAP: the train departs and its commit's TAP files start `archive-<id>__`.
- T-41 departs a train whose leaver's kept `#### ` blocks already take the record's failing-test text
  to 40,000 characters or more, then makes the update red with a report naming one failing test: the
  rewritten record holds the kept text byte-equal, its new run section names no test under `### Failing
  tests` (the count line alone) and its `### Left out` says `1 more failing tests are not named (the
  record's size limit of 40000 characters).`.
- T-18f runs `deliver-check --ci --json` on the red update's train and asserts that its train problems
  are exactly `the train record did not pass (result failed)`: no own-commit line names a `run-<k>__`
  file. T-18g merges into the base a train record `openspec/trains/1.md` and a file under
  `openspec/trains/1/`, updates train 2 and asserts no own-commit problem.
- T-26 asserts, for `record: 'openspec/trains/7.md'`, that the `record-folder` item accepts
  `openspec/trains/7/a.tap` and `openspec/trains/7/sub/b.tap`, and refuses `openspec/trains/6/a.tap`,
  `openspec/trains/70/a.tap`, `openspec/trains/7x/a.tap`, `openspec/trains/7.md.bak`,
  `openspec/trains/7`, `openspec/trains/7.md` (the `record` item's) and `x/openspec/trains/7/a.tap`.
- T-29a builds, with the file's `numberingTrain` helper, train 2 on a base that holds
  `openspec/trains/1.md` and `openspec/trains/1/change-alpha__tests.foo.py.tap` quoting
  `ADR [alpha]`, its join commit rewriting that line to `ADR 0001`: `--ci` passes. T-29b changes one
  more word on that line: `--ci` fails naming the join commit and the path. T-29c departs a noted
  `alpha` on a base holding train 1's record and two TAP files quoting `ADR [alpha]`,
  `openspec/trains/1/change-alpha__tests.foo.py.tap` and
  `openspec/trains/1/change-alpha__plugins.x.hooks.x.test.mjs.tap`: on `train/2` the first reads
  `ADR 0001` and the second `ADR [alpha]`, and `--ci` on `train/2` passes.

T-7, T-8, T-9a to T-11c, T-13a to T-13c, T-15, T-22 to T-25, T-30 to T-32, T-41 and T-18a to T-18g use a shell suite that writes a report with `printf`
into `"$DEVKIT_TRAIN_REPORT_DIR"`, built by a new `reportingSuite({ fail, tests, taps, counter,
passRuns })` helper in `delivery-train-fixtures.mjs` (shared by `delivery-train-depart` and
`delivery-train-after`): `fail` the shell test that makes a run red, `tests` and `taps` what the
report names (`{run}` in a test's name or error stands for the run's number when `counter` is given,
T-8), `counter` an optional file the suite counts its runs in and `passRuns` the run numbers that exit
0 whatever `fail` says (T-13c). T-12
puts copies of `scripts/test-suite.mjs`, `scripts/test-suite-ran.mjs` and `scripts/test-suite-failed.mjs`
in the project and a test file `plugins/openspec/hooks/red.test.mjs` that fails only on `beta`'s branch,
sets the train's command to `node scripts/test-suite.mjs`, and gives the departure a `TMPDIR` short
enough for the inner run root (as `start` of `test-suite.test.mjs` does with `devkit-b-`).

Existing tests read and kept: `delivery-train AC-7: two changes that pass alone and fail together ...`
(the leaver's `failure` stays the tail); `delivery-train P8: a train that empties ...` (the record's
first line, the Boarded table with its header and separator rows and no data row, the Left section,
`## Failure of` blocks matching `not-green`, the root status); `train-empty-failure-text AC-4: ...`;
`delivery-train draft T17` to `T21` (the held rows, the emptied-by-held end and its reply);
`delivery-train record: the record the departure writes parses back ...`; the three `delivery-train P8
bisect` tests; the three `delivery-train P9 depart --update: ...` tests; `suite-speed env: a test file
does not see the user settings ...`; `delivery-train docs: the documents follow`; the `delivery-train
citations` tests other than T-27 and T-28. Greps run for this revision on the merged tree:
`train-base-red`, `trainOwnAccepts`, `commits change only`, `the citations of an ADR numbered at the
join`, `the roadmap files and`, `80 lines`, `findCulprit`, `runSuite`, `writeTrainRecord`, `emptied`,
`held` over `plugins/**/*.test.mjs` and `plugins/**/*-fixtures.mjs`.

### D-15 Citations in a committed TAP file (ADR 0034, ADR 0040)

A red leaver's TAP file, and its errors in the record, can hold the text `ADR [<slug>]` of a change
whose record is not numbered yet (a test that reads the placeholder citation). Once the train merges,
that text is on the base branch under `openspec/trains/<n>/`. Read on the merged tree:

- `release-merge.mjs` rewrites, at the join (and at `assign-release`), every tracked file `git grep -I`
  finds under `CITATION_PATHSPEC`. `openspec/trains/` is in it; a name matching `*.test.*` is not. A
  TAP file of devkit's own suite is named `<prefix>__<path of a *.test.mjs file>.tap`, which matches
  `*.test.*`: it is never rewritten, and `citedAt` (the "still cited" check of the numbering) does not
  read it either, so the placeholder stays as written and blocks nothing. A TAP file whose name holds
  no `.test.` (another project's `tests/foo.py` gives `change-x__tests.foo.py.tap`; the flattening puts
  no folder named `tests` in its path) is rewritten by the later join that numbers that record or
  cites it, in the same commit as the other citations.
- `trainCheck` judges that join commit on the later train `train/<m>`: the path is under
  `openspec/trains/<n>/`, another number's folder, so `record-folder` refuses it; `release-edit`
  (`releaseOnlyEdit`) accepts it, because `holdsCitations` is true for it and the two texts mask equal
  (`maskCitations` turns `ADR <NNNN>` back into `ADR [<slug>]` for the record the after side holds
  numbered); `join-citations` (`joinCitationEdit`) accepts it too, the changed line being the line
  before through `rewriteCitations`. So the rewrite is accepted. A word changed beside the rewrite is
  refused by both and fails naming the commit and the path.
- The record `openspec/trains/<n>.md` itself is under the same rule (it holds no `.test.`), as it was
  before this change.

This change adds no code for it; T-29a, T-29b and T-29c pin the result, and a change of
`CITATION_PATHSPEC` or of the two items would turn one of them red.

### D-16 The simulated train head (ADR 0046; phase 5)

`openspec/config.yaml` declares `devkit.delivery.train_head: "node scripts/test-suite.mjs --own-files"`,
and this branch adds `docs/adr/train-failure-record.md`, so `trainHeadOf` asks item 1 for a `train
head` row. Task 5.8 runs the step from the worktree, with the worktree's own script:
`node plugins/openspec/hooks/train-head.mjs --output openspec/changes/train-failure-record/proof/train-head.txt`,
as a background command of the tool (never a shell `&`), after the last commit outside `openspec/`
(the step refuses an uncommitted file outside `openspec/`), its JSON saved in
`proof/train-head-run.txt`. The row goes in the `### Gates` table of `evidence.md`, written by the
pr-verifier (the one writer of `evidence.md` the devkit hooks accept) from that JSON, in the shape
`trainHeadRow` reads and `docs/openspec-flow.md` ("The simulated train head") states:

| Gate | Command | Result |
| --- | --- | --- |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0; `head` `<sha>`; `numbered` `docs/adr/train-failure-record.md` to `docs/adr/<NNNN>-train-failure-record.md`; the `selected` lines and the `suite:` line in `proof/train-head.txt` (base <baseSha>, branch <branchHead>) |

A `fail` or `conflict` answer gets its own row in the same shape and the step `fix-train-head`. The row
goes stale with the rest of the evidence: a new commit outside `openspec/` asks for the step again.

### The siblings, as landed

All three siblings are on `main` at `d2ca7f80` (trains 41, 42 and 44), merged into this branch before
phase 3; phases 3 and 4 are released. This change lands after them, last of the four.

- `train-ci-citation-allowlist`: `trainOwnAccepts`, `trainCommitOutside`, `joinCitationEdit`,
  `citationLinesNumbered` and `rewriteCitations` in `deliver-check.mjs`, its tests in
  `delivery-train-after.test.mjs` and `release-note.test.mjs`, and the ADDED `reviews-check` requirement
  "The train's citation rewrites are judged line by line". This change adds one item to
  `trainOwnAccepts` (D-11), changes the two tests that pin the list and the refusal (T-27, T-28), and
  its `reviews-check` delta adds a requirement of its own and modifies the sibling's "The train's
  citation rewrites are judged line by line", now in `openspec/specs/reviews-check/spec.md`: the
  requirement is copied whole as it stands at `d2ca7f80`, and only the THEN of its scenario "The
  refusal says what the train's own commits may change" changes, to `... openspec/trains/2.md, its
  folder openspec/trains/2/ and the citations of an ADR numbered at the join` (D-11). "The train's own
  commits change only releases, the roadmap and its record" is not modified.
- `train-draft-boarding`: `boardedSet`, `departTrain` (`held`, `kept`, `emptied()`), `depart`,
  `parseDepart`, `leaveProblem`, `refusal` in `train-loop.mjs`, and `parseTrainRecord` (`held`) in
  `deliver-check.mjs`. This change edits `departTrain`, `updateTrain`, `writeTrainRecord` and `leftOf`
  and adds `detailsOf`; it never edits `boardedSet`, `depart`, `parseDepart`, `leaveProblem`,
  `PR_FIELDS` or `parseTrainRecord`. Its held rows are kept as they are at every end (D-4, D-7, D-8).
- `train-head-gate`: `train-head.mjs` (`joinHead`, which `build` wraps), `trainHeadOf`, `trainHeadRow`,
  the `train_head` key. This change touches none of it and owes the row of D-16.
- Phases 1 and 2 (done): `scripts/test-suite.mjs`, `scripts/test-suite-failed.mjs`, and in
  `train-loop.mjs` only `runSuite`, `findCulprit`, the constants and the helpers `readReport`,
  `keepDetails`, `copyTaps`, `renderDetails`, `readFailureDetails` and `spanFor`, which no sibling
  names.

### Alternatives considered

| Option | Why not |
| --- | --- |
| The departure parses the TAP or the spec output | The record's own Alternatives: ties the train to one runner (ADR [train-failure-record]). |
| `scripts/test-suite.mjs` writes the record's markdown | The record and its limits are the departure's (D5); the report stays data any suite can write. |
| One TAP stream of the whole run (`--reporter=tap` on stdout) | The run's stdout is the human output the tail and the evidence rows copy; a second destination per file keeps it as it is. |
| A MODIFIED delta of "The train's own commits change only releases, the roadmap and its record" for the folder | Allowed by the coordinator, but a MODIFIED block replaces the whole requirement at archive and would have to copy its text as it stands after the siblings; an ADDED requirement that defines the record as the file and its folder states the one addition and leaves that requirement untouched. The sibling's "The train's citation rewrites are judged line by line" is a different case: its scenario quotes the refusal in full, which this change makes false, so that one is modified (D-11). |
| Changing `parseTrainRecord` to return the failing tests | `train-draft-boarding` edits it; no reader needs the tests from it; `readFailureDetails` keeps the rewrite's needs in `train-loop.mjs`, as `readRuns` does. |
| The TAP folder per change (`openspec/trains/<n>/<id>/`) | A flat folder with an owner prefix is one listing and one path rule; both fit "under `openspec/trains/<n>/`". |

## Risks / Trade-offs

| Risk | P | I | Mitigation |
| --- | --- | --- | --- |
| A record over the pull request body's limit blocks a green train | LOW | HIGH | D-9 bounds the failing-test text at 40,000 characters (ADR [train-failure-record] decision 5); T-9e asserts the bound and the line it writes; the tails stay at 80 lines each, as before this change |
| `delivery-train-depart.test.mjs` grows past the 180 s CONTRIBUTING sets | MEDIUM | MEDIUM | about twenty new scenarios, each with one to four changes and a shell suite; T-12 alone runs a nested runner; task 5.6 reads the file's time from the evidence gate and, past 160 s, splits the new section into `delivery-train-report.test.mjs` with the map edit and a run of `test-tmp.test.mjs` by name (task 5.7) |
| Node's reporter events differ by version (`cause`, `failureType`) | LOW | MEDIUM | T-6 runs the reporter on the installed Node; D-3 falls back to `String(value)` and the TAP file holds the raw text anyway |
| A nested runner in T-12 leaves files or a long socket path | MEDIUM | LOW | a short `devkit-b-` TMPDIR from `tmpFolder`, as `test-suite.test.mjs` does; the leftover check of the outer run catches a leak |
| A report path that escapes the folder copies another file into the repository | LOW | HIGH | D-1 refuses absolute paths, `..` segments and non-regular files; T-17 |
| A held entry or a conflict picks up another entry's details | LOW | MEDIUM | `detailsOf` reads only an entry's own `run`, which only a red culprit gets (D-7); T-31, T-32 and T-24 assert the held row and no held TAP file at the passed end, the emptied end and the update |
| A stale folder under `devkit-trains/<n>/` is read as this departure's | LOW | MEDIUM | every end that commits nothing removes the folder first (D-4); T-11b, T-11c, T-22, T-23 and T-13b, one per end |
| A later join rewrites a placeholder citation in an earlier train's TAP file and `devkit-reviews` refuses the train | LOW | MEDIUM | read on the merged code and found accepted by `release-edit` and `join-citations` (D-15); T-29a to T-29c pin it |
| The simulated train head row is missing at the pull request, so item 1 stays open | MEDIUM | MEDIUM | task 5.8 runs the step after the last commit outside `openspec/` and the pr-verifier writes the row (D-16); a later commit outside `openspec/` asks for it again |
| The base moves again before this change lands and touches `departTrain` or `trainOwnAccepts` | MEDIUM | MEDIUM | the merge of the base before the evidence gate is followed by the own-files gate; a moved name edits `proposal.md`, `design.md` and `tasks.md` in the merge's commit (CLAUDE.md) |
| Committed `.tap` files grow the repository | LOW | LOW | bounded by D-5; accepted by the record's Consequences |

Rollback: revert the change's commits. Records written before keep parsing (the parser is unchanged);
`.tap` files already on `main` stay as documents; a suite that keeps writing reports is harmless when
no departure sets the variable; `trainOwnAccepts` goes back to six items.

## Implementation plan

**Per surface.** Repository scripts (phase 1, done): the runner's reporters, the report write and the
variable's removal (D-2, D-3). devkit-openspec hooks: the departure's helpers (phase 2, done); the
report folders, the TAP copies and the record at the four red ends, the held and drafts ends, the
update (D-4, D-6 to D-8) and the reply (D-10) in phase 3; `trainOwnAccepts` (D-11) in phase 4. Docs:
D-12. Proof: the real runs, the whole-suite runs, the train head row (D-16) in phase 5. No frontend, no
worker, no migration.

**File structure.**

- Created (phase 1): `scripts/test-suite-failed.mjs`.
- Modify: `scripts/test-map.json` (task 3.9), `plugins/openspec/hooks/train-loop.mjs`,
  `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/deliver-check.mjs` (phase 4),
  `plugins/openspec/hooks/delivery-train-fixtures.mjs`,
  `plugins/openspec/hooks/delivery-train-depart.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after.test.mjs`,
  `plugins/openspec/hooks/delivery-train-archives.test.mjs`, `docs/openspec-flow.md`.
- Modified in phase 1: `scripts/test-suite.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`,
  `CONTRIBUTING.md`.
- Delete: none.

**Estimate** (phases 3 to 5, what remains). Optimistic 15 h, likely 22 h, pessimistic 33 h (the
pessimistic case: a split of the depart tests, a defect table from the real runs of task 3.14 and one
more base merge).

| Component | Hours | Type | Risk |
| --- | --- | --- | --- |
| Merge and base tests (3.1, done in `c6310389`), readiness and approval of the revised plan | 1 | Integration | LOW |
| `reportingSuite` and `writeTrainRecord` / `leftOf` (D-6, D-9), T-16 | 2 | Core | MEDIUM |
| Departure, passed end and held (D-7), T-7, T-8, T-31, T-9a to T-9e, T-10a to T-10d | 3.5 | Core | MEDIUM |
| Ends that commit nothing (D-4, D-7), T-11a to T-11c, T-22, T-23, T-30, T-32, T-13a to T-13c, T-14, reply (D-10) | 3.5 | Core | MEDIUM |
| Update (D-8), T-15, T-24, T-25, T-41 | 1.5 | Core | LOW |
| End-to-end on the real runner, T-12 | 1.5 | Testing | MEDIUM |
| Docs of the delivery train (D-12), T-33 | 0.5 | Documentation | LOW |
| `trainOwnAccepts` and the CI sentence (D-11), T-18a to T-18g, T-26 to T-28, T-34 | 2 | Integration | LOW |
| Citations in TAP files (D-15), T-29a to T-29c | 1 | Testing | LOW |
| Mutation proofs and alone runs, every test of D-14's table, new and changed (60 rows; task 5.5 for phases 1 and 2) | 3 | Testing | LOW |
| Review round 1 fixes (phase 6): TAP names and copy errors (D-4), the tail fence (D-6), the two name lists (D-5), T-42 to T-61 with their mutation rows, the ADR and docs amendment (D-12) | 5 | Core | MEDIUM |
| Phase 6 alone runs, gate, real runs of the fix, train head again | 2 | Testing | MEDIUM |
| Real runs (3.14, 4.9, 5.2), whole-suite runs, train head row, gates and proof | 3.5 | Testing | MEDIUM |

**Assumptions** (where the plan breaks if reality differs):

- Node's test runner emits `test:start` and `test:fail` events with `nesting`, `name`, `file` and
  `details.error` (`cause` set by `ERR_TEST_FAILURE`) and accepts several `--test-reporter` pairs when
  each names its destination (phase 1 proved both on the installed Node).
- `parseTrainRecord` skips `###` and `####` headings and fenced blocks after a section's first
  (`plugins/openspec/hooks/deliver-check.mjs`, `parseTrainRecord`), and accepts `held` rows.
- GitHub's pull request body limit is 65,536 characters (D-9).
- `scripts/test-suite.mjs` run with no `--own-files` calls no git, so T-12's inner runner needs no git
  of its own in the train's worktree.
- `trainOwnAccepts` and `departTrain` are as `proof/sibling-shape.md` records at `d2ca7f80`; a later
  base that moves them is handled by the risk row above.
- `CITATION_PATHSPEC` excludes `*.test.*` names (D-15; `deliver-check.mjs`).

**Dependencies.** ADR 0022 (the train and its record), ADR 0026 (the runner by file), ADR 0034 and
ADR 0040 (the numbering and its citation rewrites, D-15), ADR 0041 (the seam; the train's real-git
switch), ADR 0045 (held and draft entries), ADR 0046 (the simulated train head, D-16), ADR
[train-failure-record] (this change's decisions), the siblings `train-ci-citation-allowlist`,
`train-draft-boarding` and `train-head-gate`, all landed on `main` at `d2ca7f80`, the specs
`delivery-train`, `reviews-check` and `test-suite`.
