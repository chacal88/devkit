<!-- devkit-stage tasks result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Tasks

Change: `fast-suite` · Date: 2026-11-28 · Owner: Kaue (chacal88) · Base: `origin/main` at
`6f03a57c` (the branch was opened on it and has merged nothing yet) · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `decisions.md`, `release.md`, `specs/`)

Every name, text, rule, output line and test is in `design.md`: D-1 the measures, D-2 the runner,
D-3 the stage text, D-4 the content rule, D-5 the fixtures, D-6 the splits, D-7 the texts and
records, D-8 the hub links, D-9 the tests and the pinned rules, D-10 the proofs, D-11 the waits the
load cannot run out, D-12 the scanners (rule S8), D-13 the live files and the agent files. The
implementer copies them and makes no design choice; a measure that asks for a choice the design
does not make stops the task and goes to the coordinator. D-14 the direct tier, D-15 the direct
entries, D-16 where the gates run.

Revised on 2026-11-28 for coordinator decisions 6 and 7 (`requirements.md`): phase 2 from 2.4 on and
phase 3 are re-planned, AC-2 and AC-5 are restated as measured (`proposal.md`), and the owner's
5 minutes is reported as not reachable with this change's levers. Revised again on 2026-11-28 for
coordinator decision 8, phase 3 only: tasks 3.7 to 3.10 are new, the old 3.7 is now 3.11, the old
3.8 to 3.11 are now 3.12 to 3.15, and 3.13 runs two pairs. This file's own gates (1.8, 2.9, 3.15) keep the
full `--own-files`, as approved; the direct tier is for plans written after the change lands
(D-16). Revised on 2026-11-28 for coordinator decision 9, after task 3.3: AC-8 is restated as
measured (`proposal.md`), task 3.11 records the six hub counts and no longer stops on more than
half, and no task is added or renumbered; 3.4 applies the classes, then 3.7 to 3.9 the direct tier.
Revised on 2026-11-28 for coordinator decision 10, after task 3.9's probe: AC-3 is restated as
measured (`proposal.md`; direct 394.9 s and 428.9 s, full 1001.9 s and 1261.4 s, 120 s not met),
no task stops on 300 s any more, task 3.10 is new (the `slow-files-split-2` line of
`openspec/roadmap.md`), the old 3.10 to 3.15 are now 3.11 to 3.16, and the final pair (3.14) runs
only when a merge of the base came in after 3.9's head. This file's own gates are now 1.8, 2.9
and 3.16, each still the full `--own-files`.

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

