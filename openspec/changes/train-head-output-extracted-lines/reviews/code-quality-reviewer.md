Verdict: rejected
Commit: 9416a1da16c77b43a523ee0a2689780f40461e42

## Quality review — train-head-output-extracted-lines (round 1)

### Findings
- [important] plugins/openspec/skills/ship-change/SKILL.md:102 — fix-train-head tells the implementer the step's output is in proof/train-head.txt and to read it to tell a join failure from a base-brought failure; the file now holds only selected/pass/suite:/FAIL/LEFT lines, so assertion detail is gone (for a non-test-suite train_head command the file holds only the result fields). The brief is not updated and is outside the declared scope.
- [nit] plugins/openspec/hooks/train-head.mjs:25 — KEPT_LINE is a bare prefix match, so a line such as 'passport...' or 'selectedX' is kept; spec says 'start pass'/'selected', so it matches the claim, but a word boundary would be tighter.
- [praise] plugins/openspec/hooks/train-head.mjs:171 — summaryLines handles chunk cuts, multibyte splits and an unterminated last line with a per-stream decoder, is exported and tested (O1 cut-chunk case); fields are appended after the fd is closed on every post-start end.


### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
