<!-- devkit-stage requirements result=passed attempt=1 commit=43162ad875ae3c20636dd315816076451525f319 -->
# Requirements

## Request

> found by train-join-number-item (2026-12-08): the `(train <n>)` suffix of the item the join writes never appears on a real departure, because the departure joins in a detached-HEAD temp worktree, so the join reads no `train/<n>` branch. The departure (`train-loop.mjs` and `train-head.mjs`, through `joinHead`) passes `--train <n>` to the join; the join writes ` (train <n>)` from it; `trainOwnAccepts` reads the same number. Its test: a real departure gives the item the suffix of its train number, red when the flag is dropped.

## Assumptions

- `release-merge.mjs --merge <rev>` takes one more option, `--train <digits>`; when it is given, the Number item the join writes ends ` (train <digits>)` from it. With no `--train` the join reads the digits of `train/<digits>` from the checkout's own branch as today, so a join run by hand on a train branch is unchanged. A `--train` value that is not digits is a usage error.
- `joinHead` (`train-head.mjs`) takes an optional `train` (the number) and adds `--train <n>` to each join it runs when it is set; with none it adds nothing. The departure (`train-loop.mjs`, `build`) passes the number it already holds as `n`. The simulated head of `train-head.mjs` passes none: a simulated head belongs to no train, so its item carries no suffix, as before.
- `trainOwnAccepts` (`deliver-check.mjs`) already reads the train number from the record's file name (`openspec/trains/<n>.md`); the departure's number is the number of that record, so the two agree. A test pins that they do.
- The environment is not read for the number (CI and the suite set `DEVKIT_BRANCH` and `GITHUB_HEAD_REF`).

## Acceptance criteria

- AC-1: A real departure (`train-loop.mjs` run on a sample repository whose boarded change numbers an ADR at the join) leaves the join's Number item ending ` (train <n>)` with the number of the train it departed, though the join ran in a detached-HEAD worktree.
- AC-2: `release-merge.mjs --merge <rev> --train <n>` run on a detached HEAD writes ` (train <n>)`; with no `--train` on a detached HEAD it writes no suffix; with no `--train` on a `train/<n>` branch it writes the suffix of the branch as before; `--train` with a value that is not digits is refused.
- AC-3: `joinHead` called with a train number runs each join with `--train <n>`; called with none it runs it without the option (a simulated head leaves no suffix).
- AC-4: The number the departure passes and the number `trainOwnAccepts` reads from the record agree: the item the departure wrote is accepted as the train's own commit.
- AC-5: The test of AC-1 is red when the departure stops passing the flag.

## Out of scope

- The `join-number-item-nits` line (the `written.id !== id` pin and the `Number(null)` check in `deliver-check.mjs`), a later change.
- Giving the simulated head a number.
- Any change to how the item is parsed (`joinNumberItemOf`) or to ADR numbering.