Every gate is one backticked command, run as written. A whole run (2.3, 2.5, 2.8, 3.15) runs as a
background command of the tool, never with a shell `&`, under the whole-suite lock of D-1 (it waits
until no other `node scripts/test-suite.mjs` runs on the machine, and the lock is removed after the
run whatever its exit), with `uptime` recorded before and after and the free disk checked
(`df -h /`).

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `unit-tests-stage-selective` | 1.4, 1.6, 1.8 |
| AC-2 | `whole-suite-five-minutes` | 1.1, 1.7, 2.2, 2.3, 2.4, 2.5, 2.8, 3.15 |
| AC-3 | `own-gate-two-minutes` | 1.2, 2.7, 3.7, 3.9, 3.10, 3.11, 3.14, 3.16 (the direct tier 3.7; the direct and evidence-gate pairs in `proof/gate-pair.txt`, 3.9, and the final pair or the note that 3.9's stand, 3.14; the follow-up line for the four files that set the floor 3.10; where the gates run, with the measured minutes, 3.11) |
| AC-4 | `runner-limits-and-waits` | 1.2, 1.6, 1.7 (the search lives in `proof/fixed-waits.txt`; `evidence.md`'s AC-4 row cites it), 1.8 |
| AC-5 | `slow-files-split` | 1.1, 2.1, 2.3, 2.5, 2.6, 2.8, 3.15 |
| AC-6 | `leftover-items-closed` | 1.3, 1.5, 1.6, 1.8 |
| AC-7 | `docs-state-the-rule` | 1.6, 2.8, 3.4, 3.5, 3.6, 3.7, 3.10, 3.11, 3.14, 3.15, 3.16 |
| AC-8 | `map-narrowed` | 3.1 to 3.8, 3.12, 3.16 (the hub links 3.2 to 3.4; the scanners 3.5; the live files and the agent files 3.6; the `direct` key 3.7 and its entries 3.8, derived in `proof/direct-entries.txt`; the before and after selections, the six hubs, their direct tier and the four probes of D-13, live in `proof/before-selection.txt` and `proof/after-selection.txt` (3.2, 3.12); `evidence.md`'s AC-8 row cites the three files) |

## 1. The runner's pace, the stage text and the content rule (phase 1)

- [x] 1.1 Conductor: the baseline (D-1, D-10). Make the base copy with
  `git worktree add --detach /var/tmp/devkit-fast-suite/base origin/main`, run
  `node scripts/test-suite.mjs --reporter=tap` there, and keep its output as
  `/var/tmp/devkit-fast-suite/base.tap`. Commit
  `openspec/changes/fast-suite/proof/base-whole.txt` with the command, the base sha, the core
  count, `uptime` before the run, the per-file summary lines and the `suite:` line. Check: exit 0;
  the `suite:` line ends `0 fail, ...`; one `pass` line per suite file of the base (44 at
  `6f03a57c`); the nine files of AC-5 are listed with their seconds. (Done as the coordinator
  ordered: the run on the base was stopped under a load of 124, and `proof/base-whole.txt` holds the
  two figures on record and no `base.tap`; task 2.8 makes the base's test names.)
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
  regex of `plugins/openspec/hooks/change-loop-compozy.test.mjs:701` (D-9). Write T-16 in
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
  (the runner sentence only; the figures wait for 2.8) and `:44` (the gate-rule sentence);
  `docs/openspec-flow.md` lines 58, 347 and 491; the `--own-files` row of `CLAUDE.md`; the headers
  of ADR 0025, 0026 and 0036; the ADR list of `openspec/config.yaml` (grep the list's other entries
  and any anchored pattern on that line first: `setup AC-2 records` of `guard.test.mjs` pins the
  0026 entry); `MEASURED` and `MEASURED_AT` of `test-suite.test.mjs` (`OLD_FIGURES` waits for 2.8, with the
  figures it guards); and tick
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
- [x] 2.4 The repository template in `gitRepo` (D-5 L2, coordinator decision 7), for every file that
  calls it, not per file. In `plugins/openspec/hooks/test-fixtures.mjs`, make the template folder of
  D-5 once at module level (`tmpFolder('devkit-repo-template-')`, `git init -q -b main`, the
  `openspec/changes/archive` folder and the copy of the schemas), and make `gitRepo()` copy it with
  `cpSync` (`.git` included), write `.git/HEAD` for a `branch` other than `main`, then write the
  config, the changes and the files and commit as it does today. No test file changes. Check:
  `git diff --stat cabd4029 -- '*.test.mjs'` prints nothing;
  `node scripts/test-suite.mjs --own-files` passes (it selects the fast users of `test-fixtures.mjs`
  by S3; the slow ones run in 2.5); `grep -c "git(root, 'init'" plugins/openspec/hooks/test-fixtures.mjs`
  prints `0` and the template's `init` is the module-level one (AC-2).
- [x] 2.5 Conductor: the re-measure after L2 (D-1, D-5, D-6). Run the whole suite once under the
  whole-suite lock, as D-1 writes the command, and commit
  `openspec/changes/fast-suite/proof/after-l2.txt`: the command verbatim, the head sha, `uptime`
  before and after, the exit code, the per-file `pass`/`fail` lines, the `suite:` line, the summed
  per-file seconds, the floor (summed seconds divided by the `concurrency` of the `suite:` line, and
  divided by 14), and, for each of the nine files of AC-5 still above 180.0 s in this run, its parts
  by section heading, each part sized at most 120 s by D-6's rule. No stop on 300 s: the figure is
  recorded as measured (decision 7). Check: exit 0 and `0 fail`; the file names a part list or
  "none" for each of the nine files (AC-5, AC-2).
- [x] 2.6 The splits (D-6), only for the files of AC-5 that `proof/after-l2.txt` names above 180.0 s.
  Split each at its section headings into the parts the proof lists, `<name>-<part>.test.mjs`, with
  its helpers in `<name>-fixtures.mjs`, and in the same commit edit `scripts/test-map.json` (every
  `files` list and `slow`, and the `shared` rule for a new fixtures module, D-6). No part takes the
  stem of an existing suite file (D-6). Before the first split, run the grep of D-9's "Stem-resolved
  pins" again and add to D-9 a row for any hit it lacks. In the same commit, edit the stem-resolved
  pins of `plugins/openspec/hooks/test-suite.test.mjs` as D-9 writes them, names kept, none
  dropped: add the top-level `SPLIT_PARTS` table (the parts of `proof/after-l2.txt`); in
  `suite-speed AC-1 the repository suite holds every file the old command ran` (`:157`) expand the
  29 names of `ran` through it (the count check stays 29); in `test-map-hub-links AC-1 AC-2 AC-3
  AC-4 the repository's map links no slow test to a document, ...` (`:1083`) expand a split stem of
  `dropped` and `readers` through it and check every part of `change-loop.test.mjs` and
  `deliver-check.test.mjs` in the two "keeps its own test" assertions; in `KEPT_HUB_READERS`
  (`:1125-1139`, read by `test-map-hub-links AC-3 ...` and `AC-4 ...` at `:1171-1177`) replace a
  split stem by the stems of the parts the map edit links to that hub, literally. A part of a hub's
  own test that does not reach the hub stops the task: the conductor reports it before an assertion
  is loosened. When the proof names none, write "no file of AC-5 is above 180 s after L2" at its end
  and change nothing else. Check: per split file, the sorted test names of its parts, run alone with
  `--reporter=tap`, equal the old file's;
  `node scripts/test-suite.mjs --test-name-pattern="^(suite-speed AC-1|test-map-hub-links|selective-tests-by-map-2 AC-9 AC-2 T-16)"`
  passes; `node scripts/test-suite.mjs --own-files` refuses no map and passes; the old file is gone
  (AC-5).
- [x] 2.7 Conductor: the AC-3 probe (D-10). Make the two scratch worktrees of D-10 on the head and
  commit `openspec/changes/fast-suite/proof/gate-pair.txt` (the probe section). Check: the file holds
  both runs' `selected`, `hold:` and `suite:` lines; when the `change-loop.mjs` run is above 120.0 s,
  the conductor reports the two times to the coordinator before phase 3 (AC-3).
- [x] 2.8 Conductor: the whole run and the figures (D-1, D-7, AC-2, AC-5, AC-7). Under one
  whole-suite lock, run the base copy's names (D-1, "Same test names") and the head's whole suite,
  commit `openspec/changes/fast-suite/proof/head-whole.txt` (the command, both shas, `uptime` before
  and after, the per-file lines, the `suite:` line, the summed seconds and the floor at the run's
  `concurrency` and at 14) and `openspec/changes/fast-suite/proof/same-tests.txt` (D-1's comparison,
  both diffs empty), and write the measured figures into `CLAUDE.md` (the whole-suite row of D-7),
  `CONTRIBUTING.md:42` (the time, the observed `M:SS` and sha, the floor sentence of D-7, the 180 s
  bound) and the end of `docs/openspec-flow.md`'s line-347 paragraph (D-7, with the AC-3 minutes of
  2.7), and add `'about 10 ' + 'minutes'` to `OLD_FIGURES` of `test-suite.test.mjs` (D-7). The
  figures are the run's, whatever they are: the task does not stop on 300 s, and the
  documents do not claim 5 minutes (decision 7). Check: the `suite:` line ends `0 fail, ...`; the
  minutes written in the three documents are the run's `suite:` seconds rounded up; every file
  above 180.0 s in the run is listed in `proof/head-whole.txt` with its seconds;
  `node scripts/test-suite.mjs --test-name-pattern="^suite-speed AC-8"` passes;
  `python3 scripts/check.py` passes.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-2,
  AC-5, AC-7).

## 3. The map: hub links, scanners, live files and agent files, the direct tier, and the final measures (phase 3, after `test-map-hub-links` is archived)

- [x] 3.1 Conductor: the dependency. Fetch and merge `origin/main`, then run
  `ls openspec/changes/archive | grep -- '-test-map-hub-links$'`. When it prints nothing, stop
  phase 3 and tell the coordinator that `test-map-hub-links` is not archived yet. When the merge
  moved or split a file this plan names, edit `proposal.md` and `tasks.md` in the same commit
  (CLAUDE.md). Check: the archive folder exists; `git status --short` is clean after the merge
  commit (AC-8).
- [x] 3.2 Conductor: the selections before (D-10, D-13). For each of the six scripts of D-8, and for
  each of the four probes of D-13 (a new suite test file, `openspec/roadmap.md`,
  `openspec/config.yaml`, an agent file with no key), run `selectTests` for a branch whose only own
  file is that path, on the head, and commit `openspec/changes/fast-suite/proof/before-selection.txt`
  with the selected files (or the whole-suite reason) and their count out of the suite's files.
  Check: ten sections, each with a count or a reason (AC-8).
- [x] 3.3 Conductor: the classes (D-8). Run the coverage method of D-8 for the six scripts and
  commit `openspec/changes/fast-suite/proof/hub-coverage.txt` (with the script verbatim) and
  `openspec/changes/fast-suite/proof/hub-classes.txt` (one row per test and script: class, how
  decided, beyond-load count, link). Check: every test of the six hub sections of
  `before-selection.txt` has a row (AC-8).
- [x] 3.4 The hub keys (D-8). Write T-15 in `plugins/openspec/hooks/test-suite.test.mjs` (red on
  the current map), then edit the six keys of `scripts/test-map.json` to the kept links of
  `proof/hub-classes.txt`, and the hub-key sentence of `CONTRIBUTING.md:44`. In the same commit,
  edit the two lists of `KEPT_HUB_READERS` in `plugins/openspec/hooks/test-suite.test.mjs`
  (`:1125-1139`, read by `test-map-hub-links AC-3 the map links plugins/openspec/hooks/change-loop.mjs
  to exactly its kept readers` and `test-map-hub-links AC-4 ... deliver-check.mjs ...` at
  `:1171-1177`) to the kept rows of `proof/hub-classes.txt` for `change-loop.mjs` and
  `deliver-check.mjs`, part stems where 2.6 split a file, and its comment to name fast-suite D-8 as
  their source (D-9): the exact comparison, `suiteStem` and both names stay, and neither test is
  dropped. The `dropped` table and the "keeps its own test" assertions of `:1083` stay as 2.6 left
  them (D-8 drops more links, it re-adds none). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-8|test-map-hub-links)"` passes;
  `node scripts/test-suite.mjs --own-files` refuses no map; `python3 scripts/check.py` passes (AC-8,
  AC-7).
- [x] 3.5 The scanners (D-12, coordinator decision 6). First run the greps of D-12's "Pinned
  selection rules" and add to D-9 a row for any test that pins a selection rule or the map's keys
  and that D-9 lacks, before editing one. Write T-17 to T-21 and T-23 in
  `plugins/openspec/hooks/test-suite.test.mjs` and see each fail; then, in `scripts/test-suite.mjs`,
  add `scanners` to `MAP_KEYS`, check it in `mapProblems`, add rule S8 to `selectTests` with its
  `scanned` predicate, default `scanners: []` in the `--own-files` call, and update the header and
  `selectTests` comments; add the `scanners` list of D-12 to `scripts/test-map.json`; edit the
  unknown-key literal of `selective-tests-by-map-2 AC-9 T-15 M7 ...` and the S-rule comment above
  `SELECT_SUITE` (D-9); and edit `CONTRIBUTING.md:44` as D-12 writes it. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-8|selective-tests-by-map-2|test-map-hub-links|suite-speed AC-3|test-fixture-cleanup AC-3)"`
  passes; `node scripts/test-suite.mjs --own-files` prints a `selected` line for each of the three
  scanners by a test file of the branch; `python3 scripts/check.py` passes (AC-8, AC-7).
