<!-- devkit-stage evidence result=passed attempt=2 commit=948972cc32901d147c1d7b1445a47418d7ec3ad3 -->
Commit: 948972cc32901d147c1d7b1445a47418d7ec3ad3

# Evidence

Change: `refused-folder-not-staged` (devkit-lite script), second delivery. Verified at the commit above (`49a85604` merged `origin/main`, train 101, `43732e40` records the second approval, `948972cc` is the implementation: `guard.mjs`, `guard.test.mjs`, `plugins/openspec/README.md`, `docs/openspec-flow.md`). No uncommitted change outside `openspec/`. Every proof below is a run of this second delivery (`proof/r2-*`); the first delivery's files without the `r2-` prefix are superseded history and are not cited. No test suite was run by this verification: it read the saved runs, hand-ran the hook (task 2.3), ran `python3 scripts/check.py` and the two `grep` checks of task 1.6.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: 13 `selected` lines in `proof/r2-gate-1.txt` (tier direct, no whole-suite line); `suite: 13 files, 1171 tests, 1171 pass, 0 fail, 213.9s, concurrency 3` |
| 1.9 | `python3 scripts/check.py` | train: proven by the train record (the run in `proof/r2-gate-1.txt` also reads `all checks passed`, `check 0`; run again by this verification: `all checks passed`, exit 0) |
| 2.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: 70 `selected` lines in `proof/r2-gate-2.txt` (no whole-suite line), the evidence gate after the last base merge `49a85604`; `suite: 70 files, 5081 tests, 5081 pass, 0 fail, 1304.2s, concurrency 3` |
| 2.9 | `python3 scripts/check.py` | train: proven by the train record (the run in `proof/r2-gate-2.txt` also reads `all checks passed`, `check 0`) |
| 1.3 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs` | pass: red run `proof/r2-1.3-red.txt` (rule of the first delivery): `suite: 1 files, 14 tests, 8 pass, 6 fail`, T7, T8, T9, T10, T12 and T14 fail, T1 to T6, T11 and T13 pass, as the plan says; green run `proof/r2-1.4-green.txt` (the rule in): `suite: 1 files, 14 tests, 14 pass, 0 fail, 5.3s`; again after the base merge `proof/r2-2.1-after-merge.txt`: `suite: 1 files, 14 tests, 14 pass, 0 fail, 5.0s` |
| 1.4 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` | pass: whole `guard.test.mjs`, second `suite:` line of `proof/r2-1.4-green.txt`: `suite: 1 files, 291 tests, 291 pass, 0 fail, 72.6s, concurrency 3` |
| 2.2 | `DEVKIT_SUITE_GIT=real env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs` | pass: real git, `proof/r2-2.2-real-git.txt`, T1 to T14; `suite: 1 files, 14 tests, 14 pass, 0 fail, 5.7s, concurrency 3` |
| 1.6 | `grep -F -c 'git commit` that would take a path under `.claude/devkit-refused/`' plugins/openspec/README.md docs/openspec-flow.md` | pass: 1 for each file (counted at this commit) |
| 1.6 | `grep -F -c 'git commit` while a path under `.claude/devkit-refused/` is staged' plugins/openspec/README.md docs/openspec-flow.md` | pass: 0 for each file (counted at this commit) |
| 1.5 | thirty scratch-edit red runs S1 to S30, `proof/r2-1.5-S<n>.txt`, all in `proof/r2-1.5-seams.txt` | pass: all 30 fail the tests their row names; S4 was redone on the `-C` line of `stagedMarkerViolation` (line 1136) and fails T1, T5 and T13 (`suite: 1 files, 14 tests, 11 pass, 3 fail`), line restored with the diff sha256 unchanged |

