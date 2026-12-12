<!-- devkit-stage retro result=passed attempt=1 commit=d6a8730f989069e4fd1e88957a9448e9e8151a8e -->
## Retro: train-citation-scan-added-lines

1. Went wrong: the first plan read the added lines from `git diff` output and declared the diff settings that empty
   that output (`diff.external`, `GIT_EXTERNAL_DIFF`, a textconv driver) as an accepted limit. That let an unlanded
   citation pass a check that blocks, so review round 1 rejected the change and it cost a plan revision, a second
   phase and a second round. A gate run was also lost to a test that a spec rewrap had broken on `main`.
2. Better next time: a check that blocks names every way its input can come back empty and closes each one before the
   plan is approved; a failing `git` read is an error, never "nothing found".
3. Remember: empty output from `git diff` is not proof of no added line.

Eight early commits of this branch are authored `probe <probe@example.com>`: a test had leaked its placeholder git
author into the repository's local config. The coordinator removed it on 2026-12-12; the fix is the roadmap line
`test-leaks-git-author`.

Left open, filed as roadmap lines: a head file over 64 MiB is skipped by the citation scan without a word, as before
this change; `contentTouched` runs `git diff` without the new flags and can answer "not touched".

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A `git diff` read as data is shaped by the user's settings and needs the guard flags | bug-class | rule | project |
| 2 | A plan declared a fail-open path of a blocking check as an accepted limit | process-friction | rule | project |
| 3 | Commits of this branch carry the author `probe`, leaked by a test into the local git config | tooling | followup | project |

## Deferred

P1 and P2 are approved and not applied by this archive: the guard refused the edit of `docs/conventions.md` while a
sibling worktree's change had no recorded plan approval. The coordinator deferred both to the roadmap line
`conventions-git-diff-and-blocking-check-rules`; the guard's behaviour is the line
`guard-archive-branch-sibling-change` (`guard-shell-var-target-sibling-change` is about a target outside the
repository, so it does not cover it).

The four roadmap lines of this archive (Round 68: the two follow-ups and the two lines above) land with PR 594, the
archive of `archive-project-slug-scrub`, so that the archives of one train do not conflict at the end of the file.

## Proposed updates

### `docs/conventions.md` (bug-class)
A hook that reads `git diff` output as data passes the flags that keep the user's settings from hiding lines.
- before: (no rule)
+ after: A hook that reads `git diff` output as data passes `--no-ext-diff --no-textconv`, turns colour off and treats a
+ after: failing `git` as an error, never as an empty result.
- Answer: approved
  (delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")

### `docs/conventions.md` (process-friction)
A plan does not accept a fail-open path of a check that blocks.
- before: (no rule)
+ after: A plan of a check that blocks does not list a way to pass it unread as an accepted limit: it closes that way, or
+ after: asks the owner or their delegate by name before the plan approval.
- Answer: approved
  (delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")

### `openspec/roadmaps/coordinator.md` (tooling)
A roadmap line to find what sets the commit author `probe` on real branches.
- before: (no line)
+ after: - [ ] probe-author-on-real-commits — find what makes a real worktree commit as `probe <probe@example.com>` and stop
+ after: it; `main` holds commits under that author.
- Answer: rejected: duplicate of the roadmap line `test-leaks-git-author` (delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
