<!-- devkit-stage proposal result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Proposal

Change: `delivered-change-release-asked-again` · Date: 2026-12-13 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); six lines of `openspec/roadmaps/coordinator.md` and
`openspec/roadmaps/train.md`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in
[tasks.md](tasks.md)).

## Why

Six small defects of the delivery loop, grouped by the owner's decision of 2026-12-13. A further pull request
of a change already delivered is asked to assign its release again. The project loop's and the `two-prs`
hand-offs do not say that only an end of `next` is "ready", and the `two-prs` rows do not ask for the
criterion ids. The tests of the "not ready" rule check two steps and one sentence. The commit agent reads the
criteria from `proposal.md` even in `devkit-lite`. `review.md` is written without its stage header, so the
stage checker reads the review as pending. `accept-decisions` writes "Accepted by: the owner" after any
approval, a coordinator's included.

## What Changes

- **Release of a delivered change (AC-1).** `releaseDelivery` in `plugins/openspec/hooks/deliver-check.mjs`
  answers `{ applies: false, delivered: true }` when the merge base of the head and `origin/<base>` holds the
  change's `release.md`, the guard's own merge rule. Every row that reads the release state then treats the
  change as one with no release rule. No line of `nextStep` changes. `releaseFacts` (staleness, approval) is
  unchanged.
- **Not ready until an end (AC-2, AC-3).** `project-loop.mjs` adds a sentence naming its own ends to its
  `open-pr` and `push` briefs. `change-loop.mjs` adds a `two-prs` sentence (ends `ready-test-branch`,
  `ready-base`) to `open-prs`, `open-test-pr`, `push-support` and `move-test-pr`. The `ship-change` rows of the
  three steps that open a pull request ask for each `AC-<n>` id. `push-support` still pushes only.
- **Tests of the rule (AC-4).** Every commit-agent step of the row table is classified, and every `AC-<n>`
  sentence of the `open-pr`, `push` row is checked.
- **Criteria source (AC-5).** `plugins/core/agents/commit-and-pr.md` takes the criteria from `requirements.md`
  in `devkit-lite` and from `proposal.md` in `devkit`. Its CompozyOS copies are regenerated.
- **Review header (AC-6).** A new `review-round.mjs review-md` command appends the round's section and writes
  line 1 `<!-- devkit-stage review result=<passed|failed> attempt=<round> commit=<head> -->`. The
  `review-change` skill uses it on both paths. devkit-core still imports nothing from devkit-openspec.
- **Who approved (AC-7).** `accept-decisions` takes a required `--approved-by owner|delegate`. `owner` accepts
  as today and notes the owner in `approval.md`. `delegate` changes no record and notes that a delegate
  approved and which records stayed proposed. The loop does not offer the step again for them under that
  approval. `--approved-by owner --words "<text>"` accepts later with the owner's quoted words and needs no
  current approval. A proposed record holds no delivery step. CompozyOS runs the owner's form: there the only
  writer of `approval.md` is the owner's answer.
- Out of scope: the functions the siblings edit; the `stop-plan-approval` row of `ship-change`; a new ADR.

## Acceptance criteria

- AC-1: A change whose `release.md` is already on the base is asked neither to assign a release nor to write a release note, on every row that reads the release state; a change whose note is not on the base is asked as today.
- AC-2: The project loop's `open-pr` and `push` briefs say that the slice is not ready when the agent returns and that only an end of `project-loop.mjs next` says where it stands.
- AC-3: The `two-prs` hand-offs that open or update a pull request (`open-prs`, `open-test-pr`, `push-support`, `move-test-pr`) say that only an end of `change-loop.mjs next` says where the change stands, and the steps that open a pull request ask the body for each `AC-<n>` id.
- AC-4: The tests assert that every commit-agent step other than `open-pr`, `push` and the four `two-prs` steps gets no "not ready" sentence, and that every sentence of the `open-pr`, `push` skill row naming `AC-<n>` is scoped to opening the pull request.
- AC-5: `commit-and-pr` takes the body's acceptance criteria from the file the change's schema keeps them in (`requirements.md` in `devkit-lite`, `proposal.md` in `devkit`).
- AC-6: A review round leaves `review.md` with the `devkit-stage review` header on line 1, result, attempt and commit matching the round, on both review paths, so the stage checker reads it.
- AC-7: An approval the owner typed, or the owner's quoted words accepting a record, sets the record accepted with "Accepted by: the owner" and the date. A plan approval delegated to a coordinator approves the plan, leaves the record proposed, and `approval.md` notes that a delegate approved and which records stayed proposed. A standing answer does the same as a delegation. A proposed record does not hold the delivery. The owner can accept a record later with their own words.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: one modified requirement, the one-pull-request sentence's reach. Added requirements: the
  delivered change's release, the `two-prs` sentence and ids, and the commit agent's criteria file.
- `project-definition`: one added requirement, the slice's pull-request hand-offs.
- `review-round`: one added requirement, `review.md`'s stage header.
- `change-coordination`: "Approved decisions are accepted before the implementation" modified. Every scenario
  is kept, and scenarios are added for the owner, the delegate, the standing answer and the later acceptance.
- `compozy-driver`: "The run runs the checker's commands itself" modified. CompozyOS runs the owner's form.
- `change-stages`: "The short script's approval records the plan and no readiness" modified, in its
  acceptance scenario only.

## Impact

- Code: `deliver-check.mjs` (`releaseDelivery`), `change-loop.mjs` (the `agent` brief helper of `decide`,
  the `accept-decisions` step of `decide`, `acceptDecisions`, `runAccept`, `runStepCommand`, the facts of
  `decide`, the usage line), `project-loop.mjs` (its `open-pr` and `push` hand-offs), `review-round.mjs` and
  `review-round.workflow.js`.
- Text: `ship-change` and `devkit` `SKILL.md`, `review-change` `SKILL.md`, `commit-and-pr.md` and its two
  generated copies (`plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`,
  `.compozy/agents/commit-and-pr/AGENT.md`, with `.compozy/kit-manifest.json`), `docs/openspec-flow.md`.
- The `accept-decisions` command is printed in three places, and only a session or CompozyOS runs it: the
  loop's `accept-decisions` action (`detail.command`, the delegate's form, and `detail.ownerCommand`), the
  `devkit` skill's Loop `session` bullet and Owner gates section, and `change-loop.mjs`'s usage line.
  `docs/openspec-flow.md` describes it. No owner types it, and no roadmap row prints it.
- Tests and `scripts/test-map.json`; the release note: devkit-openspec, devkit-core and devkit-compozy.
- Known limit, not covered: after a squash merge the merge base does not hold the note until the branch merges
  its base. Until then the loop asks `assign-release` as today, and the guard refuses the merge as today.