- [x] 3.6 The live files and the agent files (D-13, coordinator decisions 6 and 7). Run the two
  greps of D-13 and commit `openspec/changes/fast-suite/proof/live-readers.txt` and
  `openspec/changes/fast-suite/proof/agent-readers.txt` (the greps verbatim, the head sha, one row
  per hit: file and line, live or scratch for the first, literal, computed or folder-wide for the
  second, and the key it feeds). Write T-22 in `plugins/openspec/hooks/test-suite.test.mjs` and see
  it fail. Then edit `scripts/test-map.json`: the `openspec/roadmap.md` and `openspec/config.yaml`
  keys list every live reader; every agent file with a reader has an exact key listing its
  readers; the folder key `plugins/core/agents/` lists the folder-wide readers. Edit the
  `test-map-hub-links AC-1 AC-2 AC-3 AC-4 ...` test as D-13 writes it (name kept) and the
  document-key sentence of `CONTRIBUTING.md:44`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-8|test-map-hub-links|selective-tests-by-map-2 AC-9)"`
  passes; `node scripts/test-suite.mjs --own-files` refuses no map; `python3 scripts/check.py`
  passes (AC-8, AC-7).
- [x] 3.7 The direct tier (D-14, coordinator decision 8). First run the greps of D-14's "Pinned
  selection rules" and add to D-9 a row for any test that pins a selection rule, the map's keys, the
  arguments or `USAGE` and that D-9 lacks, before editing one. Write T-24 to T-31 in
  `plugins/openspec/hooks/test-suite.test.mjs` (the helper `pick` gains its optional `tier` and the
  `direct: {}` default, D-9) and see each fail on the code before the task; then, in
  `scripts/test-suite.mjs`, add `--direct` to `parseArgs` with its two refusals, `direct` to
  `MAP_KEYS`, the M7 and M8 faults to `mapProblems`, the `tier` argument and D-R2 to `selectTests`,
  the tier to `selectOwn`, `selectionLines` and `main`, and the `tier:` line, `USAGE` and the two
  comments, as D-14 writes them. Edit the unknown-key literal of `selective-tests-by-map-2 AC-9 T-15
  M7 ...` to `(slow, shared, files, scanners, direct)` and the S-rule comment above `SELECT_SUITE`
  (D-9), and `CONTRIBUTING.md:44` as D-14 writes it (five keys, the `direct` key, the `--direct`
  sentences, M8). `scripts/test-map.json` gets no `direct` key yet. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-3|fast-suite AC-8|selective-tests-by-map-2|suite-speed AC-1)"`
  passes; `node scripts/test-suite.mjs --own-files --direct` runs and prints its `tier: direct` line
  before its `selected` lines; `node scripts/test-suite.mjs --direct` exits 2 and prints
  `--direct needs --own-files`; `python3 scripts/check.py` passes (AC-3, AC-8, AC-7).
