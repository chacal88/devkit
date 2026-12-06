<!-- devkit-stage tasks result=passed attempt=1 commit=c74689a726dfbb4277d7907a93ee7ea177bf59b8 -->
# Tasks

Change: `branch-numbering-line-rule` · Date: 2026-12-06 · Owner: Kaue (chacal88) · Plan:
[proposal.md](proposal.md), [design.md](design.md) (D-n below), [release.md](release.md). Plan base
`c74689a7`.

Rules for every phase. Test first: the test task comes before the code task, and each new test fails on
the code as the phase finds it because its positive case fails, while its negative case, a guard of
today, already holds (design D-4); that red run, printed by `node scripts/test-suite.mjs <test file>...`
(never a bare `node --test`), is saved under `openspec/changes/branch-numbering-line-rule/proof/` and is
the task's check, never a gate. Each new test carries a comment naming its invariant, the layer that owns
it and its suite (CLAUDE.md); no existing test changes. No script or test file is added or moved, so
`scripts/test-map.json` is not edited (D-6). No task bumps a version, edits a CHANGELOG line or a CI pin,
or numbers an ADR ([release.md](release.md)); no ADR or spec is edited. Run no test while
`/var/tmp/devkit-suite/whole-suite.lock` exists or while the machine's load is at or above its core
count, and record the load next to each gate's time. The whole suite runs only on the delivery train.

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.6, 2.2, 2.4 |
| AC-2 | 1.2, 1.3, 1.4, 1.6, 2.2, 2.4 |
| AC-3 | 1.2, 1.4, 1.6, 2.2, 2.4 |
| AC-4 | 1.2, 1.3, 1.6, 2.2, 2.4 |

## 1. The line rule on the branch's release edit

- [ ] 1.1 Conductor: commit the plan files of this folder. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise run
  `git merge --no-ff origin/main` (at `a2dc26d0` it brings `plugins/openspec/hooks/deliver-check.mjs`,
  `setupStep` and its callers, and `docs/openspec-flow.md` hunks from `:452` on) and, when it moves a
  function or a sentence the design names, edit `proposal.md`, `design.md` and `tasks.md` in the same
  commit (CLAUDE.md). Done when that command exits 0 and
  `openspec validate branch-numbering-line-rule --type change --strict` passes.
- [ ] 1.2 Write tests R1 and R2 of design D-4 in `plugins/openspec/hooks/deliver-check-records.test.mjs`,
  after the test "release-note AC-5 staleness: a citation of the change's own record moved to another
  record's number on the base merge still stales", each named with `branch-numbering-line-rule` and its
  AC ids: R1 the predicate `DC.releaseEditOf(root, 'feat', facts)` across the real step
  (`STEP_COMMAND`) on a change with no train, positive for `docs/x.md`, `docs/adr/0002-feat.md` and
  `docs/openspec-flow.md` (and, AC-3, `CHANGELOG.md` and the three manifests), negative for the four
  hand commits of D-4; R2 `tasksItem`, `acceptanceItem`, `reviewsItem` and `DC.readReviews` across the
  same step (current) and across the first hand commit (stale, naming the commit and `docs/x.md`).
  Check: the red run of
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` saved to
  `proof/red-1a.txt`, R1 and R2 failing on their positive case and every existing test passing.
- [ ] 1.3 Write test R3 of design D-4 in
  `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, after the test
  "forced-merge-release-edit AC-2 a step's commit that also edits a sentence of docs/openspec-flow.md
  ...": the option `quoted` of the file's own `releaseStepAt`, then one test with the positive case
  (`{ gates: [] }`) and the negative (`quoted` with `flow: 'sentence'`, each gate naming
  `behindWhy(FLOW_PATH)`). Check: the red run of
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` saved
  to `proof/red-1b.txt`, R3 failing on its positive case and every existing test passing.
- [ ] 1.4 In `plugins/openspec/hooks/deliver-check.mjs`: the internal
  `branchReleaseEdit(root, before, after, path, ctx)` beside `releaseEdit`, with the pin-masking reader
  for `PIN_FILE` (D-1); `releaseEdit` returns it (D-1); `behind` of the forced-merge read calls it in
  place of `releaseOnlyEdit` (D-2); the comments above `releaseFacts` and `staleness` name it (D-5).
  `releaseOnlyEdit`, `joinCitationEdit`, `citationLinesNumbered`, `recordsNumbered`, `renamedRecord`,
  `releaseContext`, `maskRelease`, `maskCitations`, `staleness`, `trainOwnAccepts`, `trainCheck` and
  `release-merge.mjs` unchanged (D-3): `git diff` shows no hunk in them. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`
  green, R1, R2 and R3 included, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/release-note.test.mjs`
  green (the train and the release reader, unchanged).
- [ ] 1.5 In `docs/openspec-flow.md`, the release-edit sentence of "The own-files rule" (`:439`) and the
  release sentence of "An owner's forced merge" (`:505`) as D-5 writes them. No test pins either
  sentence (D-4). Check: `python3 scripts/check.py` passes.
- [ ] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, its
  `selected` lines naming `plugins/openspec/hooks/deliver-check-records.test.mjs` and
  `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`; AC-1, AC-2, AC-3, AC-4.

## 2. Validation and evidence

- [ ] 2.1 Conductor: merge the base before the last verification. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise commit the phase-1
  work, run `git merge --no-ff origin/main` and, when it brings a file the design names (the sibling
  `train-citation-either-rewrite` would bring `deliver-check.mjs`, D-7), edit `proposal.md` and
  `tasks.md` in the same commit (CLAUDE.md) and run the gate of 1.6 again. Done when the `merge-base`
  command exits 0 and `openspec validate branch-numbering-line-rule --type change --strict` passes.
- [ ] 2.2 Run each touched test file alone,
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` and
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, and
  save the outputs to `proof/alone-records.txt` and `proof/alone-review-fix.txt`. Check: each output
  ends with `# fail 0` and names R1 and R2, or R3, as passing.
- [ ] 2.3 Check that no ADR, spec or test map changed:
  `git diff --stat origin/main...HEAD -- docs/adr openspec/specs scripts/test-map.json` prints nothing.
- [ ] 2.4 Gate: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs && node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs && node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate branch-numbering-line-rule --type change --strict`
  green, its output saved to `proof/gate-own.txt` with the `selected` and `suite:` lines of each
  `test-suite.mjs` run; AC-1, AC-2, AC-3, AC-4.

## Workflow follow-up

- The approval's readiness hash and plan digest, and the readiness's `planRevisedSince`, still read a
  plan file that already quoted its record's number through the whole-file mask (proposal.md,
  Escalated): a roadmap line or a widening, as the coordinator answers.
- Archive the change after its train merges.
