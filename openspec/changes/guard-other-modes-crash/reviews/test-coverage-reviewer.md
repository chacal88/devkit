Verdict: rejected
Commit: 35ba5682d5de713d40d6704a012c7a45dd7af411

## Coverage analysis — guard-other-modes-crash (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/guard.mjs:924 — [7] No test puts a destination on the continued line: every continuation case ends right after the backslash or is a comment or here-document, so if joinContinued stripped the backslash but kept the newline, `sed -i 's/a/b/' \<newline> src/a.ts` would report no write and `cp a.txt \<newline> src/a.ts` would report a.txt, with the listed cases unchanged (probed on a scratch copy) - write in: plugins/openspec/hooks/guard.test.mjs, block 'AC-1 shell destinations', a bashWrites assertion with both commands giving ['/r/src/a.ts'] · refuted: joinContinued also serves prMergeCalls, so guard-pr-merge.test.mjs:340 (gh pr merge 7 backslash-newline --disable-auto must pass) fails under the described mutant / joinContinued also serves prMergeCalls, so guard-pr-merge.test.mjs:340 (gh pr merge 7 backslash-newline --disable-auto must pass) fails under the described mutant / joinContinued also serves prMergeCalls, so guard-pr-merge.test.mjs:340 (gh pr merge 7 backslash-newline --disable-auto must pass) fails under the described mutant
- [important] plugins/openspec/hooks/guard.mjs:1337 — [6] The spec says a merge after `&` or a backtick is still judged, but no test does it behind an echo or printf: with `&` and the backtick dropped from the split of commandBefore, `echo ok & gh pr merge 7` returns null (the merge skips the release rule) and no test input changes (probed on a scratch copy) - write in: plugins/openspec/hooks/guard-pr-merge.test.mjs, the list of 'AC-5 merges after a comment, a semicolon, a substitution or a pipe are still judged' (add `echo ok & gh pr merge 7` and an echo with a backtick before the merge)
- [nit] plugins/openspec/hooks/guard.mjs:1274 — [4] The nested-parenthesis count of closingParenthesis is unpinned: cutting at the first `)` makes `GH_REPO=$(a $(b)) gh pr merge 7` judged with no repository instead of refused as unreadable, and no test nests a substitution there - write in: plugins/openspec/hooks/guard-pr-merge.test.mjs, 'AC-4 a substituted GH_REPO is unreadable and asks no gh'
- [nit] plugins/openspec/hooks/guard.mjs:836 — [4] No test pins that the archive exemption reads the checkout's own git branch: reading DEVKIT_BRANCH first would stay green, and DEVKIT_BRANCH=chore/archive-old on another branch would open product code - write in: plugins/openspec/hooks/guard.test.mjs, block 'AC-3 an archive branch'
- [nit] plugins/openspec/hooks/guard.mjs:837 — [3] The `archivedIds(root).includes(archiving)` half of the exemption, which tasks.md H-3 keeps for a direct call, has no test: no case calls siblingApprovalViolation with `old` active and not archived on chore/archive-old - write in: plugins/openspec/hooks/guard.test.mjs, beside the direct siblingApprovalViolation test
- [nit] plugins/openspec/hooks/guard-pr-merge.test.mjs:915 — [3] Timing-bound test: the single 4 s view must fit the 6 s bound with about 2 s of margin for the fake gh's start-up, so it can fail on a loaded machine; it is the only end-to-end proof of the shared runner (M4) and the plan declares the risk

In-scope surfaces: devkit-openspec hook (`plugins/openspec/hooks/guard.mjs`, tests `guard.test.mjs` and `guard-pr-merge.test.mjs` on node:test), `docs/openspec-flow.md`.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading the tests and the recorded proof; no test file was run):
- `CRASH_GUARDED` edit entry to `crashExit` -> T9 to T13 (exit code and one guard line)
- `CRASH_GUARDED` agent entry, rejection awaited -> T14 to T16; lock's own catch -> T17 (asserts `why: error` in the hook log)
- `bashWrites` -> `joinContinued(sanitize)` and `destinationWords` -> T1, T3, T4 (through the hook), T20; continued destination: gap (F1)
- `siblingApprovalViolation` reason and archive exemption -> T5 to T8; own-branch source and direct-call half: gap (F4, F5)
- `prMergeCalls` -> `prMergeCall(text, before)` -> P7, P9, P10, and the existing second-merge-after-pipe and `--disable-auto` continued-line cases; `&` and backtick before an echo: gap (F2)
- repository precedence and substituted values -> P6, P8, P14, P15, P16; nested substitution: gap (F3)
- `REMOTE_URL` -> `namesAnotherRepository` -> P1 to P5 (through the hook)
- `judgeLate` -> one `boundedGhRunner` -> P13; deadline arithmetic -> P12

Mutation runs: 0 suite runs. Three mutations behind F1 to F3 were probed by calling `bashWrites` and `prMergeCall` of a scratch copy outside the repository; that is a function call, not a test run. The 14 recorded mutations (`proof/mutation-m1.txt` to `m14.txt`) each show the named test red.

No mock-only test found: P12 injects `spawn` and `now` and asserts on the timeouts the runner computes, and P13 covers its wiring.

On the red run: `proof/red.txt` uses M8, which removes the `edit` and `agent` entries altogether rather than restoring the base dispatch. By reading, the base dispatch exits 1 where T9 and T14 expect 2, so they would be red at the base too; no finding.

### Well covered
- Crash exit by adoption for `edit` and `agent`, including a JSON null payload, an unreadable config and the bypass (T9 to T18).
- Shell syntax after a destination, both as a pure function and through the hook, allow and refuse sides (T1, T4).
- Signs inside substitutions and expansions (T20, red under M9).
- Both anchors of `REMOTE_URL` and of the archive-branch pattern's start (P4, P5, T8; red under M1, M2, M6).
- The shared 6 s bound, end to end (P13, red under M4).

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 0 praise; open: F2, F3, F4, F5, F6; fixed: none; refuted: F1
