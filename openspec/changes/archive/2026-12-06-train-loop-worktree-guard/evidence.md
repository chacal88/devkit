<!-- devkit-stage evidence result=passed attempt=1 commit=c29c693e8472c6e4479ff72d5941c586f2c1970e -->
Commit: c29c693e8472c6e4479ff72d5941c586f2c1970e

# Evidence

Change: `train-loop-worktree-guard`. Verified from the saved gate outputs under `proof/` (no suite was re-run by the verifier); `python3 scripts/check.py` and `openspec validate` were re-run at this commit. Working tree clean at verification (`git status --short` empty).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: 9 selected files (train-loop.mjs: delivery-train-after, -archives, -depart, -next, train-head; delivery-train-next.test.mjs: git-seam, guard, test-suite, test-tmp), every file `pass`; `suite: 9 files, 681 tests, 681 pass, 0 fail, 689.4s, concurrency 3`, exit 0; full `selected` lines in `proof/gate-1.txt` |
| 1.4 | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on origin/main is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`; this change does not touch the key). Also run by the verifier at this commit: exit 0, `all checks passed` |
| 2.4 | `node scripts/test-suite.mjs --own-files` | pass: 13 selected files (the 9 above plus review-round, change-loop-declared-ends, change-loop-declared-rounds, flow-check, selected by `skills/devkit/SKILL.md`), every file `pass`; `suite: 13 files, 1110 tests, 1110 pass, 0 fail, 476.4s, concurrency 3`, exit 0; `selected` lines in `proof/gate-2.txt` lines 1-13 |
| 2.4 | `python3 scripts/check.py` | train: proven by the train record (same key as above) |
| 2.3 | `env TMPDIR=/var/tmp DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` | pass: real git, 1 file `pass 96.5s plugins/openspec/hooks/delivery-train-next.test.mjs`; `suite: 1 files, 41 tests, 41 pass, 0 fail, 96.5s, concurrency 3`; `proof/real-git.txt` (see note 2) |
| 2.2 | `openspec validate train-loop-worktree-guard --type change --strict` | pass: `Change 'train-loop-worktree-guard' is valid`; `git diff origin/main -- openspec/specs/` is empty |

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | `push-train` is `['git','push','origin','train/<n>']`, no `-C`, with or without a worktree | `plugins/openspec/hooks/train-loop.mjs:898` builds exactly that array; `grep -n "'-C'" train-loop.mjs` prints nothing; the diff drops the `wt` line of the push block. Test `delivery-train P9 N2` (`delivery-train-next.test.mjs:69-77`, deepEqual at line 75) pins the array with a worktree; T1 (`:495`, push deepEqual `['git','push','origin','train/4']`) and T2 (`:534`, same array after the train's worktree is removed, i.e. no worktree) pin both cases. Green in gate-1, gate-2 (T1, T2 at `proof/gate-2.txt:955-956`) and real git. Red before the edit: T1 and T2 failed in `proof/red-1.txt:31-32`, green after in `proof/green-1.txt:31-32` | pass |
| AC-2 | the two `clean-train` commands are `['git','worktree','remove',<worktree>]` and `['git','branch','-d','train/<n>']`, no `-C` | `train-loop.mjs:954` and `:955` hold exactly those arrays. T1 asserts the worktree command deepEqual `['git','worktree','remove', wt]` and then the branch step (`delivery-train-next.test.mjs:495-530`), both run and exit 0 | pass |
| AC-3 | run from the session's own worktree (not main), each command does its work, tested from a second worktree | T1 uses the change's worktree `second` (asserted `!== p.t.main`, on branch `alpha`), runs each printed command with `cwd: second` through `spawnGit`: the push reaches origin (`ls-remote origin refs/heads/train/4` equals `rev-parse train/4`), the train worktree is gone while `second` stays, `refs/heads/train/4` is gone while `alpha` stays (`:526-530`). T2 (`:534-546`) does the push from `second` with no train worktree and asserts origin holds the branch. Both pass on the fake git (gates) and on real git (`proof/real-git.txt`, 41/41) | pass |
| AC-4 | the train's spec and the skill text say the commands run from the session's own worktree | `plugins/openspec/skills/devkit/SKILL.md` changes one line in `## Train`: the generic session-step rule now reads "run `detail.command` alone in Bash, from the session's own folder ... never `cd` to another folder for it ... its git commands name no other folder". T3 (`delivery-train-next.test.mjs:551-558`) asserts both phrases within `## Train`; green at `proof/gate-2.txt:957`. The spec delta is `specs/delivery-train/spec.md` (27 lines, validates strict); `openspec/specs/` is untouched, as the plan requires until the archive | pass |

### Notes

1. `proof/gate-1.txt` and `proof/gate-2.txt` hold the runs' output and an `exit 0` line but no `uptime` line and no `check.py` output, though tasks 1.4 and 2.4 ask for `uptime` in them. `proof/real-git.txt` does carry an uptime line (load average 10.63). The check.py leg is covered by the train row and by the verifier's own re-run above. A reviewer may want the load recorded for the gate runs.
2. `proof/real-git.txt` holds two runs: an interrupted one first (`FAIL 11.2s`, `interrupted; still running`, lines 2-4) and then a complete one that passed (lines 55-57). The row above records the complete run only; the first is not a test failure.
3. T3 reads the skill file text, so it proves the wording, not an agent's behaviour.
