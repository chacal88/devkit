<!-- devkit-stage tasks result=passed attempt=1 commit=a18f56d4cb331fda21bfb547ee93e95486f7243d -->
# Tasks

Change: `board-read-fits-pane-limit` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/roadmap-coordination/spec.md`, `release.md`). Plan base:
`a18f56d`; the conducting session merges `origin/main` (`ea12f76`, PR 382) before the first readiness
round. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Edited: `plugins/openspec/hooks/merge-setup.mjs` (beside `makeGh`, and the runner
`makeGh` returns), `plugins/openspec/hooks/roadmap-loop.mjs` (two lines: the import from
`./merge-setup.mjs` and the `--board` dispatch line of `statusCmd`),
`plugins/openspec/hooks/merge-setup.test.mjs` (tests appended), the new
`plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`, and `scripts/test-map.json`. Not edited: the
bodies of `statusBoard`, `sharedReads`, `collectRoadmap` and `boardJsonOf` (PR 381,
`board-change-outside-roadmaps`, edits them; `change-state-other-machine` plans `boardJsonOf`),
`plugins/openspec/hooks/roadmap-board.test.mjs` (PR 381 edits it), `test-fixtures.mjs`,
`change-loop-fixtures.mjs`, `deliver-check.mjs`, `flow-check.mjs`, `change-loop.mjs`, every panel file,
`docs/openspec-flow.md` (its board paragraph is the line PR 381 edits, and its "writes nothing" stays
true), and every other test file. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
writes an ADR: `release.md` carries the release (ADR 0034). Every new test's name starts
`board-read-fits-pane-limit U<n>` (unit) or `board-read-fits-pane-limit B<n>` (board), and the comment
line above it names its invariant, its layer and its suite; the test table below gives each name after
that prefix.

Test runs on this machine (the Mac): prefix every command that runs tests with
`env TMPDIR=/var/tmp/devkit-suite` (the default TMPDIR makes the daemon socket path too long); run it as
a background command of the tool, never with a shell `&`; before each run check the coordinator's
whole-suite lock and wait while it is held, and run no test while a train's whole suite runs; record
`sysctl -n vm.loadavg` next to each gate's output. Run every test file through
`node scripts/test-suite.mjs`, never bare `node --test`. No whole-suite run. Save each gate's output under
`openspec/changes/board-read-fits-pane-limit/proof/` as extracted lines (CONTRIBUTING: a first line
`# <command> at <git rev-parse HEAD>`, the failing test names, the `selected` and `suite:` lines, a last
line `# exit <code>`, the home folder written `~`). Leave no scratch file in the tree, and end every
task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `board-reads-once` | 1.1, 1.2, 2.1, 2.2, 2.6 |
| AC-2 | `same-board` | 2.1, 2.2, 2.5, 2.6 |
| AC-3 | `failure-not-remembered` | 1.1, 1.2, 1.4, 2.6 |
| AC-4 | `fits-pane-limit` | 2.5 |
| AC-5 | `board-only` | 1.1, 1.2, 2.1, 2.2, 2.6 |

## The how

**H-1 The read-once scope (`plugins/openspec/hooks/merge-setup.mjs`, right after `makeGh`).** One
module-level memo, `null` while no scope is open, and three exports, each preceded by a comment line in
the file's style:

- `withReadOnceGh(fn)`: when no scope is open, opens one with a new empty `Map`; when one is open, keeps
  it (a nested call shares the outer memo). Runs `fn()` and returns its result; in a `finally` restores
  the memo it found (so the outer scope stays open after a nested one, and a throw closes the scope it
  opened and propagates unchanged). Synchronous only: every `status --board` read is synchronous.
- `readOnceOpen()`: `true` while a scope is open, else `false`.
- `readOnlyGhCall(args)`: `true` only for these shapes, `false` for every other `args`:
  - `args[0] === 'api'` and `args[1] === 'graphql'`, no `--input` and no method flag (below), at least
    one field named `query`, and every field named `query` has a value whose text, leading whitespace
    removed, starts with `query` or `{` (a `mutation` is never read-only);
  - `args[0] === 'api'`, `args[1]` any other route, and none of: a method flag (`-X`, `--method`, or a
    token starting `-X` or `--method=`, whatever the method named), a field flag (`-f`, `-F`, `--field`,
    `--raw-field`, or a token starting `-f`, `-F`, `--field=` or `--raw-field=`), `--input` or a token
    starting `--input=` (a field makes `gh api` send a POST);
  - `args[0] === 'pr'`, `args[1]` one of `view`, `list`, `checks`, and none of `--watch`, `--web`, `-w`.
  A field's name and value are read from the token after `-f`, `-F`, `--field` or `--raw-field`, or from
  the same token after `=` for `--field=` and `--raw-field=`, or from the rest of a glued `-f...`/`-F...`
  token; the name is the text before the first `=`.

