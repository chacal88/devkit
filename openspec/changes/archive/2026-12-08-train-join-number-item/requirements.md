<!-- devkit-stage requirements result=passed attempt=1 commit=42357745b0643ea131d45f5ce20913437d69d18a -->
# Requirements

## Request

> The delivery train's join numbers a record without rewriting its header 'Number: none' item; rewrite it to state the number and the train that gave it, with a test in the suite that owns the join. Roadmap line train-join-number-item in openspec/roadmaps/train.md.

## Assumptions

Each answered by the coordinator under the owner's delegation (`openspec/standing-answers.md`).
- The join is `numberRelease` with `merging: true` in `plugins/openspec/hooks/release-merge.mjs`; its tests are `release-merge.test.mjs` and `delivery-train-after-citations.test.mjs`.
- The item the join writes is `- Number: <NNNN>, given by the delivery train at the join of change <id>`, plus ` (train <n>)` only when the train branch is named `train/<n>`. It holds no commit sha: the commit does not exist when the file is written.
- Only an item that starts with `- Number: none`, with its continuation lines, in an ADR the join numbers, is rewritten; every other header form stays.
- The join's give-back (D-18, D-20) returns the rewritten item to its `Number: none` text.
- The five records that state `Number: none` (0049, 0051, 0053, 0054, 0055) are a separate data fix that needs the owner's word; this change edits none of them.

## Acceptance criteria

- AC-1: When the join numbers an ADR whose header holds `- Number: none; ...`, the item and its continuation lines read `- Number: <NNNN>, given by the delivery train at the join of change <id>`, with ` (train <n>)` when the branch is `train/<n>`.
- AC-2: A header that holds another `Number:` form, or none, is left as it is.
- AC-3: The give-back of the join returns the item to its original text, so a later merge sees no conflict on it.
- AC-4: A test in `release-merge.test.mjs` pins each of AC-1 to AC-3.

## Out of scope

- Editing the five records already numbered with `Number: none`.
- Writing a commit sha into the item.
