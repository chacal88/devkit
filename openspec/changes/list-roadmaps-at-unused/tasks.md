<!-- devkit-stage tasks result=passed attempt=1 commit=9e99a947b70eab2eddefddb918cc84057861ccf3 -->
# Tasks

Change: `list-roadmaps-at-unused` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`9e99a947`, cut from `origin/main` at `96a99218`. Script: `devkit-lite` (no `design.md`: the how is H-1 to H-3 below).
One phase, one selective gate, as `docs/conventions.md` asks of a devkit-lite plan.

After the owner approves this plan, the plan files (`proposal.md`, `release.md`, `.openspec.yaml` and this `tasks.md`)
are not edited but for ticks: each task's box is ticked in this file when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does. Result notes go to
`evidence.md` and `proof/`, never into a task line. A file under `proof/` keeps the extracted lines only (the
`selected` lines, the `suite:` line, the exit line, a command's own output), never a raw log, and no home path.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the function.** In `plugins/openspec/hooks/guard.mjs`, lines 2208 to 2223 at the plan base go: the blank
  line after `listRoadmaps`, the comment `// The same lists at a revision, through git; a revision with neither file
  gives empty lists.` and the whole `export function listRoadmapsAt(root, rev) { ... }` (14 lines). The closing brace
  of `listRoadmaps` is then followed by the blank line and the comment of `crossProblems`, as now. Recomputed on the
  planned diff: 0 lines added, 16 removed. `roadmapsFrom`, `roadmapFileName`, `ROADMAPS_DIR`, `DEFAULT_ROADMAP_FILE`
  and `gitRead` stay unchanged (other callers: `listRoadmaps`, and the git readers at lines 406 to 503).
- **H-2, the tests.** In `plugins/openspec/hooks/roadmap-named.test.mjs`, lines 155 to 173 at the plan base go: the
  blank line after the last `D-1 listRoadmaps` test, the two comment lines `// Invariant: the same lists are read from
  a revision, through git, ...` and `// Layer: guard.mjs#listRoadmapsAt. Suite: roadmap-named.`, and the three tests
  `D-1 listRoadmapsAt reads the committed roadmaps, not the working tree`, `D-1 listRoadmapsAt of a revision with
  neither file gives empty lists` and `D-1 listRoadmapsAt of a revision with the default file and no folder lists the
  default alone`. Recomputed on the planned diff: 0 lines added, 19 removed; the file holds three tests fewer. The
  imports stay: `put` and `gitRepo` are still read by the `listRoadmaps` tests (lines 122 and 153). The file's header
  comment stays as it is: it describes the split and holds no count.
- **H-3, what pins it.** Searched at the plan base, outside `openspec/changes/`: `git grep -n listRoadmapsAt` hits the
  function, its comment, the three tests and their layer comment, and the roadmap line of
  `openspec/roadmaps/coordinator.md` (left as it is; the archive ticks it). The three test names (`reads the committed
  roadmaps`, `revision with neither file`, `revision with the default file`) occur nowhere else. No test reads a line
  number of `guard.mjs` past line 2209, counts its exports or counts the tests of `roadmap-named.test.mjs`; the test
  stems the map pins in `plugins/openspec/hooks/test-suite.test.mjs` (`roadmap-named` among them) name files, not
  tests, and stay true. `scripts/test-map.json`, `plugins/openspec/hooks/roadmap-loop.mjs` and
  `plugins/openspec/hooks/guard.test.mjs` are not touched. No message key changes.

## Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | `listRoadmapsAt` gone from `plugins` and `scripts` | command of 1.4, its empty output in `proof/scope.txt` |
| AC-2 | the remaining tests of `roadmap-named.test.mjs` pass | run of 1.5, `proof/alone.txt`: 0 fail, three tests fewer than `proof/base-alone.txt` |
| AC-2 | `listRoadmaps` tests pass | run of 1.6 (pattern `^D-1 listRoadmaps `, 8 tests), `proof/list-roadmaps.txt` |
| AC-2 | `readRoadmap` tests pass | run of 1.6 (pattern `^D-1 readRoadmap`, 3 tests), `proof/read-roadmap.txt` |
| AC-2 | no behaviour changes for the callers of the roadmap readers | gate 1.7, every test `guard.mjs` and the test file map to |

## 1. Remove `listRoadmapsAt` and its tests

- [x] 1.1 Run the test file alone on the plan base, before any edit: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs` exits 0; its `suite:` line and exit line saved as `openspec/changes/list-roadmaps-at-unused/proof/base-alone.txt` (the count the after-run of 1.5 is compared with).
- [x] 1.2 Remove the function and its comment from `plugins/openspec/hooks/guard.mjs` as H-1 states; check: `git diff --numstat origin/main -- plugins/openspec/hooks/guard.mjs` prints `0` added and `16` removed, and `node --check plugins/openspec/hooks/guard.mjs` exits 0.
- [x] 1.3 Remove the three tests and their two comment lines from `plugins/openspec/hooks/roadmap-named.test.mjs` as H-2 states; check: `git diff --numstat origin/main -- plugins/openspec/hooks/roadmap-named.test.mjs` prints `0` added and `19` removed.
- [x] 1.4 AC-1 and the scope: `git grep -n listRoadmapsAt -- plugins scripts` prints nothing (it exits 1 on no hit, as expected; this change adds no test whose name holds the text), and `git diff --name-only origin/main` together with `git status --short` names no path outside `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/roadmap-named.test.mjs` and `openspec/changes/list-roadmaps-at-unused/`; both outputs saved as `openspec/changes/list-roadmaps-at-unused/proof/scope.txt`. Covers AC-1.
- [x] 1.5 Run the test file alone after the edit: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs` exits 0 with 0 fail, and its `suite:` line counts exactly three tests fewer than `proof/base-alone.txt`; its `suite:` line and exit line saved as `openspec/changes/list-roadmaps-at-unused/proof/alone.txt`. Covers AC-2.
- [x] 1.6 The two readers by name, in the same file: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="^D-1 listRoadmaps "` exits 0 with 8 tests and 0 fail, saved as `openspec/changes/list-roadmaps-at-unused/proof/list-roadmaps.txt`; `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="^D-1 readRoadmap"` exits 0 with 3 tests and 0 fail, saved as `openspec/changes/list-roadmaps-at-unused/proof/read-roadmap.txt` (each file: its `suite:` line and exit line). Covers AC-2.
- [ ] 1.7 Gate: `env TMPDIR=/var/tmp/l node scripts/test-suite.mjs --own-files --concurrency=3` green after the last merge of the base; its `selected` lines, `suite:` line and exit line saved as `openspec/changes/list-roadmaps-at-unused/proof/evidence-gate-own-files.txt`; covers AC-2.
- [x] 1.8 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/list-roadmaps-at-unused/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 0.75 h, likely 1.5 h, pessimistic 3 h (the slot waits and the gate's run included; the gate
selects the 74 test files `guard.mjs`, the test file itself and the six scanners map to, 54 of them slow, at
concurrency 3).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| The base run alone (1.1) | 0.1 | Testing | LOW |
| The removals (1.2, 1.3) | 0.2 | Core | LOW |
| Scope check and the runs alone (1.4 to 1.6) | 0.2 | Testing | LOW |
| The gates (1.7, 1.8) | 1.0 | Testing | MEDIUM |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| A sibling change merged later calls `listRoadmapsAt` again | LOW × MEDIUM | the merge of the base before the evidence runs check 1.4's grep again; a new caller stops the change and goes to the coordinator |
| The gate is long or flaky under load (54 slow files) | MEDIUM × LOW | run it alone under the test slot, with no other suite on the machine; a lone failure is re-run alone before it counts |
| A sibling edits the same lines of `guard.mjs` or `roadmap-named.test.mjs` | LOW × LOW | the merge keeps both sides; checks 1.2 and 1.3 are recomputed on the merged diff |

Assumptions: `git grep` searches the tracked files of the working tree, so check 1.4 sees the uncommitted removal;
`node scripts/test-suite.mjs` takes one file argument with `--test-name-pattern`, and a pattern that matches no test
in a named file fails the run (`openspec/config.yaml`, Gates); the own files of the gate are the two product paths,
because uncommitted paths under `openspec/` are no own files (`CONTRIBUTING.md`, the `--own-files` paragraph).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: gates 1.7 and 1.8 are each their own `pass` row with the literal command, 1.7
  with its `selected` and `suite:` lines; checks 1.4 to 1.6 are rows of their own.
- The delivery reads `release.md` (`devkit-openspec: patch`): the version and the `CHANGELOG.md` entry are written at
  the merge; no task bumps them. The train runs the whole suite on real git.
- After the archive, tick the line `list-roadmaps-at-unused` in `openspec/roadmaps/coordinator.md`.