The runner `makeGh(cwd, env, timeoutMs)` returns reads the memo at each call. When a scope is open,
`readOnlyGhCall(args)` is true, every key of `opts` is `input` or `timeout`, and `opts.input` is absent
or a string, the call's key is `JSON.stringify([cwd, args, opts.input ?? null])` (the `cwd` the runner
was made with; `timeout` and `env` are not in the key: within one process the env differs between
runners only by the devkit keys `cleanOf` strips, which `gh` does not read). A key the memo holds returns
a shallow copy of the stored result and starts no process. Otherwise the call runs as today; when it has a
key and its `status` is `0`, a shallow copy of its result is stored under the key. A result with any
other `status` (a failure, a cut by the timeout, a missing `gh`, a cut output) is never stored, so the
same call later starts `gh` again (AC-3). With no scope open, or a call that has no key, the runner does
exactly what it does today. The result object keeps its keys (`status`, `signal`, `stdout`, `stderr`,
`missing`, `timedOut`, `overflowed`). `OFFLINE_GH` and every other export are unchanged.

**H-2 The wiring (`plugins/openspec/hooks/roadmap-loop.mjs`, two lines).** Line 47,
`import { OFFLINE_GH } from './merge-setup.mjs';`, becomes
`import { OFFLINE_GH, withReadOnceGh } from './merge-setup.mjs';`. In `statusCmd`, the line
`if (opts.flag['--board']) return statusBoard(ctx, opts);` becomes
`if (opts.flag['--board']) return withReadOnceGh(() => statusBoard(ctx, opts));`, with a comment line
above it: the board's `gh` reads answer a repeat of a read-only call from the run (board-read-fits-pane-limit).
Nothing else in the file changes: `ctx.gh` is passed as it is, so an injected `gh` (a test's fake,
`OFFLINE_GH`) keeps its identity and receives every call; only the runners `makeGh` builds when no `gh`
is injected (the pane's case) consult the memo. `status`, `status --json`, `next` and every other verb
open no scope (AC-5).

**H-3 The unit tests (`plugins/openspec/hooks/merge-setup.test.mjs`, appended in a section headed
`board-read-fits-pane-limit: the read-once scope`).** Invariant: inside a scope a read-only call answered
with exit 0 in one directory with the same arguments and input reaches `gh` once; any other call, and
every call outside a scope, reaches it every time. Layer: `merge-setup.mjs#makeGh`'s runner,
`withReadOnceGh`, `readOnlyGhCall`, `readOnceOpen`, on the `fakeGh()` of `test-fixtures.mjs` (its
`calls()` lists each call it received). Suite: merge-setup. The route used below is
`repos/{owner}/{repo}/rules/branches/main`, whose fake key is
`api-GET-repos__owner___repo__rules_branches_main` (as `presetMerge` names it); `root` is a `gitRepo()`.

**H-4 The board tests (new `plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`).** Header comment in
the style of `roadmap-board.test.mjs` (how to run it alone; invariant: one `status --board` run asks
`gh` each read-only call once per directory, prints the board it printed before, and no other verb does
so; layer: `roadmap-loop.mjs#statusCmd` through `main`; suite: roadmap-board-gh-once), then
`fakeGitFile()`. Fixture `boardWorld()`: `deliveredChange({ files: { 'openspec/roadmaps/alpha.md': '# Roadmap\n\n## Round 1: x\n- [ ] a1\n' } })`
from `change-loop-fixtures.mjs` (the default roadmap lists `feat`, a change in delivery in its own
worktree with a pull request on the fake `gh`; `alpha` is a second roadmap with a ready line). A
cwd-logging shim, written by the test in a `tmpFolder('devkit-gh-shim-')`: a `gh` file (`#!/usr/bin/env
node`, mode 755) that appends one JSON line `{ cwd: realpath of process.cwd(), argv }` to
`$GH_SHIM_LOG`, then runs the fixture's fake (`<d.gh.bin>/gh`) with the same argv and stdio inherited,
and exits with its status; `shimEnv = { ...d.env, PATH: <shim folder>:<d.env.PATH>, GH_SHIM_LOG: <log> }`.
Two runs of `cmd(d.t.main, ['status', '--board', '--lang', 'en'], { env: shimEnv, gh })` from
`test-fixtures.mjs`: the baseline with `gh: makeGh(d.t.main, shimEnv)` (an injected runner, which H-2
never wraps, so every call is made, as before this change) and the board with `gh: undefined` (the pane's
case: the reads build their own runners, which consult the scope). A pair is read-only when
`readOnlyGhCall(argv)` is true.

**H-5 The test map (`scripts/test-map.json`).** Add
`plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`, in sorted place, to the `files` lists of
`plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/merge-setup.mjs` and
`plugins/openspec/hooks/change-loop-fixtures.mjs` (the modules it runs or imports that are `files` keys),
and to the `direct` lists of `plugins/openspec/hooks/roadmap-loop.mjs` and
`plugins/openspec/hooks/merge-setup.mjs`. Not to `slow`. The same commit as the new test file
(`--own-files` refuses a map that misses it).

**H-6 The real run (AC-4).** On this clone, from the worktree's root, with no suite running (check the
whole-suite lock) and `df -h /` showing free space:

