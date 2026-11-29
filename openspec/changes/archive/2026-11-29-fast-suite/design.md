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
Revised again on 2026-11-28 for coordinator decision 8, phase 3 only (phase 1 and tasks 2.1 to 2.7
are done, 2.8 is running): D-14 (the direct tier), D-15 (the direct entries) and D-16 (where the
gates run) are new; D-9, D-10 and D-13's task numbers, the risks, the file list and the effort follow.
Revised on 2026-11-28 for coordinator decision 9, after task 3.3: D-8's exit check records the six
hub counts as measured and no longer stops on more than half; D-7 lists the record's sentences the
adr-author changes; D-10, the risks and "Open Questions" follow. No task is added or renumbered.
Revised on 2026-11-28 for coordinator decision 10, after task 3.9's probe: AC-3 is restated as
measured (direct 394.9 s and 428.9 s, full 1001.9 s and 1261.4 s, `proof/gate-pair.txt`); D-10's
stop rule on 300 s is gone and 3.14 is the one final measure; D-7 gains the `slow-files-split-2`
roadmap line (new task 3.10, so the old 3.10 to 3.15 are now 3.11 to 3.16) and the record's
sentences the adr-author changes for decision 10; D-16 gives the documents the measured minutes;
the risks, the effort and "Open Questions" follow.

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
- **The probe of task 2.7** (`proof/gate-pair.txt`, coordinator decision 8). A change on
  `change-loop.mjs` and one of its test files selected 41 of the 68 suite files and took 1047.2 s
  beside a change on `deliver-check.mjs` (53 files, 1314.5 s). 23 of the 24 test files left on
  `change-loop.mjs` import it themselves, so the narrowing of D-8 cannot bring that gate near
  120 s: the phase gates get a narrower tier (D-14 to D-16). In the whole run after L2
  (`proof/after-l2.txt`) four `change-loop-*` files that are not among the nine of AC-5 took
  293.3 s (`change-loop-compozy`), 253.1 s (`change-loop-declared`), 220.7 s
  (`change-loop-remote-state`) and 177.2 s (`change-loop-remote`), and `deliver-check-cli` 222.6 s:
  a gate cannot end before its longest file.
- **The classes of task 3.3** (`proof/hub-classes.txt`, coordinator decision 9). With D-8's rule,
  the six hub keys keep 40 (`change-loop.mjs`, of 42 today), 53 (`deliver-check.mjs`, of 53),
  52 (`guard.mjs`, of 55), 38 (`flow-check.mjs`, of 55), 4 (`train-loop.mjs`, of 55) and
  29 (`conduct-check.mjs`, of 56) of the 70 suite files: four of the six still select more than
  half the suite. The narrowing is applied as the classes give it, and the direct tier (D-14) is
  what brings a phase gate down.
- **The direct probe of task 3.9** (`proof/gate-pair.txt`, head `97478afd`, coordinator decision
  10). Beside each other, the direct tier took 394.9 s for the `change-loop.mjs` change (17 files)
  and 428.9 s for the `deliver-check.mjs` one (14 files); the full selection took 1001.9 s (42 files)
  and 1261.4 s (53 files). The direct run of `change-loop.mjs` cannot end before its largest file:
  `change-loop-compozy` took 383.2 s, `change-loop-declared` 341.8 s, `change-loop-remote-state`
  323.9 s and `change-loop-remote` 294.5 s. AC-3's 120 s is not met; the change ships with these
  figures, and a later change, `slow-files-split-2`, splits those four files.

## Goals / Non-Goals

**Goals:**

- The four behaviours of the proposal, each with its own tests, then the measured figures in the
  documents.
- Every split or re-fixtured test keeps its name and its assertions.
- Each phase ends green on its own gate.

**Non-Goals:**

- A new test runner, a newer Node, or tests that run concurrently inside one file.
- Any change to `--own-files`'s rules S1 to S7 or the map's check M1 to M7, beyond the rule S8 and
  the `scanners` key that D-12 adds (coordinator decision 6), and the `--direct` tier, the `direct`
  key and its check M8 that D-14 adds (coordinator decision 8). Without `--direct` the selection is
  what it is after D-12.
- Splitting test files beyond the nine of AC-5 to bring the direct tier under 120 s (the four
  `change-loop-*` files of "Context" included): the direct tier is reported as measured
  (coordinator decision 10), and the split is `slow-files-split-2`, a later change whose roadmap
  line task 3.10 adds (D-7).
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
  A task that runs two whole runs (the base's names and the head, 2.8 and 3.15) runs both between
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
  task 2.8 under the same lock as the head's run, and made again in task 3.15 when a merge of the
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
  them and 3.15 updates N. N is the measured figure whatever it is (coordinator decision 7). Task 3.11
  replaces the sentence's `--own-files` clause with the two tiers of D-16 and the minutes of task
  3.9, and 3.14 updates those minutes only when its final pair moves them.
- **The map's sentences of `CONTRIBUTING.md:44`**: the hub-key sentence (D-8, task 3.4), the
  `scanners` key and rule S8 (D-12, task 3.5), and the document-key exception (D-13, task 3.6).
- **`docs/adr/fast-suite.md`, its Consequences and Review trigger** (coordinator decision 7, written
  in this plan revision, not by a task): a Negative bullet states that the 5-minute figure of
  decision 3 is not reached with this change's levers, with the floor arithmetic and what a later
  change needs; a Negative bullet states the cap's cost on an idle machine (a floor of 634 s at 10
  files against 453 s at 14), the cap staying at three quarters of the cores and `--concurrency=<n>`
  overriding it; the trigger "the whole suite measured alone exceeds 5 minutes" becomes "exceeds the
  minutes the documents state". The record's decisions are not edited.
- **`docs/adr/fast-suite.md`, the hub counts** (coordinator decision 9; the adr-author's edit
  after this plan revision, not a task, decisions included as the coordinator asks): (1) the
  Context bullet "The map selects most of the suite for a change on a hook script" gains a closing
  sentence that the classes of the plan (by what a test file imports or runs) still keep 40, 53,
  52, 38, 4 and 29 of the 70 suite files for `change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`,
  `flow-check.mjs`, `train-loop.mjs` and `conduct-check.mjs` (`proof/hub-classes.txt`), four of
  the six above half; (2) decision 5's last sentence, "narrowing the map alone cannot bring a hook
  script's gate near 120 s", gains that measured result and that the direct tier, not the narrowed
  map, is what brings the phase gate down; (3) a new Negative bullet in the Consequences: the full
  `--own-files` selection, at the evidence gate and after a merge of the base, still runs more than
  half the suite for four of the six hub scripts (Accepted: the coordinator's decision 9; the phase
  gates run the direct tier, and the evidence gate's time is measured beside it in
  `proof/gate-pair.txt`); (4) the Alternatives row "Only narrow the map, with one selection for
  every gate" cites the same counts in its Cons. The record states no "no longer selects most of
  the suite" after the edit.
