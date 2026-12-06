<!-- devkit-stage tasks result=passed attempt=1 commit=none -->
# Tasks

Change: `delivery-train-test-split` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-8).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every cut and
every moved line is fixed below. No product script is edited (AC-5): the edited files are test files,
`delivery-train-fixtures.mjs` (H-3), `scripts/test-map.json`, `test-suite.test.mjs` and comment lines. No
test is renamed, removed or added, and no line inside a test block changes.

Every suite command runs as a background command of the tool (never with a shell `&`), on the fake git,
prefixed `env TMPDIR=/var/tmp/ds` and with `--concurrency=3` (except the recorded run of task 2.2); the load
is under 8 and no suite file runs while `/var/tmp/devkit-suite/whole-suite.lock` exists. Run files through
`node scripts/test-suite.mjs`, never a bare `node --test`. Proof files are saved as printed under
`openspec/changes/delivery-train-test-split/proof/`. End every task with `git status --short`.

## Plan approval

Approved on 2026-12-06 by the coordinator session, to which the owner delegated the plan approval. Its words:
`Plan approved by the coordinator (plan approval delegated by the owner), and you go first in the order`.
Condition: keep `delivery-train-fixtures.mjs` unedited if a helper can stay with the single part that uses it. A
helper shared by two parts was found (the cross-use check at the plan): the coordinator chose, on 2026-12-06, to move
the shared helpers into `delivery-train-fixtures.mjs`, keep the five parts and the 90 s limit, and have this change
run the two whole-suite runs of `CONTRIBUTING.md:56` itself (task 2.4).

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `parts-under-the-limit` | 1.1, 1.2, 1.3, 2.1 |
| AC-2 | `same-tests-per-file` | 1.1, 1.2, 1.3, 2.1 |
| AC-3 | `map-names-the-parts` | 1.4, 1.5, 2.3 |
| AC-4 | `none-past-180` | 2.2 |
| AC-5 | `no-behaviour-change` | 1.2, 1.3, 1.4, 2.1, 2.4 |

## The how

**H-1 The seconds the split rests on.** Each file was run alone at the plan base (`env TMPDIR=/var/tmp/ds
node scripts/test-suite.mjs plugins/openspec/hooks/<file>`, fake git, load 1.7 to 2.6): `delivery-train-after`
177.9 s (124 tests), `delivery-train-depart` 119.2 s (49), both green; logs in `proof/base-after.log` and
`proof/base-depart.log`. A test's section is the one whose heading line (a column-0 `// ---` or `// ===`
comment) precedes its `test(` line; the i-th duration of the log is the i-th top-level `test(`. Seconds per
section (heading line of the base: tests, seconds): after 27 P9 depart --update: 2, 4.3; 80 a red update: 10,
29.3; 283 command line: 3, 4.1; 334 taking a pull request off: 4, 2.5; 455 lock record: 4, 0.0; 509 documents:
4, 0.0; 606 devkit-reviews on a train: 7, 16.7; 827 release-at-merge: 2, 1.6; 895 citation allowlist: 16, 5.4;
1051 D-10: 21, 3.5; 1206 either-rewrite: 16, 2.5; 1388 the train's own folder: 21, 23.3; 1645 phase 5: 11, 27.8;
1831 phase 6 real run: 3, 56.6. depart 22 departure scenarios: 15, 33.9; 335 lock: 2, 1.6; 361 draft: 1, 2.8;
383 taken off: 5, 17.0; 508 failing tests kept: 3, 9.3; 578 limits: 5, 13.1; 645 report unchanged: 4, 9.3;
690 ends that commit nothing: 7, 13.6; 799 red base: 3, 8.5; 856 own runner: 1, 2.9; 888 review fixes: 3, 7.1.

**H-2 The cuts** (line numbers at the plan base; a cut falls on a heading line, taking the blank line and any
comment above the heading with the section below it; no section is cut between two tests, none passes 65 s):

| Part (file in `plugins/openspec/hooks/`) | Base lines | Tests | Alone |
|---|---|---|---|
| `delivery-train-after.test.mjs` (kept) | 27 to 826 | 34 of 124 | 56.9 s |
| `delivery-train-after-citations.test.mjs` | 827 to 1830 | 87 | 64.1 s |
| `delivery-train-after-real-run.test.mjs` | 1831 to the end | 3 | 56.6 s |
| `delivery-train-depart.test.mjs` (kept) | 22 to 507 | 23 of 49 | 55.3 s |
| `delivery-train-depart-failures.test.mjs` | 508 to the end | 26 | 63.7 s |

The test counts are by `^test(` lines at the base (34 + 87 + 3 = 124; 23 + 26 = 49); task 1.1 confirms them
before the cut. Phase 6 stays whole (one 56.6 s real run of three tests).

