<!-- devkit-stage retro result=passed attempt=1 commit=154ba1868746dea159e8e424ca8b01ae947c89fc -->
## Retro: own-pr-auto-merge-before-assign-release

1. Went wrong: the first plan judged every pull request whose head holds `release.md`, so a further pull request of a delivered change and a pull request of another repository were refused; the new test file never called `fakeGitFile()` and ran on real git against its own plan. Review round 1 found all of it.
2. Better next time: before the plan approval, name every later run that still reaches the judged command (a delivered change, another repository), and have a separate agent read every count, list and claim against the diff before the last review round.
3. Remember: a rule on a merge command is planned from the runs that reach it, not only from the incident that asked for it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The loop asks for the release again on a later pull request of a delivered change | bug-class | followup | project |
| 2 | The merge rule's command and remote readers have known edges | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
A roadmap line for row N6 of `deliver-check.mjs`.
- before: no line
+ after: - [ ] delivered-change-release-asked-again (after: own-pr-auto-merge-before-assign-release) — found by own-pr-auto-merge-before-assign-release (2026-12-13): row N6 of `deliver-check.mjs` hands `assign-release` whenever a change with a `release.md` has no current release, so a further pull request of an already delivered, not yet archived change (a post-merge tick, the retro) is told to assign the release a second time; the loop should leave a change whose release note is already on the base alone, as the guard's merge rule does.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
A roadmap line for the open nits of the merge rule.
- before: no line
+ after: - [ ] merge-guard-reader-edges (after: own-pr-auto-merge-before-assign-release) — found by own-pr-auto-merge-before-assign-release (2026-12-13): open review nits of the `gh pr merge` release rule of `guard.mjs`: `gh pr -R o/r merge` and an inline `GH_REPO=o/r` are not judged as written and not declared as limits; `--help`, an echo or a comment holding the words is judged as a merge; a remote written `host:owner/name` without `git@`, or with a trailing slash, is not read, which can leave the clone's own pull request unjudged; and the 6 s bound of `gh pr view` is per merge, so two merges in one command can pass the hook's 10 s timeout.
- Answer: approved
- Applied: yes
