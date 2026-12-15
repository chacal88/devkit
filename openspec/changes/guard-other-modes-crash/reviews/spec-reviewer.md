Verdict: approved
Commit: 57a7c0a65c138539a2c40fec97324181efe87bab

## Spec review — guard-other-modes-crash

### Findings
- [important] plugins/openspec/hooks/guard.mjs:913-921 — A `#` inside a backtick or `${ }` taken for a comment hides a following `gh pr merge` from the release rule. · fixed in 3b1298559b73eb3c0ce74dc98b1e4b52bcd66f8d
- [important] plugins/openspec/hooks/guard.mjs:1336-1355 — GH_REPO= and echo after `then` or `{` were not read by commandBefore. · fixed in 3b1298559b73eb3c0ce74dc98b1e4b52bcd66f8d
- [nit] plugins/openspec/hooks/guard.mjs:1355 — `echo >&2 gh pr merge 7` still judged because the redirection `&` cuts. · fixed in 3b1298559b73eb3c0ce74dc98b1e4b52bcd66f8d
- [nit] plugins/openspec/hooks/guard.mjs:924 — joinContinued joined a line ending in an escaped backslash. · fixed in 3b1298559b73eb3c0ce74dc98b1e4b52bcd66f8d
- [nit] openspec/changes/guard-other-modes-crash/specs/change-stages/spec.md:6-31 — The modified requirement did not name the archive-branch exception. · fixed in abe5bcf19200f1550f68a7b3e7e182f44f97cb85
- [nit] openspec/changes/guard-other-modes-crash/release.md:25 — The note said two links to ADR 0058 were repaired when one was broken. · fixed in 22ba8c4e

In-scope specs: openspec/changes/guard-other-modes-crash/specs/{change-delivery,change-stages,coordination-locks,shell-writes}/spec.md; canonical openspec/specs/ of the same four capabilities.

### Coverage
| Requirement | Status |
|-------------|--------|
| The release rule reads the repository wherever the merge command names it (AC-4) | covered |
| A reserved word that starts the simple command is skipped (round-1 addition) | covered |
| Words that merge nothing are not judged as a merge (AC-5) | covered |
| A merge command the guard cannot read exactly is judged whole | covered |
| A merge command's lines continue as the shell continues them | covered |
| A remote in the short SSH form or with a trailing slash names its repository (AC-6) | covered |
| All pull request views of one command share one bound (AC-7) | covered |
| The product-code gate looks at the sibling worktrees, modified (AC-2) | covered |
| A checkout on its own archive branch is not held by a sibling's change (AC-3), incl. DEVKIT_BRANCH scenario | covered |
| A crash of the edit hook blocks the write where devkit is adopted or adoption cannot be told (AC-8) | covered |
| A crash of the hand-off hook blocks the hand-off where devkit is adopted or adoption cannot be told (AC-9) | covered |
| A failure of the ask hook lets the question through (AC-10) | covered |
| The destination of a copy, move or in-place edit (AC-1), a continued line, a command the hook cannot read exactly | covered |
| The decision record (AC-11) | covered |

### Notes
- Scope creep: none. The new requirements and scenarios of the shell-writes and change-delivery deltas (continued lines, commands read exactly or not, reserved words, DEVKIT_BRANCH) are in the delta specs the owner approved in the revised plan (approval.md, attempt 6), and the code of 3b129855 matches them.
- Only guard.mjs changed in product code since round 1 (commit 3b129855); proof/green-r1.txt records 483 tests passing for the two guard test files at that head.
- Probed by importing the guard: `printf a\\` then `cp c src/d.js` gives `/r/src/d.js`, and `cp x /w/src\` then `/a.ts` gives `/w/src/a.ts` (F4 and the join with nothing). The release-rule cases of F1 to F3 are pinned by the scenarios' tests named in proof/green-r1.txt; prMergeCalls is not exported, so I did not probe it directly.
- Recorded decisions: ADR 0004, 0011 and 0058 still applied, not contradicted.
- No new finding this round.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 0 praise; open: none; fixed: F1, F2, F3, F4, F5, F6; refuted: none
