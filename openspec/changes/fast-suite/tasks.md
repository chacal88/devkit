<!-- devkit-stage tasks result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Tasks

Change: `fast-suite` · Date: 2026-11-28 · Owner: Kaue (chacal88) · Base: `origin/main` at
`6f03a57c` (the branch was opened on it and has merged nothing yet) · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `decisions.md`, `release.md`, `specs/`)

Every name, text, rule, output line and test is in `design.md`: D-1 the measures, D-2 the runner,
D-3 the stage text, D-4 the content rule, D-5 the fixtures, D-6 the splits, D-7 the texts and
records, D-8 the hub links, D-9 the tests and the pinned rules, D-10 the proofs, D-11 the waits the load cannot run out. The
implementer
copies them and makes no design choice; a measure that asks for a choice the design does not make
stops the task and goes to the coordinator.

The records are `docs/adr/fast-suite.md` and `docs/adr/fast-suite-own-files-by-content.md`, cited
`ADR [fast-suite]` and `ADR [fast-suite-own-files-by-content]`. No task numbers them, renames them,
edits their decisions or edits `decisions.md`. The release follows the note rule: `release.md`
states it, and no task bumps a version, edits a `CHANGELOG.md` line or a CI pin line, or numbers an
ADR; the delivery writes them at the merge.

Work only in this change's worktree, on its branch. Test first in every task that adds a test:
write it, see it fail on the code before the task, then make it pass. Before a test is changed, the
commit message names its invariant, the layer that owns it and the suite it lives in (CLAUDE.md;
the "Pinned rules" table of D-9 gives the three). A task that adds, moves or splits a script or a
test under the suite's folders edits `scripts/test-map.json` in the same commit. Commit the files of
`openspec/` before a gate that must see them. Leave no scratch file in the tree (scratch scripts and
outputs live under `/var/tmp/devkit-fast-suite/`), and end every task with `git status --short`.

