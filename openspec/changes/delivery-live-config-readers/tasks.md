<!-- devkit-stage tasks result=passed attempt=1 commit=5ac986b3cdf6017cb68b9eecf1668367aa7bed84 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `delivery-live-config-readers` · Date: 2026-12-15 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-8). Plan base: `5ac986b3` on `main`
`0935ed3a` (train 151), which is also the local `origin/main`.

After the owner's plan approval, the plan files are not edited except for ticks. The plan files are
`proposal.md`, `tasks.md`, `release.md` and `.openspec.yaml`. Each task's box is ticked in this
`tasks.md` when the task is done, and the loop reads the ticks here. A tick does not make the approval
stale; any other edit of a plan file does (ADR 0052 decision 3). Result notes go to `evidence.md` and
`proof/`, never into this file.

Work only in this change's worktree, on its branch. Outside `openspec/changes/delivery-live-config-readers/`
the files edited are exactly these four:

- `plugins/openspec/hooks/test-map-documents.test.mjs` (H-1 to H-3);
- `scripts/test-map.json` (H-5);
- `openspec/config.yaml` (H-4);
- `plugins/openspec/hooks/guard.test.mjs` (H-6).

The mutations of tasks 1.5 and 2.9 edit the first and third files for a while and undo the edit. No
test file or script is added or moved, so no map key is added for one. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release
(`packs: []`). Each edit below is named by its file and its function, constant, key or test name,
never by a line number.

Who does what:

- The implementer (devkit-core:tdd-implementer) writes every edit, applies every mutation and undoes
  it. A mutation is made with the edit tool and undone with the edit tool, never with `git checkout`,
  `git reset` or `git stash`. After the undo, `git diff --stat` shows the same lines as before the
  mutation.
- The conducting session runs every test command; the tasks that run one start with `Conductor:`. It
  also makes the commit of task 2.12. The implementer runs no test file.

Test runs:

- Every run goes through `scripts/test-suite.mjs`, never a bare `node --test`, on the fake git (no
  `DEVKIT_SUITE_GIT`). It runs as a background command of the tool, never with a shell `&`. A run
  starts only after the session has told the coordinator `WAITING SLOT` and the coordinator has
  granted the slot, and never while `/var/tmp/devkit-suite/whole-suite.lock` exists. The session sends
  `SLOT FREE` after the phase's gate, or as soon as a gate goes red.
- A named run or a gate runs with the prefix `env TMPDIR=/var/tmp/d` (a short TMPDIR, so the nested
  run roots of `test-suite.test.mjs` stay under the socket limit, `scripts/test-suite.mjs#nestedTmpLimit`)
  and with `--concurrency=3` after the script name. A gate's `evidence.md` row copies the gate's
  literal command in its command column and names the prefix and the flag in its result column.
- A named run selects the new tests with `--test-name-pattern="^delivery-live-config-readers AC-"`,
  and the guard test with `--test-name-pattern="^conductor AC-22 live-check: every file"`, each
  followed by its one file.

Proof files go under `openspec/changes/delivery-live-config-readers/proof/`. Each one keeps the
command, `git rev-parse HEAD`, the 1-minute load (the first number of `sysctl -n vm.loadavg` on
macOS, `cut -d' ' -f1 /proc/loadavg` on Linux), and the extracted lines only. Those are the
`selected` lines, the line that starts with `suite:`, each failing test's name with its assertion
line, and the exit line (`# exit <n>`). No raw log goes there. Before any commit,
`grep -rn "/home/\|/Users/" openspec/changes/delivery-live-config-readers/proof/` prints nothing.
Scratch output lives in the session's scratchpad, never in the tree. End every task with
`git status --short`.

## The how

Each rule below is written in words with its test rows. It is never a code block, because the
implementer writes the code. A synthetic value in a test is a string, and `\t` is a tab in it.

**H-1 `liveWords(live)` and `liveProblems({ map, live })`** (`plugins/openspec/hooks/test-map-documents.test.mjs`,
new functions in a new block placed after the test `ship-change-skill-reader-map AC-1 skillHelpers on the
tree finds shipSkill of deliver-check-archive-fixtures.mjs`).