The `selected` lines of the two selective gates are in `proof/r2-gate-1.txt` and `proof/r2-gate-2.txt`; `plugins/openspec/hooks/guard.test.mjs` is selected in both. The `devkit.delivery.train` of `origin/main` is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`; this branch does not edit that key.

### Acceptance criteria

Tests T1 to T14 are the `refused-folder-not-staged T<n>` tests of `plugins/openspec/hooks/guard.test.mjs`. Seams S1 to S30 are the scratch-edit red runs of `tasks.md` H-4 (`proof/r2-1.5-S<n>.txt`). "Real run case n" is case n of `proof/r2-real-run-hook.txt`: the hook run by hand on real git 2.53.0 (`node plugins/openspec/hooks/guard.mjs bash`, one PreToolUse JSON per case) in a scratch opted-in repository (`schema: devkit-lite`, with `openspec/changes/archive`) under `/var/tmp`, removed after; all 11 cases gave the expected exit code, in order 0, 2, 2, 2, 2, 0, 0, 2, 0, 2, 0.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `staged-marker-refused`: a `git commit` whose index holds a path under `.claude/devkit-refused/` is refused with a reason naming the path; red when the rule is removed | T1 (root, subfolder, chain, `cd`, `-C`) and T6 (exact message) pass in `proof/r2-1.4-green.txt` and on real git in `proof/r2-2.2-real-git.txt`; red without the rule: S1 and S2 fail T1 and T6, S3 fails T1 and T6; the first delivery's rule leaves T1 and T6 green (`proof/r2-1.3-red.txt`). Real run case 2 (`git add -f <marker> && git commit`) exit 2, stderr names the path. S4 (the `-C` of the segment's directory, redone on the copy in `stagedMarkerViolation`) fails T1, T5 and T13 | pass |
| AC-2 | `unstaged-marker-allowed`: the same path present but not staged does not stop a commit | T2 green in every run; S6 (index replaced by `ls-files --cached --others`) fails T2. Real run case 1 (marker in the tree, `a.txt` staged, `git commit -m x`): exit 0, empty stderr | pass |
| AC-3 | `opt-out-allowed`: in a project that has not opted in the staged path is not refused | T3 green; S5 (opt-in check removed from the segment) fails T3 | pass |
| AC-4 | `bypass-allowed`: with `DEVKIT_BYPASS=1` the staged path is not refused | T4 green (hook env lets it through, a command prefix does not); the bypass is the dispatch's own, so it has no seam (plan H-4). Real run case 9 (case 2 with `DEVKIT_BYPASS=1`): exit 0 | pass |
| AC-5 | `unreadable-allowed`: a directory that is not a git repository, or where `git diff --cached` fails, does not refuse | T5 (no repository, unreadable index) and T13 (missing directory, for an add and a `commit -a`) green; S7 fails T5 and T13, S20 fails T13 | pass |
| AC-6 | `reason-names-path`: the refusal reason is English and names the path and the rule | T6 pins the exact ASCII message; T7, T10 and T14 pin the other two sentences. Real run cases 2, 3, 4, 5, 8 and 10: stderr is one of the three sentences of H-1, each naming the path (`.claude/devkit-refused/<sha>` or `.claude`) and ADR 0055. The README and `docs/openspec-flow.md` row greps above give 1 and 0 | pass |
| AC-7 | `same-command-add-refused`: a `git add` segment with a pathspec under the folder, in a command holding a `git commit`, is refused; `git add a.txt && git commit` still allowed | T7 green (subfolder, `-C`, normal file allowed); S8 (add segments not read) fails T7 and T8, S9 (pathspec not resolved) fails T7 and T8. Real run case 2: exit 2 | pass |
| AC-8 | `folder-pathspec-refused`: `.claude` and `.claude/devkit-refused` (normalized) refused; `.claude/settings.json` and `.claude-other` allowed | T8 green; S10 fails T8, T12 and T14, S11 (the `.claude` boundary) fails T8 and T12. Real run cases 3 and 8 (`git add .claude`, `git add ".claude"`): exit 2 | pass |
| AC-9 | `commit-pathspec-refused`: a `git commit` pathspec (after `--` or plain) is refused; an option value and another pathspec allowed | T9 green; S13 (short option value) fails T9 and T14, S14 (long option value) fails T9, S15 (paths after `--`) fails T7, T9 and T14. Real run case 4 (`git commit -m x -- <marker>`): exit 2 | pass |
| AC-10 | `commit-all-tracked-refused`: `git commit -a`/`--all` (folded too) refused when a marker is tracked; allowed with none tracked | T10 green; S16 (folded `-a`), S17 (`--all`), S18 (optional value letter) and S19 (tracked read) each fail T10. Real run case 5 (marker committed, `git commit -am x`): exit 2; case 6 (none tracked): exit 0 | pass |
| AC-11 | `add-alone-allowed`: a command with no `git commit` segment is not refused, whatever its `git add` stages | T11 green (the next commit reads the index); S12 (commit check removed) fails T11. Real run case 7 (`git add -f <marker>` alone): exit 0 | pass |
| AC-12 | `unparsed-pathspec-allowed`: a variable, glob, `$(...)`, a quoted token with `$`, backtick, glob, whitespace or operator, and a partly quoted token are not judged from the text; the index read still refuses the next commit | T12 green (limit pinned by its allowed half; a glob under the folder and `.claude` refused); S23 to S29 each fail T12 (S24 also T14). Real run case 11 (`git add "$M" && git commit`, `$M` unset in the hook): exit 0 | pass |
| AC-13 | `plain-quoted-pathspec-refused`: a pathspec wholly in matching quotes with nothing special inside is read as its content (`".claude"`, `'<marker>'` refused; `"a.txt"` and a quoted `-m` value allowed) | T14 green (exact stderr, other quoted text stays blanked); S21, S22 and S30 fail T14, S10 and S24 also fail it. Real run cases 8 (`".claude"`) and 10 (`'<marker>'`): exit 2 | pass |

### Defects

1. Resolved: the first scratch run of seam S4 edited the copy of the `-C` line in `testBranchViolation` (line 1060) and passed all 14 tests. The redo on the copy in `stagedMarkerViolation` (line 1136) fails T1, T5 and T13 (`proof/r2-1.5-S4.txt`, `== S4` in `proof/r2-1.5-seams.txt`).
2. Resolved: task 2.3 is ticked by the conductor.
3. The base merge is due after review round 2 and before the delivery.
