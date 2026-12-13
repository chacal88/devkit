Verdict: approved
Commit: 393015f831d2b0a07593f7d2e96f9e54f68a674f

## Quality review — own-pr-auto-merge-before-assign-release, 9a858b92..HEAD (round 2)

### Findings
- [blocking] plugins/openspec/hooks/guard.mjs:1357 — A further pull request of an already delivered, not yet archived change (post-merge tick, retro) was refused and told to assign the release a second time. · fixed in 8c251284
- [important] plugins/openspec/hooks/guard.mjs:1312 — A merge of another repository's pull request from a devkit session was refused as head not fetched, with a fetch that could never satisfy it. · fixed in 8c251284
- [nit] plugins/openspec/hooks/guard.mjs:1250 — False refusals remain: `gh pr merge --help` is judged as the current branch's merge, and `echo gh pr merge 7` or `true # gh pr merge 7 --auto` are judged as merges (probed with prMergeCall at HEAD; the `-sdt "title" 7` case is fixed) - fix: return null for `--help`/`-h` and ignore a match after a `#` word.
- [nit] plugins/openspec/hooks/guard.mjs:1206 — An inline `GH_REPO=o/r` still leaves repo null and `gh pr -R o/r merge 7` is still not matched (probed at HEAD; the attached `-Ro/r` and `-R=o/r` forms are fixed), and neither is named as a known limit - fix: name both beside `gh api` in the known limits.
- [nit] plugins/openspec/hooks/guard.mjs:1280 — The 6 s bound is per `gh pr view`, so two judged merges in one command can pass the hook's 10 s timeout and run unjudged - fix: share one deadline across the merges, or refuse a second judged merge in the same command.
- [nit] openspec/changes/own-pr-auto-merge-before-assign-release/proof/real-run.txt — The real run did not show the change's main refusal with real gh; case (a) now shows PR 270 refused as unassigned. · fixed in 55ec7270
- [praise] plugins/openspec/hooks/guard.mjs:1339 — One predicate reuses the delivery checker's own reader instead of a second release judge, with injected gh/load and a keyed reason table that the tests pin with their own literal strings.
- [nit] plugins/openspec/hooks/guard.mjs:1308 — REMOTE_URL does not read an scp remote without `git@` (`github-work:o/r`) or a trailing slash; when such a remote is the clone's own and another remote is readable (an `upstream`), the own pull request is left unjudged, against the spec's 'no remote of the clone names' (read from the code) - fix: accept `[user@]host:owner/name` and a trailing `/`.

### How round 2 was checked
- Scope: the previous findings and what changed since 9a858b92 in the change's own diff (`f40d5f4c..HEAD`); what the merge of train 130 brought was not reviewed.
- F1 and F2: read `releaseMergeProblem` and `namesAnotherRepository` at HEAD and their tests (a delivered change with and without an ADR, a note that reached `origin/main` after the branch left it, another repository by remote form, owner, name and host); `proof/real-run.txt` (b), (c) with its counterfactual on the round 1 guard, and (e).
- F3 and F4: `prMergeCall` run from HEAD on the quoted commands (a read-only `node -e` probe, no test file).
- `guard.mjs` and `deliver-check.mjs` are unchanged since 8b7425b1, the code the real run names, and nothing outside `openspec/` changed since 8c985aea, where the saved gate ran (both checked with git).

### Phase notes
- No test suite or test file was run. Read from proof/: the gate at 8c985aea, 79 files, 5473 tests, 0 fail; the new file 77 of 77 on fake and real git and `guard.test.mjs` 341 of 341 at 479c5739.
- The new test file now calls `fakeGitFile()`, so the fake and real-git rows are two different modes.
- AC-2, AC-3 and AC-5 rest on the spawned hook with a fake gh and real git reading, as in round 1; AC-1, AC-4 and AC-6 also have real `gh` calls.
- Reuse: no existing remote-URL reader was found in the hooks (the other `git remote` calls list names only).
- No locked decision found contradicted; deep ADR conformance is left to the adr-reviewer.

### Summary
- 7 findings (1 blocking, 1 important, 5 nit) + 1 praise; open: F3, F4, F5, F8; fixed: F1, F2, F6; refuted: none
