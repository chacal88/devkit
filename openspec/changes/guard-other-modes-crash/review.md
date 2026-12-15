# Review: guard-other-modes-crash

# Review: guard-other-modes-crash, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 1 | 0 | 1 | 0 | 35ba568 |
| test-coverage-reviewer | rejected | 0 | 1 | 2 | 1 | 35ba568 |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 35ba568 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | 35ba568 |
| security-reviewer | rejected | 0 | 2 | 2 | 0 | 35ba568 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [blocking] plugins/openspec/hooks/guard.mjs:1378 — Release-gate regression: `prMergeCalls` now runs `sanitize` before joining continued lines, and `sanitize`'s `\\.` cannot cross a newline, so a double-quoted string holding `\` + newline mispairs the quotes and blanks the merge: `gh pr comment 7 --body "one \<newline>two" && gh pr merge 7 --auto --subject "t"` yields no merge call at HEAD (the base judges it), so an unassigned release merges; fix: make the double-quote pattern in `sanitize` accept `\\[\s\S]` and add this command as a refused case in guard-pr-merge.test.mjs.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:1337 — [6] The spec says a merge after `&` or a backtick is still judged, but no test does it behind an echo or printf: with `&` and the backtick dropped from the split of commandBefore, `echo ok & gh pr merge 7` returns null (the merge skips the release rule) and no test input changes (probed on a scratch copy) - write in: plugins/openspec/hooks/guard-pr-merge.test.mjs, the list of 'AC-5 merges after a comment, a semicolon, a substitution or a pipe are still judged' (add `echo ok & gh pr merge 7` and an echo with a backtick before the merge)
- spec-reviewer — [important] plugins/openspec/hooks/guard.mjs:913-921 — Partial: delta change-delivery, "Words that merge nothing are not judged as a merge" (a merge after `;` or a backtick SHALL still be judged): `withoutComments` takes a `#` inside backticks or `${ }` for a comment to the end of the line, so ``echo `date # now`; gh pr merge 7``, ``x=`a # b` && gh pr merge 7`` and `echo ${x:- #}; gh pr merge 7` yield no merge call (probed), while bash runs what follows; the base had no comment removal and judged them. The requirement's "to the end of its line" does not say what a `#` inside a substitution or an expansion does, and the change settled it silently (the destination rule does treat those groups).
- spec-reviewer — [important] plugins/openspec/hooks/guard.mjs:1336-1355 — Partial: delta change-delivery, "The release rule reads the repository wherever the merge command names it" (inline `GH_REPO=` before `gh` in the same simple command) and "Words that merge nothing" (a simple command that starts with `echo`/`printf`): `commandBefore` takes a shell keyword or `{` as the command's first word, so after `then` or `{` the `GH_REPO` is not read (`if true; then GH_REPO=o/r gh pr merge 7; fi` gives repo null, probed) and `then echo gh pr merge 7` is still judged.
- security-reviewer — [important] plugins/openspec/hooks/guard.mjs:1253 — groupsAsWords treats an escaped or unbalanced opener as a group that takes the rest, and beforeComment treats an escaped space before # as a comment, so writes origin/main judged are now missed: `cp \`x src/a.ts`, `cp \${x src/a.ts`, `cp ${f%(*} src/a.ts` give no target and `cp a\ #1 src/a.ts` gives `a\` (reproduced with bashWrites, base vs head); contrived spellings, no capability beyond the documented python -c limit; fix: skip backslash-escaped characters in both readers and keep the last word when a group does not close.
- security-reviewer — [important] plugins/openspec/hooks/guard.mjs:924 — joinContinued joins a line that ends in an escaped backslash (`echo a\\` then `cp x src/a.ts` on the next line gives no target, origin/main judged src/a.ts; by the same code a following gh pr merge falls under the echo exemption) and joins with a space where the shell joins with nothing (`cp x /w/src\` then `/a.ts` is judged as `/a.ts`); fix: join only an odd run of backslashes, with the empty string.

## Refuted by verification
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:924 — [7] No test puts a destination on the continued line: every continuation case ends right after the backslash or is a comment or here-document, so if joinContinued stripped the backslash but kept the newline, `sed -i 's/a/b/' \<newline> src/a.ts` would report no write and `cp a.txt \<newline> src/a.ts` would report a.txt, with the listed cases unchanged (probed on a scratch copy) - write in: plugins/openspec/hooks/guard.test.mjs, block 'AC-1 shell destinations', a bashWrites assertion with both commands giving ['/r/src/a.ts'] · refuted: joinContinued also serves prMergeCalls, so guard-pr-merge.test.mjs:340 (gh pr merge 7 backslash-newline --disable-auto must pass) fails under the described mutant / joinContinued also serves prMergeCalls, so guard-pr-merge.test.mjs:340 (gh pr merge 7 backslash-newline --disable-auto must pass) fails under the described mutant / joinContinued also serves prMergeCalls, so guard-pr-merge.test.mjs:340 (gh pr merge 7 backslash-newline --disable-auto must pass) fails under the described mutant (3 of 3)

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: guard-other-modes-crash, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 57a7c0a |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 57a7c0a |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 57a7c0a |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 57a7c0a |
| security-reviewer | approved | 0 | 0 | 0 | 0 | 57a7c0a |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
