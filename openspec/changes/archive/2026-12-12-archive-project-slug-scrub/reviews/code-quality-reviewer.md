Verdict: approved
Commit: f3108c4f0c73ae1464e39eec4da6756030aceab5

## Quality review — archive-project-slug-scrub (round 2)

### Findings
- [important] plugins/openspec/hooks/check-home-path.test.mjs:303 — The variant 'right after a letter or a digit and a dash' was tested only for the letter; B-10 now also asserts `/var/tmp/claude-1000--home-<name>-x`, and proof/red.txt run M4 records B-10 red when the digit range is removed. · fixed in 54e3c510adb0bfa4aed3fb41f75844284a18c933
- [nit] scripts/check.py:46 — A slug after a JSON-escaped newline (literal `\n-Users-<name>`), or after `[`, `{`, `,`, `|` or `*`, is not flagged; the boundary list is the approved one, so this is a follow-up only.
- [praise] openspec/changes/archive-project-slug-scrub/proof/scrub.py:136 — The verify mode re-applies the rules to the base bytes and compares path by path and line by line, printing only counts and paths, so a 149-file scrub is checkable without reading its diff or quoting a name.
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:260 — One refused test per boundary plus negatives for the word, flag and written forms, with the parts of the boundary group shown red by recorded mutations (proof/red.txt).
- [nit] openspec/changes/archive-project-slug-scrub/evidence.md:29 — Row 3.4 and proof/gate-check.txt say check.py passed at 54e3c510, but that commit's tree fails it on line 8 of reviews/test-coverage-reviewer.md (redacted only in c14e7738), so the run had that edit uncommitted; the check passes at HEAD.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 2 praise; open: F2, F5; fixed: F1; refuted: none