- `LIVE_KEYS` is a new constant: `['openspec/config.yaml', 'openspec/roadmap.md']`, in that order.
- `liveWords(live)` gives the set of the words of the command. The words are the parts of
  `String(live ?? '')` split on runs of whitespace, empty parts dropped. A `null`, `undefined` or
  empty command gives an empty set. This is the one parser of the command: T-3 uses it too.
- `liveProblems({ map, live })` gives a sorted list of strings, one per test file that a live key of
  `map.files` lists and whose exact path is not a word of `live`.
  - A key that is missing, or whose value is not an array, lists nothing. The on-tree test checks
    that both keys are non-empty arrays before it calls the helper.
  - A test listed under both keys gives one string that names both keys, in `LIVE_KEYS` order.
  - The string is `<test>: listed under <keys> of scripts/test-map.json, left out of
    devkit.delivery.live`. Here `<keys>` is `files["openspec/config.yaml"]`, or
    `files["openspec/roadmap.md"]`, or both joined by ` and `.
  - Words of `live` that are not listed (the runner, flags, other test files) are no problem.
  - A word only near a listed path is not that path: `./<path>`, `<path>.orig` or `x<path>`. The
    helper is stricter than the runner here on purpose, since an over-strict miss fails loudly and
    is never silent.
  - The helper is pure: it reads no file.

**H-2 The unit test T-1**, same block. Name: `delivery-live-config-readers AC-1 liveProblems names each
reader of the two live keys the command leaves out, once with every key that lists it, and nothing
for extra or near words`. Let `a`, `b` and `c` be `plugins/openspec/hooks/x-a.test.mjs`, `x-b.test.mjs`
and `x-c.test.mjs`, and `R` be `node scripts/test-suite.mjs`. The map is `{ files: { 'openspec/roadmap.md':
[c, b], 'openspec/config.yaml': [c, a] } }`: `a` under the config key only, `b` under the roadmap key
only, `c` under both, and each list unsorted. Each row is its own assertion with its own message:

| Row | `live` | Expected |
|---|---|---|
| u1 | `R b c` | the one string for `a` naming `files["openspec/config.yaml"]` |
| u2 | `R a c` | the one string for `b` naming `files["openspec/roadmap.md"]` |
| u3 | `R a b` | the one string for `c` naming `files["openspec/config.yaml"] and files["openspec/roadmap.md"]` |
| u4 | `R --concurrency=3 a\tb   c plugins/openspec/hooks/x-extra.test.mjs` | `[]` |
| u5 | `R ./a a.orig xa b c` | the one string for `a` |
| u6 | `null`, then `''` | the three strings for `a`, `b` and `c`, in that order |
| u7 | any, with `map` `{ files: {} }`, then `{ files: { 'openspec/config.yaml': 'x' } }` | `[]` |

**H-3 The two tests on the tree**, same block. They read the map with `readTestMap(REPO_ROOT)`, which
the file already imports, and the command with `readLiveSetting(REPO_ROOT)`, imported from
`./guard.mjs`. They write no other read form of a live document.

- T-2, name `delivery-live-config-readers AC-1 every test scripts/test-map.json lists under
  openspec/config.yaml or openspec/roadmap.md is in devkit.delivery.live`. It asserts:
  - the map reads without error, and both `LIVE_KEYS` are non-empty arrays of `map.files`;
  - `readLiveSetting` gives `problem` `null` and a non-null `command`;
  - `liveProblems({ map, live: command })` equals `[]`. The failure message is the strings joined by
    `; `, then `: add each to devkit.delivery.live of openspec/config.yaml`.
- T-3, name `delivery-live-config-readers AC-2 the nine files devkit.delivery.live ran before this
  change are still in it`. A new constant, `LIVE_KEPT`, holds the 9 paths of the **Before** command
  of H-4, in its order. The test asserts that the `LIVE_KEPT` entries missing from
  `liveWords(command)` equal `[]`. The failure message names the missing paths and says
  `devkit.delivery.live ran them before delivery-live-config-readers`.
- The file's header comment gains an `Invariant:` line for these tests: every test the two live keys
  list is in the command, and the 9 kept files stay in it. Its `Layer:` line gains "and the
  `devkit.delivery.live` command of openspec/config.yaml".

