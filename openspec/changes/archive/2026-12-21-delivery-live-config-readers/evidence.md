<!-- devkit-stage evidence result=passed attempt=1 commit=bac5017e11222128d9e340617f37a4602ef9ec2f -->
Commit: bac5017e11222128d9e340617f37a4602ef9ec2f

# Evidence: delivery-live-config-readers

## Verification

How this file was made: no test suite and no test file was run by the verifier, because another
session holds the machine's test slot. Every row below is read from the extracted lines in
`proof/`, which the conducting session produced under its slot. The suite's gates ran with
`TMPDIR=/var/tmp/d` and `--concurrency=3` where the plan says so. Each gate part is its own row.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 phase-1 gate, part 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct`, 7 files selected (git-seam, guard, specs-strict, test-map-documents, test-suite, test-tmp, unnumbered-adr-citations), `suite: 7 files, 575 tests, 575 pass, 0 fail, 211.7s, concurrency 10`, `# exit 0`; proof/gate-phase1.txt |
| 1.6 phase-1 gate, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, `# exit 0`; proof/check-phase1.txt |
| 2.14 evidence gate, part 1 | `node scripts/test-suite.mjs --own-files` | pass: 23 `selected` files (the 23 of H-7), `suite: 23 files, 1786 tests, 1786 pass, 0 fail, 294.0s, concurrency 10`, `exit 0`; run with `TMPDIR=/var/tmp/d` after the merge of origin/main `b39fd7ec`; proof/gate-evidence.txt |
| 2.14 evidence gate, part 2 | `python3 scripts/check.py` | pass: `all checks passed`; proof/gate-evidence.txt |

### Named runs (not gates)

| Run | Command (prefix `env TMPDIR=/var/tmp/d`, flag `--concurrency=3`) | Result |
|---|---|---|
| 1.4 green, phase 1 | `node scripts/test-suite.mjs --test-name-pattern="^delivery-live-config-readers AC-" plugins/openspec/hooks/test-map-documents.test.mjs` | pass: T-1 green, `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 3`, `# exit 0`; proof/green-phase1.txt |
| 1.5 M-5 | same command, `liveProblems` word test replaced by a substring test of the whole command | pass: red then undone. T-1 fails on `u5: a near word is not the reader`; `suite: 1 files, 1 tests, 0 pass, 1 fail`, `exit 1`; proof/mutations-phase1.txt |
| 1.5 M-6 | same command, `LIVE_KEYS` loses `'openspec/roadmap.md'` | pass: red then undone. T-1 fails on `u2: a reader of the roadmap key only is named`; `suite: 1 files, 1 tests, 0 pass, 1 fail`, `exit 1`; proof/mutations-phase1.txt |
| 2.4 red on the base command, T-1 to T-3 | same command as 1.4 | pass: red on the base as the plan expects. `suite: 1 files, 3 tests, 2 pass, 1 fail`, `# exit 1`. T-1 and T-3 pass, T-2 fails and its message lists exactly the 12 files added by H-4 (compozy-driver, deliver-check-archive-summary, git-fake, guard, release-note, release-tags, roadmap-board, specs-strict, stage-models-spend, test-map-documents, test-suite, train-head-gate); proof/red-phase2.txt |
| 2.6 red, guard test | `node scripts/test-suite.mjs --test-name-pattern="^conductor AC-22 live-check: every file" plugins/openspec/hooks/guard.test.mjs` | pass: red on the base as the plan expects. `conductor AC-22 live-check` fails with `every file of delivery.live is in scripts/test-map.json`; `suite: 1 files, 1 tests, 0 pass, 1 fail`, `# exit 1`; proof/red-phase2-guard.txt |
| 2.8 green, guard test | same command as 2.6 | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, `# exit 0`; proof/green-phase2.txt |
| 2.8 green, whole map-documents file | `node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs` | pass: `suite: 1 files, 18 tests, 18 pass, 0 fail, 0.3s, concurrency 3`, `# exit 0`; proof/green-phase2.txt |
| 2.9 M-1 | 1.4 command, `train-head-gate.test.mjs` removed from `devkit.delivery.live` | pass: red then undone. T-2 fails naming `train-head-gate.test.mjs` with `files["openspec/config.yaml"]`; T-1 and T-3 pass; `suite: 1 files, 3 tests, 2 pass, 1 fail`, `# exit 1`; proof/mutations-phase2.txt |
| 2.9 M-2 | 1.4 command, `change-loop-post-merge.test.mjs` removed | pass: red then undone. T-2 names it with `files["openspec/roadmap.md"]` and T-3 names it (`devkit.delivery.live ran them before delivery-live-config-readers`); `suite: 1 files, 3 tests, 1 pass, 2 fail`, `# exit 1`; proof/mutations-phase2.txt |
| 2.9 M-3 | 1.4 command, `guard.test.mjs` removed | pass: red then undone. T-2 names it with both keys (`files["openspec/config.yaml"] and files["openspec/roadmap.md"]`); T-1 and T-3 pass; `suite: 1 files, 3 tests, 2 pass, 1 fail`, `# exit 1`; proof/mutations-phase2.txt |

### Greps and scope

