Verdict: rejected
Commit: 35ba5682d5de713d40d6704a012c7a45dd7af411

## Quality review — guard-other-modes-crash (round 1)

### Findings
- [blocking] plugins/openspec/hooks/guard.mjs:1378 — Release-gate regression: `prMergeCalls` now runs `sanitize` before joining continued lines, and `sanitize`'s `\\.` cannot cross a newline, so a double-quoted string holding `\` + newline mispairs the quotes and blanks the merge: `gh pr comment 7 --body "one \<newline>two" && gh pr merge 7 --auto --subject "t"` yields no merge call at HEAD (the base judges it), so an unassigned release merges; fix: make the double-quote pattern in `sanitize` accept `\\[\s\S]` and add this command as a refused case in guard-pr-merge.test.mjs.
- [nit] plugins/openspec/hooks/guard.mjs:925 — `joinContinued` joins after an even number of backslashes and joins with a space: `echo a \\<newline>cp x src/a.ts` is no longer judged (the base judged it), and `cp a src/\<newline>b.ts` is judged as `b.ts`; fix: join only on an odd count of final backslashes and join with the empty string, as the shell does.
- [nit] plugins/openspec/hooks/guard.mjs:1253 — `groupsAsWords` reads an escaped opener or a pattern parenthesis as an open group and drops the rest of the command: `cp a\`b src/a.ts`, `cp a\$( src/a.ts` and `cp ${x//(/_} src/a.ts` give no destination at HEAD while the base gives `src/a.ts`; fix: skip `\`-escaped characters and count parentheses and braces separately.
- [nit] plugins/openspec/hooks/guard.mjs:1232 — `REPO_OPT` still has two readings of `-R=x` (`=` as separator or as part of the value), so a failing match backtracks exponentially with the number of `-R=` options (measured on `prMergeCall`: 18 take 10 ms, 22 take 149 ms, 24 take 571 ms), against the comment that rules this out; fix: `-R(?:=|\s+|(?!=))`.
- [nit] openspec/changes/guard-other-modes-crash/proof/red.txt — M8 is not a stand-in for a red run at the base: removing the `edit` entry from `CRASH_GUARDED` turns the edit mode off altogether (the assertions get exit 0, not the base's 1), and no recorded mutation targets the `Judged:` suffix (T5) or the archive exemption (T6); fix: run the two filtered files against the base `guard.mjs` in a scratch clone and record it.
- [praise] plugins/openspec/hooks/guard.mjs:1386 — `boundedGhRunner` fixes one deadline per command, never passes `timeout: 0` to `spawnSync` (which means no bound), answers in the shape of a real timeout so the existing reason applies, and takes `spawn` and `now` as seams for a deterministic test.
- [praise] plugins/openspec/hooks/guard.mjs:2710 — The `CRASH_GUARDED` table routes `edit` and `agent` through the existing ADR 0058 exit rule instead of adding a second crash handler.

### What was analyzed

- Plan files, ADR, the four spec deltas, evidence and every proof file, then the diff of `guard.mjs`, both test files and `docs/openspec-flow.md`.
- Scope: the product, test and doc files are the four the plan declares.
- No test suite or test file was run; the suite results are read from `proof/`.

### Own demonstrations (real output at the reviewed commit)

- `guard.mjs edit` with `file_path: 5` in this devkit-lite worktree: exit 2, `devkit guard: The "paths[1]" argument must be of type string. Received type number (5)`.
- `guard.mjs agent` with a `null` payload: exit 2, `devkit guard: Cannot read properties of null (reading 'cwd')`. `guard.mjs ask` with `null`: exit 0, empty stderr.
- `bashWrites("cp a.txt /x/body.md 2>&1 | cat # copy", "/r")` gives `["/x/body.md"]`. `prMergeCall` gives repository `o/r` for `gh -R o/r pr merge 7`, and null for `-h` and for an `echo` before the words.
- F1 was measured with the exported `commandSegments`, `sanitize` and `prMergeCall` composed as `prMergeCalls` composes them (that function is not exported), against the same command through the base's join-first order: HEAD gives no call, the base gives selector 7.
- The base side of F2 and F3 was read from a checkout at `9e941496`, whose `bashWrites` is the pre-change one.
- Observed during the review: the installed (base) hook refused a read-only command of this review because it took `2>/dev/null` as the destination of `cp`, the defect AC-1 fixes.

### Notes

- The evidence gate ran with `TMPDIR=/var/tmp/d`, not the literal command of task 1.9; `evidence.md` says so.

### Summary
- 5 findings (1 blocking, 0 important, 4 nit) + 2 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