1. The "before" code: `git archive "$(git merge-base HEAD origin/main)" plugins/openspec | tar -x -C <B>`,
   with `<B>` a new folder under `/var/tmp` (outside the repository); `<B>/plugins/openspec/hooks/roadmap-loop.mjs`
   is the base's script, and it finds the project from the folder it runs in.
2. A logging shim outside the repository: a folder `<S>` holding an executable `gh` that appends
   `$(pwd -P)`, a tab and its arguments joined by spaces with newlines turned into spaces, as one line,
   to `<S>/calls-$GH_SHIM_LABEL.tsv`, then `exec`s the real `gh` (`command -v gh`, read when the shim
   is written) with the same arguments.
3. Four runs, alternating `before`, `after`, `before`, `after`, each
   `/usr/bin/time -p env PATH="<S>:$PATH" GH_SHIM_LABEL=<label> DEVKIT_HOST=app perl -e 'alarm 120; exec @ARGV' node <script> status --board --lang pt-BR > <S>/board-<label>.json`
   with `<script>` the base's copy for `before` and `plugins/openspec/hooks/roadmap-loop.mjs` for
   `after`, and `<label>` `before-1`, `after-1`, `before-2`, `after-2`. Before each run record `sysctl -n vm.loadavg`.
   The alarm kills the run at 120 s (exit 142).
