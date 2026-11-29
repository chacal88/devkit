<!-- devkit-stage design result=passed attempt=1 commit=a1615ef6335b012ce12028842e5122ab8a8ae083 -->
# Design

Change: `git-seam-tests` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, `specs/test-suite/spec.md`,
`proof/classification.txt`). Base: `origin/main` at `f334fca0` (train 31), merged into this
branch after task 4.5; before it `1ec70d1e` (train 30), merged after task 4.5 too; the earlier base `3fd7c900` (train 28, `fast-suite`'s head `8ee89e99` in it)
was merged at `51ae6d1a` by task 1.1. "The record" is
`docs/adr/0041-git-seam-tests.md`, cited `ADR 0041`, the adr-author's draft that
`decisions.md` lists, numbered by hand before the train (0041, the number the coordinator assigned on 2026-11-29: git-seam-tests 0041, coordination-panels 0042, compozy-driver-gaps 0043, helper-conductor 0044; 0040 is the last on `main`; the record `docs/adr/0041-helper-conductor.md` on `origin/helper-conductor` is renumbered to 0044 by that change when it merges this branch, it lands last, and this change renumbers nothing of it), because the train's CI refuses a train commit that touches a change folder, so the join cannot rewrite the citations inside this one; this plan cites it and edits none of its decisions.

**Re-checked after `fast-suite` (task 1.1).** Every path, line number and helper name below is the
one the tree holds at `51ae6d1a`. The merge brought `fast-suite`: it split nine test files into
`<name>-<part>.test.mjs` parts with six new `*-fixtures.mjs` modules (46 test files under the
suite's four folders before it, 70 now), made `gitRepo()` copy a repository template, rewrote
`scripts/test-suite.mjs`'s pool and selection and added its `--direct` tier, and gave
`scripts/test-map.json` its `scanners` and `direct` keys; `openspec/config.yaml`'s `Gates:` line
now names `--own-files --direct` for every phase gate but the last. Task 1.1 edited this file,
`proposal.md`, `tasks.md` and the spec delta in the merge's follow-up commit (`openspec/config.yaml`,
the `Base renames` line; `CLAUDE.md`, Working rules). Where this file names a test, the name is what
holds and the file is the one the name is in at `51ae6d1a`.

**Re-checked after the merge of `1ec70d1e` (train 30).** That merge moved no git spawn site to
another file and added none; it shifted the line numbers of `change-loop.mjs`, `conduct-check.mjs`,
`guard.mjs` and `roadmap-loop.mjs` (main's named roadmaps), and the Context and D-4 now give the
lines of `1ec70d1e`. It brought one new test file, `roadmap-named.test.mjs` (193 tests: the lines that open with `test(` after any indentation, `grep -cE '^\s*test\('`, the count the runner reports; 179 of them at the top level),
which this branch converts in batch 1 (D-8) with three real-layer tests (D-7): 71 test files under the
suite's four folders. It moved `ciIn` and `reviewsCli` from `delivery-train-after.test.mjs` into
`delivery-train-fixtures.mjs`, where `ciIn` starts `deliver-check.mjs` through `spawnNodeSync` (D-8
row 0). On the merged tree `run-file.mjs` and `conduct-check.mjs` import nothing from
`node:child_process`, and `status-line.mjs` keeps only `spawn`. The D-7 counts were counted again
on the merged tree and none moved. Proofs already run keep the base they name (`proof/gate-*.txt`,
`proof/seam-scan.txt`, and `proof/hook-diff.txt` on `3fd7c900`); the proofs still to run (D-12) take
the base the next paragraph names.

**Re-checked after the merge of `f334fca0` (train 31, `round-29-link-and-criteria-fixes`).** That
merge added one git spawn site: `release-merge.mjs` line 636, a `git grep` of the change's own folder
(`ownCitationPathspec(id)`, in `numberRelease`), which the branch routes through `spawnGit` like the
five sites before it (D-3); no other git spawn moved to another file or was added. It shifted the
lines of `change-loop.mjs` (by 2, from its `MESSAGES` table on), `deliver-check.mjs` and `roadmap-loop.mjs`; the
Context, D-1 to D-4 and D-11 now give the lines of `f334fca0`, and the other production scripts did
not move. It added one hook script, `plugins/openspec/hooks/archive-links.mjs`, which spawns nothing,
and its test `archive-links.test.mjs`, which calls no git (it starts only `node archive-links.mjs` on
temporary folders): 72 test files under the suite's four folders, the new one among the files that
call no git (D-8). It added tests on real git to three converted files, all marked `realGit(t)` and
listed in D-7 as "added at the merge of `f334fca0`": two `release-note AC-5 renumber:` tests
(R-release), two `release-note AC-3 join:` tests in `delivery-train-boarding.test.mjs` beside a third
whose name it changed (R-train), and one `round-29 AC-4` test of `roadmap-named.test.mjs` under a
new rule, R-unreadable; `roadmap-named.test.mjs` now holds 202 tests (`grep -cE '^\s*test\('`), 188
of them at the top level. The D-7 counts were counted again on the merged tree. It brought ADR 0040
(`docs/adr/0040-round-29-link-and-criteria-fixes.md`), on which no decision of this plan rests; the
record of this change is numbered by hand before the train (0041, the number the coordinator assigned on 2026-11-29: git-seam-tests 0041, coordination-panels 0042, compozy-driver-gaps 0043, helper-conductor 0044; 0040 is the last on `main`; the record `docs/adr/0041-helper-conductor.md` on `origin/helper-conductor` is renumbered to 0044 by that change when it merges this branch, it lands last, and this change renumbers nothing of it), because the train's CI refuses a train commit that touches a change folder, so the join cannot rewrite the citations inside this one. Proofs already run
keep the base they name (`proof/hook-diff.txt`'s second record on `1ec70d1e` among them). The proofs
still to run (tasks 4.6 and 4.7, and the evidence gate 4.9) take `e1a8a7b7` as the base: main's
archive commit after `f334fca0`, which changes only files under `openspec/`, so its production
scripts and test files are those of `f334fca0`.
The two conditions the merge joins each have a test on both sides: the new `git grep` under the seam
rule fails C-1 of `git-seam.test.mjs` unrouted and passes routed, while main's `AC-3 join:` and
`AC-5 renumber:` tests run that `git grep` through the real join; the `files` entry of
`archive-links.mjs` is pinned on the branch's side by M-1 and on main's side, its `direct` entry, by
`fast-suite AC-8 the repository's map gives each hook script its direct entry`. Main's
`release-note AC-5 citation scope: ownCitationPathspec ...` test, in a file this branch converts,
greps through the fixtures' `git()` instead of its own `spawnSync('git', ...)` (D-8) and runs on the
fake; its name and assertions are main's.

## Context

See `proposal.md`, "Why". The facts the approach rests on, read on the base:

- **Where git is spawned today.** The production scripts of the suite's four folders (ADR 0026
  decisions 1 and 6) spawn `git` at these places, each with its own options:
  `change-loop.mjs` 1521 (`git`), 1576 (`fetch`), 2276 (`gitRun`), 2324 (`gitPasses`), 2344
  (`ls-remote`), and 3238 (`runViewCommand`, the checker's argv, which can be a `git` command);
  `conduct-check.mjs` 32 (`git`), 34 (`gitOk`), 364 (`merge-tree`); `deliver-check.mjs` 232 (`git`,
  which `gitOk` at 235 calls), 1442, 1770, 2210, 2515, 2538, 2585, 2904 (the local `git` arrow of
  `planDigestAt`) and 2919 (the local `git` arrow of `planRevisedSince`), the last two brought by
  `readiness-after-plan-fix`; `flow-check.mjs` 167, 187; `guard.mjs` 231 (`gitBranch`), 321
  (`gitRead`), 938 (`gitOut`), 1810; `machine-probe.mjs` 48 (`gitIn`); `merge-setup.mjs` 128;
  `project-loop.mjs` 50; `release-merge.mjs` 138 (`merge-file`), 211, 221, 233, 618 and 636 (the
  `git grep` of the change's own folder the merge of `f334fca0` added): 6 sites; `roadmap-loop.mjs`
  1265 (`gitIn`), 1773; `run-file.mjs` 26 (in `runFilePath`); `status-line.mjs` 130; `train-loop.mjs` 50 (`gitRun`
  through `run`, line 46); `skills/devkit/scripts/changes-under-way.mjs` 87, `github-setup.mjs` 42,
  `project-settings.mjs` 45; devkit-core's `review-round.mjs` 195 and 216; devkit-compozy's
  `install-kit.mjs` 114 (`git diff --no-index`); `skills/devkit/scripts/install-schemas.sh` 30 (a
  shell script). All are synchronous: `execFileSync` or `spawnSync`; no production script spawns git
  asynchronously.
- **Who must run alone.** `guard.mjs` imports no module of the pack: in CI mode it loads
  `deliver-check.mjs` dynamically (line 1910), and a lone copy must fail closed naming the missing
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
- **How the tests reach git.** The suite has twelve fixtures modules under
  `plugins/openspec/hooks/`: `test-fixtures.mjs`, `change-loop-fixtures.mjs`,
  `change-loop-remote-fixtures.mjs`, `conduct-check-fixtures.mjs`,
  `deliver-check-archive-fixtures.mjs`, `deliver-check-fixtures.mjs`, `delivery-models-fixtures.mjs`,
  `delivery-train-fixtures.mjs`, `project-loop-fixtures.mjs`, `roadmap-loop-fixtures.mjs`,
  `roadmap-loop-upfront-fixtures.mjs` and `stage-models-fixtures.mjs`. Of these, three spawn git:
  `test-fixtures.mjs` (`git()` at line 33, its spawn at 34; `gitRepo()` at 47, which copies the
  repository template made at module level at lines 40 to 43 with a real `git init`, by `cpSync` at
  49, and writes `.git/HEAD` at 50 for a branch other than `main`; `spawnSync('git'` at 343 and 660,
  and at 726), `delivery-train-fixtures.mjs` (`git` at 23, `commitAt`'s `execFileSync('git'` at 80; since the merge of `1ec70d1e` it also
  holds `ciIn` and `reviewsCli`, moved there from `delivery-train-after.test.mjs`, where `ciIn`
  starts `deliver-check.mjs --ci` as a Node child)
  and `project-loop-fixtures.mjs` (the forwarding helper `run(cwd, cmd, ...args)` at 22, which
  `gitq` at 34 calls with `'git'`; `project-loop-start.test.mjs` line 37 calls `run(root, 'git',
  'init', '-q')` itself). Programs other than the test's Node process reach git too: the fake `gh`
  of `simGitHub` (`SIM_GH`, `test-fixtures.mjs` line 488) runs real `git --git-dir <origin>` (its
  `git` at line 499), and `scenario()` (line 636), `archiving()` and `delivery-train-fixtures.mjs`'s
  `project()` build on it; `change-loop-fixtures.mjs` `gitShim()` (line 96) writes a counting `git`
  that runs the real one first on `PATH`; `flow-check.test.mjs` line 1563 links the real `git` into
  a lean `PATH`. Hooks are often started as child Node processes (`runCli`, `test-fixtures.mjs` line
  306; `project-loop-fixtures.mjs` lines 51 and 62; `roadmap-loop-upfront-fixtures.mjs` line 48; and
  direct `spawnSync(process.execPath, ...)` or `spawnSync('node', ...)` calls in test files). The env
  cleaners (`change-loop.mjs` `cleanOf`, line 1514; `conduct-check.mjs` `cleanOf`, line 322, with
  `CLEAN_KEYS` at 321) drop five named
  variables and keep every other one.
- **The runner.** `scripts/test-suite.mjs` starts each file as `node --test <file>` with
  `{ ...process.env, TMPDIR }` (`runFile`, line 449); `--own-files`, with or without `--direct`,
  selects the whole suite on a train branch (`selectOwn`, line 584, its train check at 587,
  `TRAIN_BRANCH` of `deliver-check.mjs` line 1271); its usage line (line 41) ends
  `[--own-files [--direct]] [<test file>...]`. CI's `check` job runs
  `node scripts/test-suite.mjs` with `--own-files` on a pull request only (`.github/workflows/ci.yml`
  line 28); the train's command is `node scripts/test-suite.mjs && python3 scripts/check.py`
  (`openspec/config.yaml` line 30), run through `sh -c` with `cleanOf(env)` (`train-loop.mjs` line 63).
- **Programs other than Node that read a fixture repository**: `python3 scripts/check.py` (its
  `subprocess.run(["git", ...])`, line 328), `install-schemas.sh`, and the train's `sh -c` suite.
  None of them can see an in-process fake.
- **The measurement** (`proof/classification.txt`): 628 tests in seven files; 225 call no git, 246
  call git only to build and read facts (5,243 calls, 24.3%), 157 run a merge or remote command
  (16,370 calls, 75.7%); one call costs 13.7 ms; git spawns are 296 s of the 815 s (36%), about 42%
  without the shim's own cost. The sample was taken on `fast-suite`'s head `8ee89e99`, its split
  files included, so the merge leaves it valid. `fast-suite`'s final figures
  (`openspec/changes/fast-suite/proof/`): the whole suite took 741.0 s on the base before it
  (`base-whole.txt` line 59; 741.3 s in `head-whole.txt` line 12), 719.9 s after its template L2
  (`after-l2.txt` line 56) and 698.6 s on its merged head, 70 files and 4063 tests (`head-whole.txt`
  line 11); a change on
  `change-loop.mjs` took 398.8 s for its direct tier (`--own-files --direct`) and 964.1 s for its full
  `--own-files`, one on `deliver-check.mjs` 432.0 s and 1148.5 s (`gate-pair.txt` lines 248, 259, 252
  and 267, the final probe pair, each run beside the other). The 1047.2 s of `gate-pair.txt` line 67 is the earlier probe, before
  the direct tier.

## Goals / Non-Goals

**Goals:** the seam and its check (AC-2); the fake, its refusals and child processes (AC-3, AC-5,
AC-6); the switch and where it is set (AC-4); the real layer named (AC-7); time targets from the
measurement and their proof (AC-8); names and hook behaviour unchanged (AC-9, AC-10); AC-1 completed
for every file of the suite as the before-count of AC-3.

**Non-Goals:** splitting decisions out of the hooks (AC-10 allows only calls through the seam, so a
test reaches facts through the fake, not through a new collector function); a fake for programs
other than git; making the fake a complete git; changing what any test asserts.

## Decisions

### D-1 The seam: a block of `guard.mjs` (AC-2, AC-10; `ADR 0041` decisions 1 and 2)

The seam is a block of `plugins/openspec/hooks/guard.mjs`, between the two marker lines
`// ---- git seam (ADR 0041): every git spawn of the pack goes through here; keep each copy equal`
and `// ---- end of the git seam`. The check (D-4) reads the first marker line with the citation as
the bracketed change id (`ADR [<change id>]`) or as `ADR` and four digits, because the delivery
train's join renumbers an unnumbered ADR and writes its bare number in every copy of the block. The
marker line reads `ADR 0041`: the record was numbered by hand before the train, because the train's
CI refuses the join's rewrite inside a change folder. It exports three functions and holds no
state of its own:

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
`guard.mjs` a test makes (`cpSync` of hook files in `deliver-check-archive-summary.test.mjs` line
525 at `f334fca0` (497 before it), test `archive-release-pin 9:`, and in `guard.test.mjs` line 287, the lone guard; `copyFileSync`
in `merge-setup.test.mjs` lines 190, 207, 223). Each of those copies runs as a child Node process,
so it reaches the fake through the preload (D-6), whose runner sits on the same global symbol.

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
| `scripts/test-suite.mjs` (`trackedSuitePaths`, line 226) | The runner, outside the four folders: it reads which files git tracks before any test file starts, in no test, for the import check and for the map's coverage check (line 298). Its tests stay on real git (D-7, R-runner). |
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
`deliver-check.mjs`'s two local arrows (`planDigestAt` line 2904, `planRevisedSince` line 2919) keep
their name `git` and their options and call `execGit(['-C', root, ...args], options)`.
`release-merge.mjs`'s `git grep` of the change's own folder (line 636, added by the merge of
`f334fca0`) calls `spawnGit` with the same argument array (`['-C', root, 'grep', '-I', '-l', '-z',
'-F', ...patterns, '--', ...ownCitationPathspec(id)]`) and the same options, as its line 618 does;
`spawnSync` stays imported there for the two `python3` spawns. Each host file
adds the import of the two functions it uses. Nothing else in a hook's source changes;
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
   reason: `compozy-driver.mjs` `defaultExec` (the compozy CLI), `change-loop.mjs` line 3225 (`/bin/sh`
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
it. That scan has its own table of real-git sites, each with its reason and passing only at its line
and form: `test-fixtures.mjs` line 499, the `git --git-dir` of the fake `gh`'s own source (`SIM_GH`),
and line 660, `scenario()`'s `ancestorOf` (both R-external, D-6 and D-7). A fixture's non-literal
program (`delivery-train-fixtures.mjs` `perform`, line 156, which dispatches by the command's first
element, D-8; `conduct-check-fixtures.mjs` `runStep`, line 190, a `node` command) is in the
non-literal table of rule 3 with its reason.

### D-5 The fake (AC-5; `ADR 0041` decision 3)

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
- **The table** (each form with the flags the suite's callers use): `init` (`-q`, `-b`,
  `--initial-branch`, `--bare`); `config` (get and set of plain keys, `--get`); `remote` (list, `-v`,
  `add`, `get-url` with `--push`, `set-url`, `remove`, `rm`); `clone` (`-q`, of a repository with
  commits); `add` (`-A`, `--all`, paths); `commit` (`-q`, `-m`, `--allow-empty`, `--no-edit`,
  `-- <paths>`; one that concludes a merge); `mv` (`-f`); `rm` (`-q`, `--cached`, `-f`, `-r`,
  `--ignore-unmatch`); `branch` (create, `-d`, `-D`, `-m`, `-M`, `--show-current`, `--list`, `--all`,
  `-a`, `--remotes`, `-r` with a pattern, `--set-upstream-to`, `-u`); `switch` (`-c`, `-C`, `-q`,
  `--detach`) and `checkout` (`-b`, `-B`, `-q`, `--detach`, `[<rev>] -- <paths>`); `symbolic-ref`
  (`--short`, `-q`, `HEAD` and `refs/remotes/<remote>/HEAD`, which `clone` and a default `fetch`
  write as git 2.48 and later do); `update-ref` (`-d`); `rev-parse` (`HEAD`, `--verify`, `-q`,
  `--show-toplevel`, `--abbrev-ref`, `--symbolic-full-name @{u}`, `--git-dir`, `--git-common-dir`,
  `--absolute-git-dir`, `--path-format=absolute`, `--git-path` of a merge or rebase state name,
  `--is-shallow-repository`, `--is-bare-repository`, `<rev>^{commit}`); `rev-list` (ranges, `^<rev>`,
  `--first-parent`, `--reverse`, `--count`, `--parents`, `--max-parents`, `--merges`, `-n`, `--all`);
  `merge-base` (`A B`, `--is-ancestor`); `diff` and `diff-tree` (`--name-only`, `-z`, `-r`, `-m`,
  `--root`, `--no-commit-id`, `--no-renames`, `--cached`, `A B`, `A..B`, `A...B`; `diff` also
  `--binary`, `-U<n>`, `--numstat`, `--name-status`, `--find-renames`, `--diff-filter`, `--quiet`,
  `--exit-code`: a patch of text files by line diff, refusing binary files, links and renames);
  `show <rev>:<path>`; `cat-file` (`-e`, `-t`, `-p`, `blob`, `--batch`); `ls-files` (`-z`,
  `--cached`, `--others`, `--exclude-standard`); `ls-tree`; `log` (`--first-parent`, `-n`,
  `--max-count=`, `--topo-order`, `-- <pathspec>`, `--format` or `--pretty=format:` with `%H %h %P
  %s %B %x00 %x1e`); `status` (`--porcelain`, `--porcelain=v1`, `--short`, `-s`, `-z`, `-b`, `-uall`,
  `-uno`, `-unormal`, `--untracked-files=`, a pathspec); `grep` (`-I`, `-l`, `-q`, `-z`, `-F`, `-e`, a
  rev, `-- <pathspec>`, the magic pathspecs `:(exclude)` and `:(glob)`); `ls-remote` (with or
  without `--heads`); `fetch`, `push` and `pull --ff-only <remote> <branch>` between in-memory
  repositories (refspecs, `--prune`, `-q`, `-u`, `--no-tags`, `--no-write-fetch-head`,
  `--force-with-lease`, `--force-with-lease=<ref>:<expected>`; `push` honours
  `remote.<name>.pushurl`); `merge` (`--no-ff`, `--ff-only`, `--no-edit`, `--no-commit`, `--abort`,
  `-m`, `-q`), merged line by line, its conflicts written as git writes them; `cherry-pick` and
  `rebase [--autostash] <upstream>` of a clean branch (its commits replayed, one that becomes empty
  dropped) when no path was changed on both sides; `merge-tree --write-tree` (`--name-only`,
  `--no-messages`) on the same merge as `merge`; `merge-file -p`; `for-each-ref` (`--format`,
  patterns); `reset` (`--hard`, `--soft`, `--mixed`); `hash-object` (`-t`, `-w`) and `commit-tree`
  (`-p`, `-m`); `worktree add` (a remote-tracking name included), `list --porcelain`, `remove`,
  `prune`. Leading `-C <dir>` and `-c <key>=<value>` are read as git reads them; a commit with no
  configured identity takes the login and `login@host` as git does. The table grows in phase 3 only by
  a form a converted test needs, with a test of it (D-11); phase 3's batch 1 and batch 2 added the
  forms past the first tip's (each named in its batch's first commit, with its F-1 case).
- **Identity and version-dependent text** (added after PR 204's first CI run). The fake reads the identity keys
  (`user.*`, `author.*`, `committer.*`) from the system file, the global files and the repository's config, in
  git's order, with `GIT_CONFIG_SYSTEM`, `GIT_CONFIG_GLOBAL` and `GIT_CONFIG_NOSYSTEM`; it does not read `include`
  or `includeIf`. `gitRepo()` sets `user.name` and `user.email` in each test repository's own config, so no test
  depends on the machine's identity. Where a form's text moves between git versions (`worktree list` padding, the
  `origin/HEAD` pointer a `fetch` writes from git 2.48 on), F-1 compares on what every version prints and a case of
  its own pins the fake's choice.
- **Refusals.** Any other subcommand (`stash`, `bisect`, `tag`, `clean` among them), flag (among them
  `switch --orphan`, `merge --allow-unrelated-histories`, `clone --depth`) or form; a merge with a
  path one side deleted and the other changed, a cherry-pick or rebase with a path changed on both
  sides, and a merge of a binary file both sides changed; a `GIT_*` environment variable outside
  `GIT_AUTHOR_*`, `GIT_COMMITTER_*`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_SYSTEM`, `GIT_CONFIG_NOSYSTEM`,
  `GIT_OPTIONAL_LOCKS`, `GIT_EDITOR` and `GIT_TERMINAL_PROMPT`; a folder that holds a `.git` the fake did not make. A folder
  with no `.git` up its path is no refusal: it answers status 128 and `fatal: not a git repository`,
  as git does, and so do unrelated histories without the flag (`refusing to merge unrelated
  histories`). Batch 1 changed two earlier refusals into answers: a folder with no repository (F-5)
  and a merge of a text file both sides changed, which now conflicts line by line (F-9); batch 2's
  `reset` and `branch --set-upstream-to` left F-2's and F-3's examples to other unknown subcommands
  and flags. A refusal returns status 129, an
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
- `fakeGitActive()`: whether the runner on the global symbol is a fake in this process (true after
  `fakeGitFile()` in fake mode, false inside a `realGit(t)` test and in real mode). Only the fixtures
  and the fake's own tests call it.
- `copyRepo(from, to)`: a copy of a repository folder. In real mode it is `cpSync(from, to,
  { recursive: true })`, today's copy. In fake mode it copies the working files on disk the same way
  and records at `to` a copy of the in-memory repository of `from` (its refs, `HEAD`, index, config,
  remotes and worktree list; the commits are shared, being content-addressed). A plain `cpSync` of a
  fake repository gives a folder the fake does not know, so its first git call is refused (F-5),
  naming the folder.

**The fixtures in fake mode.** `test-fixtures.mjs`'s repository template (fast-suite L2) is built at
import today, before any test file can call `fakeGitFile()` (static imports run first), so it would
always be a real repository. Batch 0 changes it so that both modes give today's repositories:

- At import the template holds only its working files: the folder, `openspec/changes/archive/` and
  the schemas, as at lines 40, 42 and 43; the `git init` of line 41 leaves the module level, so no git
  call runs at import (the module's header, lines 1 to 3, is true again).
- `gitRepo()` in real mode (`fakeGitActive()` false): on its first call in the process it runs
  `git init -q -b main` in the template folder through the fixtures' `git()` (the folder was made at
  module level, so the helper keeps it to the end of the file), then copies the template with
  `cpSync` and writes `.git/HEAD` for another branch, as today. One real `git init` per process, at the
  first real `gitRepo()` instead of at import; the repositories are byte for byte today's.
- `gitRepo()` in fake mode: `cpSync` of the template's working files with a `filter` that skips its
  `.git` (present when a real-mode call came first), then `git(root, 'init', '-q', '-b', branch)`
  through the seam, so the fake records the repository on its branch; `.git/HEAD` is never written,
  and the fake's `.git` holds only `devkit-git-fake` (D-5). The rest of `gitRepo()` (config, change
  files, `put`, `commitAll`) is unchanged.
- Every other copy of a repository folder in a converted file or fixtures module goes through
  `copyRepo`: `version-pin.test.mjs` line 160 (`variant()`), and any `cpSync` or `copyFileSync` of a
  folder that holds a `.git` that the conversion's grep of its file finds (`cpSync(` and
  `copyFileSync(` searched in each converted file, the hits listed in its commit message). A copy of
  hook files (D-1) or of schemas is no repository copy and stays.
- A test that reads or writes the git folder's own files (`.git/HEAD`, `.git/refs`) is real-layer: in
  the suite that is `conduct: the checker never writes: status, refs and worktrees are unchanged after
  a run` (`conduct-check-rows.test.mjs`, D-7). Files the hooks themselves write under `.git` (the
  open lock, run files, write-back and compozy records) work on the fake's real `.git` folder.
- `project-loop-fixtures.mjs`: `gitq` (line 34) calls the seam through the fixtures' `git()` form
  (`execGit` with `-c user.name=t -c user.email=t@t.t` before its arguments and the same env), and
  `run` (line 22) keeps every other program; `project-loop-start.test.mjs` line 37 calls `gitq(root,
  'init', '-q')` in place of `run(root, 'git', 'init', '-q')` (D-4 rule 2 flags the old form; the
  added `-c` pair changes nothing for `init`). Its Node children (lines 51 and 62) and
  `roadmap-loop-upfront-fixtures.mjs` line 48 use `spawnNodeSync`, which adds `NODE_OPTIONS` and the
  state variable to the `env` they are given.
- A realGit(t) test builds its own repositories; a repository a converted file makes at module level
  is a fake one, and a real-layer test that read it would fail loudly (F-10), not pass.

**Programs other than the test's Node process.** The fake reaches only Node processes that load the
preload; a program that runs git itself sees a fake repository as "not a git repository" (D-5). So:

- `simGitHub` (`SIM_GH`, `test-fixtures.mjs` line 488, its `git --git-dir <origin>` at 499) and
  `scenario()`'s `ancestorOf` (line 660, `--git-dir` too) stay on real git, unchanged: the fake `gh`
  is a separate program that production code starts by `PATH`, between the test's own git calls, so
  no state file can be handed to it at the right times, and the fake's table has no `--git-dir`.
  Every test that builds `simGitHub()`, directly or through `scenario()`, `archiving()` or
  `delivery-train-fixtures.mjs` `project()`, is real-layer under R-external (D-7).
- `gitShim()` (`change-loop-fixtures.mjs` line 96) stays as it is: it counts the real `git` processes a
  hook starts and runs the real one, so every test that uses it is real-layer under R-external.
- `flow-check AC-9: it runs with only node, git, openspec and a fake gh on PATH`
  (`flow-check.test.mjs`, the link at line 1563) proves the CLI on a lean `PATH` holding the real
  `git`: real-layer under R-external.
- The `openspec` CLI a test runs on a fixture (`project-loop-start.test.mjs`'s `scratchSlice`) reads
  no git on the paths the suite uses; if a converted test's first run shows it does, the test is marked
  under R-external in that commit.

`scripts/git-fake-preload.mjs` installs a fake from `DEVKIT_GIT_FAKE_STATE` in the child, writes the
repositories back at exit when it changed them, and appends its refusals to `<file>.refused`. A child
of the child inherits `NODE_OPTIONS` and the state variable through its environment, so it reaches
the same fake. With the preload loaded and no state file it refuses every call (a cleaner that dropped
the variable is named, not passed). Two processes that both changed the repositories since the state
was written are refused at read-back. No production script reads either variable (D-4); a hook outside
a test run has no preload, so it runs real git.

The runner: `scripts/test-suite.mjs` refuses a `DEVKIT_SUITE_GIT` value other than empty or `real`
before any file runs (exit 2, `DEVKIT_SUITE_GIT takes real or nothing: <value>`, then the usage
line, `usage: node scripts/test-suite.mjs [--concurrency=<n>] ... [--own-files [--direct]] [<test
file>...]`, line 41), and when `--own-files`, with or without `--direct`, selects the whole suite
because the branch is a train branch it runs every file with `DEVKIT_SUITE_GIT=real`. The switch
reaches each file through `runFile`'s env (line 449), from a field of `options`; the pool and its
pacing are untouched. It prints no new line in any other case, so its output under both modes is
today's.

Alternatives: a per-test fake (rejected: fixtures built at module level would vanish); a scripted
fake of literal answers per test (rejected: thousands of hand-written answers, and the switch would
need a second fixture per test); turning the fake on in the runner for every file (rejected: the
fixtures and the real-layer tests would all switch at once, and a file run alone would differ from the
same file in the suite).

### D-7 The real layer, by file and test (AC-7)

These tests stay on real git with or without the switch: a file whose every git test is real never
calls `fakeGitFile()`; in a converted file each test below starts with `realGit(t)`, but the tests of
a row that says "no mark" (calls made outside the test's process, below the table). Files and names
are those of `51ae6d1a`, after `fast-suite`'s split; the row a later merge of the base brought says
so.

| Rule | File | Tests |
|---|---|---|
| R-guard, the guard's git readings | `guard.test.mjs` | Every test that calls git (92 of 160 in the sample: 91 facts-only, 1 merge); the file never turns the fake on |
| R-release, the release's merges | `release-merge.test.mjs` | Every test that calls git (58 of 71 in the sample: the `release-merge:` runs of the script, `release-merge-conflict 1:` to `7:`, `release-merge-manifest-fields AC-5 --base`, `release-merge-manifest-fields whole entry: --base ...`, `release-note AC-4 assign:`, `AC-5 assign:`, `AC-9 assign:`, `archive-release-pin 10:`); the file never turns the fake on |
| R-train, the train's merges, bisection and worktrees | `delivery-train-depart.test.mjs` | Every test, 17 (the sample's 16 merge or remote tests, among them `delivery-train P8:` (3) and `delivery-train P9 depart:` (4), and `train-empty-failure-text AC-4: a train emptied only by a conflict writes its record, and its left entry carries no failure`, which the main merge put in it and which runs a real departure); the file never turns the fake on |
| R-train | `delivery-train-boarding.test.mjs` | `delivery-train join:` (8), `release-note AC-3 join:` (4: `two noted heads bumping the same pack join with no conflict, the first boarded takes the next version and the second the one after`, and the three the merge of `f334fca0` touched, each running `release-merge.mjs --merge` on a join repository and added at the merge of `f334fca0`: `release-note AC-3 join: two unnumbered ADRs take the next numbers on the train in boarding order, their citations follow and each change's own design.md is the only file of its folder that changes` (its name changed from `... and the change folders do not change`), `release-note AC-3 join: a join rewrites the boarded change's own link to its record so it resolves, and changes no other change's folder` and `release-note AC-3 join: a citation in openspec/config.yaml follows the number at the join (guard of today)`), `release-note AC-7 join:` (4), `release-note AC-9 join:` (1), `release-note AC-10 join:` (1), and the five tests that run `release-merge.mjs --merge` on a join repository as those do: `release-merge-manifest-fields AC-1 AC-6 the join keeps ...`, `AC-2 the join keeps ...`, `AC-3 the join refuses ...`, `AC-4 the join keeps ...` and `release-merge-manifest-fields whole entry: the join refuses a pack the head added and keeps a pack the train added` (line 368) |
| R-train | `delivery-train-archives.test.mjs` | `delivery-train P8 bisect:` (3), `delivery-train depart fixture:` (1) |
| R-train | `delivery-train-next.test.mjs` | `delivery-train P9 N13:` (4); with R-external below, every test of the file, which never turns the fake on |
| R-train | `delivery-train-after.test.mjs` | `delivery-train P9 depart --update:` (3), `release-note AC-5 departure:` (1) |
| R-collectors, the collectors' contract | `deliver-check-items.test.mjs` | `currentBranch: DEVKIT_BRANCH wins over GITHUB_HEAD_REF, which wins over the git branch` |
| R-collectors | `deliver-check-own-files.test.mjs` | `own-files AC-7 base: stalenessBase reads GITHUB_BASE_REF, then the configured base, then origin/HEAD, then main or master, else null`; `own-files AC-7 collectState:` (3) |
| R-collectors | `deliver-check-records.test.mjs` | `selective-tests-by-map-2 AC-4 T-27 branchOwnPaths` (3) |
| R-collectors | `deliver-check-archive-review-fix.test.mjs` | `loop-evidence 14: collectState lists the folder's modified, staged, untracked and renamed paths` |
| R-collectors | `flow-check.test.mjs` | `own-files AC-7 stages:` (2: the configured base, and `GITHUB_BASE_REF`, that `collectFlow` exempts) |
| R-collectors | `delivery-train-boarding.test.mjs`, `delivery-train-after.test.mjs` | `delivery-train P4 trainFacts:` (5 and 1) |
| R-collectors | `conduct-check-rows.test.mjs` | `conduct: a worktree at a non-standard path is reused: no worktree or create step (AC-11)`; `conduct: a worktree on chore/archive-<id> is found`; `conduct: a prunable worktree entry is ignored`; `conduct: the creation path is <main>/.claude/worktrees/<id> when run from a linked worktree`; `conduct: the checker never writes: status, refs and worktrees are unchanged after a run` (it reads `.git/refs` on disk, D-6) |
| R-worktree, worktree creation and a change's open and push | `change-loop-open.test.mjs` | `change-loop open:` (11) |
| R-worktree | `change-loop-remote.test.mjs` | `remote AC-1 open:` (2), `remote AC-2 open:` (3), `remote AC-3 open:` (2), `remote AC-4 open:` (1), and the `open` tests of `jira-entry` (lines 553 to 657): `jira-entry AC-1 open --task` (3), `jira-entry AC-3 open --task` (1), `jira-entry AC-5 open --task` (1), `jira-entry AC-8 open without --task` (1), `jira-entry-followups AC-9 two open --task calls` (1) |
| R-worktree | `roadmap-loop-followups.test.mjs` | `upfront AC-12 next: a passed grill not on origin gives a push, the push commits and pushes requirements.md ...`; `upfront AC-12 next: after --after <id>=push the same decision asks no push, and a failed push exits 3 ...` |
| R-worktree | `project-loop-documents.test.mjs` | `slice-claim AC-8 delivery: the claimed slice reaches its pull request by a fast-forward push and passes the slice contract` |
| R-runner, the runner's own reads | `test-suite.test.mjs` | Every test that calls git (the runner is exception 1 of D-2); the file never turns the fake on |
| R-external, a repository a program other than the test's Node process reads, or one built by a git form the fake does not make (a shallow `git clone`) | `release-note.test.mjs` | `release-note AC-6 check:` (7, `python3 scripts/check.py` on a fixture root) |
| R-external | `install-schemas.test.mjs` | Every test that calls git; the file never turns the fake on |
| R-external | `flow-check.test.mjs` | `flow-check AC-9: it runs with only node, git, openspec and a fake gh on PATH` (the real `git` linked into a lean `PATH`, line 1563) |
| R-collectors | `flow-check.test.mjs` | `stage-ceiling-consecutive AC-4 F-2: no git on PATH reads as no history` (the collector's own contract with a missing `git`; the fake takes no `PATH`), added by task 3.2 |
| R-external | `flow-check.test.mjs` | `stage-ceiling-consecutive AC-4 F-3: a depth-1 clone gives today's rule` and `stage-ceiling-consecutive AC-4 H-3: a depth-2 clone shows the last pass` (a shallow `git clone`, which the fake does not make), added by task 3.2 |
| R-external | `deliver-check-cli.test.mjs` | `--ci preflight: a shallow clone is exit 3 naming fetch-depth: 0` (a shallow `git clone`), added by task 3.2 |
| R-release | `release-note.test.mjs` | `release-note AC-2 state: a changelog body that cites the change's own ADR is assigned after the step, and the step runs again after the base moved`, `release-note AC-8 consumer: run again after the base released, the release file takes the note's bump above the base's` and `release-note AC-4 record: a line equal to both the merge base's value and the record's is unassigned and outside reassign, and a version kept from the record is left to step 3` (each runs the delivery step's `release-merge.mjs` on a merge of the base that both sides changed), added by task 3.2; and `release-note AC-5 renumber: a second assign after the base took the number gives the own folder back and renumbers it, with a merge` and `..., with no merge` (one declaration in a `for`, two tests; each runs `release-merge.mjs --assign` on a merge of the base and reads `git rev-list --parents`, a form the fake does not answer), added at the merge of `f334fca0`. With the `AC-6 check:` seven, 12 tests of the file on real git, 11 `realGit(t)` declarations |
| R-checkout, a read of this checkout's own file list, which the fake does not hold (a rule task 3.2 adds; the design named no rule for it) | `deliver-check-cli.test.mjs`, `change-loop-compozy.test.mjs` | `AC-6 instructions-follow: no tracked file outside the records still says review before evidence` (`deliver-check-cli`: `git ls-files`, the tracked files) and `change-loop retire: /conduct is not shipped and nothing points at it` (`change-loop-compozy`: `git ls-files --cached --others --exclude-standard`, the tracked files and the untracked ones git does not ignore): each lists the files of the repository the suite runs in |
| R-rebase, a rebase left in progress, whose folder the fake does not hold (a rule task 3.3 adds; the design named no rule for it) | `conduct-check-rows.test.mjs` | `conduct: a rebase left in progress is blocked, and the worktree is still found` (a `git rebase origin/main` that stops on a path both sides changed and leaves its rebase folder in the git directory, which the checker reads; the fake refuses that rebase and keeps no rebase in progress), added by task 3.3 |
| R-gitdir, a read or a write of the repository's own git folder on disk, which the fake keeps in memory (a rule task 3.3 adds; the design named no rule for it) | `change-loop-release-note.test.mjs` | `fresh-base-check 4: a ref that is locked fails the fetch, and the action is the local copy's` (writes `refs/remotes/origin/main.lock` into the git common directory so git fails the fetch) and `fresh-base-check 5: the fetch writes the one ref and nothing else` (checks that the git directory's `FETCH_HEAD` is not written, and makes a tag with `git tag`), added by task 3.3 |
| R-merge-shape, a merge the fake refuses (F-9): a modify/delete conflict or unrelated histories (a rule task 3.3 adds; the design named no rule for it) | `deliver-check-items.test.mjs` | `merge-staleness 7: a root commit a merge brings in is judged by its own files` (`switch --orphan` and `merge --allow-unrelated-histories`), added by task 3.3 |
| R-merge-shape | `deliver-check-own-files.test.mjs` | `own-files-by-content AC-6 a moved, binary or deleted own file is stale` (`ownMergeDeleting`: main edited `src/a.ts`, the merge leaves the file in a modify/delete conflict and the test resolves it with `git rm`), added by task 3.3 |
| R-train | `delivery-train-boarding.test.mjs` | `delivery-train roadmap: --merge resolves a tick conflict by rule and a reworded line is blocking`, `delivery-train roadmap: --base resolves a tick conflict only under --roadmap-ticks, and exits 2 without it` and `delivery-train roadmap: --base keeps its resolved JSON keys as they are` (each runs `release-merge.mjs --merge` or `--base` on a repository whose `openspec/roadmap.md` tick lines conflict, as the join tests of the R-train row above do), added by task 3.3 |
| R-worktree | `project-loop-documents.test.mjs` | `slice-claim AC-4 open: two clones opening one slice at once, exactly one wins` (two Node children race to push one remote; the fake gives each child its own copy of the repositories, so exactly one winner cannot be seen), added by task 3.3 |
| R-worktree | `change-loop-remote.test.mjs` | `remote AC-10 place: two changes of one machine at once, one takes the place` (the same race of two children on one remote), added by task 3.3 |
| R-external | `delivery-train-archives.test.mjs` | `delivery-train AC-9: two archives at the archive step both go on in a train project, and one waits for the other without the key` (the file's `atArchive()` builds `simGitHub()`), added by task 3.3 |
| R-external | `delivery-train-after.test.mjs` | `delivery-train P3 delivered: looked up from the default branch, the train's merged pull request is not the change's own`, `delivery-train P3 delivered: a pull request GitHub marked merged is delivered by its train and nothing is posted on it`, `delivery-train P3 delivered: a pull request GitHub left open at the head the train carried is delivered, and the next step closes it with the comment`, `delivery-train P3 delivered: a head the train did not carry is not delivered by it` and `delivery-train AC-10: after the merge every boarded change is delivered, merged or closed with a comment; trunk-auto enables auto-merge with --merge, trunk waits for the owner` (the file's `bothOnTrain()` builds `delivery-train-fixtures.mjs` `project()`), added by task 3.3 |
| R-train, R-external | `roadmap-named.test.mjs` | `AC-12 the train check passes a join resolution in openspec/roadmaps/alpha.md`; `AC-12 the train check fails a join resolution in openspec/roadmaps/Beta.md and names the file (guard of today, passes on the base)`; `AC-12 the train check still fails a join resolution in a product path (guard of today, passes on the base)` (each through the file's `trainWith()`: `delivery-train-fixtures.mjs` `project({ train: 'true' })` builds the fake `gh` of `simGitHub`, `departIn()` runs a real departure, then `ciIn()` runs `deliver-check.mjs --ci` in the train worktree), added at the merge of `1ec70d1e` |
| R-unreadable, a working-tree file real git does not read on `status` (the fake reads the working-tree files on `status`, in `workingEntry` of `scripts/git-fake.mjs`, where git answers from its stat cache; a file of mode 000 throws `EACCES` on the fake only; a rule the merge of `f334fca0` adds, the design named none for it) | `roadmap-named.test.mjs` | `round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the board still prints` (it makes `openspec/changes/a1/.openspec.yaml` mode 000; on the fake the hook exits 3, `3 !== 0`, on real git the board prints and exits 0), added at the merge of `f334fca0` |
| R-external, the machine's installed `gh` (a hook runs `gh api repos/{owner}/{repo}/...` with no fake `gh` on `PATH`, and that `gh` runs `git remote -v` in the fixture repository; on a machine with no `gh` the hook takes its no-`gh` path and the call disappears, so the count is lower there, never higher). The call is made by `gh`, a program outside the test's Node process, so `realGit(t)` would change nothing: these tests carry no mark and the row names them; a fake `gh` on `PATH`, or a seam on the hook's `gh` runner, would move them to the fake (outside this change) | `change-loop-compozy.test.mjs` | `change-loop compozy start: startMode on compozy answers new and resume with settings.driver compozy`; `change-loop start: a request written to the pipe after a delay is still read`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `change-loop-next.test.mjs` | `change-loop start:` (10: `S0 a usage error exits 3 and creates nothing`, `S10 a new request while a change is unfinished asks first and creates nothing`, `S11 a request with no unfinished change is new and carries no reply`, `S11 a request with quotes, backticks and a command substitution is read as text through the quoted heredoc`, `S5 the script driver is not built and runs nothing`, `S6 a change that lives only in a worktree resumes there`, `S6 one token naming a change resumes it and says where it stopped`, `S7 no text and one unfinished change resumes it`, `S8 no text and several unfinished changes lists each with where it stopped`, `S9 no text and nothing unfinished says there is nothing to continue`); `setup AC-6 drivers: BUILT_DRIVERS is claude and compozy and holds no driver with a round`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `change-loop-open.test.mjs` | `change-loop resume: the same files give the same action before and after a kill`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `change-loop-remote-state.test.mjs` | `change-state AC-1 command:` (3: `an unknown change exits 3 with the plain reply`, `nothing is written`, `the output holds no run marker`); added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `change-loop-remote.test.mjs` | `jira-entry AC-1 start answers task for a key in a project with no unfinished change, and creates nothing`; `jira-entry AC-2 start answers the same task for a browse link and a board link`; `jira-entry AC-4 next hands the grill of a task change with the task's key and link`; `jira-entry AC-5 a key whose only change is archived reads as a new task`; `jira-entry AC-5 start asks about other unfinished changes before a task, and carries the task`; `jira-entry AC-5 start resumes the unfinished change that records the key, for the key and for its link`; `jira-entry AC-8 start answers free text, a lower-case key, a change id and no text as before, with task null`; `jira-entry-followups AC-9 open --task on the id of the key's own unfinished change answers task-taken` (8); added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `conduct-check-sessions.test.mjs` | `conduct: version 2 in the report and in the exit-3 error object; wake is gone`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `roadmap-loop-followups.test.mjs` | `upfront AC-9 lock stop: a session that did not claim the ticket is judged as any change run`; `upfront AC-9 lock stop: with its place and a stage ready the stop is refused once`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `roadmap-loop-upfront-board.test.mjs` | `upfront AC-9 lock stop: guard.mjs stop lets a claimed change session held for a place stop with a held log line, and refuses a session that did not claim the ticket`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `roadmap-loop.test.mjs` | `roadmap-loop lock: no trap, not opted in, DEVKIT_BYPASS, an unreadable transcript or run file let everything through`; `roadmap-loop lock: the three modes reach the roadmap decisions in a roadmap run, and a change run keeps the change decisions`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `stage-models-retry.test.mjs` | `stage-models AC-10 a failure with a written result=failed file takes the fix path and no retry, at a test stage and at a plan stage, ends blocked at the stage ceiling, and the same failure with no file takes the retry`; added by task 4.6 |
| R-external (installed `gh`, as above; no mark) | `version-pin.test.mjs` | `version-pin AC-5 resume: a newer installed flow adds one line in en and pt-BR`; `version-pin AC-5 resume: an equal installed flow adds no line`; added by task 4.6. With the rows above, 34 tests in 11 files |
| R-external, `install-schemas.sh` with no argument (its `git rev-parse --show-toplevel`, line 30, through the shell, D-2). The call is made by the shell, outside the test's Node process, so the tests carry no mark; with a path argument the script's git read is made by a `node` child, which `fakeGitEnv`/`afterChild` hand the fake (the `version-pin AC-6` test, converted by task 4.6, D-8) | `flow-check.test.mjs`, `skills/devkit/scripts/changes-under-way.test.mjs` | `flow-check readout: an archived change ends archived without asking OpenSpec for its status`; `field-fixes 7 upgrade: after the listing, the answer and install-schemas the started change is not blocked, the plan-ready one asks the owner once, the short one is not sent to the grill`; added by task 4.6 |
| R-checkout (here this checkout's own branch and history: `python3 scripts/check.py` runs `git rev-parse --show-toplevel`, `symbolic-ref` and `merge-base --is-ancestor` on the repository the suite runs in) | `validate-type.test.mjs` | `openspec-type-flag AC-3 the repository's own files pass the check`; the call is made by `check.py`, a program outside the test's Node process, and the file never calls `fakeGitFile()`, so no mark; added by task 4.6 |
| R-external, git as a diff tool (D-2's `install-kit.mjs` exception: `git diff --no-index` compares two files and reads no repository, so no fake form answers it and none is wanted) | `compozy/kit/scripts/install-kit.test.mjs` | `field-fixes 8 kit: --accept writes an edited file and records its digest`; `field-fixes 8 kit: an edited loop.yaml is left in place with its difference printed while the others update`; `field-fixes 8 kit: an install with no manifest treats a differing config.toml as edited`; the file never calls `fakeGitFile()`, so no mark; added by task 4.6 |
| R-differential, a test of the fake or of the seam that runs real git on purpose (defined below the table) | `git-fake.test.mjs` | `git-seam-tests P-6 under the switch the wrappers add nothing and the child runs real git`; `git-seam-tests W-2 the runner refuses a DEVKIT_SUITE_GIT other than real or nothing before any file runs: exit 2, the value, then the usage line`; `git-seam-tests W-3 --own-files, with or without --direct, runs every file with DEVKIT_SUITE_GIT=real on a train branch, and the caller's value on a change branch`; `git-seam-tests W-4 realGit gives real git to that test only`; `git-seam-tests X-1 fakeGitActive is true after fakeGitFile in fake mode, false inside a realGit test and false in real mode`; `git-seam-tests X-2 copyRepo gives the tree cpSync gives in real mode, and in fake mode a copy that answers as its source, where a plain cpSync copy is refused`; `git-seam-tests X-4 gitRepo on a branch gives the same branch, files and commit on the fake and on real git, and the fake folder holds only devkit-git-fake` (7; the file's other tests make no real call in its own process); added by task 4.6 |
| R-differential | `git-seam.test.mjs` | `git-seam-tests H-1 a hook run as a child with no preload spawns real git even when the switch and the state variable are set`; `git-seam-tests S-1 spawnGit with no runner gives the status, stdout and stderr of spawnSync git, for a passing and a failing call`; `git-seam-tests S-2 execGit gives the output of execFileSync git and, on failure, an error with its status, stderr and message`; `git-seam-tests S-3 useGit installs a runner, and its restore puts back the one before, nested`; `git-seam-tests S-4 a runner installed after a module was imported reaches that module's calls, and a copy of guard.mjs in another folder` (5); added by task 4.6 |
| R-external | every converted file that uses them | Every test that builds `simGitHub()` (its `gh` runs real `git --git-dir`), directly or through `scenario()`, `archiving()` or `delivery-train-fixtures.mjs` `project()`, every test that uses `gitShim()` (D-6, "Programs other than the test's Node process"), and every test that makes a shallow `git clone` (`--depth`), which the fake does not make (the `flow-check` and `deliver-check-cli` rows above). By a count of those calls (and of `delivery-models-fixtures.mjs` `conflicting()`) in each test's body at `51ae6d1a`, D-7 rows above included, counted again on the merged tree of `1ec70d1e` (the tests of each file that start with `realGit(` and build one of them; no count moved) and again on that of `f334fca0` (no such count moved; only the files' totals did, by main's new tests): `delivery-models-archive` (27 of 36 tests), `delivery-models-rows` (45 of 135), `delivery-models-support` (7 of 8), `delivery-train-after` (32 of 42: 26 by the body scan, and the six that reach `project()` through the file's `bothOnTrain()`, the five R-external tests task 3.3 added above and `delivery-train P4 trainFacts:` of the R-collectors row; `ciIn` is the fixtures' since the merge of `1ec70d1e`, and the count is the same), `delivery-train-archives` (7 of 31), `delivery-train-boarding` (30 of 83), `delivery-train-next` (24 of 24), `delivery-train-depart` (17 of 17), `change-loop-release-note` (7 of 22), `roadmap-loop` (5 of 118), `change-loop-declared` (2 of 72), `release-tags` (2 of 47), `roadmap-named` (3 of 202, the AC-12 row above); a test that reaches them through a helper of its own file is found by its conversion's first run (F-10) and marked in that commit, which names every test it marks under this row |

`delivery-train-depart.test.mjs` and `delivery-train-next.test.mjs` hold no test the fake can take,
so they join the real files that never call `fakeGitFile()`.

**R-differential** (a rule task 4.6 adds; the design named none for it): a test of
`scripts/git-fake.mjs`, its switch or its wrappers, or of the seam (`spawnGit`, `execGit`, `useGit`
in `guard.mjs`), that builds a real repository or runs a real `git` on purpose, either to compare the
fake's answer with git's (X-1, X-2, X-4, P-6, W-2 to W-4 of D-11) or because the seam with no runner
installed spawns real git, which is what it proves (H-1, S-1 to S-4). Neither file turns the fake on
for its own process (its `fakeGitFile()` calls are in the scratch child files its tests write), so a
`realGit(t)` mark is neither needed nor meaningful; W-4 and X-1 call `realGit` on a test context only
as the function they prove. The rule names the tests instead.

**Calls a test does not make itself.** Where a row's real calls are made by a program outside the
test's Node process (the machine's `gh`, a shell script such as `install-schemas.sh`, `python3
scripts/check.py`, `git diff --no-index` in `install-kit.mjs`'s own process), the fake of the test's
process never sees them, so `realGit(t)` would change nothing: those tests carry no mark, in a
converted file as in a real one, and the row's test names are the record. `proof/fake-count.txt`
matches them by name.

A test that phase 3 finds needs real git for one of these rules and is not in the table goes into it,
with its rule, in the commit that marks it; a test marked for any other reason is a defect, not an
entry. `proof/fake-count.txt` (D-12) compares the table with the tests that made real calls.

### D-8 The conversion, by batch (AC-3, AC-9)

Converting a file: `fakeGitFile()` at its top; each D-7 test of it starts with `realGit(t)`; its direct
git spawns call the fixtures' `git()`; its Node children go through `spawnNodeSync`/`spawnNode`, or,
where a child is started by the hook itself or through a shell (`change-loop.mjs` `runViewCommand`
starting a step's command, `install-schemas.sh <path>` starting `node`), the test passes
`fakeGitEnv(env)` as that call's environment and calls `afterChild()` when it ends (D-6; task 4.6's
`stepChild` helper of `change-loop-compozy.test.mjs` and `version-pin AC-6`); its names and
assertions stay. A file converts when it passes alone on the fake and under the switch:
`node scripts/test-suite.mjs <file>` and `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`.
Before a file converts, its commit message names, from the table below, the invariant its tests
keep, the layer that owns it and the suite (`CLAUDE.md`, Working rules). The layer of every row is the
hook module(s) under test; the suite is the file itself in `node scripts/test-suite.mjs`.

| Batch | File (at `51ae6d1a`; before the split) | Invariant kept |
|---|---|---|
| 0 fixtures | the twelve fixtures modules of the Context: `test-fixtures.mjs`, `change-loop-fixtures.mjs`, `change-loop-remote-fixtures.mjs`, `conduct-check-fixtures.mjs`, `deliver-check-archive-fixtures.mjs`, `deliver-check-fixtures.mjs`, `delivery-models-fixtures.mjs`, `delivery-train-fixtures.mjs`, `project-loop-fixtures.mjs`, `roadmap-loop-fixtures.mjs`, `roadmap-loop-upfront-fixtures.mjs`, `stage-models-fixtures.mjs` | The fixtures build the same repositories; git goes through the seam, Node children through the wrappers (both pass-through until a file turns the fake on); `gitRepo()`'s template and the repository copies follow D-6, "The fixtures in fake mode"; `SIM_GH`, `ancestorOf` and `gitShim` stay as they are (D-6). The Node children at `51ae6d1a` that go through `spawnNodeSync`/`spawnNode`: `change-loop-fixtures.mjs` 218 and 281, `conduct-check-fixtures.mjs` 190 (`runStep`, a `node` command), `deliver-check-fixtures.mjs` 194 and 237, `project-loop-fixtures.mjs` 51 and 62, `roadmap-loop-fixtures.mjs` 112 and 135, `roadmap-loop-upfront-fixtures.mjs` 11, 12 and 48, the `runCli` family of `test-fixtures.mjs`, and `delivery-train-fixtures.mjs` `ciIn` (line 225 of the merged tree, moved there by the merge of `1ec70d1e`); `delivery-train-fixtures.mjs` `perform` (line 156), which runs a step's command array, calls `spawnGit` for a `git` command, `spawnNodeSync` for a `node` one and `spawnSync` as today for any other. A module with no git spawn and no Node child (`change-loop-remote-fixtures.mjs`, `deliver-check-archive-fixtures.mjs`, `delivery-models-fixtures.mjs`, `stage-models-fixtures.mjs`) is only scanned (C-11) and keeps its text |
| 1 facts only | `status-line.test.mjs` | The bar's line from the change's git and run facts |
| 1 | `change-state-listing.test.mjs`, `change-state-stages.test.mjs` | The state listing and the stage strip |
| 1 | `stage-models-table.test.mjs`, `stage-models-retry.test.mjs`, `stage-models-roadmap.test.mjs`, `stage-models-spend.test.mjs` (`stage-models.test.mjs`) | The stage model table, retry and step-down |
| 1 | `version-pin.test.mjs`, `release-tags.test.mjs` | Pins and tags from the release files (but R-external) |
| 1 | `release-note.test.mjs` | The note reader, state and citations (but R-external) |
| 1 | `merge-setup.test.mjs` | The merge setup facts and the CI download set |
| 1 | `flow-check.test.mjs` | The flow walk and its stage facts (but R-collectors, R-external) |
| 1 | `roadmap-loop.test.mjs`, `roadmap-loop-upfront-check.test.mjs`, `roadmap-loop-upfront-board.test.mjs` (`roadmap-loop-upfront.test.mjs`), `roadmap-loop-followups.test.mjs`, `roadmap-named.test.mjs` (brought by the merge of `1ec70d1e`; its git calls build facts; the merge of `f334fca0` added 9 tests to it, all on the fake but the R-unreadable one of D-7) | The roadmap loop's decisions, named roadmaps included (but R-worktree, R-train, R-external) |
| 1 | `deliver-check-cli.test.mjs` | The checker's CLI and watch |
| 1 | `change-loop-declared.test.mjs`, `change-loop-compozy.test.mjs`, `change-loop-remote-state.test.mjs` | The change loop's declared decisions, the CompozyOS driver, budgets and remote state (but R-external) |
| 1 | `skills/devkit/scripts/changes-under-way.test.mjs`, `github-setup.test.mjs`, `project-settings.test.mjs` | The setup scripts' readings (but R-external) |
| 1 | `skills/devkit/scripts/setup-block.test.mjs` (converted by task 4.6: its child `setup-block.mjs apply <folder>` runs `git symbolic-ref --short refs/remotes/origin/HEAD` on a folder that is no repository, so the file was never one that calls no git; its 21 tests start the child through `spawnNodeSync`, 19 of them reach that call, none needs `realGit(t)`) | The setup block's plan and apply on `openspec/config.yaml` |
| 1 | `core/skills/review-change/scripts/review-round.test.mjs` | The review round's head and dirty-file facts (only where it calls git) |
| 2 merge or remote | `conduct-check-rows.test.mjs`, `conduct-check-sessions.test.mjs`, `conduct-check-release.test.mjs` (`conduct-check.test.mjs`) | The conductor's rows from fetched and merged facts (but R-collectors) |
| 2 | `change-loop-next.test.mjs`, `change-loop-open.test.mjs`, `change-loop-guard-modes.test.mjs`, `change-loop-release-note.test.mjs`, `change-loop-post-merge.test.mjs` (`change-loop.test.mjs`), `change-loop-remote.test.mjs` | The change loop's next, lock, post-merge and remote decisions (but R-worktree, R-external) |
| 2 | `deliver-check-items.test.mjs`, `deliver-check-merge-mode.test.mjs`, `deliver-check-own-files.test.mjs`, `deliver-check-update-step.test.mjs`, `deliver-check-records.test.mjs` (`deliver-check.test.mjs`); `deliver-check-archive-phase.test.mjs`, `deliver-check-archive-summary.test.mjs`, `deliver-check-archive-review-fix.test.mjs` (`deliver-check-archive.test.mjs`) | The delivery contract and the archive (but R-collectors) |
| 2 | `delivery-models-rows.test.mjs`, `delivery-models-support.test.mjs`, `delivery-models-archive.test.mjs` (`delivery-models.test.mjs`) | The two-prs and trunk models (but R-external) |
| 2 | `delivery-train-boarding.test.mjs`, `delivery-train-archives.test.mjs` (`delivery-train.test.mjs`), `delivery-train-after.test.mjs` | The train's decisions (but R-train, R-collectors, R-external) |
| 2 | `project-loop-start.test.mjs`, `project-loop-next.test.mjs`, `project-loop-rounds.test.mjs`, `project-loop-documents.test.mjs` (`project-loop.test.mjs`) | The project slice loop (but R-worktree) |

Unchanged: the files that call no git (`compozy-driver`, `jira-task`, `test-tmp`, four of the
compozy kit's five (`adoption`, `devkit-kit`, `gen-agents`, `loop-templates`), `gh-version`,
`kit-installer`, `ship-entry`, and `archive-links`, which the merge of `f334fca0` added: 11) and the
real files of D-7, which never turn the fake on (`guard.test.mjs`, `release-merge.test.mjs`,
`test-suite.test.mjs`, `install-schemas.test.mjs`, and, after the split,
`delivery-train-depart.test.mjs` and `delivery-train-next.test.mjs`; and the two task 4.6 found
calling git through a program of their own, `validate-type.test.mjs` (`check.py`, R-checkout) and
the kit's `install-kit.test.mjs` (`git diff --no-index`, R-external): 8). Task 4.6 also moved
`setup-block.test.mjs` from the files that call no git to batch 1, above. Batch 1 holds the files
whose git calls in the sample are mostly reads (the facts-only class); batch 2 the files whose decision tests fetch, push or merge to build
their facts, which need the fake's remote and merge forms. That is 51 test files converted at
`51ae6d1a` (24 in batch 1, 27 in batch 2), the 29 files of the list before the split, and 52 after
the merge of `1ec70d1e`, which brought `roadmap-named.test.mjs` into batch 1 (25 in batch 1, 27 in
batch 2); 52 + 14 + 6 = the 72 test files of the suite's four folders after the merge of `f334fca0`
(71 before it), which put no file in a batch. Task 4.6's count gives 53 converted (26 in batch 1, with
`setup-block.test.mjs`; 27 in batch 2), 11 that call no git and 8 real: 53 + 11 + 8 =
the 72 test files the base (`e1a8a7b7`) holds. The runner's `suiteFiles()` lists 74 on the branch:
those 72, `git-seam.test.mjs` and `git-fake.test.mjs` (neither turns the fake on for its own
process; their real tests are D-7's R-differential). `stage-models-roadmap.test.mjs` shows
no git call in its own text and reaches git only through the fixtures' `world()` and `planChange()`;
if its run on the fake makes no git call at all, its commit says so and the file still calls
`fakeGitFile()`, which then changes nothing.

### D-9 Time targets (AC-8, AC-1)

From `proof/classification.txt`, the only measurement the plan rests on:

- A git spawn costs 13.7 ms; the sample's 21,620 calls are 296 s of its 815 s, 36% (42% without the
  shim's own cost of about 5 ms a call).
- **The floor.** If every git call of the suite went away, the suite would still take 58 to 64% of
  its time: the rest is Node work per test, fixture folders and child hook processes (170 of the 628
  sampled tests start 528 Node processes). Against `fast-suite`'s final figures that is about 405 to
  447 s of the whole suite's 698.6 s; about 559 to 617 s of the full `--own-files` gate of a change on
  `change-loop.mjs` (964.1 s); and about 231 to 255 s of its direct tier (398.8 s), a tier that cannot
  end before its largest selected file either.
- **The share this plan converts.** Every call outside the real layer: in the sample, all but
  `release-merge.test.mjs` (7,707), `delivery-train-depart.test.mjs` (3,374, its 16 sampled tests;
  the 17th, `train-empty-failure-text AC-4:`, is real too, so the converted share is the same) and
  `guard.test.mjs` (688), that is 9,851 calls, 45.6% of the sample's. Saved: 9,851 × 13.7 ms = 135 s
  of 815 s, 16.6% at the 36% share and 19.1% at the 42% share. None of the seven sampled files builds
  `simGitHub()` or uses `gitShim()`, so the sample's figure stands as it was.
- **The real tests outside the sample.** D-7's R-external row keeps on real git the tests that build
  `simGitHub()` or use `gitShim()` (D-6). Weighted by their share of each file's tests and that file's
  time in `fast-suite`'s `head-whole.txt`, they take about 472 s of the 6,124.1 s the 70 files take
  added together (`fast-suite`'s 70; `roadmap-named.test.mjs`, which the merge of `1ec70d1e` added
  with three R-external tests, four real-layer tests of its 202 with the R-unreadable one the merge of `f334fca0` added, is outside that figure) (7.7%; about 138 s of them in `delivery-train-after.test.mjs`). With git at 36 to 42%
  of that time, the suite-wide saving falls by about 2.8 to 3.2 points: about **13.8 to 15.9%**. The
  weighting is an estimate (a test on the simulated GitHub is likely heavier than its file's
  average); task 4.6 measures the real calls by test, and 4.7 the times.
  This share is an estimate from the pre-4.6 sample, before the real layer grew by the `gh` tests
  that keep a few real calls each; task 4.7's measured figures replace it, and `proof/times.txt`
  states that D-9's share is that estimate.
- **In plain terms**, the gain is modest and smaller than the sample alone said: about 15% of the
  suite's time (14 to 16%), against the 17% the plan stated before this re-check, so every target
  below is at most 86% of today's figure, and the owner's 5-minute target stays out of reach.
- **Targets**, between the floor and that share, measured in one session under the whole-suite lock
  (D-12):
  - the whole suite on the fake takes at most **86%** of the same head's whole suite under the switch
    (against `fast-suite`'s 698.6 s, about 601 s);
  - a hook-script change's full `--own-files` gate (the probe of `fast-suite`'s `gate-pair.txt`, one
    comment line of `change-loop.mjs`) takes on the fake at most **86%** of the same selection under
    the switch (against `fast-suite`'s 964.1 s, about 829 s);
  - the same change's phase gate, `--own-files --direct`, takes on the fake at most **86%** of the
    same selection under the switch (against `fast-suite`'s 398.8 s, about 343 s);
  - the whole suite under the switch takes at most **105%** of the base's whole suite run in the same
    session (the seam adds a property read per call; 5% is the allowance for run-to-run spread).
- **What this change does not reach**: the owner's 5 minutes for the whole suite, and fast-suite's
  2 minutes for a gate. Even with every git call gone the whole suite stays above 405 s, the probe's
  full gate above 559 s and its direct tier above 231 s (58% of 698.6, 964.1 and 398.8 s). Below
  that needs the other lever the record names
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
  of either tier (`--own-files --direct` at a phase gate, `--own-files` at the evidence gate) run on
  the fake.
- `docs/openspec-flow.md` line 726 keeps its example value: it shows a consumer project's train key,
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
- M-1 `git-seam-tests M-1 the map links git-seam.test.mjs from every production script the scan reads and the review-change copy lists review-round.test.mjs too`
  (line 479). Invariant: a change to any production script the scan reads, or to the review-change
  copy of the seam, selects `git-seam.test.mjs` in the full `--own-files` tier, and the fake's files
  list `git-fake.test.mjs`; layer: the data of `scripts/test-map.json` (its `files` and `shared`
  keys); suite: `git-seam.test.mjs`.
- C-12 `git-seam-tests C-12 the block is found, and the copies compare equal, after the train renumbers the ADR citation in them`,
  added after train 32 failed C-1 on its head (`proof/train-head.txt`), red first. Invariant: the
  seam scan and the copy equality hold on the train's head, where the join renumbers the ADR
  reference in the marker line (the bracketed change id becomes `ADR` and its number in `guard.mjs`,
  `machine-probe.mjs` and the review-change `git-seam.mjs`), and a marker with another text or a
  number that is not four digits is no block (the copies now read `ADR 0041`, numbered by hand, D-1,
  and the match still accepts either form); layer: the seam check's marker match, as a pure
  function on the renumbered copies (no join is run); suite: `git-seam.test.mjs`.

`plugins/openspec/hooks/git-fake.test.mjs` (the fake and the switch):
- F-1 per form family of D-5, the fake and a real repository built by the same fixture calls give the
  same standard output and status (a differential test, run in both modes); F-2 an unknown subcommand,
  F-3 an unknown flag of a known one, F-4 an unlisted `GIT_*` variable, F-5 a folder that holds a
  `.git` the fake did not make: each refused with the D-5 message and a non-zero status and empty output; F-6 a refusal
  caught by the code under test still fails the test (a nested `node --test` of a scratch file, whose
  output names the command); F-7 `execGit` on the fake throws with `Command failed: git <args>` first;
  F-8 Buffers without `encoding`, `null` for an ignored stream, `input` read; F-9 a merge with a
  path one side deleted and the other changed, and a cherry-pick with a path changed on both sides,
  are refused, and `merge-tree` names that path (a text file both sides changed merges line by line,
  F-1); F-10 a
  real `git` in a fake repository fails with "not a git repository".
- P-1 a hook started through `spawnNodeSync` answers from the parent's repositories, and what it
  committed is seen by the parent after; P-2 a grandchild started by that hook reaches the same fake;
  P-3 a child's refusal fails the parent's test, naming the command; P-4 a child whose environment
  lost `DEVKIT_GIT_FAKE_STATE` refuses every call, naming the variable; P-5 two children that both
  changed the repositories are refused at read-back; P-6 under the switch the wrappers add nothing and
  the child runs real git.
- X-1 `fakeGitActive()` is true after `fakeGitFile()` in fake mode, false inside a `realGit(t)` test,
  and false in real mode; X-2 `copyRepo` in real mode gives the same tree as `cpSync`, `.git`
  included, and in fake mode a copy whose `git log` and `git status` answer as the source's, while a
  plain `cpSync` of a fake repository is refused at its first call (F-5); X-3 importing
  `test-fixtures.mjs` in a child Node process with a counting `git` first on its `PATH` makes no git
  call; X-4 `gitRepo({ branch: 'feat' })` in fake mode and in real mode give the same
  `git branch --show-current`, the same `git ls-files` and a commit, and the fake-mode folder's `.git`
  holds only `devkit-git-fake`.
- W-1 `suiteGitMode`: unset, empty, `real`, and a third value; W-2 the runner exits 2 on
  `DEVKIT_SUITE_GIT=Real` naming the value, then the usage line ending `[--own-files [--direct]]
  [<test file>...]`; W-3 `--own-files` and `--own-files --direct` on `train/7` each run every file
  with `DEVKIT_SUITE_GIT=real`, and on a change branch with the caller's value; W-4 `realGit(t)` gives real
  git to that test only; W-5 `fakeGitFile()` throws on a bad value; W-6 the train's command in
  `openspec/config.yaml` sets the switch; W-7 the `Test suite` step of `ci.yml` sets it on a push only.

Pinned tests this changes, beyond D-3's: `test-suite.test.mjs`,
`selective-tests-by-map-2 AC-5 T-30 the config names the selective command as the test command and the gate, and the train keeps the whole command`
asserts the train line `train: "node scripts/test-suite.mjs && python3 scripts/check.py"`
(line 1627 at `1ec70d1e` and at `f334fca0`; the test starts at 1618; 1628 and 1619 on the branch after its own edit). Invariant: the train runs the whole command; layer: the text of
`openspec/config.yaml`; suite: `test-suite.test.mjs`. Its expected line becomes D-10's, nothing else
in it changes.

The map's three pins in `test-suite.test.mjs`, edited in the commit of the map entries they pin (D-13):

| Test | Invariant | Layer | Edit |
|---|---|---|---|
| `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every agent file` (line 1970 at `1ec70d1e` and at `f334fca0`) | the map's `scanners` are exactly the tests that read every test file and fixtures module under `plugins/` | the data of `scripts/test-map.json` | its `deepEqual` of `map.scanners` (line 1975) gains `${HOOKS}/git-seam${TEST_EXT}`, in sorted place; nothing else changes |
| `fast-suite AC-8 the repository's map gives each hook script its direct entry` (line 2142 at `1ec70d1e`, 2143 at `f334fca0`; `DIRECT_ENTRIES` at 2111, where the merge of `f334fca0` added `'archive-links.mjs': ['archive-links']`) | each hook script's `direct` entry is exactly the tests written for it | the data of `scripts/test-map.json` | `DIRECT_ENTRIES` gains `'git-seam'` in the entries of `guard.mjs` and `machine-probe.mjs`; `NO_DIRECT` and the checks are unchanged (no hook script is added by this change; main's `archive-links.mjs` keeps its entry as main has it) |
| `test-map-hub-links AC-3 the map links plugins/openspec/hooks/change-loop.mjs to exactly its kept readers` and `test-map-hub-links AC-4 the map links plugins/openspec/hooks/deliver-check.mjs to exactly its kept readers` (one loop, through `hubLinkProblems`; `KEPT_HUB_READERS` at line 1154 at `f334fca0`, 1155 on the branch) | each hub's `files` entry links exactly its kept readers | the data of `scripts/test-map.json` | the `KEPT_HUB_READERS` lists of `change-loop.mjs` and `deliver-check.mjs` gain `'git-seam'` (task 4.3); `hubLinkProblems` and the loop are unchanged |

Task 4.1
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
  (`git worktree add --detach /var/tmp/devkit-git-seam/base e1a8a7b7`: main's archive commit after
  the merge of train 31, `f334fca0`, whose production scripts and test files it holds unchanged; or
  the base of a later merge) and of the head with the
  switch unset, in six parallel lists of files (each file keeps its own log), then `report.mjs`. The
  head's real calls come only from D-7's tests, the module level of real files and the runner; the file
  lists each test that made a real call beside its D-7 rule, and a test with no rule is a defect.
  The head's real-call count includes the installed `gh`'s `git remote -v` (D-7's first R-external
  row), so it depends on the machine having `gh`: lower without it, never higher (CI's runners have
  it); the pass condition is the one-directional "no test without a rule" check, not the count, and
  the head of `proof/fake-count.txt` says so.
- **AC-8** (`proof/times.txt`): under one lock, the base copy's whole suite with `--reporter=tap`,
  the head's whole suite under the switch, and the head's whole suite on the fake, each with its
  `suite:` line and `uptime`; then the gate pair, a scratch worktree on the head with one comment line
  of `change-loop.mjs`, `GITHUB_BASE_REF` set to a scratch ref at the head as fast-suite's
  `gate-pair.txt` did, in both tiers: `node scripts/test-suite.mjs --own-files --direct` and
  `node scripts/test-suite.mjs --own-files`, each run once on the fake and once under the switch
  (four runs, one at a time). Each figure against D-9's target, as measured; `fast-suite`'s figures,
  taken with two probes side by side, are context, not the target's base.
- **AC-9** (`proof/same-tests.txt`): as fast-suite's `same-tests.txt`: the `ok` and `not ok` lines with
  their subtest path of the three TAP outputs, compared as sorted multisets after removing the
  `git-seam-tests ` names from the head's two lists; both diffs empty.
- **AC-10** (`proof/hook-diff.txt`): `git diff <base>..HEAD` (the base of the last merge: task
  4.5's record on `3fd7c900` was taken again on `1ec70d1e`, and is taken again on `f334fca0`, whose
  production scripts `e1a8a7b7` holds unchanged, because main's changes to the hooks would
  otherwise read as the branch's) of every production script of the four
  folders, each changed line classified: an import of the seam, a seam call that replaces a removed
  `execFileSync('git'`/`spawnSync('git'` line with the same arguments and options, the seam block
  and its copies, `runViewCommand`'s git branch; any other changed line is listed as a defect.
- Each selective gate part is its own row: `node scripts/test-suite.mjs --own-files --direct` at a
  phase gate and `node scripts/test-suite.mjs --own-files` at the evidence gate, each with its
  `selected` lines (after the `tier: direct` line for the first) and its `suite:` line, and the same
  for each part run with `DEVKIT_SUITE_GIT=real` (`CLAUDE.md`, Working rules;
  `openspec/config.yaml`, the `Gates:` line).

### D-13 The map and the documents

- `scripts/test-map.json`, in the commit of each file it covers: `scripts/git-fake.mjs` and
  `scripts/git-fake-preload.mjs` as `shared` helpers (every test that imports them through the
  fixtures runs, the slow ones linked directly); `git-fake.test.mjs` linked from both and from
  `scripts/test-suite.mjs`; `git-seam.test.mjs` linked in `files` from
  `plugins/openspec/hooks/guard.mjs`, from every production script the scan reads (the map's
  `scanners` rule, S8, covers only test files and fixtures modules under `plugins/`, not product
  files), and from `plugins/core/skills/review-change/scripts/git-seam.mjs`, a new key that also lists
  `review-round.test.mjs`. The merge of `1ec70d1e` kept both sides of the map: `files` of
  `plugins/openspec/hooks/status-line.mjs` lists `git-seam.test.mjs`, `roadmap-named.test.mjs` and
  `status-line.test.mjs`, and `roadmap-named.test.mjs` stays in `slow` and in the `files` lists of the
  hooks and fixtures modules it reads, in no `direct` entry, as main has it. The merge of `f334fca0` added the production script
`plugins/openspec/hooks/archive-links.mjs`, whose `files` entry (`archive-links.test.mjs`,
`deliver-check-archive-summary.test.mjs`) M-1 refused until it listed `git-seam.test.mjs` too, as
every production script the scan reads does; its `direct` entry stays `archive-links.test.mjs`, as
main has it. `git-seam.test.mjs` also joins `scanners` (it reads every test file and
  fixtures module under `plugins/` that turns the fake on, C-11), so a phase gate on a conversion
  commit selects it through S8. In `direct` it joins the entries of `guard.mjs` (the seam's host) and
  `machine-probe.mjs` (its inline copy), after `files` lists it for both keys (M8); the other scripts'
  `direct` entries stay as they are, so a phase gate on another script runs the scan only when the
  script's change set holds `git-seam.test.mjs` itself, and the evidence gate's full `--own-files`
  always does through `files`. `git-fake.test.mjs` reads no other test file and joins neither
  `scanners` nor any `direct` entry (no `direct` key exists for `scripts/`). The three pins of the map in
  `test-suite.test.mjs` change in the same commit (D-11).
- `CONTRIBUTING.md`, beside the suite's paragraph (line 42) and the selective paragraph (line 44):
  the fake by default, the switch and where it is set, the real layer and `realGit(t)`, what a refusal
  means and how a form is added, the three exceptions, and the real-git command,
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` (the train's and CI's push run).
  `docs/openspec-flow.md` has no CI paragraph of its own; its one sentence on this repository's suite
  and gates is in line 347 ("In this repository a change's phase gates run ... (ADR 0037)"), which
  states the three times (about 7 minutes for the direct tier, about 17 for the full `--own-files`,
  about 12 for the whole suite on an idle 14-core machine). That sentence gains that the train and
  `main` run the whole suite on real git, and its three times become task 4.7's figures. Task 4.4
  greps the suite for each sentence it rewrites and lists the pins in the commit message (no test
  pins line 347's times at `51ae6d1a`).
- The AC-8 pin on `CONTRIBUTING.md`: `suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the
  measured time` (`test-suite.test.mjs` line 551) requires, in the paragraph after the command block,
  the form `about <n> minutes on an idle <n>-core machine; <m:ss> observed on <sha>` (`MEASURED_AT`,
  line 549), and refuses, in both documents, the old figures `13 to 21 minutes`, `about 13 minutes`
  and `about 10 minutes` (`OLD_FIGURES`, line 547). If task 4.7's whole run on the fake rounds to 10
  minutes, task 4.8 writes it in that form and, in the same commit, drops `about 10 minutes` from
  `OLD_FIGURES` (invariant: the documents hold no stale figure, and 10 minutes is the measured one
  again; layer: the documents; suite: `test-suite.test.mjs`); the unedited `CLAUDE.md` holds no
  `about 10 minutes`, so the test still passes on it.
- **`CLAUDE.md` is not edited.** It is the owner's file (the coordinator's condition on the owner's
  delegation, 2026-11-28); the plan still cites its existing rules. No test this change adds or
  changes reads `CLAUDE.md`, and the two tests of `test-suite.test.mjs` that read it pass on the
  unedited file: `suite-speed AC-8` checks the form `about <n> minutes on an idle <n>-core machine`
  of the whole-suite row (`MEASURED`, line 548), which line 33 holds ("about 12 minutes on an idle
  14-core machine, as measured"), and
  `selective-tests-by-map-2 AC-5 T-30 CLAUDE.md has the selective row after the whole one, ...`
  (line 1634 at `1ec70d1e` and at `f334fca0`) checks the order of the Commands rows and the map rule, which this change does not
  move. The `CONTRIBUTING.md` half of the AC-8 test is the one task 4.8's figure must keep passing.
- **The owner's items in `proof/claude-md-stale.txt`.** No `retro.md` is written before the retro
  stage. Task 4.10 writes `openspec/changes/git-seam-tests/proof/claude-md-stale.txt`, read after
  the last merge of the base and after task 4.7: one entry per `CLAUDE.md` line the change makes
  stale, each holding the line quoted verbatim as it stands (found by `grep -F` in `CLAUDE.md`), the
  replacement text proposed, and the figure of `proof/times.txt` the replacement states, named by its
  line there. At least, as `CLAUDE.md` reads at `51ae6d1a`: line 33, the Commands row of the whole
  suite (its `about 12 minutes on an idle 14-core machine, as measured` becomes 4.7's figure on the
  fake, and its `the train and main run it` gains `on real git`); line 34, the Commands row of
  `--own-files` (its `about 17 minutes for a change on change-loop.mjs beside another gate` becomes
  4.7's full-gate figure on the fake); line 35, the Commands row of `--own-files --direct` (its
  `about 7 minutes ...` becomes 4.7's direct-tier figure on the fake); line 53, the working rule on the
  selective gate parts, which gains that a part run with `DEVKIT_SUITE_GIT=real` is its own `pass` row
  too; a proposed new Commands row
  `The suite on real git (the train's and CI's push run)` | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs`,
  marked as an addition with no quoted line; and any other line a grep of `CLAUDE.md` for `minutes`,
  `test-suite.mjs`, `git` and `--own-files` shows to contradict the change. Each entry quotes the line
  as it stands after the last merge of the base, which may differ from the text above. The retro stage, when it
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
  fixtures and test files of D-8; `status-line.test.mjs` and `test-suite.test.mjs` (D-3, D-11: the
  T-30 train line and the map's three pins);
  `openspec/config.yaml`; `.github/workflows/ci.yml`; `CONTRIBUTING.md`;
  `docs/openspec-flow.md`; `proof/classification.txt` (appended). Not modified: `CLAUDE.md` (D-13).
- Delete: none.

**Estimate**: optimistic 110 h, likely 160 h, pessimistic 240 h (the fake's forms and the batch-2
conversions carry the spread).

| Component | Hours | Type | Risk |
|---|---|---|---|
| 1.1 base merge and path re-check (done: merge `51ae6d1a`, this re-check; again at the merges of `1ec70d1e` and `f334fca0`) | 4 | Integration | HIGH |
| Seam block, copies, call sites (D-1 to D-3) | 10 | Core | MEDIUM |
| Seam check and its tests (D-4, S/C/H tests) | 9 | Testing | MEDIUM |
| The fake's model and table (D-5) | 34 | Core | HIGH |
| Child processes, preload, state (D-6) | 9 | Core | MEDIUM |
| Switch in the runner and its tests (D-6, W tests) | 4 | Core | LOW |
| Fake tests (F, P) | 12 | Testing | MEDIUM |
| Batch 0, the fixtures | 6 | Migration | MEDIUM |
| Batch 1, facts-only files (25 with `roadmap-named.test.mjs`) | 24 | Migration | MEDIUM |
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
- A later merge of the base moves the files, helpers and runner code this plan names again (MEDIUM ×
  MEDIUM; `fast-suite`'s merge did, and task 1.1 re-checked every name): the `Base renames` rule of
  `openspec/config.yaml`; the plan files are edited in the merge's commit; batch lists and D-7 follow
  the names.
- The saving falls short of the 86% target (MEDIUM × MEDIUM): the R-external tests on the simulated
  GitHub may weigh more than D-9's estimate; the figure is reported as measured against the derived
  target and sent to the coordinator; no test is loosened. A later change can recover that share by
  routing the fake `gh`'s git through the fake (outside this plan).
- The repository template moves from import to the first `gitRepo()` call (LOW × MEDIUM): its folder
  is still made at module level, so the helper keeps it; X-3 and X-4 prove no import call and the same
  repositories in both modes, and the whole suite under the switch proves real mode unchanged.
- A routed call changes an output or an error (LOW × HIGH): the default calls the same function with
  the same arguments and options object (S-1, S-2); the whole suite under the switch (AC-10) and
  `proof/hook-diff.txt`.
- The scan's rules flag a line that is no spawn, or miss one (MEDIUM × LOW): the non-literal table
  with reasons, one test per rule (C-2 to C-12), and the first scan's output in `proof/seam-scan.txt`.
- A consumer reaches the fake (LOW × HIGH): the fake is in `scripts/`, which no pack ships; C-9 and H-1.
- `merge-setup.mjs` and `project-settings.mjs` now load `guard.mjs` (LOW × LOW): `guard.mjs` does no
  work at import, and every caller of `merge-setup.mjs` already loads it through `deliver-check.mjs`.

**Assumptions** (where the plan breaks if reality differs):
- A suite file runs its tests one at a time: no suite file passes a `concurrency` option to `test`
  (searched at `51ae6d1a`, in `roadmap-named.test.mjs` at the merge of `1ec70d1e`, and in the test
  files the merge of `f334fca0` added or changed; the hits in `test-suite.test.mjs` are the runner's flag and the one in
  `loop-templates.test.mjs` a YAML key). If one does, the
  per-file fake needs a lock per test.
- Node 22 (CI's `check` job, `ci.yml` line 13) takes `--import` inside `NODE_OPTIONS`.
- The CI download set is the three files of the template (lines 21 to 23 of `devkit-reviews.yml`).
- Packs install apart (the `test-tmp.mjs` copies, ADR 0026 decision 4).
- The costs of D-9 hold suite-wide as in the sample (`proof/classification.txt`), less the
  R-external share D-9 estimates; task 4.6 measures every file.
- `fast-suite` is on the base as merged at `3fd7c900` (task 1.1, done); its record is ADR 0037. The
  base is now `f334fca0` (train 31); `1ec70d1e` (train 30) brought ADR 0039
  (`docs/adr/0039-multi-roadmaps.md`) and `f334fca0` ADR 0040
  (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), neither a decision this plan rests on.

**Dependencies**: `fast-suite` on `origin/main` (merged, task 1.1); `ADR 0041`, decisions
1 to 6; ADR 0026 decisions 1, 4 and 5; ADR 0036 decisions 4 to 6; ADR 0037 decisions 3 to 5 (the
documents' figures and the direct tier of the phase gates; the record `fast-suite` drafted as
`ADR [fast-suite]`); ADR 0022 decision 7; ADR 0034 decision 3 (the unnumbered record).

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
