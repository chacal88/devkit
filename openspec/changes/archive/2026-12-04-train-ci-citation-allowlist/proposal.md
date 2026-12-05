<!-- devkit-stage proposal result=passed attempt=5 commit=a395875b11bdb865c43b6e80555a447167a3f274 -->
# Proposal

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [decisions.md](decisions.md), roadmap line
`train-ci-citation-allowlist` of `openspec/roadmaps/train.md`). Plan base: `b8871bcd` (the open
commit, on `main` at `ab50de69`). Task 1.1 merged `origin/main` at `02f69625` (a roadmap-only
commit, `openspec/roadmaps/coordinator.md`) in `21985073`. Task 4.1 merges `origin/main` at
`51b66da9` (trains 37 to 40) before the last verification; of the files this plan names that range
changes `docs/openspec-flow.md` and `scripts/test-map.json` (no entry D-7 relies on).

## Why

A delivery train's pull request fails its `devkit-reviews` check when the join numbers a boarded
change's unnumbered ADR and a file the join rewrites already quoted that number: train 32 (join
`66dda833` of `git-seam-tests`, head `a1bb10e3`) failed on
`openspec/changes/git-seam-tests/evidence.md` and `openspec/changes/git-seam-tests/proof/train-head.txt`,
and the four records since, ADR 0041 to ADR 0044, were numbered by hand before their trains (the
`Number:` line of each). The roadmap line read the failure as "the check accepts nothing in a
change folder"; that is not what happened, and this change records what did:

- Since commit `b7169356` (round-29-link-and-criteria-fixes) `deliver-check.mjs#trainCheck` already
  accepts the join's citation rewrites in a boarded change's own folder, through
  `releaseOnlyEdit` with the boarded ids (test `plugins/openspec/hooks/delivery-train-after.test.mjs:500`).
  ADR 0042 and ADR 0044 state the opposite in their `Number:` lines; by the owner's answer to
  question 4 of [requirements.md](requirements.md) no accepted ADR is edited, and their
  hand-numbering exception ends when this change merges.
- A replay of that join with the code of this plan's base refuses only those two files, and both
  held the literal `ADR 0041` before the join, because they quoted the earlier failed train run.
  `releaseOnlyEdit` masks each side's numbers back to unnumbered citations with that side's own
  records, so a number the file held before the join stays a number on one side and becomes
  `ADR [git-seam-tests]` on the other, and the two texts differ.

The next change with an unnumbered ADR whose folder quotes its own number blocks its train the same
way.

## What Changes

- The train check accepts one more shape in a train commit: a text file present on both sides of the
  commit, outside `openspec/changes/` or in a boarded change's own folder (no test file or fixture,
  not that change's `release.md`, no `- ADR:` line of that folder changed), whose every changed line
  is the line before with the unnumbered citation of a record that commit numbered replaced by the
  number it gave, even when the file held that number before. Outside `openspec/changes/` a changed
  line may also turn the citation of a record numbered before that commit into its number, as the
  join does for a record that landed, provided the commit numbered at least one record. The record
  the commit renamed to its number is judged the same way, its text before the rename against its
  text after. It is the same rewrite the join writes, read line by line instead of through the
  whole-file mask.
- The edits that rule still refuses, each naming the commit and the path: a number turned back into
  the unnumbered citation, a number written where the line held no unnumbered citation, and a line
  that changes anything besides the citation; a file of a change the train does not board; an
  already-numbered record's citation rewritten in a commit that numbered none, or in a boarded change's
  folder; a renamed record with any other changed line.
- What a train's own commit may change becomes one ordered list in `deliver-check.mjs`, each item a
  path or an edit it accepts, so a further accepted path (the sibling change `train-failure-record`
  adds `openspec/trains/<n>/`) is one more item. The refusal message is built from that list and now
  also says that the citations of an ADR numbered at the join are allowed.
- The join's own rewrite, `rewriteCitations`, moves from `release-merge.mjs` to `deliver-check.mjs`
  (which the consumer CI downloads alone) and stays importable from `release-merge.mjs` as the same
  function, and so does `landedNumber`, the join's choice of a landed record's number; what the join
  writes does not change.
