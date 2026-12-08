<!-- devkit-stage retro result=passed attempt=1 commit=39107512edb32b2479616708359fefc9290ac8c1 -->
## Retro: boarded-change-own-pr-path

1. Went wrong: tests and code were written by one implementer brief while the machine's test slot was held by another change, so the red run of task 1.1 (T1, T2, T4 and T5 failing on the new texts) was never produced and the evidence holds only the green run. The tasks also said to save each gate's output as printed, and the raw logs are not fit for a public repository, so the proof files were cut to their extracted lines after the runs.
2. Better next time: a one-pass write under a slot wait owes a scratch-edit red run per seam in the next slot (already in the owner's memory); a task that saves a gate's output says in its own text that only the extracted lines stay.
3. Remember: the implementer left two missing spaces in the three edited lines of `deliver-check.mjs` (`,{ number`), which a read of the diff against the plan's table caught before the gate; read the diff of a table-fixed edit line by line.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A task that saves a gate's output under `proof/` keeps the extracted lines only | process-friction | roadmap line | repo |

## Proposed updates

### `openspec/roadmaps/train.md` (process-friction)
Add a follow-up line under `## Round 88: follow-ups of boarded-change-own-pr-path`: the change-planner's tasks guidance says a task that saves a gate's output under `proof/` keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the raw log, since the repository is public.
- before: no Round 88 section
+ after: `## Round 88: follow-ups of boarded-change-own-pr-path` with the line `plan-proof-files-extracted-lines (after: boarded-change-own-pr-path)`
- Answer: approved
  - Scope: the roadmap line only; the planner's guidance itself changes in the follow-up change
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
A plan whose task pair says write the tests, see them red, then write the code names a scratch-edit way to produce the red run, so a slot wait does not drop it.
- Answer: rejected: already covered by the owner's memory `red-run-owed-after-one-pass`; no new rule
  - Scope: none
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
