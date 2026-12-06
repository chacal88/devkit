<!-- devkit-stage proposal result=passed attempt=1 commit=c74689a726dfbb4277d7907a93ee7ea177bf59b8 -->
# Proposal

Change: `branch-numbering-line-rule` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), roadmap line `branch-numbering-line-rule` of
`openspec/roadmaps/train.md`; the how is in [design.md](design.md)). Plan base: the branch at
`c74689a7`, opened on `origin/main` at `0c9f6b57`. `origin/main` is at `a2dc26d0` (train 65,
change `merge-setup-at-base`) when this plan is written; task 1.1 merges it. Of the files this plan
names, that range changes `plugins/openspec/hooks/deliver-check.mjs` (a new `setupStep` near `:2894`
and its two callers, after every function this plan reads, so the line numbers of D-1 to D-4 below
`:2894` hold) and `docs/openspec-flow.md` (hunks from `:452` on, none on the two sentences D-5 edits).

## Why

The archived change `train-ci-citation-allowlist` taught the train's check to judge the join's
citation rewrite line by line, because the whole-file mask of `releaseOnlyEdit`
(`plugins/openspec/hooks/deliver-check.mjs:2578`) reads a file that already quoted a record's number
as edited: each side is masked with the records it holds, so the quoted number stays a number on the
side where the record is unnumbered and becomes `ADR [<slug>]` on the other. That change left the
branch's own rules on the mask (its design, Non-Goals; adr-reviewer F2 of its round 1, against the
intent of ADR 0040 decision 2). On a change with a release note and no train, the commit of
`assign-release` that numbers `docs/adr/feat.md` to `docs/adr/0002-feat.md` in a repository where
`docs/x.md` held both `ADR [feat]` and an earlier `ADR 0002` stales the evidence, the acceptance
proof and the approved reviews (`evidence.md is stale (<sha> is behind <sha>, which touches
docs/x.md)`), and does the same for the renamed record when it quoted its own number; a planning
replay on the plan base showed both.

## What Changes

- The predicate the branch's records take for a release edit (`releaseEdit`, built by `releaseFacts`
  as its `edit`, `deliver-check.mjs:2448` and `:2684`, and read through `releaseEditOf` by
  `staleness(..., { release })`) also accepts a path when `joinCitationEdit`, the train's line rule
  over `citationLinesNumbered`, accepts it for that commit: every changed line is the line before
  with the citations of the records the commit numbered rewritten (outside `openspec/changes/` also
  those of records numbered earlier, as the step rewrites them), no line added or removed, no `- ADR:`
  line of the change's folder changed, and the record the commit renamed judged against its text
  before the rename. In `docs/openspec-flow.md` the CI pins are masked on both sides first, as the mask
  does. Both functions are called unchanged.
- An owner's forced merge, which reads the same release edit over GitHub (`deliver-check.mjs:1258`),
  takes the same predicate.
- `releaseOnlyEdit`, `maskRelease`, `maskCitations`, `citationLinesNumbered`, `joinCitationEdit`,
  `recordsNumbered`, `releaseContext` and `staleness` are not edited, and the train's list
  (`trainOwnAccepts`, `:4109`) keeps calling `releaseOnlyEdit`, so the train check does not change.
- `docs/openspec-flow.md` states the rule in "The own-files rule" (`:439`) and in "An owner's forced
  merge" (`:505`).
- Non-goals: the train's own rule and the sibling `train-citation-either-rewrite`, which edits
  `citationLinesNumbered` and `joinCitationEdit` (this change calls them and inherits its fix); the
  join and `release-merge.mjs`; the plan digest and the readiness hash of the approval (see
  "Escalated"); any ADR or spec.

## Acceptance criteria

- AC-1 `numbering-not-an-edit`: a citation file that already quoted the numbered record's number, with another citation the step numbered, reads as no edit in the assign-release step and in the staleness of the evidence and the reviews (the readers of the release predicate); the approval's and the readiness's digests are a follow-up roadmap line (the coordinator narrowed AC-1 on 2026-12-06).
- AC-2 `real-edit-still-an-edit`: a changed line that is not the rewrite of the line before (same file) still reads as an edit in both rules.
- AC-3 `release-files-unchanged`: CHANGELOG.md, manifests and pins are judged as before.
- AC-4 `tests`: one test per rule, red before the change and green after.

The criteria are those of [requirements.md](requirements.md), AC-1 narrowed by the coordinator on 2026-12-06 (see "Escalated"). This plan proves AC-1 for the
step's predicate and for every reader that takes it: the evidence (items 1 and 4), the approved and
declined reviews (item 2), the stage checker's code-bound stages (`flow-check.mjs:342`) and an owner's
forced merge. For "approval and readiness" see "Escalated".

## Escalated

No reader of the approval or the readiness calls `staleness(..., { release })`: the approval compares
the readiness hash `approvalState` computes (`deliver-check.mjs:3037`) and the plan digest of
`planRevision` (`:3128`), and the readiness goes stale through `planRevisedSince` (`:3113`), all three
over `maskedBytes`/`maskNumbers` with `ownNumbers`, the whole-file mask the `change-stages` spec states
("The numbering of a change's own records is no plan edit"). A plan file that already quoted its
record's number before the numbering asks the owner again after the step. requirements.md's scope
names `releaseOnlyEdit` and `staleness` and not these digests, while AC-1 names approval and readiness.
The coordinator's standing answer (2026-12-06) picks the option inside the roadmap line and devkit-lite: AC-1 is narrowed. Options were: narrow AC-1 to the readers of the release predicate and open a roadmap line for
the digests (recommended: a different mechanism with no revision to compare, and a `change-stages` spec
delta), or widen this change to them. Nothing in tasks.md depends on the answer.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The `change-delivery` requirement "A plain commit on the branch keeps its rule" already says
that a commit whose every changed path differs only in release lines, "an unnumbered ADR renamed to
its number ... with its citations rewritten" among them, leaves the records current; the code catches
up with it.

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/deliver-check.mjs`): a new internal `branchReleaseEdit`;
  `releaseEdit` and the forced-merge read call it.
- Tests: `plugins/openspec/hooks/deliver-check-records.test.mjs`,
  `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`. No test file added or moved, so
  `scripts/test-map.json` is not edited.
- Docs: `docs/openspec-flow.md`.
- Release: [release.md](release.md), `devkit-openspec: patch`.
- Dependencies: `train-ci-citation-allowlist` (delivered and archived), which brought
  `joinCitationEdit` and `citationLinesNumbered`. Sibling `train-citation-either-rewrite` edits them;
  whichever lands second merges the base, and no line of this change touches theirs.

Exit criteria: the gates of [tasks.md](tasks.md) pass (`node scripts/test-suite.mjs --own-files --direct`
at phase 1; each touched test file alone and `node scripts/test-suite.mjs --own-files` at phase 2, with
`python3 scripts/check.py` and `openspec validate branch-numbering-line-rule --type change --strict`).

Decisions cited: ADR 0034 decision 5 and ADR 0040 decisions 1 and 2, carried out, not changed; ADR 0025
and ADR 0038 (staleness, unchanged); ADR 0036 (the selective gates). No new record. Open decisions
inherited: none.
