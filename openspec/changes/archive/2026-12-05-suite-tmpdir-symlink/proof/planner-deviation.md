# Planner deviation, for the evidence

Change: `suite-tmpdir-symlink` · Date: 2026-12-05.

- What happened: the change-planner ran the edited test file,
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, twice (before the fix, on
  2026-12-05, once per `TMPDIR`), most likely while `/var/tmp/devkit-suite/whole-suite.lock` existed:
  the lock was present just before and just after the planner ran. The planner's briefing did not name
  the lock.
- Effect on the proofs: those two runs are not used as proof, including where `proposal.md` and
  `tasks.md` (H-1) quote their counts.
- Remedy: the red run of task 1.1 is made again with the lock absent and saved as
  `proof/before-symlinked.txt`.

## Implementation: a lock taken during a run

- What happened: another holder (the lock file reads `coordination-cleanup`) created
  `/var/tmp/devkit-suite/whole-suite.lock` at 21:57:49 on 2026-12-05, while the implementer's whole-file
  run of task 1.4 under `TMPDIR=/private/var/tmp/devkit-suite` was running (about 21:57:31 to 21:58:20).
  The lock was absent when the run started.
- Remedy: that run is not used as proof; it is made again after the lock is gone, and the new output
  replaces `proof/whole-file-resolved.txt`. The lock file was not touched.

## Gate: a lock taken during the conducting session's run

- What happened: the lock was absent when the session's gate of task 1.6 started (about 22:08 on 2026-12-05); train 55 created `/var/tmp/devkit-suite/whole-suite.lock` at 22:08:12, while it ran. The run ended green (`proof/gate-session.txt`). The lock file was not touched.
