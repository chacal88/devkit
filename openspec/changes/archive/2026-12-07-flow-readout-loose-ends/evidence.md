<!-- devkit-stage evidence result=passed attempt=1 commit=bb4151db0d923a30d52ca7bc3690c7060e811084 -->
Commit: bb4151db0d923a30d52ca7bc3690c7060e811084

# Evidence

Change: `flow-readout-loose-ends`. The plan was approved by the coordinator under the owner's delegation of plan approvals (not typed by the owner). `origin/main` was 9d6ed0cc throughout; there was no base merge between the gates and this head. Both gates ran on the default fake git.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='head is not pushed' plugins/openspec/hooks/flow-check.test.mjs` | pass: red under the mutation (`AssertionError [ERR_ASSERTION]: no file list was asked for`, `tests 1 / pass 0 / fail 1`, mutation diff and failing lines in `proof/red-mutation.txt`), green after the undo (pass 1, fail 0, as reported by the run's operator; the proof file holds the red run only) |
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: 6 selected files (`flow-check`, `git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`, each under `plugins/openspec/hooks/`, all "by plugins/openspec/hooks/flow-check.test.mjs"); `suite: 6 files, 683 tests, 683 pass, 0 fail, 83.9s, concurrency 10`; `selected` lines in `proof/gate-direct.txt` |
| 2.1 | `node scripts/test-suite.mjs --own-files` | pass: the same 6 selected files; `suite: 6 files, 683 tests, 683 pass, 0 fail, 82.8s, concurrency 10`; `selected` lines in `proof/gate-own-files.txt` |
| 2.2 | `git diff --name-only origin/main -- plugins/openspec/hooks/flow-check.mjs scripts/test-map.json` | pass: printed nothing |
| 2.2 | `git diff origin/main -- plugins/openspec/hooks/flow-check.test.mjs` | pass: one hunk replaces the `Invariant (T1 to T8):` comment line with `Invariant:` (the only removed line, a comment), and one hunk adds the new case and its comment (19 added lines, none removed) |
| 2.3 | `openspec validate flow-readout-loose-ends --type change --strict --no-interactive` | pass: `Change 'flow-readout-loose-ends' is valid` (info: `skip_specs` is set, zero deltas accepted) |
| 2.3 | `python3 scripts/check.py` | pass: `all checks passed` |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | a conducted train change whose local head is ahead of its pull request's head reads `not-pushed` with no `pulls/<n>/files` call; after the push it is not `not-pushed` and asks for the file list | case `flow-check delivery train: a conducted change whose head is not pushed reads not-pushed and asks for no file list` (read in the diff): commits locally, asserts the readout starts `['delivery', 'not-pushed']` and that no recorded `gh api` call matches `/pulls/<n>/files`; then pushes, asserts the second field is not `not-pushed` and at least one files call was recorded. Both halves are in one case. Green inside both gates (rows 1.4 and 2.1, 683 of 683 tests passing) | pass |
| AC-2 | the case goes red when `openspecOnly?.(pr)` is moved before the `not-pushed` return | mutation applied and undone in the worktree (row 1.2): red on `no file list was asked for` (actual: one `api repos/{owner}/{repo}/pulls/11/files` call), diff in `proof/red-mutation.txt`; `git diff --name-only origin/main -- plugins/openspec/hooks/flow-check.mjs` printed nothing after the undo (row 2.2). The green run after the undo is the operator's report, not a file under `proof/` | pass |
| AC-3 | the invariant comment no longer cites `T1` to `T8`; the rest is unchanged | `grep -c 'T1 to T8' plugins/openspec/hooks/flow-check.test.mjs` printed `0`; the diff changes only the `(T1 to T8)` part of that line and the continuation line is untouched | pass |
| AC-4 | no behaviour changes | `flow-check.mjs` and `scripts/test-map.json` are not in the diff (row 2.2); the test file's only removed line is the comment of AC-3, so no existing case was edited, and they passed in both gates (rows 1.4, 2.1) | pass |
