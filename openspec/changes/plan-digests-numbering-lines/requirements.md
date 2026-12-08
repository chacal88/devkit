<!-- devkit-stage requirements result=passed attempt=1 commit=0eb731a045cb2d5474654a6f54ec655c5f813fd5 -->
# Requirements

## Request

> plan-digests-numbering-lines (after: branch-numbering-line-rule) — declared limit of branch-numbering-line-rule (2026-12-06): `approvalState`, `planRevision` and `planRevisedSince` still read a citation line that the assign-release step rewrote as a plan edit; they judge it line by line as the train does. Needs a `change-stages` spec delta and probably the full `devkit` script. Test: a plan whose only change is the number in a citation line keeps its approval and readiness.

## Classification

domain=process type=bug flags=[] (no screen, no contract, no new ADR; the script stays `devkit-lite` by the coordinator's order of 2026-12-07)

## Assumptions

- Grill answered from the files (roadmap line, ADR 0040, spec `change-stages` requirement "The numbering of a change's own records is no plan edit", archived change `branch-numbering-line-rule`); no owner question was left. The coordinator reads the plan before the implementer starts.
- Scope: `approvalState`, `planRevision` and `planRevisedSince` in `plugins/openspec/hooks/deliver-check.mjs`, through `planDigest`, `planDigestAt`, `digestPlan` and the readiness hash of `approvalState`. Today they mask the change's own numbered records (`ownNumbers`, `maskNumbers`) on one side only, so a plan file that already quoted the number the record takes (`ADR 0027`) next to `ADR [feat]` reads as edited once the step numbers it.
- Rule: a plan file (and `readiness.md` for the readiness hash) whose only difference from the revision the approval (or the readiness) was recorded at is the numbering is read as that revision's bytes: it is judged line by line with `citationLinesNumbered` (unchanged), after the checkbox normalisation of the digest, with the records numbered between the two revisions. Any other difference is read as an edit, as today.
- No record numbered, no approval commit, or a git error: the digests are read from the files' bytes with `ownNumbers`, as today.
- Tests: in the existing `plugins/openspec/hooks/*.test.mjs` files that pin these functions; `scripts/test-map.json` edited only if a test file is added.

## Acceptance criteria

- AC-1 `numbering-keeps-approval`: a plan whose only change since the approval is the number in a citation line, where a file already quoted the number next to `ADR [<slug>]`, keeps its approval (`approvalState` ok, `planRevision.changed` false) and its readiness hash.
- AC-2 `numbering-keeps-since`: `planRevisedSince` reads the same plan as not revised.
- AC-3 `real-edit-still-an-edit`: a plan whose commit also changes a line that is not the rewrite of the line before reads as revised, in the three functions.
- AC-4 `unnumbered-as-before`: with no record numbered the three functions read the files as today.
- AC-5 `tests`: one test per rule, red before the change and green after.

## Out of scope

- The release predicate and the train's own rule (`citationLinesNumbered`, `releaseOnlyEdit`), already done by `branch-numbering-line-rule` and `train-citation-either-rewrite`; any ADR; `release-merge.mjs`.
