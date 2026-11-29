<!-- devkit-stage tasks result=passed attempt=1 commit=a1615ef6335b012ce12028842e5122ab8a8ae083 -->
# Tasks

Change: `git-seam-tests` · Date: 2026-11-28 · Owner: Kaue (chacal88) · Base: `origin/main` at
`f334fca0` (train 31), merged after task 4.5; before it `1ec70d1e` (train 30), merged after task 4.5
too; earlier `3fd7c900` (train 28, `fast-suite` in it),
merged at `51ae6d1a` (task 1.1) · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `decisions.md`, `release.md`, `specs/test-suite/spec.md`)

Every name, rule, form, message and test is in `design.md`: D-1 the seam, D-2 the copies and the
exceptions, D-3 the call sites and the pinned sources, D-4 the seam check, D-5 the fake, D-6 turning
it on, the switch and child processes, D-7 the real layer, D-8 the batches and each file's
invariant, D-9 the targets, D-10 where the switch is set, D-11 the tests, D-12 the proofs, D-13 the
map and the documents. The implementer copies them and makes no design choice; a case the design
does not settle stops the task and goes to the coordinator.

**`fast-suite` is merged.** This file names the files, lines and helpers of the tree at `51ae6d1a`,
re-checked by task 1.1 against the merge (`openspec/config.yaml`, `Base renames`; `CLAUDE.md`,
Working rules). The merged `Gates:` line of `openspec/config.yaml` names
`node scripts/test-suite.mjs --own-files --direct` for every phase gate but the last, so the gates
of phases 1 to 3 below run it; the last phase's gate, the evidence gate (4.9), keeps the full
`--own-files`.

**`1ec70d1e` is merged.** The merge moved the line numbers of the hooks' git sites, brought
`roadmap-named.test.mjs` (converted in batch 1, its three `AC-12 the train check ...` tests on real
git, `design.md` D-7, D-8) and moved `ciIn` and `reviewsCli` into `delivery-train-fixtures.mjs`; the
tasks below that are done keep the lines of the tree they ran on.

**`f334fca0` is merged** (`design.md`, "Re-checked after the merge of `f334fca0`"). The merge added
one git spawn site, `release-merge.mjs` line 636 (the `git grep` of the change's own folder), routed
through `spawnGit` in the merge's commit as task 1.4 routed the others; the hook script
`archive-links.mjs`, linked to `git-seam.test.mjs` in `files` of `scripts/test-map.json` in the same
commit (M-1), and its test `archive-links.test.mjs`, which calls no git (72 test files); and tests
on real git in `release-note.test.mjs`, `delivery-train-boarding.test.mjs` and
`roadmap-named.test.mjs`, marked `realGit(t)` in the merge's commit (`design.md` D-7, rules
R-release, R-train and the new R-unreadable). The tasks below that are done keep the lines of the
tree they ran on. The proofs still to run (4.6, 4.7 and the evidence gate 4.9) take `e1a8a7b7` as
the base: main's archive commit after `f334fca0`, which changes only files under `openspec/`.

The record is `docs/adr/0041-git-seam-tests.md`, cited `ADR 0041`: it was numbered by hand before the train (0041, the number the coordinator assigned on 2026-11-29: git-seam-tests 0041, coordination-panels 0042, compozy-driver-gaps 0043, helper-conductor 0044; 0040 is the last on `main`; the record `docs/adr/0041-helper-conductor.md` on `origin/helper-conductor` is renumbered to 0044 by that change when it merges this branch, it lands last, and this change renumbers nothing of it), because the train's CI refuses a train commit that touches a change folder, so the join cannot rewrite the citations inside this one. No task
renumbers it, renames it, edits its decisions or edits `decisions.md`. The release follows the note rule: `release.md`
states it, and no task bumps a version, edits a `CHANGELOG.md` line or a CI pin line, or numbers any
other ADR; the delivery writes them at the merge.

