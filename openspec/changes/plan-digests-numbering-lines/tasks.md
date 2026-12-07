<!-- devkit-stage tasks result=passed attempt=2 commit=0eb731a045cb2d5474654a6f54ec655c5f813fd5 -->
# Tasks

Change: `plan-digests-numbering-lines` · Date: 2026-12-07 · Owner: Kaue (chacal88) · Plan:
[proposal.md](proposal.md), [design.md](design.md) (D-n below), [release.md](release.md),
[specs/change-stages/spec.md](specs/change-stages/spec.md). Plan base `0eb731a0`.

Rules for every phase. Test first: the test task comes before the code task, and each new test R1 to
R3 fails on the code as the phase finds it because its positive case fails, while its negative case
and its guards, cases of today, already hold; R4 is a guard and passes before and after (design D-7).
That red run is saved under `openspec/changes/plan-digests-numbering-lines/proof/` and is the task's
check, never a gate. Each new test carries a comment naming its invariant, the layer that owns it and
its suite (CLAUDE.md); no existing test changes. Implementers run test files only through
`scripts/test-suite.mjs` (never a bare `node --test`), and only inside the slot the coordinator
gives, as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 ...`; the gates below
run the same way. The touched test file runs once on real git (`DEVKIT_SUITE_GIT=real`), alone on the
machine (task 2.2). `scripts/train-head.mjs` and the whole suite are not run by this change. No script
or test file is added or moved, so `scripts/test-map.json` is not edited (D-9). No task bumps a
version, edits a CHANGELOG line or a CI pin, or numbers an ADR ([release.md](release.md)); no ADR,
canonical spec or doc is edited (D-8, D-10). Record the machine's load next to each gate's time.

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 2.2, 2.4 |
| AC-2 | 1.2, 1.3, 1.4, 2.2, 2.4 |
| AC-3 | 1.2, 1.3, 1.4, 2.2, 2.4 |
| AC-4 | 1.2, 1.3, 1.4, 2.2, 2.4 |
| AC-5 | 1.2, 1.3, 1.4, 2.2, 2.4 |

## 1. The baseline reading of the approval's digests

- [x] 1.1 Conductor: commit the plan files of this folder. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise run
  `git merge --no-ff origin/main` and, when it moves a function, a line or a caller design D-6 names,
  edit `proposal.md`, `design.md` and `tasks.md` in the same commit (CLAUDE.md). Done when that
  command exits 0 and `openspec validate plan-digests-numbering-lines --type change --strict` passes.
- [x] 1.2 Write the tests of design D-7 in `plugins/openspec/hooks/release-note.test.mjs`, after the
  loop of tests "release-note AC-5 renumber: a second assign after the base took the number gives the
  own folder back and renumbers it, ...", with the local helpers `quotedPlan`, `handNumbering` (it
  stages only the paths it writes) and `TODAY`, each test named `plan-digests-numbering-lines` and its
  AC ids, the guards' names saying "guard": R1 the plan digest and R2 the readiness hash through the
  step (AC-1), R3 `planRevisedSince` through the step (AC-2), R4 an approval recorded again after the
  numbering, R5 a real edit on the same line as a numbering, R6 a real edit in another file beside a
  numbering-only file, R7 a line added (AC-3), and one test per fallback condition, each reading as
  today: F1 no base commit, F2 no numbered record, F3 `approval.md` uncommitted, F4 a git error (AC-4).
  Check: the red run of
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/release-note.test.mjs`
  saved to `proof/red-1.txt`, R1, R2 and R3 failing on their positive case, R4 to R7, F1 to F4 and
  every existing test passing.
- [x] 1.3 In `plugins/openspec/hooks/deliver-check.mjs`: the internal `committedAt(root, dir, file)`
  moved out of `planRevisedSince` (D-1), `blobAt(root, rev, path)` replacing the Buffer reads of
  `planDigestAt` and `planRevisedSince` (D-5a), `planBaseline(root, dir, since, current)` over
  `ownNumbers` on both sides (D-2), no helper exported and no second working-tree reader (D-5a), `numberingOnly(then, now, path, baseline)` and the optional `baseline` of
  `digestPlan` with the checkbox normalisation applied to both sides (D-3), the optional
  `{ since }` of `planDigest` and `planDigestAt` (D-3), `readinessHashOf` and the comparison of
  `approvalState` (both readings) and `planRevision` that reads the baseline only when the recorded
  value differs, reporting today's `plan` and `readiness` with the keys in their order (D-4), and `planRevisedSince` reading
  `planDigestAt(root, dir, 'HEAD', { since: base })` (D-4); the comments above `approvalState`,
  `digestPlan`, `planDigest`, `planDigestAt`, `planRevisedSince` and `planRevision` name the rule and
  this change. `citationLinesNumbered`, `recordsNumbered`, `rewriteCitations`, `maskNumbers`,
  `maskedBytes`, `ownNumbers`, `repoReader`, `changeApproval`, `noteMoved`, `planApprovalReason`,
  `releaseOnlyEdit`, `branchReleaseEdit`, `joinCitationEdit`, `flow-check.mjs`, `change-loop.mjs` and
  `release-merge.mjs` unchanged: `git diff origin/main -- plugins/openspec/hooks/flow-check.mjs plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/release-merge.mjs`
  prints nothing and `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` shows no hunk
  inside the functions listed. Check:
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/flow-check.test.mjs`
  green, R1 to R7 and F1 to F4 included, its output saved to `proof/green-1.txt`.
- [x] 1.4 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py`
  green, its output saved to `proof/gate-direct.txt`, its `selected` lines naming
  `plugins/openspec/hooks/release-note.test.mjs`; AC-1, AC-2, AC-3, AC-4, AC-5.

## 2. Validation and evidence

- [ ] 2.1 Conductor: merge the base before the last verification. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise commit the
  phase-1 work, run `git merge --no-ff origin/main` and, when it brings a change to a file design D-6
  names, edit `proposal.md` and `tasks.md` in the same commit (CLAUDE.md) and run the gate of 1.4
  again. Done when the `merge-base` command exits 0 and
  `openspec validate plan-digests-numbering-lines --type change --strict` passes.
- [ ] 2.2 Run the touched test file alone, on the fake git and once on real git with no other test
  run on the machine:
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/release-note.test.mjs`
  and
  `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/release-note.test.mjs`,
  outputs saved to `proof/alone-release-note.txt` and `proof/alone-release-note-real.txt`; then the two
  files of design D-11 that no gate selects,
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  saved to `proof/alone-unselected.txt`. Check: each output ends with `# fail 0`; the first two name
  R1 to R7 and F1 to F4 as passing.
- [ ] 2.3 Check that no ADR, canonical spec, doc or test map changed:
  `git diff --stat origin/main -- docs scripts/test-map.json openspec/specs` prints nothing.
- [ ] 2.4 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate plan-digests-numbering-lines --type change --strict`
  green, its output saved to `proof/gate-own.txt` with the `selected` and `suite:` lines of the
  `test-suite.mjs` run; AC-1, AC-2, AC-3, AC-4, AC-5.

## Workflow follow-up

- Archive the change after its train merges.
