<!-- devkit-stage evidence result=passed attempt=1 commit=da11c887509aa031683a3610e94be30c50487651 -->
Commit: da11c887509aa031683a3610e94be30c50487651

# Evidence

Change: `suite-tmpdir-symlink` · Date: 2026-12-05.

## Verification

Verified at `da11c887`, the merge of `origin/main` (`d6be9451`) into the branch after the
implementation commit `c942c2ba`. `git diff --name-only 1355d22b HEAD --
plugins/openspec/hooks/change-loop.mjs scripts/test-map.json` and `git diff --name-only c942c2ba
da11c887 -- plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs
plugins/openspec/hooks/change-loop.mjs scripts/test-map.json` list nothing: the merge touched neither
the edited test file, `change-loop.mjs` nor the map. The proofs of AC-1 to AC-4 and the selective gate
were made again at this commit, on the fake git (`DEVKIT_SUITE_GIT` unset).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| own files | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/private/var/tmp/devkit-suite`, exit 0; its five `selected` lines are in `proof/verify-gate-own-files.txt` (`change-loop-remote-state-budget.test.mjs`, `git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` of `plugins/openspec/hooks/`, each selected by the edited file and each `pass`); `suite: 5 files, 515 tests, 515 pass, 0 fail, 48.1s, concurrency 10` |
| language and links | `python3 scripts/check.py` | train: proven by the train record |

`python3 scripts/check.py` is a part of the project's train command (`devkit.delivery.train` on
`origin/main`), and this change does not edit that key, so this verification did not run it.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `symlinked-tmpdir-case`: the case `change-budget AC-1 next at the cap prints the run line and the end line and exits 1`, run alone with `node --test` and `TMPDIR=/var/tmp/devkit-suite`, passes | Ran the case alone by `--test-name-pattern` under that `TMPDIR`: `tests 1`, `pass 1`, `fail 0`, exit 0 (first section of `proof/verify-lone-case.txt`). The red run before the edit, at `1355d22b` under the same `TMPDIR`, is `proof/before-symlinked.txt` (whole file, this case failing, exit 1) | pass |
| AC-2 | `real-tmpdir-case`: the same case, run alone with `node --test` and `TMPDIR=/private/var/tmp/devkit-suite`, passes | Ran the case alone under the resolved `TMPDIR`: `tests 1`, `pass 1`, `fail 0`, exit 0 (second section of `proof/verify-lone-case.txt`) | pass |
| AC-3 | `whole-file-both-tmpdirs`: the whole file, run alone with `node --test`, has no case failing because of a `/var` against `/private/var` comparison, under either `TMPDIR` | Ran the whole file under each `TMPDIR`: `tests 165`, `pass 165`, `fail 0`, `cancelled 0`, `skipped 0`, exit 0 both times (`proof/verify-whole-file-symlinked.txt`, `proof/verify-whole-file-resolved.txt`). Before the edit, `proof/before-symlinked.txt` shows `tests 165`, `pass 164`, `fail 1`, the diff being `/private/var/...` actual against `/var/...` expected | pass |
| AC-4 | `no-behaviour-change`: no product behaviour changes; the loop reports the same paths as before | At `da11c887`, `git diff --name-only origin/main -- plugins scripts` lists only `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, and `git status --short -- plugins scripts` lists nothing. The diff of that file against `origin/main` adds one comment line and changes one assertion line, which now expects `realpathSync(t.file)`. `change-loop.mjs` is unchanged. `proof/no-product-change.txt` is the implementer's earlier record, made with the edit uncommitted | pass |

### Run conditions

- Before each of the five runs of this verification (two lone-case, two whole-file, one gate), the
  script waited while `/var/tmp/devkit-suite/whole-suite.lock` existed; the lock was absent after each
  run too (checked at the end of each, not polled during it). The runs went from 22:24:26 to 22:26:53
  on 2026-12-05, one after another, as one background command of the tool.
- The header lines of the `proof/verify-*.txt` files print each command's arguments without shell
  quotes; the name pattern was passed as one argument.
- After the runs, `/var/tmp/devkit-suite/` held no `devkit-deliver-*` folder.
- No whole-suite run was made; the train runs it on real git at the merge.
- The Linux CI has no `/var` symbolic link, so it does not exercise AC-1 (a guard test is out of
  scope, `requirements.md`).

## Deviations

From `proof/planner-deviation.md`:

- Planner: the change-planner ran the edited test file twice before the fix, once per `TMPDIR`, most
  likely while the whole-suite lock existed (it was present just before and just after the planner
  ran; the planner's briefing did not name it). Neither run is used as proof, including where
  `proposal.md` and `tasks.md` (H-1) quote their counts. The red run was made again with the lock
  absent (`proof/before-symlinked.txt`).
- Implementation: another holder (the lock file read `coordination-cleanup`) created the lock at
  21:57:49 on 2026-12-05, while the implementer's whole-file run under the resolved `TMPDIR` was running
  (about 21:57:31 to 21:58:20). The lock was absent when that run started. The deviation record states
  that the run is not used as proof and is made again; AC-3 here rests on this verification's own runs.
  The lock file was not touched.
- Gate: the lock was absent when the conducting session's phase gate started (about 22:08), and train 55
  created it at 22:08:12 while the gate ran. The run ended green (`proof/gate-session.txt`). The lock
  file was not touched. The gate row above rests on this verification's own run.
