Verdict: approved
Commit: 9753024b97754ea6f7bda44da9834dbd27b5dd65

## Quality review — adr-stale-number-lines (round 1)

### Findings
- [nit] openspec/changes/adr-stale-number-lines/proposal.md:76 — 'scripts/check.py reads the records' file names and first lines only' holds for check_adrs, but the script's link and language checks also read Markdown content; fix: say its ADR check reads only names and first lines (no check reads a Number item).
- [praise] openspec/changes/adr-stale-number-lines/proof/number-commits.txt:15 — Each cited commit is proven by ancestry and by a rename diff against the correct parent (second parent for the train joins, first for 0044's branch merge), so every new Number item is checkable from git; re-running the diffs gave the same R lines.

### Acceptance, checked with real output at 9753024b
- AC-1: `git merge-base --is-ancestor` exited 0 for 9c290e5a, 435e69ed, 0f954e38 and 95813ca9; `git diff -M --name-status` against the parents named in `tasks.md` printed R098 (0036), R099 (0037), R097 (0038), R099 0041 to 0044, and R097 (0045). `openspec/trains/28.md` boards fast-suite and ran at 435e69ed; the record-train commit found is 045d6a01. Pull request #158 was checked from the commit subject and the saved `gh` output only (no network call in this review).
- AC-2: `git grep '^- Number:' -- docs/adr` shows one item for 0044.
- AC-3: `git diff --numstat origin/main -- docs/adr/` printed `2 3` for 0036, 0037, 0038, 0045 and `1 4` for 0044; the `-U0` diff is contained verbatim in `proof/adr-diff.txt`.
- AC-4: `python3 scripts/check.py` printed `all checks passed`.
- `git grep 'Number: none'` outside the archive finds only the roadmap lines and this change's own files.

No suite file was run, as instructed; the change edits documents only.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