4. Per run: the exit code, `real` seconds, the 1-minute load before it, the number of `gh` calls, the
   number distinct by directory and arguments, and the number of read-only pairs (H-1's shapes) seen
   more than once (each `after` run: 0).
5. `cmp` of each `before`/`after` pair's board; when they differ, the differing ids and keys, each
   explained (a pull request or check that moved on GitHub between the runs). Informational: AC-2 is
   proven by B2 on a fixture.

The file `openspec/changes/board-read-fits-pane-limit/proof/board-timing.md` holds the extracted lines:
the commands as run (home written `~`), the table of step 4, step 5's result, and the planning run's
numbers for reference (105.4 s at load 15.6; 85 calls, 54 distinct by directory and arguments). AC-4
passes when both `after` runs exit 0 under the alarm.

## Test table

Every variant of a criterion has its own row or a row that says it asserts each.

| Test | Covers | Asserts |
|---|---|---|
| `U1: inside a scope a read-only call is made once` | AC-1 (unit) | `g = fakeGh()`, fixture on the route's key; `run = makeGh(root, g.env)`; in `withReadOnceGh`, `run(['api', route])` twice: `g.calls()` has one entry; both results `deepEqual`, `status` 0; the two result objects are not the same object |
| `U2: the key is the directory, the arguments and the input` | AC-1 (unit), each of four variants | in one scope: two runners made at two folders, same args: two calls; one runner, two different args: two calls; same args with `{ input: 'a' }` and `{ input: 'b' }`: two calls; same args with `{ timeout: 5000 }` then `{ timeout: 9000 }`: one call |
| `U3: readOnlyGhCall accepts each read shape` | AC-1, AC-5 (the allowlist) | true for each of: `['api', route]`; `['api', 'repos/{owner}/{repo}/pulls/1/files', '--paginate', '--jq', '.[].filename']`; `['api', 'graphql', '-F', 'owner={owner}', '-f', 'query=query($owner: String!) { viewer { login } }']`; `['api', 'graphql', '-f', 'query={ viewer { login } }']`; `['pr', 'view', '--json', 'number']`; `['pr', 'view', '12', '--json', 'number']`; `['pr', 'list', '--state', 'all', '--json', 'number']`; `['pr', 'checks', '12', '--required', '--json', 'name']` |
| `U4: readOnlyGhCall refuses every other shape, one case per guard` | AC-5 (no write is remembered) | false for each of: `api -X POST route`; `api --method GET route`; `api -XPATCH route`; `api --method=GET route`; `api route -f a=b`; `api route -F a=1`; `api route --field a=b`; `api route --raw-field a=b`; `api route --field=a=b`; `api route -fa=b`; `api route --input body.json`; `api graphql -f query=mutation { x }`; `api graphql -f 'query=  mutation { x }'`; `api graphql -F owner=x` (no query); `api graphql --input q.json`; `pr checks 12 --watch`; `pr view --web`; `pr list -w`; `pr merge 12`; `pr close 12`; `pr edit 12`; `pr create`; `pr comment 12`; `run view 1`; `repo view`; `--version`; `[]` |
| `U5: in a scope a write and an unlisted option are made each time` | AC-5, two variants, each asserted | in a scope, `run(['pr', 'merge', '12', '--squash'])` twice: two calls; `run(['api', route], { stdio: 'pipe' })` twice: two calls |
| `U6: a failed read is made again and returns the same failure` | AC-3 (fails) | route fixture `{ exit: 1, stderr: 'gh: boom\n' }`; in a scope, two calls: `g.calls()` has two entries; both results have `status` 1 and `stderr` `'gh: boom\n'` and are `deepEqual` |
| `U7: a read cut by its timeout is made again` | AC-3 (times out) | route fixture with `sleep: 2000`; `run = makeGh(root, g.env, 300)`; in a scope, two calls: two entries; both results have `timedOut` true |
| `U8: a failure, then an answer, then the answer from the memo` | AC-3 (the same call later returns what `gh` returns then) | per-call fixtures on the route's key: call 1 `{ exit: 1 }`, call 2 `{ stdout: [] }`; in a scope, three calls: results `status` 1, 0, 0; `g.calls()` has two entries |
| `U9: a failure does not touch another remembered read` | AC-3 (no other read is affected) | in a scope: `run(['api', route])` answered (exit 0); a second route failing; `run(['api', route])` again: no new entry for the first route, its result `deepEqual` the first |
| `U10: outside a scope every call is made` | AC-5 (unit) | `readOnceOpen()` false; `run(['api', route])` twice: two entries |
| `U11: the scope opens, nests, returns and closes` | AC-5 (the memo never outlives its run), each of five variants | `readOnceOpen()` true inside, false after; `withReadOnceGh(() => 7)` returns 7; a nested scope sees the outer memo (a call made in the outer is not made again in the inner) and `readOnceOpen()` is true again after the inner returns; `fn` throwing an `Error('x')`: `assert.throws` with that error, and `readOnceOpen()` false after; a call made in the closed scope is made again in a new scope |
| `B1: one status --board run asks each read-only call once per directory` | AC-1 | `boardWorld()`: the baseline log holds at least one read-only argv twice (the fixture repeats a read; if it holds none, the fixture is wrong, not the assertion); the board run's log holds no read-only `[cwd, argv]` pair twice and fewer calls than the baseline's; both exit 0 |
| `B2: the board is the same bytes with and without the memo` | AC-2 | `boardWorld()`: the baseline's `stdout` and the board run's `stdout` are equal strings, both exit 0, and the board parses with `roadmaps` naming `default` then `alpha` |
| `B3: only status --board runs its gh calls inside the scope` | AC-5, each of three variants: `status --board`, `status`, the roadmap's `next` | on `boardWorld()` with an injected `gh = (args, opts) => { seen.push(readOnceOpen()); return makeGh(d.t.main, d.env)(args, opts); }`: `status --board` makes at least one call and every entry of `seen` is true; `status --lang en` makes at least one call and every entry is false; `doNext` (from `test-fixtures.mjs`, on a fresh `boardWorld()`) makes at least one call and every entry is false; `readOnceOpen()` is false after each `main` returns |
| `B4: status and next still repeat what the board asks once` | AC-5 (`gh` called as before), each of two variants: `status`, `next` | on a fresh `boardWorld()` each, `gh: undefined`, the shim env: `status --lang en` logs at least one read-only `[cwd, argv]` pair twice; `doNext` logs at least one read-only pair twice |
| `B5: a gh handed to status --board receives every call` | AC-5 (an injected `gh` is not wrapped; `OFFLINE_GH` keeps its identity) | the B1 baseline's injected runner logs the repeated read (the same assertion as B1's guard, named here) and `status --board` with `gh: OFFLINE_GH` imported from `merge-setup.mjs` exits 0 with a board that parses |
| real run, `proof/board-timing.md` | AC-4, each of two variants: before, after | H-6: both `after` runs exit 0 under the 120 s alarm; the seconds and loads of all four runs recorded |

