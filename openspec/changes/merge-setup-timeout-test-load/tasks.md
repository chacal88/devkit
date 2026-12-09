<!-- devkit-stage tasks result=passed attempt=1 commit=440f6e3651dca616c21a6f309687380cf76fa998 -->
# Tasks

Change: `merge-setup-timeout-test-load` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `440f6e36` on `main` `3784d582` (train 105). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below. Edited: `plugins/openspec/hooks/merge-setup.mjs` (`makeGh`'s signature, its one spawn call and
the comment above it) and `plugins/openspec/hooks/merge-setup.test.mjs` (U7's body and its comment). Not
edited: `scripts/test-map.json`, `plugins/openspec/hooks/test-fixtures.mjs`, every other hook, test file,
agent, skill, document, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a
CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034). After the plan approval this file is
not edited (but for the base-merge corrections task 1.1 names); a task's done state is its row in
`evidence.md`.

**Who runs what.** Every task that runs a test, the load or a gate starts with `Conductor:` or `Gate:` and
is the conducting session's, under the machine's slot lock (the whole-suite lock): no test file runs while
another session's suite or a train's whole suite runs on the machine, and a run that overlapped one is
redone. The implementer writes only the two edits, H-3 (task 1.2) and H-2 (task 1.4), and runs nothing;
the `node -e` check of task 1.4 is the session's.

**How every test run is made (this machine).** Phase 1 runs and the gates go through
`node scripts/test-suite.mjs`, as a background command of the tool, never with a shell `&`, with
`TMPDIR=/var/tmp/ds` (a gate's `env` prefix and any `--concurrency` flag go in its `evidence.md` result
column, never in the command column). The load runs of task 2.2 call `node --test` directly, as AC-2
names: `scripts/test-suite.mjs` holds new files while the 1-minute load is at or above the core count
(ADR 0037), which the synthetic load reaches. Each run's output goes to the session's scratchpad first;
only extracted lines (the summary counts, the `selected` and `suite:` lines, U7's line, the load lines)
are copied under `openspec/changes/merge-setup-timeout-test-load/proof/`, with no home path, user name or
host name in them, checked by a grep before the first commit.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.5, 1.6, 2.2, 2.3 |
| AC-2 | 2.2, 2.3 |
| AC-3 | 1.4, 1.5, 1.6, 2.1, 2.3 |

## The how

**H-1 U7's invariant, layer and suite.** Invariant: a `gh` call cut by its timeout (`timedOut: true`,
status not 0) is not remembered inside `withReadOnceGh`, so the same read-only call made again in the
scope starts `gh` again and reports the timeout again. Layer: the runner `makeGh` returns, in
`plugins/openspec/hooks/merge-setup.mjs` (the memo write `if (key !== null && result.status === 0)`, line
49 at the plan base). Suite: `merge-setup` (`plugins/openspec/hooks/merge-setup.test.mjs`, the
`board-read-fits-pane-limit U*` tests). The behaviour is the scenario "A read that times out" of
`openspec/specs/roadmap-coordination/spec.md`, unchanged. What the test stood in for `gh` with (a process
that sleeps past a 300 ms timeout, counted by a log written after its start) made the count depend on the
process starting within 300 ms; the fake spawner of H-3 is counted when `makeGh` calls it, before any
clock, so the count no longer depends on the machine's load. ADR 0041 decision 3 is the pattern: a test of
a decision takes the facts the tool would give and starts no tool where it can, and a converted test keeps
its name and what it asserts.

**H-2 The seam (`plugins/openspec/hooks/merge-setup.mjs`, `makeGh`, lines 28 to 39).** The signature
becomes `export function makeGh(cwd, env = process.env, timeoutMs = GH_TIMEOUT_MS, spawn = spawnSync) {`
and line 39's `spawnSync('gh', args, {` becomes `spawn('gh', args, {` with the same options object. The
runner's comment (lines 28 to 31) gains one sentence at its end: "`spawn` (default `spawnSync`) is the tests'
seam: a test hands a function with spawnSync's signature and result shape." Nothing else in the file moves:
the result object, `readOnceKey`, the memo write and the `spawnSync` import are as they are. No caller is
edited: no call in `plugins/` or `scripts/` passes a fourth argument today (grep at the plan base of
`makeGh(` calls with three commas: none), and `deliver-check.mjs` re-exports `makeGh` unchanged.

