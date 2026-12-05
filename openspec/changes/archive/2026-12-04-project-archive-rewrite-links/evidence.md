<!-- devkit-stage evidence result=passed attempt=1 commit=c78fc4feb2f6d06919fd8ceb2859007e32f85d70 -->
Commit: c78fc4feb2f6d06919fd8ceb2859007e32f85d70

# Evidence

Change: `project-archive-rewrite-links`. All paths below are relative to
`openspec/changes/project-archive-rewrite-links/` unless they start at a top-level folder.

## Verification

### Gates

The two selective runs were made by this session before the code commit and were not run again.
At verification the tree at `c78fc4fe` was clean, the last writes of `project-loop.mjs`,
`project-loop-rounds.test.mjs` and `scripts/test-map.json` (19:44 to 19:46) precede the start of both
runs, and `c78fc4fe` (20:04:43) was committed after the second run ended (file time 20:04:06).

| Gate | Command | Result |
|---|---|---|
| 1.4 phase gate, own tests (direct) | `node scripts/test-suite.mjs --own-files --direct` | pass: 8 `selected` lines, held in `proof/gate-1.4.txt`; `suite: 8 files, 498 tests, 498 pass, 0 fail, 104.0s, concurrency 6`; all 8 file status lines read `pass`; exit 0 of the joined gate command; load at start 8.87 on 8 cores |
| 2.2 evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: 58 `selected` lines, held in `proof/gate-2.2-selected.txt` (full output in `proof/gate-2.2.txt`); `suite: 58 files, 3768 tests, 3768 pass, 0 fail, 740.0s, concurrency 6`; all 58 file status lines read `pass`; exit 0 of the joined gate command; load at start 2.83 on 8 cores |
| 1.4 and 2.2, repository checks | `python3 scripts/check.py` | train: proven by the train record |

The second part of both gates is a part of `devkit.delivery.train` on `origin/main`, so it has no row
of its own from this verification. The saved outputs of both joined gate commands also end with
`all checks passed` and `exit: 0`.

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | `slice-archive-rewrites-links`: after the slice archive exits 0, a relative link that left the folder has one more `../` and resolves from the archived folder | Real run with real git and `openspec` 2.0.0 against this worktree's `project-loop.mjs archive billing --lang en`: exit 0, the archived `business.md` holds the `docs/` link with `../../../../` (three before), and its target exists from the archived folder (`proof/real-run-success.txt`). Test `project-archive-rewrite-links AC-1 AC-2 AC-3 ...` failed on the link text before the code (`proof/red-1.txt`) and passes at this commit (`proof/verify-checks.txt`, and in both gate outputs) | pass |
| AC-2 | `other-links-stay`: a link that stays inside the folder and an `http` link are as written before | Same real run: `[roadmap](roadmap.md)` and `[site](https://example.com/x.md)` are as written in the archived `business.md`, and `roadmap.md` resolves from the archived folder (`proof/real-run-success.txt`). The same test compares the whole file text with the expected one (`proof/verify-checks.txt`) | pass |
| AC-3 | `archive-output-unchanged`: the successful run prints the keys `version`, `slice`, `result`, `reply` and the same reply text | Same real run: standard output holds exactly those four keys, `result` `archived`, reply `The slice billing is archived on its branch; its pull request comes next.`, empty standard error (`proof/real-run-success.txt`). The test asserts the key list and the `archived-slice` reply (`proof/verify-checks.txt`). The diff of `project-loop.mjs` leaves the success `return` line unchanged. The red run printed the same body from the code before the change (`proof/red-1.txt`, the actual output in the AC-4 failure) | pass |
| AC-4 | `failed-rewrite-exits-3`: a rewrite that fails after the move exits 3 with the helper's message and says the folder was already moved | Real run with a committed second archived folder `2020-01-01-billing`: exit 3; `error` and standard error hold `the slice folder billing was already moved by openspec archive, and its link rewrite failed: more than one archived folder of billing under openspec/changes/archive/: 2020-01-01-billing, 2026-12-04-billing`; the `reply` is the unreadable-request text; `openspec/changes/billing` does not exist; the new archived `business.md` and the older `notes.md` keep their links as written (`proof/real-run-failure.txt`). Test `project-archive-rewrite-links AC-4 ...` failed with exit 0 before the code (`proof/red-1.txt`) and passes at this commit (`proof/verify-checks.txt`) | pass |

### Other checks at this commit

Saved as printed in `proof/verify-checks.txt`.

| Check | Result |
|---|---|
| The two new tests, selected by name in `project-loop-rounds.test.mjs` (a subset run, no gate row) | `suite: 1 files, 2 tests, 2 pass, 0 fail, 5.6s, concurrency 6`, exit 0 |
| `openspec validate project-archive-rewrite-links --type change --strict` (exit criterion) | `Change 'project-archive-rewrite-links' is valid`, exit 0 |
| `claude plugin validate .` (exit criterion) | `Validation passed`, exit 0 |

### Notes

- Real-run files: the trailing `TAP version 13` and `1..0` block is the printout of `node:test`,
  loaded by the imported fixtures module; it runs no test. The real runs were made by the conducting
  session and were read here, not repeated. The failure path covers one cause of a failed rewrite
  (two archived folders of the id), the one AC-4 names.
- Surfaces touched: one hook script, its test file and `scripts/test-map.json`. No UI, API or deploy
  surface.
- The diff of the test file removes only two import lines, each replaced by a wider one; no existing
  test body is edited.
- Not covered here: the whole suite and `python3 scripts/check.py` on the final tree, which the train
  runs.

Outcome: verified.
