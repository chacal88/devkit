# Retro: report-listener-warning

1. Went wrong: the first AC-3 test ran the whole suite instead of a named file, so the judged-file case never got the flag and the implementer had to fix the test; three verdict writers refused a shell write on relayed authorization until the owner typed it.
2. Better next time: a test of a per-file flag names the file it judges; the brief says up front where verdict files may be written.
3. Remember: a run option that depends on a judged file only appears when the run names that file.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | AC-3 judged-file case must name the file | bug-class | memory-only | project |
| 2 | Verdict writers need the owner's own typed permission for shell writes | process-friction | memory-only | project |

## Proposed updates

None.
