<!-- devkit-stage retro result=passed attempt=1 commit=11e061b21ee6c71a1a0751a0748704f8ddce81de -->
## Retro: change-state-other-machine

1. Went wrong: the finishing leg took three merges of the base (`origin/main` moved under the branch
   while the Mac slot queue held the gate), and each merge made the gate 2.9 run stale, so the 23
   minute `--own-files` part was run once, stopped for the queue, and run again; the older run is kept
   as `proof/gate-2-9-stale.txt`. Train 95 then left the PR red on one test of
   `plugins/openspec/hooks/merge-setup.test.mjs` (U7, "a read cut by its timeout is made again", a
   625 ms timeout) under Mac load; the file alone passed 51/51 with U7 at 621 ms, and the PR re-boarded
   only through the loop's `rejoin-train` step, with a merge commit and no code fix. The simulated
   train head run wrote a 6,500 line raw transcript to `proof/train-head.txt`, which the proof-file
   rule (extracted lines only) refuses, so it was cut to the `selected`, `pass`, `suite:` lines and the
   few result fields before the commit. The session could not write `evidence.md` itself (the guard
   gives it to the pr-verifier), which cost one extra dispatch for the `train head` row.
2. Better next time: ask the coordinator for the merge pause before the first long gate when siblings
   are landing trains, so one gate covers the final base; give the pr-verifier the `train head` row
   figures at the first dispatch by running the simulation before it; and have the train-head script
   write only the extracted lines to its `--output` file.
3. Remember: a timeout test pinned at 625 ms flakes when the Mac load is above 11; a lone green run
   proves it but the PR re-boards only by `rejoin-train`.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | a base merge after the gate stales the 23 minute part; pause merges first | process-friction | memory-only | project |
| 2 | `train-head.mjs --output` keeps a raw transcript the proof-file rule refuses | tooling | followup | project |
| 3 | merge-setup U7 (625 ms timeout) flakes under Mac load above 11 | bug-class | followup | project |

## Proposed updates

None.
