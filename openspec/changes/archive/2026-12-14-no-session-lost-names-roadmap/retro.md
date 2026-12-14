<!-- devkit-stage retro result=passed attempt=1 commit=7c4ab0f07c498b7007bf1ca0c22df372ba21346c -->
## Retro: no-session-lost-names-roadmap

1. Went wrong: the plan's spec deltas modified requirements that another open change
   (`tick-leftover-code-removal`, merged and not yet archived) removed or rewrote. It showed only at
   the base merge: the deltas were rewritten, the plan was approved a second time and the archive got
   an order it had to wait for.
2. Better next time: before the plan is written, look for the requirement headers to be modified in
   the deltas of the other open changes too, not only in `openspec/specs/`.
3. Remember: `openspec/specs/` lags every change that is merged or in flight and not yet archived.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A MODIFIED requirement may be another open change's to remove or rewrite | process-friction | doc-update | project |

Nits found by the review and left as they are (none is a defect a person would hit):

- The round is stored on each item record, not once for the run: the run file's field list is closed
  (ADR 0013). A second reader of the run's round would need an ADR.
- No test for two sides of conditions that the base merge joined: a run that is not stopping with a
  leftover `task`, and an item's session whose own run line is stopping.
- The `roadmap-conductor` scenario "A new state wakes at once" still says the run session's next call,
  where the sibling requirement now says the next call that reaches its wake-ups.
- The mutation output of task 2.7a shows one of its two test variants failing.

## Proposed updates

### `openspec/config.yaml` (process-friction)
A plan that modifies a requirement checks the other open changes' deltas for it
- before: under `rules.proposal`, after "A change to a text that tells the person to type a command ...", no rule names other changes' spec deltas
+ after: one more item under `rules.proposal`: "For each requirement a spec delta modifies or removes, search its header in `openspec/changes/*/specs/` of origin/main too; when another open change removes or rewrites it, write the delta from that change's text and name in proposal.md which change is archived first"
- Answer: approved
- Applied: yes
- Answered by: the coordinator, delegated by the owner: "approved (delegated by the coordinator)"
