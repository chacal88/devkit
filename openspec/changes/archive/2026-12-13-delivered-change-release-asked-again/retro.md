<!-- devkit-stage retro result=passed attempt=1 commit=52ff11ae9aa5f7a542f82c592e545f8ec997a7bb -->

## Retro: delivered-change-release-asked-again

1. Went wrong: review round 1 rejected three points. A review row was reworded and lost the command that
   other drivers reach by pointing at that row. A new flag cut the owner's words silently at 200 characters.
   One sentence of a skill with two branches had no test. After the fixes only the full gate was run again,
   so the `--direct` row was stale until it was run too.
2. Better next time: before rewording a loop row, search for every place that points at it. A value that
   carries a person's words is refused when too long, never cut. A review-fix commit stales both gate rows.
3. Remember: who reads a row is found by searching for the row's name before editing it.

Open nits, kept as notes and not as roadmap lines:

- An owner's typed approval in one session, with `accept-decisions` reached by another session, records
  `Approved by: a delegate`; the `--words` form recovers it.
- On the agents path the session retypes the text of `consolidate` into the `review-md` input.
- Declared limit of AC-1: after a squash merge, a note on the tip of the base only is still asked to assign
  until the branch merges the base.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Search who points at a row or rule before rewording it | bug-class | memory-only | user |
| 2 | A flag carrying a person's words refuses an over-long value, never cuts it | bug-class | memory-only | user |

## Proposed updates

### user memory (memory-only)
Before rewording a loop or skill row, search for every text that points at it ("as the X row says"): each of those readers must still reach the command the row named.
- Answer: approved
- Applied: yes
Delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change". The coordinator wrote it to the user memory.

### user memory (memory-only)
A flag or field that carries a person's words refuses an over-long value and changes nothing; it never cuts them.
- Answer: approved
- Applied: yes
Delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change". The coordinator wrote it to the user memory.