- **`docs/adr/fast-suite.md`, AC-3 as measured** (coordinator decision 10; the adr-author's edit
  after this plan revision, not a task): (1) the Context paragraph "The owner asked ..." keeps the
  owner's 2 minutes and gains that the direct tier measured 394.9 s for `change-loop.mjs` and
  428.9 s for `deliver-check.mjs` beside each other, and the full selection 1001.9 s and 1261.4 s
  (`proof/gate-pair.txt`, task 3.9); (2) decision 5's "AC-3's 2 minutes beside another gate is
  measured on the direct tier and reported as measured" states those figures, that 120 s is not
  met, and the reason (a run cannot end before its largest selected file: `change-loop-compozy`
  383 s, `change-loop-declared` 342 s, `change-loop-remote-state` 324 s, `change-loop-remote`
  295 s); (3) the Consequences bullet "Negative: if the direct tier for `change-loop.mjs` still
  measures above 300 s, this decision does not reach its aim ..." becomes a Negative bullet that
  the direct tier measured 394.9 s, above both the 120 s of AC-3 and decision 8's 300 s, the four
  files' seconds as the floor, Accepted by the coordinator's decision 10 (the figures ship as
  measured; `slow-files-split-2` splits those files); (4) the Positive bullet on the direct tier
  states 394.9 s and 428.9 s against the full selection's 1001.9 s and 1261.4 s, not only the 2.7
  figures; (5) the Review trigger's "the direct tier of a hook script measures above 300 s, or above
  120 s beside another gate" becomes "the direct tier of a hook script measures above the minutes
  the documents state beside another gate, or `slow-files-split-2` lands and its probe does not
  bring the `change-loop.mjs` direct tier near 180 s", and "a gate regularly exceeds 2 minutes
  beside another gate" reads "a phase gate regularly exceeds the minutes the documents state beside
  another gate". The record states no 300 s stop after the edit.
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
  ticked by the archive. Task 3.10 adds, right after the `fast-suite` line of "Round 29", the
  follow-up of coordinator decision 10, verbatim (one line, the fence's only line):

  ```markdown
  - [ ] slow-files-split-2 (after: fast-suite) — the direct tier of a change on `change-loop.mjs` (`node scripts/test-suite.mjs --own-files --direct`) took 394.9 s beside another gate, against the 120 s that fast-suite's AC-3 asked, because a run cannot end before its largest selected file (fast-suite's `proof/gate-pair.txt`, task 3.9): `change-loop-compozy` 383 s, `change-loop-declared` 342 s, `change-loop-remote-state` 324 s and `change-loop-remote` 295 s. Split those four files of `plugins/openspec/hooks/` at their section headings into `<name>-<part>.test.mjs` parts of at most 120 s each, with shared helpers in `<name>-fixtures.mjs`, the same test names and the same test count, and update `scripts/test-map.json` (`files`, `slow` and `direct`) and the tests that pin the split stems, so that the direct tier of a change on `change-loop.mjs` gets near 150 to 180 s, measured the same way as fast-suite's `proof/gate-pair.txt`.
  ```

  The tests that read the live roadmap (`proof/live-readers.txt`) look up other lines by name
  (`post-merge-validate`, `review-writer-prompt`, `stage-roles`, `jira-entry`), so the line moves
  none of them; task 3.10 runs those four tests.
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
`selectTests` (task 3.12), and the six counts are recorded as measured, each out of the suite files
at that head. There is no stop on a count above half the suite (coordinator decision 9): the
classes of task 3.3 already gave 40 (`change-loop.mjs`), 53 (`deliver-check.mjs`), 52
(`guard.mjs`), 38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29 (`conduct-check.mjs`) of 70, four
of the six above half, and the direct tier (D-14, D-15) is what brings a phase gate down. The check
is that each count equals its hub's kept rows of `proof/hub-classes.txt`, as 3.4 wrote them; a count that differs is a map that does not
follow the classes, and it stops phase 3 before its gate with the six counts reported to the
coordinator. The class rule is not widened or narrowed to move a count.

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
| T-24 | `plugins/openspec/hooks/test-suite.test.mjs` | `fast-suite AC-3 --direct needs --own-files and turns the direct tier on` | `parseArgs(['--own-files', '--direct'])` gives `direct: true`; `parseArgs(['--own-files'])` gives `direct: false`; `parseArgs(['--direct'])` throws `--direct needs --own-files`; `parseArgs(['--own-files', '--direct=x'])` throws `unknown argument: --direct=x`; a spawned run with `--direct` alone exits 2, starts no file and prints the message and `USAGE` |
| T-25 | same | `fast-suite AC-3 D-R2 an own file with a direct entry selects only its direct tests, and only in the direct tier` | through `pick` with `files: { M: [TA, TB] }`, `direct: { M: [TA] }`: `tier: 'direct'` gives `TA` by `M` alone (G5, G6, G7 true); `tier: 'full'` gives `TA` and `TB` (G5 false); no `tier` gives `TA` and `TB` (the default is full) |
| T-26 | same | `fast-suite AC-3 D-R2 a folder key or a key with no direct entry keeps its files list in the direct tier` | `tier: 'direct'`: G6 false, `files: { '<HOOKS>/sub/': [TA, TB] }` with `direct: { '<HOOKS>/sub/': [TA] }` and own `<HOOKS>/sub/m.mjs` gives `TA` and `TB`; G7 false, `files: { M: [TA], N: [TA, TB] }` with `direct: { M: [TA] }` and own `N` gives `TA` and `TB` |
| T-27 | same | `fast-suite AC-3 D-R1 an own test file selects itself in the direct tier` | `tier: 'direct'`, `files: { M: [TA, TB] }`, `direct: { M: [TA] }`: own `[TB]` gives `TB` by `TB` only; own `[M, TB]` gives `TA` by `M` and `TB` by `TB`, and no `TB` by `M` |
| T-28 | same | `fast-suite AC-3 D-R3 the direct tier adds the scanners as the full tier does` | `tier: 'direct'`, `scanners: [TC]`: own `[TA]` gives `TA` by `TA` and `TC` by `TA`; own `[M]` with `direct: { M: [TA] }` gives `TA` only (no scanner for a module); own `<HOOKS>/x-fixtures.mjs` under `files` `[TB]`, no direct entry, gives `TB` and `TC` |
| T-29 | same | `fast-suite AC-3 D-R4 an own file with no direct entry takes the rule it takes in the full tier` | `tier: 'direct'`, one case per rule: a shared helper used by `TC` gives `TC` (S3); `openspec/x.md` gives `none` (S5); `README.md` gives `none` (S6); `<HOOKS>/unmapped.mjs` gives `whole` naming it (S7); own `[M, <HOOKS>/unmapped.mjs]` with `direct: { M: [TA] }` gives `whole` (the whole suite wins in both tiers); a deleted `<HOOKS>/gone.test.mjs` gives `none` (S2) |
| T-30 | same | `fast-suite AC-8 mapProblems checks the direct entries (M7, M8)` | on `MAP_FILES` with `goodMap()`: `direct: 'x'` gives entry `direct`, `is not an object`; `direct: { M: 'x' }` gives `direct <M>: is not an array of strings`; a key no `files` key has gives `direct <K>: is not an exact key of files`, and so does a folder key of `files`; `direct: { M: [] }` gives `direct <M>: is empty`; an item `files[M]` lacks gives `direct <M>: names <T>, which files <M> does not list`; `goodMap()` with a valid `direct` entry gives no problem, and a suite test named only by `direct` and by its `files` key is not `linked to nothing` |
| T-31 | same | `fast-suite AC-3 a spawned --own-files --direct run prints the tier and runs only the direct tests; a train branch runs the whole suite` | spawned, on a `tree(eFiles(map))` repository whose map has `files: { E_MOD: [E_A, E_B] }` and `direct: { E_MOD: [E_A] }`: a branch editing `E_MOD` with `--own-files --direct` prints `tier: direct` before `selected <E_A> by <E_MOD>`, no `selected <E_B>` line, and starts only `E_A`; the same branch with `--own-files` prints both `selected` lines and no `tier:` line (the negative); with `--own-files --direct` and `GITHUB_HEAD_REF=train/7` it prints `selected the whole suite: train/7 is a train branch` |
| T-32 | same | `fast-suite AC-8 the repository's map gives each hook script its direct entry` | on `readTestMap(REPO_ROOT)`: `map.direct` equals the test's `DIRECT_ENTRIES` table (D-15's table, as `proof/direct-entries.txt` confirms it, stems expanded to paths under `plugins/openspec/hooks/`); each of the six hubs of D-8 has a non-empty entry; every `.mjs` under `plugins/openspec/hooks/` that is no test file and no fixtures module is a key of `DIRECT_ENTRIES` or of its `NO_DIRECT` table (`run-file.mjs`, `test-tmp.mjs`, each with its reason), so a new hook script needs a decision |
| T-33 | same | `fast-suite AC-3 the config and the documents put the direct tier on the phase gates and the full selection on the evidence gate` | the `Gates:` line of `openspec/config.yaml` holds `` `node scripts/test-suite.mjs --own-files --direct` ``, `` `node scripts/test-suite.mjs --own-files` `` and `the evidence gate`; `CLAUDE.md` has a Commands row with `node scripts/test-suite.mjs --own-files --direct` after the `--own-files` row; `CONTRIBUTING.md` holds `--direct` and the `direct` key; `docs/openspec-flow.md` holds `--own-files --direct` |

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
| `selective-tests-by-map-2 AC-9 T-15 M7 and the input cases: ...` (`test-suite.test.mjs:1001`, the literal at `:1013`) | an unknown key is refused naming the map's keys | `mapProblems` | test-suite | the literal `(slow, shared, files)` becomes `(slow, shared, files, scanners)` (D-12, task 3.5), then `(slow, shared, files, scanners, direct)` (D-14, task 3.7); name and the other cases kept |
| `selective-tests-by-map-2 AC-1 T-3 S1 ...; S2 ...` (`:793`) and `T-1`, `T-2`, `T-4` to `T-9` (`:782` to `:846`) | the first-match rules S1 to S7 | `selectTests` | test-suite | unchanged: `pick` passes no `scanners`, which D-12 reads as none, and no `tier`, which D-14 reads as full; the S-rule comment above `SELECT_SUITE` gains S8 (task 3.5) and the direct tier's D-R1 to D-R4 (task 3.7), comments only. The helper `pick` (`:795`, no test) gains an optional `tier` it passes through, and its map default gains `direct: {}` |
| `selective-tests-by-map-2 AC-9 AC-2 T-16 the repository's own map has no problem, ...` (`:1024`) | the repository's map passes `mapProblems` | map data | test-suite | unchanged; it reads the new key and keys through `mapProblems` |
| `selective-tests-by-map-2 AC-1 T-17` to `T-26`, `T-33` to `T-35` (`:1269` to `:1493`) | the spawned `--own-files` runs | the CLI | test-suite | unchanged: their fixture maps have no `scanners` |
| `selective-tests-by-map-2 AC-5 T-30 CLAUDE.md has the selective row after the whole one, CONTRIBUTING.md names the mode and the map, ...` (`:1556`) | the documents name the mode and the map | the documents | test-suite | unchanged; D-12, D-13 and D-16 keep `--own-files` and `scripts/test-map.json` in `CONTRIBUTING.md`; D-16 adds the `--direct` row to `CLAUDE.md` after the `--own-files` row, so the first row the test finds after the whole-suite row is still the `--own-files` one, which names the map |
| `selective-tests-by-map-2 AC-5 T-30 the config names the selective command as the test command and the gate, and the train keeps the whole command` (`:1540`) | the agents read the selective command as the project's test command and gate | the text of `openspec/config.yaml` | test-suite | unchanged: D-16 keeps the `Test command:` line as it is (the full selection, what the evidence and the reviewers run), and the new `Gates:` line still holds `` `node scripts/test-suite.mjs --own-files` ``, `` `python3 scripts/check.py` `` and the `--test-name-pattern="^<name>"` sentence |
| `selective-tests-by-map-2 AC-1 T-24 --own-files with a file argument or a value exits 2 and starts no file` (`:1425`) | a bad `--own-files` use is a usage error | the CLI | test-suite | T-24 of this table adds the `--direct` cases beside it; its usage regex `/^usage: node scripts\/test-suite\.mjs .*\[--own-files\]/m` pins `USAGE`, which D-14 writes `[--own-files [--direct]]`, so task 3.7 makes it `/^usage: node scripts\/test-suite\.mjs .*\[--own-files \[--direct\]\]/m` (found by task 3.7's grep of `usage: node scripts`, `USAGE` and `[--own-files]`); name and the other assertions kept |
| `selective-tests-by-map-2 AC-6: a gate naming the selective command needs its own row, ...` (`delivery-train-archives.test.mjs:71`) | a selective gate part needs its own pass row | `tasksItem` | delivery-train | unchanged: its `SELECTIVE` literal is a fixture; `tasksItem` reads any gate part, so a `--direct` part also needs its own row (D-16) |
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

For AC-2's name comparison, the "added" column is T-1 to T-33, T-8's new first-half name and every
renamed-by-split file's tests (none: a split renames no test); the "removed" column is the one
replaced `own-files AC-1 rule: ... unless they touch an own file`.

### D-10 The proofs

All under `openspec/changes/fast-suite/proof/`, each with the command and the shas:

- `base-whole.txt` (1.1, the figures on record) and `head-whole.txt` (2.8, updated in 3.15): the
  AC-2 and AC-5 runs; `same-tests.txt` (2.8, 3.15): the comparison of D-1.
- `profile.txt` (2.1), `levers.txt` (2.3) and `after-l2.txt` (2.5): the counts and times per slow
  file, the floor, and the parts of each file of AC-5 that L3 splits.
- `gate-pair.txt` (2.7 probe, done; 3.9 the direct probe, done; 3.14 the final measure): AC-3. Two scratch
  worktrees under `/var/tmp/devkit-fast-suite/`, both on the head: in the first (probe-a), a commit
  editing one line of `plugins/openspec/hooks/change-loop.mjs` and one test of
  `change-loop-next.test.mjs` (the part 2.6 left); in the second (probe-b), a commit editing
  `plugins/openspec/hooks/deliver-check.mjs`. The base of each run is the scratch ref of 2.7
  (`refs/remotes/origin/fast-suite-probe-base` at the head, named by
  `GITHUB_BASE_REF=fast-suite-probe-base`), so each run's own files are its probe commit only. The
  2.7 section ran the full selection (`--own-files`) before D-14 existed. Task 3.9 added two
  sections under the whole-suite lock of D-1, one pair after the other, and task 3.14 adds two more
  the same way only when a merge of the base came in after 3.9's head (`97478afd`), once, after the
  last merge of the base and before the evidence stage:
  - **the direct pair**: both worktrees run
    `env GITHUB_BASE_REF=fast-suite-probe-base TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct`,
    started within 5 s of each other. This is AC-3's figure: probe-a's `suite:` seconds against
    120.0, reported as measured.
  - **the evidence-gate pair**: then both run the same command without `--direct` (the full
    selection, what the evidence gate and a run after a base merge run), started within 5 s of each
    other, in the same pairing as 2.7, so its figures compare with 1047.2 s and 1314.5 s. Probe-a's
    `suite:` seconds are reported beside AC-3's.
  Each section holds the command verbatim, the head sha, `uptime` before and after, both outputs'
  `tier:`, `selected`, `hold:` and `suite:` lines, both exit codes and the seconds of each selected
  file above 120 s. **As measured** (coordinator decision 10, which replaces decision 8's stop on
  300 s): no figure stops a task. 3.9 measured direct 394.9 s (probe-a, 17 files) and 428.9 s
  (probe-b, 14 files), full 1001.9 s and 1261.4 s; its stop was taken and decision 10 lifted it.
  **The closing section** (task 3.14, written whether or not a pair ran): the final four figures
  (3.14's, or 3.9's when no pair ran), that AC-3's 120 s is not met, the reason (a run cannot end
  before its largest selected file; the selected files above 120 s with their seconds, at 3.9
  `change-loop-compozy` 383.2 s, `change-loop-declared` 341.8 s, `change-loop-remote-state` 323.9 s
  and `change-loop-remote` 294.5 s), that decision 10 lifted 3.9's stop, and the follow-up
  `slow-files-split-2`. `evidence.md`'s AC-3 row cites the section and states the same plainly,
  as its AC-2 row states that the 5 minutes is not reached (task 3.15); the retro reads both rows.