| Check | Command | Result |
|---|---|---|
| 2.10 (a) | `git grep -lE "    live: \|delivery\.live" -- '*.test.mjs'` | pass: names exactly `guard.test.mjs`, `roadmap-loop-conductor.test.mjs`, `test-map-documents.test.mjs` (this change's own T-2 and T-3) and `train-head-gate.test.mjs`; proof/greps.txt |
| 2.10 (b) | `git grep -n "roadmap-loop-upfront-board.test.mjs plugins" -- . ':!openspec/changes'` | pass: names only `openspec/config.yaml` (line 33), so no test, doc or script pins the command's text; proof/greps.txt |
| 2.10 (c) | `git grep -nE 'live.*\$/' -- '*.test.mjs'` | pass with a note: see the note below; proof/greps.txt |
| 2.11 scope | `git diff --name-only origin/main`, `git status --short` | pass: outside `openspec/changes/delivery-live-config-readers/` exactly four files: `openspec/config.yaml`, `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-map-documents.test.mjs`, `scripts/test-map.json`; proof/scope.txt |

Note on grep (c) of task 2.10: the plan expects exactly one line (`delivery-models-archive.test.mjs`
with `/^- Change: delivery-models$/m`). The proof prints 10 lines (in `change-loop-declared-ends`,
`deliver-check-cli`, `delivery-models-archive`, `delivery-train-boarding`, `merge-setup`,
`project-loop-documents` and `train-head-gate` tests). Each contains `live` only inside the words
`delivery` or `live in` (for example `delivery-train-boarding`, `a-changes-own-settings-live-in-an-x-devkit-block`),
and none of them pins the `devkit.delivery.live` command. None is a line of this change's own new
tests. The plan's count was wrong; the reading it wanted (no test pins the command through an
anchored regex) holds.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | Every test listed under `files["openspec/config.yaml"]` or `files["openspec/roadmap.md"]` of `scripts/test-map.json` is in `devkit.delivery.live`; a reader left out fails a test that names it | Variants. (1) Reader under the config key only left out: T-1 u1, M-1 red naming `train-head-gate.test.mjs` with the config key (proof/mutations-phase2.txt). (2) Reader under the roadmap key only left out: T-1 u2, M-2 red naming `change-loop-post-merge.test.mjs` with the roadmap key, M-6 red on u2 (proof/mutations-phase1.txt). (3) Reader under both keys left out: T-1 u3, M-3 red naming `guard.test.mjs` with both keys. (4) Every reader in the command on the tree: T-2 red on the base naming the 12 files (proof/red-phase2.txt), green after H-4 (proof/green-phase2.txt, 18 of 18 tests), and the evidence gate green (1786 pass, proof/gate-evidence.txt). (5) Other words of the command are no problem: T-1 u4 (green). (6) A near word is not the reader: T-1 u5, M-5 red on u5. (7) No command or no key: T-1 u6, u7 (green). The guard test `conductor AC-22 live-check` was red on the 8 fast files then green with H-6 (proof/red-phase2-guard.txt, green-phase2.txt) | pass |
| AC-2 | The 9 entries the command held before are still in it, pinned by a test that fails when one is dropped | T-3 passes on the tree (proof/green-phase2.txt, gate-evidence.txt); M-2 drops `change-loop-post-merge.test.mjs` and T-3 fails naming it, then the edit is undone (proof/mutations-phase2.txt); M-1 and M-3 drop non-kept files and T-3 stays green, as the plan states | pass |
| AC-3 | The plan states the command before and after, and its measured run time | Command before (9 files) and after (21 files): `proposal.md`, What Changes, and H-4 of `tasks.md`. Run time, from proof/live-time.txt, at a machine load of 8 to 14 with another suite running, so these are same-load pairs and no idle absolute: after command (21 files, 1951 tests, 1951 pass, 0 fail) 412.4s with the session TMPDIR (load 8.29 at start) and 308.3s with `TMPDIR=/var/tmp/d` (load 12.60 at start), both `exit 0`; before command (9 files, 721 tests, 721 pass, 0 fail) 169.1s (load 11.80 at start). The load at the end was 13.90. Ratio of the after command to the before command: 412.4 / 169.1 is about 2.4 (session TMPDIR), 308.3 / 169.1 is about 1.8 (short TMPDIR); the loads differ, so read both as loaded-machine figures | pass |

### Observations for the human

- The run time of the after command is a loaded-machine figure. Loads differed between the runs
  (8.29, 11.80, 12.60 at start), so the 412.4s versus 308.3s gap between runs A and A2 is mostly load,
  not TMPDIR. The pair (21 files versus 9 files) is the comparison the plan asked for.
- Both after-command runs printed a `nested run root:` notice and still ended `exit 0` with 0 failures.
  Run A (session TMPDIR `/private/tmp`) reports 12 bytes over 11. Run A2 (`TMPDIR=/var/tmp/d`) reports
  `/private/var/tmp/d` at 18 bytes, because macOS resolves the path through `/private`. So on macOS the
  short TMPDIR of task 2.13 does not silence the notice. The plan's mitigation (a red or a notice is
  reported to the coordinator) applies; the notice does not fail the run. The gates also ran with this
  TMPDIR and are green.
- proof/red-phase2-guard.txt keeps the failing assertion line `every file of delivery.live is in
  scripts/test-map.json` but not the list of the 8 fast files that task 2.6's check mentions. The
  failure is proven; the exact eight names of the diff are not in the proof file. This is a gap in the
  proof, not in the behaviour: the post-H-6 green run shows the test now accepts them.
- proof/scope.txt was taken before the commit, so its `git status --short` shows the files modified and
  untracked then. At `bac5017e` the work tree is clean.
- proof/gate-phase1.txt is the phase-1 gate, taken before the phase-2 edits and the base merge, so it
  proves phase 1 only. The evidence gate (2.14) was remade after the merge of `b39fd7ec`.

Outcome: verified.
