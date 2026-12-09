<!-- devkit-stage retro result=passed attempt=1 commit=2bd4ce7f2bbd4e6c3f1e1a429a61cd03a3542236 -->
## Retro: record-answer-close-write-order

1. Went wrong: review round 1 rejected on one important finding: the plan accepted a double failure (the restoring write fails too, the record's error is rethrown and the header stays closed) and tested it in T4, but the spec delta's SHALL still said `requirements.md` is left as it was, with no exception; the fix was a spec-delta edit that moved the plan digest and needed the owner's approval again. Train 109 then left the change red: its run 1 with six candidates failed on seven tests in five files the change does not touch, under a Mac load of 11 to 14, and the train blamed the change by elimination, with no run of it alone. Run alone on avel at the merged head, the five files passed (268 of 268) and so did the `--own-files` gate (3723 of 3723): a load flake. The `git add -A` of a commit was refused by the guard, and a push after boarding would have moved the head the train took.
2. Better next time: a behaviour the plan accepts as an exception goes into the spec delta's SHALL and a scenario in the same plan, not only into the proposal, the tasks and a test. A change left red by elimination on a loaded machine runs the failing files alone before it rejoins; a head already taken by a train is not pushed over until the train lands.
3. Remember: the spec delta states every exception the code makes; the proof files of a rejoin check go into the archive commit.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The plan's accepted double failure was missing from the spec delta | process-friction | memory-only | user |
| 2 | Train 109's red was a load flake, proven green on the five files and the gate; a boarded head is not pushed over | environment | memory-only | user |

## Proposed updates

### Lessons without a file change (user memory)
A plan that accepts an exception writes it into the spec delta's SHALL and a scenario before the approval; a change a train left red by elimination under a high machine load runs the failing files alone, and its rejoin proof goes into the archive commit.
- Answer: approved
- Applied: yes
