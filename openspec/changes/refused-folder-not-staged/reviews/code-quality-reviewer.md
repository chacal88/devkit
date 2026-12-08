Verdict: rejected
Commit: 649da1587cf8b0a7005262d15b2792fa2200bd80

## Quality review - refused-folder-not-staged (round 1)

### Findings
- [important] plugins/openspec/hooks/guard.mjs:1085-1092 — Rule reads the index before the command runs, so `git add -f .claude/devkit-refused/<sha> && git commit`, `git commit -a` (tracked marker) and `git commit -- <marker>` pass; proposal claims every way of staging is covered and T1 only tests a chain whose marker was staged beforehand
- [nit] plugins/openspec/hooks/guard.mjs:1081 — Regex only skips `-C`/`-c` options; `git --no-pager commit` or `--git-dir=` forms are not matched (fails open)
- [praise] plugins/openspec/hooks/guard.test.mjs:233-305 — One test per condition (staged, unstaged, opt-out, bypass, unreadable) with exact-message assertion and a shared-constant check against deliver-check REFUSED_DIR

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
