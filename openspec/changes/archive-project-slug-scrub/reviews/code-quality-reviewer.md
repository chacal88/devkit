Verdict: rejected
Commit: bdc82e1e72898f57f8342626a910078e0c4869df

## Quality review — archive-project-slug-scrub (round 1)

### Findings
- [important] plugins/openspec/hooks/check-home-path.test.mjs:301 — The declared variant 'right after a letter or a digit and a dash' is tested only for the letter (`devkit--home-`): mutating `(?<=[a-z0-9]-)` to `(?<=[a-z]-)` in scripts/check.py:46 still matches the refused test strings while `/var/tmp/claude-1000--home-<name>-repos` (the shape the archive actually holds) then passes the check; fix: add one refused test with a digit before the dash (e.g. `/var/tmp/claude-1000--home-${NAME}-x`), and update the test counts the plan and documents state.
- [nit] scripts/check.py:46 — A slug after a JSON-escaped newline (literal `\n-Users-<name>`, as a captured `ls ~/.claude/projects` result would read), or after `[`, `{`, `,`, `|` or `*`, is not flagged; the boundary list is the approved one and no such line is in openspec/changes/ today, so this is a follow-up only.
- [praise] openspec/changes/archive-project-slug-scrub/proof/scrub.py:136 — The verify mode re-applies the rules to the base bytes and compares path by path and line by line, with names passed as arguments and only counts and paths printed, so a 149-file scrub is checkable without reading its diff or quoting a name.
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:260 — One refused test per boundary plus negatives for the word, flag and written forms, each half of the boundary group shown red by a recorded mutation (proof/red.txt).

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
