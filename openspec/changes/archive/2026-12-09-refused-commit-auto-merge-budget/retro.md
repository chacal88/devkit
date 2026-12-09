<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: refused-commit-auto-merge-budget

1. Went wrong: Nothing blocked the delivery: review round 1 approved with no blocking or important finding. Two things cost time. The plan put a phase-1 gate and an evidence gate, each joined to `check.py` with `&&`, in `tasks.md`; the coordinator's rule for the next changes is one selective gate per change and one literal command per gate row, so the plan shape had to be reworked for the sibling changes. The review found one nit left open: `buildPart` reads the refused step from `row.next.why` while `passesBudgetHold` reads `action.detail.why`, two readers of one fact.
2. Better next time: A plan for a devkit-lite change names one selective gate, `node scripts/test-suite.mjs --own-files`, and puts `python3 scripts/check.py` on its own task line. A rule that is a predicate over a row shares one predicate between the place that routes it and the place that exempts it.
3. Remember: the budget hold passes exactly the session step `disable-auto-merge` with `why` `refused-commit`; every other agent or session action is still held at the cap.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `refusedOff` in `buildPart` and `passesBudgetHold` in `hold` both test "a refused-commit `disable-auto-merge` row" from two places | bug-class | followup | project |
| 2 | A devkit-lite plan carries one selective gate, one literal command per gate row, `check.py` on its own line | project-rule | rule | project |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
One roadmap line to share the refused-commit `disable-auto-merge` predicate.
- before: no line for it
+ after: under a new section `## Round 101: follow-ups of refused-commit-auto-merge-budget`, `- [ ] refused-commit-auto-merge-one-predicate (after: refused-commit-auto-merge-budget) — declared by the retro of refused-commit-auto-merge-budget: buildPart's refusedOff and passesBudgetHold read "the row is a refused-commit disable-auto-merge" from row.next and from action.detail; one exported predicate over the row's step and why serves both, with a test that pins both call sites to it.`
- Answer: approved
- Applied: yes

### `docs/conventions.md` (project-rule)
A plan's gate rows are one literal command each.
- before: the planning rules do not say how many selective gates a plan carries nor what a gate row holds
+ after: one sentence in the planning rules: a devkit-lite plan names one selective gate, `node scripts/test-suite.mjs --own-files`, and every gate row of `tasks.md` holds one literal command, never two joined by `&&`; `python3 scripts/check.py` is its own task line.
- Answer: approved
- Applied: yes
