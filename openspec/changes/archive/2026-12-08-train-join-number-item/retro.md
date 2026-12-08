<!-- devkit-stage retro result=passed attempt=1 commit=ae7a7fb263ad3a174dc88a46fa8a60f4dd636f9a -->
## Retro: train-join-number-item

1. Went wrong: the `(train <n>)` suffix the plan asked for cannot appear on a real departure, because the departure joins in a detached-HEAD temp worktree and the join reads no `train/<n>` branch; the start brief lacked `--script`, `--why` and the request on standard input; `record-answer --gate grill` left the `requirements.md` header at `result=pending` until it was set to `passed` by hand; the guard refused `evidence.md` written by the main session and refused `git add -A` and compound git in the isolated worktree; the first `--own-files` evidence run failed once on an unrelated 625 ms timeout test (`merge-setup` U7) that passed alone, so the whole gate was run again for a clean row.
2. Better next time: the departure passes the train number to the join; briefs of child sessions spell `open <id> --script devkit-lite --why small` with the request on standard input; the `pr-verifier` writes `evidence.md` after the gates and `proof/` are committed; git goes step by step with files named.
3. Remember: two review nits are follow-ups, not fixes: no test pins the `written.id !== id` guard of `itemBack`, and `Number(null)` compares as train 0 in the train check. The five records that state `Number: none` (ADR 0049, 0051, 0053, 0054 and 0055) stay a separate data fix that needs the owner's word.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The suffix `(train <n>)` needs the departure to pass the train number to the join | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 2 | Two review nits: the untested `itemBack` id guard and `Number(null)` as train 0 | follow-up | one line of the same round | project |
| 3 | Child-brief and loop frictions (`open` flags, grill header, `evidence.md` writer, git step by step, a timeout flake rerun) | process-friction | lesson only | session |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
Two lines of the next free round (85, after reading `origin/main` at `ae7a7fb2`): `train-join-passes-train-number (after: train-join-number-item)` and `join-number-item-nits (after: train-join-passes-train-number)`; the same commit ticks `train-join-number-item`.
- before: the file ends with `## Round 75: follow-ups of plan-digests-numbering-lines` and its text.
+ after: a section `## Round 85: follow-ups of train-join-number-item` with the two lines.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposal 3 is a set of notes in the coordinator's memory; none changes a repository file.
- Answer: approved
- Scope: memory scope, no repository file
- Applied: no
