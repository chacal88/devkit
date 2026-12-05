<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] train-ci-citation-allowlist (after: git-seam-tests) — found by git-seam-tests' delivery (2026-11-29): since train-renumber-links the join rewrites an unnumbered ADR's citations inside the change folder, and the train pull request's `devkit-reviews` (`deliver-check --ci`) refuses a train commit that touches anything but the release files, the CI pin, the roadmap files and `openspec/trains/<n>.md`, so every change with an unnumbered ADR blocks its train (train 32; git-seam-tests numbered its ADR 0041 by hand to pass). Let the allowlist accept the join's own citation rewrites (each rewritten line is the placeholder turned into the number), or have the join number nothing in a change folder, with a test on a train commit that carries such a rewrite.

## Classification

domain=process type=bug flags=[contract] (confirmed)

## Findings before the grill

- The request's premise holds only in part. `plugins/openspec/hooks/deliver-check.mjs#trainCheck` already accepts the join's citation rewrites in a boarded change's folder, through `deliver-check.mjs#releaseOnlyEdit` with the boarded ids (since commit `b7169356`; test in `plugins/openspec/hooks/delivery-train-after.test.mjs:500`).
- A replay of train 32's join (`a1bb10e3` to `66dda833`, boarded `git-seam-tests`) with the current code refuses only two files of the change folder, `evidence.md` and `proof/train-head.txt`. Both already held the literal numbered form (`ADR 0041`) before the join, because they quoted an earlier failed train run. The mask turns numbers back into unnumbered citations on each side by that side's own records, so a literal number present before the join differs.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The join (`plugins/openspec/hooks/release-merge.mjs --merge`, run by `train-loop.mjs#build`) keeps rewriting citations as it does today; it is not changed to number nothing in a change folder (ADR 0040 stays).
- The new acceptance is per changed line: a changed line of the train commit is the previous line with the unnumbered citation of a record the train numbered replaced by the number the train gave. A file that already held the literal number passes only when every changed line has that shape. The branch's own renumbering rules (what is accepted today) do not change.
- The same rule applies to the files the join rewrites outside `openspec/changes/` (`openspec/config.yaml`, docs, source) and in a boarded change's folder, as `openspec/specs/reviews-check/spec.md` already treats both (answered by triage).
- No accepted ADR is edited and no new record corrects ADR 0042 and ADR 0044, whose text says the check accepts only release files in a change folder. The correction is recorded in this change's folder and in the flow document `docs/openspec-flow.md`; their hand-numbering exception ends when this change merges.
- The `reviews-check` capability gets a spec delta for the new accepted shape.
- Outside `openspec/changes/`, the line rule also applies the rewrite of each record already numbered before the commit, as the join rewrites a citation of a record that landed (`release-merge.mjs`), and nothing more; the file still needs at least one record that commit numbered. The record the commit renamed (`<slug>.md` to `<NNNN>-<slug>.md`) is judged by the same line rule, its text before the rename against its text after (answered by the coordinator, question 6).
- What `trainCheck` accepts is shaped so that a further accepted path (the sibling change `train-failure-record` adds `openspec/trains/<n>/` after this one lands) is one more item, not a rewrite of this change's lines.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `literal-number-present-passes`: a train commit that numbers a boarded change's unnumbered ADR passes the train's `devkit-reviews` check for a file that already held the literal numbered form before the join, when every changed line is the previous line with the unnumbered citation replaced by the number the train gave; a test on a train commit carries such a rewrite. Proven here.
- AC-2 `other-edits-refused`: on the same kind of train commit the check fails, naming the commit and the path, for a changed line that turns the number back into the unnumbered citation, for a number written where the line held no unnumbered citation, and for a line that changes something else besides the citation; one test per condition. Proven here.
- AC-3 `train-32-replay`: the changed check, run over train 32's real join (`a1bb10e3` to `66dda833`, boarded `git-seam-tests`), refuses no file of `openspec/changes/git-seam-tests/`, where the current check refuses `evidence.md` and `proof/train-head.txt`; the run is recorded under this change's `proof/`. Proven here.
- AC-4 `refusal-message-names-citations`: the train check's refusal message also says that the citations of an ADR numbered at the join are allowed, and the tests that pin the message follow it. Proven here.
- AC-5 `correction-recorded`: `docs/openspec-flow.md` states what the train's own commits may change, including the new accepted shape, and this change's folder records that the check already accepted citation rewrites in a boarded change's folder and what train 32 actually hit; no accepted ADR changes. Proven here.
- AC-6 `landed-citation-beside-passes`: on such a train commit, a file outside `openspec/changes/` that already held the new record's number passes when the same join also turned the unnumbered citation of a record numbered before that commit into its number on another line; the same rewrite of an already-numbered record, in a commit that numbered no record, is not accepted by the line rule, and neither is it in a boarded change's folder. One test per condition. Proven here.
- AC-7 `renamed-record-quoting-number-passes`: the record the join renamed to its number passes when it already quoted that number and every changed line is the join's rewrite; a renamed record with any other changed line fails, naming the commit and its numbered path. One test per condition. Proven here.

## Answered by triage

1. [edges] Does the same acceptance apply to files outside change folders that the join rewrites? → yes, one rule for both places; other change folders stay refused (source: `openspec/specs/reviews-check/spec.md:346-351`)

## Questions asked

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), on 2026-12-04, each as the session recommended.

1. [scope] Which fix, given that the premise holds only in part? → the join keeps rewriting; the check accepts a file whose changed lines are the unnumbered citation turned into the number, even when it already held the literal number.
2. [end effect] What is done, and what is left to a real train? → proven here: a test on a train commit of that shape and the new check over train 32's real join; left as dogfood: a green train pull request on the next real train with an unnumbered ADR, expected from the sibling change `train-head-gate`, which boards after this one lands. It is not an acceptance criterion of this change.
3. [edges] Is any other edit still refused? → yes: number to unnumbered citation, a number where no unnumbered citation was, and any other change in the line, one test per condition.
4. [project rules] ADR 0042 and ADR 0044 state a false fact and an exception ending with this line? → no accepted ADR is edited and none is added; the correction goes in the change folder and the flow document; `reviews-check` gets the delta.
5. [scope] Change the refusal message? → yes, adding that citations of an ADR numbered at the join are allowed, with its tests.
6. [scope] Code review round 1 found two shapes the join writes that the line rule still refused: a file outside `openspec/changes/` that quotes the new number and also has a citation of a record numbered earlier that the same join rewrites, and the renamed record itself when it quoted its number. Fix them or declare them as limits? → fix, do not declare limits: the purpose is that no ADR is numbered by hand again, and the next trains carry both cases. The line rule also applies the rewrites of records already numbered before the commit, mirroring what `release-merge.mjs` rewrites and nothing more, and still requires a record numbered by that commit; the renamed record is compared, old text against new, through the same line rule. Answered by the coordinator's session on the owner's delegation, on 2026-12-04.

## Out of scope

- The join (`release-merge.mjs`, `train-loop.mjs`): no change to what it writes.
- Any new accepted path for `openspec/trains/<n>/` (sibling change `train-failure-record`).
- Editing accepted ADRs or renumbering any existing record.
