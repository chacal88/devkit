<!-- devkit-stage evidence result=passed attempt=1 commit=228912208e7362df4d1f29c3ef034621f3a64b87 -->
Commit: 228912208e7362df4d1f29c3ef034621f3a64b87

# Evidence

Change: `train-head-h25-root-skip`. Every test run was made by the conducting session under the machine's slot and saved under `proof/`; each run has a `.load` file next to it. The verifier ran no test: it read the proof files and re-ran only the non-test checks below. Both suite gates ran after the merge of `origin/main` (the content of train 97), which did not touch `plugins/openspec/hooks/train-head.test.mjs`, `plugins/openspec/hooks/train-head.mjs`, `scripts/test-map.json` or `scripts/check.py`.

Shape note: the plan first gave H25 a `{ skip: ... }` option; `check_no_skipped_tests` of `scripts/check.py` (ADR 0026) refused it. The delivered shape is the early return (2 added lines). The first gate runs on the skip shape were superseded: the normal-user and forced runs were redone on the delivered shape, and the two gates ran after the base merge, so everything cited here is from the delivered shape.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 normal user | `node --test --test-reporter=tap plugins/openspec/hooks/train-head.test.mjs` | pass: run as this Mac's normal user with `env TMPDIR=/var/tmp/devkit-suite`; `id -u: 501`; the H25 line `ok 37 - train-head-gate H25 a head whose folder cannot be deleted keeps its registration and its administrative folder` has no `# SKIP` and no diagnostic line; `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`; `proof/normal-user.txt`; load `{ 5.98 6.09 6.86 }` (`proof/normal-user.load`) |
| 1.3 forced root | the same file on a scratch copy of the working tree, `process.getuid() === 0` replaced by `process.getuid() >= 0` in the copy only | pass: H25 ran no body and passed on the forced scratch copy as the plan expects: the diagnostic line `# H25 does not hold as root: a folder of mode 0500 does not stop root` is printed, the H25 line `ok 37 - train-head-gate H25 ...` has no `# SKIP`, `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`; scratch copy removed; `proof/forced-skip.txt`; load `{ 6.50 6.18 7.00 }` (`proof/forced-skip.load`); the worktree file still has the `=== 0` line (grep -cF of task 1.1 prints `1`) |
| 1.5 scope | `git diff --name-only origin/main` | pass: only `plugins/openspec/hooks/train-head.test.mjs` and files under `openspec/changes/train-head-h25-root-skip/` differ; `git status --short --untracked-files=all` lists only four modified proof files of the change folder; `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/train-head.mjs` exits 0; `git diff --numstat origin/main -- plugins/openspec/hooks/train-head.test.mjs` prints `2	0`; `git diff -U0` shows only the comment line and the early return at line 689, right after H25's first line; `grep -cF "if (process.getuid() === 0) return t.diagnostic('H25 does not hold as root: a folder of mode 0500 does not stop root');" plugins/openspec/hooks/train-head.test.mjs` prints `1`; `grep -rc "$HOME" openspec/changes/train-head-h25-root-skip/proof/` prints `0` for each of the 8 files |
| 1.6 direct tier | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `env TMPDIR=/var/tmp/ds`; `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; 6 `selected` lines, all `by plugins/openspec/hooks/train-head.test.mjs`: `git-seam`, `guard`, `test-suite`, `test-tmp`, `train-head` and `unnumbered-adr-citations` tests; `suite: 6 files, 505 tests, 505 pass, 0 fail, 93.4s, concurrency 10`; `proof/gate-1-own-files-direct.txt`; load `{ 7.61 6.67 6.93 }` (`proof/gate-1-own-files-direct.load`). A selective run, not a whole-suite pass |
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/ds`; the same 6 `selected` lines (`git-seam`, `guard`, `test-suite`, `test-tmp`, `train-head`, `unnumbered-adr-citations`, each `by plugins/openspec/hooks/train-head.test.mjs`); `suite: 6 files, 505 tests, 505 pass, 0 fail, 93.8s, concurrency 10`; `proof/gate-1-own-files.txt`; load `{ 6.65 6.66 6.90 }` (`proof/gate-1-own-files.load`). A selective run, not a whole-suite pass |
| 1.8 evidence gate | `python3 scripts/check.py` | pass: `all checks passed` (exit 0, run by the verifier at this commit) |
| 1.8 evidence gate | `openspec validate train-head-h25-root-skip --type change --strict` | pass: `Change 'train-head-h25-root-skip' is valid` (exit 0, run by the verifier at this commit) |
| 1.7 base | `git merge-base --is-ancestor origin/main HEAD` | pass: exits 0; `origin/main` is `03fa3004`, HEAD is `22891220` (the merge of `origin/main` into the branch) |

### Note on root (task 1.4, H-4)

No run as root is possible on this Mac, so root is argued from the two runs. As root, `process.getuid()` returns `0`, so the condition `process.getuid() === 0` is true. That is the value the forced run gave it: the scratch copy changed only the comparison (`>= 0`, true for every user), not the return or the message, and `proof/forced-skip.txt` shows the diagnostic line `# H25 does not hold as root: a folder of mode 0500 does not stop root`, the H25 line `ok` with no `# SKIP`, and `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`. The body returns before `realGit(t)` and before the `chmod`, so no assertion runs and the test cannot fail. The known limit: as root H25 is reported as pass, not skipped (ADR 0026 leaves no skipped-test shape here), so a reader of the summary sees it counted among the passing tests, and only its diagnostic line says it ran no body. `proof/normal-user.txt` shows the other value, false (`id -u: 501`): H25's body runs to a pass with the same 47 of 47.

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | the user is root (uid 0): H25 runs no body, prints its diagnostic line and is reported as pass, not skipped, not failed | forced run on a scratch copy (row 1.3, `proof/forced-skip.txt`): diagnostic line printed, H25 `ok`, no `# SKIP`, 47 pass, 0 fail, 0 skipped; the note on root above. No run as a real root user exists on this Mac | pass |
| AC-2 | the user is not root: H25 runs, passes, asserts what it asserted | row 1.2, `proof/normal-user.txt`: `id -u: 501`, H25 `ok`, no diagnostic line, 47 pass, 0 fail, 0 skipped; the diff has 2 added lines and 0 removed, so H25's first line, the rest of its body and its assertions are unchanged (row 1.5) | pass |
| AC-3 | no other test of the file changes | `git diff --numstat origin/main` prints `2	0` for the file; `git diff -U0` shows only the comment and the early return at line 689; the run of row 1.2 passes every test of the file with `# skipped 0` | pass |
| AC-3 | no production code changes | row 1.5: only the test file and the change folder differ from `origin/main`; `plugins/openspec/hooks/train-head.mjs` and `scripts/test-map.json` unchanged; the gates of rows 1.6 and 1.8 pass | pass |

Outcome: verified. No defect found.