- `before-selection.txt` (3.2) and `after-selection.txt` (3.12): the six hub selections and the
  four probes of D-13, and in `after-selection.txt` six more sections, the direct tier of each of
  the six hubs (D-15); `evidence.md`'s AC-8 row cites both files rather than copying them, and
  states plainly, from `after-selection.txt`'s opening lines, the six hub counts out of the suite
  files, that four of the six still select more than half the suite, and that the direct tier is
  what brings the phase gate down (coordinator decision 9).
- `direct-entries.txt` (3.8): D-15's derivation, one row per test file of
  `plugins/openspec/hooks/`.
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

**The four probes** (tasks 3.2 and 3.12, one section each in the selection proofs, by `selectTests`
on the head with a scratch script under `/var/tmp/devkit-fast-suite/`): a new suite test file
`plugins/openspec/hooks/probe.test.mjs` (in the probe's `suite` list, `exists` true); the path
`openspec/roadmap.md`; the path `openspec/config.yaml`; and the agent file
`plugins/core/agents/probe-agent.md` (`exists` true, no exact key). The exit checks of task 3.12:
the first selects itself and the three scanners; the second selects
`change-loop-remote-state.test.mjs`; the third selects every live reader of `proof/live-readers.txt`;
the fourth selects the folder key's list, not the whole suite.

Alternatives: moving the slow readers' live-file tests into a fast file (keeps the slow-document
rule, but moves tests out of their sections and their subject's files, a wider edit than decision 6
asks); a folder key alone for the agents (every agent edit would run the union of the readers,
most of them slow).

