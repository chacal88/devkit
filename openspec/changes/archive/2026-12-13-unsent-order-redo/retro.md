<!-- devkit-stage retro result=passed attempt=1 commit=7f88c3140201a1db9de4e95cb3783144bccefdae -->
## Retro: unsent-order-redo

1. Went wrong: the plan let a delegated review-round dispute write no request file, which contradicts ADR 0044 decision 7 and two requirements, and only review round 1 saw it, so that line left the change. The first code let an unreadable roadmap line with a pending order keep its place, and no test had that input. Two plan files went stale after later edits (a test map edit, a removed spec delta). Some red and green runs used bare `node --test` against the plan.
2. Better next time: before approval, read the text of each accepted decision and requirement that names a step the plan skips or delegates. Give a new guard a test for each state the guarded record can be in, pending ones included.
3. Remember: a plan that skips a step an accepted decision names is checked against that decision's words before approval.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan weighed one ADR decision and missed the next one, which names the step it skipped | process-friction | memory-only | user |
| 2 | An exclusion guard was tested without the record that already holds an order | bug-class | memory-only (covered by one test per guard) | project |
| 3 | Plan files went stale after later edits | process-friction | memory-only (covered by an existing project rule) | project |

Kept as nits, no roadmap line:

- `conductCmd` holds two memos of the same per-call read (`unreadable` and `read`).
- The canonical sentence that every message after an item's order is a wake-up reads against the redo of an unclaimed order.
- The English `roadmap-blocked` line says the changes after it wait, also when none does.
- `conduct` exiting 3 on a read error of a wake-up alone leaves the orders it recorded unprinted.

Left open for the owner, already written on its roadmap line `dispute-end-review-round-delegation`: in a conducted round the uncommitted dispute request makes the loop hand `push`, so `declare review-round` is refused as `declare-not-at-deadlock`.

## Proposed updates

### user memory (memory-only)
Before approving a plan that skips or delegates a step, search the accepted ADRs and canonical requirements for that step and quote what they require of it.
Answered by the round's coordinator, who wrote the memory.
- Answer: approved
- Applied: yes
