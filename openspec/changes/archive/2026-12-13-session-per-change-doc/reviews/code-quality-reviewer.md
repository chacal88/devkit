Verdict: approved
Commit: 82c069296376256efab72c0fcf43cea13f2e16a4

## Quality review — session-per-change-doc (round 2)

### Findings

- [blocking] docs/openspec-flow.md:325 ("The load.") — Round 1: the claim that after start anyway the held changes are ordered whatever the load was false for a ready item never ordered; the paragraph now says start anyway reaches only changes that hold `load` and that an unordered item waits, which matches `recordStartAnyway`, `orderReady`, `wakeDue` and the replay in proof/start-anyway.txt. · fixed in 862a94f6
- [important] docs/openspec-flow.md:331 ("Other machines."); plugins/openspec/README.md:28 — Round 1: the paragraph and the README row said a typed run places changes on other machines; both now say every change opens on the machine typed on and a loaded start is held, as `openingOf` does. · fixed in 862a94f6
- [nit] docs/openspec-flow.md:337 ("The locks.") — "an item's session writes none, and never writes `openspec/standing-answers.md`" reads as if only the item's session is barred from that file; say neither ever writes it (left for the retro by the re-approved plan).
- [nit] docs/openspec-flow.md:319 ("Where you answer.") — The delegated-gate exception reads as if an item's session may write a delegated gate; name the run's session or the tick as the writer (left for the retro by the re-approved plan).
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:1640 — The AC-5 test drives the four refusal paths of `conductedAgent` through the real decision function, asserts each `why` and both driver names, and was red before the strings changed.
- [nit] docs/openspec-flow.md:325 ("The load.") — "orders it on a later turn, once the load is below the limit" leaves out that `orderReady` also needs a free slot (`live + pending >= run.places` skips the item); add "and fewer than <n> changes are ordered or driven".
- [nit] docs/openspec-flow.md:858 (troubleshooting row of the held line) — The row still says "tell the session to start anyway" for every held start, which "The load." now says does not reach an item not yet ordered; qualify it (the plan records this copy for the retro).
- [praise] openspec/changes/session-per-change-doc/tasks.md (H-10, H-11, task 1.15) — Each rewritten sentence names the function it describes, and the one claim no test asserts has a replay with real output, which made the fix checkable sentence by sentence.

### Scope of this round

- Checked the previous findings and `3aa8ec812815..HEAD`; the product change there is commit 862a94f6 (`docs/openspec-flow.md`, two paragraphs, and the `devkit` skill row of `plugins/openspec/README.md`). The other paths are the change folder.
- The sentences of "The load." and "Other machines." were read against `orderReady`, `wakeDue`, `holdReady` (`run-file.mjs`), `openingOf`, `sessionDecide`, `recordStartAnyway`, `runCmd` and `askMachines` (`roadmap-loop.mjs`). I found no false statement in them that changes the verdict.
- `git diff --numstat af08db81` prints 14 14 for the flow page and 4 4 for the pack README; `proof/` holds no home-folder path; `git status --porcelain` was empty.

### Notes

- The `machines` description in `plugins/openspec/.claude-plugin/plugin.json` still says "Other machines /devkit roadmap may open changes on", the same claim F2 removed from the two documents. The plan leaves it for the retro because a test pins the text; it is outside this round's lines.
- Task 1.14 asks for `selected` lines in `proof/doc-pins.txt`; the file holds only the `suite:` and exit lines. `evidence.md` says so and the command names the 15 files.
- The held line of `conductCmd` (`roadmap-held`) still offers start anyway for an item it does not reach. That is code, outside this change, and recorded for the retro.

### Acceptance

- AC-1: the fixed passages now have a replay with real output (`proof/start-anyway.txt`) and the gate of task 1.16 (`proof/own-files-round-2.txt`: `suite: 84 files, 5743 tests, 5743 pass, 0 fail`, exit 0). AC-2 and AC-4 to AC-8 are unchanged since round 1.
- No test suite was run in this review.

### Summary
- 6 findings (1 blocking, 1 important, 4 nit) + 2 praise; open: F3, F4, F6, F7; fixed: F1, F2; refuted: none
