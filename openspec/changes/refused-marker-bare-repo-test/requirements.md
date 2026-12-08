<!-- devkit-stage requirements result=passed attempt=1 commit=7fc1662b -->
# Requirements

## Request

> found by the test-coverage review of refused-marker-unwritable (2026-12-07), a nit: `refusedCommits` shares one `git rev-parse` between `--git-common-dir` and `--show-toplevel`, so a failing `--show-toplevel` (a bare repository) also drops the common directory's marker, with no test. Test: in `plugins/openspec/hooks/refused-commit.test.mjs`, a bare repository with a marker in the common directory still holds the push, red when the shared call drops it.

## Assumptions

Classification: domain=process type=bug flags=[] (confirmed by the coordinator on the owner's delegation, 2026-12-08)

- In a bare repository `git rev-parse --path-format=absolute --git-common-dir --show-toplevel` prints the common directory, then fails with `fatal: this operation must be run in a work tree` (exit 128); `git()` in `plugins/openspec/hooks/deliver-check.mjs` throws and discards the stdout, so `refusedCommits` returns `[]` and the push is not held. Checked by hand on a scratch bare repository.
- The fix in `plugins/openspec/hooks/deliver-check.mjs#refusedCommits` splits the call in two: `git rev-parse --path-format=absolute --git-common-dir` and `git rev-parse --path-format=absolute --show-toplevel`, each in its own `try`. A failing `--show-toplevel` leaves the working-tree fallback folder unread and keeps the common directory's marker; a failing `--git-common-dir` still gives `[]` (not a repository).
- Nothing else changes: the marker format, the reachable-from-`HEAD`-and-on-no-remote judgement, the `{ sha, lines }` result and the hold (`blocked`, `why: refused-commit`).
- The test goes in `plugins/openspec/hooks/refused-commit.test.mjs`: a bare repository whose `<git dir>/devkit-refused/<sha>` marker names a commit reachable from `HEAD` and on no remote; `refusedCommits(<bare dir>)` lists it. Red against the shared call, green after the split. No change to what an agent writes, so no real run of an agent is owed.
- Overlap: `refused-commit-auto-merge-on` (in flight) edits the same test file and the same reader; this change implements only after the coordinator's `GO`, then merges `origin/main` first.

## Acceptance criteria

- AC-1 `bare-repo-keeps-common-marker` — In a bare repository with a marker in its git directory for a commit reachable from `HEAD` and on no remote, `refusedCommits` returns that commit with its lines, so the push stays held; the test that says so is red when `--git-common-dir` and `--show-toplevel` share one `git rev-parse` call.
- AC-2 `not-a-repository-still-empty` — In a folder that is no repository, `refusedCommits` still returns `[]`.
- AC-3 `existing-hold-unchanged` — With a working tree, every judgement of `push-after-refused-commit` and `refused-marker-unwritable` is unchanged: their tests stay green.

## Out of scope

- A marker fallback for a bare repository's missing working tree; any change to the commit agent or the marker format; the auto-merge hold (`refused-commit-auto-merge-on`).

## Answered by triage

1. [scope] Does the fix split the two calls or only wrap the shared one? → The roadmap line names "the shared call"; splitting is the one way a failing `--show-toplevel` keeps the common directory. (source: `openspec/roadmaps/train.md:122`)
2. [project rules] Is a real run of an agent owed? → No: the change alters no agent text (`CLAUDE.md`, working rules).

## Questions asked

Answered by the coordinator's session on the owner's delegation, 2026-12-08: none needed; the request names the file, the case and the red condition.
