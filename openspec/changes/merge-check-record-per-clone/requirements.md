<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> merge-check-record-per-clone (after: helper-conductor) — found by helper-conductor's retro (2026-11-30): the `merge-check` record lives at `<git common dir>/devkit/merge-check/<id>.json` (`plugins/openspec/hooks/change-loop.mjs` near line 1801), so it exists per clone and per machine: a fresh clone of a change's branch (the dispatcher's scratch) stopped at `merge-check` while this clone was at `edit-pr-body` on the same head. Key the record so every clone reads it at the same head (in the change folder, or derived from the pushed head and the base it merged), with a `change-loop-post-merge.test.mjs` test that a second clone at the same head does not ask the step again and one at a new head does.

## Assumptions

- Classification: domain=process type=bug flags=[contract] (confirmed). Script `devkit-lite`, reason `small`: one
  record moves, in `plugins/openspec/hooks/change-loop.mjs`, with its tests.
- The green result of the post-merge check is recorded in the change folder,
  `openspec/changes/<id>/merge-check.json`, and committed by the `merge-check` step itself, by name
  (`git add -- <file>`, a commit that takes only that file), because no existing step is proven to stage and push
  it before another clone reads the head. The commit rides on the push that follows (`push` is in `CHECK_BEFORE`).
- "Same head" means the same base merge (the record's `merge`, `baseMergeOf`) and the same plan: the record is
  read as green when its `merge` is the merge the branch holds. A new merge of the base reads no record.
- A commit that touches only that file does not stale `evidence.md` or any review verdict: `staleness` in
  `plugins/openspec/hooks/deliver-check.mjs` lets every path under `openspec/` through (`isOpenspec`). A test pins it.
- The red and cannot-run results and the count of reds stay in the per-clone file
  `<git common dir>/devkit/merge-check/<id>.json`: they hold a fingerprint of the working tree that a committed file
  would change on every write, and a second clone that asks the step again after a red costs nothing. This is the one
  point the plan asks the coordinator to confirm. The per-clone file is no fallback for a green result.
- Other per-clone records under `<git common dir>/devkit/` are out of scope.

## Acceptance criteria

- AC-1: `green-travels-with-the-branch`: after a green check the change folder holds `merge-check.json` with the
  merge sha and the result `green`, committed on the change branch, and the commit holds no other file.
- AC-2: `second-clone-not-asked`: a second clone of the pushed branch, at the same head, does not get the
  `merge-check` step from `next`; at a head holding a new merge of the base it does.
- AC-3: `damaged-record-asks-again`: a missing, empty, truncated or foreign record in the folder reads as no record
  and the step is asked again.
- AC-4: `record-commit-stales-nothing`: after the record's commit, `evidence.md` and the review verdicts
  recorded before it are not stale.
- AC-5: `no-green-from-the-old-file`: a per-clone file saying green, with no record in the folder, does not skip
  the step.
- AC-6: `red-and-cannot-run-as-before`: a red check and a check that cannot run behave as today (count of reds,
  `merge-defect`, `merge-check-failed`) and commit nothing.

## Out of scope

- Other per-clone records.
- The red count across clones.

## Questions asked

Answered by the coordinator session on the owner's delegation, recorded with `record-answer`
(six questions: where the record lives, the meaning of the same head, who commits, the old file, the tests, the scope).