**H-4 The command** (`openspec/config.yaml`, key `devkit.delivery.live`). The one line is replaced by
one line, and the comment above it is kept. Every path is `plugins/openspec/hooks/<name>.test.mjs`.

- Before, 9 files: `change-loop-compozy`, `change-loop-declared-ends`,
  `change-loop-remote-state-budget`, `change-loop-remote-state-locate`, `change-loop-post-merge`,
  `delivery-models-archive`, `project-loop-documents`, `roadmap-loop-followups`,
  `roadmap-loop-upfront-board`.
- After, 21 files: those 9 in the same order, then `compozy-driver`, `deliver-check-archive-summary`,
  `git-fake`, `guard`, `release-note`, `release-tags`, `roadmap-board`, `specs-strict`,
  `stage-models-spend`, `test-map-documents`, `test-suite`, `train-head-gate`.

The new value, in double quotes as today, is:

```text
node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/delivery-models-archive.test.mjs plugins/openspec/hooks/project-loop-documents.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs plugins/openspec/hooks/compozy-driver.test.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs plugins/openspec/hooks/git-fake.test.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-tags.test.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/specs-strict.test.mjs plugins/openspec/hooks/stage-models-spend.test.mjs plugins/openspec/hooks/test-map-documents.test.mjs plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs
```

**H-5 The map** (`scripts/test-map.json`, `files["openspec/config.yaml"]`). One entry is added,
`plugins/openspec/hooks/test-map-documents.test.mjs`, between `stage-models-spend.test.mjs` and
`test-suite.test.mjs`, so the list stays sorted. The key then holds 19 tests. The two live keys'
union is then the 21 files of H-4.

The other pins of these keys hold as they are, because each asserts inclusion and none asserts
equality. They are the `readers['openspec/config.yaml']` array of `test-map-hub-links AC-1 AC-2 AC-3
AC-4 the repository's map links no slow test to a document, keeps the named documents' readers and
the hubs' dropped links out, and has no empty list` and `CONFIG_LIVE_READERS` of `fast-suite AC-8`,
both in `test-suite.test.mjs`, and the live-reader guard
`ship-change-skill-reader-map AC-2 AC-3 AC-4 live document keys` of `guard.test.mjs`. That guard
cannot see a read through `readLiveSetting` (a limit it states), so it neither asks for the entry nor
refuses it. `test-map-documents.test.mjs` is a fast test, so the hub-links rule against slow tests
under a document key is not touched.

**H-6 The guard test** (`plugins/openspec/hooks/guard.test.mjs`, test `conductor AC-22 live-check:
every file of this repository's delivery.live command exists and is mapped in scripts/test-map.json`).
Its invariant is "every file this repository's own `delivery.live` command runs exists and is a test
file of the suite's map". Its layer is `openspec/config.yaml` read by `guard.mjs#readLiveSetting`, and
its suite is `guard`. Today it builds `mapped` from `map.slow` alone, so H-4 turns it red on the 8
fast files it adds. The one line that builds `mapped` becomes the set of `map.slow` together with
every list of `map.files`. Nothing else in the test changes.

**H-7 Selection**, measured on the base with `selectTests` and `suiteFiles` of `scripts/test-suite.mjs`,
with H-5 applied to the map for phase 2.

- Phase 1, own files `test-map-documents.test.mjs` and the change folder: 7 files in both tiers.
  They are `git-seam`, `guard`, `specs-strict` (by the change folder), `test-map-documents`,
  `test-suite`, `test-tmp` and `unnumbered-adr-citations`.
- Phase 2, own files the four of the preamble and the change folder: 23 files in both tiers. They are
  the 19 of the config key, then `git-seam`, `test-tmp` and `unnumbered-adr-citations` (scanners), and
  `test-map-skills` (by `scripts/test-map.json`). The config key has no `direct` entry, so the direct
  tier takes its whole list.
- `--own-files` does not count an uncommitted path under `openspec/` as an own file
  (`CONTRIBUTING.md`). So `openspec/config.yaml` is committed (task 2.12) before the gate of phase 2.

