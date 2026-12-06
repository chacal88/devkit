<!-- devkit-stage retro result=passed attempt=1 commit=81e9a4b94bb89865842461f3a300c2597bfc0508 -->
# Retro: adr-stale-number-lines

1. Went wrong: the roadmap line named four records, but a fifth (ADR 0045) was numbered by a train join
   after the line was written and carried the same stale item. In the isolated worktree session compound
   git commands are refused, so the implementer transcribed `proof/number-commits.txt` by hand from
   single command results; the verifier re-ran the commands and they matched.
2. Better next time: a line that lists files with a defect is swept again over the whole folder before the
   plan; the rule that creates the stale item is fixed, or each join adds one more record to correct. A
   proof file that is transcribed says so in its first line.
3. Remember: the train's join numbers a record without rewriting its `Number:` item.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The train's join leaves the `Number:` item stale | bug-class | followup | project |
| 2 | Proof files built in an isolated session may be transcriptions | environment | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (tooling)
One roadmap line, under a new last section, for the join rule that leaves the item stale.
- before: (no line for it)
+ after: - [ ] train-join-number-item (after: adr-stale-number-lines) — found by adr-stale-number-lines (2026-12-05): the delivery train's join numbers a record without rewriting its header `Number: none` item, which left five records stating they had no number. The join rewrites the item to state the number and the train that gave it, with a test in the suite that owns the join.
- Answered by: the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05
- Answer: approved
- Applied: yes

### user memory (memory-only)
In a worktree-isolated session compound git commands are refused: a proof file of git output is checked by re-running its commands one by one, and a transcribed one says so.
- Answered by: the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05
- Answer: approved
- Applied: yes
