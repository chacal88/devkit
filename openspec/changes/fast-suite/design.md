<!-- devkit-stage design result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Design

Change: `fast-suite` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`; the specs under `specs/`).
Base: `origin/main` at `6f03a57c`. "The record" is `docs/adr/fast-suite.md`, cited
`ADR [fast-suite]`; "the content record" is `docs/adr/fast-suite-own-files-by-content.md`, cited
`ADR [fast-suite-own-files-by-content]`. Both are the adr-author's drafts listed in `decisions.md`;
this plan cites them and does not edit their decisions.

## Context

See `proposal.md`, "Why". The facts the approach rests on, read on the base:

- **The runner** (`scripts/test-suite.mjs`, 593 lines). `parseArgs` defaults `concurrency` to
  `availableParallelism()` (line 280). `runPool(order, concurrency, state, runOne)` (line 428)
  starts files while fewer than `concurrency` run, and never reads the machine's load. The order is
  by file size, largest first (line 541). The summary's last line is
  `suite: <n> files, <t> tests, <p> pass, <f> fail, <s>s, concurrency <c>` (line 470).
- **Where the time goes.** The whole run of `test-map-hub-links` at `ad182dd2`
  (`openspec/changes/test-map-hub-links/proof/head-whole.txt`, load 3.86 before the run, no other
  suite running, 14 cores) took 735.1 s wall clock. Its per-file times add up to 8230 s, so the pool
  was already full for most of the run: splitting files alone cannot bring 735 s to 300 s, and the
  total work has to fall. Twenty files took more than 180 s, from `deliver-check.test.mjs` (735 s)
  down to `flow-check.test.mjs` (198 s). A count made while this plan was written (on the machine,
  under a load of about 41, so only the counts are kept and not the time): the 47 tests of
  `plugins/openspec/hooks/release-tags.test.mjs` started 1228 `gh` processes, each a Node process
  (the fake `gh` of `test-fixtures.mjs` line 78 is `#!/usr/bin/env node`), 1544 `git` processes and
  7 runs of `deliver-check.mjs`. One Node start of a trivial script took about 29 ms wall clock
  against about 9 ms for `/bin/sh`, at the same load.
- **The stage text.** Both schemas (`plugins/openspec/schemas/devkit/schema.yaml:475` and `:492`,
  `plugins/openspec/schemas/devkit-lite/schema.yaml:328` and `:345`, and their byte-identical copies
  under `openspec/schemas/`) describe the `unit-tests` stage as "The whole suite and its coverage"
  and gate it on "the whole suite is green". `plugins/core/agents/test-runner.md` says "Runs the
  project's whole unit suite" (description) and "Run `devkit.tests.unit` over the whole suite"
  (step 2). The same texts are in `plugins/compozy/kit/templates/agents/test-runner/AGENT.md` and
  `.compozy/agents/test-runner/AGENT.md` (written by `gen-agents.mjs`), in `docs/catalog.md` and
  `plugins/core/README.md` (written by `gen-catalog.py`), in `docs/roles.md:94` and in
  `openspec/specs/stage-deliverables/spec.md:56`. `plugins/openspec/schemas/*/flow.json` applies the
  stage only when `devkit.tests.unit` is declared, and this repository declares none.
- **The staleness rule.** `staleness` (`plugins/openspec/hooks/deliver-check.mjs:427`) walks the
  commits after the recorded sha. For a commit `fromBase` (a merge of the base on the branch's line,
  or a base commit that merge brings in) it counts a path only when `own.isOwn(path)`, so one own
  path stales the records, whatever the merge did to it. `ownFiles` (line 379) and the CI entry
  (`--ci`) share it. `test-private-tmpdir` is done (coordinator decision 3).
- **The map.** `scripts/test-map.json` links `change-loop.mjs` to 24 suite files, `deliver-check.mjs`
  to 29, `guard.mjs`, `flow-check.mjs` and `train-loop.mjs` to 31 and `conduct-check.mjs` to 32.
  A static grep of the test files and fixtures modules that name each script finds about 30 for
  `change-loop.mjs`, 26 for `deliver-check.mjs`, 26 for `guard.mjs`, 11 for `flow-check.mjs`, 11 for
  `conduct-check.mjs` and one module (`delivery-train-fixtures.mjs`) for `train-loop.mjs`.
  `test-map-hub-links` D-4 measured which tests run the two hub modules beyond loading them
  (`openspec/changes/test-map-hub-links/proof/hub-coverage.txt`); 23 of the 24 test files left on
  `change-loop.mjs` import it themselves.

## Goals / Non-Goals

**Goals:**

- The four behaviours of the proposal, each with its own tests, then the measured figures in the
  documents.
- Every split or re-fixtured test keeps its name and its assertions.
- Each phase ends green on its own gate.

**Non-Goals:**

- A new test runner, a newer Node, or tests that run concurrently inside one file.
- Any change to `--own-files`'s rules S1 to S7 or the map's check M1 to M7.
- A runtime import graph: the map stays a hand-written file (ADR 0036 decision 1; D-8).
- Other map keys than the six hubs, and the stale claim in the own-files paragraph of
  `docs/openspec-flow.md` that the pull request's `check` "runs the suite on the merged ref" (a
  nit, Out of scope).

## Decisions

### D-1 How every figure is measured

- **Machine.** The owner's machine (14 cores). Each whole run starts with no other suite running and
  a 1-minute load average under 4 (`uptime`), free disk checked (`df -h /`). It runs as a background
  command of the tool, never with a shell `&`, with no `TMPDIR` override (`CONTRIBUTING.md:48`).
- **Outputs.** `node scripts/test-suite.mjs --reporter=tap`, its output kept under
  `/var/tmp/devkit-fast-suite/` (never committed), and a proof file under
  `openspec/changes/fast-suite/proof/` that holds the command, the head sha, the `origin/main` sha,
  `uptime` before the run, the per-file summary lines and the `suite:` line.
- **Same test names (AC-2, AC-5).** As `test-map-hub-links` did in `proof/same-tests.txt`: the
  `ok` and `not ok` lines of the TAP output with their subtest path, compared as sorted multisets.
  The head's list equals the base's list once the names of D-9's "added" column are removed from
  the head and the names of its "removed" column from the base. The proof file lists both columns
  and both diffs, and the diffs are empty.