**H-3 The test (`plugins/openspec/hooks/merge-setup.test.mjs`, U7, lines 533 to 541).** The comment line
above it becomes
`// board-read-fits-pane-limit U7: AC-3 (times out), a read cut by its timeout is not remembered; the spawner stands in for gh and reports the timeout at once, so no clock is raced (merge-setup-timeout-test-load).`
The test keeps its name, `board-read-fits-pane-limit U7: a read cut by its timeout is made again`, and its
body becomes, using only names the file already has (`M`, `READ_ROUTE`, `here`, `assert`):

| Step | Body |
|---|---|
| fake spawner | `const seen = [];` and `const spawn = (cmd, args, opts) => { seen.push([cmd, args, opts.cwd, opts.timeout]); return { pid: 0, output: [null, '', ''], stdout: '', stderr: '', status: null, signal: 'SIGTERM', error: Object.assign(new Error('spawnSync gh ETIMEDOUT'), { code: 'ETIMEDOUT' }) }; };` (the result shape spawnSync gives a child cut by its timeout, task 1.4 proves it on this Node) |
| runner | `const run = M.makeGh(here, { ...process.env, PATH: '/nonexistent' }, 300, spawn);` (the `PATH` keeps a runner that ignored the spawner from reaching a real `gh`: it answers `missing`) |
| calls | `const [a, b] = M.withReadOnceGh(() => [run(['api', READ_ROUTE]), run(['api', READ_ROUTE])]);` |
| asserts (AC-1) | `assert.deepEqual(seen, [['gh', ['api', READ_ROUTE], here, 300], ['gh', ['api', READ_ROUTE], here, 300]], 'both calls reach the spawner');` then `assert.equal(a.timedOut, true);`, `assert.equal(b.timedOut, true);`, `assert.equal(a.status, null);` and `assert.deepEqual(a, b);` |

No `readWorld`, `fakeGh`, `sleep` or timer is left in U7; `readWorld`, `READ_KEY` and the fake `gh`'s `sleep`
part stay for the other tests and the other suites that use them.

**H-4 The red runs (AC-1).** (a) At the base: with H-3 written and `merge-setup.mjs` untouched,
`node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs` fails U7 alone (the base runner
ignores the fourth argument, spawns the real spawnSync on a `PATH` without `gh` and answers `missing`, so
`seen` is empty), every other test passing; saved as `proof/red-at-base.txt`, its row
`pass: red on the base as the plan expects` with the measured counts. (b) After H-2, a scratch edit of the
memo write: line 49 becomes `if (key !== null && (result.status === 0 || result.timedOut)) readOnce.set(key, { ...result });`;
the same file run fails U7 alone (`seen` holds one call), saved as `proof/red-memo-keeps-cut.txt`, row
`pass: red against a memo that keeps a cut read, as the plan expects`; then the line is restored by hand,
never by a destructive Git command.

**H-5 Greps and the map.** At the plan base: `makeGh(` is called with at most three arguments everywhere
(production, all with one or two: `deliver-check.mjs`, `flow-check.mjs`, `change-loop.mjs`,
`project-loop.mjs`, `train-loop.mjs`, and `github-setup.mjs` and `gh-version.mjs` under
`plugins/openspec/skills/devkit/scripts/`; tests: two calls pass a third argument, U7 with 300 and
`deliver-check-archive-phase.test.mjs:196` with 1500, the latter keeping a real-process timeout check
through the three-argument runner). No test pins `makeGh`'s signature, its comment or `makeGh.length`.
U7's name and asserts are pinned only by U7 itself. `scripts/test-map.json` needs no edit: no file is added
or moved; `merge-setup.mjs` is a key of `files` (64 entries, `merge-setup.test.mjs` and
`deliver-check-archive-phase.test.mjs` among them) and of `direct` (`merge-setup.test.mjs`,
`roadmap-board-gh-once.test.mjs`); the test file is under `plugins/` and selects the five `scanners` (S8).