**Existing tests that pin what this change touches.** The plan searched every `*.test.mjs`,
`*.test.tsx` and `*-fixtures.mjs` under `plugins/` and `scripts/` for `'--board'`, `status --board`,
`statusCmd`, `statusBoard`, `makeGh`, `OFFLINE_GH`, `from './merge-setup.mjs'`, `import * as` of
`merge-setup.mjs`, and the new names `withReadOnceGh`, `readOnlyGhCall`, `readOnceOpen` (no hit).

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| T-18b tests (`roadmap-board.test.mjs`: "a second roadmap ... adds no GitHub call", "three roadmaps ask GitHub for the archive listing as often as one does", "with shared, status --board asks GitHub for the archive listing once", "with neither shared nor phases ...") | the calls an injected `gh` receives on `status --board` and `collectRoadmap` | none: an injected `gh` is not wrapped (H-2), so it receives the same calls |
| every `cmd(..., ['status', '--board', ...])` test of `roadmap-board.test.mjs` (lines 313, 386, 440, 938, 952, 991, 1010) | the board JSON, the usage error of `--board --json` | none: injected `OFFLINE`, same output; the usage error is thrown before the dispatch line |
| `panel.test.tsx` line 414 | the pane's argv for the board | none: the argv is unchanged |
| `deliver-check-cli.test.mjs` "makeGh: a gh call that outlives its timeout is cut ..."; `deliver-check-archive-phase.test.mjs` "makeGh/ghError: output past maxBuffer ..." | the runner's result fields | none: no scope is open in those tests, and the result keeps its keys |
| `merge-setup.test.mjs` (the `mergeSetup`, `requiredChecks`, `parseGhVersion` tests), `delivery-models-rows.test.mjs`, `release-tags.test.mjs`, `flow-check.test.mjs`, `deliver-check-*.test.mjs` | `makeGh` used outside any scope | none |
| `delivery-train-next.test.mjs` line 262-265, `project-loop-next.test.mjs` line 339-342 | named exports of `merge-setup.mjs` (`SETUP_POINTER`, `withoutSetupPointer`) | none: exports are only added |
| `roadmap-loop-sessions.test.mjs`, `roadmap-loop-conductor.test.mjs` | `OFFLINE_GH` passed to the loop by identity | none: `OFFLINE_GH` is unchanged and never wrapped |

**Estimate.** Optimistic 3 h, likely 5 h, pessimistic 8 h. H-1 with U1-U11: 2 h (Core, Testing; risk
low). H-2: 0.25 h (Core; low). H-4 with B1-B5: 1.5 h (Testing, Integration; medium: the fixture must
repeat a read). H-5: 0.25 h (Integration; low). H-6: 1 h, mostly the four board runs (Testing; medium:
load).

**Risks.**

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The fixture repeats no read, so B1 proves nothing | LOW × MEDIUM | B1 asserts the baseline repeats a read first; the planning run showed `gh pr view` and `gh pr checks` twice in one worktree, both made by a change in delivery |
| The machine's load makes the `after` run exceed 120 s anyway | MEDIUM × HIGH | H-6 runs with no suite on the machine and records the load; if an `after` run is killed, the real-run table goes to the coordinator before any review, with the call counts, and the clone-wide key (proposal, Non-goals) is the next line |
| A memo answer hides a pull request that changed during the run | LOW × LOW | accepted in the proposal (Impact, Risk): one run is one snapshot |
| The sibling PR 381 lands first and moves the lines H-2 names | MEDIUM × LOW | the two edited lines are outside the functions PR 381 edits; after a base merge, H-2 is re-read against the merged file and the tests of the merged base run by name (CONTRIBUTING) |

