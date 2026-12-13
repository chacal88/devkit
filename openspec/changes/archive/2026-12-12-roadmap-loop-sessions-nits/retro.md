<!-- devkit-stage retro result=passed attempt=1 commit=1418dec0af047581f2dc153a0ff2c54fe5e598d4 -->
## Retro: roadmap-loop-sessions-nits

1. Went wrong: nothing broke. The third shape of the new parity case puts the whole item first, so a predicate that read only the first item would stay green; the test review found it after the plan had fixed the order, and it was left open to keep the review current. The plan also left `tick` and `helper-next` with the same unread flag the change removed from `conduct`, outside the request.
2. Better next time: a test case that mixes a good and a bad entry carries both orders from the plan on.
3. Remember: a mixed good-and-bad list is tested with the bad entry first too.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `tick` and `helper-next` accept `--machines` and never read it | process-friction | followup | project |
| 2 | The parity case with a malformed item has only the whole-item-first order | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (process-friction)
A line for the unread `--machines` of `tick` and `helper-next`.
- before: no line
+ after: - [ ] tick-machines-flag-unread (after: roadmap-loop-sessions-nits) — `tick` and `helper-next` of `roadmap-loop.mjs` accept `--machines` and never read it, as `conduct` did: each stops accepting it or starts reading it, and the text of the `devkit` skill that passes it and the tests that pin it follow (follow-up of roadmap-loop-sessions-nits, 2026-12-12).
Handed to the archive pull request of `merge-unreadable-messages`, which adds the line; it is not in this branch.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
A line for the missing order of the parity case.
- before: no line
+ after: - [ ] conducted-parity-malformed-first (after: roadmap-loop-sessions-nits) — the parity test of `conductedOf` and `isConducted` in `guard.test.mjs` puts the whole item first in "a malformed item beside a whole one", so a predicate that reads only the first item stays green: add the case with the malformed item first (test review of roadmap-loop-sessions-nits, 2026-12-12).
Handed to the archive pull request of `merge-unreadable-messages`, which adds the line; it is not in this branch.
- Answer: approved
- Applied: yes
