<!-- devkit-stage evidence result=passed attempt=1 commit=becf59a16606cab0923ccfcc6c94fb55460a562d -->
Commit: becf59a16606cab0923ccfcc6c94fb55460a562d (uncommitted changes)
# Evidence

The verified code is `becf59a1` plus the uncommitted edit of `plugins/openspec/hooks/train-head.test.mjs`
(two added lines, none removed). The test runs were made by the conducting session under the machine's slot;
their extracted lines are under `proof/`, each with a `.load` file. This verifier ran no test: it read those
files and ran the scope checks and `python3 scripts/check.py` itself.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1 (evidence gate) | `node scripts/test-suite.mjs --own-files` | pass: ran with env TMPDIR=/var/tmp/ds; `proof/gate-1-own-files.txt` holds the `selected` lines: `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/train-head.test.mjs`, `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/train-head.test.mjs`, `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/train-head.test.mjs`, `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/train-head.test.mjs`, `selected plugins/openspec/hooks/train-head.test.mjs by plugins/openspec/hooks/train-head.test.mjs`, `selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/train-head.test.mjs`; `suite: 6 files, 533 tests, 533 pass, 0 fail, 93.7s, concurrency 10`; exit 0; load `{ 3.00 4.32 4.45 }` |
| 1 (evidence gate) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run by the verifier at this commit) |

### Runs of the plan's tasks

| Task | Command | Result |
|---|---|---|
| 1.1 red at the base | `node --test --test-reporter=tap --test-name-pattern="^train-head-gate H11 an error after the command ran" plugins/openspec/hooks/train-head.test.mjs` on a copy of `origin/main` | pass: red on the base as the plan expects. `proof/red-base.txt`: H11-NAME `ok 1`, `# tests 1`, `# pass 1`, `# fail 0`, `# skipped 0`, `guard count at base: 0`, `diagnostic count: 0`, `exit: 0` (no guard, no diagnostic) |
| 1.3 normal user | `node --test --test-reporter=tap plugins/openspec/hooks/train-head.test.mjs` | pass: `proof/normal-user.txt`: `id -u: 501`, H11-NAME `ok 43`, `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`, `diagnostic count: 0`, `exit: 0` (47/47) |
| 1.4 forced root | the same whole-file command on a scratch copy whose H11 guard compares `0 === 0` | pass: H11 ran no body and printed its diagnostic on the forced copy, the other 46 tests passed, as the plan expects. `proof/forced-root.txt`: H11-NAME `ok 43`, the line `# H11 an error after the command ran does not hold as root: a folder of mode 0500 does not stop root`, `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`, `H25 diagnostic lines: 0`, `SKIP lines: 0`, `exit: 0` |
| 1.5 mutation | the one-test command on the forced copy with the guard line deleted | pass: no diagnostic without the guard on the forced copy, as the plan expects. `proof/mutant-no-guard.txt`: H11-NAME `ok 1`, `# tests 1`, `# pass 1`, `# fail 0`, `guard count in copy: 0`, `diagnostic count: 0`, `exit: 0` |
| 1.7 scope | `git diff --name-only origin/main`; `git diff --numstat origin/main -- plugins/openspec/hooks/train-head.test.mjs`; `git diff -U0 origin/main -- plugins/openspec/hooks/train-head.test.mjs`; `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/train-head.mjs`; `grep -rc` of the home path over `proof/`; `openspec validate train-head-chmod-tests-root-guard --type change --strict` | pass: the diff names only `plugins/openspec/hooks/train-head.test.mjs` and files under `openspec/changes/train-head-chmod-tests-root-guard/`; numstat prints `2	0`; the `-U0` diff is one hunk `@@ -806,0 +807,2 @@` of two added lines (the comment and the early return), right after H11-NAME's first line and before its `realGit(t);`; the quiet diff exits 0; the home path count is 0 in all ten proof files; validate prints `Change 'train-head-chmod-tests-root-guard' is valid`, exit 0 |
| 1.8 base | `git merge-base --is-ancestor origin/main HEAD` | pass: exit 0 |

### Criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | a normal user: H11-NAME runs its whole body and passes, asserting what it asserted | `proof/normal-user.txt`: as uid 501 the whole file ran, H11-NAME `ok 43` with no `# SKIP`, `diagnostic count: 0`, `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`. The `-U0` diff shows only two added lines after H11-NAME's first line and none removed, so the body and its assertions are unchanged. | pass |
| AC-2 | root (uid forced to 0): H11-NAME prints a `t.diagnostic` line naming H11; returns before creating a project; the file's other tests are unaffected | Diagnostic: `proof/forced-root.txt` holds the H11 diagnostic line with H11-NAME `ok 43`; `proof/red-base.txt` (no guard, count 0) and `proof/mutant-no-guard.txt` (guard deleted, count 0) show the line comes from the guard. Return before the project: the diff places the guard right before `realGit(t);` and `noted(...)`, and the forced run reports `ok` with the diagnostic; see the note below. Other tests: the forced run reports `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`, `H25 diagnostic lines: 0`. No run as root exists on this Mac; the uid is forced on a scratch copy instead (`requirements.md`). | pass |
| AC-3 | `python3 scripts/check.py` is clean, no `skip` option under `plugins/` | `python3 scripts/check.py` printed `all checks passed` and exited 0 at this commit. | pass |

### Note on root (task 1.6, H-4)

As root `process.getuid()` returns `0`, the value the forced copy gives the comparison: the copy changed only
the left side of `=== 0`, not the return or the diagnostic message `H11 an error after the command ran does
not hold as root: a folder of mode 0500 does not stop root`. The body then returns before `realGit(t)` and
`noted(...)`, so no project is made, no `chmod` runs and no assertion runs, and the test cannot fail as root.
`proof/forced-root.txt` shows that path (diagnostic printed, H11-NAME `ok`, 47/47). `proof/red-base.txt` and
`proof/mutant-no-guard.txt` show that without the guard no diagnostic is printed and the body runs.
`proof/normal-user.txt` shows the other value, false, running the body to a pass. Known limit: as root
H11-NAME is reported as pass, not skipped (ADR 0026 leaves no skipped-test shape), so only its diagnostic line
says it ran no body.