- `docs/openspec-flow.md` states what the train's own commits may change, the new shape included.
- Non-goals: no change to the join (`release-merge.mjs --merge`, `train-loop.mjs#build`), to what it
  writes, or to ADR 0040; no change to `releaseOnlyEdit` or to the staleness of a change's own
  evidence, reviews, approval or readiness (the branch's own rules); no new accepted path for
  `openspec/trains/<n>/`; no ADR edited, added or renumbered.

## Acceptance criteria

- AC-1 `literal-number-present-passes`: a train commit that numbers a boarded change's unnumbered ADR passes the train's `devkit-reviews` check for a file that already held the literal numbered form before the join, when every changed line is the previous line with the unnumbered citation replaced by the number the train gave; a test on a train commit carries such a rewrite. Proven here.
- AC-2 `other-edits-refused`: on the same kind of train commit the check fails, naming the commit and the path, for a changed line that turns the number back into the unnumbered citation, for a number written where the line held no unnumbered citation, and for a line that changes something else besides the citation; one test per condition. Proven here.
- AC-3 `train-32-replay`: the changed check, run over train 32's real join (`a1bb10e3` to `66dda833`, boarded `git-seam-tests`), refuses no file of `openspec/changes/git-seam-tests/`, where the current check refuses `evidence.md` and `proof/train-head.txt`; the run is recorded under this change's `proof/`. Proven here.
- AC-4 `refusal-message-names-citations`: the train check's refusal message also says that the citations of an ADR numbered at the join are allowed, and the tests that pin the message follow it. Proven here.
- AC-5 `correction-recorded`: `docs/openspec-flow.md` states what the train's own commits may change, including the new accepted shape, and this change's folder records that the check already accepted citation rewrites in a boarded change's folder and what train 32 actually hit; no accepted ADR changes. Proven here.
- AC-6 `landed-citation-beside-passes`: on such a train commit, a file outside `openspec/changes/` that already held the new record's number passes when the same join also turned the unnumbered citation of a record numbered before that commit into its number on another line; the same rewrite of an already-numbered record, in a commit that numbered no record, is not accepted by the line rule, and neither is it in a boarded change's folder. One test per condition. Proven here.
- AC-7 `renamed-record-quoting-number-passes`: the record the join renamed to its number passes when it already quoted that number and every changed line is the join's rewrite; a renamed record with any other changed line fails, naming the commit and its numbered path. One test per condition. Proven here.

Left to a real train, not a criterion here: a green train pull request on the next train that carries
an unnumbered ADR (expected from the sibling `train-head-gate`, which boards after this one lands).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reviews-check`: two requirements are added beside "The train's own commits change only releases,
  the roadmap and its record" (left as written): the train's citation rewrites are judged line by line,
  and the refusal says such citations are allowed; and the line rule follows every rewrite of the join
  (a record numbered earlier, outside the change folders, and the renamed record itself).

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/deliver-check.mjs`): `trainCheck` and the new list of
  what a train commit may change; `rewriteCitations` and `landedNumber` moved in. Only the `--ci` run on a `train/<n>`
  branch sees the new acceptance.
- `devkit-openspec` (`plugins/openspec/hooks/release-merge.mjs`): imports and re-exports
  `rewriteCitations` and `landedNumber`; no behaviour change.
- Tests: `plugins/openspec/hooks/delivery-train-after.test.mjs`, `plugins/openspec/hooks/release-note.test.mjs`.
- Docs: `docs/openspec-flow.md` (the delivery train subsection and the CI section).
- Release: [release.md](release.md), `devkit-openspec: patch`.
- Dependencies: `git-seam-tests` (delivered and archived); ADR 0034 decision 5 and ADR 0040 decision 2,
  carried out, not changed. Sibling `train-failure-record` edits `trainCheck` after this lands (one
  more item of the list); sibling `train-head-gate` boards after it.

Exit criteria: the gates of [tasks.md](tasks.md) pass (`node scripts/test-suite.mjs --own-files --direct`
at phases 1 and 3, `node scripts/test-suite.mjs --own-files` at the evidence gate, `python3 scripts/check.py`,
`openspec validate train-ci-citation-allowlist --type change --strict`), and `proof/train-32-replay.txt`
shows no refused file of `openspec/changes/git-seam-tests/`.

Decisions cited: ADR 0022 decision 6, ADR 0034 decisions 3 and 5, ADR 0040 decisions 1 and 2, ADR 0036,
ADR 0037 decision 5, ADR 0041; ADR 0042 and ADR 0044 (their `Number:` lines, not edited). No new record
([decisions.md](decisions.md)). Open decisions inherited: none.
