<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-pr-guard-loose-ends (after: train-pr-guard-several-changes) — review nits of train-pr-guard-several-changes (2026-12-06), none blocking: `judgeTrainHeads` returns a promise the dispatch of `guard.mjs` does not await (the pending import keeps the process alive); the `commonDirOf` null branch of `trainRecordProblem` has no test; the `roadmap-conductor` spec has no scenario for the refusal when `deliver-check.mjs` cannot be loaded beside `guard.mjs`. Test: in `plugins/openspec/hooks/guard.test.mjs`, a root outside a git repository is refused with the unreadable-record message.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