- [x] 3.8 The direct entries (D-15). Derive the entries again on the head by D-15's rule and commit
  `openspec/changes/fast-suite/proof/direct-entries.txt` as D-15 writes it (the rule, the head sha,
  the hook scripts, one row per test file of `plugins/openspec/hooks/` with its rule, its script, its
  subject line and the reference counts, and the counting script verbatim). When a test file or a
  hook script that D-15's table lacks needs a subject choice, or a direct test of the table is not in
  its key's `files` list after task 3.4, stop before the map is edited and report the rows to the
  coordinator. Write T-32 in `plugins/openspec/hooks/test-suite.test.mjs` (its `DIRECT_ENTRIES` and
  `NO_DIRECT` tables are D-15's, as the proof confirms them) and see it fail; then add the `direct`
  key to `scripts/test-map.json` with those entries. Check: the proof has a row for each
  `plugins/openspec/hooks/*.test.mjs` on disk; `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-8|selective-tests-by-map-2 AC-9)"`
  passes; `node scripts/test-suite.mjs --own-files` refuses no map; `python3 scripts/check.py`
  passes (AC-8).
- [x] 3.9 Conductor: the direct probe (D-10, coordinator decision 8). After 3.8's commit, make the
  two scratch worktrees of D-10 on the head again, run the direct pair, then the evidence-gate pair,
  under one whole-suite lock, as D-10 writes them, and add both sections to `proof/gate-pair.txt`.
  Check: the file holds both sections with both runs' `tier:` (direct pair only), `selected`,
  `hold:` and `suite:` lines; both pairs exit 0; probe-a's direct `suite:` seconds are written as
  measured, with the seconds of each selected file above 120 s (AC-3). (Done at `97478afd`: direct
  394.9 s for `change-loop.mjs`, 17 files, and 428.9 s for `deliver-check.mjs`, 14 files; full
  1001.9 s and 1261.4 s. The direct figure was above decision 8's 300 s, so the change stopped and
  the four figures went to the coordinator; coordinator decision 10 lifts that stop, the figures
  ship as measured, and no later task stops on 300 s.)
- [x] 3.10 The follow-up line (D-7 "Roadmap", coordinator decision 10). In `openspec/roadmap.md`,
  under "Round 29", add right after the `fast-suite` line the one line D-7 writes for
  `slow-files-split-2`, and no other edit of the file. Then run the tests that read the live
  roadmap (`proof/live-readers.txt`: `change-loop-post-merge.test.mjs:497`,
  `change-loop-compozy.test.mjs:382` and `:1138`, `change-loop-remote-state.test.mjs:382`; the
  key's fourth file, `guard.test.mjs`, reads no live roadmap and runs at the evidence gate). Check:
  `grep -c "^- \[ \] slow-files-split-2 (after: fast-suite) — " openspec/roadmap.md` prints `1`;
  `node scripts/test-suite.mjs --test-name-pattern="^(post-merge-validate 3: the roadmap line|change-loop docs: the design records the answers|stage-roles docs: the roadmap line of stage-roles|jira-entry AC-10 )" plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-remote-state.test.mjs`
  passes with 4 tests; `python3 scripts/check.py` passes (AC-3, AC-7).
- [x] 3.11 Where the gates run, with the measured minutes (D-16, coordinator decision 10). First run
  `grep -rnE "Test command|Gates: |for a phase gate|gates, proof|selective gate part|--own-files --direct" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs'`
  and add to D-9 a row for any test that pins one of the texts D-16 edits and that D-9 lacks, before
  editing one. Write T-33 in `plugins/openspec/hooks/test-suite.test.mjs` and see it fail. Then edit,
  as D-16's table writes them, the `Gates:` line of `openspec/config.yaml` (the `Test command:`
  line and `rules.tasks` stay), the `--own-files` row of `CLAUDE.md`, the new `--direct` row after
  it and the working rule on the selective part, the gate sentences of `CONTRIBUTING.md:44`, and the
  sentence of `docs/openspec-flow.md:347` that task 2.8 wrote. The minutes are task 3.9's, as
  measured: D = 7 (probe-a's direct 394.9 s, rounded up) and E = 17 (probe-a's full 1001.9 s), each
  with the reason clause of D-16 (the direct tier cannot end before its largest selected test file);
  the whole-suite figure of 2.8 stays. No schema, skill, hook, agent, CI or template file is edited
  (D-16). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-3|selective-tests-by-map-2 AC-5|suite-speed AC-8|own-files AC-9 docs)"`
  passes; before the commit, `git diff --stat HEAD -- plugins .github` lists only
  `plugins/openspec/hooks/test-suite.test.mjs`; `git grep -n "about 7 minutes for a change on" -- CLAUDE.md CONTRIBUTING.md docs/openspec-flow.md`
  prints one line per file, and `git grep -n "about 17 minutes" -- CLAUDE.md CONTRIBUTING.md docs/openspec-flow.md`
  one line per file; `python3 scripts/check.py` passes (AC-3, AC-7).
