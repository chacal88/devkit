<!-- devkit-stage retro result=passed attempt=1 commit=1f6389bb6eb711ed396db40fec7ec3a711127954 -->
## Retro: split-parts-loose-ends

1. Went wrong: nothing blocked the change. Its two new guards have a gap the reviews named and the plan left open: a change that edits only `scripts/test-map.json` does not select `guard.test.mjs`, so a wrong fixtures key is caught only at the train. Both guards also detect by pattern (`readRepo(...)` and `join(REPO_ROOT, ...)` reads, the literal `from './<module>'` import line, hand-kept lists of fixtures modules and part names), so a new reading or import form, or a new split family, is missed silently. In a worktree-isolated session the Write tool was refused on the change's path and the implementers wrote through the shell.
2. Better next time: a guard that reads a file by pattern names the forms it knows and has a sentinel assert for each, as these do; the next step is to derive the lists from the map itself. A plan that adds a guard for a map key names the change shapes that select it.
3. Remember: `evidence.md` is written only by the `pr-verifier` agent, so the conducting session dispatches it after the gate runs, with the proof files named in the brief.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The fixtures-key guard does not run for a change that edits only `scripts/test-map.json`; both guards detect by pattern and hand-kept lists | doc-gap | followup | project |

## Proposed updates

### `openspec/roadmaps/suite.md` (doc-gap)
A new round of follow-ups of this change with one line for the two gaps.
- before: no line for them
+ after: `## Round 52: follow-ups of split-parts-loose-ends` with `- [ ] split-parts-guard-reach (after: split-parts-loose-ends) — review nits of split-parts-loose-ends (2026-12-06), none blocking: the fixtures-key guard of guard.test.mjs is not selected by a change that edits only scripts/test-map.json (make the map's own change select it), and both new guards detect by pattern and by hand-kept lists (the read forms of a live document, the literal import line, the fixtures modules and part names), so a new form or family is missed silently; derive the lists from the map and the files instead.`
- Answer: approved
Answered by the coordinator session on the owner's delegation in `openspec/standing-answers.md:7` ("the coordinator answers every retro proposal of a coordinated change"): `delegated to the coordinator session in openspec/standing-answers.md:7: approved`.
- Applied: yes
