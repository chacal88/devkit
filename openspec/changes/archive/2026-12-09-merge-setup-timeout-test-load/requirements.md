<!-- devkit-stage requirements result=passed attempt=1 commit=440f6e3651dca616c21a6f309687380cf76fa998 -->
# Requirements

## Request

> declared by the retro of change-state-other-machine (2026-12-08): `plugins/openspec/hooks/merge-setup.test.mjs` U7 ("a read cut by its timeout is made again") pins a 625 ms timeout and failed once under Mac load above 11, which took train 95 off the PR (alone it passed 51/51, U7 at 621 ms). The test no longer depends on the wall clock at that margin. Test: U7 passes with the machine under load.

## Assumptions

Confirmed by the coordinator's brief for this session (the owner delegated the grill to it); no question was left open.

- The flaky line is the call count in U7 (`board-read-fits-pane-limit U7: a read cut by its timeout is made again`): the fake `gh` writes `calls.log` only after its process starts, and under load a start slower than the 300 ms timeout is killed before it logs, so `g.calls().length` is below 2.
- The invariant of U7 is: a read cut by its timeout (`timedOut: true`, status not 0) is not remembered inside `withReadOnceGh`, so the same call is made again. Its layer is `makeGh`'s runner in `plugins/openspec/hooks/merge-setup.mjs`; its suite is `merge-setup`.
- The fix lets `makeGh` take an optional fourth argument, the spawner (default `spawnSync`), so U7 can hand it a fake spawner that reports `error.code === 'ETIMEDOUT'` at once and counts its calls. No `skip`, no larger timeout.
- No behaviour of any caller of `makeGh` changes: every production call keeps the default spawner.

## Acceptance criteria

- AC-1: U7 passes without sleeping or racing a timeout: the fake spawner reports the timeout, two identical read-only calls inside `withReadOnceGh` reach it twice, and both results have `timedOut: true`.
- AC-2: With the machine under load above 11 (synthetic `yes > /dev/null` processes), `node --test plugins/openspec/hooks/merge-setup.test.mjs` passes three runs in a row; one run on the base commit under the same load is recorded beside them.
- AC-3: No behaviour changes: `makeGh` called with three arguments returns what it returned before, and the rest of the merge-setup suite passes.

## Out of scope

- Other timing-dependent tests of the suite.
- The fake `gh` fixtures in `test-fixtures.mjs`.
