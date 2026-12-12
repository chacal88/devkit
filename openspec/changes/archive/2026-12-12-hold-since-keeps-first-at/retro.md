<!-- devkit-stage retro result=passed attempt=1 commit=c6b6bfdd3bb081684db712cad0360bcbeaaa495d -->
## Retro: hold-since-keeps-first-at

1. Went wrong: a scratch mutation was undone with `git checkout` on one file, which the change forbids (the file was clean before, so nothing was lost). The plan counted the new tests by their total against `origin/main`, so the two tests the base merge required made that count stale.
2. Better next time: undo a scratch mutation by editing the line back; count a change's new tests by their name prefix, and name a merge-required test outside it.
3. Remember: a mutation proof ends with an edit that puts the line back, never a git restore.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Undo a scratch mutation by editing the line back | process-friction | memory-only | user |
| 2 | Count new tests by name prefix, not by the total against the base | process-friction | memory-only | user |
| 3 | Three nits of review round 1 are left open | doc-gap | followup | project |

## Proposed updates

### `openspec/roadmaps/panels.md` (doc-gap)
Add one follow-up line for the three nits of review round 1, under a new round for the follow-ups of hold-since-keeps-first-at.
- before: no line for them
+ after: - [ ] hold-since-nits (after: hold-since-keeps-first-at) — found by hold-since-keeps-first-at's review (2026-12-12): (1) no test for this session's own stale claim taken again by an item turn, which must carry no mark; (2) `docs/openspec-flow.md` and the change-state spec word the kept time too broadly (only a place, load or dependency hold taken from a claim's mark keeps it, and a claim the sweep or `helper-release` dropped starts a new time); (3) a held record written again with no claim moves `since`, on no documented path.
- Answer: approved
Delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".
- Applied: yes

### user memory (memory-only)
Undo a scratch mutation by editing the line back, never with a git restore.
- Answer: approved
Delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".
- Applied: yes

### user memory (memory-only)
A plan counts a change's new tests by their name prefix; a test a base merge requires is named outside that prefix.
- Answer: approved
Delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".
- Applied: yes
