<!-- devkit-stage retro result=passed attempt=1 commit=bb32f854217b3912e38d236dd1a1a651c7a78f95 -->
## Retro: load-and-machines-stale-texts

1. Went wrong: review round 1 failed. The new held line and scenario promised a start "by itself", which nothing does: an order waits for a later turn of the run's session (ADR 0054). The spec delta rewrote a requirement that `unsent-order-redo`, not archived yet, also rewrote, so one archive would have dropped the other's text. The evidence cited a test named "at the limit" that ran above it.
2. Better next time: at plan time, name what wakes every action a text promises, and search the open changes for a delta of the same requirement. Before citing a test for a boundary, read the value it passes.
3. Remember: a promise of a later action names what wakes it; two open deltas of one requirement overwrite each other.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A message or scenario that promises a later action was not checked against what wakes it | project-rule | rule | project |
| 2 | Two open changes modified one requirement and the plan did not see it | project-rule | rule | project |
| 3 | A test name claimed a boundary its values did not reach (fixed: T-19 runs at the limit) | bug-class | memory-only | user |

Nits kept here, with no roadmap line (none is a defect a person would hit):

- `includes('a')` in three held-line assertions cannot fail; the literal expected text guards the id.
- A comment in `decideRoadmap` still says a line goes to the machine with the fewest open changes.
- `compozy-tick` holds only above the limit, so it also starts at the limit, while its line says "below the limit".
- The `roadmap-machine-silent` troubleshooting row, and the `load_limit` description ("above" for "at or above").
- The spec wording "or the owner said to start anyway" reads as if start anyway could order an item not yet ordered.

## Proposed updates

### `CLAUDE.md` (project-rule)
A text that promises a later action names what wakes it.
- before: (no rule)
+ after: A plan whose message or scenario says something happens later names what wakes it (the hook, the verb or the turn), checked against the newest ADR of the command; with nothing that wakes it, the text says when the next look happens instead.
- Answer: approved
- Applied: yes

### `CLAUDE.md` (project-rule)
A delta of a requirement another open change modifies carries that change's text.
- before: (no rule)
+ after: Before writing a `MODIFIED` requirement, search `openspec/changes/*/specs/` for the same requirement title; when another open change modifies it, the delta carries that change's text and the plan states the archive order.
- Answer: rejected: already covered by the rules.proposal rule in openspec/config.yaml

### user memory (memory-only)
A test cited for a boundary is read for the value it passes, not its name.
- Answer: approved
- Applied: yes
Approved and applied by the coordinator of the round, delegated (2026-12-14).