Every gate is one backticked command, run as written. A whole run (1.1, 2.3, 2.7, 3.8) runs as a
background command of the tool, never with a shell `&`, with no other suite on the machine, a load
average under 4 and the free disk checked, as D-1 says.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `unit-tests-stage-selective` | 1.4, 1.6, 1.8 |
| AC-2 | `whole-suite-five-minutes` | 1.1, 1.7, 2.2, 2.3, 2.4, 2.7, 3.8 |
| AC-3 | `own-gate-two-minutes` | 1.2, 2.6, 3.7 |
| AC-4 | `runner-limits-and-waits` | 1.2, 1.6, 1.7 (the search lives in `proof/fixed-waits.txt`; `evidence.md`'s AC-4 row cites it), 1.8 |
| AC-5 | `slow-files-split` | 1.1, 2.1, 2.3, 2.5, 2.7, 3.8 |
| AC-6 | `leftover-items-closed` | 1.3, 1.5, 1.6, 1.8 |
| AC-7 | `docs-state-the-rule` | 1.6, 2.7, 3.8 |
| AC-8 | `map-narrowed` | 3.1, 3.2, 3.3, 3.4, 3.5 (the before and after selections live in `proof/before-selection.txt` and `proof/after-selection.txt`; `evidence.md`'s AC-8 row cites both files) |

## 1. The runner's pace, the stage text and the content rule (phase 1)

- [x] 1.1 Conductor: the baseline (D-1, D-10). Make the base copy with
  `git worktree add --detach /var/tmp/devkit-fast-suite/base origin/main`, run
  `node scripts/test-suite.mjs --reporter=tap` there, and keep its output as
  `/var/tmp/devkit-fast-suite/base.tap`. Commit
  `openspec/changes/fast-suite/proof/base-whole.txt` with the command, the base sha, the core
  count, `uptime` before the run, the per-file summary lines and the `suite:` line. Check: exit 0;
  the `suite:` line ends `0 fail, ...`; one `pass` line per suite file of the base (44 at
  `6f03a57c`); the nine files of AC-5 are listed with their seconds.
- [x] 1.2 The runner's pace (D-2). In `scripts/test-suite.mjs`, add and export
  `defaultConcurrency` and `mayStart`, export `parseArgs` and `runPool` with the `pace` object,
  read the load with `loadavg()[0]`, print the `hold:` line once per hold, and update `USAGE` and
  the header comment citing `ADR [fast-suite]`. Write T-1 to T-5 in
  `plugins/openspec/hooks/test-suite.test.mjs`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` passes, the
  `suite-speed AC-1` tests included, unchanged (AC-4, AC-3).
- [x] 1.3 The content rule (D-4, AC-6). First run the greps of D-9's "Pinned rules" over every
  `*.test.mjs` and `*-fixtures.mjs` under `plugins/` (by the literals and by the names `isOwn`,
  `ownBrings`, `ownLines`, `sharedLines`, `which touches`, `ownMergedReadout`), and add to D-9 a row
  for any test that pins the replaced rule and that D-9 lacks, before editing one. In
  `plugins/openspec/hooks/deliver-check.mjs`, add the line-merge sets to the memoized walk, export
  `contentTouched`, and make `staleness` count a `fromBase` path only when `contentTouched` is true
  for the merge that brings it; reason strings unchanged. Write T-6 to T-12 in the own-files
  section of `plugins/openspec/hooks/deliver-check.test.mjs`, with a hand-resolved-merge helper in
  `plugins/openspec/hooks/deliver-check-fixtures.mjs` if two tests need it. Replace the test
  `own-files AC-1 rule: the base commits a merge brings in are exempt unless they touch an own file`
  as D-9 says (its first half under its new name, its second half as T-8), and edit, keeping their
  names and assertions, the D-9 rows `own-files AC-1 next`, `own-files AC-2 rule` (both) and
  `own-files AC-3 rule` of the same file. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(own-files|own-files-by-content) " plugins/openspec/hooks/deliver-check.test.mjs`
  passes.
- [x] 1.4 The stage text (D-3, AC-1). Edit the `unit-tests` description and gate of
  `plugins/openspec/schemas/devkit/schema.yaml` and `plugins/openspec/schemas/devkit-lite/schema.yaml`,
  copy both into `openspec/schemas/` byte for byte, edit `plugins/core/agents/test-runner.md`
  (description and step 2), `docs/roles.md:94` and the output column of row 9 (Unit tests) of
  the stage table at `docs/coordination-design.md:185` ("the whole suite and its coverage" becomes
  "the declared unit command and its coverage", D-3; the row's test
  `stage-roles docs: the design page marks stages 3, 4, 9, 10 and 11 of its table built in round 16`
  of `change-loop-compozy.test.mjs` pins only `(built, round 16)` and stays as it is), then run
  `node plugins/compozy/kit/scripts/gen-agents.mjs`,
  `node plugins/compozy/kit/scripts/install-kit.mjs .` and `python3 scripts/gen-catalog.py`. Edit the
  regex of `plugins/openspec/hooks/change-loop-compozy.test.mjs:702` (D-9). Write T-16 in
  `plugins/openspec/hooks/test-suite.test.mjs`, and link `test-suite.test.mjs` in
  `scripts/test-map.json` to each file T-16 reads whose key exists and lacks it. Check:
  `cmp plugins/openspec/schemas/devkit/schema.yaml openspec/schemas/devkit/schema.yaml` and the
  same for `devkit-lite` exit 0; `git diff --stat .compozy` lists only
  `.compozy/agents/test-runner/AGENT.md` and `.compozy/kit-manifest.json`;
  `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  pass; `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-1|change-loop docs|stage-roles docs)"` passes;
  `git grep -n "whole suite and its coverage" -- . ":(exclude)openspec/changes"` prints nothing;
  `openspec/config.yaml` still has no `tests:` key under `devkit:`.
- [x] 1.5 The pinned staleness tests in the other files (D-9, AC-6). Edit, as D-9's table says and
  keeping their names and assertions, `own-files AC-8 ci` in `deliver-check-cli.test.mjs`;
  `own-files AC-2 stages` in `flow-check.test.mjs`; `delivery-train own-files AC-8` in
  `delivery-train-after.test.mjs`. Write T-13 in `flow-check.test.mjs` and T-14 in
  `deliver-check-cli.test.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(own-files|own-files-by-content|delivery-train own-files) "`
  passes.
- [x] 1.6 The phase-1 texts and records (D-7, AC-1, AC-4, AC-6, AC-7). Edit `CONTRIBUTING.md:42`
  (the runner sentence only; the figures wait for 2.7) and `:44` (the gate-rule sentence);
  `docs/openspec-flow.md` lines 58, 347 and 491; the `--own-files` row of `CLAUDE.md`; the headers
  of ADR 0025, 0026 and 0036; the ADR list of `openspec/config.yaml` (grep the list's other entries
  and any anchored pattern on that line first: `setup AC-2 records` of `guard.test.mjs` pins the
  0026 entry); `MEASURED`, `MEASURED_AT` and `OLD_FIGURES` of `test-suite.test.mjs`; and tick
  `test-private-tmpdir` and `own-files-by-content` in `openspec/roadmap.md`. Check:
  `python3 scripts/check.py` passes;
  `node scripts/test-suite.mjs --test-name-pattern="^(suite-speed AC-7|suite-speed AC-8|setup AC-2 records|own-files AC-9 docs)"`
  passes; `git grep -n -e "ADR \[fast-suite" -- . ":(exclude)openspec/changes"` shows the two
  records' titles, the three `Amended by` lines, the `openspec/config.yaml` entries, the
  `docs/openspec-flow.md` citation and the code comments that cite a record (the header of
  `scripts/test-suite.mjs`, the content rule's comment in `deliver-check.mjs`), and no numbered form.
- [x] 1.7 The waits the load cannot run out (D-11, coordinator decision 5, AC-4, AC-2). First run
  the three searches of D-11 over `plugins/**/*.test.mjs`, `plugins/**/*-fixtures.mjs` and
  `scripts/`, and commit `openspec/changes/fast-suite/proof/fixed-waits.txt`: the searches verbatim,
  the head sha, then one row per hit (`<file>:<line>`, the wait as written, its class W1 to W4 of
  D-11, what this task does with it). In `plugins/openspec/hooks/conduct-check.test.mjs`, add the
  constant `FLIP_CAP` beside `watchEnv` and pass it, in place of `watch: 0.05`, in the flip half of
  the two W1 tests of D-11's table (`conduct: --watch returns when a per-call fixture flips the
  checks, and at the cap with watch.timedOut` and `conduct: --change <id> --watch returns the
  recomputed single row when the checks flip (AC-2)`); the first test's `res.watch.minutes`
  assertion compares with `FLIP_CAP`. Every other line of both tests stays as it is: their names,
  the `waitingOnChecks(3)` fixture, the timeout halves at `watch: 0.01` and the first test's
  `Date.now() - started < 20000` bound. A W1 hit that D-11's table lacks gets the same edit in the
  same commit, and its row in `proof/fixed-waits.txt` names it; a hit of W2 to W4 is listed and
  left as it is. The commit message names each edited test's invariant, layer and suite from
  D-11's table (CLAUDE.md). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^conduct: (--watch|--change <id> --watch)" plugins/openspec/hooks/conduct-check.test.mjs`
  passes; `git diff cd0bdb02 -- plugins/openspec/hooks/conduct-check.test.mjs | grep -E "^[-+]test\("`
  prints nothing; `grep -c "^test(" plugins/openspec/hooks/conduct-check.test.mjs` prints `124`,
  the count on `cd0bdb02`; `proof/fixed-waits.txt` has a row for each hit of the three searches;
  `python3 scripts/check.py` passes.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-4, AC-6).

## 2. Cheaper fixtures, splits and the measured figures (phase 2)

- [x] 2.1 Conductor: the profile (D-5). For each file above 180 s in `proof/base-whole.txt`, run
  it alone with the counting shims of D-5 and a fresh real-path `TMPDIR` under `/var/tmp`, and
  commit `openspec/changes/fast-suite/proof/profile.txt`: per file its seconds alone, its tests,
  its `gh`, `git` and Node starts, and the shims' text. Check: one row per such file (AC-5, AC-2).
- [x] 2.2 The fake `gh` fast path (D-5 L1). In `plugins/openspec/hooks/test-fixtures.mjs`, write
  `bin/gh` as the bash script and `bin/gh-node.cjs` as the current Node script, and make `set()`
  also write the fast path's parts. No test file changes. Check: every test file that calls
  `fakeGh()` passes alone with `node scripts/test-suite.mjs <file>` (the 13 files of
  `grep -rl "fakeGh()" plugins --include='*.test.mjs'`); a rerun of `release-tags.test.mjs` with the
  2.1 shims shows fewer Node starts than `proof/profile.txt` and the same test count (AC-2).
- [x] 2.3 Conductor: the re-measure and the levers (D-5, D-6). Run the whole suite once (as D-1
  says), and commit `openspec/changes/fast-suite/proof/levers.txt`: per file its seconds, the lever
  it gets (none, L2, L3) by D-5's rules, and for each L3 file its parts by section heading. When the
  projected run after L2 and L3 is still above 300 s, stop and report the measures to the
  coordinator before 2.4. Check: the file names a lever for every file above 180 s (AC-5, AC-2).
- [ ] 2.4 The repository template (D-5 L2), only for the files `proof/levers.txt` names. In
  `plugins/openspec/hooks/test-fixtures.mjs`, build `gitRepo()`'s first state once per argument set
  at module level and copy it per call. Check: each named file passes alone and its time alone is
  lower than in `proof/profile.txt`; or "no file needs L2" is recorded in `proof/levers.txt` (AC-2).
- [ ] 2.5 The splits (D-6), only for the files `proof/levers.txt` names. Split each at its section
  headings into `<name>-<part>.test.mjs` with its helpers in `<name>-fixtures.mjs`, and in the same
  commit edit `scripts/test-map.json` (every list and `slow`). Check: per split file, the sorted test
  names of its parts, run alone with `--reporter=tap`, equal the old file's; `mapProblems` is empty
  (`node scripts/test-suite.mjs --own-files` refuses no map); the old file is gone (AC-5).
- [ ] 2.6 Conductor: the AC-3 probe (D-10). Make the two scratch worktrees of D-10 on the head and
  commit `openspec/changes/fast-suite/proof/gate-pair.txt` (the probe section). Check: the file holds
  both runs' `selected`, `hold:` and `suite:` lines; when the `change-loop.mjs` run is above 120.0 s,
  the conductor reports the two times to the coordinator before phase 3 (AC-3).
- [ ] 2.7 Conductor: the whole run and the figures (D-1, D-7, AC-2, AC-5, AC-7). Run the whole suite
  as D-1 says, commit `openspec/changes/fast-suite/proof/head-whole.txt` and
  `openspec/changes/fast-suite/proof/same-tests.txt` (D-1's comparison, both diffs empty), and write
  the measured figures into `CLAUDE.md` (the whole-suite row of D-7), `CONTRIBUTING.md:42` (the time,
  the observed `M:SS` and sha, the 180 s bound) and the end of `docs/openspec-flow.md`'s line-347
  paragraph (D-7, with the AC-3 minutes of 2.6). Check: the `suite:` line is at or under 300.0 s with `0 fail`; every file's seconds are at
  or under 180.0; `node scripts/test-suite.mjs --test-name-pattern="^suite-speed AC-8"` passes;
  `python3 scripts/check.py` passes.
- [ ] 2.8 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-2,
  AC-5, AC-7).

## 3. The hub links and the final measures (phase 3, after `test-map-hub-links` is archived)

- [ ] 3.1 Conductor: the dependency. Fetch and merge `origin/main`, then run
  `ls openspec/changes/archive | grep -- '-test-map-hub-links$'`. When it prints nothing, stop
  phase 3 and tell the coordinator that `test-map-hub-links` is not archived yet. When the merge
  moved or split a file this plan names, edit `proposal.md` and `tasks.md` in the same commit
  (CLAUDE.md). Check: the archive folder exists; `git status --short` is clean after the merge
  commit (AC-8).
- [ ] 3.2 Conductor: the six selections before (D-10). For each of the six scripts of D-8, run
  `selectTests` for a branch whose only own file is that script, on the head, and commit
  `openspec/changes/fast-suite/proof/before-selection.txt` with the selected files and their count
  out of the suite's files. Check: six sections, each with a count (AC-8).
- [ ] 3.3 Conductor: the classes (D-8). Run the coverage method of D-8 for the six scripts and
  commit `openspec/changes/fast-suite/proof/hub-coverage.txt` (with the script verbatim) and
  `openspec/changes/fast-suite/proof/hub-classes.txt` (one row per test and script: class, how
  decided, beyond-load count, link). Check: every test listed in `before-selection.txt` has a row
  (AC-8).
- [ ] 3.4 The hub keys (D-8). Write T-15 in `plugins/openspec/hooks/test-suite.test.mjs` (red on
  the current map), then edit the six keys of `scripts/test-map.json` to the kept links of
  `proof/hub-classes.txt`, and the hub-key sentence of `CONTRIBUTING.md:44`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-8|test-map-hub-links)"` passes;
  `mapProblems` is empty; `python3 scripts/check.py` passes (AC-8).
