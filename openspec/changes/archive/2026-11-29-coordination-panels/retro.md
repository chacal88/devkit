<!-- devkit-stage retro result=passed attempt=1 commit=cbd32b29b8f9d4ec4f47f3519787b8d443709a16 -->
## Retro: coordination-panels

Pull request 209, merged through train 35 (pull request 212) on 2026-11-30; release tag `v0.57.0`.

1. Went wrong:
   - The plan took 33 readiness rounds. Most rounds after the tenth were one finding in new places: a later
     task changes a text or a read that a test written by an earlier phase of this same change pins, and the
     plan had not named that test. The planner sampled and the reviewer found the next one. The rounds ended
     only when the planner was told to enumerate mechanically (every test of the file, every assertion that
     counts runs or pins the text).
   - Host rules were found only when the code met the host: a `file://` link is plain text on the desktop
     surface; a mod's own close hook does not hear its own close call; a session cannot open its own pane
     (AC-17 became a headless run); a pack loaded from a folder reads its options under another key. The
     phase 1 live render caught only the first of these.
   - The 15 s refresh bound (AC-13) was set after timing one command. The real run timed the whole refresh
     and missed (18 s), because two commands derived the same state in series. The design changed late: the
     board carries each change's state entry.
   - `flow-check --json` printed English stage titles on a `pt-BR` screen; the implementer found it in
     phase 4, the plan had not.
   - Two mistakes of the conducting session under the suite lock: one test file run while another change
     held the lock for timed proofs, and a broad process kill to stop its own gate. Both were reported to
     the coordinator when they happened.
   - A defect of the base (the text `status` exits 3 with a worktree whose branch is not its change's id)
     reached main with its own review green and was found here by a real read during a merge; it became
     AC-18 of this change.
   - The ADR's number: the train's CI refuses the citation rewrites the delivery makes in a change's
     folder, so ADR 0042 was numbered by hand against ADR 0034. Review round 2 ended in a deadlock on that
     one finding until the owner's own confirmation was recorded; the edit of the record then made every
     verdict stale, and `declare ... review-round` refused until evidence and reviews were current, which
     cost one more full round on a text-only range.
   - Two merges of the base after the first green evidence (trains 33 and 34) each cost an evidence gate
     and a re-review; the second came after the pull request was open.

2. Better next time:
   - When a phase changes a text or a count that this change's own earlier tests pin, the planner lists
     the pinning tests mechanically before the first readiness round, not by sample.
   - A time bound in a criterion is fixed only after the whole operation was timed once on the real host,
     not one of its commands.
   - The first live run on the host exercises every host seam the plan names (links, close, options,
     opening the pane), not only a render.
   - An owner confirmation that a review will ask for is written into the record before the round, since
     an edit of an accepted record after the round stales every verdict.

3. Remember:
   - Under the suite lock nothing runs through the suite runner, and a session stops only its own gate by
     its task id (already saved in the session's memory during the change).
   - A hand-numbered ADR needs the owner's own word in the record, with its end condition.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Enumerate the tests an own later phase will break, mechanically, before readiness | memory-only | remember | planning |
| 2 | Time the whole operation on the real host before a criterion states a bound | memory-only | remember | grill and plan |
| 3 | Record the owner's confirmation in an ADR before the review round, not after | memory-only | remember | review |
| 4 | The train's CI refuses the delivery's citation rewrites, so records are numbered by hand | process-friction | none here: the roadmap line `train-ci-citation-allowlist` already holds it | train |
| 5 | Base merges after the first green evidence cost a gate and a re-review each | process-friction | none here: the coordinator already pauses merges on request; no new rule | delivery |

Lines of `CLAUDE.md` that read stale, listed for the owner (this change edits no line of that file):

- Under "Gates": "`.compozy/` holds the CompozyOS agents and the three loops (`devkit-change`,
  `devkit-review`, `devkit-roadmap`)". Since train 34 `.compozy/README.md` lists four loops: `devkit-train`
  is the fourth.
- Under "Commands": the suite's stated minutes (about 12 for the whole suite, about 17 for `--own-files`
  on `change-loop.mjs`) predate ADR 0041's fake git; this change's `--own-files` gate on
  `change-loop.mjs` ran 64 files in 375.6 s (about 6 minutes) alone on the machine. The whole suite was
  not timed here.

Follow-ups this archive writes into the roadmap files (from the plan's "Workflow follow-up"), no proposal
needed: the lines added to `openspec/roadmaps/panels.md` and the notes added to the `coordination-cleanup`
line of `openspec/roadmaps/coordinator.md`.

## Proposed updates

The answers below are the coordinating session's, given on 2026-11-30 under the owner's delegation of
2026-11-29 (`Você tem que responder. Eu não vou responder.`): each proposal takes its recommended answer.

### user memory (memory-only)
When a phase of a change alters a text, a count or a read that the change's own earlier tests pin, have the planner list those tests mechanically (every test of the file) before the first readiness round.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Before a criterion states a time bound, time the whole operation once on the real host; one command's time is not the operation's.
- Answer: approved
- Applied: yes

### user memory (memory-only)
An owner confirmation a review will ask for goes into the ADR record before the round: an edit of an accepted record after it stales every verdict and the round declaration.
- Answer: approved
- Applied: yes