Work only in this change's worktree, on its branch. Test first in every task that adds a test: write
it, see it fail on the code before the task, then make it pass. Before a test is changed, the commit
message names its invariant, the layer that owns it and the suite it lives in (D-3, D-8, D-11 give
the three). A task that adds or moves a script or a test under the suite's folders edits
`scripts/test-map.json` in the same commit (D-13). Leave no scratch file in the tree (scratch lives
under `/var/tmp/devkit-git-seam/`), and end every task with `git status --short`. A whole run or a
gate pair runs under the lock of D-12, as a background command of the tool.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `classification-recorded` | 4.6 (the per-file table of every suite file; the seven-file sample is already in `proof/classification.txt`) |
| AC-2 | `one-shared-seam` | 1.2, 1.3, 1.4, 1.5, 1.6 |
| AC-3 | `fake-by-default` | 2.1, 2.2, 3.1, 3.2, 3.3, 4.6 |
| AC-4 | `real-git-switch` | 2.2, 2.4, 3.4, 4.1, 4.2, 4.9 |
| AC-5 | `fake-refuses-unknown` | 2.1, 2.2, 2.3 |
| AC-6 | `child-processes-too` | 2.3, 3.1, 3.2, 3.3 |
| AC-7 | `real-layer-stays-real` | 3.2, 3.3, 4.6 |
| AC-8 | `time-targets-measured` | 4.7, 4.8 |
| AC-9 | `names-unchanged` | 4.7 |
| AC-10 | `no-hook-behaviour-change` | 1.4, 4.5, 4.9 |

## 1. The seam and its check (phase 1; no test is converted)

- [x] 1.1 Conductor: once `fast-suite` is on `origin/main`, merge `origin/main` into this branch and
  re-check every path, test name, line number and helper this plan names (`design.md` D-3, D-7, D-8,
  D-11, D-13; `proposal.md` Impact; this file), the split names of the test files and `gitRepo()`'s
  template among them. Edit the three files in the same commit for each one the merge moved, split
  or renamed, and the gate rows for the merged `Gates:` line. Check: `git log -1 --format=%s` names
  the merge; `grep` of each path this file names finds it on disk (the list and its result in the
  commit message); `openspec validate git-seam-tests --type change --strict` passes.
- [x] 1.2 The seam block in `plugins/openspec/hooks/guard.mjs` (D-1): the two marker lines,
  `spawnGit`, `execGit`, `useGit`, the runner symbol, `spawnSync` added to the guard's
  `node:child_process` import. New `plugins/openspec/hooks/git-seam.test.mjs` with S-1 to S-4 (D-11),
  in `scripts/test-map.json` (D-13): linked in `files` from `plugins/openspec/hooks/guard.mjs`, added
  to `direct` of `guard.mjs` and to `scanners`; in the same commit the map's two pins of
  `test-suite.test.mjs` (D-11: the `scanners` list of the test at line 1968, the `guard.mjs` entry of
  `DIRECT_ENTRIES` of the test at line 2140; 1970 and 2142 at `1ec70d1e`, 1970 and 2143 at `f334fca0`), invariant, layer and suite in the commit message.
  Check: `node scripts/test-suite.mjs plugins/openspec/hooks/git-seam.test.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes (the lone-guard test and the map's pins).
- [x] 1.3 The copies (D-2): the block inline in `plugins/openspec/hooks/machine-probe.mjs` (its
  import gains `execFileSync`, its `gitIn` calls `spawnGit`); new
  `plugins/core/skills/review-change/scripts/git-seam.mjs`; `review-round.mjs` lines 195 and 216 call
  `execGit` from it; the map key of D-13 for the new module, and `git-seam.test.mjs` in `files` and
  `direct` of `machine-probe.mjs` with the `machine-probe.mjs` entry of `DIRECT_ENTRIES` in
  `test-suite.test.mjs` (D-11). Check:
  `node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes (the second file holds the machine-probe tests, the map's `direct` entry of
  `machine-probe.mjs`).
