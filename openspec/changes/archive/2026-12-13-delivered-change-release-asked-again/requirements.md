<!-- devkit-stage requirements result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Requirements

## Request

> row N6 of `plugins/openspec/hooks/deliver-check.mjs` hands `assign-release` whenever a change with a `release.md` has no current release, so a further pull request of an already delivered, not yet archived change (a post-merge tick, the retro) is told to assign the release a second time; the loop should leave a change whose release note is already on the base alone, as the guard's merge rule does.

The five other open roadmap lines of this package, in the words of `openspec/roadmaps/coordinator.md` and `openspec/roadmaps/train.md`: `pr-ready-project-loop-and-two-prs`, `pr-ready-test-nits`, `commit-agent-criteria-in-lite`, `review-file-stage-header`, `accept-decisions-owner-words`.

Classification: domain=delivery-loop type=fix flags=[] (confirmed)

## Assumptions

- The coordinator widened the scope to the six lines, by the owner's decision of 2026-12-13 to group small open lines by area into one change.
- A release note is "already on the base" when the merge base of the branch's head and `origin/<base>` holds `openspec/changes/<id>/release.md`, the guard's own merge rule.
- The owner confirmed the acceptance rule of AC-7 on 2026-12-13, relayed by the coordinator, to the question of who accepts an ADR, in these words: `vou pelo que voce recomenda`; the recommendation was: only with the owner's own words, and the delivery does not wait.
- The project loop has its own end states, so its `open-pr` and `push` briefs name those, not `change-loop.mjs`'s.
- The siblings' functions stay untouched: `citationsOf`, `contentTouched`, `addedLinesOf`, `record-approval`, `sharedLine`, `declare review-round`, `archiveCommand`.

## Acceptance criteria

- AC-1: A change whose `release.md` is already on the base is asked neither to assign a release nor to write a release note, on every row that reads the release state; a change whose note is not on the base is asked as today.
- AC-2: The project loop's `open-pr` and `push` briefs say that the slice is not ready when the agent returns and that only an end of `project-loop.mjs next` says where it stands.
- AC-3: The `two-prs` hand-offs that open or update a pull request (`open-prs`, `open-test-pr`, `push-support`, `move-test-pr`) say that only an end of `change-loop.mjs next` says where the change stands, and the steps that open a pull request ask the body for each `AC-<n>` id.
- AC-4: The tests assert that every commit-agent step other than `open-pr`, `push` and the four `two-prs` steps gets no "not ready" sentence, and that every sentence of the `open-pr`, `push` skill row naming `AC-<n>` is scoped to opening the pull request.
- AC-5: `commit-and-pr` takes the body's acceptance criteria from the file the change's schema keeps them in (`requirements.md` in `devkit-lite`, `proposal.md` in `devkit`).
- AC-6: A review round leaves `review.md` with the `devkit-stage review` header on line 1, result, attempt and commit matching the round, on both review paths, so the stage checker reads it.
- AC-7: An approval the owner typed, or the owner's quoted words accepting a record, sets the record accepted with "Accepted by: the owner" and the date. A plan approval delegated to a coordinator approves the plan, leaves the record proposed, and `approval.md` notes that a delegate approved and which records stayed proposed. A standing answer does the same as a delegation. A proposed record does not hold the delivery. The owner can accept a record later with their own words.

## Out of scope

- A new ADR, and any change to an accepted one.
- The functions the sibling changes in flight edit.