**H-3 Header, imports, helpers.** Each part keeps the original's header lines that stay true and gains a
line saying which part of the original it is and which sections it holds; the stale phrases of the kept
files' headers ("part 2 of 2", "the other part is delivery-train.test.mjs") are rewritten to the truth. Each
part imports only what it uses (the original's import block, trimmed). The top-level helpers and constants
between tests (`const`/`function` at column 0, such as `trainWorktree`, `PAIR_SUITE`, `taken`, `sessionOf`,
`ROW_SCRIPT`) go with the part whose tests use them; one that tests of two or more parts use is exported from
`delivery-train-fixtures.mjs` and imported by each (it exists: in `after` `X_FLAT`, `BASE_BREAKS`, `lastCommit`,
`openTrain`, `updateWith`, `repoFile`, `sliceOf`, `entryOf`, `handTrain`, `ciOf`, `trainLines`, `NOTED_TRAIN`,
`notedFiles`, `numberingTrain`, `refusedFor`; in `depart` `trainWorktree`, `sectionOf`, `CONFLICT_BASE`, `mainEdits`,
`taken`, `refsOf`, `recordFolder`; a one-line `here` is defined in each part that needs it; the cross-use check
is re-run on the result and saved as `proof/cross-use.txt`, empty). The
fake git is turned on at the top of each part as the originals do (`fakeGitFile()` in the after parts).

**H-4 The test map** (`scripts/test-map.json`; lists stay sorted in byte order, as now):

- `slow`: the two originals out, the five parts in (the two kept names stay).
- `files`: in each of the 22 lists that name `delivery-train-after.test.mjs` and the 23 that name
  `delivery-train-depart.test.mjs`, the original is replaced by all of its parts, so every key selects the same
  tests as before, as parts. The `direct` entry of `plugins/openspec/hooks/train-loop.mjs` likewise.
- `delivery-train-fixtures.mjs` already has a key; it lists the five parts.
- `node scripts/test-suite.mjs --own-files` refuses a map that misses a file: that is the check (AC-3).

**H-5 The tests that pin the stems** (`plugins/openspec/hooks/test-suite.test.mjs`, lines 39, 1400, 1412 to
1413, 1488, 1500 and 2392 at the base, found by `grep -n 'delivery-train-\(after\|depart\)'`): in each list
that names `delivery-train-after` or `delivery-train-depart`, add the new stems (`delivery-train-after-citations`,
`delivery-train-after-real-run`, `delivery-train-depart-failures`) in the list's own order. The test and the
invariant each list pins (a hub's readers, the map's parts) stay as they are; where a list does not hold the
original (line 39 holds depart only) read the test above it before deciding, and say the decision in the
task's commit message.

**H-6 Names in comments.** Search `delivery-train-after` and `delivery-train-depart` outside `openspec/changes/`,
`openspec/trains/` and `CHANGELOG.md` (history): the headers of `delivery-train-boarding`, `-archives`,
`-next` and `-fixtures` are history of the first split and stay; a comment that states a fact about the
current tree is updated. The search output is `proof/old-names.txt`.

**H-7 The proof of the same tests (AC-2, AC-5).** `proof/same-tests.txt` is written by a script saved beside
it: for each original, the sorted top-level `test('...'` names of the base file (`git show <base>:<file>`)
and of its parts, the two counts (124 and 49) and `diff` empty; and `git diff -M --stat` plus a check that the
only added or removed non-blank lines are headers, imports, fixtures exports and the cuts' own lines.

**H-8 Measuring.** Each part alone, then the recorded run: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs
--concurrency=6 <the five parts>` with `uptime` before and after (AC-4). A part above 90 s alone is cut again
inside this change, between two tests under a new subheading, never left as a follow-up.

## 1. The split (phase 1)

- [x] 1.1 Copy `proof/base-after.log` and `proof/base-depart.log` (already in the tree) as the base logs; check
  each ends with its `suite:` line (124 and 49 passing) and count the `^test(` lines per cut of H-2.
- [x] 1.2 Split `delivery-train-after.test.mjs` into its three parts (H-2, H-3); edit only that file, the two
  new files and `delivery-train-fixtures.mjs` (the shared helpers, exported).
- [x] 1.3 Split `delivery-train-depart.test.mjs` into its two parts the same way.
- [x] 1.4 Edit `scripts/test-map.json` (H-4) and `test-suite.test.mjs` (H-5) in the same commit as the parts;
  run H-6 and save `proof/old-names.txt`.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; its
  `selected` lines and `suite:` line go to `proof/gate-1.txt`.

## 2. The proofs and the evidence gate (phase 2)

- [x] 2.1 Write `proof/same-tests.txt` (H-7, AC-2, AC-5) and run each of the five parts alone (H-8, AC-1);
  `proof/parts.txt` holds each part's seconds from its `suite:` line.
- [x] 2.2 Conductor: the recorded concurrency-6 run of the five parts (H-8, AC-4); `proof/concurrency-6.txt`
  holds the command, `uptime` before and after, each part's seconds and the largest. A part past 180 s does
  not block: the retro adds a roadmap line.
- [x] 2.4 Conductor: the two whole-suite runs of `CONTRIBUTING.md:56`, one after the other, each under
  `/var/tmp/devkit-suite/whole-suite.lock` taken with this change's id and removed only if still held, `env
  TMPDIR=/var/tmp/ds`, load under 8 before each: one with the environment as it is, one with the session's own
  `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set; each saved under `proof/` with its `suite:` line.
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-3); its
  `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main`; a merge that touches one of the two files
  redoes the cut of the touched sections and their proofs.
- `delivery-train-fixtures.mjs` is edited, so `CONTRIBUTING.md:56` asks two whole-suite runs before the first
  review round: task 2.4, run by this change under the lock.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