- **The base.** `proof/base-whole.txt` is a whole run of a copy of the branch's current base
  (`git worktree add --detach /var/tmp/devkit-fast-suite/base origin/main`), made in task 1.1, and
  made again in task 3.8 when a merge of the base has moved it.
- **The 3 minutes of AC-5** are the per-file seconds of the AC-2 run's summary, the same run
  (a file must stay at or under 180.0 s there). The 5 minutes of AC-2 are that run's `suite:`
  seconds (at or under 300.0 s).

### D-2 The runner holds its pace (AC-4, `ADR [fast-suite]` decision 2)

In `scripts/test-suite.mjs`:

- `export function defaultConcurrency(cores)`: `Math.max(1, Math.floor(cores * 3 / 4))`, so 1 and
  2 cores give 1, 4 give 3, 8 give 6 and 14 give 10.
- `export function mayStart({ active, cap, load, limit, wait })`: true when `active < cap` and
  either `!wait`, `active === 0` or `load < limit`. A start is never held while none of the
  runner's files runs, so a loaded machine slows the suite and never stalls it.
- `parseArgs` (exported) returns `concurrency: defaultConcurrency(availableParallelism())` and
  `wait: true` with no flag, and `concurrency: <n>` with `wait: false` with `--concurrency=<n>`:
  a given pool is fixed and never waits (`ADR [fast-suite]`, Consequences).
- `runPool(order, pace, state, runOne)` (exported), with
  `pace = { cap, wait, limit, readLoad, pollMs, say }`. Before each start it asks `mayStart` with
  `load = readLoad()`. When the answer is no only because of the load, it prints one line through
  `say`, `hold: load <x.x> at or above <limit>, <n> running`, once per hold, and checks again after
  `pollMs` or when a file ends, whichever comes first. The production values: `limit` is
  `availableParallelism()`, `readLoad` is `() => loadavg()[0]` from `node:os`, `pollMs` is 1000,
  `say` writes to stdout. On a platform whose `loadavg()` is `[0, 0, 0]` nothing is held, and the
  cap still applies.
- The summary's `suite:` line keeps its form, `concurrency <c>` naming the cap or the given `<n>`.
  `USAGE` and the header comment say that `--concurrency=<n>` fixes the pool and turns the wait off,
  citing `ADR [fast-suite]`.
- With a limit equal to the core count, the runner also holds on its own load: with ten files and
  their `git` and `gh` children it keeps the machine at about its core count, which is the "what the
  machine can carry" the owner asked for (question 3). Two gates on one machine each see the
  other's load and share the cores.

Alternatives: a fixed lower default (rejected by the record: wrong both idle and loaded); wait with
no cap (rejected by the record: a burst of starts before the load average rises); a lock per machine
(rejected by the record: AC-3 needs two gates at once); a cap of `cores - 2` (keeps 12 of 14 and
barely changes the burst); reading the load through `uptime` (one more process per start, and its
output differs between the platforms).

### D-3 The stage text (AC-1, `ADR [fast-suite]` decision 1)

The new texts, written as they are here:

- Both schemas, both copies, `description:` of `unit-tests`:
  `The declared unit command and its coverage, run apart from the implementer`.
- Both schemas, both copies, the stage's `Gate:` line:
  `Gate: the declared unit command (devkit.tests.unit) is green and its coverage is within the project's target.`
  The instruction's other lines are unchanged: they already say "Run `devkit.tests.unit`".
- `plugins/core/agents/test-runner.md`, `description:`: "Runs the project's whole unit suite and
  its coverage command" becomes "Runs the project's declared unit command and its coverage
  command"; the rest of the sentence is unchanged. Step 2: "Run `devkit.tests.unit` over the whole
  suite." becomes "Run `devkit.tests.unit` as the project declares it, with nothing added or left
  out."
- `docs/roles.md:94`: "Runs the whole unit suite and the coverage command the project declares"
  becomes "Runs the unit command and the coverage command the project declares".
