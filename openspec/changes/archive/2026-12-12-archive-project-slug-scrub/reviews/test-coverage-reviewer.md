Verdict: approved
Commit: f3108c4f0c73ae1464e39eec4da6756030aceab5

## Coverage analysis — archive-project-slug-scrub (round 2, bdc82e1e..HEAD)

### Findings
- [important] scripts/check.py:46 — [6] The digit half of the slug-inside-a-slug boundary `(?<=[a-z0-9]-)` has no test: narrowed to `[a-z]-`, all 18 new inputs keep their result, yet `-var-tmp-claude-1000--home-<name>-x` would pass the check (23 of the 432 pre-scrub slug lines are caught only through a digit) - write in: plugins/openspec/hooks/check-home-path.test.mjs, next to B-10, `assertRefusedLine` with a digit and a dash before `-home-${NAME}-x` · fixed in 54e3c510
- [nit] scripts/check.py:46 — [3] No test has a dashed name starting with a digit: narrowing the trailing `[a-z0-9]` of HOME_SLUG to `[a-z]` leaves the new inputs' results unchanged, and `-Users-<digit>user-x` would pass the check - write in: plugins/openspec/hooks/check-home-path.test.mjs, one `assertRefusedLine`
- [praise] plugins/openspec/hooks/check-home-path.test.mjs (archive-project-slug-scrub block) — The callsite and each listed boundary are pinned by their own process-level test with exact file and line, and proof/red.txt records them red when the condition, the boundary group, the slug-in-slug alternative or its digit range is removed

In-scope surfaces since bdc82e1e: the test file (one added assertion in B-10), the change's proof, evidence and review files. `scripts/check.py`, `CONTRIBUTING.md` and the archive did not change in this range.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; no suite or test file was run, and no file was mutated):
- slug inside a slug after a digit → caught by B-10, second `assertRefusedLine` (`check-home-path.test.mjs:303`). Its input has no other boundary before the dashed home word and no home path for HOME_PATH, so only the digit range can refuse it; `proof/red.txt` run M4 records 51 pass, 1 fail (B-10) with the digit range removed.
- slug inside a slug after a letter → still caught by B-10, first assertion.
- name starting with a digit → still a gap (F2, nit).

Mutation runs: 0 suite runs. The narrowed regexes were evaluated in memory: the digit-narrowed one now misses the new B-10 input, and the one with the trailing class narrowed to letters still matches both B-10 inputs and misses `-Users-<digit>user-x`. `python3 scripts/check.py` on this head: `all checks passed`, exit 0.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F2; fixed: F1; refuted: none