**H-6 The load (AC-2).** Task 2.2, in this order, all under the slot lock and with no other suite or test
run on the machine:

1. `N` is `sysctl -n hw.ncpu`, raised to 12 when smaller. One background command of the tool starts the
   load and records each process id: `bash -c 'for i in $(seq N); do yes > /dev/null & echo $! >> <scratchpad>/load.pids; done; wait'`
   (`N` and `<scratchpad>` written out). The load is stopped by those ids only, `kill $(cat <scratchpad>/load.pids)`,
   never `pkill` or `killall`, and stopped before task 2.3.
2. Wait until the 1-minute load (`sysctl -n vm.loadavg`, its first number) is above 11.
3. Three runs on the branch, one after the other: `node --test plugins/openspec/hooks/merge-setup.test.mjs`
   from the worktree root, output to the scratchpad. Before and after each run the `vm.loadavg` line is
   recorded; a run whose before or after load is 11 or less does not count and is made again. A counted run
   with any failing test stops the task: AC-2 failed (a failure of a test other than U7 is out of scope,
   reported to the coordinator, and no other test is changed).
4. One run on the base commit (`git merge-base HEAD origin/main`, its sha recorded) under the same load:
   `git archive <sha> | tar -x -C <scratchpad>/merge-setup-base` into an empty folder, then
   `node --test plugins/openspec/hooks/merge-setup.test.mjs` from that folder, with its own load lines.
5. `proof/load-runs.txt`: `N`, the core count, and for each run its label (run 1, run 2, run 3, base), the
   sha it ran, its load lines, U7's line with its duration and the summary counts (tests, pass, fail).
   Rows: one per branch run, `pass:` with its counts and loads; the base row reads `pass: base run
   recorded` followed by its counts, its loads and U7's outcome, whatever it is.

