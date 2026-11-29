<!-- devkit-stage design result=passed attempt=1 commit=a1615ef6335b012ce12028842e5122ab8a8ae083 -->
# Design

Change: `git-seam-tests` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, `specs/test-suite/spec.md`,
`proof/classification.txt`). Base: `origin/main` at `e0d0fc00`. "The record" is
`docs/adr/git-seam-tests.md`, cited `ADR [git-seam-tests]`, the adr-author's draft that
`decisions.md` lists; this plan cites it and edits none of its decisions.

**Written against this branch, built after `fast-suite`.** Every path, line number and helper name
below is the one this branch holds at `e0d0fc00`. Implementation starts only after `fast-suite`
merges: its head `8ee89e99` splits and rewrites the test files this plan converts (72 test files
under the suite's four folders there, 50 here), rewrites `scripts/test-suite.mjs`'s pool and
selection, makes `gitRepo()` copy a repository template, and changes `scripts/test-map.json`. Task
1.1 merges `origin/main`, re-checks every test path, test name, line number and helper this plan
names, and edits this file, `proposal.md` and `tasks.md` in the same commit where the merge moved or
split one (`openspec/config.yaml`, the `Base renames` line; `CLAUDE.md`, Working rules). Where this
file names a test by its name, the name is what holds; the file it lives in after the split is task
1.1's to state.

## Context

See `proposal.md`, "Why". The facts the approach rests on, read on the base:

- **Where git is spawned today.** The production scripts of the suite's four folders (ADR 0026
  decisions 1 and 6) spawn `git` at these places, each with its own options:
  `change-loop.mjs` 1501 (`git`), 1556 (`fetch`), 2254 (`gitRun`), 2302 (`gitPasses`), 2322
  (`ls-remote`), and 3216 (`runViewCommand`, the checker's argv, which can be a `git` command);
  `conduct-check.mjs` 32 (`git`), 34 (`gitOk`), 363 (`merge-tree`); `deliver-check.mjs` 223, 226,
  1340, 1668, 2108, 2376, 2399, 2446; `flow-check.mjs` 167, 187; `guard.mjs` 231 (`gitBranch`), 321
  (`gitRead`), 938 (`gitOut`), 1699; `machine-probe.mjs` 48 (`gitIn`); `merge-setup.mjs` 128;
  `project-loop.mjs` 50; `release-merge.mjs` 138 (`merge-file`), 211, 221, 233, 618; `roadmap-loop.mjs`
  1157 (`gitIn`), 1615; `run-file.mjs` 26; `status-line.mjs` 130; `train-loop.mjs` 50 (`gitRun`
  through `run`, line 46); `skills/devkit/scripts/changes-under-way.mjs` 87, `github-setup.mjs` 42,
  `project-settings.mjs` 45; devkit-core's `review-round.mjs` 195 and 216; devkit-compozy's
  `install-kit.mjs` 114 (`git diff --no-index`); `skills/devkit/scripts/install-schemas.sh` 30 (a
  shell script). All are synchronous: `execFileSync` or `spawnSync`; no production script spawns git
  asynchronously.
- **Who must run alone.** `guard.mjs` imports no module of the pack: in CI mode it loads
  `deliver-check.mjs` dynamically (line 1799), and a lone copy must fail closed naming the missing
  files (`guard.test.mjs`, `ci mode: guard.mjs alone fails closed naming deliver-check.mjs; a
  symlinked guard.mjs works (design D3)`). The consumer workflow template downloads exactly
  `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs`
  (`plugins/openspec/skills/devkit/templates/devkit-reviews.yml`, lines 21 to 23), and
  `merge-setup.test.mjs` runs `--ci` from only those files (`workflow (the setup template): ...` and
  `release-note AC-9 boundary: deliver-check --ci and guard.mjs ci run from the three downloaded
  files for a noted change`). `machine-probe.mjs` is piped to `node -` on another machine and
  imports nothing (its header). `deliver-check.mjs`, `change-loop.mjs`, `conduct-check.mjs`,
  `flow-check.mjs`, `project-loop.mjs`, `roadmap-loop.mjs`, `run-file.mjs`, `status-line.mjs` and
  `changes-under-way.mjs` already import `guard.mjs`; `release-merge.mjs`, `train-loop.mjs` and
  `compozy-driver.mjs` import it through `deliver-check.mjs` or `change-loop.mjs`.
- **Packs install apart.** devkit-core and devkit-compozy cannot import a devkit-openspec module; the
  precedent is the three byte-identical copies of `test-tmp.mjs` (ADR 0026 decision 4,
  `test-tmp.test.mjs`, `test-fixture-cleanup AC-4 the three copies of the helper are identical`).
- **How the tests reach git.** `test-fixtures.mjs` `git()` (line 33) and `gitRepo()` (line 39) spawn
  git directly, as do `change-loop-fixtures.mjs`, `change-loop-remote-fixtures.mjs`,
  `deliver-check-fixtures.mjs`, `delivery-train-fixtures.mjs`, `roadmap-loop-fixtures.mjs` and many
  test files. Hooks are often started as child Node processes (`runCli`, line 204, and direct
  `spawnSync(process.execPath, ...)` or `spawnSync('node', ...)` calls). The env cleaners
  (`change-loop.mjs` `cleanOf`, line 1494; `conduct-check.mjs` line 321) drop five named variables
  and keep every other one.
- **The runner.** `scripts/test-suite.mjs` starts each file as `node --test <file>` with
  `{ ...process.env, TMPDIR }` (line 407); `--own-files` selects the whole suite on a train branch
  (`selectOwn`, line 525, `TRAIN_BRANCH` of `deliver-check.mjs` line 1169). CI's `check` job runs
  `node scripts/test-suite.mjs` with `--own-files` on a pull request only (`.github/workflows/ci.yml`
  line 28); the train's command is `node scripts/test-suite.mjs && python3 scripts/check.py`
  (`openspec/config.yaml` line 30), run through `sh -c` with `cleanOf(env)` (`train-loop.mjs` line 63).
- **Programs other than Node that read a fixture repository**: `python3 scripts/check.py` (its
  `subprocess.run(["git", ...])`, line 328), `install-schemas.sh`, and the train's `sh -c` suite.
  None of them can see an in-process fake.
- **The measurement** (`proof/classification.txt`): 628 tests in seven files; 225 call no git, 246
  call git only to build and read facts (5,243 calls, 24.3%), 157 run a merge or remote command
  (16,370 calls, 75.7%); one call costs 13.7 ms; git spawns are 296 s of the 815 s (36%), about 42%
  without the shim's own cost. The whole suite took 741 s after fast-suite's template (L2) and a
  change on `change-loop.mjs` took 1047.2 s for its own gate (fast-suite `gate-pair.txt`).

## Goals / Non-Goals

**Goals:** the seam and its check (AC-2); the fake, its refusals and child processes (AC-3, AC-5,
AC-6); the switch and where it is set (AC-4); the real layer named (AC-7); time targets from the
measurement and their proof (AC-8); names and hook behaviour unchanged (AC-9, AC-10); AC-1 completed
for every file of the suite as the before-count of AC-3.

**Non-Goals:** splitting decisions out of the hooks (AC-10 allows only calls through the seam, so a
test reaches facts through the fake, not through a new collector function); a fake for programs
other than git; making the fake a complete git; changing what any test asserts.

## Decisions

### D-1 The seam: a block of `guard.mjs` (AC-2, AC-10; `ADR [git-seam-tests]` decisions 1 and 2)

The seam is a block of `plugins/openspec/hooks/guard.mjs`, between the two marker lines
`// ---- git seam (ADR [git-seam-tests]): every git spawn of the pack goes through here; keep each copy equal`
and `// ---- end of the git seam`. It exports three functions and holds no state of its own:

- `spawnGit(args, options)`: what `spawnSync('git', args, options)` returns.
- `execGit(args, options)`: what `execFileSync('git', args, options)` returns or throws.
- `useGit(runner)`: installs `runner` (an object with `spawnSync(args, options)` and
  `execFileSync(args, options)`) and returns a function that puts back the runner it replaced.

The runner is kept on `globalThis` under `Symbol.for('devkit.git-runner')`, read at each call. With
no runner installed, `spawnGit` and `execGit` call `spawnSync` and `execFileSync` of
`node:child_process` with `'git'`, the caller's `args` and the caller's `options` object unchanged,
so every output, error object, message, exit status, timeout and buffer limit is today's. The block
is the only code that names the symbol in production. A global symbol, not a module variable, so
that a fake installed once reaches every copy of the block in the process (D-2) and every copy of
`guard.mjs` a test makes (`cpSync` of hook files in `deliver-check-archive.test.mjs` line 1223 and
`merge-setup.test.mjs` lines 190, 207, 223).

Why `guard.mjs`: it is the module every git-spawning script of the pack already loads, directly or
through `deliver-check.mjs`; it is the only one that must run alone (the lone-guard test above), so a
new `git-seam.mjs` would either break that test and the guard's fail-closed message or stay outside
the guard; and the CI download set stays the same three files. `merge-setup.mjs` and
`project-settings.mjs`, which import nothing of the pack today, gain `import { execGit } from
'./guard.mjs'` (from `'../../../hooks/guard.mjs'` for the second); in the CI download set
`guard.mjs` is beside `merge-setup.mjs`.

Alternatives: a new `plugins/openspec/hooks/git-seam.mjs` (rejected: `guard.mjs` would need a static
import, so a lone guard fails with `ERR_MODULE_NOT_FOUND` instead of its message, and every consumer
workflow would need a fourth download, a contract change); the seam in `merge-setup.mjs` beside
`makeGh` (rejected for the same lone-guard reason); a fake `git` program first on `PATH` and a global
replacement of `child_process` in the tests (rejected by the record's alternatives: a process per call
remains, and `PATH` is something a consumer project holds); an environment variable the seam reads to
pick the fake (rejected by the record: a consumer project could set it).

### D-2 The copies and the exceptions (AC-2)

Two scripts cannot import `guard.mjs` and reach git through a copy of the block, text equal from the
first marker line to the last:

- `plugins/openspec/hooks/machine-probe.mjs` holds the block inline; it is piped to another machine
  and imports nothing (its header). Its import line gains `execFileSync` beside `spawnSync`.
- `plugins/core/skills/review-change/scripts/git-seam.mjs`, a new module that holds only its imports
  and the block; `review-round.mjs` imports `spawnGit` and `execGit` from `./git-seam.mjs`.

The exceptions, each with its reason (the record's decision 1 leaves the list to the plan):

| Exception | Reason |
|---|---|
| `scripts/test-suite.mjs` (`trackedSuitePaths`, line 207) | The runner, outside the four folders: it reads which files git tracks before any test file starts, in no test. Its tests stay on real git (D-7, R-runner). |
| `plugins/compozy/kit/scripts/install-kit.mjs` line 114, `git diff --no-index` | Compares two files and reads no repository; devkit-compozy cannot import devkit-openspec. |
| `plugins/openspec/skills/devkit/scripts/install-schemas.sh` line 30 | A shell script: `git rev-parse --show-toplevel` through the shell, which no Node seam reaches. Its tests stay on real git (D-7, R-external). |

### D-3 Routing the call sites (AC-10)

Each place of the Context list calls `execGit` where it called `execFileSync('git', ...)` and
`spawnGit` where it called `spawnSync('git', ...)`, with the same argument array and the same options
object; local helpers (`git`, `gitOk`, `gitRun`, `gitPasses`, `gitIn`, `gitOut`, `gitRead`) keep their
names and bodies but for that call. `train-loop.mjs` `gitRun` calls `spawnGit(args, { cwd, env,
encoding: 'utf8', maxBuffer: MAX_BUFFER })` and keeps `run`'s `TrainError` on `r.error`; `run` stays
for its two Node children (lines 327 and 440). `change-loop.mjs` `runViewCommand` calls
`spawnGit(command.slice(1), options)` when `command[0] === 'git'` and `spawnSync` as today otherwise.
Each host file adds the import of the two functions it uses. Nothing else in a hook's source changes;
task 4.5's diff check proves it (D-12).

Pinned sources this touches (searched by `execFileSync`, `spawnSync`, `'git'`, import lists and
`readFileSync` of a hook source in every suite test file):

| Test (file) | Invariant | Layer | Edit |
|---|---|---|---|
| `run-status-bar AC-5 read-only: the source writes nothing, spawns only node and git, and never reads a transcript or a cap` (`status-line.test.mjs`) | The bar spawns only node, git and the injected state command | the source text of `status-line.mjs` | The subtest `every spawned program is node, git or the injected state command` also counts `execGit(` calls as the git spawn, so its `calls.length >= 2` and its program check hold for `execGit` and `spawn(program`; the other subtests are unchanged |
| `flow-check AC-9: it imports only node built-ins and the pack's hook modules` (`flow-check.test.mjs`) | flow-check runs no AI and no foreign program | the source text of `flow-check.mjs` | None: `./guard.mjs` is already allowed and `execGit(` is no spawn call the scan reads |
| `release-note AC-9 boundary: deliver-check.mjs names no relative module but guard.mjs and merge-setup.mjs` (`release-note.test.mjs`) | deliver-check stays inside the CI download set | the source text of `deliver-check.mjs` | None: the seam is in `guard.mjs` |
| `ci mode: guard.mjs alone fails closed naming deliver-check.mjs; a symlinked guard.mjs works (design D3)` (`guard.test.mjs`) | A lone guard fails closed with its message | `guard.mjs` run alone | None: the block needs only `node:child_process` |

### D-4 The seam check (AC-2)

A test file `plugins/openspec/hooks/git-seam.test.mjs` scans every production script of the four
folders: each `*.mjs` and `*.js` that is not a `*.test.mjs`, not `test-fixtures.mjs` or a
`*-fixtures.mjs`, and not a `test-tmp.mjs`. Outside a seam block, a line fails the check, named
`<file>:<line>: spawns git outside the seam`, when it holds:

1. a call of `spawn`, `spawnSync`, `execFile`, `execFileSync`, `exec`, `execSync` or `fork` whose first
   argument is the string `git` (any quote) or a string or template that starts with `git `;
2. a `'git'` string passed as an argument to any other call (a forwarding helper such as
   `run(cwd, 'git', args)`); a `'git'` as the first element of an array literal (a command the
   session is shown, such as `command: ['git', 'push', ...]`) passes;
3. a call of one of those functions whose first argument is neither a string nor `process.execPath`,
   unless the file and the call are in the check's table of non-literal programs, each with its
   reason: `compozy-driver.mjs` `defaultExec` (the compozy CLI), `change-loop.mjs` line 3203 (`/bin/sh`
   for a declared gate part) and `runViewCommand` (git through the seam, D-3), `train-loop.mjs` `run`
   (the Node children), `status-line.mjs` `spawn(program` (the state command). Task 2.x's first scan
   lists any further hit in `proof/seam-scan.txt` and the table gets it, with its reason, in the same
   commit.

A copy of the block whose text differs from `guard.mjs`'s fails, naming the copy. A git spawn in a
listed exception passes only at its listed line and form; a second one in the same file fails. A
production script that reads `DEVKIT_SUITE_GIT` or `DEVKIT_GIT_FAKE_STATE`, names the runner symbol
outside a block, or imports a `scripts/` module or a fixtures module fails, naming the line (the first
assumption: no hook can reach the fake outside a test run). The same scan applies to the fixtures
modules and to every test file that turns the fake on (D-6): there a git spawn outside the seam, or a
Node child started outside the fake's wrappers, fails naming the line, because the fake would not see
it.

### D-5 The fake (AC-5; `ADR [git-seam-tests]` decision 3)

`scripts/git-fake.mjs`, in the repository and in no pack, so no installed plugin holds it. It is a
runner for `useGit` (D-1) that keeps repositories in memory:

- **What a test gives it.** The fixtures build repositories through the seam as they do today
  (`git init`, `add`, `commit`, `switch`, `branch`, `remote add`, `worktree add`, `push`, `fetch`,
  `merge`); the fake records the commits (content-addressed snapshots of the files `add` read from
  disk), the refs, `HEAD`, the index, the config keys it was given, the remotes (another in-memory
  repository at that path) and the worktrees. Reads answer from that record. This is how the plan
  reads the record's "the fake answers only the commands a test gave it": the facts come only from
  what the test's own commands put there, and the answers come only from the forms of the table
  below.
- **The table** (each form with the flags the suite's callers use): `init` (`-q`, `-b`, `--bare`);
  `config` (get and set of plain keys); `remote add`, `remote get-url`; `add` (`-A`, paths); `commit`
  (`-q`, `-m`, `--allow-empty`, `--no-edit`, `-- <paths>`); `branch` (create, `-d`, `-D`,
  `--show-current`, `--list`); `switch` and `checkout` (`-c`, `-C`, `-b`, `-q`, `--detach`);
  `symbolic-ref` (`--short`, `-q`); `update-ref`; `rev-parse` (`HEAD`, `--verify`, `-q`,
  `--show-toplevel`, `--abbrev-ref`, `--git-dir`, `--git-common-dir`, `--absolute-git-dir`,
  `--path-format=absolute`, `<rev>^{commit}`); `rev-list` (ranges, `^<rev>`, `--first-parent`,
  `--reverse`, `--count`); `merge-base` (`--is-ancestor`); `diff` and `diff-tree` (`--name-only`,
  `-z`, `-r`, `-m`, `--root`, `--no-commit-id`, `--no-renames`, `--cached`, `A B`, `A..B`, `A...B`);
  `show <rev>:<path>`; `cat-file` (`-e`, `-t`, `-p`); `ls-files` (`-z`, `--cached`, `--others`,
  `--exclude-standard`); `ls-tree`; `log` (`--first-parent`, `-n`, `--format` with `%H %h %P %s %B
  %x00 %x1e`); `status` (`--porcelain`, `-z`, `-b`, `-uall`, `--untracked-files=`); `grep` (`-I`, `-l`,
  `-q`, `-z`, `-F`, `-e`, a rev, `-- <pathspec>`); `ls-remote --heads`; `fetch` and `push` between
  in-memory repositories (refspecs, `--prune`, `-q`, `-u`, `--no-tags`, `--no-write-fetch-head`,
  `--force-with-lease`); `merge` (`--no-ff`, `--ff-only`, `--no-edit`) and `cherry-pick` when no path
  was changed on both sides; `merge-tree --write-tree` (`--name-only`, `--no-messages`), whose
  conflicts are the paths changed on both sides to different contents; `worktree add`, `list
  --porcelain`, `remove`, `prune`. Leading `-C <dir>` and `-c <key>=<value>` are read as git reads
  them. The table grows in phase 3 only by a form a converted test needs, with a test of it (D-11).
- **Refusals.** Any other subcommand, flag or form; a merge or cherry-pick with a path changed on both
  sides; a `GIT_*` environment variable outside `GIT_AUTHOR_*`, `GIT_COMMITTER_*`,
  `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_SYSTEM`, `GIT_OPTIONAL_LOCKS`, `GIT_EDITOR` and
  `GIT_TERMINAL_PROMPT`; a folder that holds no fake repository. A refusal returns status 129, an
  empty standard output and the standard error
  `git fake: no answer for git <args> (in <cwd>); add the form to scripts/git-fake.mjs or mark the test realGit(t)`,
  `execGit` throws as `execFileSync` would (`Command failed: git <args>` first), and the refusal is
  recorded. After each test, the file's hook (D-6) fails the test with every refusal it recorded, so a
  refusal the code under test caught and ignored still fails it.
- **Process shape.** Results have `spawnSync`'s fields (`status`, `signal: null`, `stdout`, `stderr`,
  `output`, `pid: 0`); `encoding` gives strings and its absence Buffers; an ignored stream is `null`;
  `input` is read where a form reads standard input.
- **On disk.** `init` and `worktree add` write the working files a checkout holds, `switch`,
  `checkout`, `merge` and `cherry-pick` update them, and `init` makes the `.git` folder real and empty
  but for the file `devkit-git-fake`, so a hook that writes under the git folder (the run file of
  `run-file.mjs`) works. A real `git` that reaches such a folder finds no `HEAD` and fails with "not a
  git repository" rather than answering; a test that would need that is a real-layer test. Commit ids
  are 40 hex digits derived from the commit's content; tests read them, never write them.

### D-6 Turning the fake on, the switch and child processes (AC-3, AC-4, AC-6)

`scripts/git-fake.mjs` exports, for the tests:

- `suiteGitMode(env = process.env)`: `'fake'` when `DEVKIT_SUITE_GIT` is unset or empty, `'real'` when
  it is `real`, and an error naming the value and the two accepted values otherwise.
- `fakeGitFile()`: called once at the top of a converted test file. In fake mode it installs one fake
  for the file's process (repositories made at module level stay visible to every test of the file)
  and registers `beforeEach`/`afterEach` hooks of `node:test` that clear and then check the test's
  refusals. In real mode it does nothing. A bad value throws at import, so the file fails.
- `realGit(t)`: the first line of a real-layer test in a converted file; it puts back real git for
  that test and the `afterEach` hook installs the fake again.
- `spawnNodeSync(command, args, options)` and `spawnNode(command, args, options)`: drop-ins for
  `spawnSync` and `spawn` for a child Node process (`command` is `process.execPath` or `'node'`). In
  fake mode they write the fake's repositories to a state file under the test's `TMPDIR`, start the
  child with `DEVKIT_GIT_FAKE_STATE=<file>` and `--import=<absolute path of
  scripts/git-fake-preload.mjs>` appended to `NODE_OPTIONS` (added to `options.env`, or to
  `process.env` when it has none), and when the child ends read back the repositories it changed and
  the refusals it recorded. In real mode they call `spawnSync` and `spawn` unchanged.
- `fakeGitEnv(env)` and `afterChild()`: the same for a child started another way (`sh -c`).

`scripts/git-fake-preload.mjs` installs a fake from `DEVKIT_GIT_FAKE_STATE` in the child, writes the
repositories back at exit when it changed them, and appends its refusals to `<file>.refused`. A child
of the child inherits `NODE_OPTIONS` and the state variable through its environment, so it reaches
the same fake. With the preload loaded and no state file it refuses every call (a cleaner that dropped
the variable is named, not passed). Two processes that both changed the repositories since the state
was written are refused at read-back. No production script reads either variable (D-4); a hook outside
a test run has no preload, so it runs real git.

The runner: `scripts/test-suite.mjs` refuses a `DEVKIT_SUITE_GIT` value other than empty or `real`
before any file runs (exit 2, `DEVKIT_SUITE_GIT takes real or nothing: <value>`, then the usage
line), and when `--own-files` selects the whole suite because the branch is a train branch it runs
every file with `DEVKIT_SUITE_GIT=real`. It prints no new line in any other case, so its output under
both modes is today's.

Alternatives: a per-test fake (rejected: fixtures built at module level would vanish); a scripted
fake of literal answers per test (rejected: thousands of hand-written answers, and the switch would
need a second fixture per test); turning the fake on in the runner for every file (rejected: the
fixtures and the real-layer tests would all switch at once, and a file run alone would differ from the
same file in the suite).

### D-7 The real layer, by file and test (AC-7)

These tests stay on real git with or without the switch: a file whose every git test is real never
calls `fakeGitFile()`; in a converted file each test below starts with `realGit(t)`. The names are
those of this branch; task 1.1 states the file each lives in after `fast-suite`'s split.

| Rule | File | Tests |
|---|---|---|
| R-guard, the guard's git readings | `guard.test.mjs` | Every test that calls git (92 of 160 in the sample: 91 facts-only, 1 merge); the file never turns the fake on |
| R-release, the release's merges | `release-merge.test.mjs` | Every test that calls git (58 of 71 in the sample: the `release-merge:` runs of the script, `release-merge-conflict 1:` to `7:`, `release-merge-manifest-fields AC-5 --base`, `release-merge-manifest-fields whole entry: --base ...`, `release-note AC-4 assign:`, `AC-5 assign:`, `AC-9 assign:`, `archive-release-pin 10:`); the file never turns the fake on |
| R-train, the train's merges, bisection and worktrees | `delivery-train.test.mjs` | `delivery-train join:` (8), `delivery-train P8 bisect:` (3), `delivery-train P8:` (3), `delivery-train P9 depart:` (4), `delivery-train depart fixture:` (1), `delivery-train P9 N13:` (4), `release-note AC-3 join:` (2), `release-note AC-7 join:` (4), `release-note AC-9 join:` (1), `release-note AC-10 join:` (1); after the split these are `delivery-train-depart.test.mjs` (16 tests, every one a merge or remote test in the sample) and the parts task 1.1 names |
| R-train | `delivery-train-after.test.mjs` | `delivery-train P9 depart --update:` (3), `release-note AC-5 departure:` (1) |
| R-collectors, the collectors' contract | `deliver-check.test.mjs` | `currentBranch: DEVKIT_BRANCH wins over GITHUB_HEAD_REF, which wins over the git branch`; `own-files AC-7 base: stalenessBase reads GITHUB_BASE_REF, then the configured base, then origin/HEAD, then main or master, else null`; `own-files AC-7 collectState:` (3); `selective-tests-by-map-2 AC-4 T-27 branchOwnPaths` (3) |
| R-collectors | `deliver-check-archive.test.mjs` | `loop-evidence 14: collectState lists the folder's modified, staged, untracked and renamed paths` |
| R-collectors | `flow-check.test.mjs` | `own-files AC-7 stages:` (2: the configured base, and `GITHUB_BASE_REF`, that `collectFlow` exempts) |
| R-collectors | `delivery-train.test.mjs`, `delivery-train-after.test.mjs` | `delivery-train P4 trainFacts:` (5 and 1) |
| R-collectors | `conduct-check.test.mjs` | `conduct: a worktree at a non-standard path is reused: no worktree or create step (AC-11)`; `conduct: a worktree on chore/archive-<id> is found`; `conduct: a prunable worktree entry is ignored`; `conduct: the creation path is <main>/.claude/worktrees/<id> when run from a linked worktree` |
| R-worktree, worktree creation and a change's open and push | `change-loop.test.mjs` | `change-loop open:` (11) |
| R-worktree | `change-loop-remote.test.mjs` | `remote AC-1 open:` (2), `remote AC-2 open:` (3), `remote AC-3 open:` (2), `remote AC-4 open:` (1), and the `open` tests of `jira-entry AC-1` (3), `AC-3`, `AC-5`, `AC-8` and `jira-entry-followups AC-9` |
| R-worktree | `roadmap-loop-followups.test.mjs` | `upfront AC-12 next: a passed grill not on origin gives a push, the push commits and pushes requirements.md ...`; `upfront AC-12 next: after --after <id>=push the same decision asks no push, and a failed push exits 3 ...` |
| R-worktree | `project-loop.test.mjs` | `slice-claim AC-8 delivery: the claimed slice reaches its pull request by a fast-forward push and passes the slice contract` |
| R-runner, the runner's own reads | `test-suite.test.mjs` | Every test that calls git (the runner is exception 1 of D-2); the file never turns the fake on |
| R-external, a repository another program reads | `release-note.test.mjs` | `release-note AC-6 check:` (7, `python3 scripts/check.py` on a fixture root) |
| R-external | `install-schemas.test.mjs` | Every test that calls git; the file never turns the fake on |

A test that phase 3 finds needs real git for one of these rules and is not in the table goes into it,
with its rule, in the commit that marks it; a test marked for any other reason is a defect, not an
entry. `proof/fake-count.txt` (D-12) compares the table with the tests that made real calls.

### D-8 The conversion, by batch (AC-3, AC-9)

Converting a file: `fakeGitFile()` at its top; each D-7 test of it starts with `realGit(t)`; its direct
git spawns call the fixtures' `git()`; its Node children go through `spawnNodeSync`/`spawnNode`; its
names and assertions stay. A file converts when it passes alone on the fake and under the switch:
`node scripts/test-suite.mjs <file>` and `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`.
Before a file converts, its commit message names, from the table below, the invariant its tests
keep, the layer that owns it and the suite (`CLAUDE.md`, Working rules). The layer of every row is the
hook module(s) under test; the suite is the file itself in `node scripts/test-suite.mjs`.

| Batch | File (this branch) | Invariant kept |
|---|---|---|
| 0 fixtures | `test-fixtures.mjs`, `change-loop-fixtures.mjs`, `change-loop-remote-fixtures.mjs`, `deliver-check-fixtures.mjs`, `delivery-train-fixtures.mjs`, `roadmap-loop-fixtures.mjs` | The fixtures build the same repositories; git goes through the seam, Node children through the wrappers (both pass-through until a file turns the fake on); `gitRepo()`'s template (fast-suite L2) is built once per process as a fake repository in fake mode and copied as today in real mode |
| 1 facts only | `status-line.test.mjs` | The bar's line from the change's git and run facts |
| 1 | `change-state-listing.test.mjs`, `change-state-stages.test.mjs` | The state listing and the stage strip |
| 1 | `stage-models.test.mjs` | The stage model table, retry and step-down |
| 1 | `version-pin.test.mjs`, `release-tags.test.mjs` | Pins and tags from the release files |
| 1 | `release-note.test.mjs` | The note reader, state and citations (but R-external) |
| 1 | `merge-setup.test.mjs` | The merge setup facts and the CI download set |
| 1 | `flow-check.test.mjs` | The flow walk and its stage facts (but R-collectors) |
| 1 | `roadmap-loop.test.mjs`, `roadmap-loop-upfront.test.mjs`, `roadmap-loop-followups.test.mjs` | The roadmap loop's decisions (but R-worktree) |
| 1 | `deliver-check-cli.test.mjs` | The checker's CLI and watch |
| 1 | `change-loop-declared.test.mjs`, `change-loop-compozy.test.mjs`, `change-loop-remote-state.test.mjs` | The change loop's declared decisions, the CompozyOS driver, budgets and remote state |
| 1 | `skills/devkit/scripts/changes-under-way.test.mjs`, `github-setup.test.mjs`, `project-settings.test.mjs` | The setup scripts' readings |
| 1 | `core/skills/review-change/scripts/review-round.test.mjs` | The review round's head and dirty-file facts (only where it calls git) |
| 2 merge or remote | `conduct-check.test.mjs` | The conductor's rows from fetched and merged facts (but R-collectors) |
| 2 | `change-loop.test.mjs`, `change-loop-remote.test.mjs` | The change loop's next, lock, post-merge and remote decisions (but R-worktree) |
| 2 | `deliver-check.test.mjs`, `deliver-check-archive.test.mjs` | The delivery contract and the archive (but R-collectors) |
| 2 | `delivery-models.test.mjs` | The two-prs and trunk models |
| 2 | `delivery-train.test.mjs`, `delivery-train-after.test.mjs` | The train's decisions (but R-train, R-collectors) |
| 2 | `project-loop.test.mjs` | The project slice loop (but R-worktree) |

Unchanged: the files that call no git (`compozy-driver`, `jira-task`, `validate-type`, `test-tmp`,
the compozy kit's five, `gh-version`, `kit-installer`,
`setup-block`, `ship-entry`) and the real files of D-7 (`guard.test.mjs`, `release-merge.test.mjs`,
`test-suite.test.mjs`, `install-schemas.test.mjs`). Batch 1 holds the files whose git calls in the
sample are mostly reads (the facts-only class); batch 2 the files whose decision tests fetch, push or
merge to build their facts, which need the fake's remote and merge forms. That is 30 test files on
this branch; task 1.1 restates the list in `fast-suite`'s split names.

### D-9 Time targets (AC-8, AC-1)

From `proof/classification.txt`, the only measurement the plan rests on:

- A git spawn costs 13.7 ms; the sample's 21,620 calls are 296 s of its 815 s, 36% (42% without the
  shim's own cost of about 5 ms a call).
- **The floor.** If every git call of the suite went away, the suite would still take 58 to 64% of
  its time: the rest is Node work per test, fixture folders and child hook processes (170 of the 628
  sampled tests start 528 Node processes). That is about 430 to 475 s of fast-suite's 741 s.
- **The share this plan converts.** Every call outside the real layer: in the sample, all but
  `release-merge.test.mjs` (7,707), `delivery-train-depart.test.mjs` (3,374) and `guard.test.mjs`
  (688), that is 9,851 calls, 45.6% of the sample's. Saved: 9,851 × 13.7 ms = 135 s of 815 s, 16.6%
  at the 36% share and 19.1% at the 42% share. A converted suite takes about 81 to 83% of its time.
- **In plain terms**, the gain is modest: about 17% of the sample's time, so every target below is
  at most 83% of today's figure, and the owner's 5-minute target stays out of reach.
- **Targets**, between the floor and that share, measured in one session under the whole-suite lock
  (D-12):
  - the whole suite on the fake takes at most **83%** of the same head's whole suite under the switch
    (against fast-suite's 741 s, about 615 s);
  - a hook-script change's full `--own-files` gate (the probe of fast-suite's `gate-pair.txt`, one
    comment line of `change-loop.mjs`) takes on the fake at most **83%** of the same selection under
    the switch (against fast-suite's 1047.2 s, about 869 s);
  - the whole suite under the switch takes at most **105%** of the base's whole suite run in the same
    session (the seam adds a property read per call; 5% is the allowance for run-to-run spread).
- **What this change does not reach**: the owner's 5 minutes for the whole suite, and fast-suite's
  2 minutes for a gate. Even with every git call gone the whole suite stays above 430 s and the
  probe's gate above 600 s (58% of 1047.2 s). Below that needs the other lever the record names
  (repositories shared across the files of a run) or fewer Node children per test, both outside this
  change. The evidence reports each figure against its target as measured; no test is loosened to
  meet one.
- **AC-1 for every file.** The classification measured seven files by the coordinator's scope
  decision of 2026-11-28 (recorded in the file). Task 4.6 runs the same tools on every suite file of
  the base after the last merge and appends the per-file table, which is also AC-3's before-count.

### D-10 Where the switch is set (AC-4; ADR 0036 decisions 5 and 6 as the record amends them)

- The train: `openspec/config.yaml` `devkit.delivery.train` becomes
  `"DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py"`; `sh -c` gives
  the variable to the suite only, and `cleanOf` keeps it.
- CI on a push to `main`: the `Test suite` step of `.github/workflows/ci.yml` gains
  `env: { DEVKIT_SUITE_GIT: "${{ github.event_name == 'push' && 'real' || '' }}" }`; its command line
  is unchanged, so `test-tmp.test.mjs`'s two pins of that line hold.
- CI's whole-suite fallback on a train's pull request: the runner sets the switch itself (D-6), from
  the same `TRAIN_BRANCH` test that already picks the whole suite.
- A change's own pull request (`--own-files` with the variable empty) and a local `--own-files` gate
  run on the fake.
- `docs/openspec-flow.md` line 724 keeps its example value: it shows a consumer project's train key,
  and a consumer has no fake.

### D-11 The new tests and the pinned ones (AC-2 to AC-7, AC-9)

Every new test's name starts `git-seam-tests `, so the evidence lists them by that prefix (AC-9).
One test per guard:

`plugins/openspec/hooks/git-seam.test.mjs` (the seam and its check):
- S-1 `spawnGit` with no runner gives the same `status`, `stdout` and `stderr` as `spawnSync('git')` on
  a real repository, for a passing and a failing call; S-2 `execGit` the same output, and on failure an
  error with the same `status`, `stderr` and message as `execFileSync('git')`; S-3 `useGit` installs a
  runner, its restore puts back the one before, nested; S-4 a runner installed after a module was
  imported reaches that module's calls, and a copy of `guard.mjs` in another folder.
- C-1 the repository's production scripts have no hit; C-2 one hit per spawn function of rule 1,
  each named `<file>:<line>`; C-3 a `git ...` shell string; C-4 rule 2's forwarding helper; C-5 an
  array literal `['git', ...]` passes; C-6 rule 3's non-literal program outside the table, and one in
  it; C-7 a copy of the block that differs, for each of the two copies; C-8 each D-2 exception passes
  at its line, and a second spawn in the same file fails; C-9 a read of `DEVKIT_SUITE_GIT`, a read of
  `DEVKIT_GIT_FAKE_STATE`, the runner symbol outside a block, an import of `scripts/` and an import of
  a fixtures module, each named; C-10 the scan reads a script in each of the four folders and skips
  test, fixtures and `test-tmp.mjs` files; C-11 in a file that calls `fakeGitFile()`, a direct git
  spawn and a Node child outside the wrappers are each named.
- H-1 a hook run as a child with `DEVKIT_SUITE_GIT=` and `DEVKIT_GIT_FAKE_STATE` set and no preload
  spawns real git: a counting `git` the test writes under its own `TMPDIR`, first on the child's
  `PATH`, logs each call and runs the real one (no test reads a file of `openspec/changes/`, which
  the archive moves).

`plugins/openspec/hooks/git-fake.test.mjs` (the fake and the switch):
- F-1 per form family of D-5, the fake and a real repository built by the same fixture calls give the
  same standard output and status (a differential test, run in both modes); F-2 an unknown subcommand,
  F-3 an unknown flag of a known one, F-4 an unlisted `GIT_*` variable, F-5 a folder with no fake
  repository: each refused with the D-5 message and a non-zero status and empty output; F-6 a refusal
  caught by the code under test still fails the test (a nested `node --test` of a scratch file, whose
  output names the command); F-7 `execGit` on the fake throws with `Command failed: git <args>` first;
  F-8 Buffers without `encoding`, `null` for an ignored stream, `input` read; F-9 a merge and a
  cherry-pick with a path changed on both sides are refused, and `merge-tree` names that path; F-10 a
  real `git` in a fake repository fails with "not a git repository".
- P-1 a hook started through `spawnNodeSync` answers from the parent's repositories, and what it
  committed is seen by the parent after; P-2 a grandchild started by that hook reaches the same fake;
  P-3 a child's refusal fails the parent's test, naming the command; P-4 a child whose environment
  lost `DEVKIT_GIT_FAKE_STATE` refuses every call, naming the variable; P-5 two children that both
  changed the repositories are refused at read-back; P-6 under the switch the wrappers add nothing and
  the child runs real git.
- W-1 `suiteGitMode`: unset, empty, `real`, and a third value; W-2 the runner exits 2 on
  `DEVKIT_SUITE_GIT=Real` naming the value; W-3 `--own-files` on `train/7` runs each file with
  `DEVKIT_SUITE_GIT=real`, and on a change branch with the caller's value; W-4 `realGit(t)` gives real
  git to that test only; W-5 `fakeGitFile()` throws on a bad value; W-6 the train's command in
  `openspec/config.yaml` sets the switch; W-7 the `Test suite` step of `ci.yml` sets it on a push only.

Pinned tests this changes, beyond D-3's: `test-suite.test.mjs`,
`selective-tests-by-map-2 AC-5 T-30 the config names the selective command as the test command and the gate, and the train keeps the whole command`
asserts the train line `train: "node scripts/test-suite.mjs && python3 scripts/check.py"`
(line 1528). Invariant: the train runs the whole command; layer: the text of `openspec/config.yaml`;
suite: `test-suite.test.mjs`. Its expected line becomes D-10's, nothing else in it changes. Task 4.1
greps every suite file for the old train line, for `DEVKIT_SUITE_GIT` and for the `Test suite` step's
lines once more after the base merge. `delivery-train-fixtures.mjs` line 25's `SUITE` is a fixture's
own train value and stays.

### D-12 The proofs (AC-1, AC-3, AC-8, AC-9, AC-10)

- **The lock.** Every whole run and every gate-pair run: `df -h /` first; wait until no
  `node scripts/test-suite.mjs` runs on the machine; `touch /var/tmp/devkit-suite/whole-suite.lock`;
  `uptime`; the run with `TMPDIR=/var/tmp/devkit-suite`, as a background command of the tool, never a
  shell `&`; `uptime`; remove the lock whatever the exit.
- **AC-3 and AC-1** (`proof/fake-count.txt`, the AC-1 table appended to `proof/classification.txt`):
  `proof/classification-tools/measure.sh` over every suite file, of the base copy
  (`git worktree add --detach /var/tmp/devkit-git-seam/base origin/main`) and of the head with the
  switch unset, in six parallel lists of files (each file keeps its own log), then `report.mjs`. The
  head's real calls come only from D-7's tests, the module level of real files and the runner; the file
  lists each test that made a real call beside its D-7 rule, and a test with no rule is a defect.
- **AC-8** (`proof/times.txt`): under one lock, the base copy's whole suite with `--reporter=tap`,
  the head's whole suite under the switch, and the head's whole suite on the fake, each with its
  `suite:` line and `uptime`; then the gate pair, a scratch worktree on the head with one comment line
  of `change-loop.mjs`, `GITHUB_BASE_REF` set to a scratch ref at the head as fast-suite's
  `gate-pair.txt` did, run once on the fake and once under the switch. Each figure against D-9's
  target, as measured.
- **AC-9** (`proof/same-tests.txt`): as fast-suite's `same-tests.txt`: the `ok` and `not ok` lines with
  their subtest path of the three TAP outputs, compared as sorted multisets after removing the
  `git-seam-tests ` names from the head's two lists; both diffs empty.
- **AC-10** (`proof/hook-diff.txt`): `git diff <base>..HEAD` of every production script of the four
  folders, each changed line classified: an import of the seam, a seam call that replaces a removed
  `execFileSync('git'`/`spawnSync('git'` line with the same arguments and options, the seam block
  and its copies, `runViewCommand`'s git branch; any other changed line is listed as a defect.
- The selective gate is its own row: `node scripts/test-suite.mjs --own-files`, its `selected` lines
  and its `suite:` line (`CLAUDE.md`, Working rules).

### D-13 The map and the documents

- `scripts/test-map.json`, in the commit of each file it covers: `scripts/git-fake.mjs` and
  `scripts/git-fake-preload.mjs` as `shared` helpers (every test that imports them through the
  fixtures runs, the slow ones linked directly); `git-fake.test.mjs` linked from both and from
  `scripts/test-suite.mjs`; `git-seam.test.mjs` linked from `plugins/openspec/hooks/guard.mjs`, from
  every production script the scan reads (or from the map's scanner rule, if `fast-suite` brings one
  that covers product files), and from `plugins/core/skills/review-change/scripts/git-seam.mjs`, a new
  key that also lists `review-round.test.mjs`.
- `CONTRIBUTING.md`, beside the suite's paragraph: the fake by default, the switch and where it is
  set, the real layer and `realGit(t)`, what a refusal means and how a form is added, the three
  exceptions, and the real-git command, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` (the
  train's and CI's push run). `docs/openspec-flow.md`, its CI paragraph: the push to `main` and a
  train's pull request run on real git. The suite and gate times these two documents state become
  task 4.7's measured figures. Task 4.4 greps the suite for each sentence it rewrites and lists the
  pins in the commit message.
- **`CLAUDE.md` is not edited.** It is the owner's file (the coordinator's condition on the owner's
  delegation, 2026-11-28); the plan still cites its existing rules. No test this change adds or
  changes reads `CLAUDE.md`, and the two tests of `test-suite.test.mjs` that read it stay unchanged
  and pass on the unedited file: `suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the measured
  time` checks the form `about <n> minutes on an idle 8-core machine` of the whole-suite row, which
  the current row holds, and
  `selective-tests-by-map-2 AC-5 T-30 CLAUDE.md has the selective row after the whole one, ...`
  checks the order of the two Commands rows and the map rule, which this change does not move. The
  `CONTRIBUTING.md` half of the AC-8 test is the one task 4.8's figure must keep passing.
- **The owner's items in `proof/claude-md-stale.txt`.** No `retro.md` is written before the retro
  stage. Task 4.10 writes `openspec/changes/git-seam-tests/proof/claude-md-stale.txt`, read after
  the last merge of the base and after task 4.7: one entry per `CLAUDE.md` line the change makes
  stale, each holding the line quoted verbatim as it stands (found by `grep -F` in `CLAUDE.md`), the
  replacement text proposed, and the figure of `proof/times.txt` the replacement states, named by its
  line there. At least: the Commands row of the whole suite (its `about 10 minutes` becomes 4.7's
  figure on the fake); the Commands row of `--own-files`, if 4.7's gate figure differs from what the
  row or a rule states; a proposed new Commands row
  `The suite on real git (the train's and CI's push run)` | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs`,
  marked as an addition with no quoted line; and any other line a grep of `CLAUDE.md` for `minutes`,
  `test-suite.mjs`, `git` and `--own-files` shows to contradict the change. The retro stage, when it
  runs, copies each entry into `retro.md` as a `doc-update` proposal on `CLAUDE.md` for the owner;
  the owner answers and applies each one, as the retro skill states.

## Implementation plan

Dependency order: the seam (data path) → the fake and the switch (test infrastructure) → the
conversions → CI, train, documents and proof.

**Per surface.** devkit-openspec: the seam block and its calls (phase 1). devkit-core: the copy and
`review-round.mjs`'s two calls (phase 1). Repository: the fake, the preload and the runner (phase
2), the fixtures and the test files (phase 3), CI, the train's command, the map and the documents
(phases 1 to 4). Consumer projects: none.

**File structure.**
- Create: `plugins/core/skills/review-change/scripts/git-seam.mjs`, `scripts/git-fake.mjs`,
  `scripts/git-fake-preload.mjs`, `plugins/openspec/hooks/git-seam.test.mjs`,
  `plugins/openspec/hooks/git-fake.test.mjs`; under `openspec/changes/git-seam-tests/proof/`:
  `seam-scan.txt`, `fake-count.txt`, `times.txt`, `same-tests.txt`, `hook-diff.txt`,
  `claude-md-stale.txt` (D-13, the owner's items).
- Modify: the production scripts of D-3; `scripts/test-suite.mjs`; `scripts/test-map.json`; the
  fixtures and test files of D-8; `status-line.test.mjs` and `test-suite.test.mjs` (D-3, D-11);
  `openspec/config.yaml`; `.github/workflows/ci.yml`; `CONTRIBUTING.md`;
  `docs/openspec-flow.md`; `proof/classification.txt` (appended). Not modified: `CLAUDE.md` (D-13).
- Delete: none.

**Estimate**: optimistic 110 h, likely 160 h, pessimistic 240 h (the fake's forms and the batch-2
conversions carry the spread).

| Component | Hours | Type | Risk |
|---|---|---|---|
| 1.1 base merge and path re-check | 4 | Integration | HIGH |
| Seam block, copies, call sites (D-1 to D-3) | 10 | Core | MEDIUM |
| Seam check and its tests (D-4, S/C/H tests) | 9 | Testing | MEDIUM |
| The fake's model and table (D-5) | 34 | Core | HIGH |
| Child processes, preload, state (D-6) | 9 | Core | MEDIUM |
| Switch in the runner and its tests (D-6, W tests) | 4 | Core | LOW |
| Fake tests (F, P) | 12 | Testing | MEDIUM |
| Batch 0, the fixtures | 6 | Migration | MEDIUM |
| Batch 1, facts-only files | 24 | Migration | MEDIUM |
| Batch 2, merge or remote files, and forms they need | 34 | Migration | HIGH |
| CI, train, map, pinned tests (D-10, D-11, D-13) | 4 | Integration | LOW |
| Documents (D-13) | 3 | Documentation | LOW |
| Proofs (D-12), machine time included | 10 | Testing | MEDIUM |

**Risks** (probability × impact, mitigation):
- The fake answers differently from real git (MEDIUM × HIGH): F-1 compares every form with real git
  in both modes; the switch runs on every train and push to `main`; the train's bisection (ADR 0022
  decision 7) names the change.
- A refusal is hidden by a hook's `try`/`catch` (MEDIUM × HIGH before the mitigation, LOW after): the
  `afterEach` hook fails the test on every recorded refusal (F-6, P-3).
- A child loses `NODE_OPTIONS` or the state variable through an env cleaner or a minimal `env`
  (MEDIUM × MEDIUM): the preload refuses with no state (P-4); a real `git` in a fake repository fails
  loudly (F-10); `proof/fake-count.txt` lists every real call by test.
- `fast-suite`'s merge moves the files, helpers and runner code this plan names (HIGH × MEDIUM): task
  1.1 merges first and edits the plan files in the same commit; batch lists and D-7 follow the names.
- The saving falls short of 83% (MEDIUM × MEDIUM): the figure is reported as measured against the
  derived target and sent to the coordinator; no test is loosened.
- A routed call changes an output or an error (LOW × HIGH): the default calls the same function with
  the same arguments and options object (S-1, S-2); the whole suite under the switch (AC-10) and
  `proof/hook-diff.txt`.
- The scan's rules flag a line that is no spawn, or miss one (MEDIUM × LOW): the non-literal table
  with reasons, one test per rule (C-2 to C-11), and the first scan's output in `proof/seam-scan.txt`.
- A consumer reaches the fake (LOW × HIGH): the fake is in `scripts/`, which no pack ships; C-9 and H-1.
- `merge-setup.mjs` and `project-settings.mjs` now load `guard.mjs` (LOW × LOW): `guard.mjs` does no
  work at import, and every caller of `merge-setup.mjs` already loads it through `deliver-check.mjs`.

**Assumptions** (where the plan breaks if reality differs):
- A suite file runs its tests one at a time: no suite file passes a `concurrency` option to `test`
  (searched on this branch; the hits in `test-suite.test.mjs` are the runner's flag). If one does, the
  per-file fake needs a lock per test.
- Node 22 (CI's `check` job, `ci.yml` line 13) takes `--import` inside `NODE_OPTIONS`.
- The CI download set is the three files of the template (lines 21 to 23 of `devkit-reviews.yml`).
- Packs install apart (the `test-tmp.mjs` copies, ADR 0026 decision 4).
- The costs of D-9 hold suite-wide as in the sample (`proof/classification.txt`); task 4.6 measures
  every file.
- `fast-suite` merges as its worktree shows it at `8ee89e99`; a later change to it is task 1.1's.

**Dependencies**: `fast-suite` on `origin/main` (task 1.1); `ADR [git-seam-tests]`, decisions 1 to 6;
ADR 0026 decisions 1, 4 and 5; ADR 0036 decisions 4 to 6; ADR 0022 decision 7; ADR 0034 decision 3
(the unnumbered record); `ADR [fast-suite]` decision 3.

## Risks / Trade-offs

- [A change on a hook now writes fake forms for the git calls it adds] → the refusal names the command
  and the file to edit; accepted by the record.
- [The whole suite under the switch costs today's time on every train and push] → accepted by the
  record; that run is also the real-git proof.
- [The seam in `guard.mjs` couples the guard's module to every git caller] → the block is marked, holds
  no state and no import of its own, and the guard stays runnable alone.

## Migration Plan

No data and no consumer setting change. Rollback is a revert of the pull request: the seam's default
is real git, so a revert of only the conversions (phase 3) leaves the seam with no effect on any
result. If the fake drifts and a train goes red, the bisection names the change, and setting
`DEVKIT_SUITE_GIT=real` on the pull request job of `ci.yml` is a one-line stopgap while the form is
fixed.
