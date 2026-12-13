Verdict: rejected
Commit: 9a858b9254aec6f892d693695043ada72b1b2328

## Quality review — own-pr-auto-merge-before-assign-release, d628bd47..HEAD (round 1)

### Findings
- [blocking] plugins/openspec/hooks/guard.mjs:1322-1336 — A further pull request of an already delivered, not yet archived change (the documented post-merge tick / retro / ADR 0028 flow, docs/openspec-flow.md:185) is refused: release.md is still in the folder and releaseStateAt recomputes the bump on a merge base that already holds it, so a docs-only follow-up reads `unassigned` (or `edited by hand (docs/adr/feat.md)` with an ADR), reproduced on the fixtures, and the reason's `release-merge.mjs --assign` would bump the packs a second time - fix: judge an id only when its release is not already delivered on the base (for example skip an id whose release.md the merge base already holds), with a spec scenario and a test of the post-merge follow-up (plan revision)
- [important] plugins/openspec/hooks/guard.mjs:2189-2192 and 1317 — A merge of another repository's pull request from a devkit session (`gh pr merge 5 -R o/other`, its URL, or `cd /non-devkit-repo && gh pr merge 5`, which falls back to sessionRoot) is viewed on the other repository and then refused `head ... is not fetched in this clone; git fetch origin <branch>`, a fetch that can never satisfy it; no test or scenario covers it - fix: ask gh for the pull request's URL or repository and return null when it is not the project's origin repository, with a test
- [nit] plugins/openspec/hooks/guard.mjs:1235-1253 — False refusals of commands that merge nothing or name a plain number: `gh pr merge --help` is judged as the current branch's merge, `gh pr merge -sdt "title" 7` reads the blanked title as the selector, and `git status # gh pr merge 7 --auto` or `echo gh pr merge 7` are judged as merges - fix: return null for `--help`/`-h`, treat a short cluster ending in a value letter as taking the next word, and ignore a match that follows a `#` word
- [nit] plugins/openspec/hooks/guard.mjs:1206-1247 — Some spellings are misread: attached `-Ro/r`, `-R=o/r` and an inline `GH_REPO=` leave repo null so the current repository's pull request of that number is judged, and `gh pr -R o/r merge 7` is not matched at all - fix: parse the attached short repo form and name the others as known limits beside `gh api`
- [nit] plugins/openspec/hooks/guard.mjs:1384-1389 — The 6 s bound is per `gh pr view`, so two merges in one command (or one slow view plus the git reads) can pass the hook's 10 s timeout and run unjudged, against the plan's H-8 mitigation - fix: share one deadline across the merges, or refuse a second judged merge in the same command
- [nit] openspec/changes/own-pr-auto-merge-before-assign-release/proof/real-run.txt — The real run with real gh shows only the passing train case, the `pr-view` refusal and `--disable-auto`; the change's main refusal (AC-1 unassigned) is shown only by the spawned hook with a fake gh - fix: at delivery, pipe `gh pr merge <this change's PR> --auto` to the hook before the release step and save the stderr
- [praise] plugins/openspec/hooks/guard.mjs:1271-1339 — One predicate reuses the delivery checker's own reader (parseReleaseNote, releaseStateAt, changeAdrs) instead of a second release judge, with injected gh/load and a keyed reason table that the tests pin with their own literal strings

### How F1 was checked
A probe script in the session scratchpad (outside the tree) built the fixture repository with `noteRepo`, merged `feat` into `main`, pushed, added only `openspec/changes/feat/retro.md` on a new branch and called `releaseMergeProblem` with a stub `gh`. With an assigned release and an ADR: `the release lines of change feat are edited by hand (docs/adr/feat.md)`. With packs and no ADR: `the release of change feat is unassigned at the pull request's head`. With `packs: []`: no refusal. The parser behaviour in F3 and F4 was read from `prMergeCall` output for part of the quoted commands in the same probe and from the code for the rest. F2 was read from the code.

### Phase notes
- No test suite or test file was run; test results were read from proof/ (gate 79 files, 5389 tests, 0 fail at cdf8e68c; the new file 31 of 31 on fake and real git).
- Reuse: no second release reader was added; `ghRunner` keeps guard.mjs free of a static import of the pack (D-39).
- No locked decision found contradicted; deep ADR conformance is left to the adr-reviewer.

### Summary
- 6 findings (1 blocking, 1 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
