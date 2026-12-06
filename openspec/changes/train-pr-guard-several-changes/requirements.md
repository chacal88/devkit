<!-- devkit-stage requirements result=passed attempt=1 commit=369eb1fe6cdd8253d5b38d4e57e496305c524d2a -->
# Requirements

## Request

> train-pr-guard-several-changes (after: push-after-refused-commit) — found by the coordinator while delivering push-after-refused-commit (2026-12-06): with no live train claim and two active changes on main, both waiting for their archive, guard.mjs refuses the loop's own open-train-pr command run at the root checkout (several active OpenSpec changes), while the same command passes in the train's worktree; the verdict does not depend on the folder.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The head `train/<n>` is a real train only when the branch `train/<n>` holds `openspec/trains/<n>.md` and `parseTrainRecord` reads it with no `error` and the same `n`.
- Claim-held and tick rules of the train's pull request stay as they are; only the no-claim, non-tick case changes.
- Scope: `plugins/openspec/hooks/guard.mjs`, its tests and the delivery-train spec delta; no behaviour change in `train-loop.mjs`.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: with no live train claim, outside a tick, two active changes and a valid record for `train/<n>`, `gh pr create --head train/<n>` is let through.
- AC-2: the same command with no record, a record of another number, or a record `parseTrainRecord` reports an `error` for is refused with a message that names the missing or invalid record, not the several-changes one.
- AC-3: a head that is not `train/<n>` with several active changes is still refused with the several-changes message.
- AC-4: a train head with a live claim held by another session, or in a tick without the claim, is still refused as today.
- AC-5: a real run of the guard hook on the same input gives the same verdict at the root checkout and in the train's worktree.

## Out of scope

- Any change to how the train loop writes or opens its records or pull requests.
