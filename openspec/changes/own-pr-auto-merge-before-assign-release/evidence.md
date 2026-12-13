<!-- devkit-stage evidence result=passed attempt=2 commit=479c573937418d0d8fe30c9b181b13cd04919d26 -->
Commit: 479c573937418d0d8fe30c9b181b13cd04919d26

# Evidence: own-pr-auto-merge-before-assign-release

## Verification

The verifier ran no test suite or test file. Every test result below is read from the files under `proof/`, each with
the `HEAD` it was run at. At the commit above the
verifier ran `check.py`, the two `--check` commands, `openspec validate` and read-only git commands. From `8c985aea` (the
merge of train 130, where the current gate ran) to that commit, nothing outside `openspec/` changed. `<worktree>` stands
for the change's worktree.

### Gates

Every test run of the gate used the prefix `TMPDIR=/var/tmp/d`. The first run of the evidence gate was red and is kept
as its own row. The later rows of the same command are green; the last of them is the gate's result at the current code.

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate, first run (red, kept) | `node scripts/test-suite.mjs --own-files --concurrency=3` | fail: red at `5315a4f0`, prefix `TMPDIR=/var/tmp/d`; `suite: 79 files, 5389 tests, 5387 pass, 2 fail, 1229.2s, concurrency 3`, exit 1. The two failures were the two map-pin tests of the suite's own test file, named in `proof/gate-evidence-red.txt`. Fixed by H-6b (task 1.14, `cdf8e68c`). The 79 `selected` lines and the failures are in `proof/gate-evidence-red.txt` |
| evidence gate, before review round 1 (task 1.13, kept) | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: at `cdf8e68c`, prefix `TMPDIR=/var/tmp/d`, fake git; `suite: 79 files, 5389 tests, 5389 pass, 0 fail, 1209.1s, concurrency 3`, exit 0. `proof/gate-evidence.txt` has since been made again; the `selected` lines of this run are that file at commit `7c8313c2` |
| evidence gate, after review round 1 and the train 130 merge (tasks 2.4, 1.13) | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: at `8c985aea`, prefix `TMPDIR=/var/tmp/d`, fake git; `suite: 79 files, 5473 tests, 5473 pass, 0 fail, 1212.6s, concurrency 3`, exit 0. The 79 `selected` lines are in `proof/gate-evidence.txt`; `guard-pr-merge.test.mjs`, `guard.test.mjs`, `test-tmp.test.mjs` and `test-suite.test.mjs` are among them |
| map pins (task 1.14) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-suite.test.mjs` | pass: at `cdf8e68c`, prefix `TMPDIR=/var/tmp/d`; a named file, so no `selected` line; `suite: 1 files, 157 tests, 157 pass, 0 fail, 34.4s, concurrency 3` (`proof/map-pins.txt`) |
| new file on real git (task 1.7) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` | pass: at `f721d352` with the change uncommitted, before the merge of train 129, prefix `TMPDIR=/var/tmp/d`; a named file, so no `selected` line; `suite: 1 files, 31 tests, 31 pass, 0 fail, 13.6s, concurrency 3` (`proof/real-git.txt`) |
| new file (task 1.6) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` | pass: at `f721d352` with the change uncommitted, prefix `TMPDIR=/var/tmp/d`; `suite: 1 files, 31 tests, 31 pass, 0 fail, 13.9s, concurrency 3` (`proof/after-counts.txt`) |
| guard tests (task 1.6) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` | pass: at `f721d352` with the change uncommitted, prefix `TMPDIR=/var/tmp/d`; `suite: 1 files, 341 tests, 341 pass, 0 fail, 80.3s, concurrency 3`, the count of `proof/before-counts.txt` (`proof/after-counts.txt`) |
| lone-file scan (task 1.6) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-tmp.test.mjs` | pass: at `f721d352` with the change uncommitted, prefix `TMPDIR=/var/tmp/d`; `suite: 1 files, 12 tests, 12 pass, 0 fail, 0.5s, concurrency 3` (`proof/after-counts.txt`) |
| new file, at HEAD (tasks 2.2, 2.2b) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` | pass: at `479c5739`, load 2.15; `suite: 1 files, 77 tests, 77 pass, 0 fail, 23.5s, concurrency 3`, exit 0 (`proof/final-counts.txt`) |
| new file on real git, at HEAD (tasks 2.2, 2.2b) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` | pass: at `479c5739`, load 2.28; `suite: 1 files, 77 tests, 77 pass, 0 fail, 41.2s, concurrency 3`, exit 0 (`proof/final-counts.txt`) |
| guard tests, at HEAD (task 2.2) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` | pass: at `479c5739`, load 2.39; `suite: 1 files, 341 tests, 341 pass, 0 fail, 98.8s, concurrency 3`, exit 0, the count of `proof/before-counts.txt` (`proof/final-counts.txt`) |
| lone-file scan, at HEAD (exit criterion) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-tmp.test.mjs` | pass: at `479c5739`, load 2.52; `suite: 1 files, 12 tests, 12 pass, 0 fail, 0.6s, concurrency 3`, exit 0 (`proof/final-counts.txt`) |
| language and links (task 1.11) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at `479c5739`; the same in `proof/checks.txt` (at `852c2cfa`) |
| catalog (task 1.12) | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier at `479c5739`; also in `proof/checks.txt` |
| agents (task 1.12) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run by the verifier at `479c5739`; also in `proof/checks.txt` |
| plan validation (exit criterion) | `openspec validate own-pr-auto-merge-before-assign-release --type change --strict` | pass: `Change 'own-pr-auto-merge-before-assign-release' is valid`, exit 0, run by the verifier at `479c5739` |
| merge check | merge of `origin/main` (train 130) | pass: `merge-check.json` says `"result": "green"` for merge `8c985aea561f1e89fdd9b22529e3ffc0e95005c8` |

The rows above at `f721d352` are runs from before review round 1. The runs of those files at the current code are the
rows marked "at HEAD", read from `proof/final-counts.txt`; each names one file, so none has a `selected` line.

### Acceptance criteria

Each name in quotes is the rest of a test name of `plugins/openspec/hooks/guard-pr-merge.test.mjs` after the prefix
`own-pr-auto-merge-before-assign-release AC-n`. The green gate at `8c985aea` ran the file on the fake git, and the file
is unchanged since. The hook tests run `node guard.mjs bash` with a fake `gh`.

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `unassigned-merge-refused`: with and without `--auto`, an unassigned release at the head blocks the merge, naming the change, the state and the release step's command | **With `--auto`**: "with --auto an unassigned note at the head refuses the merge naming the change and the step, and the step commit as the head passes". **Without `--auto`**: "without --auto the direct merges gh pr merge 7 --squash and gh pr merge 7 are refused while unassigned and pass once assigned". In a train project the reason names boarding first: "in a project with a delivery train the reason says to board first, then the step for a change delivered alone". Real `gh`, PR 270 as it stood: exit 2, naming the change, `unassigned` and `release-merge.mjs --assign --base main` (`proof/real-run.txt` (a)) | pass |
| AC-2 | `stale-merge-refused`: blocked when assigned but `origin/<base>` has moved, and when the release lines were edited by hand | **Base moved**: "an assigned release is refused as stale once origin/main moves and passes before the move" and "a packs: [] note passes while origin/main is in the head and is stale once the base moves". **Edited by hand**: "a pack version set by hand at the head is refused naming the manifest, and the lines the step writes pass" | pass |
| AC-3 | `assigned-merge-passes`: assigned and current at the head passes, even when the local HEAD differs; an assignment only local is blocked | **Assigned and current, local HEAD differs**: "the assigned head passes with --auto and direct while the local HEAD is later, and the commit before the step is refused". **Assignment only local**: "an assignment made only locally is refused as unassigned, and passes once the pull request head is the step commit" | pass |
| AC-4 | `untouched-merges-pass`: `--disable-auto`, no `release.md`, no `devkit.release_tag`, a project that did not adopt devkit and a train's pull request are not blocked | **`--disable-auto`**: "--disable-auto on an unassigned head passes silently with no gh call, and --auto on the same head is refused". **No `release.md`**: "a change with no release.md passes, and the same change with the note is refused". **No `devkit.release_tag`**: "a config with no devkit.release_tag passes with no gh call, and one with it is refused". **Not adopted**: "a spec-driven project and a folder with no openspec pass silently with no gh call, and devkit-lite is refused". **Train's pull request**: "the train pull request passes with the train loop --auto merge and with the direct merge, and the same commit under head feat is refused"; real `gh`, PR 639 of `train/130` with `--match-head-commit` and `2>&1 \| tail -5`: exit 0, no stderr (`proof/real-run.txt` (d)) | pass |
| AC-5 | `named-merge-judged`: a merge naming the pull request by number or branch from another checkout gets the verdict of the change's own worktree | **By number**: "by number from a checkout on main the verdict and reason are those of the change worktree, refused then passing once assigned". **By branch** (also by URL and with no selector): "by branch and by URL from a checkout on main give the same verdicts, and with no selector gh is asked with no positional word" | pass |
| AC-6 | `unreadable-input-refused`: each of the four unreadable inputs of A8 blocks the merge with its own reason, and `--disable-auto` passes in each | **View failed**: "a failed pull request view is refused quoting the gh error line, and --disable-auto passes". **Head not fetched**: "a head that is not fetched is refused naming git fetch origin feat, and --disable-auto passes". **`release.md` cannot be parsed**: "a release.md with no packs line is refused naming the file and the reader message, and --disable-auto passes". **`origin/<base>` missing**: "a missing origin/main is refused naming git fetch origin main, and --disable-auto passes". All four together: "--disable-auto passes with a failed view, an unfetched head, an unparsable note and a missing base, each refused with --auto". Real calls: a number with no pull request, `gh pr merge 999999 --auto 2>&1 \| tail -5`, exit 2 with the unreadable-view reason quoting `gh`'s line (`proof/real-run.txt` (f)), and `gh pr merge 999999 --disable-auto`, exit 0 (g) | pass |

The rules the plan added after review round 1 (a delivered change and another repository's pull request are not judged)
have their own tests in the same file, for example "a further pull request of a delivered change with no ADR passes, and
one whose note main does not hold is refused" and "gh pr merge 5 -R other/repo with a head the clone lacks passes, and
the own repository under the same command is refused".

### Real hook calls

`proof/real-run.txt`, redone on the code of `8b7425b1`: payloads to `node plugins/openspec/hooks/guard.mjs bash`; the
hook only judges and no merge ran. `guard.mjs` and `deliver-check.mjs` are unchanged since that commit. Case (c), the tick
of a delivered change, used a stubbed `gh` with real git because no such pull request exists.

| Case | Command | Exit | Time |
| --- | --- | --- | --- |
| (a) PR 270 as it stood, refused | `gh pr merge 270 --auto --merge` | 2 | 1.3 s |
| (b) PR 271, a further pull request of a delivered change | `gh pr merge 271 --auto --merge` | 0 | 0.6 s |
| (c) tick of a delivered change, stubbed `gh` | `gh pr merge 7 --auto --merge` | 0 | 0.1 s |
| (c) counterfactual, guard of review round 1 (`9a858b92`) | the same | 2 | 0.4 s |
| (d) train form, PR 639 | `gh pr merge 639 --auto --merge --match-head-commit 7467b015bd616692be619538998af76ea7314a7d 2>&1 \| tail -5` | 0 | 0.6 s |
| (e) another repository | `gh pr merge 1 -R cli/cli --auto` | 0 | 0.9 s |
| (f) a number with no pull request, refused | `gh pr merge 999999 --auto 2>&1 \| tail -5` | 2 | 0.5 s |
| (g) `--disable-auto` | `gh pr merge 999999 --disable-auto` | 0 | 0.0 s |

### Red halves

- `proof/red-new-file.txt`: the new file before the guard edit, at `bef05e63`;
  `suite: 1 files, 30 tests, 0 pass, 30 fail, 5.6s, concurrency 3`, exit 1.
- `proof/red-shell-syntax.txt`: T-24b against the first segment reader, at `f721d352` with it uncommitted;
  `suite: 1 files, 31 tests, 30 pass, 1 fail, 13.3s, concurrency 3`, exit 1.
- `proof/red-round1.txt`, the rules of review round 1, each with `guard.mjs` unchanged: at `61bd79d2`,
  `suite: 1 files, 67 tests, 52 pass, 15 fail, 17.4s, concurrency 3`; a second run after the pinned field list gained
  `url`, `suite: 1 files, 67 tests, 50 pass, 17 fail, 17.2s, concurrency 3`; the owner and name comparison at
  `d2e76890`, `suite: 1 files, 71 tests, 68 pass, 3 fail, 18.6s, concurrency 3`. Each exit 1.
