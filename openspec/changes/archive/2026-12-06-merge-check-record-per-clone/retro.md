## Retro: merge-check-record-per-clone

1. Went wrong: a refused commit of the record left the file in the worktree, which changed the state `next` fingerprints, so `next` offered the `merge-check` step again and never ended blocked; found only when the end-to-end test ran. Phase 1 tests and code were written together because the machine blocked runs, so red-first was not observed.
2. Better next time: when a step writes a file that the loop fingerprints, the plan names whether a failed step leaves that file and what the next call sees; a fix that writes a record keeps an identical record as it is.
3. Remember: a file a step leaves behind is part of the next call's state.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A refused commit left a record that moved the fingerprint; fixed by recomputing it and keeping an identical record | bug-class | memory-only | project |
| 2 | Re-running `merge-check` by hand on a merge whose record is already committed can end `cannot-run` (nothing to commit); only a manual run reaches it | bug-class | followup | project |

## Proposed updates

None.