**H-8 Estimate, risks, assumptions.** Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h. About
1.5 h of the likely figure is runs and slot waits.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1, H-2, T-1 (1.2) | 0.4 | Testing | LOW |
| phase 1 runs and mutations (1.4, 1.5) | 0.3 | Testing | LOW |
| H-3, T-2, T-3 (2.1) | 0.3 | Testing | LOW |
| H-4, H-5, H-6 edits (2.2, 2.5, 2.7) | 0.2 | Core | LOW |
| phase 2 red, green and mutations (2.4, 2.6, 2.8, 2.9) | 0.5 | Testing | LOW |
| greps, scope, commit, timing (2.10, 2.11, 2.12, 2.13) | 0.5 | Testing | MEDIUM |
| gates (1.6, 2.14) | 0.3 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| `test-suite.test.mjs` fails in the conductor's environment (a long macOS TMPDIR), so every `openspec/`-only merge turns red | MEDIUM × MEDIUM | task 2.13 runs the new command without the TMPDIR prefix, as `live-check` runs it. A red or a `nested run root:` line there is reported to the coordinator before the gate, and the plan is not widened silently |
| The longer `live-check` holds an `openspec/`-only merge longer | HIGH × LOW | AC-3 measures it beside the old command, and the PR body states both figures |
| A base merge brings a new reader under a live key, or moves `guard.test.mjs` | LOW × LOW | T-2 names the reader. The merge commit adds it to the command and edits `proposal.md` and this file (CLAUDE.md); the edits are placed by test name |
| The new entry makes every config edit select one more fast file | HIGH × LOW | it is the reader that guards the command, so a config edit must select it |
| The machine is loaded, or a train runs | MEDIUM × LOW | the slot and the run rules above; the time of AC-3 is read with its load line, never as an idle figure |

Assumptions:

- `readLiveSetting` gives the YAML value without its quotes (`guard.mjs#liveSetting`, pinned by
  `guard.test.mjs`).
- `roadmap-loop.mjs#liveCheck` runs that value through `test-run` with `DEVKIT_TEST_CONCURRENCY` set to
  the run file's cap, 4 by default (`docs/openspec-flow.md`).
- The suite runs on the fake git by default (ADR 0041).
- A change that edits only the repository's config, map and suite tests releases no pack (`packs: []`,
  as `ship-change-skill-reader-map` did).

Dependency: `ship-change-skill-reader-map`, archived on the base.

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | a reader listed only under `files["openspec/config.yaml"]` is left out, and is named | T-1 u1; mutation M-1 (2.9) on the tree |
| AC-1 | a reader listed only under `files["openspec/roadmap.md"]` is left out, and is named | T-1 u2; mutation M-2 (2.9) on the tree; M-6 (1.5) |
| AC-1 | a reader listed under both keys is left out, and is named once with both keys | T-1 u3; mutation M-3 (2.9) on the tree; M-6 (1.5) |
| AC-1 | every reader of the two keys is in the command on the tree | T-2 red on the base naming the 12 (2.4), T-2 green (2.8), the evidence gate (2.14) |
| AC-1 | other words of the command are no problem | T-1 u4 |
| AC-1 | a near word does not count as the reader | T-1 u5; mutation M-5 (1.5) |
| AC-1 | no command, or no key, gives the stated result | T-1 u6, u7 |
| AC-2 | the 9 files are still in the command | T-3 green (2.8), the evidence gate (2.14) |
| AC-2 | dropping one of the 9 fails a test that names it | mutation M-2 (2.9): T-3 red naming `change-loop-post-merge.test.mjs` |
| AC-3 | the command before and after | H-4 and `proposal.md`, What Changes; the PR body |
| AC-3 | its measured run time | task 2.13, `proof/live-time.txt`, its `evidence.md` row and the PR body |

T-1 asserts each of its rows with its own message, so one test serves the T-1 variants above.

## 1. The helper and its unit test (phase 1)

