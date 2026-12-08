<!-- devkit-stage requirements result=passed attempt=1 commit=a2cd5c35 -->
# Requirements

## Request

> When the host refuses the commit of the base merge a hand-off asks for, the merge stays staged and in progress; the loop's next commit step must read the merge in progress (MERGE_HEAD, unmerged paths) and hold the step, naming it. Roadmap line merge-refused-commit-in-progress of openspec/roadmaps/train.md.

## Assumptions

Classification: domain=process type=bug flags=[] (confirmed by the coordinator on the owner's delegation, 2026-12-07)

- The hold lives in `nextStep` of `plugins/openspec/hooks/deliver-check.mjs`, in the three places that return `step('commit', ...)` (uncommitted files outside `openspec/`; the uncommitted fix of a review finding; uncommitted files in the change folder before a review round). Each of the three becomes a `blocked` step with `why: 'merge-in-progress'` when a merge is in progress; no other step changes.
- "A merge in progress" is the file `MERGE_HEAD` existing in the checkout's own git directory (`git rev-parse --git-path MERGE_HEAD`, read in the worktree the loop judges), whether or not unmerged paths remain: a refused merge commit leaves a fully staged merge, and that is the case to hold. "Resolved" means the merge commit exists and `MERGE_HEAD` is gone.
- The step names the merge: the short sha of `MERGE_HEAD` and up to three unmerged paths (`git diff --name-only --diff-filter=U`), or the words `no unmerged path` when all are staged. The step carries the full `sha` and the `paths` as fields.
- `change-loop.mjs` renders the new `why` through a text key `blocked-why.merge-in-progress` in both languages, as it does `blocked-why.refused-commit`; the existing reading of `blocked/refused-commit` (rule R0, `facts.row.next`) is not changed. The sibling change `refused-commit-auto-merge-on` edits the same `nextStep`; this change merges `origin/main` before coding.
- The reading reuses the helpers `gitOk` and `git` of `deliver-check.mjs`; no second reader of `MERGE_HEAD` is written beside `supportState`'s (that one stays as it is).
- Tests go in `plugins/openspec/hooks/deliver-check-items.test.mjs` (the suite owning `nextStep`) and `plugins/openspec/hooks/change-loop-next.test.mjs` (the text row), not in `train-head-gate.test.mjs` as the roadmap line says: the hold sits in `nextStep`, not in a train-head path. Any added test file edits `scripts/test-map.json` in the same commit.
- A real run proves the failure path as well as the success path: a worktree with a merge staged and `MERGE_HEAD` present and dirty files reads `blocked` (the hook that sees it is the loop's `next`, the file left is `MERGE_HEAD`); the same worktree after the merge commit reads `commit` or the next step as before.

## Acceptance criteria

- AC-1 `merge-held-commit-dirty` — With `MERGE_HEAD` present and uncommitted files outside `openspec/`, `nextStep` returns `blocked` with `why: merge-in-progress`, naming the short sha and the unmerged paths, instead of `commit`.
- AC-2 `merge-held-staged` — With `MERGE_HEAD` present and no unmerged path (a refused merge commit), the same hold is returned and names `no unmerged path`.
- AC-3 `merge-held-other-commit-rows` — The two other `commit` returns (uncommitted fix of a finding; uncommitted change-folder files before a review round) hold the same way.
- AC-4 `merge-resolved-not-held` — With no `MERGE_HEAD` (the merge committed) every one of the three rows returns `commit` exactly as before, and with no merge and no dirty file no new key appears in the state.
- AC-5 `loop-names-the-hold` — `change-loop.mjs next` renders the hold in Portuguese and in English with the short sha, and `blocked/refused-commit` is unchanged.
- AC-6 `real-run` — `evidence.md` holds a real `next` on a scratch worktree with a merge left in progress (reads `blocked`) and after its commit (does not).

## Out of scope

- Committing, aborting or resolving the merge for the owner; reading a rebase or cherry-pick in progress; the agent's side of the refusal (`implementer-hand-off-end` is done); the `refused-commit` marker.

## Answered by triage

1. [project rules] Is the existing hold of a refused commit a model to reuse? → Yes: a `blocked` step with a `why`, rendered by a `blocked-why.*` key. (source: `plugins/openspec/hooks/deliver-check.mjs:3296`, `plugins/openspec/hooks/change-loop.mjs:454`)
2. [edges] Does a staged merge already raise `commit`? → Yes, its paths are dirty paths. (source: `plugins/openspec/hooks/deliver-check.mjs:308`)
3. [project rules] Is a real-run proof required? → Yes for a plan rule reacting to a failure: both paths. (source: `CLAUDE.md`, working rules)

## Questions asked

Answered by the coordinator's session on the owner's delegation, 2026-12-07.

1. [edges] Hold on any merge in progress or only with unmerged paths? → Any `MERGE_HEAD`, even fully staged.
2. [scope] Hold only the `commit` returns or every step? → Only the three `commit` returns.
