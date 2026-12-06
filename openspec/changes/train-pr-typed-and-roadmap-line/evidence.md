<!-- devkit-stage evidence result=passed attempt=1 commit=b83d546d565335d28fa804b805b977ce80e3e39e -->
Commit: b83d546d565335d28fa804b805b977ce80e3e39e

# Evidence

## Verification

Change `train-pr-typed-and-roadmap-line`, verified at `b83d546d` (the worktree was clean). `whole-suite.lock` was absent before and after every run below. No `--own-files` gate and no whole-suite run was made in this verification; the gate row copies the run recorded in the proof file.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` | pass: the run was made with `--concurrency=3` on the product state of `b83d546d`; its 65 `selected` lines and the `suite:` line are in `openspec/changes/train-pr-typed-and-roadmap-line/proof/own-files-gate.txt`; `suite: 65 files, 4580 tests, 4580 pass, 0 fail, 1099.9s, concurrency 3` |
| 1.4 | `python3 scripts/check.py` | pass: printed `all checks passed` |

Red/green proof of the new rule: `openspec/changes/train-pr-typed-and-roadmap-line/proof/red.txt` (without the guard rule, 2 of the 6 `roadmap line pr` tests fail, the 4 negative ones pass) and `openspec/changes/train-pr-typed-and-roadmap-line/proof/green.txt` (20 of 20 pass with it).

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `roadmap-line-pr-passes`: a head that differs from the default branch only by roadmap files is allowed with several active changes | Ran `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern="^roadmap line pr" plugins/openspec/hooks/guard.test.mjs`: 6 tests, 6 pass, 0 fail; the tests "a head that changes only roadmap files opens its pull request with two, one or no active change" and "the head from -H, --head= and <owner>:<branch> is judged by its files too" cover AC-1 (exit 0 with two, one and no active change, and for every head flag form). Also ran the real `guard.mjs bash` on a scratch git project (two active changes `item-g`, `item-k`, `origin/main` set, branch `roadmap-line` changing only `openspec/roadmaps/coordinator.md`): `gh pr create --base main --head roadmap-line ...` exited 0 with no output. | pass |
| AC-2 | `roadmap-line-pr-mixed-refused`: one more file outside the roadmap files keeps the refusal | Tests "one file outside the roadmap files keeps the several-changes refusal and, with one active change, the review refusal", "a file that only looks like a roadmap file is not one" and "an empty diff keeps the several-changes refusal" pass (same run, 6 of 6). Real guard on the scratch project: branch `mixed` (the roadmap file plus `README.md`) exited 2 with `devkit guard: several active OpenSpec changes (item-g, item-k); name the branch after the change before opening the PR.` | pass |
| AC-3 | `roadmap-line-pr-unreadable`: a head that cannot be compared is judged as before | Test "a comparison that cannot be read (no origin default branch, or a head that does not exist) keeps the several-changes refusal" passes (same run). Real guard on the scratch project: `--head nosuch` (a head that does not exist) exited 2 with the same several-changes message. | pass |
| AC-4 | `roadmap-line-pr-doc`: the "Review and evidence before the PR" row states it | Read `git diff main -- docs/openspec-flow.md`: one line changed (line 370, the "Review and evidence before the PR" row); it now ends with "a pull request whose head differs from the default branch only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md`) is the owner's roadmap-line pull request and is judged by that alone, whatever changes are active, while an empty diff, any other file or a comparison that cannot be read keeps the judgement above". `python3 scripts/check.py` printed `all checks passed`. | pass |
| AC-5 | `no-behaviour-change`: train heads, slice heads and change-branch pull requests behave as before | Read `git diff main -- plugins/openspec/hooks/guard.mjs`: 13 added lines and none removed; one new function `roadmapOnlyHead` (a read-only `git diff --name-only <base>...<head>` through `gitRead`, false on any error, an empty list or a non-roadmap file) and one line `if (root && optedIn(root) && roadmapOnlyHead(root, head)) continue;` placed after the slice case and after the `train/<n>` case (which `continue`s for every train head) and before `changeAt`. No slice or train code is touched, so those heads never reach the new line; a change-branch pull request reaches it only when its diff is roadmap files alone. The recorded own-files gate (65 files, 4580 tests, 0 fail) includes the existing guard, train and slice tests. | pass |
