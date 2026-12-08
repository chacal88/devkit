<!-- devkit-stage tasks result=passed attempt=1 commit=3fa3d01638026a1fe94573d0fbf77a9905aa3e5e -->
# Tasks

Change: `train-record-failures-first` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md` attempt 1, `specs/delivery-train/spec.md`, `release.md`). Plan base:
`3fa3d016` on `main` `9d6ed0cc`. Script: `devkit-lite`, flow 3 (no design stage: the how is fixed below,
so the implementer makes no design choice).

Work only in this change's worktree, on its branch. Not edited: `parseTrainRecord`, `readFailureDetails`,
`writeTrainRecord`, `renderDetails`, every list budget and limit constant, `boardedSet`, `updateTrain`
and the `stopped(...)` line (`:848`, it already prints `r.output`), `plugins/openspec/hooks/train-head.mjs`,
`scripts/test-suite.mjs`, `docs/adr/` (ADR 0047 stays as it is, A-4), `openspec/specs/` (the delta goes in
at the archive), `scripts/test-map.json`, `CLAUDE.md`, `CHANGELOG.md`, and every existing test. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the
release (ADR 0034).

**How every test run is made.** Only with a slot from the coordinator (the `whole-suite.lock` rule);
through `node scripts/test-suite.mjs`, never bare `node --test`, as `env TMPDIR=/var/tmp node scripts/test-suite.mjs ...`,
as a background command of the tool, never with a shell `&`, with no other suite running on the machine,
its output saved as printed under `openspec/changes/train-record-failures-first/proof/`. No whole-suite
run. Scratch files go to the session's scratchpad, never into the tree; end every task with
`git status --short`.

## The filter (fixed here; task 1.3 writes it)

In `plugins/openspec/hooks/train-loop.mjs`, beside `tailOf` (`:80`-`:81`): a module constant
`PASS_LINE = /^pass \d+(?:\.\d+)?s /` with a one-line comment naming its source (the summary line of a
passing file in `scripts/test-suite.mjs`, `summary`: `<status> <seconds>s <file>`), and `tailOf` becomes:
drop the trailing newlines as today, split on `\n`, keep the lines `PASS_LINE` does not match, take the
last `FAILURE_LINES` of them, join with `\n`. The comment above `tailOf` says it drops those lines first.
Nothing else in the module changes: `runSuite` is `tailOf`'s only caller and every red end (a leaver's
section, the base's, an update's run section, the `stopped(...)` reply of `depart --update`) reads its
tail from `runSuite`'s `output`, so one helper serves them all and no second filter is written.

Inputs decided (the `Parsers` rule of `openspec/config.yaml`): an empty output gives `''` as today; an
output without a final newline is read the same as one with it; a last line `pass 1.0s x` with no final
newline is dropped like any other; `pass 1.0s` with nothing after the `s` (no space) is no summary line
and stays; an output made only of summary `pass` lines gives `''`, as a silent failing command does today;
a `\r` at a line's end does not change the match (the pattern reads only the line's start).

## Test table

Every new test is in `plugins/openspec/hooks/delivery-train-depart-failures.test.mjs`, in a new section
at the end of the file headed `the suite's pass lines leave the tail (train-record-failures-first)`, each
with its `Invariant`, `Layer` and `Suite` comment as the file's other tests have, each name starting
`train-record-failures-first`. One shared fixture helper for the mechanism, defined once in that section:
`redPrinting(lines, when = 'true')`, which returns the existing `scripted(...)` helper of the same file
(`:161`) on the body `if <when>; then`, `printf '%s\n'` followed by each line single-quoted, `exit 1`, `fi`.
T-1 and T-6 reuse the fixtures' `betaLeaves` (this file, `:95`), `tailOnly` (`:166`), `sectionOf`,
`recordOn`, `showOn`, `openTrain`, `updateWith` and `BASE_BREAKS` (`delivery-train-fixtures.mjs`, the last
three added to the file's import list); T-2 to T-5 call the fixtures' `train.runSuite(<a tmpFolder>, <suite>)`
directly, as the D-1 test of `delivery-train-archives.test.mjs` (`:692`) does. No other helper is added.

| Test | AC, variant | What it runs | What it asserts | At the base |
| --- | --- | --- | --- | --- |
| T-1 `AC-1 a red leaver's tail drops the suite's pass lines and keeps its FAIL and suite: lines` | AC-1: the `pass` lines dropped; the `FAIL` line kept; the `suite:` line kept (it asserts each) | `betaLeaves(redPrinting([...], 'test -e src/beta.txt'))`: `beta is red`, three `pass <s>s <file>` lines around one `FAIL <s>s <file>` line, a `suite:` line | the `beta` section equals `tailOnly` of `beta is red`, the `FAIL` line and the `suite:` line; the parsed record's `left[0].failure` is that same tail | red |
| T-2 `AC-1 LEFT: a LEFT summary line stays in the tail` | AC-1, the runner's other non-pass status: the `LEFT` line kept, the `pass` lines around it dropped | `runSuite` on `pass`, `LEFT <s>s <file> left: <name>`, `pass`, `suite:` lines | `ok` false; `output` equals the `LEFT` line and the `suite:` line | red |
| T-3 `AC-2 a line that holds pass anywhere but a summary line's start stays in the tail` | AC-2, it asserts each: `=== <file>: pass 0.3s` (the runner's per-file trailer), `# pass 12` (a TAP count), `ok 1 - pass the token`, `pass` alone, `pass 3 of 4 checks`, `pass 1.5s` with nothing after; beside one summary line `pass 0.3s a.test.mjs` | `runSuite` on those lines and a `suite:` line | `output` equals every line but the summary `pass` line, in order | red |
| T-4 `AC-3 the last 80 lines are counted once the pass lines are dropped` | AC-3: 102 lines left (older lines show); exactly 80 left (all kept); 81 left (the oldest dropped) (it asserts each) | `runSuite` three times: `line 1`..`line 100`, then 79 summary `pass` lines, a `FAIL` line and a `suite:` line; the same with `line 1`..`line 78`; with `line 1`..`line 79` | `output` is `line 23`..`line 100`, `FAIL`, `suite:`; then `line 1`..`line 78`, `FAIL`, `suite:`; then `line 2`..`line 79`, `FAIL`, `suite:` | red |
| T-5 `AC-4 a run with no pass line keeps the tail it had` | AC-4: no summary `pass` line | `runSuite` on `line 1`..`line 100`, a `FAIL` line, a `suite:` line and two trailing newlines | `output` equals the test's own oracle, the text with its trailing newlines removed, split, its last 80 lines joined (today's rule) | green |
| T-6 `AC-1 update: a red depart --update records and replies with the tail without the pass lines` | AC-1 on the update's run section, and A-3 (the `stopped(...)` reply) (it asserts each) | `openTrain(['alpha'], { suite: redPrinting([...], 'test -e src/base-broke.txt'), red: [] })`, then `updateWith(train1, BASE_BREAKS)`; lines as T-1 | `code` 2; `out.error` equals `the suite fails on train 1 after merging main; what broke is what main brought:\n` and the filtered tail; the record's section of run `train1.runs + 1` after merging main, on `train/1`, holds that tail as its first fenced block | red |

AC-4 is also held by the existing tests that pin a tail with no summary `pass` line, which stay green
unchanged (the grep table below).

## The tests that pin today's tail (grep)

Searched every test file under `plugins/` and `scripts/` for `tailOf`, `FAILURE_LINES`, `last 80`,
`80 lines`, `runSuite`, a `pass` line of the summary's shape (`^pass `, `pass \d`), the record's
`failure` field and the departure's red tails. No test asserts a tail that holds a summary `pass` line, so
no existing test is edited; each one below stays green as it is.

| Test | Invariant | Layer | Suite | Why it stays green |
| --- | --- | --- | --- | --- |
| `train-failure-record D-1 runSuite hands the suite its report folder, only when given one, and answers the report` (`:692`) | `runSuite` hands the folder only when given one and answers `{ ok, output, report }` | `runSuite`, a unit | `delivery-train-archives.test.mjs` | outputs `<dir>` and `[unset]`: no summary `pass` line |
| `train-failure-record AC-8 no report`, `AC-8 other part`, `AC-8 unread` (`:171`, `:177`, `:183`) | a run with no readable report keeps the tail alone | the departure, real git | `delivery-train-depart-failures.test.mjs` | one-line tails `beta-is-red`, `the-check-failed` |
| `train-failure-record AC-4 no report` (`:343`) | a red base with no report writes the tail only | the departure, real git | `delivery-train-depart-failures.test.mjs` | tail `the-base-is-red` |
| `train-failure-record AC-10 a departure on devkit's own runner ...` (`:382`) | the report devkit's runner writes is the one the departure reads | the departure on a copy of the runner, real git | `delivery-train-depart-failures.test.mjs` | its only test file fails, so the summary holds a `FAIL` line and no `pass` line; the asserted `suite:` line stays |
| `delivery-train P9 depart --update: a suite that fails after the base merged ...` (`:61`) | a red update ends blocked naming the base | `depart --update`, real git | `delivery-train-after.test.mjs` | the reply matches `after merging main` and `base-broke-it` |
| `train-failure-record AC-5 indented fence` (`:211`), `AC-5 no report` (`:226`) | a red update's record is one the next update reads; a run with no report keeps its tail | `depart --update`, real git | `delivery-train-after.test.mjs` | tails `actual:` / indented fence / `suite: 1 fail`, and `base-broke-it`: no line starts `pass <s>s ` |
| `train-failure-record D-12 the delivery train section names ...` (`:489`) | the flow page says where a red run's failures are kept | the documents | `delivery-train-after.test.mjs` | task 2.1 keeps each phrase it pins in "The record." and "A red train." |
| `delivery-train P9 N3 train-record-body-bound AC-1 AC-4 ...` (`:107`) | a record past 65,536 characters opens its pull request with a cut body | the conductor, real git | `delivery-train-next.test.mjs` | builds its `failure` text directly for `writeTrainRecord`, never through `tailOf` |
| `train-head-gate H11 --output holds the whole output of the command, and tail its last 80 lines` (`:397`) | the simulated train head's step keeps its own 80-line tail | `train-head.mjs`, another mechanism (`lastLines`, `TAIL_LINES`) | `train-head.test.mjs` | `train-head.mjs` is not edited; `seq 1 100` holds no `pass` line |
| `loop-place-and-evidence-followups AC-2 one empty file among two named files ...` (`:2108`) | the summary line of a passing file reads `pass <s>s <file>` | `scripts/test-suite.mjs` | `plugins/openspec/hooks/test-suite.test.mjs` | the runner is not edited; it pins the shape `PASS_LINE` keys on, so a change of that shape fails there first |

`scripts/test-map.json` maps `delivery-train-depart-failures.test.mjs` to
`plugins/openspec/hooks/train-loop.mjs` in `files` and in `direct`, so both gates select it; no test or
script is added or moved, so the map is not edited.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.4 |
| AC-2 | 1.1, 1.2, 1.3, 1.4 |
| AC-3 | 1.1, 1.2, 1.3, 1.4, 2.1 |
| AC-4 | 1.1, 1.3, 1.4, 2.3 |

## 1. The tail without the suite's pass lines

- [x] 1.1 Merge `origin/main` when it moved past `9d6ed0cc` and, when the merge moves or changes a line this plan names (`train-loop.mjs` `:46`, `:80`-`:93`, `:848`; the test lines of the two tables; `scripts/test-suite.mjs` `summary`), correct `proposal.md` and `tasks.md` in the same commit (AC-1, AC-2, AC-3, AC-4); check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git status --short` is empty after the merge commit.
- [x] 1.2 Write T-1 to T-6 and the helper `redPrinting` in the new section of `plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` as the test table states, with `openTrain`, `updateWith` and `BASE_BREAKS` added to its import from `./delivery-train-fixtures.mjs`, and run the file at the base (the red half; AC-1, AC-2, AC-3); check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` saved under `proof/` names T-1, T-2, T-3, T-4 and T-6 failing and no other test failing (T-5 passes at the base).
- [x] 1.3 Add `PASS_LINE` and the filter to `tailOf` in `plugins/openspec/hooks/train-loop.mjs` as "The filter" states, and nothing else in the module (AC-1, AC-2, AC-3, AC-4); check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` passes, every test of the file among them, output saved under `proof/`, and `git status --short plugins scripts` lists only `train-loop.mjs` and `delivery-train-depart-failures.test.mjs`.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3, AC-4); the run's `selected` lines and `suite:` line saved under `proof/`.

## 2. The record's page and validation

- [x] 2.1 In `docs/openspec-flow.md`, "The record." (`:708`), append to the clause `holding the last 80 lines of the failing run` the words "once the lines that start `pass <seconds>s ` (the runner's summary line of a passing file) are dropped", the middle part a code span as written here; no other sentence changes (AC-3); check: `python3 scripts/check.py` passes and `grep -rn "80 lines" plugins scripts --include=*.test.mjs` finds only the H11 test of `train-head.test.mjs`, which pins another file.
- [x] 2.2 Run `openspec validate train-record-failures-first --type change --strict`; check: it exits 0, output saved under `proof/`.
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-record-failures-first --type change --strict` (AC-1, AC-2, AC-3, AC-4), after the last merge of the base; each selective part is its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line. No real-git part: `delivery-train-depart-failures.test.mjs` already runs on real git, and `tailOf` is a text function.

## Workflow follow-up

- No real run of a stage agent: the change alters the text the hook-less script `train-loop.mjs` writes
  into a train record and a reply, not what an agent writes, and no plan rule reacts to an agent's
  failure (CLAUDE.md's real-run rules do not apply).
- The next red train shows the shorter tail in its record; nothing in this change waits for it.
- The pr-verifier writes `evidence.md` after 2.3; the review bench follows; archive after the train merges
  the change (the delta goes into `openspec/specs/delivery-train/spec.md` then).