- [x] 1.1 Before any edit, `git grep -n "liveProblems\|liveWords\|LIVE_KEYS\|LIVE_KEPT\|delivery-live-config-readers AC-" -- plugins scripts` prints nothing, so the new names are free. Check: the grep exits 1 with no output.
- [x] 1.2 In `plugins/openspec/hooks/test-map-documents.test.mjs`, write `LIVE_KEYS`, `liveWords`, `liveProblems` (H-1) and T-1 (H-2), and nothing of H-3 yet (AC-1). Check: `node --check plugins/openspec/hooks/test-map-documents.test.mjs` exits 0, and `git diff --name-only` names only that file outside the change folder.
- [x] 1.3 Conductor: tell the coordinator `WAITING SLOT` and wait for the slot. Check: the slot is granted.
- [x] 1.4 Conductor: the named run of T-1, `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^delivery-live-config-readers AC-" plugins/openspec/hooks/test-map-documents.test.mjs`, saved as `proof/green-phase1.txt` (AC-1). Check: `# exit 0` and a `suite:` line with `1 pass, 0 fail`.
- [x] 1.5 Conductor: the mutations of phase 1, each applied by the implementer, run with the 1.4 command, and undone by the implementer. Each run is one section of `proof/mutations-phase1.txt`, headed with its edit (AC-1). M-5: in `liveProblems`, the word test becomes a substring test of the whole command; T-1 fails on u5. M-6: `LIVE_KEYS` loses `'openspec/roadmap.md'`; T-1 fails on u2. Each run is expected to fail; none is a gate. Check: each section shows the failing row's assertion message and `# exit 1`, and `git diff --stat` after the last undo equals the one after 1.2.
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1). Each part is its own `pass` row in `evidence.md`. The first part's `tier:` line, its `selected` lines (the 7 files of H-7), its `suite:` line and its exit line are saved as `proof/gate-phase1.txt`.

## 2. The command, the map entry and the tests on the tree (phase 2)