- [x] 1.4 Route every call site of D-3 through the seam with its arguments and options unchanged, the
  imports of D-1 included, `deliver-check.mjs`'s two local arrows at lines 2836 and 2851 among them (2904 and 2919 at
  `f334fca0`, whose merge also brought `release-merge.mjs`'s line 636, routed in the merge's commit)
  (`change-loop.mjs`, `conduct-check.mjs`, `deliver-check.mjs`,
  `flow-check.mjs`, `guard.mjs`, `merge-setup.mjs`, `project-loop.mjs`, `release-merge.mjs`,
  `roadmap-loop.mjs`, `run-file.mjs`, `status-line.mjs`, `train-loop.mjs`,
  `skills/devkit/scripts/changes-under-way.mjs`, `github-setup.mjs`, `project-settings.mjs`). Edit the
  one pinned source test D-3 names, `status-line.test.mjs`'s subtest
  `every spawned program is node, git or the injected state command`, with the invariant, layer and
  suite of D-3's row in the commit message. Check: `node scripts/test-suite.mjs --own-files` passes
  (the hooks' own tests on real git: no output, exit code or side effect changed, AC-10).
- [x] 1.5 The seam check (D-4) in `git-seam.test.mjs`: the scan, its three rules, the non-literal
  table with reasons, the copy comparison, the exception table of D-2 with reasons, the reads and
  imports of the first assumption, and the scan of fake-enabled test files; tests C-1 to C-12 and
  H-1 (D-11). Write `openspec/changes/git-seam-tests/proof/seam-scan.txt`: the scan's command, the
  head, every non-literal call and every exception with its reason, and "no git spawn outside the
  seam". A hit the table lacks goes into it with its reason in this commit. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/git-seam.test.mjs` passes, and C-2 to C-12 each
  fail when their guard is removed (C-2 to C-11 seen before the guard is written). C-12 (D-11), added after
  train 32 failed C-1 on its head, holds the marker match on a renumbered ADR citation; it was seen
  red before the match accepted the number.
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green;
  AC-2, AC-10 (phase 1 part).

## 2. The fake, the switch and child processes (phase 2; no test file turns the fake on)

- [x] 2.1 `scripts/git-fake.mjs`'s repositories, the table, the refusals, the process shape and the
  on-disk folder of D-5. New `plugins/openspec/hooks/git-fake.test.mjs` with F-1 to F-10 (D-11); the
  map entries of D-13 for `scripts/git-fake.mjs` and the new test. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/git-fake.test.mjs` passes, and
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/git-fake.test.mjs` passes
  (F-1's differential cases on both sides).
- [x] 2.2 `suiteGitMode`, `fakeGitFile()` with its `beforeEach`/`afterEach` refusal check,
  `realGit(t)` and `fakeGitActive()` (D-6); tests W-1, W-4, W-5, X-1 and F-6 (the refusal a caught
  error hides). Check: the two commands of 2.1 pass.
- [x] 2.3 Child processes and copies (D-6): `spawnNodeSync`, `spawnNode`, `fakeGitEnv`, `afterChild`,
  the state file, `scripts/git-fake-preload.mjs`, the read-back and its refusal of two writers, and
  `copyRepo`; its map entry (D-13); tests P-1 to P-6 and X-2. Check: the two commands of 2.1 pass.
- [x] 2.4 The runner (D-6): `scripts/test-suite.mjs` refuses a bad `DEVKIT_SUITE_GIT` (exit 2, then the
  usage line of line 41) and runs every file with `DEVKIT_SUITE_GIT=real` when `--own-files`, with or
  without `--direct`, picks the whole suite for a train branch, through `runFile`'s env (line 449);
  tests W-2 and W-3; the map links `git-fake.test.mjs` from `scripts/test-suite.mjs`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/git-fake.test.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes.
- [x] 2.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green;
  AC-3 (the fake), AC-4 (the runner), AC-5, AC-6 (phase 2 part).

## 3. The conversions (phase 3, by the batches of D-8)

- [x] 3.1 Batch 0, the twelve fixtures modules of D-8 row 0 (`test-fixtures.mjs`,
  `change-loop-fixtures.mjs`, `change-loop-remote-fixtures.mjs`, `conduct-check-fixtures.mjs`,
  `deliver-check-archive-fixtures.mjs`, `deliver-check-fixtures.mjs`, `delivery-models-fixtures.mjs`,
  `delivery-train-fixtures.mjs` (its `ciIn`, moved there by the merge of `1ec70d1e`, starts its Node
  child through `spawnNodeSync`), `project-loop-fixtures.mjs`, `roadmap-loop-fixtures.mjs`,
  `roadmap-loop-upfront-fixtures.mjs`, `stage-models-fixtures.mjs`): git through the seam (`gitq` of
  `project-loop-fixtures.mjs` included, and `project-loop-start.test.mjs` line 37), the Node children
  D-8 lists through the wrappers, `perform` and `runStep` dispatched, `gitRepo()`'s template and
  `version-pin.test.mjs`'s `variant()` as D-6 "The fixtures in fake mode" states; `SIM_GH`,
  `ancestorOf` and `gitShim` unchanged, in the scan's table of real-git sites (D-4); no test file
  turns the fake on yet. Tests X-3 and X-4 in `git-fake.test.mjs`. The commit message names row 0's
  invariant and the `cpSync(`/`copyFileSync(` hits of the grep D-6 asks. Check:
  `node scripts/test-suite.mjs --own-files --direct` passes (on real git, the suite as before),
  `node scripts/test-suite.mjs plugins/openspec/hooks/git-fake.test.mjs` passes, and the C-11 scan
  passes for the fixtures.
- [x] 3.2 Batch 1 (D-8 rows 1; `roadmap-named.test.mjs`, which the merge of `1ec70d1e` brought, is
  converted in that merge), one commit per file: `fakeGitFile()`, the D-7 marks with
  `realGit(t)`, git through the fixtures' `git()`, Node children through the wrappers, names and
  assertions unchanged; repository copies through `copyRepo`; every test of the file under D-7's
  R-external row (it builds `simGitHub()`, `scenario()`, `archiving()`, `project()` or `gitShim()`)
  marked with `realGit(t)` and named in the commit message; the commit message names the row's
  invariant, the hook module as its layer and the file as its suite. A test that needs real git under a D-7 rule and is not in the table is
  added to D-7's table in the same commit; a form the fake lacks is added to `scripts/git-fake.mjs`
  with its F-1 case in the same commit. Check, per file:
  `node scripts/test-suite.mjs <file>` and `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`
  pass, and C-11 passes.
- [x] 3.3 Batch 2 (D-8 rows 2), the same way, with the remote and merge forms of D-5 each added with
  its F-1 case when the first file needs it. The D-7 rows batch 2 found (each test marked with
  `realGit(t)` and named in its file's commit message) land in one `design.md` edit after the batch,
  each row saying "added by task 3.3". Check, per file: the two commands of 3.2 pass, and C-11
  passes.
- [x] 3.4 Gate: `node scripts/test-suite.mjs --own-files --direct && DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
  green; AC-3, AC-4, AC-6, AC-7 (phase 3 part).

## 4. CI, the train, the documents and the proof (phase 4)

- [x] 4.1 The train's command of D-10 in `openspec/config.yaml`; the expected train line of
  `test-suite.test.mjs`'s
  `selective-tests-by-map-2 AC-5 T-30 the config names the selective command as the test command and the gate, and the train keeps the whole command`
  becomes D-10's (invariant, layer and suite of D-11 in the commit message); test W-6. Before the
  edit, grep every suite file for `node scripts/test-suite.mjs && python3 scripts/check.py` and for
  `DEVKIT_SUITE_GIT`, and list the hits in the commit message (D-11). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/git-fake.test.mjs`
  passes.
- [x] 4.2 The `env:` of the `Test suite` step of `.github/workflows/ci.yml` (D-10), its command line
  unchanged; test W-7. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs plugins/openspec/hooks/git-fake.test.mjs`
  passes (the two `ci.yml` pins of `test-tmp.test.mjs` unchanged).
- [x] 4.3 `scripts/test-map.json` holds every entry of D-13 (`files`, `shared`, `scanners` and the two
  `direct` entries). Check: `node scripts/test-suite.mjs --own-files` prints no `refused:` line and
  its `selected` lines name `git-seam.test.mjs` and `git-fake.test.mjs`, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` passes (the map's three pins of D-11, the `KEPT_HUB_READERS` lists of `change-loop.mjs` and `deliver-check.mjs` among them).
- [x] 4.4 The documents of D-13 (`CONTRIBUTING.md` lines 42 and 44, with the real-git command, and
  `docs/openspec-flow.md` line 347), their time figures left for 4.8; `CLAUDE.md` is not edited. Before each
  edit, grep every suite file for the sentence or row it rewrites and list the pins in the commit
  message; a pinned text changes only with its test, in the same commit. Check:
  `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` passes, and
  `git diff --quiet <base> -- CLAUDE.md` exits 0.
- [x] 4.5 `openspec/changes/git-seam-tests/proof/hook-diff.txt` (D-12, AC-10): every changed line of
  the production scripts of the four folders against the base, classified; no line outside the
  classes. Check: the file ends `defects: 0`. Its record was taken on `3fd7c900`; after the merge of
  `1ec70d1e` the proof is redone on the new base (`git diff 1ec70d1e..HEAD`), and again on the base
  of any later merge: after the merge of `f334fca0`, `git diff f334fca0..HEAD` (the production
  scripts of `e1a8a7b7` are those of `f334fca0`).
- [x] 4.6 Conductor: after the last merge of the base, the counts of D-12 on the base copy (`e1a8a7b7`, D-12) and on the
  head with the switch unset, six parallel lists, never while another suite runs: append the per-file
  table of every suite file to `proof/classification.txt` (AC-1) and write `proof/fake-count.txt`
  (AC-3, AC-7): the head's real calls by test beside their D-7 rule. Check: `proof/fake-count.txt`
  ends `tests with real calls and no D-7 rule: 0`.
- [x] 4.7 Conductor: under one lock (D-12), the base copy's whole suite (`e1a8a7b7`), the head's whole suite under
  the switch and on the fake, each with `--reporter=tap`, then the gate pair in both tiers
  (`--own-files --direct` and `--own-files`), each on the fake and under the switch, one run at a
  time (D-12): `proof/times.txt` (each figure against D-9's targets, as measured; it states that D-9's converted
  share is an estimate from the pre-4.6 sample, which these figures replace) and
  `proof/same-tests.txt` (AC-9, both diffs empty). Before the runs, ask the coordinator to hold
  merges of `main` for their length. Check: both whole runs on the head end `0 fail`, and
  `proof/same-tests.txt` says both diffs are empty.
- [x] 4.8 The suite and gate times `CONTRIBUTING.md` (lines 42 and 44: the whole run in the
  `about <n> minutes on an idle <n>-core machine; <m:ss> observed on <sha>` form, the direct tier and
  the full `--own-files`) and `docs/openspec-flow.md` (line 347, the same three) state become 4.7's
  figures on the fake, with the real-git whole run beside them; if the whole run rounds to 10
  minutes, `OLD_FIGURES` of `test-suite.test.mjs` drops `about 10 minutes` in the same commit (D-13);
  `CLAUDE.md` is not edited; grep the suite for each sentence first, as in 4.4. Check:
  `python3 scripts/check.py` passes, each figure in the two documents is one of `proof/times.txt`,
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` passes (the AC-8 and T-30
  tests that read `CLAUDE.md` unchanged, D-13) and `git diff --quiet <base> -- CLAUDE.md` exits 0.
- [x] 4.9 Gate: `node scripts/test-suite.mjs --own-files && DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate git-seam-tests --type change --strict`
  green, and the two new test files pass with `GITHUB_HEAD_REF=git-seam-tests GITHUB_BASE_REF=main`
  set as CI sets them; AC-4, AC-8, AC-9, AC-10 (with 4.7's whole runs).
- [x] 4.10 Conductor: after 4.7 and the last merge of the base, write
  `openspec/changes/git-seam-tests/proof/claude-md-stale.txt` as D-13 states: one entry per
  `CLAUDE.md` line the change makes stale (at `51ae6d1a`: line 33, the whole-suite row; line 34, the
  `--own-files` row; line 35, the `--own-files --direct` row; line 53, the rule on the selective gate
  parts; any other a grep of `CLAUDE.md` finds), the line quoted verbatim as it stands then, the replacement text proposed and its
  figure from `proof/times.txt`, plus the proposed real-git Commands row; no `retro.md` is written
  (the retro stage copies each entry into it as a `doc-update` proposal for the owner). Check: each
  quoted line is found by `grep -F` in `CLAUDE.md`, each figure is one of `proof/times.txt`,
  `git diff --quiet <base> -- CLAUDE.md` exits 0, and `python3 scripts/check.py` passes.

## Workflow follow-up

- The first train after the merge and the first push to `main` run the whole suite under the switch
  in CI (AC-4); a red run there goes to the coordinator with the train's bisection.
- Archive the change after the review bench approves and the pull request merges.