### D-14 The direct tier (AC-3, AC-8, coordinator decision 8, `ADR [fast-suite]` decision 5)

**The flag.** `--direct`, a modifier of `--own-files`: `node scripts/test-suite.mjs --own-files --direct`.
It is no second command (ADR 0036 decision 3: selection is a mode of the one command) and no value of
`--own-files` (`--own-files=x` stays an unknown argument, as
`selective-tests-by-map-2 AC-1 T-24` pins). `--direct` without `--own-files` is a usage error, `--direct needs --own-files` (exit 2, no
file started), and `--direct=<x>` is `unknown argument: --direct=<x>`. The other flags combine with
it as they do with `--own-files`, and a file argument is refused as it is today.

**The map.** A fifth top-level key, `direct`: an object whose keys are exact keys of `files` (a
script, never a folder key) and whose values are the suite test files written for that script,
sorted, each one also in that key's `files` list. It narrows a `files` list and links nothing on its
own. In `scripts/test-map.json` it holds D-15's entries. ADR 0036 decision 1 leaves the map's format
to the plan, and `ADR [fast-suite]` decision 5 records the tier.

**The rules.** `selectTests({ own, map, suite, exists, uses, tier = 'full' })`. With `tier` `'full'`
nothing changes (S1 to S8). With `tier` `'direct'` each own path takes its first-match rule as today,
with one change:

- **D-R1**: a suite test file selects itself (S1, unchanged).
- **D-R2**: in S4, when the covering key is the path's exact key and `map.direct` has that key, the
  path selects only `map.direct[path]`, not `map.files[path]`. Its three guards: G5 the tier is
  `'direct'`; G6 `coveringKey(map.files, path) === path` (an exact key, not a folder key); G7
  `hasKey(map.direct, path)`.
- **D-R3**: S8 adds the scanners after the rule a path took, as in the full tier (an own test file or
  fixtures module under `plugins/` runs them; a module does not).
- **D-R4**: every other path takes the rule it takes in the full tier: S2, S3 (a shared helper has no
  direct entry), S4 by a folder key or by an exact key with no direct entry, S5, S6 and S7. When any
  own path gives the whole suite the result is the whole suite, as in the full tier.
- **D-R5**: `selectOwn` is unchanged: a train branch, a missing `origin/<base>` or a git failure
  gives the whole suite in both tiers.

