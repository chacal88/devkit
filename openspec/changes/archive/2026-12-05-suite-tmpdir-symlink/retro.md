<!-- devkit-stage retro result=passed attempt=1 commit=a6963860656d56d91bb8afd8e4da3981dd1d6f90 -->
## Retro: suite-tmpdir-symlink

1. Went wrong: three test runs of this change overlapped the machine's whole-suite lock. The planner ran
   the test file twice, most likely under the lock, because its brief did not name it; another holder
   took the lock while an implementer run was under way; a train took it while the conducting session's
   phase gate ran (`proof/planner-deviation.md`). The commit agent of the installed plugin also wrote a
   body sentence about a daemon socket path that its staged diff did not hold (commit `1d9e2d24`); the
   repository's commit agent already refuses that, and the installed pack was behind it.
2. Better next time: the brief of every agent that may run a test, the planner included, names the lock
   from the first hand-off, and a run is checked against the lock after it as well as before it.
3. Remember: a lock that is only looked at before a run does not keep a run and a whole suite apart.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The whole-suite lock is a convention outside the repository, so a lone test run and a whole suite can overlap without either noticing | tooling | followup | project |
| 2 | An agent whose brief does not name the machine's suite lock runs tests under it | process-friction | memory-only | user |

No other test file was found comparing a `/var` path with a resolved one, and no other file was run
under a symlinked `TMPDIR` to look for one, so no line is proposed for that. No Linux guard test is
proposed: the open coverage nit stands, and the case that shows the defect is a lone run on macOS.

## Proposed updates

### `openspec/roadmaps/coordinator.md` (doc-update)
Add a roadmap section for a suite lock that the runner itself takes and respects.
- before: no line for it; `suite-slot-outside-a-run` lets a typed session take the slot through `test-run`, and `scripts/test-suite.mjs` itself takes no lock
+ after: a new section "Round 45: follow-ups of suite-tmpdir-symlink" with the line - [ ] suite-lock-in-runner (after: suite-slot-outside-a-run) — found by suite-tmpdir-symlink (2026-12-05): the whole-suite lock of a shared machine is a convention outside the repository, and three runs of one change overlapped it; make `scripts/test-suite.mjs` take and respect a machine lock itself, so a whole run and a selective run never overlap; its test: a `test-suite.test.mjs` case where a selective run started under a held whole-suite lock waits or refuses and names the holder

Answered by the roadmap coordinator's session under the working rules of its go message, not typed by the owner, 2026-12-05, with two conditions: the line goes in the roadmap file that holds the suite lines, ordered after `suite-slot-outside-a-run` as the two are near but distinct, under the next free round number.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Add to the existing memory about the suite lock that the brief of every agent that may run a test, the planner included, names the lock, and that the lock is checked after a run as well as before it.

Answered by the roadmap coordinator's session under the working rules of its go message, not typed by the owner, 2026-12-05: as an update of the existing memory file, not a new one.
- Answer: approved
- Applied: yes
