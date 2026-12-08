<!-- devkit-stage specs result=passed attempt=1 commit=a2cd5c35db254b567075d9c2105a2b913728dd95 -->
# Spec Delta

## ADDED Requirements

### Requirement: A merge in progress holds the commit step
While the judged checkout holds a merge begun and not concluded (`MERGE_HEAD` resolves there), every
answer that would be the `commit` step SHALL be `blocked` instead, with `why` `merge-in-progress`, the
full `sha` that `MERGE_HEAD` names and the unmerged `paths`. Every other answer SHALL stay the one the
checker gives with no merge in progress.

#### Scenario: A conflict left in the working tree
- **WHEN** branch `feat` merges branch `side`, the merge stops on a conflict in `src/m.ts`, and nothing is committed
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `blocked`, `next.why` `merge-in-progress`, `next.sha` the full id of `side`'s head and `next.paths` `["src/m.ts"]`, not `commit`

#### Scenario: A merge fully staged whose commit was refused
- **WHEN** the conflict of `src/m.ts` is resolved and staged, `MERGE_HEAD` still resolves, and no path is unmerged
- **THEN** the checker answers `blocked` with `why` `merge-in-progress`, the same `sha` and `paths` `[]`

#### Scenario: The uncommitted fix of a review finding
- **WHEN** a reviewer rejected at the current commit, its fix in `openspec/changes/feat/design.md` is not committed, and a merge is in progress
- **THEN** the checker answers `blocked` with `why` `merge-in-progress`, not `commit` of that file

#### Scenario: The change folder before a review round
- **WHEN** a reviewer is missing, `openspec/changes/feat/evidence.md` is uncommitted, and a merge is in progress
- **THEN** the checker answers `blocked` with `why` `merge-in-progress`, not `commit` with `paths` `[]`

#### Scenario: The merge committed
- **WHEN** the merge of `side` is committed, so `MERGE_HEAD` no longer resolves, and a path is uncommitted in one of the three cases above
- **THEN** the checker answers `commit` with the reason and `paths` it gave before this change

#### Scenario: No merge and nothing uncommitted
- **WHEN** no merge is in progress and the working tree is clean
- **THEN** the collected state holds no `mergeInProgress` field and every answer is the one the checker gave before this change

#### Scenario: Steps that are not a commit
- **WHEN** a merge is in progress and, without it, the answer would be `implement`, `gate`, `verify`, `review` or `ready`
- **THEN** the answer is that same step

#### Scenario: A refused commit comes first
- **WHEN** a merge is in progress and a refusal marker names an unpushed commit of the branch
- **THEN** the checker answers `blocked` with `why` `refused-commit`, as before this change

### Requirement: The hold names the merge
The hold's reason SHALL name the first 7 characters of the merged commit and up to three unmerged paths,
or the words `no unmerged path` when every path is staged, followed by the reason the `commit` step would
have given. The checker SHALL never commit, abort or resolve the merge, and SHALL read it through the
hooks' git seam with no file outside the three that consumer CI downloads.

#### Scenario: Unmerged paths named
- **WHEN** a merge of `a1b2c3d…` is in progress with the unmerged paths `src/a.ts`, `src/b.ts`, `src/c.ts` and `src/d.ts`, which are the uncommitted paths outside `openspec/`
- **THEN** the reason reads `a merge of a1b2c3d is in progress and not committed (unmerged: src/a.ts, src/b.ts, src/c.ts); the commit waits until it is concluded or aborted: uncommitted changes outside openspec/: src/a.ts, src/b.ts, src/c.ts`, and `next.paths` holds all four paths

#### Scenario: Every path staged
- **WHEN** a merge of `a1b2c3d…` is in progress with no unmerged path, and `src/m.ts` is staged
- **THEN** the reason reads `a merge of a1b2c3d is in progress and not committed (no unmerged path); the commit waits until it is concluded or aborted: uncommitted changes outside openspec/: src/m.ts`

#### Scenario: The checker leaves the merge as it is
- **WHEN** the checker answers the hold
- **THEN** `MERGE_HEAD`, the index and the working tree are as they were before the run
