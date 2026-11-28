<!-- devkit-stage design result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Design

Change: `fast-suite` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`; the specs under `specs/`).
Base: `origin/main` at `6f03a57c`. "The record" is `docs/adr/fast-suite.md`, cited
`ADR [fast-suite]`; "the content record" is `docs/adr/fast-suite-own-files-by-content.md`, cited
`ADR [fast-suite-own-files-by-content]`. Both are the adr-author's drafts listed in `decisions.md`;
this plan cites them and does not edit their decisions.

Revised on 2026-11-28 for coordinator decisions 6 and 7 (`requirements.md`): D-1, D-5, D-6, D-7,
D-9 and D-10 are revised, D-12 and D-13 are new, and the risks, the file list and the effort follow.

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
- **Measured in phase 2** (`proof/profile.txt`, `proof/levers.txt`). Every slow file spends far more
  process starts on `git` than on anything else (5705 to 26249 `git` calls per file, lower bounds).
  After L1, the whole run at the runner's cap of 10 took 721.9 s, its per-file times add up to
  6336.6 s, and 17 files took more than 180 s. So at a cap of 10 the run cannot end below
  6336.6 / 10 = 634 s however the files are split, and at 14 files at once not below 453 s: the
  owner's 300 s is out of reach unless the summed work falls by more than half, which L2 (one `git
  init` saved per `gitRepo()` call) cannot do. Coordinator decision 7 keeps the cap and restates
  AC-2 and AC-5 as measured.
- **The scanners and the live files** (coordinator decision 6). A new or changed suite test file
  selects only itself (S1), so the tests that read every test file of the checkout do not run on
  it, and a sibling change's gate passed while the train's whole run failed on the raw-temp scan of
  `test-tmp.test.mjs`. `openspec/roadmap.md` and `openspec/config.yaml` have `files` keys (rule S4
  runs before S5), but they list only fast readers: test-map-hub-links D-3 keeps slow tests off
  every document key, so `change-loop-remote-state.test.mjs`, whose `jira-entry AC-10` reads the
  live roadmap, is left out and a roadmap change broke `main` through it.
- **The agent files.** On the branch 11 of the 19 files of `plugins/core/agents/` have an exact
  key; `origin/main` adds `plan-readiness-reviewer.md` (12). The other seven
  (`architecture-reviewer.md`, `codebase-researcher.md`, `plan-reality-auditor.md`,
  `screen-designer.md`, `security-reviewer.md`, `spec-reviewer.md`, `test-coverage-reviewer.md`)
  have none and no folder key covers them, so a change on one selects the whole suite (S7); and some
  exact keys lack a test that reads the file by a computed name (D-13).

## Goals / Non-Goals

**Goals:**

- The four behaviours of the proposal, each with its own tests, then the measured figures in the
  documents.
- Every split or re-fixtured test keeps its name and its assertions.
- Each phase ends green on its own gate.

**Non-Goals:**

- A new test runner, a newer Node, or tests that run concurrently inside one file.
- Any change to `--own-files`'s rules S1 to S7 or the map's check M1 to M7, beyond the rule S8 and
  the `scanners` key that D-12 adds (coordinator decision 6).
- A suite under 5 minutes: not reachable with this change's levers (coordinator decision 7, D-1).
- A runtime import graph: the map stays a hand-written file (ADR 0036 decision 1; D-8).
- Other map keys than the six hubs, the two live files and the agent files (D-13), and the stale claim in the own-files paragraph of
  `docs/openspec-flow.md` that the pull request's `check` "runs the suite on the merged ref" (a
  nit, Out of scope).

## Decisions

### D-1 How every figure is measured

- **Machine.** The owner's machine (14 cores), shared with other sessions. Each whole run holds the
  coordinator's whole-suite lock, so no other suite runs during it; the load of other work is not a
  precondition, and `uptime` before and after the run is recorded instead. Free disk is checked
  (`df -h /`). It runs as a background command of the tool, never with a shell `&`. `TMPDIR` is
  `/var/tmp/devkit-suite`, as task 2.3 ran it: with the default macOS `TMPDIR` the daemon socket
  path of the compozy tests passes 104 bytes.
- **The whole-suite lock**, the command as the conductor writes it (the lock is removed after the
  run with `;`, never `&&`, so a red run removes it too; `<out>` is the run's output file):
  `mkdir -p /var/tmp/devkit-suite; touch /var/tmp/devkit-suite/whole-suite.lock; while pgrep -f '^node scripts/test-suite.mjs' >/dev/null; do sleep 30; done; uptime; env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --reporter=tap > <out> 2>&1; echo "exit $?"; uptime; rm -f /var/tmp/devkit-suite/whole-suite.lock`.
  A task that runs two whole runs (the base's names and the head, 2.8 and 3.10) runs both between
  one `touch` and one `rm`.
- **Outputs.** The TAP output kept under `/var/tmp/devkit-fast-suite/` (never committed), and a
  proof file under `openspec/changes/fast-suite/proof/` that holds the command, the head sha, the
  `origin/main` sha, `uptime` before and after, the per-file summary lines, the `suite:` line, the
  summed per-file seconds and the floor (the summed seconds divided by the run's `concurrency`, and
  by 14).
- **Same test names (AC-2, AC-5).** As `test-map-hub-links` did in `proof/same-tests.txt`: the
  `ok` and `not ok` lines of the TAP output with their subtest path, compared as sorted multisets.
  The head's list equals the base's list once the names of D-9's "added" column are removed from
  the head and the names of its "removed" column from the base. The proof file lists both columns
  and both diffs, and the diffs are empty.
- **The base.** `proof/base-whole.txt` holds the two figures on record (task 1.1 ran no base TAP, on
  the coordinator's order). The base's test names come from a whole run of a copy of the branch's
  current base (`git worktree add --detach /var/tmp/devkit-fast-suite/base origin/main`), made in
  task 2.8 under the same lock as the head's run, and made again in task 3.10 when a merge of the
  base has moved `origin/main`.
- **AC-2 and AC-5, as measured** (coordinator decision 7). The AC-2 figure is the final run's
  `suite:` seconds, stated as measured with the floor beside it; no task stops or fails on 300 s,
  and no document claims 5 minutes. The bound of 180 s per file (AC-5) is the splits' target: a file
  of AC-5 above it in the run after L2 (task 2.5) is split, and every file or part above it in the
  final run is listed with its seconds. The 3 minutes and 5 minutes are the owner's figures and are
  reported against the measures, not relaxed.
- **Why 5 minutes is out of reach.** A pool of `c` files cannot end before the summed per-file
  seconds divided by `c`; splitting shortens the longest file, not the sum. At task 2.3 the sum was
  6336.6 s: 634 s at the cap of 10, 453 s at 14. Going below 300 s at the cap of 10 needs the sum
  under 3000 s, less than half of today's, which needs fewer `git` process starts per test
  (in-process git doubles, or repositories shared across the files of a run): a later change.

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
- **L2, in `gitRepo()` for every caller: one repository template per process** (coordinator
  decision 7; the 22 test files and fixtures modules that call `gitRepo(` all get it, no file is
  chosen). In `plugins/openspec/hooks/test-fixtures.mjs`, at module level (`CONTRIBUTING.md:48`: a
  fixture shared by several tests is made at module level, never inside the first test that needs
  it, since the helper removes a folder when the test that made it ends):
  `const template = tmpFolder('devkit-repo-template-')`, then `git(template, 'init', '-q', '-b',
  'main')`, `mkdirSync(join(template, 'openspec', 'changes', 'archive'), { recursive: true })` and
  `cpSync(schemas, join(template, 'openspec', 'schemas'), { recursive: true })`. `gitRepo()` keeps
  its signature and its result: `const root = tmpFolder('devkit-deliver-')`,
  `cpSync(template, root, { recursive: true })` (the `.git` folder included), and for a `branch`
  other than `'main'` it writes `ref: refs/heads/<branch>\n` to `.git/HEAD` (what `git init -b`
  writes in an empty repository); then the config, the changes, the files and `commitAll` exactly as
  today. Nothing is staged or committed in the template, so `commit: false` leaves the same
  untracked tree as today, and each repository makes its own first commit and sha. The saving is the
  `git init` start of each call, one of the four `git` starts of a committed `gitRepo()`; the files
  that make their repositories by hand keep their cost. Task 2.5 measures what it gives.
- **L3, last: a split, only for the files of AC-5.** A file of AC-5 (the nine of `requirements.md`)
  still above 180 s in the whole run after L2 (task 2.5) is split at its section headings (D-6).
  The other files above 180 s are measured and listed, not split (coordinator decision 7).

The re-measure after L1 (task 2.3, `proof/levers.txt`) found the 5-minute figure out of reach (D-1);
the re-measure after L2 (task 2.5, `proof/after-l2.txt`) decides L3 for each file of AC-5, and the
proof file records the decision.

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
  header says where its tests came from;
- the tests of `test-suite.test.mjs` that name suite test files by stem (D-9, "Stem-resolved
  pins"): `suiteStem()` (`:1142`) and the local `stem()` of `:1083` (`:1088`) throw
  `<name> names 0 suite test files` once the split file is gone, which is the guard that forces
  the edit. Their stem lists name the parts instead, by one table: a top-level `SPLIT_PARTS`
  (`{ '<old stem>': ['<old stem>-<part>', ...] }`, the parts of `proof/after-l2.txt`, empty when no
  file splits) that the tests expand a split stem through where the old file stood for all its
  parts, while an exact reader list (`KEPT_HUB_READERS`) names each part literally, because D-6
  links only the parts a hub reaches. `suiteStem()` and `stem()` keep their "exactly one file"
  check;
- a part's name is no stem of an existing suite file (`deliver-check-archive`,
  `deliver-check-cli`, `change-loop-compozy`, `change-loop-declared`, `change-loop-remote`,
  `change-loop-remote-state`, `delivery-train-after` and the others `suiteFiles(REPO_ROOT)` lists),
  so `suiteStem()` still finds exactly one file for every stem.

Which files split, and into how many parts, is decided by task 2.5's measure and recorded in
`proof/after-l2.txt` before the split: only the files of AC-5 above 180 s there, each into parts
sized to stay at or under 120 s in that run (the file's seconds divided among its sections by their
`test(` counts, the parts' sections consecutive). `proof/levers.txt`'s part counts were the L1
projection and are superseded.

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
  minutes on an idle 14-core machine; M:SS observed on <sha>." (the AC-2 run), followed by the floor
  sentence: "A run cannot end before its files' summed time divided by the pool (F minutes at
  the default pool of three quarters of the cores, G at one file per core); a shorter run needs
  fewer `git` process starts per test, not more splits." F and G are the run's summed seconds
  divided by its `concurrency` and by 14, in minutes rounded up. "keep every test file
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
  N is the AC-2 minutes and M the AC-3 minutes of the latest pair, each rounded up; task 2.8 writes
  them and 3.10 updates them. N is the measured figure whatever it is (coordinator decision 7).
- **The map's sentences of `CONTRIBUTING.md:44`**: the hub-key sentence (D-8, task 3.4), the
  `scanners` key and rule S8 (D-12, task 3.5), and the document-key exception (D-13, task 3.6).
- **`docs/adr/fast-suite.md`, its Consequences and Review trigger** (coordinator decision 7, written
  in this plan revision, not by a task): a Negative bullet states that the 5-minute figure of
  decision 3 is not reached with this change's levers, with the floor arithmetic and what a later
  change needs; a Negative bullet states the cap's cost on an idle machine (a floor of 634 s at 10
  files against 453 s at 14), the cap staying at three quarters of the cores and `--concurrency=<n>`
  overriding it; the trigger "the whole suite measured alone exceeds 5 minutes" becomes "exceeds the
  minutes the documents state". The record's decisions are not edited.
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
  `; \d+:\d{2} observed on [0-9a-f]{7,40}\b` (coordinator decision 4), both done in task 1.6.
  `OLD_FIGURES` gains `'about 10 ' + 'minutes'` in task 2.8, the commit that replaces the "about 10
  minutes" the two documents still state. The test's name stays.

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
| T-17 | same | `fast-suite AC-8 S8 a kept or deleted test file under plugins selects the scanners, each by that file` | through `pick` with `scanners: [TB]`: own `[TA]` gives `TA` by `TA` and `TB` by `TA` (G1 and G3 true, S1); own `[<HOOKS>/gone.test.mjs]` not on disk gives `TB` by it (S2); the same two with no `scanners` key give the T-3 results (`TA` alone; `none`) |
| T-18 | same | `fast-suite AC-8 S8 a fixtures module selects the scanners whichever rule it takes` | G4 true: `<HOOKS>/x-fixtures.mjs` under a `files` key `[TA]` gives `TA` and `TB`, both by it (S4); `<HOOKS>/test-fixtures.mjs` as a `shared` helper used by `TC` gives `TC` and `TB` (S3); `plugins/panel/hooks/y-fixtures.mjs` under a folder key `plugins/panel/` `[TA]` gives `TA` and `TB` |
| T-19 | same | `fast-suite AC-8 S8 selects no scanner for a path that is no test file or fixtures module under plugins` | each guard false, one case each, `scanners: [TB]`: G3 and G4 false, `<HOOKS>/mod.mjs` mapped to `[TA]` gives `TA` only; G4 false, `<HOOKS>/test-tmp.mjs` as a shared helper used by `TA` gives `TA` only; G1 false, `scripts/x.test.mjs` mapped to `[TA]` gives `TA` only; G2 false, `plugins/panel/node_modules/z/a.test.mjs` under the folder key gives `TA` only; a fixtures-folder file `<HOOKS>/fixtures/a.json` under a folder key `[TA]` gives `TA` only |
| T-20 | same | `fast-suite AC-8 S8 adds nothing when another own path gives the whole suite` | own `[TA, <HOOKS>/unmapped.mjs]` with `scanners: [TB]` gives `whole` naming `<HOOKS>/unmapped.mjs` |
| T-21 | same | `fast-suite AC-8 mapProblems checks the scanners list as it checks a links list` | on `MAP_FILES` with `goodMap()`: `scanners: 'x'` gives `scanners: is not an array of strings`; a missing path gives `scanners: names <path>, which does not exist`; a path outside the suite gives `scanners: links <path>, which is not a test file of the suite`; a suite test linked only by `scanners` gives no `is linked to nothing`; `goodMap()` with `scanners: [TA]` gives no problem |
| T-22 | same | `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every agent file` | on `readTestMap(REPO_ROOT)`: `scanners` equals the three files of D-12; the `openspec/roadmap.md` key holds `change-loop-remote-state.test.mjs` and `guard.test.mjs`, the `openspec/config.yaml` key holds every live reader of `proof/live-readers.txt` (as a table in the test); the key `plugins/core/agents/` exists with a non-empty list; and for each `plugins/core/agents/*.md` on disk, `selectTests` with that one own path gives `kind: 'files'` |
| T-23 | same | `fast-suite AC-8 a branch that adds a test file prints the scanners' selected lines and starts them` | spawned, on a `tree(eFiles())` repository whose map has `scanners: [E_B]` (a second suite file of the fixture): the base's fixture map already links a new suite test file `E_NEW` to `E_OTHER` (M6; the map is read on the head only), and a branch adding only `E_NEW` prints `selected <E_B> by <E_NEW>` and `selected <E_NEW> by <E_NEW>`, and starts both; a second branch editing `E_MOD` prints only `selected <E_A> by <E_MOD>` (the guard's negative in a real run) |

**Pinned rules: the tests that read what this change replaces.** Found by the literals and by the
field and key names (`own.isOwn`, `ownBrings`, `ownLines('line 1', 'main 12')`, `sharedLines`,
`which touches`, `concurrency`, `MEASURED`, `whole unit suite`, "every merge of the base that
brings one of its own files"). Task 1.3 runs the same greps again and adds a row for any test this
table lacks before it edits one.

| Test (file) | Invariant | Layer | Suite | What happens |
|---|---|---|---|---|
| `own-files AC-1 rule: the base commits a merge brings in are exempt unless they touch an own file` (`deliver-check.test.mjs:2328`) | base commits a merge brings in are judged by the own files | `staleness` | deliver-check | removed: its first half (an unrelated file added and removed) moves unchanged into T-8's file section as `own-files AC-1 rule: the base commits a merge brings in are exempt when they touch no own file`, its second half becomes T-8 |
| `own-files AC-1 next: collectState hands open-pr, not verify or review, after an unrelated merge` (`:2353`) | an own-file merge hands `verify` | `collectState` | deliver-check | its `ownBrings` case gets a `merge` that resolves line 1 by hand; name and assertions kept |
| `own-files AC-2 rule: a merge that brings a product file the branch changed is stale and names the merge and the file` (`:2367`) | same | `staleness` | deliver-check | fixture: a hand-resolved conflict on line 1; name and assertions kept |
| `own-files AC-2 rule: a merge that brings a test file the branch changed stales the evidence` (`:2377`) | same | `staleness` | deliver-check | as above |
| `own-files AC-3 rule: one own file among unrelated ones is enough and is the one named` (`:2386`) | same | `staleness` | deliver-check | as above |
| `own-files AC-8 ci: the check passes after an unrelated merge and fails naming the merge after an own-file merge, from both entries` (`deliver-check-cli.test.mjs:856`) | `--ci` gives the local verdict | the CLI | deliver-check-cli | its own-file case gets the hand-resolved merge; kept |
| `own-files AC-2 stages: an own-file merge reports the first code-bound stage stale-code naming the merge` (`flow-check.test.mjs:1058`) | the stage readout follows the delivery rule | `collectFlow` | flow-check | `ownMergedReadout('src/a.ts')` gets a hand-resolved merge; kept |
| `delivery-train own-files AC-8: a boarded change is judged by the own-files rule of its own pull request, so its head that merged only unrelated base files stays current` (`delivery-train-after.test.mjs:331`) | a boarded change gets its own pull request's rule | the train's join | delivery-train-after | beta's base edit of `src/shared.txt` moves to beta's own line, resolved by hand in `mergeBase('beta')`; kept |
| `suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the measured time` (`test-suite.test.mjs:532`) | the documents state the measured time | the documents | test-suite | regexes of D-7; name kept (coordinator decision 4) |
| `suite-speed AC-1 files run at the same time up to --concurrency` and `suite-speed AC-1 a bad argument exits 2 and runs nothing` (`test-suite.test.mjs:183`, `:207`) | the pool and the flag | the runner | test-suite | unchanged; they pass `--concurrency`, which turns the wait off |
| `stage-roles roles page: the test runner and the E2E tester do the work the design says` (`change-loop-compozy.test.mjs:700`, the regex at `:701`, before task 1.6 `/^Runs the whole unit suite and the coverage command the project declares/`) | `docs/roles.md` states each role | the documents | change-loop | the regex becomes `/^Runs the unit command and the coverage command the project declares/` |
| `own-files AC-9 docs: the flow doc states the rule, the fail-safe cases and the check backstop` (`deliver-check-cli.test.mjs:646`) | the flow doc states the rule | the documents | deliver-check-cli | unchanged; D-7 keeps every pattern |
| `setup AC-2 records` (`guard.test.mjs:2142`) | ADR 0026's header and its list entry | the records | guard | unchanged; D-7 edits neither the 0031 line nor the 0026 entry |
| `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository's map links no slow test to a document, ...` (`test-suite.test.mjs:1083`) | the hub links it dropped stay dropped; a document key lists no slow test; the named documents keep their readers; each of the two hubs keeps its own test | map data | test-suite | D-8 drops more hub links, kept as they are; D-13 edits the slow-document assertion to leave out the two live-file keys and adds their slow readers to its `readers` table; under a split (task 2.6) a split stem of the `dropped` table (`:1109-1114`, of the nine only `conduct-check` and `deliver-check`) and of the `readers` table expands through `SPLIT_PARTS` to every part (a file that did not reach a hub has no part that does), and the two "keeps its own test" assertions (`:1118`, `:1119`) check every part of `change-loop.test.mjs` and `deliver-check.test.mjs` through `SPLIT_PARTS` (a part of a hub's own test imports the hub; a part that does not is a stop of task 2.6, reported before the assertion is touched); `stem()` keeps its exactly-one check; name kept |
| `test-map-hub-links AC-3 the map links plugins/openspec/hooks/change-loop.mjs to exactly its kept readers` and `test-map-hub-links AC-4 the map links plugins/openspec/hooks/deliver-check.mjs to exactly its kept readers` (`test-suite.test.mjs:1171-1177`, the lists `KEPT_HUB_READERS` at `:1125-1139`, `suiteStem` at `:1142`, `hubLinkProblems` at `:1149`) | each of the two hubs lists exactly its kept readers, no `extra` and no `missing` | map data | test-suite | the exact comparison stays. Task 2.6: in each list a split stem is replaced by the stems of the parts the 2.6 map edit links to that hub (D-6: only the parts the hub reaches), written literally, not through `SPLIT_PARTS`. Task 3.4: the two lists become the kept rows of `proof/hub-classes.txt` for `change-loop.mjs` and `deliver-check.mjs` (the same lists the map's two keys get), and the comment above `KEPT_HUB_READERS` names fast-suite D-8 as their source; names kept. Neither test is dropped |
| `test-map-hub-links AC-3 AC-4 hubLinkProblems names a kept reader the hub list lacks and a link it holds beyond the kept ones` (`test-suite.test.mjs:1157`) | `hubLinkProblems` reports `missing` and `extra`, and `suiteStem` throws on a stem that names no file | the test's helper | test-suite | unchanged: it runs on its own fixture list, not on the repository |
| `suite-speed AC-1 the repository suite holds every file the old command ran` (`test-suite.test.mjs:157`) | every file the old test command ran is still in the suite | suite wiring | test-suite | under a split (task 2.6), the 29 names of `ran` stay and the `ran.length` check stays 29; each name expands through `SPLIT_PARTS` to its parts before the `listed` comparison (of the nine, `change-loop`, `conduct-check`, `deliver-check`, `delivery-models`, `delivery-train`, `project-loop` and `stage-models` are in `ran`); name kept |
| `test-map-hub-links AC-1 a document key is a non-code path outside plugins/` and `test-map-hub-links AC-1 slowDocumentLinks names each document key that lists a slow test` (`test-suite.test.mjs:1060`, `:1072`) | what a document key is; what `slowDocumentLinks` reports | the test's helper | test-suite | unchanged: the exception is the repository test's, not the helper's |
| `selective-tests-by-map-2 AC-9 T-15 M7 and the input cases: ...` (`test-suite.test.mjs:1001`, the literal at `:1013`) | an unknown key is refused naming the map's keys | `mapProblems` | test-suite | the literal `(slow, shared, files)` becomes `(slow, shared, files, scanners)` (D-12); name and the other cases kept |
| `selective-tests-by-map-2 AC-1 T-3 S1 ...; S2 ...` (`:793`) and `T-1`, `T-2`, `T-4` to `T-9` (`:782` to `:846`) | the first-match rules S1 to S7 | `selectTests` | test-suite | unchanged: `pick` passes no `scanners`, which D-12 reads as none; the S-rule comment above `SELECT_SUITE` gains S8 (a comment) |
| `selective-tests-by-map-2 AC-9 AC-2 T-16 the repository's own map has no problem, ...` (`:1024`) | the repository's map passes `mapProblems` | map data | test-suite | unchanged; it reads the new key and keys through `mapProblems` |
| `selective-tests-by-map-2 AC-1 T-17` to `T-26`, `T-33` to `T-35` (`:1269` to `:1493`) | the spawned `--own-files` runs | the CLI | test-suite | unchanged: their fixture maps have no `scanners` |
| `selective-tests-by-map-2 AC-5 T-30 ... CONTRIBUTING.md names the mode and the map ...` (`:1530`) | the documents name the mode and the map | the documents | test-suite | unchanged; D-12 and D-13 keep `--own-files` and `scripts/test-map.json` in `CONTRIBUTING.md` |
| `suite-speed AC-3 no test file under plugins imports another test file`, `test-fixture-cleanup AC-3 no test file under plugins makes a temporary folder or reads the root by hand`, `no test env blanks DEVKIT_BRANCH without also blanking GITHUB_HEAD_REF` (`test-suite.test.mjs:314`, `test-tmp.test.mjs:179`, `guard.test.mjs:1272`) | the scans of every test file | the scanners | test-suite, test-tmp, guard | unchanged; D-12 makes them run on a branch that adds or changes a test file or a fixtures module |
| `jira-entry AC-10 the roadmap has the live-proof follow-up after jira-entry` (`change-loop-remote-state.test.mjs:381`) and the config readers of `proof/live-readers.txt` | the live files hold what they test | the live files | their files | unchanged; D-13 links them to the live-file keys |

**Stem-resolved pins.** The four rows above that name suite test files by stem or by an exact
reader list (the `:1083`, `:1171-1177` and `:157` rows, with the `hubLinkProblems` row) were found
by `grep -rnE "suiteStem\(|stem\(|KEPT_HUB_READERS|readTestMap\(REPO_ROOT\)|suiteFiles\(REPO_ROOT\)|map\.files\[" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs'`
and by the names of the nine files of AC-5 in code lines (not comments) of every suite file, on
`cabd4029`: every hit is in `test-suite.test.mjs` (the others, such as
`deliver-check-archive.test.mjs:1074`'s `change-loop-compozy.test.mjs` or the part headers of
`delivery-train-after.test.mjs`, name no file of AC-5 or sit in comments). The other hits
(`setup AC-3 suite` at `:176`, `T-16` at `:1024`) name no file of AC-5 and need no edit beyond
the `slow` list D-6 edits. Task 2.6 runs the same grep again before a split and adds a row for any
hit this table lacks.

The two `conduct-check` watch tests whose wait D-11 changes have their invariant, layer and suite in
D-11's table.

For AC-2's name comparison, the "added" column is T-1 to T-23, T-8's new first-half name and every
renamed-by-split file's tests (none: a split renames no test); the "removed" column is the one
replaced `own-files AC-1 rule: ... unless they touch an own file`.

### D-10 The proofs

All under `openspec/changes/fast-suite/proof/`, each with the command and the shas:

- `base-whole.txt` (1.1, the figures on record) and `head-whole.txt` (2.8, updated in 3.10): the
  AC-2 and AC-5 runs; `same-tests.txt` (2.8, 3.10): the comparison of D-1.
- `profile.txt` (2.1), `levers.txt` (2.3) and `after-l2.txt` (2.5): the counts and times per slow
  file, the floor, and the parts of each file of AC-5 that L3 splits.
- `gate-pair.txt` (2.7 probe, 3.9 final): AC-3. Two scratch worktrees under
  `/var/tmp/devkit-fast-suite/`, both on the head: in the first, a commit editing one line of
  `plugins/openspec/hooks/change-loop.mjs` and one test of `change-loop.test.mjs` (or its part);
  in the second, a commit editing `plugins/openspec/hooks/deliver-check.mjs`. Both run
  `node scripts/test-suite.mjs --own-files` started within 5 s of each other; the file holds both
  outputs' `selected` lines, `hold:` lines and `suite:` lines. AC-3 passes when the first's `suite:`
  seconds are at or under 120.0.
- `before-selection.txt` (3.2) and `after-selection.txt` (3.7): the six hub selections and the
  four probes of D-13; `evidence.md`'s AC-8 row cites both files rather than copying them.
- `live-readers.txt` and `agent-readers.txt` (3.6): D-13's greps and their rows.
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

### D-12 The scanners: rule S8 (AC-8, coordinator decision 6)

**The scanners.** Three suite tests read every `*.test.mjs` and `*-fixtures.mjs` under `plugins/`
of the checkout, so a new or changed test file or fixtures module can break them while the file's
own tests pass:

- `plugins/openspec/hooks/test-tmp.test.mjs`: `rawTempCalls` (`readdirSync(join(root, 'plugins'),
  { recursive: true })`, the two name forms), in `test-fixture-cleanup AC-3 no test file under
  plugins makes a temporary folder or reads the root by hand` (the scan that failed the train).
- `plugins/openspec/hooks/test-suite.test.mjs`: yes, it scans the same way. `testImports(REPO_ROOT)`
  of `scripts/test-suite.mjs` walks `plugins/` and reads every file whose name matches `TEST_FILE`
  or `FIXTURES_FILE`, in `suite-speed AC-3 no test file under plugins imports another test file`;
  and `selective-tests-by-map-2 AC-9 AC-2 T-16 ...` runs `mapProblems` on the repository's map,
  which refuses a suite test that nothing links (M6) and a file under a suite folder that no key
  covers (M5).
- `plugins/openspec/hooks/guard.test.mjs`: `testFilesUnder(plugins)` (the same two name forms), in
  `no test env blanks DEVKIT_BRANCH without also blanking GITHUB_HEAD_REF`. Decision 6 names the
  first two; this third one reads the files the same way and is listed by the decision's own rule
  ("the scanners that read every test file").

`scripts/check.py` also globs `plugins/**/*.test.mjs`; it runs in every gate on its own and is no
suite test. None of the three is in the map's `slow` list.

**The map.** A fourth key, `scanners`: a sorted array of suite test files. In `scripts/test-map.json`
it is `["plugins/openspec/hooks/guard.test.mjs", "plugins/openspec/hooks/test-suite.test.mjs",
"plugins/openspec/hooks/test-tmp.test.mjs"]`. ADR 0036 decision 1 leaves the map's format to the
plan, so a key is no new decision.

**The code**, in `scripts/test-suite.mjs`:

- `MAP_KEYS` becomes `['slow', 'shared', 'files', 'scanners']`, so the unknown-key fault reads
  `is not a key of the map (slow, shared, files, scanners)`.
- `mapProblems`: with `scanners` present and not an array of strings, the shape fault
  `scanners: is not an array of strings` (M7, beside `slow`'s); then `checkLinks('scanners',
  map.scanners ?? [])`, so a missing path is M1 and a path outside the suite M2, under the entry
  `scanners`, and each item counts as a link for M6.
- `selectTests`: after the first-match chain of each own path, whatever rule it took,
  `if (scanned(path)) for (const file of map.scanners ?? []) add(file, path);` (S8). The predicate,
  a module function with four guards:
  `const scanned = (path) => path.startsWith('plugins/') /* G1 */ && !path.split('/').includes('node_modules') /* G2 */ && (TEST_FILE.test(path) /* G3 */ || FIXTURES_FILE.test(path.split('/').pop()) /* G4 */);`
  It holds for a kept and for a deleted file (a deleted test can break `suiteFiles` listings and
  the map's links as much as an added one). A slow scanner is selected as a `files` link is, not
  filtered. When any own path gives the whole suite, the result is the whole suite as before (S8
  only adds to `picked`).
- The `--own-files` call (line 532) passes `{ slow: [], shared: {}, files: {}, scanners: [], ...map }`.
- The header comment (line 114) and the comment of `selectTests` add: "S8, after the rule a path
  took: a test file or a fixtures module under plugins/, kept or deleted, also selects every test
  of the map's `scanners`". The output is unchanged in form: `selected <scanner> by <own path>`.

**`CONTRIBUTING.md:44`**: "The map is `scripts/test-map.json`, with three keys:" becomes "with four
keys:", and after the `files` key's text it gains "and `scanners` (the suite test files that read
every test file and fixtures module under `plugins/`)". After the S7 sentence it gains: "S8, on top
of the rule a path took: a `*.test.mjs` or `*-fixtures.mjs` file under `plugins/`, kept or deleted,
also selects every `scanners` test." The M list is unchanged (the new key's faults are M1, M2, M6
and M7).

**Pinned selection rules** (task 3.5 runs these greps before it edits a test, and adds a D-9 row for
any hit D-9 lacks): `grep -rnE "S[1-8]\b|selectTests|mapProblems|MAP_KEYS|slow, shared, files|scanners|three keys" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs' --include='*.mjs' --include='*.md'`
and, for the documents, `grep -n "three keys\|S7:" CONTRIBUTING.md docs/openspec-flow.md CLAUDE.md`.
The rows found while this plan was revised are in D-9's "Pinned rules" table.

**Real run.** T-23 runs `--own-files` on a scratch repository and shows both the scanner line and,
on a branch editing a plain module, its absence. Task 3.5's check shows it on this branch.

Alternatives: a constant in `scripts/test-suite.mjs` (the map is the hand-written place, ADR 0036
decision 1, and `mapProblems` would not check that the files exist); linking the scanners from every
fixtures key (a test file cannot be a key, M3, so S1 would still miss them); making a test file
select the whole suite (the cost the owner refused, question 2).

### D-13 The live files and the agent files (AC-8, coordinator decisions 6 and 7)

**The live files.** `openspec/roadmap.md` and `openspec/config.yaml` keep their `files` keys (S4,
before S5), and each lists every suite test that reads the live file from the checkout, slow or
fast. The readers found while this plan was revised: for the roadmap `guard.test.mjs` and
`change-loop-remote-state.test.mjs` (`jira-entry AC-10`, `readRepo('openspec', 'roadmap.md')`); for
the config `guard.test.mjs`, `test-suite.test.mjs`, `change-loop-declared.test.mjs` (`:1215`,
`:1309`), `release-note.test.mjs` (`:987`) and `release-tags.test.mjs` (`:631`). Task 3.6 runs the
grep again and its proof replaces this list:
`grep -rnE "roadmap\.md|config\.yaml" plugins --include='*.test.mjs' --include='*-fixtures.mjs'`.
Each hit is **live** when the path is joined to the checkout's root (`REPO_ROOT`, `repoRoot`,
`REPO`, or a helper of the file such as `readRepo`, `repoText`, `readRoot` or `read` whose root is
the checkout) and **scratch** otherwise (a fixture repository's copy, a text, a written file, a path
in a message). A live hit in a fixtures module links every suite test that imports the module.

This breaks test-map-hub-links D-3's rule that a document key lists no slow test, for these two
keys only: they are the files the repository's own tests assert on, and the miss broke `main`. The
test `test-map-hub-links AC-1 AC-2 AC-3 AC-4 ...` keeps its name; its line
`assert.deepEqual(slowDocumentLinks(map), [], 'a document key lists no slow test');` becomes
`assert.deepEqual(slowDocumentLinks(map).filter((link) => !LIVE_FILES.some((key) => link.startsWith(`${key}: `))), [], 'a document key other than a live file lists no slow test');`
with `const LIVE_FILES = ['openspec/roadmap.md', 'openspec/config.yaml'];` above it, and its
`readers` table gains `change-loop-remote-state` for the roadmap and the config's live readers. The
commit names the invariant ("a document key lists no slow test, except the two live files, which
list every reader"), the layer (map data) and the suite (test-suite). `CONTRIBUTING.md:44`'s "A
document key ... lists only the fast test files that read the document from the checkout, never a
slow one" gains ", except the keys of `openspec/roadmap.md` and `openspec/config.yaml`, which list
every test that reads the live file, slow ones included". The cost: a change that ticks the roadmap
or edits the config runs those slow files too.

**The agent files.** Every file of `plugins/core/agents/` that a suite test reads gets an exact key
listing the tests that read it, and a folder key `plugins/core/agents/` lists the tests that read the
folder as a whole, so a new agent file selects those instead of the whole suite (S4: the exact key
beats the folder key). An agent file no test reads has no exact key and takes the folder key. Task
3.6 runs
`grep -rnE "core/agents|'core', 'agents'|CORE_AGENTS|coreAgent\(" plugins --include='*.test.mjs' --include='*-fixtures.mjs'`
and writes one row per hit in `proof/agent-readers.txt`, in one of three kinds:

- **literal**: the line names the file (`'plugins/core/agents/pr-verifier.md'`,
  `coreAgent('pr-verifier')` through `deliver-check-fixtures.mjs`, which links every test that
  calls it with that name). Feeds that file's exact key.
- **computed**: the path is built from a name in a list the test holds (`REVIEWERS` of
  `review-round.test.mjs:1020` for the six `*-reviewer.md`; the `agents` table of
  `flow-check.test.mjs:1592` for `plan-readiness-reviewer`, `pr-verifier` and `change-planner`;
  `NEW_AGENTS` of `change-loop-compozy.test.mjs`). Feeds the exact key of each file the list names.
- **folder-wide**: the names come from outside the test (the roles of the flow in
  `project-loop.test.mjs:165` and `:174` through `CORE_AGENTS`; any test that reads the folder's
  listing or runs a generator over it on the checkout). Feeds the folder key and every exact key.

The lists found so far show the existing exact keys incomplete (for example `flow-check.test.mjs`
is on none of the three keys it reads, and `review-round.test.mjs` on neither `adr-reviewer.md` nor
`code-quality-reviewer.md`); task 3.6 writes each exact key as the union of its rows. No slow-test
rule applies: the agent files are under `plugins/`, so their keys are no document keys.

**The four probes** (tasks 3.2 and 3.7, one section each in the selection proofs, by `selectTests`
on the head with a scratch script under `/var/tmp/devkit-fast-suite/`): a new suite test file
`plugins/openspec/hooks/probe.test.mjs` (in the probe's `suite` list, `exists` true); the path
`openspec/roadmap.md`; the path `openspec/config.yaml`; and the agent file
`plugins/core/agents/probe-agent.md` (`exists` true, no exact key). The exit checks of task 3.7:
the first selects itself and the three scanners; the second selects
`change-loop-remote-state.test.mjs`; the third selects every live reader of `proof/live-readers.txt`;
the fourth selects the folder key's list, not the whole suite.

Alternatives: moving the slow readers' live-file tests into a fast file (keeps the slow-document
rule, but moves tests out of their sections and their subject's files, a wider edit than decision 6
asks); a folder key alone for the agents (every agent edit would run the union of the readers,
most of them slow).

## Risks / Trade-offs

- [The whole suite stays above the owner's 5 minutes] → known before L2 (task 2.3: a floor of 634 s
  at the cap of 10); accepted by coordinator decision 7. AC-2 and AC-5 are restated as measured, the
  documents state the measured minutes and the floor, the proposal, the record and the evidence say
  plainly that 5 minutes is out of reach with these levers and what a later change needs. No task
  stops on 300 s and no document claims 5 minutes.
- [L2 saves little] (one `git init` of about four `git` starts per committed `gitRepo()`, and none
  for the repositories the tests make by hand) → it is the lever decision 7 chose; task 2.5 measures
  what it gives and the figures are the measured ones.
- [The template changes what a test sees] (a copied `.git`, `HEAD` written by hand) → nothing is
  staged or committed in the template, so each repository's first commit and sha are its own; the
  whole run of task 2.5 runs every caller, and a red file there sends the conductor back to 2.4.
- [AC-3 cannot be met by the map] → 23 of the 24 test files of `change-loop.mjs` import it
  themselves, so D-8 barely shortens that selection, and S8 adds the three scanners (about 60 s of
  file time, `guard.test.mjs` 39.8 s alone in `proof/levers.txt`) to the typical change, which edits
  a test file. The probe of task 2.7 measures it before phase 3 (without S8), the final pair of 3.9
  with it, and a result above 120 s is reported to the coordinator.
- [S8 or the live-file keys select more than a change needs] → the scanners are three fast files;
  the live-file keys run their slow readers only on a change to those two files, the cost of the
  miss that broke `main`.
- [The slow-document exception is read as widening the rule] → it names two keys, in the test's
  `LIVE_FILES` and in `CONTRIBUTING.md:44`; every other document key still lists no slow test.
- [The agent keys miss a computed reader] → the folder-wide kind feeds every exact key, the grep is
  committed in `proof/agent-readers.txt`, and the train's whole suite is the backstop (ADR 0036
  decisions 5 and 6).
- [The bash fake `gh` drifts from the Node one] → the fallback is the Node script itself, the bash
  path handles only the plain cases, and every test of the 13 files that call `fakeGh()` runs in
  the phase-2 whole runs; any difference fails a test.
- [The runner's wait slows a gate on a loaded machine] → accepted by the owner (question 3); the
  wait never holds with nothing running, and `--concurrency=<n>` gives a fixed pool.
- [The cap costs time on an idle machine] (a floor of 634 s at 10 files against 453 s at 14) →
  accepted by decision 7 and stated in the record's Consequences; `--concurrency=14` gives the full
  pool where a caller wants it.
- [The cap makes CI slower] (the `ubuntu-latest` runner has 4 cores, so 3 at once) → the CI
  runner's speed is out of scope; the time of the change's own `check` is a workflow follow-up.
- [The content rule misses a semantic clash in other lines] → accepted by the content record; the
  selective gate after the merge runs the file's mapped tests, and the train's whole suite is the
  backstop.
- [`git merge-tree --write-tree` missing on an old git] → reads as touched (fail safe).
- [The suite flakes under load] → the two `conduct-check` watches that returned under a 3 s cap
  get a one-minute ceiling (D-11, task 1.7); the `deliver-check-cli` cap tests expect their cap to
  be reached, so only their timing bounds can trip, and those are listed in `proof/fixed-waits.txt`
  and kept. A whole run holds the whole-suite lock, and a lone failure is re-run alone
  (`CONTRIBUTING.md:42`).
- [A whole run waits long for the lock] (other sessions' suites) → the lock loop polls every 30 s
  and the run is a background command; the conductor reports a wait above an hour to the
  coordinator.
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
→ the waits of D-11 → fixtures (L1, then L2 in `gitRepo`) → the re-measure → splits of the AC-5
files still above 180 s → documents and figures → hub links → scanners (S8) → live-file and agent
keys → final measures.

**Per surface.** Repository tooling: `scripts/test-suite.mjs` (D-2, D-12), `scripts/test-map.json`
(D-6, D-8, D-12, D-13). devkit-openspec: `plugins/openspec/hooks/deliver-check.mjs` (D-4),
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
  `openspec/roadmap.md`, the headers of ADR 0025, 0026 and 0036, the Consequences and Review
  trigger of `docs/adr/fast-suite.md` (written in this plan revision, D-7); the tests of D-9
  (`test-suite.test.mjs`, `deliver-check.test.mjs`, `deliver-check-cli.test.mjs`,
  `flow-check.test.mjs`, `delivery-train-after.test.mjs`, `change-loop-compozy.test.mjs`);
  `plugins/openspec/hooks/conduct-check.test.mjs` (the waits of D-11, task 1.7); possibly
  `plugins/openspec/hooks/deliver-check-fixtures.mjs` for the hand-resolved merge helper;
  `plugins/openspec/hooks/test-fixtures.mjs` again for L2 (task 2.4); `test-suite.test.mjs` for T-17
  to T-23, the M7 literal, the S-rule comment and the live-file exception (D-9, D-12, D-13), for
  `SPLIT_PARTS` and the stem-resolved pins under a split (D-6, task 2.6) and for the two
  `KEPT_HUB_READERS` lists (D-9, task 3.4).
- Create: the split parts and fixtures modules of D-6 (named in `proof/after-l2.txt`), and the proof
  files of D-10 (`after-l2.txt`, `head-whole.txt`, `same-tests.txt`, `gate-pair.txt`,
  `before-selection.txt`, `after-selection.txt`, `hub-coverage.txt`, `hub-classes.txt`,
  `live-readers.txt`, `agent-readers.txt`).
- Delete: each split file, replaced by its parts.

**Estimate.** Optimistic 32 h, likely 47.5 h, pessimistic 70 h (about a third is wall clock: five
whole runs, two base-name runs, the profile, a coverage run and two gate pairs, each whole run
behind the whole-suite lock). Phase 1 and tasks 2.1 to 2.3 are done (about 27 h of the likely
figure).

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
| Re-measure and levers after L1 (2.3) | 1.5 | Testing | MEDIUM |
| Repository template in `gitRepo` (2.4) | 2 | Core | MEDIUM |
| Re-measure after L2 under the lock (2.5) | 1.5 | Testing | MEDIUM |
| Splits of the AC-5 files still above 180 s, map entries, the stem-resolved pins (2.6) | 6 | Migration | MEDIUM |
| AC-3 probe, base names and whole run, figures in the documents (2.7, 2.8) | 3.5 | Documentation | MEDIUM |
| Before selections, coverage run and classes (3.2, 3.3) | 3 | Testing | MEDIUM |
| Hub keys, T-15 and the two `KEPT_HUB_READERS` lists (3.4) | 2 | Core | MEDIUM |
| Rule S8, `scanners` key, T-17 to T-21 and T-23, pinned literal (3.5) | 4 | Core | MEDIUM |
| Live-file and agent keys, readers proofs, T-22, slow-document exception (3.6) | 3 | Core | MEDIUM |
| After selections and exit checks (3.7) | 1 | Testing | LOW |
| Validation, final pair, final runs (3.8 to 3.10) | 3 | Testing | MEDIUM |

**Risks.** As in "Risks / Trade-offs", with probability × impact: the suite above 5 minutes
(HIGH × MEDIUM, known and accepted by decision 7); L2 saving little (HIGH × LOW); the template
changing what a test sees (LOW × MEDIUM); AC-3 not met (HIGH × HIGH); S8 and the live keys
selecting more (MEDIUM × LOW); the slow-document exception (LOW × LOW); an agent reader missed
(MEDIUM × LOW); a long wait for the lock (MEDIUM × LOW); the cap's idle cost (HIGH × LOW,
accepted); bash `gh` drift (LOW × MEDIUM); a sibling merges a
map or fixture edit first (MEDIUM × MEDIUM: the merge of the base re-applies D-6 and D-8 and the
proofs are made again, CLAUDE.md's rule on a base merge that supersedes the plan); a flaky whole
run (MEDIUM × LOW); `FLIP_CAP` still running out (LOW × MEDIUM); a `load-sensitive` W4 timer
(MEDIUM × LOW). Each has its mitigation above.

**Assumptions.**

- The idle whole run of `test-map-hub-links` (`proof/head-whole.txt`, 735 s at `ad182dd2`) is
  representative of the base: from `ad182dd2` to `6f03a57c` the suite folders changed only
  `test-suite.test.mjs` (55 lines of `test-map-hub-links`' pins) and gained no test file
  (`git diff --stat ad182dd2 6f03a57c` over the four suite folders and `scripts/`); 1.1 kept the
  figures on record, and task 2.8 runs the base's names.
- The Node start is most of a slow file's cost (one file counted, "Context"); 2.1 checked it: the
  `git` starts dominate every slow file (`proof/profile.txt`), which is why the 5 minutes is out of
  reach (D-1).
- The three scanners of D-12 are all the suite tests that read every test file (the greps of
  D-12, run on `cabd4029`); task 3.5 runs them again.
- `origin/main` keeps the map's three keys until phase 3's merge (`git show origin/main:scripts/test-map.json`
  on `b8624bb9`, not fetched); task 3.1's merge re-applies D-12 and D-13 to what it brings.
- `git merge-tree --write-tree` (git 2.38+) is on the machine (2.50.1) and on CI.
- `test-map-hub-links` is archived before phase 3 (3.1 checks it).

**Dependencies.** ADR 0036 decisions 1 to 6 (the map, selection, CI, train), delivered by
`selective-tests-by-map-2`; `test-map-hub-links` (archived on `origin/main` as
`2026-11-28-test-map-hub-links`; task 3.1 checks it after the merge); the two records of
`decisions.md`; coordinator decisions 6 and 7.

## Open Questions

None that changes the specs, the approach or the tasks. The stop points (task 2.7 for AC-3, task
3.7 for the exit checks of D-8 and D-13) report measures to the coordinator; they decide nothing in
advance. No task stops on 300 s (coordinator decision 7). Task 1.7 reported its `load-sensitive` W4
rows the same way.