- [ ] 3.5 Conductor: the six selections after and the exit check (D-8, D-10). Commit
  `openspec/changes/fast-suite/proof/after-selection.txt` in the form of `before-selection.txt`.
  Check: each of the six counts is at most half the suite's files; when one is above, stop before
  the gate and report the six counts to the coordinator (AC-8).
- [ ] 3.6 The validation commands. Run `python3 scripts/gen-catalog.py --check`,
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `claude plugin validate .` and
  `openspec validate fast-suite --strict`. Check: each exits 0.
- [ ] 3.7 Conductor: the final AC-3 pair (D-10), after the last merge of the base. Run the gate
  pair again and add its section to `proof/gate-pair.txt`. Check: the `change-loop.mjs` run's
  `suite:` seconds are at or under 120.0 (AC-3).
- [ ] 3.8 Conductor: the final whole run (D-1), after the last merge of the base. Re-make the base
  copy when the merge moved `origin/main`, run the whole suite, update `proof/head-whole.txt` and
  `proof/same-tests.txt`, and update the figures of 2.7 in the three documents when they moved.
  Check: as in 2.7 (AC-2, AC-5, AC-7).
- [ ] 3.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-3,
  AC-8).

## Workflow follow-up

- The `check` job of the change's own pull request runs `--own-files` and is green; only CI shows it.
- The train's pull request runs the whole suite and is green; only the train shows it.
- After the archive, the `fast-suite` line of `openspec/roadmap.md` is ticked by the archive step.
