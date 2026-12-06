<!-- devkit-stage tasks result=passed attempt=2 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Tasks

Change: `train-citation-either-rewrite` · Date: 2026-12-05 · Owner: Kaue (chacal88) · Plan:
[proposal.md](proposal.md), [design.md](design.md) (D-n below),
[specs/reviews-check/spec.md](specs/reviews-check/spec.md), [release.md](release.md).

Rules for every phase. Test first: the tests of task 1.2 come before the code, and those design D-5
marks as failing today fail on the code as found; that run is a task's check, never a gate. Tests run
only through `node scripts/test-suite.mjs` (never a bare `node --test`), each run as a background
command of the tool with the time limit its task names; a run that hits its limit is a failed check.
Every new test carries a comment naming its invariant, the layer that owns it and its suite
(CLAUDE.md); no existing test changes (D-5). Product code changes only inside `citationLinesNumbered`
and `joinCitationEdit` of `plugins/openspec/hooks/deliver-check.mjs` and the comments directly above
them; no other function of that file is moved or reordered, and `plugins/openspec/hooks/train-loop.mjs`
is not edited. No script or test file is added or moved, so `scripts/test-map.json` is not edited (D-8).
No whole-suite run. No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR
([release.md](release.md)); no ADR is edited. Every output a task saves goes under
`openspec/changes/train-citation-either-rewrite/proof/`. The files of this folder link nothing outside
it: paths outside it are in backticks.

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.6, 2.3 |
| AC-2 | 1.2, 1.3, 1.5, 1.6, 2.3 |
| AC-3 | 1.2, 1.3, 1.4, 1.5, 1.6, 2.3 |
| AC-4 | 2.2, 2.3 |

## 1. The per-record line rule

- [ ] 1.1 Conductor: commit the plan files of this folder. When
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise run
  `git merge --no-ff origin/main` and, when it brings a file the design names, edit `proposal.md`,
  `design.md` and `tasks.md` in the same commit (CLAUDE.md). Done when that command exits 0 and
  `openspec validate train-citation-either-rewrite --type change --strict` passes.
- [ ] 1.2 Write the tests T1 to T13 and J1 of design D-5 (T10a and T10b two tests) in
  `plugins/openspec/hooks/delivery-train-after.test.mjs`, in the new section it places, each name
  starting `delivery-train citations either-rewrite `. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train citations either-rewrite" plugins/openspec/hooks/delivery-train-after.test.mjs`
  (time limit 10 minutes), its output saved to `proof/red-1.txt`, fails exactly the tests D-5 marks as
  failing today (T1, T2, T4, T9, T10a, T11, T13, J1) and passes every test it marks as a guard of
  today (T3, T5, T6, T7, T8, T10b, T12).
- [ ] 1.3 In `plugins/openspec/hooks/deliver-check.mjs`, `citationLinesNumbered` takes the per-record
  rule of D-2 (the commit's records first, then the earlier records that changed line after the commit
  no longer cites, chosen per changed line) and reads `landed`, an array or a function, at most once and only at step 3 of
  D-2 (D-3); its comment states both. Check: the command of 1.2 (time limit 10 minutes) passes every
  test it selects.
- [ ] 1.4 In `plugins/openspec/hooks/deliver-check.mjs`, `joinCitationEdit` hands `landed` as a
  function that runs today's expression (D-4), which T13 observes; `recordsNumbered`, `renamedRecord`, `trainOwnAccepts` and
  `releaseContext` unchanged. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs`
  (the whole file alone, time limit 15 minutes) passes, its output saved to `proof/green-1.txt`;
  `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` shows hunks only inside the two
  functions and the comments above them, saved to `proof/fix-1.diff`; and
  `git diff --stat origin/main -- plugins/openspec/hooks/train-loop.mjs` prints nothing.
- [ ] 1.5 Run the mutation checks M1 to M6 of design D-5, one at a time: make the hand edit in
  `plugins/openspec/hooks/deliver-check.mjs`, run the command of 1.2 (time limit 10 minutes per run),
  undo the edit by hand. Check: `proof/mutations.txt` holds, for each mutation, the edit in one line and
  the run's failing test names, each run failing at least the tests D-5 names for it; afterwards
  `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | diff - openspec/changes/train-citation-either-rewrite/proof/fix-1.diff`
  prints nothing.
- [ ] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (time limit 15 minutes), its
  output saved to `proof/gate-1.txt` with `plugins/openspec/hooks/delivery-train-after.test.mjs` among
  its `selected` lines; AC-1, AC-2, AC-3.

## 2. Base merge and the evidence gate

- [ ] 2.1 Conductor: merge the base before the last verification. Commit the phase-1 work; when
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is merged; otherwise run
  `git merge --no-ff origin/main`. When it brings a file the design names
  (`plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/delivery-train-after.test.mjs`,
  `plugins/openspec/hooks/release-merge.mjs`, `scripts/test-map.json`,
  `openspec/specs/reviews-check/spec.md`), edit `proposal.md`, `design.md` and `tasks.md` in the same
  commit (CLAUDE.md), re-check that `scripts/test-map.json` still covers both touched files (D-8), and
  run the check of 1.4 and the gate of 1.6 again, saving the gate's output to `proof/gate-1-merged.txt`.
  A conflict inside `citationLinesNumbered` or `joinCitationEdit` keeps both sides' behaviour with a
  test for each side (D-7). Done when the `merge-base` command exits 0 and
  `openspec validate train-citation-either-rewrite --type change --strict` passes.
- [ ] 2.2 Check the spec delta and the records (AC-4): in
  `openspec/changes/train-citation-either-rewrite/specs/reviews-check/spec.md`,
  `grep -c "that change's folder"` prints 0, the requirement "The train's own commits change only
  releases, the roadmap and its record" reads "in a boarded change's folder" and names "a record numbered
  before the commit", and every scenario of both requirements in `openspec/specs/reviews-check/spec.md`
  is still in the delta (the wording narrows nothing; the rule only widens, design D-2, as the
  guard-of-today tests of 1.2 show); `git diff --stat origin/main -- docs/adr` prints
  nothing.
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate train-citation-either-rewrite --type change --strict`
  green (time limit 25 minutes), its output saved to `proof/gate-2.txt`; AC-1, AC-2, AC-3, AC-4.

## Workflow follow-up

- Dogfood, not a criterion here: the next train whose join numbers an ADR next to a file that quotes an
  earlier record's path gets a green `devkit-reviews` on its pull request.
- The branch's own rules stay on the whole-file mask (roadmap line `branch-numbering-line-rule`).
- Archive the change after its train merges.
