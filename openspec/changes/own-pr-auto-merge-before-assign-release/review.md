# Review: own-pr-auto-merge-before-assign-release, round 1

Path: agents · range `d628bd471d0493502b47305f397d545d4c9a2452..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 3 | 3 | 0 | 9a858b9 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | 9a858b9 |
| code-quality-reviewer | rejected | 1 | 1 | 2 | 0 | 9a858b9 |
| test-coverage-reviewer | rejected | 1 | 5 | 6 | 0 | 9a858b9 |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/guard-pr-merge.test.mjs:8-12 — The new test file never calls fakeGitFile(), so every run of it is on real git, with or without DEVKIT_SUITE_GIT (sibling release-note tests call it): this drifts from ADR 0041 decision 3 (fake by default; decision 5 would allow the guard's git readings on real git, but the plan does not list the file so), and the claims that it runs on the fake are false (tasks.md Test runs and H-8, proposal.md ADR list; evidence.md's separate fake and real-git rows are the same mode), so the fake-verb risk of H-8 was never exercised; fix by calling fakeGitFile() (realGit(t) where a test needs real git) and rerunning, or by declaring the file real-layer under ADR 0041 decision 5 and correcting those claims.
- adr-reviewer — [important] plugins/openspec/hooks/guard.mjs:1268 — In a project with devkit.delivery.train (this repository) the refusal still tells the session to run release-merge.mjs --assign on the change branch, for a boarded change's own pull request too, while ADR 0034 decision 1 has the train's join write the numbers and assign-release only with no train (flow rows N5/N6 say 'no train'), and ADR 0022 decision 10 never merges a boarded change's own pull request; neither the spec nor the plan says what an unboarded or boarded pull request should do in a train project; fix by wording the reason for train projects (board it on the train) or by having the owner decide that an unboarded pull request is numbered by assign-release and stating it in the spec.
- adr-reviewer — [important] plugins/openspec/hooks/guard.mjs:1309-1317 — A merge of another repository's pull request (gh pr merge 5 -R other/repo, or its URL) from a project that names devkit.release_tag is viewed there but judged against the local clone, so it is refused as 'head is not fetched' with advice to git fetch from origin that cannot help (read from the code, not run): a repository that never chose devkit meets the gate, against ADR 0004's intent; fix by leaving alone a pull request whose repository is not the project's origin, or by declaring that limit in the spec.
- spec-reviewer — [important] plugins/openspec/hooks/guard.mjs:1320 — Gap between spec and code: a head with no merge base with origin/<base> (a shallow clone) is refused before the guard knows whether it holds any release.md, with a reason that names no change; only tasks.md H-2 step 7 states it, while the spec says the reason SHALL name the change, lists four unreadable inputs, and says a head with no noted change is not refused. Add the case to the spec delta or drop it.
- spec-reviewer — [important] plugins/openspec/hooks/guard.mjs:1243 — Partial coverage of 'reads only the words of the merge command': attached or clustered short options are misread (confirmed with prMergeCall: '-R=o/r' and '-Ro/r' give repo null, so the local repository's pull request is judged; '--auto -dR o/r' gives selector 'o/r'; '--auto -st ""' gives selector '""', which refuses even an assigned and current release as unreadable).
- code-quality-reviewer — [blocking] plugins/openspec/hooks/guard.mjs:1322-1336 — A further pull request of an already delivered, not yet archived change (the documented post-merge tick / retro / ADR 0028 flow, docs/openspec-flow.md:185) is refused: release.md is still in the folder and releaseStateAt recomputes the bump on a merge base that already holds it, so a docs-only follow-up reads `unassigned` (or `edited by hand (docs/adr/feat.md)` with an ADR), reproduced on the fixtures, and the reason's `release-merge.mjs --assign` would bump the packs a second time - fix: judge an id only when its release is not already delivered on the base (for example skip an id whose release.md the merge base already holds), with a spec scenario and a test of the post-merge follow-up (plan revision)
- code-quality-reviewer — [important] plugins/openspec/hooks/guard.mjs:2189-2192 and 1317 — A merge of another repository's pull request from a devkit session (`gh pr merge 5 -R o/other`, its URL, or `cd /non-devkit-repo && gh pr merge 5`, which falls back to sessionRoot) is viewed on the other repository and then refused `head ... is not fetched in this clone; git fetch origin <branch>`, a fetch that can never satisfy it; no test or scenario covers it - fix: ask gh for the pull request's URL or repository and return null when it is not the project's origin repository, with a test
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/guard.mjs:1332 — [8] The ADR half of the release is unpinned at the guard's seam: pass `adrs: []` (or read `changeAdrs(root, null, id)` from the working tree) and all 31 tests stay green, since every assigned fixture uses the full `stepCommit` and the only `packs: []` case has `adr: false`; a `packs: []` change with an unnumbered ADR, or versions assigned with the ADR unnumbered, would then merge (the PR 270 incident). Write in guard-pr-merge.test.mjs, bash hook, from `withMainCheckout()`: `note: NOTHING_NOTE` with the default ADR is refused `unassigned`, and `stepCommit(root, { adr: false })` is refused `hand` naming docs/adr/feat.md.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:1333 — [6] Judging every noted change is unpinned: replace `continue` with `return null` and no test goes red, because T-29 has the unassigned `feat` sorting before the assigned `zed`; a head with an assigned folder sorting first and an unassigned one after it would merge. Write in guard-pr-merge.test.mjs: add an `extra` folder `aaa` with `packs: []` beside the unassigned `feat` and expect the refusal naming `feat`.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:1322 — [6] 'Only the folders the head changes are judged' has no negative case: list every noted folder at the head instead of the merge-base diff (or diff against the tip) and no test goes red, since no fixture has another noted change on `main`; in a real project, delivered and not yet archived notes would then refuse unrelated merges as stale. Write in guard-pr-merge.test.mjs: commit `openspec/changes/other/release.md`, unassigned, on main before branching, and expect the assigned `feat` to pass.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:2192 — [6] The segment folder is not asserted from the hook to `gh`: set `dir: cwd` in `merges.push`, or drop `cwd: dir` from `ghRunner` (line 1265), and nothing goes red because the fake gh ignores its folder (T-28 covers only the injected runner); `cd <other worktree> && gh pr merge --auto` would then judge the session folder's branch. Write in guard-pr-merge.test.mjs: a gh wrapper of the test's own that records `pwd`, then run the no-selector merge after a `cd`.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:1386 — [5] No test has two judged merges in one command: judge only `merges[0]` and the suite stays green (in the pipe case the first call is `--disable-auto`, which is never collected), so `gh pr merge 7 --auto && gh pr merge 8 --auto` could merge an unassigned 8. Write in guard-pr-merge.test.mjs with per-call `pr-view` fixtures: the first assigned, the second unassigned, expect the second's refusal.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:1265 — [5] The 6 s bound of the real `gh` runner is unpinned: T-26 injects an ETIMEDOUT result, so removing or raising `timeout: 6000` keeps every test green, and a hung `gh` would outlast the hook's 10 s budget and let the merge run unjudged. Write in guard-pr-merge.test.mjs: a `pr-view` fixture with `sleep: 7` and expect the `timed out after 6 s` refusal.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: own-pr-auto-merge-before-assign-release, round 2

Path: agents · range `f40d5f4c..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 393015f |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 393015f |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 393015f |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 393015f |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
