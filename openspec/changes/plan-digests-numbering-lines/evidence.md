<!-- devkit-stage evidence result=passed attempt=1 commit=42c955527ec0d213d6e89d81a56422da4101a8a9 -->
Commit: 42c955527ec0d213d6e89d81a56422da4101a8a9
# Evidence

Verified at `42c95552` with a clean working tree, `origin/main` (`9d6ed0cc`) an ancestor of the head (`git merge-base --is-ancestor origin/main HEAD` exits 0). No test suite was run in this verification: the gate runs are the conductor's and the implementer's, saved under `proof/` and read here (each `selected` count taken with `grep -c '^selected'`, no `✖`, `FAIL` or `LEFT` line, the re-merge runs end `# exit 0`). The commands run here are cheap ones: `python3 scripts/check.py` (exit 0, `all checks passed`), `python3 scripts/gen-catalog.py --check` (exit 0), `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (exit 0, 21 agents up to date), `openspec validate plan-digests-numbering-lines --type change --strict` (valid), `git diff`, `git log`. `claude plugin validate .` was not re-run here; the conductor ran it after the merge and it passed. No agent-written output changes, so no real-run case is owed.

### Gates

| Gate | Command | Result |
|---|---|---|
| phase 1 gate (1.4) | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: re-run after merging `origin/main` (`9d6ed0cc`): 21 `selected` lines, `suite: 21 files, 1663 tests, 1663 pass, 0 fail, 199.6s, concurrency 3`, `# exit 0`; machine load average 6.50 at start, 7.46 at the next sample, 3.56 at the end (`proof/remerge-gate-direct.txt`, `proof/load-remerge.txt`). The pre-merge run is `proof/gate-direct.txt`: `suite: 20 files, 1642 tests, 1642 pass, 0 fail, 176.9s, concurrency 3` |
| phase 1 gate (1.4) | `python3 scripts/check.py` | pass: exit 0, `all checks passed`, run here at this head |
| evidence gate (2.4) | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` | pass: after the merge: 66 `selected` lines, `suite: 66 files, 4468 tests, 4468 pass, 0 fail, 1293.8s, concurrency 3`, `# exit 0` (`proof/remerge-gate-own.txt`). The pre-merge run is `proof/gate-own.txt`: `suite: 65 files, 4440 tests, 4440 pass, 0 fail, 1134.9s, concurrency 3` |
| evidence gate (2.4) | `python3 scripts/check.py` | pass: exit 0, `all checks passed`, run here at this head |
| evidence gate (2.4) | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run here at this head |
| evidence gate (2.4) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, `21 CompozyOS agents are up to date`, run here at this head |
| evidence gate (2.4) | `claude plugin validate .` | pass: run by the conductor after the merge of the base, not re-run here |
| evidence gate (2.4) | `openspec validate plan-digests-numbering-lines --type change --strict` | pass: `Change 'plan-digests-numbering-lines' is valid`, run here at this head |
| task 2.2 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/release-note.test.mjs` | pass: `suite: 1 files, 118 tests, 118 pass, 0 fail, 17.5s, concurrency 3` (`proof/alone-release-note.txt`; pre-merge run) |
| task 2.2 | `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/release-note.test.mjs` | pass: `suite: 1 files, 118 tests, 118 pass, 0 fail, 34.1s, concurrency 3` (`proof/alone-release-note-real.txt`; pre-merge run) |
| task 2.2 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: `suite: 2 files, 194 tests, 194 pass, 0 fail, 63.3s, concurrency 3` (`proof/alone-unselected.txt`; pre-merge run) |

The task 2.2 runs predate the merge of the base. The merge did not touch the tested numbering code: `git diff 22b73ebd HEAD --stat -- plugins/openspec/hooks/release-note.test.mjs` prints nothing, and the `deliver-check.mjs` diff from `22b73ebd` to the head has six hunks, all at lines 358 to 392 (`headInBase`, `refusedCommits` and the constants beside it); the numbering functions are not among them. The merged files under `plugins/openspec/hooks` are `deliver-check.mjs`, `delivery-train-archives.test.mjs`, `delivery-train-next.test.mjs`, `refused-commit.test.mjs`, `test-suite.test.mjs`, `train-loop.mjs` and `unnumbered-adr-citations.test.mjs`; the re-merge gates above selected and passed the files that map to them.

No `devkit.delivery.train` part is claimed as train-proven here: the `check.py` parts were run. No `trainHead` hand-off was named, so there is no `train head` row.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A plan whose only change since the approval is the number in a citation line keeps its approval, `planRevision.changed` false, and its readiness hash | tests R1 (`plan-digests-numbering-lines AC-1, AC-4 R1: the plan digest of a plan that quoted its number is current after the step`), R2 (the readiness hash) and R4 (`AC-1 R4 guard: an approval recorded again after the numbering is current, uncommitted and committed`) in `plugins/openspec/hooks/release-note.test.mjs`; green in `proof/green-1.txt` (lines 69, 70, 72) and in `proof/alone-release-note.txt` (118 of 118 pass); R1 and R2 fail in `proof/red-1.txt` (lines 134, 152) before the code change | pass |
| AC-2 | `planRevisedSince` reads the same plan as not revised | test R3 (`AC-2, AC-4 R3: planRevisedSince reads a plan that quoted its number as not revised after the step`); red in `proof/red-1.txt` (line 170), green in `proof/green-1.txt` (line 71) and `proof/alone-release-note.txt` | pass |
| AC-3 | A plan whose commit also changes a line that is not the rewrite of the line before reads as revised, in the three functions | guards R5 (real edit on the rewritten line), R6 (real edit in another file beside a numbering-only file) and R7 (a line added beside a numbering), each in the three readers; they pass before and after (`proof/red-1.txt` shows them green on the old code, `proof/green-1.txt` lines 73 to 75 on the new) | pass |
| AC-4 | With no record numbered the three functions read the files as today | guards F1 (no approval commit), F2 (no record numbered: a quoted number written by hand is an edit), F3 (an uncommitted `approval.md` has no baseline) and F4 (a git error leaves the readers on the files, no throw); green in `proof/red-1.txt` (lines 75 to 78) and `proof/green-1.txt` (lines 76 to 79); the existing `release-note AC-5 digest` test also passes in `proof/green-1.txt` (line 65) | pass |
| AC-5 | One test per rule, red before the change and green after | `proof/red-1.txt`: `suite: 1 files, 118 tests, 115 pass, 3 fail` (R1, R2, R3 fail, the positive cases; the guards pass, as the tasks declare); `proof/green-1.txt`: `suite: 2 files, 347 tests, 347 pass, 0 fail`; `proof/alone-release-note.txt` and `proof/alone-release-note-real.txt` (fake and real git): 118 of 118 pass; both gates green after the merge | pass |

### Scope (task 2.3)

`git diff --stat origin/main -- docs scripts/test-map.json openspec/specs` prints nothing, and `git log --oneline origin/main..HEAD -- scripts/test-map.json` prints nothing: this change's commits do not edit the test map, and no ADR, canonical spec or doc is edited. No test file is added or moved.

No defect found.

Outcome: verified — all five criteria have proof (AC-1 to AC-5 pass), the two selective gate parts and the cheap gate parts are recorded; the task 2.2 runs predate the base merge, which did not touch the tested code.
