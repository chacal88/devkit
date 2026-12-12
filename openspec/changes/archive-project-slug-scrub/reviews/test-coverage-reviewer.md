Verdict: rejected
Commit: bdc82e1e72898f57f8342626a910078e0c4869df

## Coverage analysis — archive-project-slug-scrub (origin/main...HEAD)

### Findings
- [important] scripts/check.py:46 — [6] The digit half of the slug-inside-a-slug boundary `(?<=[a-z0-9]-)` has no test: narrowed to `[a-z]-`, all 18 new inputs keep their result, yet `-var-tmp-claude-1000--home-<name>-x` would pass the check (23 of the 432 pre-scrub slug lines are caught only through a digit) - write in: plugins/openspec/hooks/check-home-path.test.mjs, next to B-10, `assertRefusedLine` with a digit and a dash before `-home-${NAME}-x`
- [nit] scripts/check.py:46 — [3] No test has a dashed name starting with a digit: narrowing the trailing `[a-z0-9]` of HOME_SLUG to `[a-z]` leaves the new inputs' results unchanged, and `-Users-<digit>user-x` would pass the check - write in: plugins/openspec/hooks/check-home-path.test.mjs, one `assertRefusedLine`
- [praise] plugins/openspec/hooks/check-home-path.test.mjs (archive-project-slug-scrub block) — The callsite and each listed boundary are pinned by their own process-level test with exact file and line, and proof/red.txt records them red when the condition, the boundary group or the slug-in-slug alternative is removed

In-scope surfaces: repository check (`scripts/check.py`), its test file, `CONTRIBUTING.md`, the one-off scrub `proof/scrub.py` and the archive rewrite.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading the tests; no suite or test file was run, and no file was mutated):
- `check_changes_home_path()` condition `or HOME_SLUG.search(...)` → caught by D-1, D-2, S-1, B-1 to B-10 (M1 in proof/red.txt)
- line start, space, tab, double quote, single quote, backtick, `=`, `:`, `(` boundaries → B-1 to B-9; `/` → D-1, D-2
- slug inside a slug after a letter → B-10; after a digit → gap (F1)
- letter case → S-1 and D-1
- boundary group removed or widened to any dash or any letter → N-1, N-2
- name required after the dash → N-4, N-5
- name starting with a digit → gap (F2)
- N-3 (`$HOME-repos`) holds no `-home-` or `-users-` substring, so it pins the AC-2 written form and not HOME_SLUG's boundary; that is what AC-2 asks.

Mutation runs: 0 suite runs. F1 and F2 were confirmed by evaluating the narrowed regexes in memory against the 18 new test inputs; the 34 older tests use path forms only.

### Scrub (commit 7dfe0c46)
`scrub.py --verify` compares the archive with the same rules that wrote it, so `mismatches=0` shows that nothing outside the rules changed, not that the rules are right. Checked apart from it, from the 149 files before the scrub: 700 dashed matches under three distinct names (two used many times, one once, which fits the generic example the plan names), and no dashed form of the two frequent names is left in any tracked file under `openspec/`, whatever precedes it. The 149 rewritten files were read by script and sampled, not line by line. The script is a one-off kept as proof; no unit test is asked for it.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