**Why the full selection, not the whole suite, for a file with no direct entry (D-R4).** It is the
conservative choice for what the tier is for. The direct tier narrows only where a hand-written
entry says which tests were written for a script; everywhere else a phase gate runs exactly what
`--own-files` runs, so a missing entry never narrows a gate silently and never runs fewer tests than
the map's full selection. The whole suite would run more, but it would make a direct gate slower than
the full one for every path with no entry (a fixtures module, `test-fixtures.mjs`, an agent file, a
document key), inverting the two tiers, and it adds nothing the evidence gate's full selection and
the train's whole suite do not already catch (`ADR [fast-suite]`, Consequences). S7 still gives the
whole suite for a path no key covers, in both tiers.

**The check, M8**, in `mapProblems`:

- `MAP_KEYS` becomes `['slow', 'shared', 'files', 'scanners', 'direct']`, so the unknown-key fault
  reads `is not a key of the map (slow, shared, files, scanners, direct)`.
- M7: `direct` present and not an object gives entry `direct`, `is not an object`; a value that is
  not an array of strings gives entry `direct <key>`, `is not an array of strings`. Shape faults
  return before the other checks, as today.
- M8, entry `direct <key>`: `is not an exact key of files` (the key is missing from `files`, or ends
  in `/`); `is empty` (an empty list would make the gate of that script run nothing: a script with no
  own tests has no direct key and takes D-R4); `names <test>, which files <key> does not list` (each
  item). The subset rule makes M1 and M2 hold for every item through its `files` key, and a direct
  item counts as no link of its own for M6.

**The output.** With `--direct`, the selection's lines are preceded by one line,
`tier: direct (the phase gates; the full --own-files runs at the evidence gate)`, printed for every
kind (`files`, `whole`, `none`). The `selected` lines keep their form, so an `evidence.md` row copies
them as for `--own-files`. Without `--direct` nothing is printed that is not printed today.

**The code**, in `scripts/test-suite.mjs`: `parseArgs` gains `direct: false` in its defaults, the
`--direct` branch and the check after the loop; `USAGE` gains `[--own-files [--direct]]` and a line
"--direct (with --own-files): the phase gates' tier, an own file with a direct entry of the map runs
only its own tests"; `MAP_KEYS`, `mapProblems` (the M7 loop over `shared` and `files` gains `direct`;
M8 after the link checks); `selectTests` (the `tier` argument and D-R2 inside S4); `selectOwn(root,
map, files, tier)` passes `{ slow: [], shared: {}, files: {}, scanners: [], direct: {}, ...map }` and
the tier; `selectionLines(selection, tier)` prepends the `tier:` line; `main` passes
`options.direct ? 'direct' : 'full'`. The header comment (the `--own-files` paragraph) and the
comment of `selectTests` name the tier and `ADR [fast-suite]` decision 5.

**`CONTRIBUTING.md:44`** (task 3.7): "with four keys" becomes "with five keys", and after the
`scanners` key's text it gains "and `direct` (an exact `files` key, a script, with the suite test
files written for it, a subset of its `files` list)". After the S8 sentence it gains: "`--direct`,
given with `--own-files`, is the phase gates' tier: an own file whose exact key has a `direct` entry
selects only those tests, an own test file selects itself and S8 adds the scanners; every other own
path takes the rule it takes without `--direct`, and the script prints a `tier: direct` line before
the `selected` lines." The M list gains "M8 a `direct` entry that is no exact `files` key, is empty
or names a test its `files` list lacks".

**Pinned selection rules** (task 3.7 runs these greps before it edits a test, and adds a D-9 row for
any hit D-9 lacks): `grep -rnE "MAP_KEYS|slow, shared, files|four keys|five keys|selectOwn|selectionLines|parseArgs\(|--direct|direct:|tier" plugins scripts --include='*.test.mjs' --include='*-fixtures.mjs'`
and `grep -n "four keys\|S8\|M7 a map" CONTRIBUTING.md docs/openspec-flow.md CLAUDE.md`.

**Real run.** T-31 runs `--own-files --direct` on a scratch repository and shows the tier line, the
narrowed selection and, without the flag, the full one. Task 3.9 runs it on this branch's probes.

