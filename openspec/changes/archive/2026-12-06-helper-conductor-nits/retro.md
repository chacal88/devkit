## Retro: helper-conductor-nits

1. Went wrong: the implementer ran one phase-1 alone-run at a machine load of 10.56, above the load rule of 8; it passed and was re-run under the rule inside the gates, and `evidence.md` says so. The Mac load stayed high for a long time, so the session waited on background loops before each gate. Ticking task 1.7 hit a quoted example row of `tasks.md` first and needed a fix commit.
2. Better next time: put the load check in the implementer's brief as a hard stop before every test run, not only in the gate steps; anchor a task tick on the full task line.
3. Remember: a load rule belongs in every brief that runs a test file, the implementer's included.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test file ran above the load rule because the brief named the rule only for gates | process-friction | memory-only | user |

## Proposed updates

None.
