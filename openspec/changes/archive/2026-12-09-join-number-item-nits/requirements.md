<!-- devkit-stage requirements result=passed attempt=1 commit=64efce55f92a9e9c8359a6cac022db7234d2ddb2 -->
# Requirements

## Request

> two nits of the review of train-join-number-item, none blocking: no named test pins the guard `written.id !== id` in `itemBack` of `release-merge.mjs` (a record holding a join item for another change is left as it is; dropping the id check keeps every test green), and `deliver-check.mjs` compares `Number(null)` as train 0 when the record's file name has no digits (harmless, it only refuses; an explicit null check is clearer).

## Assumptions

- This change is stacked on `train-join-passes-train-number` (the branch of its pull request is merged into this one): it lands after it, so the join's `--train` option and its tests already exist here.
- The give-back of the join's Number item (`itemBack` in `release-merge.mjs`, step 2 of the numbering) leaves a record as it is when the item names another change than the one being joined (`written.id !== id`). A named test pins it: a record holding a join item for another change, same number, is left as it is, so the join keeps the item and is refused or proceeds as it does today for a record whose item is not the join's own; dropping the `written.id !== id` check turns that test red (a scratch-edit red run proves it). No behaviour of `release-merge.mjs` changes.
- `itemGivenBack` in `deliver-check.mjs` compares the item's train with the train number of the record's file name through `Number(ctx.numberItem.train)`; a record whose file name has no digits gives `null` and `Number(null)` is 0. The comparison gets an explicit null check: an item that names a train is refused (the text is returned as it is) when the record's number is null. Only that train-number read is edited in `deliver-check.mjs`; `digestPlan` and the refused-commit auto-merge rule, which other sessions edit, are untouched.
- A named test pins the null case: an item ending ` (train 0)` over a record whose file name has no digits is refused, which `Number(null)` accepted by comparing with 0; it is red when the explicit check is dropped.

## Acceptance criteria

- AC-1: A named test shows that a record whose join item names another change than the joined one is left as it is by the give-back, and it is red when the `written.id !== id` check is dropped.
- AC-2: A named test shows that an item naming a train is refused by `itemGivenBack` when the record's file name has no digits, red when the explicit null check is replaced by `Number(null)`.
- AC-3: Every other behaviour of the join and of the own-commit rule is as before: the tests of `train-join-number-item` and of `train-join-passes-train-number` still pass.

## Out of scope

- The `digestPlan` and refused-commit auto-merge edits of other sessions.
- Any change to the join's output or to what the train accepts besides the null case.
