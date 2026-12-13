Verdict: rejected
Commit: 9a858b9254aec6f892d693695043ada72b1b2328

## Coverage analysis — own-pr-auto-merge-before-assign-release (d628bd47..HEAD)

### Findings
- [blocking] plugins/openspec/hooks/guard.mjs:1332 — [8] The ADR half of the release is unpinned at the guard's seam: pass `adrs: []` (or read `changeAdrs(root, null, id)` from the working tree) and all 31 tests stay green, since every assigned fixture uses the full `stepCommit` and the only `packs: []` case has `adr: false`; a `packs: []` change with an unnumbered ADR, or versions assigned with the ADR unnumbered, would then merge (the PR 270 incident). Write in guard-pr-merge.test.mjs, bash hook, from `withMainCheckout()`: `note: NOTHING_NOTE` with the default ADR is refused `unassigned`, and `stepCommit(root, { adr: false })` is refused `hand` naming docs/adr/feat.md.
- [important] plugins/openspec/hooks/guard.mjs:1333 — [6] Judging every noted change is unpinned: replace `continue` with `return null` and no test goes red, because T-29 has the unassigned `feat` sorting before the assigned `zed`; a head with an assigned folder sorting first and an unassigned one after it would merge. Write in guard-pr-merge.test.mjs: add an `extra` folder `aaa` with `packs: []` beside the unassigned `feat` and expect the refusal naming `feat`.
- [important] plugins/openspec/hooks/guard.mjs:1322 — [6] 'Only the folders the head changes are judged' has no negative case: list every noted folder at the head instead of the merge-base diff (or diff against the tip) and no test goes red, since no fixture has another noted change on `main`; in a real project, delivered and not yet archived notes would then refuse unrelated merges as stale. Write in guard-pr-merge.test.mjs: commit `openspec/changes/other/release.md`, unassigned, on main before branching, and expect the assigned `feat` to pass.
- [important] plugins/openspec/hooks/guard.mjs:2192 — [6] The segment folder is not asserted from the hook to `gh`: set `dir: cwd` in `merges.push`, or drop `cwd: dir` from `ghRunner` (line 1265), and nothing goes red because the fake gh ignores its folder (T-28 covers only the injected runner); `cd <other worktree> && gh pr merge --auto` would then judge the session folder's branch. Write in guard-pr-merge.test.mjs: a gh wrapper of the test's own that records `pwd`, then run the no-selector merge after a `cd`.
- [important] plugins/openspec/hooks/guard.mjs:1386 — [5] No test has two judged merges in one command: judge only `merges[0]` and the suite stays green (in the pipe case the first call is `--disable-auto`, which is never collected), so `gh pr merge 7 --auto && gh pr merge 8 --auto` could merge an unassigned 8. Write in guard-pr-merge.test.mjs with per-call `pr-view` fixtures: the first assigned, the second unassigned, expect the second's refusal.
- [important] plugins/openspec/hooks/guard.mjs:1265 — [5] The 6 s bound of the real `gh` runner is unpinned: T-26 injects an ETIMEDOUT result, so removing or raising `timeout: 6000` keeps every test green, and a hung `gh` would outlast the hook's 10 s budget and let the merge run unjudged. Write in guard-pr-merge.test.mjs: a `pr-view` fixture with `sleep: 7` and expect the `timed out after 6 s` refusal.
- [nit] plugins/openspec/hooks/guard.mjs:1227 — [3] Segment-reader branches without a case: a backtick group with spaces (`--match-head-commit `git rev-parse HEAD``; only the space-free `id` is tried), the value options `-b`, `-F`, `--body-file`, `--subject`, `-t`, `-A`, `--author-email`, and the `&` and `)` command ends.
- [nit] plugins/openspec/hooks/guard.mjs:1316 — [4] Every judged fixture has base `main`, so hardcoding `main` for `tip`, or for `--base` in the reason, goes unnoticed; one case with a single-PR `baseRefName` other than `main` would pin the field from `gh` to git and to the message.
- [nit] plugins/openspec/hooks/guard.mjs:1285 — [3] Also unasserted: a `release_tag` the setting reader refuses turns the rule off; the `gh pr view failed: exit 1` text when stderr is empty; the `^`/`$` anchors of the `train/<n>` exemption; and T-19's invariant says nothing is fetched but no assertion would catch a fetch.
- [nit] plugins/openspec/hooks/guard-pr-merge.test.mjs:367 — [2] Implementation-coupled: asserts the key set of `PR_MERGE_REASONS`, which the exact-reason assertions already cover by behaviour.
- [praise] plugins/openspec/hooks/guard-pr-merge.test.mjs:57 — Refusals are compared as whole stderr strings written in the test (not read from the table under test), most cases pair a refusal with its passing twin through the real hook process, and the red run shows all 30 first tests failing on the base guard.

In-scope surfaces: `plugins/openspec/hooks` (guard.mjs, the new guard-pr-merge.test.mjs, the map pins in test-suite.test.mjs), `scripts/test-map.json`, `docs/openspec-flow.md`.

Blocking gaps (8-10 without a plan): 1 (F1).

Method: static reading only; no test file or suite was run and no mutation run was made. Each surviving-mutation claim comes from reading the fixtures against the code. Test results are those saved under `proof/`.

### Seams checked
- `guardBash` collects a merge (opted in, `release_tag` set) -> caught by T-10 and T-11.
- `cd` moves the project root of the merge -> caught by T-22; the folder `gh` runs in -> gap (F4).
- `judgeLate` blocks a refusal -> caught by T-1; every collected merge -> gap (F5).
- `--disable-auto`, comment, pipe and continued line -> caught by T-8 and T-24b.
- `gh pr view` argv (selector, `--repo`, fields) -> caught by T-17 and T-28.
- `headRefOid` judged instead of local HEAD -> caught by T-6 and T-7.
- `releaseStateAt` verdict to reason (unassigned, stale, hand, error) -> caught by T-1, T-3, T-4, T-5; its `adrs` argument -> gap (F1).
- Which folders are judged, and all of them -> gaps (F3, F2).
- `baseRefName` to the two-PR exemption -> caught by T-14; to the tip and the message -> gap (F8).
- Train, archive and no-note exemptions -> caught by T-12, T-13, T-9.
- Lazy load of `deliver-check.mjs` failing -> caught by T-23.
- A rejection in the async path exits 2 -> caught by the existing `guard bash dispatch:` test of guard.test.mjs, which shares the dispatch catch.
- Test map links of the new file -> caught by test-suite.test.mjs (the red first gate run shows it).

### Well covered
- Unassigned and assigned, with `--auto` and direct: T-1, T-2.
- Stale after the base moves, including a `packs: []` note: T-3, T-30.
- Assignment only local versus pushed, and a local HEAD that differs: T-6, T-7.
- The unreadable inputs, each with `--disable-auto` still passing: T-18 to T-21.
- Verdict from a checkout on `main` by number, branch, URL or none: T-16, T-17.
- The `--admin` destructive-git reason still comes first: T-15.

### Summary
- 10 findings (1 blocking, 5 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6, F7, F8, F9, F10; fixed: none; refuted: none
