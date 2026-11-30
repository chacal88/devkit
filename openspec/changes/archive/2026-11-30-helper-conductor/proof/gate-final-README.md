# Final gates on the Mac, pass 2 (helper-conductor-mac-proof-7)

Branch head `bc8e19403d2abca446a0c943c26d8e639df41d02` (origin/helper-conductor; code at e00f608c), train base `9542659a7f0583a2dc0a970efa0aedf01837ba4f` (origin/main). Each run under the whole-suite lock, `TMPDIR=/var/tmp/devkit-suite`, `uptime` before and after in each file. The earlier pass on efc08111 is in `gate-final-efc08111/`; the leaked-variable and 142bb0a0 "before" runs are in `gate-final-before/`.

| file | result |
|---|---|
| gate-final-fake.txt | `--own-files`, fake git, clean env: `80 files, 4886 tests, 4882 pass, 0 fail, 375.2s` |
| gate-final-leaked-env.txt | `--own-files`, fake, with the leaked `DEVKIT_*` / `CLAUDE_PLUGIN_OPTION_*` set and the real `CLAUDE_CODE_SESSION_ID` left in: `0 fail, 374.9s` |
| gate-final-direct.txt | `--own-files --direct`: `0 fail, 373.2s` |
| gate-final-train-head.txt | join of bc8e1940 into origin/main on the worktree's detached HEAD (no branch name; `resolved true`, `conflicts []`, `adrs []`, `citations []`), then `DEVKIT_SUITE_GIT=real` suite and `check.py`: `0 fail, 743.4s` |
| gate-final-real.txt | `--own-files`, `DEVKIT_SUITE_GIT=real`: `0 fail, 868.8s` |
| checks-final.txt | `check.py` all checks passed; `gen-catalog --check` ok; 21 CompozyOS agents up to date; `claude plugin validate .` passed (1 warning: plugins[5] unknown field `types`) |
