<!-- devkit-stage tasks result=passed attempt=5 commit=a395875b11bdb865c43b6e80555a447167a3f274 -->
# Tasks

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Owner: Kaue (chacal88) · Plan:
[proposal.md](proposal.md), [design.md](design.md) (D-n below),
[specs/reviews-check/spec.md](specs/reviews-check/spec.md), [release.md](release.md). Plan base
`b8871bcd`; phases 3 and 4 were added after code review round 1 ([review.md](review.md)), on
`a395875b` (design D-10).

Rules for every phase. Test first: the phase's test task comes before its code tasks, and its new
tests fail on the code as the phase finds it (a test named as a guard of today passes there and says
so in its name); that failing run, printed by `node scripts/test-suite.mjs <test file>...` (never a
bare `node --test`), is saved under `openspec/changes/train-ci-citation-allowlist/proof/` and is the
task's check, never a gate. Each new or changed test carries a comment naming its invariant, the layer
that owns it and its suite (CLAUDE.md), and an existing test changes only where design D-6 or D-10 (e) says so. A
temporary folder of a test is made through `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`. No
script or test file is added or moved under the suite's folders, so `scripts/test-map.json` is not
edited (D-7). The whole suite runs only on the delivery train, never in a task. No task bumps a
version, edits a CHANGELOG line or a CI pin, or numbers an ADR ([release.md](release.md)); no accepted
ADR is edited. The files of this folder link nothing outside it: paths outside it are in backticks.

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.5, 1.7, 3.1, 3.7, 4.4 |
| AC-2 | 1.2, 1.4, 1.5, 1.7, 3.1, 3.7, 4.4 |
| AC-3 | 2.1, 2.3, 4.2, 4.4 |
| AC-4 | 1.2, 1.5, 1.7, 3.7, 4.4 |
| AC-5 | 1.2, 1.6, 1.7, 2.2, 2.3, 3.4, 3.7, 4.3, 4.4 |
| AC-6 | 3.1, 3.2, 3.3, 3.7, 4.4 |
| AC-7 | 3.1, 3.3, 3.5, 3.6, 3.7, 4.4 |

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

## 3. Every rewrite the join writes (after code review round 1)

- [x] 3.1 Write the tests of design D-10 (e) in `plugins/openspec/hooks/delivery-train-after.test.mjs`:
  the rule-3 case added to "delivery-train citations D-2 rule 3", the two path cases added to
  "D-2 rule 4", the `docs/decisions` case added to "D-2 selection", and the new tests of the table (the
  five `landed` unit tests, the `landed` and renamed-record tests over revisions through the
  `join-citations` item of `trainOwnAccepts` alone, the four `--ci` cases on hand trains with `realGit(t)` first, the two pairs of the docs test at `:199`),
  one test or case per condition and label, negatives included; and in
  `plugins/openspec/hooks/release-note.test.mjs`, beside the `rewriteCitations` identity test, the
  `landedNumber` test of the table. The names of the existing tests do
  not change. Named as guards of today, because the code of phase 1 already gives their result: the
  rule-3 case, both path cases (the accepting `(alpha.md)` case in `docs/adr/other.md` and the refusing
  one in `docs/x.md`), the accepting `docs/decisions` selection case, and the refusing `landed` and
  renamed-record cases (the `landed` read at `before` case and the other-folder case among them). Check: the red run of
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/release-note.test.mjs`
  saved to `proof/red-3.txt`, every new test or case failing but the guards of today, and every
  existing test passing.
- [x] 3.2 Move `landedNumber` unchanged from `plugins/openspec/hooks/release-merge.mjs:342-348` to
  `plugins/openspec/hooks/deliver-check.mjs` (exported, with `esc`); `release-merge.mjs` imports it
  and adds it to its `export { ... }` line (D-10 (a)). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-merge.test.mjs`
  green, the `landedNumber` identity test of 3.1 included.
