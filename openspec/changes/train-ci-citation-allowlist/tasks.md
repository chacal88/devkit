<!-- devkit-stage tasks result=passed attempt=2 commit=b8871bcd307985f1ff65483739551596e7ba72cf -->
# Tasks

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Owner: Kaue (chacal88) · Plan:
[proposal.md](proposal.md), [design.md](design.md) (D-n below),
[specs/reviews-check/spec.md](specs/reviews-check/spec.md), [release.md](release.md). Plan base
`b8871bcd`.

Rules for every phase. Test first: the phase's test task comes before its code tasks, and its new
tests fail on the code as the phase finds it (a test named as a guard of today passes there and says
so in its name); that failing run, printed by `node scripts/test-suite.mjs <test file>...` (never a
bare `node --test`), is saved under `openspec/changes/train-ci-citation-allowlist/proof/` and is the
task's check, never a gate. Each new or changed test carries a comment naming its invariant, the layer
that owns it and its suite (CLAUDE.md), and an existing test changes only where design D-6 says so. A
temporary folder of a test is made through `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`. No
script or test file is added or moved under the suite's folders, so `scripts/test-map.json` is not
edited (D-7). The whole suite runs only on the delivery train, never in a task. No task bumps a
version, edits a CHANGELOG line or a CI pin, or numbers an ADR ([release.md](release.md)); no accepted
ADR is edited. The files of this folder link nothing outside it: paths outside it are in backticks.

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.5, 1.7 |
| AC-2 | 1.2, 1.4, 1.5, 1.7 |
| AC-3 | 2.1, 2.3 |
| AC-4 | 1.2, 1.5, 1.7 |
| AC-5 | 1.2, 1.6, 1.7, 2.2, 2.3 |

## 1. The line rule on the train check

- [x] 1.1 Conductor: commit the plan files of this folder. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise run
  `git merge --no-ff origin/main` and, when it brings a file the design names, edit `proposal.md`,
  `design.md` and `tasks.md` in the same commit (CLAUDE.md). Done when that command exits 0 and
  `openspec validate train-ci-citation-allowlist --type change --strict` passes.
- [x] 1.2 Write the tests of design D-6 in `plugins/openspec/hooks/delivery-train-after.test.mjs`
  (the six `--ci` tests on a hand train built by `numberingTrain` with its new options, each calling
  `realGit(t)` first; the `citationLinesNumbered` tests, one per guard of D-2 rules 1-5; the
  record-selection tests over two commits of a scratch repository through the `join-citations` item
  of `trainOwnAccepts` alone, one per selection condition with its control; the `trainOwnAccepts`
  list test; one more pair in the CI-section list of the docs test at `:199`) and in
  `plugins/openspec/hooks/release-note.test.mjs` (`R.rewriteCitations === D.rewriteCitations`). The
  three AC-2 `--ci` tests already fail the train on the base and are named as guards of today. Check: the red run of
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/release-note.test.mjs`
  saved to `proof/red-1.txt`, every new test failing but the guards of today, and every existing test
  of both files passing.
- [x] 1.3 Move `rewriteCitations` unchanged from `plugins/openspec/hooks/release-merge.mjs:323-326` to
  `plugins/openspec/hooks/deliver-check.mjs` beside `adrNumberRe`; `release-merge.mjs` imports it
  and adds it to its `export { ... }` line (D-4). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-merge.test.mjs`
  green, the identity test of 1.2 included.
- [x] 1.4 In `plugins/openspec/hooks/deliver-check.mjs`, the exported pure
  `citationLinesNumbered(beforeText, afterText, path, records, changes)` and the internal
  `joinCitationEdit(root, before, after, path, ctx)` with the records the commit numbered (D-2);
  `releaseOnlyEdit`, `releaseContext`, `maskRelease`, `maskCitations` and `staleness` unchanged.
  Check: the `citationLinesNumbered` tests of 1.2 green under
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs`.
- [x] 1.5 In `plugins/openspec/hooks/deliver-check.mjs`, the exported `trainOwnAccepts(root, { record,
  releaseFile, changes })` with the six items of D-1 in that order, the exported
  `trainCommitOutside(root, c, parents, accepts)`, and `trainCheck` calling both, its refusal built
  from the items' `says` as D-3 writes it (D-1, D-3). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/roadmap-named.test.mjs`
  green, the record-selection tests of 1.2 and the unchanged tests of D-6's second list included.
- [x] 1.6 In `docs/openspec-flow.md`, the CI section's sentence on the train's own commits (`:759`)
  and the delivery-train subsection's last sentence (`:751`) as D-8 says, keeping the phrase the docs
  test at `delivery-train-after.test.mjs:199` matches. Check: that docs test green and
  `python3 scripts/check.py` passes.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green,
  its `selected` lines naming `plugins/openspec/hooks/delivery-train-after.test.mjs` (D-7); AC-1,
  AC-2, AC-4, AC-5.

## 2. The replay of train 32 and the evidence

- [x] 2.1 Write `openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` as D-5 says
  and save the output of
  `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` to
  `openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.txt`. Check: it exits 0, its
  `new rule refuses:` line names no path of `openspec/changes/git-seam-tests/`, and its
  `base rule refuses:` line names exactly `openspec/changes/git-seam-tests/evidence.md` and
  `openspec/changes/git-seam-tests/proof/train-head.txt` (AC-3).
- [x] 2.2 Check that no accepted ADR changed and the correction is recorded (AC-5):
  `git diff --stat origin/main...HEAD -- docs/adr` and `git diff --stat HEAD -- docs/adr` print nothing (the three-dot form, so an ADR that lands on `origin/main` after task 1.1 is not read as this change's), and `proposal.md`, "Why", states that the
  check already accepted the rewrites in a boarded change's folder since `b7169356` and that train 32
  hit only the two files that quoted the number.
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate train-ci-citation-allowlist --type change --strict`
  green; AC-1, AC-2, AC-3, AC-4, AC-5.

## Workflow follow-up

- Dogfood, not a criterion here: the next train that carries a change with an unnumbered ADR (the
  sibling `train-head-gate` is expected to) gets a green `devkit-reviews` on its pull request.
- `train-failure-record` adds its `openspec/trains/<n>/` item to `trainOwnAccepts` after this change
  lands (design D-9).
- Archive the change after its train merges.