**Assumptions.** The pane runs the script with no `gh` injected (`plugins/panel/hooks/reads.ts`
`boardArgv` runs a process), so the reads build their runners with `makeGh` (`change-loop.mjs`
`nextAction` and `archivedDates`, `deliver-check.mjs` `collectState`, `flow-check.mjs` `collectFlow`);
`gh` resolves the repository from the folder's git remotes and reads none of the keys `cleanOf` strips;
every read of `status --board` is synchronous (`main` returns a value, not a promise).

## 1. The read-once scope

- [ ] 1.1 Write U1 to U11 (H-3) in `plugins/openspec/hooks/merge-setup.test.mjs`. Run the file before
  H-1: every new test fails (the names are not exported yet) and every other test passes. Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs`
  exits 1 naming U1 to U11 only; extracted output in `proof/red-1.txt`; covers AC-1, AC-3, AC-5.
- [ ] 1.2 Make the H-1 edit in `plugins/openspec/hooks/merge-setup.mjs`. Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs`
  green; `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` adds the three exports and the
  memo beside `makeGh` and changes no other function; covers AC-1, AC-3, AC-5.
- [ ] 1.3 Run the search of "Existing tests that pin what this change touches" again over the edited
  tree and add a row above for any hit not listed. Check: the search's output in
  `proof/pinned-search.txt`; every hit is a row.
- [ ] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (run
  with the `env TMPDIR=/var/tmp/devkit-suite` prefix, as stated above); its `selected` and `suite:` lines,
  and the load, in `proof/gate-1.txt`; covers AC-1, AC-3, AC-5.

## 2. The board runs in the scope, and the proof

- [ ] 2.1 Write B1 to B5 (H-4) in the new `plugins/openspec/hooks/roadmap-board-gh-once.test.mjs` and
  make the H-5 edit in `scripts/test-map.json` in the same step. Run the file before H-2: B1 fails (the
  board run repeats a read) and B3 fails on `status --board` (no scope open); B2, B4 and B5 pass. Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`
  exits 1 naming B1 and B3 only; extracted output in `proof/red-2.txt`; covers AC-1, AC-2, AC-5.
- [ ] 2.2 Make the H-2 edit in `plugins/openspec/hooks/roadmap-loop.mjs`. Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`
  green; `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` changes the import line, the
  `--board` dispatch line and adds its comment line, nothing else; covers AC-1, AC-2, AC-5.
- [ ] 2.3 The pinned board tests run as they were. Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`
  green, with no edit to that file (`git diff origin/main -- plugins/openspec/hooks/roadmap-board.test.mjs`
  is empty); extracted output in `proof/pinned-board.txt`.
- [ ] 2.4 The spec delta is this change's `specs/roadmap-coordination/spec.md` (written with the plan;
  `openspec/specs/roadmap-coordination/spec.md` takes it at the archive, never by hand). Check:
  `openspec validate board-read-fits-pane-limit --type change --strict` passes;
  `git diff origin/main -- openspec/specs/` is empty.
- [ ] 2.5 The real run of H-6, before and after, with the pane's argv under the 120 s alarm, on the
  tree of 2.2. Check: `proof/board-timing.md` holds the four runs' exit codes, seconds, loads and call
  counts, each `after` run exits 0 and logs no read-only pair twice, and step 5's comparison is
  recorded; covers AC-4 (before and after) and AC-2 on the real board (informational).
- [ ] 2.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (run with
  the `env TMPDIR=/var/tmp/devkit-suite` prefix, as stated above); its `selected` and `suite:` lines,
  and the load, in `proof/gate-2.txt`; covers AC-1, AC-2, AC-3, AC-5.

## Workflow follow-up

- After the release that carries this change is installed: open the roadmap pane in the desktop app on
  this repository and see it draw the board, its counts, the machine on each card and the Open link
  (the dogfood the requirements leave out of scope); record it in `retro.md`.
- If an `after` run of H-6 came within 20 s of the limit, propose to the owner a roadmap line for the
  clone-wide key (proposal, Non-goals), with H-6's call counts.
