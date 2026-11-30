# Final gates on the Mac (proof branch helper-conductor-mac-proof-7)

Branch head `efc08111a812b1b37d40a4e4ce4c6efa2da04938` (origin/helper-conductor), train base `9542659a7f0583a2dc0a970efa0aedf01837ba4f` (origin/main). Each run under the whole-suite lock, `TMPDIR=/var/tmp/devkit-suite`, `uptime` before and after in each file.

| file | result |
|---|---|
| gate-final-train-head.txt | join of the branch into origin/main (`resolved`, `conflicts []`, `adrs []`, `citations []`, packs 0.58.0 / 0.19.0), then `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`: `80 files, 4884 tests, 4880 pass, 0 fail` |
| gate-final-fake.txt | `--own-files`, fake git: `80 files, 4884 tests, 4880 pass, 0 fail, 371.6s` |
| gate-final-real.txt | `--own-files`, `DEVKIT_SUITE_GIT=real`: `0 fail, 1124.5s` |
| gate-final-direct.txt | `--own-files --direct`: `0 fail, 369.7s` |
| gate-final-leaked-env.txt | `--own-files`, fake, with the leaked `DEVKIT_*` / `CLAUDE_PLUGIN_OPTION_*` set and the real `CLAUDE_CODE_SESSION_ID` left in: `0 fail` |
| checks-final.txt | `check.py` all checks passed; `gen-catalog --check` ok; 21 CompozyOS agents up to date; `claude plugin validate .` passed (1 warning: plugins[5] unknown field `types`) |

Note on the train-head file: `git checkout -B train-sim` printed `fatal: 'train-sim' is already used by worktree .../mac-final-train` (a throwaway worktree of an earlier run holds that branch name), so the join ran on the worktree's detached HEAD at the base `9542659a`; `oldHead` in the JSON is that base.

`gate-final-before/` is the "before" proof: the four suite runs on 142bb0a0 with the leaked variables (11 fail each) and the clean-env runs on 142bb0a0 (2 fail: `change-state AC-6 ...` and `unlocated 2 ...`, the real CLAUDE_CODE_SESSION_ID read as the spend block).