| Test, run or command | AC variant it proves | Where |
|---|---|---|
| U7, the `seen` assert | AC-1: two identical read-only calls in `withReadOnceGh` reach the fake spawner twice, with the same arguments, folder and timeout | 1.5, 1.6, 2.3 |
| U7, the `timedOut`, `status` and `deepEqual` asserts | AC-1: the spawner reports the timeout and both results have `timedOut: true` (asserted for `a` and for `b`) | 1.5, 1.6, 2.3 |
| `awk '/U7: a read cut by its timeout/,/^\}\);/' plugins/openspec/hooks/merge-setup.test.mjs \| grep -cE 'sleep\|setTimeout\|readWorld\|fakeGh'` prints `0` | AC-1: without sleeping or racing a timeout | 1.3 |
| Red runs (a) and (b) of H-4 | AC-1: U7 fails when the runner ignores the spawner and when the memo keeps a cut read | 1.3, 1.5 |
| `node -e` of task 1.4 | AC-1: the fake's result is the shape spawnSync gives a child cut by its timeout on this Node | 1.4 |
| Branch runs 1, 2 and 3 of H-6 | AC-2: each of the three runs under load above 11, each its own row | 2.2 |
| Base run of H-6 | AC-2: the run on the base commit under the same load, recorded beside them | 2.2 |
| U1 to U6 and U8 to U14 and the `mergeSetup:` tests of `merge-setup.test.mjs`, unchanged, all through the three-argument runner and the real spawnSync | AC-3: `makeGh` with three arguments returns what it returned before (U6 asserts a failure's status, stderr and equal results; U8 the statuses; `mergeSetup: gh missing from PATH fails closed` the `missing` answer); the rest of the merge-setup suite passes | 1.5, 1.6, 2.3 |
| `post-merge: any other read error, or a stalled gh, ...` of `deliver-check-archive-phase.test.mjs`, unchanged | AC-3: a real `gh` process cut by its timeout through the three-argument runner still reports `gh timed out` | 2.3 |
| `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` | AC-3: the diff is the H-2 lines only | 1.4, 1.5, 2.1 |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| Another timing-dependent test of the file fails under the synthetic load | MEDIUM × MEDIUM | Out of scope: the task stops, the failure goes to the coordinator, no other test changes (H-6 step 3) |
| The synthetic load starves the session's own tools or another session | MEDIUM × LOW | `N` is the core count; the load is stopped by its ids as soon as step 4 ends, before the gate |
| The extracted base tree misses something the test needs (it is no git checkout) | LOW × LOW | The suite's git is the fake (ADR 0041) and the test reads only files of the tree; a run that fails for a reason other than a test is reported, and the base row is made from a detached `git worktree add` in the scratchpad instead |
| A sibling merges into `main` and moves `makeGh` or U7 before the work | LOW × LOW | Task 1.1 merges `origin/main` first and corrects the line numbers here and in `proposal.md` in the same commit |

Effort: optimistic 1 h, likely 2 h, pessimistic 4 h (the load runs dominate). Core 0.25 h (H-2), Testing
0.5 h (H-3 and the red runs), Testing 1 h (the load runs), Documentation 0.25 h (evidence rows).

## 1. The spawner seam and U7

- [x] 1.1 Conductor: merge `origin/main` into the branch if it moved since the plan base (the last risk row); check: `git merge-base --is-ancestor origin/main HEAD` exits 0, and any correction of a line number or name this plan states is in the merge commit, with `proposal.md` and this file.
- [x] 1.2 Rewrite U7 in `plugins/openspec/hooks/merge-setup.test.mjs` as H-3 states, `merge-setup.mjs` untouched (AC-1); check: `git diff --name-only origin/main` lists `plugins/openspec/hooks/merge-setup.test.mjs` and files under `openspec/changes/merge-setup-timeout-test-load/` only.
- [x] 1.3 Conductor: make red run (a) of H-4 (AC-1); check: `proof/red-at-base.txt` shows U7 failing alone, its `evidence.md` row `pass: red on the base as the plan expects`; and the H-3 grep of the test table prints `0`, its output in a row.
- [x] 1.4 Add the spawner parameter to `plugins/openspec/hooks/merge-setup.mjs#makeGh` as H-2 states (AC-1, AC-3); check: `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` shows the signature, the call and the comment sentence only; and, by the conducting session, `node -e "const r=require('node:child_process').spawnSync('sleep',['2'],{timeout:100,encoding:'utf8'});console.log(r.error&&r.error.code,r.status,r.signal)"` prints `ETIMEDOUT null SIGTERM`, its output in a row.
- [x] 1.5 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs` green (every test passing, saved as `proof/merge-setup-green.txt`), then make red run (b) of H-4 and restore the line (AC-1, AC-3); check: `proof/red-memo-keeps-cut.txt` shows U7 failing alone, and `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` again shows the H-2 lines only.
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-3); each part its own `pass` row in `evidence.md`, the selective one with its `selected` lines and `suite:` line saved as `proof/gate-direct.txt`.

## 2. Evidence under load

- [ ] 2.1 Conductor: record the scope (AC-3); check: `git diff --name-only origin/main` lists only `plugins/openspec/hooks/merge-setup.mjs`, `plugins/openspec/hooks/merge-setup.test.mjs` and files under `openspec/changes/merge-setup-timeout-test-load/` (so `scripts/test-map.json` is unchanged), its output in an `evidence.md` row.
- [ ] 2.2 Conductor: make the load runs of H-6, three on the branch and one on the base commit, and stop the load by its ids (AC-1, AC-2); check: `proof/load-runs.txt` holds the four runs' extracted lines, each branch run with fail 0 and loads above 11, one `evidence.md` row per run, and `grep -nE '/Users/|/home/' openspec/changes/merge-setup-timeout-test-load/proof/*` prints nothing.
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate merge-setup-timeout-test-load --type change --strict` (AC-1, AC-2, AC-3); run with the load stopped; each part its own `pass` row in `evidence.md`, the selective one with its `selected` lines and `suite:` line saved as `proof/gate-own-files.txt`.

## Workflow follow-up

- No real run of a stage agent: the change alters no agent text, and no plan rule reacts to an agent's
  failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