- [x] 2.1 In `plugins/openspec/hooks/test-map-documents.test.mjs`, write the `readLiveSetting` import, `LIVE_KEPT`, T-2 and T-3 and the header lines of H-3 (AC-1, AC-2). Check: `node --check plugins/openspec/hooks/test-map-documents.test.mjs` exits 0, and `git grep -nE "join\(REPO_ROOT, *['\"]openspec" -- plugins/openspec/hooks/test-map-documents.test.mjs` prints nothing (no new read form of H-3).
- [x] 2.2 Edit `scripts/test-map.json` as H-5 states (AC-1). Check: `git diff --numstat -- scripts/test-map.json` prints `1	0	scripts/test-map.json`, and `python3 -c "import json; f=json.load(open('scripts/test-map.json'))['files']; print(len(f['openspec/config.yaml']), len(set(f['openspec/config.yaml']) | set(f['openspec/roadmap.md'])))"` prints `19 21`.
- [x] 2.3 Conductor: tell the coordinator `WAITING SLOT` and wait for the slot. Check: the slot is granted.
- [x] 2.4 Conductor: the red half on the base command (AC-1, AC-2): the 1.4 command, saved as `proof/red-phase2.txt`. Its `evidence.md` row reads "pass: red on the base as the plan expects", with the measured numbers. Check: T-2 fails and its message names exactly the 12 added files of H-4, and T-3 and T-1 pass.
- [x] 2.5 Edit `openspec/config.yaml`, key `devkit.delivery.live`, as H-4 states (AC-1, AC-2). Check: `git diff --numstat -- openspec/config.yaml` prints `1	1	openspec/config.yaml`.
- [x] 2.6 Conductor: the guard test's red half (H-6): `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^conductor AC-22 live-check: every file" plugins/openspec/hooks/guard.test.mjs`, saved as `proof/red-phase2-guard.txt`, with the row text of 2.4. Check: the test fails with `every file of delivery.live is in scripts/test-map.json`, and its diff names exactly the 8 fast files of the proposal.
- [x] 2.7 Edit `plugins/openspec/hooks/guard.test.mjs` as H-6 states. Check: `git diff --numstat -- plugins/openspec/hooks/guard.test.mjs` prints `1	1	plugins/openspec/hooks/guard.test.mjs`.
- [x] 2.8 Conductor: the green half, saved as `proof/green-phase2.txt` (AC-1, AC-2): the 2.6 command, then `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-map-documents.test.mjs`, the whole file, so its older tests run beside T-1 to T-3. Check: both runs show `# exit 0`.
- [x] 2.9 Conductor: the mutations of phase 2, each applied by the implementer in the `devkit.delivery.live` line, run with the 1.4 command, and undone by the implementer. Each run is one section of `proof/mutations-phase2.txt`, headed with its edit (AC-1, AC-2). In M-1, `plugins/openspec/hooks/train-head-gate.test.mjs` is removed: T-2 names it with `files["openspec/config.yaml"]` and T-3 passes. In M-2, `plugins/openspec/hooks/change-loop-post-merge.test.mjs` is removed: T-2 names it with `files["openspec/roadmap.md"]` and T-3 names it. In M-3, `plugins/openspec/hooks/guard.test.mjs` is removed: T-2 names it with both keys and T-3 passes. Each run is expected to fail; none is a gate. Check: each section shows the expected messages and `# exit 1`, and `git diff --numstat -- openspec/config.yaml` after the last undo prints `1	1	openspec/config.yaml` again.
- [x] 2.10 The greps of the project's Existing tests rule, saved with their commands as `proof/greps.txt` (AC-1). (a) `git grep -lE "    live: |delivery\.live" -- '*.test.mjs'` names exactly `guard.test.mjs`, `roadmap-loop-conductor.test.mjs`, `train-head-gate.test.mjs` and `test-map-documents.test.mjs`, the last being this change's own T-2 and T-3. (b) `git grep -n "roadmap-loop-upfront-board.test.mjs plugins" -- . ':!openspec/changes'` names only `openspec/config.yaml`, so no test, doc or script pins the command's text. (c) `git grep -nE 'live.*\$/' -- '*.test.mjs'`, the anchored patterns (a regex ending in `$`) on a line that holds `live`, prints exactly one line, `delivery-models-archive.test.mjs` with `/^- Change: delivery-models$/m`. That regex matches `live` only inside "delivery" and pins no part of the command, and no line of this change's own new tests is among the hits. Check: the three results are as stated.
- [x] 2.11 The scope: `git diff --name-only origin/main` and `git status --short`, saved as `proof/scope.txt`. Check: outside `openspec/changes/delivery-live-config-readers/`, the paths are exactly the four of the preamble.
- [ ] 2.12 Conductor: commit the four files and the change folder with a conventional message (`test(openspec): ...`), after the home-path grep of the preamble prints nothing. When `origin/main` has moved past `0935ed3a` in the loop's own fetch, merge it first. A merge that brings a new reader under a live key gets it added to the command, and `proposal.md` and this file are edited in the same commit. Check: `git status --short` prints nothing outside `proof/`, and `git log -1 --name-only` names `openspec/config.yaml`.
- [ ] 2.13 Conductor: the run time (AC-3), inside the slot of 2.3, with no other suite run on the machine. Run (A) is the after command, read from the config and run as `live-check` runs it: `env DEVKIT_TEST_CONCURRENCY=4` followed by the value of H-4, with the session's own TMPDIR. Run (B) follows at once: the before command (the 9 files of H-4, in their order), with the same prefix. Both runs and their load lines are saved as `proof/live-time.txt`. When (A) is red, or prints a `nested run root:` line, the session reports it to the coordinator before the gate and runs (A) again with `env TMPDIR=/var/tmp/d` in front, saved in the same file. Check: (A) shows `suite: 21 files` and `# exit 0`, and (B) shows `suite: 9 files`. The seconds of each `suite:` line are the figures `evidence.md` and the PR body state.
- [ ] 2.14 Gate: `node scripts/test-suite.mjs --own-files` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1, AC-2, AC-3). This is the evidence gate. Each part is its own `pass` row in `evidence.md`. The first part's `selected` lines (the 23 files of H-7), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`. That file is made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md` from the proof files and the test table above. Each gate part
  is its own `pass` row, each red run's row reads as its task says, and the AC-3 row gives the two
  measured times with their load.
- The pull request body states the `devkit.delivery.live` command before (9 files) and after (21
  files), as H-4 lists them. It says that this changes what the conductor runs before an
  `openspec/`-only merge, and it gives both measured times. It also lists AC-1 to AC-3 with their
  proof and names the two edits beyond the request: the map entry (H-5) and the guard test (H-6).
  `release.md` (`packs: []`) is read by the delivery: no version, no `CHANGELOG.md` entry and no ADR
  number.
- The archive ticks the line `delivery-live-config-readers` of `openspec/roadmaps/suite.md`.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at
  the merge.
