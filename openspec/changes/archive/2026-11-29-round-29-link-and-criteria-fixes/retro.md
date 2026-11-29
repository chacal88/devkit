<!-- devkit-stage retro result=passed attempt=1 commit=b9c90ad28b56179e6b69054bf3d22f87de6c0c57 -->
## Retro: round-29-link-and-criteria-fixes

1. Went wrong: from phase 3 on, every gate (`node scripts/test-suite.mjs --own-files --direct` and the evidence gate) selected the whole suite, because `scripts/test-map.json` has no entry for `plugins/core/skills/requirements-grill/SKILL.md`, which fix 3 edits by one sentence; a gate went from about 5 minutes to 17 to 22 minutes, four times. The conducting session did not save the output of its phase gates, so the verifier found no proof for the `--direct` row, ran it again, hit its own timeout and wrote "no proof" until the output of gate 4.9 was saved under `proof/`. A merge of the base right after the approval moved the four roadmap lines to `openspec/roadmaps/` (split-roadmaps), so the plan was edited and the readiness and the approval ran a second time for a change of file names only. The first review round rejected: the board's seam for a named roadmap's change was tested only for a change waiting for the grill, and the missing tests hid a real defect (an unreadable action put the change under "Under way" with an empty text). In review round 2 both reviewers ran no test, because another session's whole suite held the lock. The session made the change's worktree by hand before `change-loop.mjs open`, which makes its own, and had to remove it. The first plan left three exceptions of fix 1 unanswered against the record and kept a criterion (the roadmap ticks) that only the archive can prove; the readiness review caught both.
2. Better next time: before the plan is approved, look at `scripts/test-map.json` for every file the plan edits, and add the missing entry as a task of the first phase, so the gates stay selective. Save the output of every gate the conducting session runs to `proof/gate-<task>.txt` at the gate, with the command and the load on its first line. Merge the base before the plan is approved, not after. A plan for a row that depends on a state (a board block, a step) lists one test per state and per skip branch in its test table. A criterion that only a later step can prove is a follow-up of that step from the first draft of the plan.
3. Remember: a one-sentence edit to a skill file with no map entry turns every selective gate of the change into the whole suite; and the archive of a `/devkit project` slice still moves a folder without rewriting its links.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A skill file with no entry in the test map makes every selective gate run the whole suite | tooling | roadmap line | project |
| 2 | The archive of a project slice (`project-loop.mjs`) does not run the link rewrite | tooling | roadmap line | project |
| 3 | Review nits left open: the unreadable-action test uses `chmod 000`, which a root runner ignores; no test names that the criteria reader ignores numbered items, indented items and table rows | regression-gate | roadmap line | project |
| 4 | The conducting session saves each gate's output under `proof/` at the gate, and merges the base before the plan approval | process-friction | memory | user |

## Proposed updates

### `openspec/roadmaps/suite.md` (tooling)
Add two lines under the last round heading of the file, for the follow-ups of this change on the suite front.
- before: the file has no line for a skill file missing from the test map, nor for the review nits of this change
+ after: `- [ ] test-map-skill-files (after: round-29-link-and-criteria-fixes) — found by round-29-link-and-criteria-fixes' gates (2026-11-29): scripts/test-map.json has no entry for plugins/core/skills/requirements-grill/SKILL.md (and for other skill files), so a one-sentence edit made every gate from phase 3 on select the whole suite (17 to 22 minutes in place of about 5). Give every SKILL.md under plugins/ an entry (the tests that read its text, or an empty list), with a test that refuses a skill file with no entry.` and `- [ ] criteria-reader-shapes-and-root-fixture (after: round-29-link-and-criteria-fixes) — found by round-29-link-and-criteria-fixes' review (2026-11-29): no test names that deliver-check's criteria reader ignores a numbered item, an indented item and a table row, and the unreadable-action test of roadmap-named.test.mjs makes its fixture with chmod 000, which a root runner ignores. Add the test for the reader's shapes and make the fixture hold for root (or skip it there with a stated reason).`
Answered by the change's session, told by the coordinating session to answer on the owner's delegation of 2026-11-28.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (tooling)
Add one line under the last round heading of the file, for the follow-up the plan flagged.
- before: the file has no line for the archive of a project slice
+ after: `- [ ] project-archive-rewrite-links (after: round-29-link-and-criteria-fixes) — found by round-29-link-and-criteria-fixes' plan (2026-11-29): the archive of a /devkit project slice calls openspec archive from project-loop.mjs and does not run hooks/archive-links.mjs, so the relative links of the moved slice folder break as a change's did. Run the link rewrite after that call, with a test.`
Answered by the change's session, told by the coordinating session to answer on the owner's delegation of 2026-11-28.
- Answer: approved
- Applied: yes

### user memory (process-friction)
Add one memory for the sessions of this repository: the conducting session saves the full output of every gate it runs to the change's `proof/gate-<task>.txt` at the gate (first line: the command and the machine's load), checks `scripts/test-map.json` for every file the plan edits before the approval, and merges the base before the plan approval, not after it.
- before: no memory for it
+ after: memory `save-gate-output-and-check-map-before-approval` with that rule, linked from MEMORY.md
Answered by the change's session, told by the coordinating session to answer on the owner's delegation of 2026-11-28.
- Answer: approved
- Applied: yes
