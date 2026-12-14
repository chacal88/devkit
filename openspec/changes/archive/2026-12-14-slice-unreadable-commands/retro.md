<!-- devkit-stage retro result=pending attempt=1 commit=df479854d8fbb95538f09a658de965818b01a339 -->
## Retro: slice-unreadable-commands

1. Went wrong: nothing blocked the change; review round 1 passed with only nits. The first repro used a wrong CLI form (`next billing` instead of `next --slice billing`), and the real-run proof files carried the machine name until it was redacted before the first commit. The plan expected 127 tests in `change-loop-next.test.mjs` and the file held 128 because `main` had added one; the evidence discloses it.
2. Better next time: write the counts a plan states as "at least" or read them again after the last merge of the base. Run the redaction grep over `proof/` before the first proof commit, not after.
3. Remember: a helper that two reasons share (`unreadableOf` serves a lost marker and a previous-script slice) is the one function all three commands call, and one test per reason pins it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test count the plan states drifts when the base adds a test | process-friction | memory-only (covered by the project rule on re-measuring times and counts after the last merge) | project |
| 2 | Real-run proof files carry the machine name | process-friction | memory-only (covered by the memory on proof files) | project |

Kept as nits, no roadmap line:

- `status` crashes on a slice folder without `.openspec.yaml` (the coordinator said: retro note, no line).
- The pt-BR wording of the two new keys is not pinned by a literal in T-7; T-8 freezes the change texts literally.
- The two `null-stages AC-2 archive` test names still say "checker's reason".
- `/devkit project <slice>` on a still-unrestored previous-script slice answers its resume line through `whereOf` with "begun under the previous script".
- `proposal.md` quotes "of null (reading 'id')" while the base run shows "of undefined".

## Proposed updates

None.
