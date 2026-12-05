<!-- devkit-stage retro result=passed attempt=2 commit=f8f7589ded5e037f438c9c73678bab99914b753c -->
## Retro: slow-files-split-2

1. Went wrong: the proposal said two documents would change only if one measurement (the direct pair) moved their
   minutes; a second measurement (the whole-suite runs, allowed by a note in the tasks) moved them, and the proposal and
   its Impact list were not restated, so review round 1 rejected one stale sentence. The documented whole-suite figure had
   already grown from about 6 to about 8 minutes on the base without any change restating it, so a base run was needed to
   attribute it. Two review nits are real loose ends of the split: a fixtures module's map key selects parts that do not
   import it, and nothing pins the fixtures keys or the completeness of `devkit.delivery.live`. In a worktree-isolated
   session the train loop's `git -C <root>` commands were refused and had to be run without the redirect.
2. Better next time: a plan that lets a measurement edit a file lists every measurement that can fire the edit, and the
   commit that applies it restates the proposal. Run the base whole suite beside the branch's when a time moves, before
   attributing it. The split itself went as planned: measuring each part alone as it was cut, and a mechanical
   same-names and same-bodies proof, left reviewers nothing to re-run.
3. Remember: a conditional edit is a claim of the proposal too; when it fires, the proposal changes in the same commit.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A conditional edit fired by another measurement left the proposal stale | process-friction | doc-update | project |
| 2 | Loose ends of the split: over-selecting fixtures key, unpinned fixtures keys and `delivery.live` completeness, two comments | doc-gap | followup | project |
| 3 | The train loop prints `git -C <root>` commands that a worktree-isolated session may not run | tooling | followup | project |
| 4 | A documented time that moved is attributed only by a base run beside the branch run | process-friction | memory-only | user |

## Proposed updates

### `CONTRIBUTING.md` (process-friction)
A sentence in "How changes are made here": a conditional edit names every trigger and the proposal follows it.
- before: no sentence about an edit a plan makes only when a measurement fires
+ after: A plan that edits a file only when a measurement moves names every measurement that can fire that edit, in its "What Changes" text and its Impact list; when one fires, the commit that makes the edit restates both.
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P1: aprovada (one short rule, in English).`.
- Applied: yes

### `openspec/roadmaps/suite.md` (doc-gap)
A new round of follow-ups of this change with one line for the loose ends.
- before: no line for them
+ after: `- [ ] split-parts-loose-ends (after: slow-files-split-2) — review nits of slow-files-split-2 (2026-12-05), none blocking: the test map's key for change-loop-remote-fixtures.mjs selects the worker and state-locate parts, which do not import it, and the headers of the jira and state-budget parts word the share as their original's; no test pins the new fixtures modules' map keys or that devkit.delivery.live names every part that reads a live document; one comment of status-line.test.mjs is one overlong line.`
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P2: aprovada.`.
- Applied: yes

### `openspec/roadmaps/train.md` (tooling)
A follow-up line under the last round.
- before: no line for it
+ after: `- [ ] train-steps-in-an-isolated-session (after: train-failure-record) — found while departing train 48 (2026-12-05): the push-train and clean-train steps of train-loop print git -C commands that redirect to another checkout, which a worktree-isolated session refuses, so the session ran git push origin train/48, git worktree remove and git branch -d train/48 from its own worktree, as the refusal itself asked, and no guard was bypassed; print commands the departing session can run from its own worktree, or have the script run them itself.`
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P3: aprovada; state in the line what the session did instead and that no guard was bypassed.`.
- Applied: yes

### user memory (memory-only)
When a documented run time moves, run the base once beside the branch before attributing the growth to the change.
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P4: aprovada; write it in the memory directory with its index line in MEMORY.md, checking first that no existing note covers it.`.
- Applied: yes