Alternatives: a separate flag such as `--own-tests` (a second spelling of the same selection, and
`--own-files`'s combination rules would have to be repeated); a `direct` list inside each `files`
value (changes the shape every reader of `files` relies on, `slowDocumentLinks`, `hubLinkProblems`
and T-16 among them); deriving the own tests from file names in code (a topic file such as
`delivery-train-*.test.mjs` names no script, and ADR 0036 decision 1 keeps the map hand-written);
the whole suite for a file with no direct entry (rejected above).

### D-15 The direct entries (AC-8, coordinator decision 8)

**The rule** for the own tests of a hook script H under `plugins/openspec/hooks/` (a `.mjs` file
there that is no test file and no fixtures module), applied to every suite test file of that folder:

1. **By name.** A test file whose stem is H's stem or starts with `<H's stem>-` is an own test of H
   (`change-loop-remote-state.test.mjs` of `change-loop.mjs`).
2. **By subject.** A test file whose stem starts with no hook script's stem (a topic file, named after
   the change that wrote it) is an own test of the one script its tests are written for: the script
   its header comment names as the subject, else the script whose functions or entry its sections
   call (through the file's own `<name>-fixtures.mjs` bindings too). The table below decides each
   topic file; the reference counts of the derivation are supporting data, not the rule.
3. **No importers.** A test file that only imports, spawns or reads H while it tests another script is
   no own test of H (decision 8: "not every file that imports it"); it stays in H's `files` list and
   runs at the evidence gate.
4. A script with no own test by 1 or 2 has no `direct` key and takes D-R4.

**The entries** (stems; each is `plugins/openspec/hooks/<stem>.test.mjs`), as derived on `27eabdfd`:

| Hook script | By name | By subject |
|---|---|---|
| `change-loop.mjs` | `change-loop-compozy`, `change-loop-declared`, `change-loop-guard-modes`, `change-loop-next`, `change-loop-open`, `change-loop-post-merge`, `change-loop-release-note`, `change-loop-remote`, `change-loop-remote-state` | `change-state-listing` (the loop's `state` listing; added on 2026-11-28 by coordinator decision, a topic file the base merge of task 3.1 brought), `change-state-stages` (the `stages` field of the loop's `state` command), `stage-models-table` and `stage-models-retry` (the model each action of the loop carries and the retry a model up, `loop.modelsOf`, `loop.render`, `loop.nextAction`), `version-pin` (the flow a change opened with, read by the loop) |
| `compozy-driver.mjs` | `compozy-driver` | |
| `conduct-check.mjs` | `conduct-check-release`, `conduct-check-rows`, `conduct-check-sessions` | |
| `deliver-check.mjs` | `deliver-check-archive-phase`, `deliver-check-archive-review-fix`, `deliver-check-archive-summary`, `deliver-check-cli`, `deliver-check-items`, `deliver-check-merge-mode`, `deliver-check-own-files`, `deliver-check-records`, `deliver-check-update-step` | `delivery-models-archive`, `delivery-models-rows`, `delivery-models-support` (the delivery model's rows of `nextStep`, `supportState`, `resolutionState`), `release-note` (its header: "the release note and the release state of deliver-check.mjs"), `release-tags` (the checker's facts and rows R1 to R3, `releaseTagFacts`) |
| `flow-check.mjs` | `flow-check` | |
| `guard.mjs` | `guard` | `stage-models-spend` (the spend readout, `guard.spendOf`, `guard.spendLines`) |
| `jira-task.mjs` | `jira-task` | |
| `machine-probe.mjs` | | `roadmap-loop-upfront-check` (the probe program's verbs: half of the file's references are to `machine-probe.mjs`) |
| `merge-setup.mjs` | `merge-setup` | |
| `project-loop.mjs` | `project-loop-documents`, `project-loop-next`, `project-loop-rounds`, `project-loop-start` | |
| `release-merge.mjs` | `release-merge` | |
| `roadmap-loop.mjs` | `roadmap-loop`, `roadmap-loop-followups`, `roadmap-loop-upfront-board`, `roadmap-loop-upfront-check` | `stage-models-roadmap` (the retry in a roadmap run, `roadmap.decideRoadmap`, `roadmap.stepDownOf`) |
| `status-line.mjs` | `status-line` | |
| `train-loop.mjs` | | `delivery-train-after`, `delivery-train-archives`, `delivery-train-boarding`, `delivery-train-depart`, `delivery-train-next` (the delivery train of ADR 0022, whose entry is `train-loop.mjs`; `delivery-train-fixtures.mjs` binds `train`, `departIn`, `nextIn` and `trainLoopFile` to it) |

An exception D-15 reports (coordinator decision, 2026-11-28): `delivery-train-boarding` runs none of `train-loop.mjs`'s functions beyond loading (D-8's class "through a product module"), so task 3.4 left it out of that key and, a `direct` entry being a subset of its key's `files` list (M8), it is in no direct entry; the `train-loop.mjs` entry holds the other four. `validate-type.test.mjs`, also brought by the base merge of task 3.1, has no direct entry: no hook script is its subject.

No direct key (D-R4): `run-file.mjs` (no test file is written for it; its readers are the loops'
tests) and `test-tmp.mjs` (a shared helper, S3, no `files` key). `hooks.json` is no script. The
topic file `test-suite.test.mjs` tests `scripts/test-suite.mjs`, no hook script, and is on no hook
entry (it is a scanner, D-12).

**The derivation proof** (task 3.8), `proof/direct-entries.txt`: the rule above verbatim, the head
sha, the list of hook scripts (`ls plugins/openspec/hooks/*.mjs` without tests and fixtures
modules), then one row per suite test file of `plugins/openspec/hooks/`: its stem, the rule that
places it (name, subject or none), its script, for a subject row the header line or the calls that
show the subject, and the reference counts per hook script from a scratch counting script under
`/var/tmp/devkit-fast-suite/` (namespace-import members, named imports, path constants and quoted
file names in the file), copied verbatim with the script. When the head holds a test file or a hook
script this table lacks (a merge of the base brought it), the name rule places a name file; a new
topic file or a new hook script with no name file is a choice this design does not make, and the
conductor reports it to the coordinator before the map is edited.

**The check against the map.** Every direct item is in its key's `files` list (M8). When the hub
narrowing of D-8 (task 3.4) dropped a test this table names, the direct test is no "through a product
module" reader by definition, so the task stops and the conductor reports the pair to the
coordinator: neither the class rule nor this table is changed to fit.

### D-16 Where the gates run (AC-3, AC-7, coordinator decision 8)

**The rule.** In this repository every phase gate but the last runs the direct tier,
`node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`. The last phase's gate
is the evidence gate and runs the full selection,
`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`; a plan of one phase has only
that gate. The verifier runs every gate task's command, split on `&&` (`plugins/core/agents/pr-verifier.md`,
"`### Gates` table"), and `tasksItem` of `deliver-check.mjs` asks for a pass row per part, so the
evidence holds a `--direct` row and a full `--own-files` row; after every merge of the base that
stales the evidence, the new evidence runs the full selection again. The whole suite stays at the
train and on `main` (ADR 0036 decisions 5 and 6). CI's `check` job keeps `--own-files`
(`.github/workflows/ci.yml:28`, unchanged).

**Where the phase-gate command is written, searched for this plan**
(`git grep -n -e "--own-files" -- . ":(exclude)openspec/changes" ":(exclude)*.test.mjs"` and
`grep -rniE "test command|phase gate|gate task" plugins/openspec plugins/core openspec/schemas .compozy`):

| Place | What it says today | Edit (task 3.11) |
|---|---|---|
| `openspec/config.yaml:43`, the `Gates:` line of `context` | "A phase gate names `node scripts/test-suite.mjs --own-files` ... and `python3 scripts/check.py`; the selective part ... needs its own passing row after every base merge ..." | its first clause becomes "A phase gate names `node scripts/test-suite.mjs --own-files --direct` (ADR [fast-suite] decision 5: the own tests of the change's own files, the map's `direct` entries) and `python3 scripts/check.py`, except the last phase's gate, the evidence gate, which names `node scripts/test-suite.mjs --own-files` (ADR 0036: every test the change's own files map to) and `python3 scripts/check.py`; the selective parts are not parts of the train's command, so each needs its own passing row, and the full one a passing row after every base merge that stales the evidence"; the rest of the line (the one-file gate, the `--test-name-pattern="^<name>"` sentence) is unchanged. This is how future plans get the command: the planner reads `context` in every artifact (`openspec/config.yaml:32-33`) |
| `openspec/config.yaml:35`, `Test command:` | `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` | unchanged: it is the command the evidence and the reviewers run ("the project's test command runs once, in the evidence stage", `docs/openspec-flow.md:347`), the full selection; `selective-tests-by-map-2 AC-5 T-30` pins it |
| `openspec/config.yaml`, `rules.tasks` | "One "## N." group per phase, each ending with a gate task that names the test command" | unchanged: the `Gates:` line says which command each gate names |
| `CLAUDE.md:34`, the `--own-files` Commands row | "(gates, proof, after a base merge; ...)" | "(the last phase's gate, which is the evidence gate, the proof, after a base merge; about E minutes for a change on `change-loop.mjs` beside another gate; ...)", the rest kept; a new row after it: "The own tests of the change's own files, the map's `direct` entries (every phase gate but the last; about D minutes for a change on `change-loop.mjs` beside another gate, as measured: a run cannot end before its largest selected test file; `scripts/test-map.json`)" with `node scripts/test-suite.mjs --own-files --direct`. D and E as in the `docs/openspec-flow.md:347` row; neither row says "on an idle", so the `suite-speed AC-8` pin, which reads the whole-suite row, still finds only that one |
| `CLAUDE.md:52`, the working rule on the selective part | "The selective gate part (`node scripts/test-suite.mjs --own-files`) is its own `pass` row ..." | "Each selective gate part (`node scripts/test-suite.mjs --own-files --direct` at a phase gate, `node scripts/test-suite.mjs --own-files` at the evidence gate) is its own `pass` row ...", the rest kept |
| `CONTRIBUTING.md:44` | "for a phase gate, the proof and the run after a base merge"; "A change's gates, proof and runs after a base merge use `--own-files`" | "for the last phase's gate (the evidence gate), the proof and the run after a base merge"; "A change's phase gates use `--own-files --direct` (about D minutes for a change on `change-loop.mjs` beside another gate, as measured: a run cannot end before its largest selected test file), its evidence gate, proof and runs after a base merge use `--own-files` (about E minutes for the same change)" (the `--direct` sentences of D-14 beside it); the paragraph is not the one after the command block, which `suite-speed AC-8` reads |
| `docs/openspec-flow.md:347`, the sentence task 2.8 adds | "In this repository a change's gates, its proof and its runs after a merge of the base run `node scripts/test-suite.mjs --own-files` (about M minutes ...)" | "In this repository a change's phase gates run `node scripts/test-suite.mjs --own-files --direct` (about D minutes for a change on `change-loop.mjs` beside another gate, as measured: a run cannot end before its largest selected test file), and its evidence gate, its proof and its runs after a merge of the base run `node scripts/test-suite.mjs --own-files` (about E minutes for the same change), ..." with the whole-suite clause of D-7 kept; D and E are probe-a's direct and evidence-gate `suite:` seconds of the latest `proof/gate-pair.txt` sections, in minutes rounded up: 3.11 writes D = 7 (394.9 s) and E = 17 (1001.9 s) from 3.9's sections, and 3.14 changes them only when its final pair rounds to other minutes (coordinator decision 10). `own-files AC-9 docs` keeps every pattern |
| `plugins/openspec/schemas/devkit/schema.yaml:400-401`, `devkit-lite/schema.yaml:314-315` and their copies under `openspec/schemas/` | "End each group with a gate task, e.g. `- [ ] N.9 Gate: <test command> green; ...`" | unchanged: the packs' schemas name no command; a project's `context` names it |
| `plugins/openspec/skills/ship-change/SKILL.md:56`, `plugins/openspec/skills/devkit/SKILL.md:115`, `plugins/openspec/hooks/change-loop.mjs` (the `gate` step), `.compozy/loops/devkit-change/loop.yaml:466` | run the gate task's backticked command (`detail.command`, `next.command`) | unchanged: they read the command `tasks.md` writes |
| `plugins/openspec/skills/devkit/templates/config.yaml:40` | "Test command: <e.g. npm test ...>" | unchanged: a template for other projects, with no `--direct` |
| `plugins/core/agents/pr-verifier.md:57` and its generated copy | one Gates row per gate part | unchanged: it already gives each part its own row |
| `.github/workflows/ci.yml:28` | `--own-files` on a pull request | unchanged |

**This change's own gates.** Every gate task of this `tasks.md` (1.8, 2.9, 3.16) keeps
`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`, as the plan was approved and
the loop reads it; the rule applies to plans written after this change lands.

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
- [AC-3 cannot be met by the map] → confirmed by task 2.7 (1047.2 s); coordinator decision 8 adds
  the direct tier (D-14) for the phase gates, and AC-3 is measured on it.
- [The narrowed hub keys still select most of the suite] (confirmed by task 3.3: 40, 53, 52, 38, 4
  and 29 of 70, four of six above half) → accepted by coordinator decision 9: the counts are recorded
  as measured (task 3.12), the proposal, the evidence and the record say so plainly, the phase gates
  run the direct tier, and the full selection's cost is the evidence-gate pair of task 3.9 (and of
  3.14 when it runs), reported beside AC-3's figure.
- [The direct tier misses 120 s] → confirmed by task 3.9: 394.9 s for `change-loop.mjs` and
  428.9 s for `deliver-check.mjs` beside each other, because `change-loop.mjs`'s direct entry holds
  four files that took 294.5 to 383.2 s in that run (`change-loop-compozy`, `change-loop-declared`,
  `change-loop-remote-state`, `change-loop-remote`, "Context"), none of the nine of AC-5, and a gate
  cannot end before its longest file. Accepted by coordinator decision 10: AC-3 is restated as
  measured, the documents state the measured minutes with that reason, the proposal, the record and
  the evidence say plainly that 120 s is not met, and task 3.10 puts `slow-files-split-2` on the
  roadmap to split those four files. Still a phase gate of about 7 minutes against about 17 for the
  full selection.
- [The direct tier misses a break] (a test that imports or spawns the changed script while it tests
  another one) → the full selection runs at the evidence gate and after every base merge that stales
  the evidence (D-16), before the first review round; the train's whole suite stays the backstop
  (`ADR [fast-suite]`, Consequences).
- [A direct entry is wrong or goes stale] (a new test file of a script, a topic file placed on the
  wrong script) → the name rule places a new `<script>-*.test.mjs` with no choice, M8 refuses an
  entry outside its `files` list or empty, T-32 asks a decision for every new hook script, and the
  evidence gate's full selection still runs every reader the map names.
- [Future plans keep the old gate] (a planner copying an earlier `tasks.md`) → the `Gates:` line of
  `openspec/config.yaml`, which every artifact shows, names both commands, and T-33 pins it; an old
  plan's full gate is slower, never weaker.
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
- [The full selection runs twice at the end of a delivery] (the last phase's gate, then the
  evidence run of the same command) → accepted: the gate is the implementer's proof that the phase is
  done and the evidence is the verifier's run at the recorded commit; both are the full selection,
  as ADR 0036 decision 4 has them today ("Open Questions").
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
keys → the direct tier (D-14) → the direct entries (D-15) → where the gates run (D-16) → the direct probe
→ the follow-up roadmap line → the documents' minutes → final measures.

**Per surface.** Repository tooling: `scripts/test-suite.mjs` (D-2, D-12, D-14), `scripts/test-map.json`
(D-6, D-8, D-12, D-13, D-15). devkit-openspec: `plugins/openspec/hooks/deliver-check.mjs` (D-4),
`plugins/openspec/hooks/test-fixtures.mjs` (D-5), both schemas (D-3). devkit-core:
`plugins/core/agents/test-runner.md`. devkit-compozy: the generated test-runner template.
Documents and records (D-7, D-16), with `openspec/config.yaml`'s `Gates:` line (D-16). No frontend,
worker or CI surface.

**File structure.**

- Modify: `scripts/test-suite.mjs`, `scripts/test-map.json`,
  `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/test-fixtures.mjs`,
  `plugins/openspec/schemas/devkit/schema.yaml`, `plugins/openspec/schemas/devkit-lite/schema.yaml`,
  `openspec/schemas/devkit/schema.yaml`, `openspec/schemas/devkit-lite/schema.yaml`,
  `plugins/core/agents/test-runner.md`, the generated `plugins/compozy/kit/templates/agents/test-runner/AGENT.md`,
  `.compozy/agents/test-runner/AGENT.md`, `.compozy/kit-manifest.json`, `docs/catalog.md`, `plugins/core/README.md`, `docs/roles.md`,
  `docs/coordination-design.md` (row 9 of the stage table, D-3), `CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md`, `openspec/config.yaml`,
  `openspec/roadmap.md` (two ticks and the `slow-files-split-2` line, D-7), the headers of ADR 0025, 0026 and 0036, the Consequences and Review
  trigger of `docs/adr/fast-suite.md` (written in this plan revision, D-7); the tests of D-9
  (`test-suite.test.mjs`, `deliver-check.test.mjs`, `deliver-check-cli.test.mjs`,
  `flow-check.test.mjs`, `delivery-train-after.test.mjs`, `change-loop-compozy.test.mjs`);
  `plugins/openspec/hooks/conduct-check.test.mjs` (the waits of D-11, task 1.7); possibly
  `plugins/openspec/hooks/deliver-check-fixtures.mjs` for the hand-resolved merge helper;
  `plugins/openspec/hooks/test-fixtures.mjs` again for L2 (task 2.4); `test-suite.test.mjs` for T-17
  to T-23, the M7 literal, the S-rule comment and the live-file exception (D-9, D-12, D-13), for
  `SPLIT_PARTS` and the stem-resolved pins under a split (D-6, task 2.6), for the two
  `KEPT_HUB_READERS` lists (D-9, task 3.4), and for T-24 to T-33, the `pick` helper's `tier` and the
  M7 literal's `direct` (D-9, D-14, D-15, D-16, tasks 3.7, 3.8 and 3.11); `openspec/config.yaml` again for
  the `Gates:` line, `CLAUDE.md` (the `--own-files` row, the new `--direct` row, the working rule),
  `CONTRIBUTING.md:44` and `docs/openspec-flow.md:347` again (D-14, D-16).
- Create: the split parts and fixtures modules of D-6 (named in `proof/after-l2.txt`), and the proof
  files of D-10 (`after-l2.txt`, `head-whole.txt`, `same-tests.txt`, `gate-pair.txt`,
  `before-selection.txt`, `after-selection.txt`, `hub-coverage.txt`, `hub-classes.txt`,
  `live-readers.txt`, `agent-readers.txt`, `direct-entries.txt`).
- Delete: each split file, replaced by its parts.

**Estimate.** Optimistic 38 h, likely 57 h, pessimistic 84 h (about a third is wall clock: five
whole runs, two base-name runs, the profile, a coverage run, the 2.7 probe, the 3.9 probe of two
pairs and at most one final probe of two pairs, each behind the whole-suite lock). Phase 1, phase 2
and tasks 3.1 to 3.9 are done; decision 8 added about 9.5 h to phase 3, and decision 10 adds the
half hour of task 3.10 and saves the final probe when no merge of the base comes in after 3.9.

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
| The direct tier: `--direct`, the `direct` key, M8, D-R1 to D-R4, T-24 to T-31 (3.7) | 4 | Core | MEDIUM |
| The direct entries, `proof/direct-entries.txt`, T-32 (3.8) | 2 | Core | MEDIUM |
| The direct probe, two pairs, the stop it took (3.9) | 1 | Testing | HIGH |
| The `slow-files-split-2` roadmap line and its four live-roadmap tests (3.10) | 0.5 | Documentation | LOW |
| Where the gates run, with 3.9's minutes: config, `CLAUDE.md`, `CONTRIBUTING.md`, flow page, T-33 (3.11) | 1.5 | Documentation | LOW |
| After selections with the direct sections, exit checks (3.12) | 1 | Testing | LOW |
| Validation, the final AC-3 measure and its closing section, the final whole run (3.13 to 3.15) | 4 | Testing | MEDIUM |

**Risks.** As in "Risks / Trade-offs", with probability × impact: the suite above 5 minutes
(HIGH × MEDIUM, known and accepted by decision 7); L2 saving little (HIGH × LOW); the template
changing what a test sees (LOW × MEDIUM); AC-3 not met by the map (HIGH × HIGH, confirmed, answered by
decision 8); the hub keys still above half the suite (HIGH × MEDIUM, confirmed by task 3.3, accepted
by decision 9); the direct tier above 120 s (HIGH × MEDIUM, confirmed by task 3.9, accepted by
decision 10, the follow-up line of task 3.10); a break the direct tier misses (MEDIUM × LOW); a stale direct entry (MEDIUM × LOW); future
plans keeping the old gate (LOW × LOW); the full selection run twice at the end (HIGH × LOW,
accepted); S8 and the live keys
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
- The direct entries of D-15 hold at the head of phase 3: they were derived on `27eabdfd` and lie
  within the current `files` lists; task 3.8 derives them again after 3.1's merge and 3.4's
  narrowing, and a difference that needs a choice goes to the coordinator (D-15).
- The verifier runs every gate task's command and `tasksItem` asks a row per part
  (`plugins/core/agents/pr-verifier.md`, "`### Gates` table"; `delivery-train-archives.test.mjs:71`),
  which is what puts the full selection into the evidence (D-16).

**Dependencies.** ADR 0036 decisions 1 to 6 (the map, selection, CI, train), delivered by
`selective-tests-by-map-2`; `test-map-hub-links` (archived on `origin/main` as
`2026-11-28-test-map-hub-links`; task 3.1 checks it after the merge); the two records of
`decisions.md`; coordinator decisions 6 to 10; `ADR [fast-suite]` decision 5 (the direct tier),
which the adr-author writes in `docs/adr/fast-suite.md`.

## Open Questions

None that changes the specs or the approach. The stop points (task 2.7 for AC-3, done; task 3.8 for
a direct entry a merge makes a choice of; task 3.9 for a direct tier above 300 s, taken and lifted
by coordinator decision 10; task 3.12 for a hub count that differs from the classes (D-8; a count
above half the suite is recorded, coordinator decision 9) and for the checks of D-13 and D-15)
report measures to the coordinator; they decide nothing in advance. No task stops on 300 s any more:
no whole-suite task (coordinator decision 7) and no AC-3 measure (coordinator decision 10). Task 1.7
reported its `load-sensitive` W4 rows the same way.

For the coordinator, two points this plan reported rather than decided:

- The direct tier of `change-loop.mjs` could hardly end under 120 s while `change-loop-compozy`,
  `change-loop-declared`, `change-loop-remote-state` and `change-loop-remote` stay whole. Task 3.9
  confirmed it (394.9 s, the four files at 294.5 to 383.2 s), and coordinator decision 10 answered
  it: this change ships the measured figures, and `slow-files-split-2` (task 3.10) splits the four
  files later.
- The full selection runs at the last phase's gate and again in the evidence run (D-16): the rule
  reads "once per delivery" as one gate plus its evidence run, not one process.
