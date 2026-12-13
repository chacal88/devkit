<!-- devkit-stage evidence result=passed attempt=1 commit=573c788069a227d4e8a58093390f690ac238f359 -->
Commit: 573c788069a227d4e8a58093390f690ac238f359

# Evidence: own-pr-auto-merge-before-assign-release

## Verification

The verifier ran no test suite or test file. Every test result below is read from the files under `proof/`, each with
the `HEAD` it was run at. The verifier itself ran `check.py`, the two `--check` commands and `openspec validate` at the
commit above, before writing this file. From `cdf8e68c` (the gate) to that commit, nothing outside `openspec/` changed.

### Gates

Every test run used the prefix `TMPDIR=/var/tmp/d`. The first run of the evidence gate was red and is kept as its own
row; the second row of the same command is the gate's result.

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate, first run (red, kept) | `node scripts/test-suite.mjs --own-files --concurrency=3` | fail: red at `5315a4f0`, prefix `TMPDIR=/var/tmp/d`; `suite: 79 files, 5389 tests, 5387 pass, 2 fail, 1229.2s, concurrency 3`, exit 1. The two failures were map pins: `fast-suite AC-8 the repository's map gives each hook script its direct entry` and `test-map-hub-links AC-4 the map links plugins/openspec/hooks/deliver-check.mjs to exactly its kept readers`. Fixed by H-6b (task 1.14, `cdf8e68c`). The 79 `selected` lines and the failures are in `proof/gate-evidence-red.txt` |
| evidence gate (task 1.13) | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: at `cdf8e68c`, prefix `TMPDIR=/var/tmp/d`, fake git; `suite: 79 files, 5389 tests, 5389 pass, 0 fail, 1209.1s, concurrency 3`, exit 0. The 79 `selected` lines are in `proof/gate-evidence.txt` |
| map pins (task 1.14) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-suite.test.mjs` | pass: at `cdf8e68c`, prefix `TMPDIR=/var/tmp/d`; a named file, so no `selected` line; `suite: 1 files, 157 tests, 157 pass, 0 fail, 34.4s, concurrency 3` (`proof/map-pins.txt`) |
| new file on real git (task 1.7) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` | pass: at `f721d352` with the change uncommitted, before the merge of train 129, prefix `TMPDIR=/var/tmp/d`; a named file, so no `selected` line; `suite: 1 files, 31 tests, 31 pass, 0 fail, 13.6s, concurrency 3` (`proof/real-git.txt`) |
| new file (task 1.6) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` | pass: at `f721d352` with the change uncommitted, prefix `TMPDIR=/var/tmp/d`; `suite: 1 files, 31 tests, 31 pass, 0 fail, 13.9s, concurrency 3` (`proof/after-counts.txt`) |
| guard tests (task 1.6) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` | pass: at `f721d352` with the change uncommitted, prefix `TMPDIR=/var/tmp/d`; `suite: 1 files, 341 tests, 341 pass, 0 fail, 80.3s, concurrency 3`, the count of `proof/before-counts.txt` (`proof/after-counts.txt`) |
| lone-file scan (task 1.6) | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-tmp.test.mjs` | pass: at `f721d352` with the change uncommitted, prefix `TMPDIR=/var/tmp/d`; `suite: 1 files, 12 tests, 12 pass, 0 fail, 0.5s, concurrency 3` (`proof/after-counts.txt`) |
| language and links (task 1.11) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at `573c7880`; the same in `proof/checks.txt` |
| catalog (task 1.12) | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier at `573c7880`; also in `proof/checks.txt` |
| agents (task 1.12) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run by the verifier at `573c7880`; also in `proof/checks.txt` |
| plan validation (exit criterion) | `openspec validate own-pr-auto-merge-before-assign-release --type change --strict` | pass: `Change 'own-pr-auto-merge-before-assign-release' is valid`, exit 0, run by the verifier at `573c7880` |
| merge check | merge of `origin/main` (train 129) | pass: `merge-check.json` says `"result": "green"` for merge `5315a4f04a582be1c0896dee1d3eb237af97762e` |

### Acceptance criteria

`T-n` is a test of `plugins/openspec/hooks/guard-pr-merge.test.mjs`; its name starts
`own-pr-auto-merge-before-assign-release AC-n`. All 31 passed in the file's own runs (fake and real git), and the green
gate selected the file. The hook tests spawn `node guard.mjs bash` with a fake `gh`.

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `unassigned-merge-refused`: with and without `--auto`, an unassigned release at the head blocks the merge, naming the change, the state and the release step's command | With `--auto`: T-1 gets exit 2 and the exact reason (`feat`, `unassigned`, `release-merge.mjs --assign --base main`), exit 0 once assigned. Without `--auto`: T-2 gets the same exact reason for `gh pr merge 7 --squash` and `gh pr merge 7`, exit 0 once assigned | pass |
| AC-2 | `stale-merge-refused`: blocked when assigned but `origin/<base>` has moved, and when the release lines were edited by hand | Base moved: T-3 passes before the move and gets the exact `stale` reason after it; T-30 the same for a `packs: []` note. Edited by hand: T-4 gets the `hand` reason naming `plugins/openspec/.claude-plugin/plugin.json`, and the step's own lines pass | pass |
| AC-3 | `assigned-merge-passes`: assigned and current at the head passes, even when the local HEAD differs; an assignment only local is blocked | Assigned and current, `--auto` and direct: T-6 exit 0. Local HEAD differs: T-6 adds a later local commit, still exit 0, and refuses when `gh` names the commit before the step. Only local: T-7 gets exit 2 `unassigned`, exit 0 once `gh` names the step commit | pass |
| AC-4 | `untouched-merges-pass`: `--disable-auto`, no `release.md`, no `devkit.release_tag`, a project that did not adopt devkit and a train's pull request are not blocked | `--disable-auto`: T-8, exit 0, silent, no `gh` call; real run exit 0. No `release.md`: T-9. No `devkit.release_tag`: T-10, no `gh` call. Not adopted: T-11 (`spec-driven` and no `openspec/`), no `gh` call. Train `--auto --merge --match-head-commit`: T-12, and the real run on PR 629 (`train/128`), exit 0 and empty stderr, both bare and with `2>&1 \| tail -5` (`proof/real-run.txt`). Train direct merge: T-12 | pass |
| AC-5 | `named-merge-judged`: a merge naming the pull request by number or branch from another checkout gets the verdict of the change's own worktree | By number: T-16 runs from a checkout on `main`, stderr equal to the change worktree's, exit 0 once assigned. By branch: T-17 (`gh pr merge feat --auto`), also by URL and with no selector. T-28: `--repo` and the selector reach `gh pr view`. T-24: the selector is read past the options that take a word. T-24b: shell syntax is never the selector, and `--disable-auto` counts only among the merge's own words; red first in `proof/red-shell-syntax.txt` (31 tests, 30 pass, 1 fail: `2>&1` read as the selector) | pass |
| AC-6 | `unreadable-input-refused`: each of the four unreadable inputs of A8 blocks the merge with its own reason, and `--disable-auto` passes in each | View failed: T-18 (quotes gh's line; `--disable-auto` passes), T-26 (missing gh, timeout, non-JSON, no `headRefOid`), T-25 (selector or repo not plain text). Head not fetched: T-19, `--disable-auto` passes. `release.md` unparsable: T-20, `--disable-auto` passes. `origin/<base>` missing: T-21, `--disable-auto` passes. Real `gh`: `gh pr merge 999999 --auto`, with and without `2>&1`, exit 2 with the `pr-view` reason; `--disable-auto` exit 0 (`proof/real-run.txt`) | pass |

### Real hook calls

`proof/real-run.txt`: five payloads piped to `node plugins/openspec/hooks/guard.mjs bash` with the real `gh`, at
`284d89a5`; no merge ran. Between that commit and the verified one, the only difference in `guard.mjs` is the comment
above `readRoadmap`.

| Command | Exit | Time | stderr |
| --- | --- | --- | --- |
| `gh pr merge 629 --auto --merge --match-head-commit 6cec2f9fa422bee5058192dd64987dab573cf8ab` | 0 | 0.57 s | empty |
| the same with `2>&1 \| tail -5` | 0 | 0.64 s | empty |
| `gh pr merge 999999 --auto` | 2 | 0.67 s | the `pr-view` refusal |
| `gh pr merge 999999 --auto 2>&1` | 2 | 0.54 s | the `pr-view` refusal |
| `gh pr merge 999999 --disable-auto` | 0 | 0.07 s | empty |

Difference from the plan's wording: task 1.8 says the refusal's stderr starts
`gh pr merge: the guard cannot read the pull request (`. The real stderr starts `devkit guard: ` before that text. It is
the guard's own prefix for every refusal, and the tests pin it (`devkit guard: <reason>`).

### Red halves

- `proof/red-new-file.txt`: the new file before the guard edit, at `bef05e63`;
  `suite: 1 files, 30 tests, 0 pass, 30 fail, 5.6s, concurrency 3`, exit 1.
- `proof/red-shell-syntax.txt`: T-24b against the first segment reader, at `f721d352` with it uncommitted;
  `suite: 1 files, 31 tests, 30 pass, 1 fail, 13.3s, concurrency 3`, exit 1.
