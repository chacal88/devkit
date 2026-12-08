<!-- devkit-stage retro result=passed attempt=1 commit=99ced1b5 -->
## Retro: plan-real-run-combined-outcomes

1. Went wrong: (a) `change-loop.mjs open` was refused three times, because it needs `--script devkit-lite`, then `--why small`, then the request on standard input, and the brief gave none of them. (b) The phase-1 edits were written before the suite slot came, so the red run of T1 took the skill paragraph out with the reverse of a saved patch and put it back; compound git commands in the isolated worktree were refused and were split into single commands and script files. (c) Review round 1 left two nits: the proposal said two links in `scripts/test-map.json` while the diff adds three lines across two keys, and no test pins the agent item's reference to step 7 of the skill.
2. Better next time: the brief of a child session gives the literal `open` command with its flags; the planner recomputes from the planned diff any count the plan states about a file's lines or entries; with a suite slot queue, the implementer writes tests and text with no runs and the conductor runs red, green, mutations, real runs and gates in one slot.
3. Remember: a review round with no blocking or important finding has no verify stage (`votes: {}` to `outcomes`, then `check-file` and `consolidate`); the real `claude -p` runs on the Mac need the config folder of the owner's own login, found by one short probe.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The brief of a child session lacked the flags of `open`, which refused three times | process-friction | memory | user |
| 2 | The plan stated "two links" for a map edit that adds three lines | process-friction | followup | project |
| 3 | A write-only implementer plus one conductor slot for every run worked under a suite queue | process-friction | lesson | project |
| 4 | A round with no important finding skips the verify stage; the real runs need the owner's login folder | tooling | memory | user |

## Proposed updates

The answers below were given by the coordinator session on 2026-12-08 (a message to this session, not typed by the owner), under the owner's delegation in `openspec/standing-answers.md`.

### Coordinator memory (memory)
The brief note: the literal `open` command with its flags goes into the coordinator's child-session brief.
- before: the brief says to open the change
+ after: the brief gives the command with its flags (`--script devkit-lite --why <code>` and the request on standard input)
- Answer: approved
- Scope: the coordinator's memory, no repository file.
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the planner's recount.
- before: no line
+ after: `- [ ] planner-recounts-stated-counts (after: plan-real-run-combined-outcomes) — found by plan-real-run-combined-outcomes's review round 1 (2026-12-08): a plan said a map edit adds two links while the diff adds three lines across two keys. The planner recomputes from the planned diff any count the plan states about a file's lines or entries, before readiness.`
- Answer: approved
- Scope: an agent file edit is product code and gets its own change, not this archive.
- Applied: yes

### Lesson (lesson)
A write-only implementer plus one conductor slot for every run, under a suite queue.
- before: no lesson
+ after: no repository file; kept as a lesson of this retro
- Answer: approved
- Scope: lesson only.
- Applied: yes

### Coordinator memory (memory)
The `votes: {}` note for a round with no important finding, and the login folder note.
- before: the `votes: {}` note is not in memory
+ after: the coordinator's memory holds both notes
- Answer: approved
- Scope: memory only; the login folder note already exists there.
- Applied: yes
