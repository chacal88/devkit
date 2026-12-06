# Retro: suite-session-env

1. Went wrong: the implementer and the first gate waited on the Mac whole-suite lock held by two
   trains in a row (66, 67); a merge of the base after the evidence forced the selective gate to
   run again. Task 1.4's check named `grep -c`, which counts lines, not occurrences (a nit,
   disclosed in `evidence.md`).
2. Better next time: nothing new; the lock, load and base-merge rules already in `CLAUDE.md` and
   the coordinator's briefs covered every wait.
3. Remember: the suite runner deletes `CLAUDE_CODE_SESSION_ID` from each test file's environment;
   a test that needs a session sets it itself.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The runner now removes `CLAUDE_CODE_SESSION_ID` (documented in `CONTRIBUTING.md`) | tooling | memory-only | project |

## Proposed updates

None.
