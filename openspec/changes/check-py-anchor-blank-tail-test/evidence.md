<!-- devkit-stage evidence result=passed attempt=1 commit=12c74743a4f6359f90997a0cb0cdb0d0ad5694f1 -->
Commit: 12c74743a4f6359f90997a0cb0cdb0d0ad5694f1

# Evidence

## Verification

Base: `origin/main` at `d38f61f0` (also the merge base; no fetch made). The diff of product and test
files against it is `plugins/openspec/hooks/guard.test.mjs` alone (2 insertions, 2 deletions). The
own-files gate was not run again by the verifier: its saved output `proof/gate-evidence.txt` was made
after the last edit of `guard.test.mjs` (commit `ae997aa1`) on the same base. No whole-suite run and no
real-git run were made in this change. The two Python commands were run by the verifier at this commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.5 own files | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: run with the prefix `env TMPDIR=/var/tmp/ds`, exit 0; `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/guard.test.mjs`; `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/guard.test.mjs`; `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/guard.test.mjs`; `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/guard.test.mjs`; `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/guard.test.mjs`; `selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/guard.test.mjs`; `suite: 6 files, 526 tests, 526 pass, 0 fail, 105.2s, concurrency 3` (`proof/gate-evidence.txt`) |
| 1.5 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 1.5 catalog | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0, run by the verifier at this commit; `git status --porcelain` empty after it |

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | The anchor test runs three edits, the third being the cut text plus two line breaks, and passes on the current `scripts/check.py`. | `git diff origin/main` shows the loop list of the anchor test as `[cut, (t) => cut(t) + '\n', (t) => cut(t) + '\n\n']`, with the loop's assertions unchanged. The gate selected `guard.test.mjs` and ended with 526 pass, 0 fail, exit 0 (`proof/gate-evidence.txt`), with no diff of `scripts/check.py` against `origin/main`. | pass |
| AC-2 | With the blank-only condition of `scripts/check.py` temporarily replaced by a line count (`if len(after) <= 1:`), the test goes red on the third edit; the replacement is then removed. | `proof/red.txt`: with that replacement at line 261, the anchor test run alone exits 1 (1 test, 0 pass, 1 fail), and the assertion input holds `copy of NOT_IDS differs from plugins/openspec/hooks/deliver-check.mjs#locateChange` in place of the named problem. That it is the third edit that fails: a one-line Python run of the same split at this commit gives `[]`, `['']` and `['', '']` for zero, one and two line breaks after the anchor, and `len(after) <= 1` is false only for the third. Removal: `git diff origin/main -- scripts/check.py` prints nothing and no commit of `origin/main..HEAD` touches the file. | pass |
| AC-3 | The diff of `plugins/openspec/hooks/guard.test.mjs` against `origin/main` touches only that comment and that loop's list, and the file's tests pass. | `git diff --numstat origin/main` gives 2 and 2 for the file; the diff's two changed lines are the comment above the loop (now naming V3) and the loop list. The file's tests passed in the gate run (`selected` line for `guard.test.mjs`, 0 fail, exit 0, `proof/gate-evidence.txt`). | pass |

No defect found.