- [x] 3.3 In `plugins/openspec/hooks/deliver-check.mjs`: `citationLinesNumbered` takes the optional
  sixth parameter `landed` and applies it after `records` outside the change folders only, rule 1
  unchanged; `joinCitationEdit` builds `landed` from `ctx.adrsAt(before)` and `landedNumber`, and
  reads the text before of a renamed record from `<dir>/<slug>.md` (D-10 (a), (b)).
  `recordsNumbered`, `trainOwnAccepts` (its six items, ids, order and `says`), `trainCommitOutside`,
  `trainCheck` and `releaseOnlyEdit` unchanged. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/roadmap-named.test.mjs`
  green, the tests of 3.1 and every test of D-6 included.
- [x] 3.4 In `docs/openspec-flow.md`, the CI section's sentence on the line rule as D-10 (f) writes
  it, keeping the phrase the docs test at `delivery-train-after.test.mjs:199` matches. Check: that
  docs test green and `python3 scripts/check.py` passes.
- [x] 3.5 Write the refusing test of design D-10 (e), row "renamed record, refused: a numbered copy
  beside the kept record" (readiness attempt 5, F-7), in
  `plugins/openspec/hooks/delivery-train-after.test.mjs`, over revisions through the `join-citations`
  item of `trainOwnAccepts` alone, with `realGit(t)` first and its invariant, layer and suite comment;
  the existing "renamed record, accepted" test is its accepting control and does not change. Run no
  test while `/var/tmp/devkit-suite/whole-suite.lock` exists. Check: the red run of
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` saved to
  `proof/red-3b.txt`, the new test failing and every other test passing.
- [x] 3.6 In `plugins/openspec/hooks/deliver-check.mjs`, the renamed-record lookup of
  `joinCitationEdit` applies only when `<dir>/<slug>.md` is absent at `after` (D-10 (b));
  `recordsNumbered`, `citationLinesNumbered`, `trainOwnAccepts` and `releaseOnlyEdit` unchanged.
  Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` green, the
  test of 3.5 and its control included.
- [x] 3.7 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green,
  its `selected` lines naming `plugins/openspec/hooks/delivery-train-after.test.mjs`; AC-1, AC-2,
  AC-4, AC-5, AC-6, AC-7.

## 4. The replay again and the evidence

- [x] 4.1 Conductor: merge the base before the last verification. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise commit the
  phase-3 work, run `git merge --no-ff origin/main` and, when it brings a file the design names (at
  `51b66da9` it brings `docs/openspec-flow.md` and `scripts/test-map.json`), edit `proposal.md` and `tasks.md` in the same commit
  (CLAUDE.md) and run the gate of 3.7 again. Done when the `merge-base` command exits 0 and
  `openspec validate train-ci-citation-allowlist --type change --strict` passes.
- [ ] 4.2 Run `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` again and
  save its output over `openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.txt`. Check:
  it exits 0, `new rule refuses:` names no path of `openspec/changes/git-seam-tests/`, and
  `base rule refuses:` names exactly the two files of task 2.1 (AC-3).
- [ ] 4.3 Check that no accepted ADR changed (AC-5): `git diff --stat origin/main...HEAD -- docs/adr`
  and `git diff --stat HEAD -- docs/adr` print nothing.
- [ ] 4.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate train-ci-citation-allowlist --type change --strict`
  green; AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7.

## Workflow follow-up

- Dogfood, not a criterion here: the next train that carries a change with an unnumbered ADR (the
  sibling `train-head-gate` is expected to) gets a green `devkit-reviews` on its pull request.
- `train-failure-record` adds its `openspec/trains/<n>/` item to `trainOwnAccepts` after this change
  lands (design D-9).
- The branch's own rules (the assign-release step on a change with no train, and the staleness of
  its evidence, reviews, approval and readiness) still read a file that already quoted its record's
  number through the whole-file mask, so such a numbering reads as an edit there (design, Non-Goals;
  adr-reviewer F2 of round 1, against the intent of ADR 0040 decision 2). A roadmap line for a later
  change.
- Archive the change after its train merges.