- `docs/coordination-design.md:185`, row 9 (Unit tests) of the stage table, its output column:
  "the whole suite and its coverage" becomes "the declared unit command and its coverage". The
  rest of the row is unchanged. The only test that reads that row is
  `plugins/openspec/hooks/change-loop-compozy.test.mjs:1070` ("stage-roles docs: the design page
  marks stages 3, 4, 9, 10 and 11 of its table built in round 16"): it pins `(built, round 16)`
  and the absence of `(new)` in the row, not the output column, so it keeps passing and is not
  edited (`git grep -n "whole suite and its coverage" -- '*.test.mjs'` finds nothing).
- The generated copies are written by their generators, never by hand:
  `node plugins/compozy/kit/scripts/gen-agents.mjs` (the kit template), then
  `node plugins/compozy/kit/scripts/install-kit.mjs .` (it reports `update` for
  `.compozy/agents/test-runner/AGENT.md` and rewrites that file's digest in
  `.compozy/kit-manifest.json`, and leaves every other file `same`), and
  `python3 scripts/gen-catalog.py` (`docs/catalog.md`, `plugins/core/README.md`).
- `openspec/specs/stage-deliverables/spec.md` is changed only through this change's delta.

Left as they are, because they stay true: the comment `# the whole unit suite` of
`plugins/openspec/skills/devkit/templates/config.yaml:27` and its quote at
`docs/openspec-flow.md:72` (what a project typically declares), and
`plugins/openspec/skills/devkit/scripts/fixtures/old-setup/config.yaml`, a fixture that holds an
old setup's bytes. This repository's `openspec/config.yaml` still declares no `devkit.tests.unit`
(coordinator decision 1).

### D-4 A merge of the base stales by content (AC-6, `ADR [fast-suite-own-files-by-content]`)

In `plugins/openspec/hooks/deliver-check.mjs`, `staleness` keeps its walk and its reasons. Only
the predicate for a `fromBase` commit `c` changes, from `own.isOwn(f)` to
`own.isOwn(f) && contentTouched(root, M, f)`, where `M` is `c` itself for a merge of the base on
the line and the line merge that brings `c` for a base commit. The new code:

1. **The line merges in the range.** For each merge of the base on the branch's line between the
   recorded sha and the head (the second case of `fromBase`), the set of commits it brings in
   (`rev-list <M^1>..<M^2>`), memoized on `facts` as `ownWalk` already does. A base commit
   (the first case of `fromBase`) is judged through the oldest line merge in the range whose set
   holds it, the merge that brought it into the branch.
2. **`export function contentTouched(root, merge, path)`**, true when the merge counts as touching
   an own path:
   - **Fail safe, true** (the content record's decision 2): `git merge-tree --write-tree
     <M^1> <M^2>` fails or reports a conflict for `path`; or the blob of `path` at M differs from its
     blob in that automatic merge's tree (the merge was resolved or edited by hand there: ADR 0025
     decision 3, an edit the merge made is not something it brought from the base); or `path` is
     missing at M (deleted), or `git diff --numstat` shows it binary on either side; or `path` was
     moved (`git diff --find-renames --name-status <M^1> <M>` lists it as `R`); or any git read
     here throws.
   - **Otherwise**, the branch's own lines are the post-image ranges of
     `git diff -U0 --no-renames <merge-base(M^1, M^2)> <M^1> -- <path>` (a pure deletion is a point
     between two lines), and the merge's change is the pre-image ranges of
     `git diff -U0 --no-renames <M^1> <M> -- <path>`. True when a range of the merge's change
     overlaps a range of the branch's lines, or holds a point of a branch deletion; false otherwise.
     So a base edit to other lines (an archive commit on `CONTRIBUTING.md`), a re-brought text equal
     to the branch's (a stack's merge) and base commits that change a line and put it back all
     leave the path counted as not touched.
3. **A base commit** `c` that touches own path `p` counts only when `contentTouched(root, M, p)` is
   true for the line merge `M` that brings `c`. When that merge's first-parent diff does not hold
   `p`, the merge brought no change to `p` and `c` does not count.
4. The reason strings are unchanged: `<recorded short> is behind <commit short>, which touches
   <path>`, naming the merge for a merge and the base commit for a base commit.
5. No other rule moves: `own` is still `null` with no `origin/<base>`, an unfetched base, a head in
   the base or no merge base (ADR 0025 decision 4), plain commits and the release exemption are
   judged as before, and `--ci` calls the same function (decision 3 of the content record).
   `--own-files`'s selection keeps reading the own paths of `branchOwnPaths`, unchanged.

`git merge-tree --write-tree` needs git 2.38 or later; the machine has 2.50.1, and CI's
`ubuntu-latest` image ships a newer one. An older git makes the call fail, which the rule reads as
"touched": a slower, never a wrong, verdict.

Alternatives: comparing whole blobs (rejected by the content record: it fixes only the re-brought
case); line sets without positions (a moved line would read as unchanged); judging base commits on
their own, as today (an archive commit on a shared document is itself a base commit touching an own
path, so the merge's content rule would never help).

### D-5 Cheaper fixtures (AC-5, AC-2)

Task 2.1 profiles each file that took more than 180 s in `proof/base-whole.txt`, one at a time,
with a `PATH` shim that counts `git` calls and a `NODE_OPTIONS=--require` counter that counts Node
starts by script (the method of the count in "Context"), and records per file: its time alone, its
tests, its `gh`, `git` and Node starts. The levers, in this order:

- **L1, always: the fake `gh` answers without a Node start on its common path.** In
  `plugins/openspec/hooks/test-fixtures.mjs`, `fakeGh()` writes `bin/gh` as a `#!/bin/bash` script
  and the current Node script as `bin/gh-node.cjs`. `set(key, fixture, n)` keeps writing
  `<key>[.<n>].json` and also writes the parts the fast path reads: `<key>[.<n>].out` (the stdout as
  the Node script writes it), `<key>[.<n>].err`, `<key>[.<n>].code` and, with `sleep`,
  `<key>[.<n>].sleep`. The bash script computes the same keys as the Node script (`api-<method>-<route>`,
  the `pr list` keys, `version`, `<a0>-<a1>[-watch]`, the `pr-view-<n>.json` own key), bumps the same
  `<key>.count` file, appends the same JSON line to `calls.log`, and answers from the parts with bash
  builtins only (`read`, `printf`, parameter expansion; `sleep` only when a fixture sets one). It
  `exec`s `node bin/gh-node.cjs "$@"` for every case it does not handle: a `.json` with no parts (a
  test that writes a fixture by hand), the merged-list body read and the merged-list field
  projection (the two `--json` branches of lines 104 to 116), an argument holding a control
  character other than a newline, tab or carriage return, and a missing fixture (the exit 99
  message). The bash script and the Node fallback answer every call byte for byte alike. Nothing in
  a test file changes.
- **L2, where the profile asks for it: one repository template per file.** When task 2.1 shows the
  `git init`, the copy of the schemas and the first commit of `gitRepo()` above 15% of a file's
  time, `gitRepo()` builds that first state once per process and per argument set (config, branch,
  changes, files) at module level, as `CONTRIBUTING.md:48` requires of a shared fixture, and copies
  it (`cpSync` with `.git`) for each call. A test that reads a sha still reads its own repository's
  sha.
- **L3, last: a split.** A file still above 180 s in the whole run after L1 and L2 is split at its
  section headings (D-6).

The re-measure after L1 (task 2.3) decides L2 and L3 for each file, and the proof file records the
decision. A file the plan does not name may need a lever too: the bound is every file of the
whole run, since AC-2's 300 s cannot hold with a file above it.

Alternatives: a fake `gh` server behind a socket client (`nc` differs between macOS and the CI image,
and a server outlives a killed test); passing an in-process `gh` to the product code (changes the
product's call paths the tests prove); a Node startup snapshot (saves too little of the 29 ms).

### D-6 Splits (AC-5)

A split follows `CONTRIBUTING.md:42`: at the file's `// ----` section headings, into
`<name>-<part>.test.mjs` files whose helpers move to `<name>-fixtures.mjs` (a fixtures module that
exists is extended), no test renamed, none moved out of its section. In the same task:

- `scripts/test-map.json`: every `files` list and the `slow` list that named the old file name the
  parts instead (only the parts that a key's script reaches, by the rule of the key's kind), and a
  new fixtures module that a slow part needs is linked by the `shared` rule (S3) as the others are;
  `mapProblems` is empty (CLAUDE.md, the rule on a moved test);
- the `// Invariant ... Suite:` comments of the moved tests keep their text, and the new file's
  header says where its tests came from.

Which files split, and into how many parts, is decided by task 2.3's measure and recorded in
`proof/levers.txt` before the split, a part sized to stay at or under 120 s in a whole run.

### D-7 Texts and records (AC-7, AC-6)

- **`CLAUDE.md`**, the Commands table: the whole-suite row reads "The suite's test files, each in
  its own process, several at once, no more than three quarters of the cores and holding new files
  while the machine's load is at or above its core count (about N minutes on an idle 14-core
  machine; the train and `main` run it, a change runs it only where `CONTRIBUTING.md` asks; run it
  as a background command of the tool, never with a shell `&`)", N the AC-2 minutes rounded up. The
  `--own-files` row adds "the `unit-tests` stage runs the declared `devkit.tests.unit`, none here".
- **`CONTRIBUTING.md:42`**: "The script runs as many files at once as the machine has cores
  (`--concurrency=<n>` on a loaded machine)." becomes "The script runs at most three quarters of the
  machine's cores at once and, while the 1-minute load average is at or above the core count, holds
  the next file (one `hold:` line) until it falls, never while none of its files runs;
  `--concurrency=<n>` fixes the pool and turns the wait off." "The whole run takes about 10
  minutes on an idle 8-core machine; 9:36 observed on a9babd2." becomes "The whole run takes about N
  minutes on an idle 14-core machine; M:SS observed on <sha>." (the AC-2 run). "keep every test file
  under about 300 s" becomes "keep every test file under about 180 s". The `--own-files` paragraph
  (line 44) gains: "A change's gates, proof and runs after a base merge use `--own-files`, and the
  whole suite runs on the train and on `main`; the `unit-tests` stage runs the project's declared
  `devkit.tests.unit`, so a project that wants it selective declares a selective command."
- **`docs/openspec-flow.md`**: the `unit-tests.md` row (line 58) says "The declared unit command's
  run"; line 347's "every merge of the base that brings one of its own files" becomes "every merge
  of the base that brings one of its own files and changes the lines the change made there" (the
  test `own-files AC-9 docs` of `deliver-check-cli.test.mjs` matches the unchanged first part); the
  own-files paragraph (line 491) gains, after its first sentence, "An own file the merge brings
  counts only when the merge changed the lines the branch changed in it, or the file cannot be
  compared (moved, binary, deleted, resolved by hand), so a base edit to other lines of a shared
  document stales nothing (ADR [fast-suite-own-files-by-content], which amends ADR 0025)." Every
  pattern of `own-files AC-9 docs` still matches. The page states no suite time today; line 347's
  paragraph gains, at its end, the gate rule with the figures: "In this repository a change's gates,
  its proof and its runs after a merge of the base run `node scripts/test-suite.mjs --own-files`
  (about M minutes for a change on `change-loop.mjs` beside another gate), and the whole suite (about
  N minutes on an idle 14-core machine) runs on the train and on `main` (ADR [fast-suite])."
  N is the AC-2 minutes and M the AC-3 minutes of the latest pair, each rounded up; task 2.7 writes
  them and 3.8 updates them.
- **Records.** Add `- Amended by ADR [fast-suite] (fast-suite.md)` to the headers of
  `docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md` (after its `- Amended by ADR
  0036` line) and `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md` (after its
  `- Accepted by:` line), and
  `- Amended by ADR [fast-suite-own-files-by-content] (fast-suite-own-files-by-content.md)` to
  `docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md` (after its `- Amended by
  ADR 0036` line). `openspec/config.yaml`'s ADR
  list gains, after the ADR 0036 entry and before the closing parenthesis,
  `; ADR [fast-suite] the unit-tests stage runs the declared command and the runner holds its pace to the machine, amends 0026 and 0036; ADR [fast-suite-own-files-by-content] a merge of the base stales a change only when it changes the text the change wrote, amends 0025`.
  The 0026 entry is not edited (`setup AC-2 records` of `guard.test.mjs` pins it). The delivery
  numbers both records at the merge (ADR 0034 decision 3); no task numbers them.
- **Roadmap.** In `openspec/roadmap.md`, tick `test-private-tmpdir` (done before this change,
  coordinator decision 3) and `own-files-by-content` (built by D-4). The `fast-suite` line is
  ticked by the archive.
- **The figure test.** In `plugins/openspec/hooks/test-suite.test.mjs`, `MEASURED` becomes
  `/about \d+ minutes on an idle \d+-core machine/` and `MEASURED_AT` the same with
  `; \d+:\d{2} observed on [0-9a-f]{7,40}\b` (coordinator decision 4). `OLD_FIGURES` gains
  `'about 10 ' + 'minutes'`. The test's name stays.

### D-8 The hub links (AC-8, last phase)

It starts only after `test-map-hub-links` is archived (task 3.1). For each of the six scripts H
(`change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `flow-check.mjs`, `train-loop.mjs`,
`conduct-check.mjs`, all under `plugins/openspec/hooks/`), each test file T of H's list after
phase 2 is in one class:

- **direct**: T imports H (static or dynamic) or names H's path to spawn, read or link it. Kept.
- **fixture**: T imports a `-fixtures.mjs` or shared helper module that imports, spawns or reads H,
  and the coverage run shows T executing H's functions beyond loading it. Kept.
- **through a product module**: T reaches H only through another product module (it imports a
  script that imports H), or only names H in a text it writes, or loads H through a fixture without
  running it. Dropped.

The coverage run is `test-map-hub-links` D-4's method, run on the phase-2 head for all six scripts
(its baseline and per-file steps, a fresh real-path `TMPDIR` under `/var/tmp`, at most 6 files at
once), and its output and script are copied into `proof/hub-coverage.txt`. The class of each test,
how it was decided and the link it keeps are a table in `proof/hub-classes.txt`, written before the
map is edited.

This differs from `test-map-hub-links` D-4 in one class: a test that runs H only through another
product module was kept there and is dropped here, the alternative that change rejected. AC-8 asks
for it ("by what the test files import or run"), and the train's whole-suite run is the backstop
(ADR 0036 decisions 5 and 6). It is not ADR 0036's rejected "import graph": the selection still reads
only the hand-written map, and the classes are a rule for writing it by hand.

**The exit check.** After the edit, a change whose only own file is each H in turn is selected with
`selectTests`. "Most of the suite" is more than half the suite files at that head. When any H still
selects more than half, phase 3 stops before its gate and the conductor reports the six counts to
the coordinator: the class rule is not widened to reach the count.

`CONTRIBUTING.md:44`'s sentence on hub keys becomes: "the keys of `change-loop.mjs`,
`deliver-check.mjs`, `guard.mjs`, `flow-check.mjs`, `train-loop.mjs` and `conduct-check.mjs` list
only the test files that import, spawn or read the script, or run it through a fixtures module;
a test file that runs it only through another product module is left to the train."

### D-9 Tests

New tests, test first (each fails before its task's code and passes after):

| Id | File | Name | Cases |
|---|---|---|---|
| T-1 | `plugins/openspec/hooks/test-suite.test.mjs` | `fast-suite AC-4 the default pool is three quarters of the cores, at least one` | 1, 2, 4, 8, 14 cores give 1, 1, 3, 6, 10 |
| T-2 | same | `fast-suite AC-4 mayStart holds a start only for the cap or for the load while a file runs` | under the cap with load under the limit: true; at the cap: false; load at the limit with one running: false; load at the limit with none running: true; load at the limit with `wait` false: true |
| T-3 | same | `fast-suite AC-4 the pool waits for the load to fall and prints one hold line` | `runPool` in process, `cap` 3, `limit` 4, a `readLoad` that answers 5, 5, 5 then 1: the second file starts only after the load reads 1, and exactly one `hold: load 5.0 at or above 4, 1 running` line is said |
| T-4 | same | `fast-suite AC-4 a loaded machine slows the pool and never stalls it` | `readLoad` always 99: three files all run, one at a time, and the pool ends |
| T-5 | same | `fast-suite AC-4 --concurrency fixes the pool and turns the wait off` | `parseArgs([])` gives `defaultConcurrency(availableParallelism())` and `wait: true`; `parseArgs(['--concurrency=2'])` gives 2 and `wait: false`; a spawned run with `--concurrency=2` ends `concurrency 2` |
| T-6 | `plugins/openspec/hooks/deliver-check.test.mjs` | `own-files-by-content AC-6 a merge that edits other lines of an own file leaves the records current` | the base changes the last line, the branch the first: evidence and every approved review current; `collectState` hands no `verify` |
| T-7 | same | `own-files-by-content AC-6 a merge that re-brings the branch's text leaves the records current` | the base already holds the branch's change (a stack merge) |
| T-8 | same | `own-files-by-content AC-6 base commits that change an own file and put it back leave the records current` | the second half of the replaced test below |
| T-9 | same | `own-files-by-content AC-6 a hand-resolved merge on an own file is stale` | a conflict resolved keeping the branch's line and rewriting another: stale naming the merge |
| T-10 | same | `own-files-by-content AC-6 a moved, binary or deleted own file is stale` | one case each, the reason naming the merge and the path |
| T-11 | same | `own-files-by-content AC-6 a base commit counts through the merge that brings it` | a base commit changes the branch's line, a later one restores it, and the merge then changes the branch's line by hand: stale naming the merge; without the hand edit: current |
| T-12 | same | `own-files-by-content AC-6 contentTouched counts an overlap and a deletion point` | pure cases on a scratch repository: overlap true, adjacent clean merge false, a branch deletion point inside the merge's range true, a git failure true |
| T-13 | `plugins/openspec/hooks/flow-check.test.mjs` | `own-files-by-content AC-6 stages: a merge that edits other lines of an own file keeps unit-tests, evidence and review passed` | `ownMergedReadout` with the base editing line 12 of `src/a.ts` |
| T-14 | `plugins/openspec/hooks/deliver-check-cli.test.mjs` | `own-files-by-content AC-6 ci: the check gives the local verdict for the content rule, from both entries` | the T-6 repository passes `--ci` from both entries, the T-9 one fails naming the merge |
| T-15 | `plugins/openspec/hooks/test-suite.test.mjs` | `fast-suite AC-8 the six hub keys keep their direct tests and leave out the dropped ones` | on `readTestMap(REPO_ROOT)`: each test D-8 drops is not in its hub's list, and each hub keeps its own test files (`change-loop.test.mjs`, `deliver-check.test.mjs`, `guard.test.mjs`, `flow-check.test.mjs`, the `delivery-train` files, `conduct-check.test.mjs`, or their parts) |
| T-16 | `plugins/openspec/hooks/test-suite.test.mjs` | `fast-suite AC-1 the unit-tests stage and the test runner name the declared command, not the whole suite` | both schemas and both copies: the stage's description and gate hold "declared unit command" and not "whole suite"; `test-runner.md` and `docs/roles.md` likewise; `openspec/config.yaml` declares no `devkit.tests.unit` |

**Pinned rules: the tests that read what this change replaces.** Found by the literals and by the
field and key names (`own.isOwn`, `ownBrings`, `ownLines('line 1', 'main 12')`, `sharedLines`,
`which touches`, `concurrency`, `MEASURED`, `whole unit suite`, "every merge of the base that
brings one of its own files"). Task 1.3 runs the same greps again and adds a row for any test this
table lacks before it edits one.

| Test (file) | Invariant | Layer | Suite | What happens |
|---|---|---|---|---|
| `own-files AC-1 rule: the base commits a merge brings in are exempt unless they touch an own file` (`deliver-check.test.mjs:2328`) | base commits a merge brings in are judged by the own files | `staleness` | deliver-check | removed: its first half (an unrelated file added and removed) moves unchanged into T-8's file section as `own-files AC-1 rule: the base commits a merge brings in are exempt when they touch no own file`, its second half becomes T-8 |
| `own-files AC-1 next: collectState hands open-pr, not verify or review, after an unrelated merge` (`:2351`) | an own-file merge hands `verify` | `collectState` | deliver-check | its `ownBrings` case gets a `merge` that resolves line 1 by hand; name and assertions kept |
| `own-files AC-2 rule: a merge that brings a product file the branch changed is stale and names the merge and the file` (`:2365`) | same | `staleness` | deliver-check | fixture: a hand-resolved conflict on line 1; name and assertions kept |
| `own-files AC-2 rule: a merge that brings a test file the branch changed stales the evidence` (`:2375`) | same | `staleness` | deliver-check | as above |
| `own-files AC-3 rule: one own file among unrelated ones is enough and is the one named` (`:2384`) | same | `staleness` | deliver-check | as above |
| `own-files AC-8 ci: the check passes after an unrelated merge and fails naming the merge after an own-file merge, from both entries` (`deliver-check-cli.test.mjs:846`) | `--ci` gives the local verdict | the CLI | deliver-check-cli | its own-file case gets the hand-resolved merge; kept |
| `own-files AC-2 stages: an own-file merge reports the first code-bound stage stale-code naming the merge` (`flow-check.test.mjs:1050`) | the stage readout follows the delivery rule | `collectFlow` | flow-check | `ownMergedReadout('src/a.ts')` gets a hand-resolved merge; kept |
| `delivery-train own-files AC-8: a boarded change is judged by the own-files rule of its own pull request, so its head that merged only unrelated base files stays current` (`delivery-train-after.test.mjs:331`) | a boarded change gets its own pull request's rule | the train's join | delivery-train-after | beta's base edit of `src/shared.txt` moves to beta's own line, resolved by hand in `mergeBase('beta')`; kept |
| `suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the measured time` (`test-suite.test.mjs:531`) | the documents state the measured time | the documents | test-suite | regexes of D-7; name kept (coordinator decision 4) |
| `suite-speed AC-1 files run at the same time up to --concurrency` and `suite-speed AC-1 a bad argument exits 2 and runs nothing` (`test-suite.test.mjs:182`, `:206`) | the pool and the flag | the runner | test-suite | unchanged; they pass `--concurrency`, which turns the wait off |
| `change-loop docs` role test (`change-loop-compozy.test.mjs:702`, `/^Runs the whole unit suite and the coverage command the project declares/`) | `docs/roles.md` states each role | the documents | change-loop | the regex becomes `/^Runs the unit command and the coverage command the project declares/` |
| `own-files AC-9 docs: the flow doc states the rule, the fail-safe cases and the check backstop` (`deliver-check-cli.test.mjs:646`) | the flow doc states the rule | the documents | deliver-check-cli | unchanged; D-7 keeps every pattern |
| `setup AC-2 records` (`guard.test.mjs:2142`) | ADR 0026's header and its list entry | the records | guard | unchanged; D-7 edits neither the 0031 line nor the 0026 entry |
| `test-map-hub-links AC-1 AC-2 AC-3 AC-4 ...` (`test-suite.test.mjs`, T-3 of that change) | the hub links it dropped stay dropped | map data | test-suite | unchanged; D-8 drops more and keeps `change-loop.test.mjs` and `deliver-check.test.mjs` |

The two `conduct-check` watch tests whose wait D-11 changes have their invariant, layer and suite in
D-11's table.

For AC-2's name comparison, the "added" column is T-1 to T-16, T-8's new first-half name and every
renamed-by-split file's tests (none: a split renames no test); the "removed" column is the one
replaced `own-files AC-1 rule: ... unless they touch an own file`.

### D-10 The proofs

All under `openspec/changes/fast-suite/proof/`, each with the command and the shas:

- `base-whole.txt` (1.1) and `head-whole.txt` (3.8): the AC-2 and AC-5 runs; `same-tests.txt`:
  the comparison of D-1.
- `profile.txt` (2.1) and `levers.txt` (2.3): the counts and times per slow file, and the lever
  each gets.
- `gate-pair.txt` (2.6 probe, 3.7 final): AC-3. Two scratch worktrees under
  `/var/tmp/devkit-fast-suite/`, both on the head: in the first, a commit editing one line of
  `plugins/openspec/hooks/change-loop.mjs` and one test of `change-loop.test.mjs` (or its part);
  in the second, a commit editing `plugins/openspec/hooks/deliver-check.mjs`. Both run
  `node scripts/test-suite.mjs --own-files` started within 5 s of each other; the file holds both
  outputs' `selected` lines, `hold:` lines and `suite:` lines. AC-3 passes when the first's `suite:`
  seconds are at or under 120.0.
- `before-selection.txt` (3.2) and `after-selection.txt` (3.5): the six selections of AC-8;
  `evidence.md`'s AC-8 row cites both files rather than copying them.
- `hub-coverage.txt` and `hub-classes.txt` (3.3): D-8.
- `fixed-waits.txt` (1.7): D-11's search, one row per hit with its class; `evidence.md`'s AC-4 row
  cites it.

### D-11 Waits the load cannot run out (AC-4, AC-2, coordinator decision 5)

**The failure.** Gate 1.7 (now 1.8) of the first phase ran red only on
`conduct: --watch returns when a per-call fixture flips the checks, and at the cap with watch.timedOut`
(`plugins/openspec/hooks/conduct-check.test.mjs:1049`). Its flip half passes `watch: 0.05` (3 s)
to `conductState`, whose deadline is wall clock (`conduct-check.mjs:792`, `Date.now() + watch *
60000`). The fixture `waitingOnChecks(3)` turns the checks green at the third `pr-checks` call: the
first `compute` makes call 1 and the watch's polls make calls 2 and 3 (`DEVKIT_POLL_SECONDS` is
`0`), so the watch returns after two `evaluate` runs. Under a load of about 40 on 14 cores two
`evaluate` runs (each spawning `git` and the fake `gh`) took more than 3 s, the deadline passed
first and `timedOut` read `true`.

**The edit.** Only the wait changes. In `conduct-check.test.mjs`, a constant beside `watchEnv`:
`const FLIP_CAP = 1; // minutes: a ceiling for a watch that returns at the flip, not a time it takes`.
The flip half of each W1 test below passes `watch: FLIP_CAP` instead of `watch: 0.05`, and the
first test's `assert.equal(res.watch.minutes, 0.05)` becomes `assert.equal(res.watch.minutes,
FLIP_CAP)`: the invariant it reads (the report carries the cap it was given) is the same, and its
literal follows the cap the call passes. The watch still returns as soon as the flip is read, so on
an idle machine the test takes the same time as before; the ceiling is reached only by a broken
watch, which then fails the test at one minute with `timedOut` `true`. One minute is twenty times
the cap that ran out, and it is the ceiling the suite's other flip-and-return watches already use
(`--watch=1` in `deliver-check-cli.test.mjs` and `deliver-check-archive.test.mjs`). Nothing else
changes: the test names, the fixture and its flip call, the timeout halves at `watch: 0.01` (a cap
the test expects to reach, so a load can only reach it sooner) and the first test's
`Date.now() - started < 20000` bound (an assertion, which decision 5 leaves as it is). No test is
added, renamed or removed; `scripts/test-map.json` is unchanged (no file is added or moved).

| Test (file) | Invariant | Layer | Suite | What happens |
|---|---|---|---|---|
| `conduct: --watch returns when a per-call fixture flips the checks, and at the cap with watch.timedOut` (`conduct-check.test.mjs:1049`) | `--watch` returns the recomputed round as soon as a waited-on change moves, and at the cap with `watch.timedOut` | the watch loop of `conductState` (`conduct-check.mjs:787`) | conduct-check | flip half: `watch: FLIP_CAP`, the `minutes` assertion compares with `FLIP_CAP`; name, fixture, timeout half and its bound kept |
| `conduct: --change <id> --watch returns the recomputed single row when the checks flip (AC-2)` (`conduct-check.test.mjs:1320`) | in single-change mode the watch returns the recomputed single row when the checks flip | the watch loop of `conductState`, `change` mode | conduct-check | flip half: `watch: FLIP_CAP` (same helper `waitingOnChecks(3)`, same `watch: 0.05`); name, fixture and timeout half kept |

**The search** (task 1.7), over `plugins/**/*.test.mjs`, `plugins/**/*-fixtures.mjs` and the files
under `scripts/`, each command copied verbatim into `proof/fixed-waits.txt`:

1. The watch caps and poll intervals:
   `grep -rnE "watch: ?[0-9.]+|--watch=[0-9.]+|DEVKIT_POLL_SECONDS" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs'`.
2. The timing bounds in assertions:
   `grep -rnE "Date\.now\(\) ?- ?[A-Za-z_]+ ?<|took ?< ?[0-9]" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs'`.
3. The fixed timers and cut-offs:
   `grep -rnE "setTimeout\([^;]*, ?[0-9_]{3,}\)|timeoutMs: ?[0-9]|sleep: ?[0-9]" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs'`.

Each hit gets one class:

- **W1**: a wait with a cap under one minute that the test expects not to reach (it asserts
  `timedOut` `false`, or the state the wait was for). The kind that failed. Fixed in task 1.7 with
  `FLIP_CAP` when it shares the helper or the pattern (a `conductState` or `--watch` call whose
  fixture flips at a call count); the two rows above are the ones known when this plan was revised.
- **W2**: a cap the test expects to reach (`timedOut` `true`, a child killed at its guard, a `gh`
  call cut at its timeout). The load only reaches it sooner; listed and kept.
- **W3**: a timing bound inside an assertion (`Date.now() - started < N`, `took < N`). An assertion,
  kept (decision 5); the row states its margin, the bound divided by the cap it follows.
- **W4**: any other fixed timer: a sleep before a step, a guard whose end fails the test, a poll
  interval with an injected `sleep`. Listed and kept; a W4 row whose expiry fails the test on a slow
  machine is marked `load-sensitive`, and the conductor reports those rows to the coordinator after
  the task, since decision 5 fixes only the waits that share the failing helper.

Found while this plan was revised (the task's file is the record and replaces this list): W1 the two
rows above; W2 and W3 the `--watch=0.02` and `--watch=0.025` cap tests of
`deliver-check-cli.test.mjs` (`:51`, `:111`, `:362`, `:433`) with their 9 to 20 s bounds (`:52`,
`:112`, `:363`, `:434`), the `watch: 0.01` halves of `conduct-check.test.mjs` with the bound at
`:1059`, the cut-offs bounded at `deliver-check-cli.test.mjs:93`,
`deliver-check-archive.test.mjs:237` and `change-loop.test.mjs:2568`, and the bounds of
`status-line.test.mjs:450`, `:517` and `:932` and `test-suite.test.mjs:428`; W4 the timers of
`change-loop.test.mjs:1480`, `change-loop-remote.test.mjs:631`,
`change-loop-remote-state.test.mjs:321` (a 4 s guard whose end fails the test),
`roadmap-loop-followups.test.mjs:180`, `roadmap-loop-upfront.test.mjs:35` and `:1178`, and the
injected sleep of `delivery-train-after.test.mjs:121`.

**Alternatives rejected.** A fixture that signals the state change: the deadline is wall clock, so
no fixture signal stops it from passing first under load. A clock injected into `conductState`:
it changes product code for a test's sake, beyond "only its waiting changes". A larger
`DEVKIT_POLL_SECONDS`: it lengthens every poll and makes the cap easier to reach, not harder. Editing
the W3 bounds or the W4 timers here: they are assertions or other helpers, outside decision 5.

## Risks / Trade-offs

- [The fixture work does not bring the whole run to 300 s] → the profile and the L1 re-measure come
  first (2.1, 2.3); when the projected time after L1 and L2 is still above 300 s, task 2.3 stops and
  the conductor reports the measure to the coordinator before any split. The bound is never relaxed
  in a document.
- [AC-3 cannot be met by the map] → 23 of the 24 test files of `change-loop.mjs` import it
  themselves, so D-8 barely shortens that selection; AC-3's time rests on D-5. The probe of task 2.6
  measures it before phase 3, and a result above 120 s is reported to the coordinator then.
- [The bash fake `gh` drifts from the Node one] → the fallback is the Node script itself, the bash
  path handles only the plain cases, and every test of the 13 files that call `fakeGh()` runs in
  the phase-2 whole run; any difference fails a test.
- [The runner's wait slows a gate on a loaded machine] → accepted by the owner (question 3); the
  wait never holds with nothing running, and `--concurrency=<n>` gives a fixed pool.
- [The cap makes CI slower] (the `ubuntu-latest` runner has 4 cores, so 3 at once) → the CI
  runner's speed is out of scope; the time of the change's own `check` is a workflow follow-up.
- [The content rule misses a semantic clash in other lines] → accepted by the content record; the
  selective gate after the merge runs the file's mapped tests, and the train's whole suite is the
  backstop.
- [`git merge-tree --write-tree` missing on an old git] → reads as touched (fail safe).
- [The suite flakes under load] → the two `conduct-check` watches that returned under a 3 s cap
  get a one-minute ceiling (D-11, task 1.7); the `deliver-check-cli` cap tests expect their cap to
  be reached, so only their timing bounds can trip, and those are listed in `proof/fixed-waits.txt`
  and kept. A whole run starts under a load of 4, and a lone failure is re-run alone
  (`CONTRIBUTING.md:42`).
- [`FLIP_CAP` still runs out] (two `evaluate` runs taking a minute under an extreme load) → the
  test then fails at one minute naming `timedOut`, the same failure as before but twenty times
  further off; the conductor reports it to the coordinator rather than raising the ceiling again.
- [The search finds a `load-sensitive` W4 timer] → listed, not changed here (decision 5 covers the
  failing helper); the conductor reports the rows to the coordinator after task 1.7.

## Migration Plan

No data moves. A project on the new devkit-openspec reads the content rule at its next check, and a
record that was stale under the old rule may read current. Rollback: revert the pull request; the
old rule needs no data.

## Implementation plan

Order: baseline (the measures the later phases compare with) → runner → stage text → content rule
→ the waits of D-11 → fixtures → splits → documents and figures → hub links → final measures.

**Per surface.** Repository tooling: `scripts/test-suite.mjs` (D-2), `scripts/test-map.json`
(D-6, D-8). devkit-openspec: `plugins/openspec/hooks/deliver-check.mjs` (D-4),
`plugins/openspec/hooks/test-fixtures.mjs` (D-5), both schemas (D-3). devkit-core:
`plugins/core/agents/test-runner.md`. devkit-compozy: the generated test-runner template.
Documents and records (D-7). No frontend, worker or CI surface.

**File structure.**

- Modify: `scripts/test-suite.mjs`, `scripts/test-map.json`,
  `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/test-fixtures.mjs`,
  `plugins/openspec/schemas/devkit/schema.yaml`, `plugins/openspec/schemas/devkit-lite/schema.yaml`,
  `openspec/schemas/devkit/schema.yaml`, `openspec/schemas/devkit-lite/schema.yaml`,
  `plugins/core/agents/test-runner.md`, the generated `plugins/compozy/kit/templates/agents/test-runner/AGENT.md`,
  `.compozy/agents/test-runner/AGENT.md`, `.compozy/kit-manifest.json`, `docs/catalog.md`, `plugins/core/README.md`, `docs/roles.md`,
  `docs/coordination-design.md` (row 9 of the stage table, D-3), `CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md`, `openspec/config.yaml`,
  `openspec/roadmap.md`, the headers of ADR 0025, 0026 and 0036; the tests of D-9
  (`test-suite.test.mjs`, `deliver-check.test.mjs`, `deliver-check-cli.test.mjs`,
  `flow-check.test.mjs`, `delivery-train-after.test.mjs`, `change-loop-compozy.test.mjs`);
  `plugins/openspec/hooks/conduct-check.test.mjs` (the waits of D-11, task 1.7); possibly
  `plugins/openspec/hooks/deliver-check-fixtures.mjs` for the hand-resolved merge helper.
- Create: the split parts and fixtures modules of D-6 (named in `proof/levers.txt`), and the proof
  files of D-10.
- Delete: each split file, replaced by its parts.

**Estimate.** Optimistic 23 h, likely 35.5 h, pessimistic 54 h (about a third is wall clock: four
whole runs, the profile, a coverage run and two gate pairs).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Baseline whole run and selections (1.1) | 1.5 | Testing | LOW |
| Runner pace and T-1 to T-5 (1.2) | 4 | Core | MEDIUM |
| Stage text, generators, T-16 (1.4) | 2 | Core | LOW |
| Content rule and T-6 to T-14, pinned tests (1.3, 1.5) | 8 | Core | HIGH |
| Phase-1 docs and records (1.6) | 1.5 | Documentation | LOW |
| The waits of D-11: the search, `proof/fixed-waits.txt`, `FLIP_CAP` (1.7) | 1.5 | Testing | LOW |
| Profile (2.1) | 2 | Testing | MEDIUM |
| Fake `gh` fast path (2.2) | 5 | Core | HIGH |
| Re-measure and lever choice (2.3), template repo if chosen (2.4) | 3 | Core | MEDIUM |
| Splits and map entries (2.5) | 5 | Migration | MEDIUM |
| AC-3 probe, whole run, names, figures in the documents (2.6, 2.7) | 2.5 | Documentation | MEDIUM |
| Coverage run and classes (3.2, 3.3) | 3 | Testing | MEDIUM |
| Map edit and T-15 (3.4) | 1.5 | Core | MEDIUM |
| Final measures (3.5 to 3.8) | 2 | Testing | MEDIUM |

**Risks.** As in "Risks / Trade-offs", with probability × impact: fixtures short of 300 s
(MEDIUM × HIGH); AC-3 not met (HIGH × HIGH); bash `gh` drift (LOW × MEDIUM); a sibling merges a
map or fixture edit first (MEDIUM × MEDIUM: the merge of the base re-applies D-6 and D-8 and the
proofs are made again, CLAUDE.md's rule on a base merge that supersedes the plan); a flaky whole
run (MEDIUM × LOW); `FLIP_CAP` still running out (LOW × MEDIUM); a `load-sensitive` W4 timer
(MEDIUM × LOW). Each has its mitigation above.

**Assumptions.**

- The idle whole run of `test-map-hub-links` (`proof/head-whole.txt`, 735 s at `ad182dd2`) is
  representative of the base: from `ad182dd2` to `6f03a57c` the suite folders changed only
  `test-suite.test.mjs` (55 lines of `test-map-hub-links`' pins) and gained no test file
  (`git diff --stat ad182dd2 6f03a57c` over the four suite folders and `scripts/`); 1.1 measures
  the base anyway.
- The Node start is most of a slow file's cost (one file counted, "Context"); 2.1 checks it for every
  slow file.
- `git merge-tree --write-tree` (git 2.38+) is on the machine (2.50.1) and on CI.
- `test-map-hub-links` is archived before phase 3 (3.1 checks it).

**Dependencies.** ADR 0036 decisions 2 to 6 (selection, CI, train), delivered by
`selective-tests-by-map-2`; `test-map-hub-links` (merged by train 21, archive pending); the two
records of `decisions.md`.

## Open Questions

None that changes the specs, the approach or the tasks. The three stop points (task 2.3 for 300 s,
task 2.6 for AC-3, task 3.5 for D-8's exit check) report measures to the coordinator; they decide nothing in
advance. Task 1.7 reports its `load-sensitive` W4 rows, if any, the same way.
