<!-- devkit-stage proposal result=passed attempt=2 commit=0eb731a045cb2d5474654a6f54ec655c5f813fd5 -->
# Proposal

Change: `plan-digests-numbering-lines` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), the roadmap line `plan-digests-numbering-lines`,
the declared limit of the archived change `branch-numbering-line-rule`; the how is in
[design.md](design.md)). Plan base: the branch at `0eb731a0`, opened on `origin/main` at `04e4baff`
(train 87); every path and line number below was read there.

## Why

The plan digest and the readiness hash the owner's approval records, and the check that a failed
readiness was fixed by a plan revision, mask the change's own numbered records with `ownNumbers` on
the side that holds the number only (`plugins/openspec/hooks/deliver-check.mjs:3130`, `:3201`,
`:3214`). A plan file that already quoted the number its record takes (`ADR 0002` next to
`ADR [feat]`) reads as edited once `assign-release` or the train's join numbers the record: the
side before keeps `ADR 0002` and `ADR [feat]`, the side after masks both to `ADR [feat]`. The owner
is asked again and a started change's readiness goes back, against ADR 0040 decision 2 ("a change
the step numbered is judged current exactly as before the step ran, and the owner is not asked
again"). The archived change `branch-numbering-line-rule` fixed the same defect for the evidence and
the reviews and left these three readers as a declared limit.

## What Changes

- `approvalState` (both readings, the plan digest of the short script and the readiness hash),
  `planRevision` and `planRevisedSince` compare against a baseline revision: the last commit that
  changed `approval.md` (when that file is committed as it is on disk), or, for
  `planRevisedSince`, the commit that last changed the readiness file it is given, as today.
- A plan file (`proposal.md`, `design.md`, `tasks.md`, each `specs/**/*.md`; `readiness.md` for the
  readiness hash) whose text now differs from its text at the baseline only by the numbering of the
  change's own records numbered since, judged line by line by the existing
  `citationLinesNumbered` after the checkbox normalisation `tasks.md` already gets, is read as its
  baseline bytes, masked as they were then. Every other file is read as today.
- The values the readers report (`plan`, `readiness`) stay those of the files as they are, the
  values `record-approval` and the main session write; a recorded value that equals the baseline
  reading is reported as matching them. No output field is added, renamed or removed.
- No record numbered since the baseline, no baseline, an archived folder or any git error: exactly
  today's reading.
- Non-goals: `citationLinesNumbered`, `releaseOnlyEdit`, `branchReleaseEdit`, `joinCitationEdit`,
  the train's check and `release-merge.mjs` (requirements.md, Out of scope); the evidence and the
  reviews (done by `branch-numbering-line-rule`); a citation of another change's record in the
  plan (ADR 0040 decision 1 keeps it as written); any ADR.

## Acceptance criteria

- AC-1 `numbering-keeps-approval`: a plan whose only change since the approval is the number in a citation line, where a file already quoted the number next to `ADR [<slug>]`, keeps its approval (`approvalState` ok, `planRevision.changed` false) and its readiness hash.
- AC-2 `numbering-keeps-since`: `planRevisedSince` reads the same plan as not revised.
- AC-3 `real-edit-still-an-edit`: a plan whose commit also changes a line that is not the rewrite of the line before reads as revised, in the three functions.
- AC-4 `unnumbered-as-before`: with no record numbered the three functions read the files as today.
- AC-5 `tests`: one test per rule, red before the change and green after.

The criteria are those of [requirements.md](requirements.md), unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-stages`: the requirement "The numbering of a change's own records is no plan edit" also
  reads a plan file that already quoted the number line by line against the revision the approval
  or the readiness was recorded at, with scenarios for that case, for a failed readiness, for an edit
  in the same commit and for an approval recorded again after the numbering
  ([specs/change-stages/spec.md](specs/change-stages/spec.md)).

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/deliver-check.mjs`): `approvalState`, `planDigest`,
  `planDigestAt`, `planRevisedSince`, `planRevision` and the internal `digestPlan` change; new
  internal helpers `blobAt`, `planBaseline`, `numberingOnly` and `readinessHashOf`, and
  `committedAt` moved out of `planRevisedSince` (design D-1 to D-5a); none is exported.
  `change-loop.mjs` and `train-loop.mjs` are not touched (design D-6). Every caller keeps its call (design D-6): `flow-check.mjs:318`,
  `:341`, `change-loop.mjs:1805`, `:1806`, `:2122`, `:3396`, `:3402`, `deliver-check.mjs:3708`,
  `:3719` and the fixtures that build an approval.
- Tests: `plugins/openspec/hooks/release-note.test.mjs` (eleven tests: R1 to R7, F1 to F4; design
  D-7); the existing tests that pin these functions stay green unchanged (design D-11). No test file is added or moved,
  so `scripts/test-map.json` is not edited.
- Docs: none. No sentence of `docs/openspec-flow.md` states the numbering rule of the approval's
  digests (design D-8).
- Release: [release.md](release.md), `devkit-openspec: patch`.
- Dependencies: `branch-numbering-line-rule` and `train-citation-either-rewrite` (delivered and
  archived), which brought `citationLinesNumbered` as it is; `round-29-link-and-criteria-fixes`
  (archived), which brought `ownNumbers` and the mask.

Exit criteria: the gates of [tasks.md](tasks.md) pass (`node scripts/test-suite.mjs --own-files --direct`
at phase 1; the touched test file alone, on the fake and on real git, and
`node scripts/test-suite.mjs --own-files` at phase 2, with `python3 scripts/check.py` and
`openspec validate plan-digests-numbering-lines --type change --strict`).

Decisions cited: ADR 0040 decisions 1 and 2 and ADR 0034 decision 5, carried out, not changed;
ADR 0052 decision 3 (the short script's approval records the plan digest), unchanged. No new
record. Open decisions inherited: none.
