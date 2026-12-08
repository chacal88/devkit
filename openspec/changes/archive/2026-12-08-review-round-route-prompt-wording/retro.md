<!-- devkit-stage retro result=passed attempt=1 commit=0f3b3769494260db497d8130b2417525ff6fff5f -->
## Retro: review-round-route-prompt-wording

1. Went wrong: (a) Task 1.4 was ticked while the proof file it names, `proof/green.txt`, did not exist; the code-quality reviewer found it as the round's one `important` finding, and the round had to be run again after the fix (the proof file and a note in `evidence.md`), with no round budget spent because no verdict file had been written. (b) The conducting session was still in the app-made worktree when the change-planner ran, so the hook refused its writes to the change's worktree and the plan files were copied by hand from the scratchpad; the session entered the change's worktree only afterwards.
2. Better next time: tick a task only after every file its check names exists on disk, and run a listing of the names the tasks give under `proof/` before the evidence commit; enter the change's worktree right after `open` and before the first agent is started.
3. Remember: the route line's wording now matches the `review-round` spec (delimiter quoted, redirection target that same path, unquoted), and its test checks the line's structure, not a copy of its sentence, so a rewording that moves the heredoc opening or the closing instruction goes red.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A task was ticked with a named proof file missing, found only by the review | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
A note for the owner's memory: before ticking a task whose check names a proof file, list the files the tasks name under `proof/` and compare, so the review does not find a missing one.
- before: no note says to compare the proof file names in the tasks with the files on disk before the evidence commit
+ after: a memory note says to list the proof files the tasks name and compare them with `proof/` before the evidence commit
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
