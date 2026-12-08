<!-- devkit-stage retro result=passed attempt=1 commit=783d5ecc -->
## Retro: train-record-list-budget

1. Went wrong: the plan's tests spent the record-wide names budget through `runFailures` (the kept run sections) but
   not through the per-owner kept text (`left[].kept`), so dropping `listedChars` for that text left the suite green.
   Review round 1 rejected on that one important finding; T-8 closed it and round 2 passed. The task 1.2 check named
   four red tests (T-1 to T-4) but the red run showed six, since T-6 and T-7 were also new.
2. Better next time: when a budget is spent by several sources of text, the plan lists each source and names a test
   that goes red when that source stops spending.
3. Remember: a shared budget has as many ways to leak as it has writers; one test per writer.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A source of text that spends a shared budget had no test of its own | bug-class | none | project |
| 2 | The planned red count was four, the real one six | process-friction | none | project |

## Proposed updates

None: both learnings are recorded here only.

- Answer: approved
Answered by the coordinator session on the owner's delegation: `accept all, P1 to P4 as recommended`.
- Applied: yes
