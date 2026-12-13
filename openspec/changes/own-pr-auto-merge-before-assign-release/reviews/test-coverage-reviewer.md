Verdict: approved
Commit: 393015f831d2b0a07593f7d2e96f9e54f68a674f

## Coverage analysis — own-pr-auto-merge-before-assign-release (f40d5f4c..HEAD, round 2 since 9a858b92)

### Findings
- [blocking] plugins/openspec/hooks/guard.mjs:1365 — [8] The ADR half of the release is unpinned at the guard's seam: pass `adrs: []` (or read `changeAdrs(root, null, id)` from the working tree) and no test goes red, so a `packs: []` change with an unnumbered ADR, or versions assigned with the ADR unnumbered, would merge (the PR 270 incident). · fixed in b53dff827afabae59945901dfe6e16c5f0a493be
- [important] plugins/openspec/hooks/guard.mjs:1366 — [6] Judging every noted change is unpinned: replace `continue` with `return null` and no test goes red, because the unassigned `feat` sorted before the assigned `zed`. · fixed in b53dff827afabae59945901dfe6e16c5f0a493be
- [important] plugins/openspec/hooks/guard.mjs:1354 — [6] 'Only the folders the head changes are judged' has no negative case: list every noted folder at the head, or diff against the tip, and no test goes red. · fixed in b53dff827afabae59945901dfe6e16c5f0a493be
- [important] plugins/openspec/hooks/guard.mjs:1280 — [6] The segment folder is not asserted from the hook to `gh`: set `dir: cwd` in `merges.push`, or drop `cwd: dir` from `ghRunner`, and nothing goes red. · fixed in b53dff827afabae59945901dfe6e16c5f0a493be
- [important] plugins/openspec/hooks/guard.mjs:1419 — [5] No test has two judged merges in one command: judge only `merges[0]` and the suite stays green. · fixed in b53dff827afabae59945901dfe6e16c5f0a493be
- [important] plugins/openspec/hooks/guard.mjs:1280 — [5] The 6 s bound of the real `gh` runner is unpinned: removing or raising `timeout: 6000` keeps every test green. · fixed in b53dff827afabae59945901dfe6e16c5f0a493be
- [nit] plugins/openspec/hooks/guard.mjs:1226 — [3] Segment-reader branches still without a case: a backtick group with spaces (only the space-free `id` is tried), the value options `-b`, `-F`, `--body-file`, `--subject`, `-A`, `--author-email` (`-t` is now covered by the grouped short options), and the `&` and `)` command ends.
- [nit] plugins/openspec/hooks/guard.mjs:1347 — [4] No judged fixture pins a base other than `main` to the tip or the message: hardcoding `main` for `tip`, or for `--base` in the reason, goes unnoticed (the `gone` base case asserts only exit 2).
- [nit] plugins/openspec/hooks/guard.mjs:1301 — [3] Still unasserted: a `release_tag` the setting reader refuses turns the rule off; the `gh pr view failed: exit 1` text when stderr is empty; the `^`/`$` anchors of the `train/<n>` exemption (the fetch part of this finding is now asserted, in 005bbdee).
- [nit] plugins/openspec/hooks/guard-pr-merge.test.mjs:369 — [2] Implementation-coupled: asserts the key set of `PR_MERGE_REASONS`, which the exact-reason assertions already cover by behaviour.
- [praise] plugins/openspec/hooks/guard-pr-merge.test.mjs:49 — Refusals are compared as whole stderr strings written in the test (not read from the table under test), most cases pair a refusal with its passing twin through the real hook process, and the red runs under proof/ show the new tests failing before the guard edits.

In-scope surfaces: `plugins/openspec/hooks` (guard.mjs, guard-pr-merge.test.mjs), `docs/openspec-flow.md`.

Blocking gaps (8-10 without a plan): 0. F1 to F6 are closed; F7 to F10 are nits that stand. No new finding in what changed since 9a858b92.

Method: static reading only; no test file or suite was run and no mutation run was made. Each red-if-broken claim comes from reading the fixtures against the code. Test results are those saved under `proof/`: the own-files gate at 8c985aea on the fake git, `suite: 79 files, 5473 tests, 5473 pass, 0 fail`, with no path outside openspec/ changed since. The real-git run in `proof/real-git.txt` is from before review round 1 (31 tests), so it does not cover the tests added since.

### Seams checked (new or changed since round 1)
- Delivered note (merge base holds `release.md`) not judged -> caught by the two 'further pull request of a delivered change' tests; merge base and not the tip -> caught by 'a note that reached origin/main only after the branch left it is still judged'.
- `url` asked of `gh` and carried to the repository comparison -> caught by the pinned `FIELDS` and the `-R other/repo` test.
- Another repository's pull request left alone, ahead of the head-not-fetched refusal -> caught by the `-R other/repo` test.
- Owner and name comparison (letter case, `.git`, user, port, SSH alias, other host, second remote, no repository remote, unreadable URL, anchors) -> each has a case through the bash hook.
- Short options (`-Ro/r`, `-R=o/r`, `-dR o/r`, `-st`, `-sdt`, `-s=t`, a dashed branch) -> caught by the `prMergeCall:` cases.
- Train reason: `pr.train` from `readTrainSetting` to `thenAssign` -> caught in both directions by the board-first test and the no-train test.

### Previous findings
- F1: the `packs: []` with unnumbered ADR case and the `stepCommit(root, { adr: false })` case, both from a checkout on `main`.
- F2: the `aaa` assigned folder sorting before `feat`.
- F3: the other change's note on `main`; since the delivered-note filter, listing every folder at the head gives the same verdicts, and the filter itself is pinned by the delivered-change tests.
- F4: the `gh` wrapper that records `pwd` after a `cd`.
- F5: the two-merge command with per-call `pr-view` fixtures.
- F6: the `sleep: 7000` view refused as timed out.

### Well covered
- The unreadable selector and repository refused through the hook with no `gh` call, and `--disable-auto` inside a substitution or as a redirection target not turning the rule off (005bbdee).
- A head the clone lacks refused with the remote-tracking refs unmoved, with a control fetch that does move them.

### Summary
- 10 findings (1 blocking, 5 important, 4 nit) + 1 praise; open: F7, F8, F9, F10; fixed: F1, F2, F3, F4, F5, F6; refuted: none
