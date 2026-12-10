Verdict: approved
Commit: 705f7cb768fb2338f7adafa45f538526da048ca4

## Coverage analysis — check-py-home-path-boundary

### Findings
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:135-212 — Each HOME_PATH alternative (re.I, every anchor, file://) has its own test and the six mid-path negatives pin the boundary; they run check.py as a process on a scratch root and assert exit code plus exact file:line.
- [nit] plugins/openspec/hooks/check-home-path.test.mjs:195-211 — No negative for a home folder inside a URL path with a host (https://host/home/<name>); N-2 and N-5 cover the same mechanism (preceded by a word character), so this is only a readability nit.

In-scope surfaces: scripts/check.py (HOME_PATH), plugins/openspec/hooks/check-home-path.test.mjs, CONTRIBUTING.md (docs sentence only)
Blocking gaps (8-10 without a plan): 0
Seams checked: re.I flag -> S-1, S-2, S-3; start-of-line anchor -> A-1; space -> A-2; tab -> A-3; double quote -> A-4; single quote -> A-5; backtick -> A-6; equals -> A-7; colon -> A-8; file:// -> A-9 (file:/// plus the Users folder is not matched by the colon alternative, so only the file:// alternative catches it); drive path after a space -> A-10; mid-path rejection -> N-1..N-6; reporting line number and exit code -> assertRefusedLine/assertPassedLine; existing forms (mac, linux, winBack, winSlash) -> the AC-1 tests kept from the base. Mutation runs: 0 (the proof files record red runs M0-M3 as the plan expects; not re-run).

### Well covered
- Every anchor in the approved set, one test each; dropping any one goes red.
- Case-insensitivity for each of the three folder forms.
- Mid-path negatives for the folder forms, including the drive form.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