- [x] 3.12 Conductor: the selections after and the exit checks (D-8, D-10, D-13, D-15). Commit
  `openspec/changes/fast-suite/proof/after-selection.txt` in the form of `before-selection.txt`, plus
  one section per hub of D-8 for the direct tier (`selectTests` with `tier: 'direct'` for a branch
  whose only own file is that hub). The file opens with the six hub counts out of the suite's
  files and states plainly that four of the six still select more than half the suite (40, 53, 52,
  38, 4 and 29 of 70 at task 3.3's head) and that the direct tier, not the narrowed map, is what
  brings the phase gate down; the `evidence.md` row of AC-8 the verifier writes from it states the
  same (coordinator decision 9). Check: each of the six hub counts equals its hub's kept rows of
  `proof/hub-classes.txt` and is recorded as measured, with no stop on a count above half the
  suite (D-8); each direct section selects exactly the hub's entry of `proof/direct-entries.txt`; the new
  test file selects itself and the three scanners; `openspec/roadmap.md` selects
  `change-loop-remote-state.test.mjs`; `openspec/config.yaml` selects every live reader of
  `proof/live-readers.txt`; the agent probe selects the folder key's list, not the whole suite. When
  one check fails, stop before the gate and report the sixteen sections to the coordinator (AC-8).
- [x] 3.13 The validation commands. Run `python3 scripts/gen-catalog.py --check`,
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `claude plugin validate .` and
  `openspec validate fast-suite --strict`. Check: each exits 0.
- [x] 3.14 Conductor: the final AC-3 measure (D-10, coordinator decision 10), after the last merge of
  the base and before the evidence stage, once. When a merge of the base came in after 3.9's head
  (`git rev-list --merges 97478afd..HEAD` prints a commit: the branch merges only its base), run the direct pair and
  the evidence-gate pair once more, as D-10 writes them, and add their sections to
  `proof/gate-pair.txt`; otherwise run nothing, and 3.9's sections are the final measure. Either way
  end `proof/gate-pair.txt` with the closing section of D-10: the final figures (this run's, or
  3.9's), that AC-3's 120 s is not met, the reason (the largest selected files, with their seconds
  in the final direct run), that coordinator decision 10 lifted 3.9's stop, and the follow-up
  `slow-files-split-2` (task 3.10). The documents keep 3.9's minutes (7 and 17) unless this run's
  probe-a seconds, rounded up to minutes, differ; then update D and E in `CLAUDE.md`,
  `CONTRIBUTING.md:44` and `docs/openspec-flow.md:347` in the same commit. The `evidence.md` row of
  AC-3 the verifier writes cites this section and states the same plainly. Check: the closing
  section exists; a pair that ran exits 0 on both sides; the minutes in the three documents equal
  the final probe-a seconds rounded up; `python3 scripts/check.py` passes (AC-3, AC-7).
- [x] 3.15 Conductor: the final whole run (D-1), after the last merge of the base. Re-make the base
  copy when the merge moved `origin/main`, run the base's names and the whole suite under one
  whole-suite lock, update `proof/head-whole.txt` and `proof/same-tests.txt`, and update the figures
  of 2.8 in the three documents when they moved. The proof file and the `evidence.md` rows of AC-2
  and AC-5 the verifier writes from it state plainly: the measured `suite:` seconds; that the
  owner's 5 minutes is not reachable with this change's levers; the floor arithmetic (the summed
  per-file seconds divided by the cap of 10, and by 14: 6336.6 / 10 = 634 s and 453 s at task 2.3,
  and this run's own figures); what a later change needs to go below it (fewer git calls per test:
  in-process git doubles, or repositories shared across files); and each AC-5 file or part above
  180.0 s with its seconds. Check: as in 2.8, and the proof file holds those five statements
  (AC-2, AC-5, AC-7).
- [x] 3.16 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-3,
  AC-7, AC-8).

## Workflow follow-up

- The `check` job of the change's own pull request runs `--own-files` and is green; only CI shows it.
- The train's pull request runs the whole suite and is green; only the train shows it.
- After the archive, the `fast-suite` line of `openspec/roadmap.md` is ticked by the archive step.
