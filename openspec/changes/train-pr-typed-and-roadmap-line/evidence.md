<!-- devkit-stage evidence result=passed attempt=3 commit=01f5f96dd762643e650cf0932fa57bc1e355a0c5 -->
Commit: 01f5f96dd762643e650cf0932fa57bc1e355a0c5

# Evidence

## Verification

Change `train-pr-typed-and-roadmap-line`, verified at `01f5f96d` (the worktree was clean). This refreshes the evidence after the merge of `origin/main` (merge commit `2a351e74`; only `plugins/openspec/hooks/guard.test.mjs` conflicted, both sides appended at the end and both were kept). `roadmapOnlyHead` reads `git diff --name-only -z --no-renames <base>...<head>` and splits on NUL, and `guard.test.mjs` holds nine `roadmap line pr` tests. `/var/tmp/devkit-suite/whole-suite.lock` was absent before the test runs below. No gate was run in this verification: the gate rows copy the runs made after the merge (the own-files gate recorded in its proof file; `python3 scripts/check.py` reported as passed after the merge by the caller). Re-run here: the 23 guard tests and the real guard on the scratch project.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` | pass: the run was made with `--concurrency=3` after the base merge; its 65 `selected` lines and the `suite:` line are in `openspec/changes/train-pr-typed-and-roadmap-line/proof/own-files-gate.txt`; `suite: 65 files, 4590 tests, 4590 pass, 0 fail, 1149.4s, concurrency 3` |
| 1.4 | `python3 scripts/check.py` | pass: run after the base merge (reported by the caller, not re-run in this verification), `all checks passed` |

Red/green proof of the new rule:

- `openspec/changes/train-pr-typed-and-roadmap-line/proof/red.txt`: without the guard rule, 2 of the 6 `roadmap line pr` tests that existed then fail and the 4 negative ones pass (a first-round file; it does not cover the three later tests).
- `openspec/changes/train-pr-typed-and-roadmap-line/proof/red-two-dot.txt`: the merge-base test fails (1 test, 0 pass, 1 fail) when the diff is two-dot.
- `openspec/changes/train-pr-typed-and-roadmap-line/proof/green.txt`: 23 of 23 pass, the nine `roadmap line pr` tests and the conductor train pr tests. Re-run at `01f5f96d` with `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern="^(roadmap line pr|conductor train pr)" plugins/openspec/hooks/guard.test.mjs`: `tests 23`, `pass 23`, `fail 0`.
- The rename-into-roadmap test was seen red before the `-z --no-renames` fix (its assertion got no several-changes refusal, because git reported the rename as a roadmap file). That run was made once, interactively, and was not saved to a file: there is no proof file for it, and this is stated here instead of a transcript.

### Real run of the guard on a scratch git project

Not the unit tests: the real `plugins/openspec/hooks/guard.mjs bash` of this worktree, fed the hook's JSON on stdin, against a scratch git repository outside the worktree (two active changes `item-g` and `item-k`, `origin/main` set to `main`, the project's `schemas` copied, `schema: devkit`). Re-run at `01f5f96d` with a scratch driver outside the worktree. Branches: `roadmap-line` (changes only `openspec/roadmaps/coordinator.md`), `mixed` (that file plus `README.md`), `moved` (`notes.md` renamed to `openspec/roadmaps/other.md`). The command was `gh pr create --base main --head <branch> --title t --body b`.

| Head | Exit | Output |
| --- | --- | --- |
| `roadmap-line` | 0 | none |
| `mixed` | 2 | `devkit guard: several active OpenSpec changes (item-g, item-k); name the branch after the change before opening the PR.` |
| `moved` (rename into a roadmap file) | 2 | the same several-changes message |
| `nosuch` (a head that does not exist) | 2 | the same several-changes message |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `roadmap-line-pr-passes`: a head that differs from the default branch only by roadmap files is allowed with several active changes | Real guard on the scratch project above: head `roadmap-line` exited 0 with no output, with two active changes. Tests in the 23 of 23 run: "a head that changes only roadmap files opens its pull request with two, one or no active change" (exit 0 with two, one and no active change), "the head from -H, --head= and <owner>:<branch> is judged by its files too", "the diff is taken against the merge base, so a main that moved on after the branch was cut does not count as a change of the head" (red with a two-dot diff, `proof/red-two-dot.txt`) and "with no --head the checked-out branch is the head". | pass |
| AC-2 | `roadmap-line-pr-mixed-refused`: one more file outside the roadmap files keeps the refusal | Real guard: head `mixed` exited 2 with `devkit guard: several active OpenSpec changes (item-g, item-k); name the branch after the change before opening the PR.`, and head `moved` (a rename into a roadmap file, seen by its old path `notes.md`) exited 2 with the same message. Tests in the same run: "one file outside the roadmap files keeps the several-changes refusal and, with one active change, the review refusal", "a file that only looks like a roadmap file is not one", "a file renamed into a roadmap file still counts as a change of its old path", "an empty diff keeps the several-changes refusal"; all pass. | pass |
| AC-3 | `roadmap-line-pr-unreadable`: a head that cannot be compared is judged as before | Real guard: head `nosuch` exited 2 with the several-changes message. Test "a comparison that cannot be read (no origin default branch, or a head that does not exist) keeps the several-changes refusal" passes in the same run. | pass |
| AC-4 | `roadmap-line-pr-doc`: the "Review and evidence before the PR" row states it | Read `git diff main...HEAD -- docs/openspec-flow.md`: one line changed (the "Review and evidence before the PR" row); it now ends with "a pull request whose head differs from the default branch only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md`) is the owner's roadmap-line pull request and is judged by that alone, whatever changes are active, while an empty diff, any other file or a comparison that cannot be read keeps the judgement above". `python3 scripts/check.py` passed after the base merge. After the merge the row still holds the clause: `docs/openspec-flow.md` line 370 (found by its text) still ends with the roadmap-line clause above, and the diff against `main` is still one changed line there. | pass |
| AC-5 | `no-behaviour-change`: train heads, slice heads and change-branch pull requests behave as before | Read `git diff main...HEAD -- plugins/openspec/hooks/guard.mjs`: 13 added lines, none removed (unchanged by the merge); one new function `roadmapOnlyHead` (a read-only `git diff --name-only -z --no-renames <base>...<head>` through `gitRead`, false on any error, an empty list or a non-roadmap file) and one line `if (root && optedIn(root) && roadmapOnlyHead(root, head)) continue;` after the slice case and after the `train/<n>` case (which `continue`s for every train head) and before `changeAt`. Slice and train code is untouched, so those heads never reach the new line; a change-branch pull request reaches it only when its diff is roadmap files alone. The three-dot diff of the branch against `main` touches three files (`guard.mjs`, `guard.test.mjs`, `docs/openspec-flow.md`) outside the change folder (`guard.test.mjs` +98 lines). The recorded own-files gate (65 files, 4590 tests, 0 fail) includes the existing guard, train and slice tests. | pass |
