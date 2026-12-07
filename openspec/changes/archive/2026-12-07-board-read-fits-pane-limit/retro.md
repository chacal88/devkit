<!-- devkit-stage retro result=passed attempt=1 commit=04e4baff14196148962221c49da9a31ba402b056 -->
## Retro: board-read-fits-pane-limit

**What went wrong.** The plan's search for tests that pin what the change touches missed `plugins/openspec/hooks/test-suite.test.mjs`, whose `DIRECT_ENTRIES` table pins every `direct` key of `scripts/test-map.json`; the first `--own-files --direct` gate failed on it and the fix cost one more gate run. The first plan wrapped `ctx.gh`, which is `undefined` in production (each read builds its own runner with `makeGh`), so the mechanism was corrected before any code ran. The first memo key (directory plus arguments) saved only 16 s of 96 s because the same repository-wide reads repeat once per worktree, which a measurement showed and a plan revision (clone-wide key for reads that cannot depend on the checkout) fixed. The AC-4 measurement could not run for hours: a train held the whole-suite lock and an outside workload kept the load between 14 and 71, so the idle-machine wording of the criterion could not be met and was rewritten to a same-load comparison (alternating before/after pairs plus `gh` call counts). The first B6 fixture assumed two worktrees that the fixture does not have.

**What went well.** The grill measured the read before planning (a spy on `child_process` counting `gh`, `git` and `openspec` runs), so the plan named the part that waits instead of guessing. The red-then-green runs and the alternating real-board pairs gave a deterministic proof (`gh` calls 93 to 40, board JSON byte-identical) that does not depend on the machine's load. The review bench approved in round 1.

**What to remember.** A time claim is proven by alternating before/after runs at the same load with the call counts, not by one absolute time; and a test map edit is pinned by `test-suite.test.mjs`'s `DIRECT_ENTRIES`, so edit both.

## Proposed updates

### `CLAUDE.md` (project-rule)
The rule that a change adding or moving a script or a test edits `scripts/test-map.json` in the same commit does not name the table that pins the map's `direct` keys, and this change's gate failed on it.
- before: - A change that adds or moves a script or a test under the suite's folders edits `scripts/test-map.json` in the same commit: `node scripts/test-suite.mjs --own-files` refuses a map that misses the file, so the gate of that change fails until the map is edited.
+ after: - A change that adds or moves a script or a test under the suite's folders edits `scripts/test-map.json` in the same commit, and the `DIRECT_ENTRIES` table of `plugins/openspec/hooks/test-suite.test.mjs` when the map's `direct` entries change: `node scripts/test-suite.mjs --own-files` refuses a map that misses the file, and that test refuses a `direct` entry the table does not list, so the gate of that change fails until both are edited.
- Answer: rejected: the project `CLAUDE.md` is the owner's file and no session edits it; the coordinator carries the rule text to the owner.
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
### `openspec/roadmaps/panels.md` (followup)
After this change the roadmap board read still takes 51 s to 57 s under load 21 to 42, and what remains is CPU: about 1300 synchronous `git` runs and the `openspec` reads, plus the GitHub reads that stay per directory. The live pane drawing the board (the counts, the machine on each card and the Open link of `panels-board-extras`) was proven only on the board read by hand and the panel's own render, so a line is added for the live proof and for a read that leaves more room under the 120 s limit.
- before: (the file ends with Round 62: follow-ups of board-change-outside-roadmaps)
+ after: ## Round 68: follow-ups of board-read-fits-pane-limit
+ after: - [ ] board-read-live-pane (after: board-read-fits-pane-limit) — found by board-read-fits-pane-limit's retro (2026-12-07): the roadmap board read the pane runs now takes 51 s to 57 s on this clone under load 21 to 42 (88 s to 91 s before), still mostly synchronous `git` and `openspec` runs; prove on the live pane that the board draws with the counts, the machine on each card and the Open link, and cut the remaining reads only if the live pane shows a read near its 120 s limit.
- Answer: approved
- Applied: yes
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
### user memory (memory-only)
A time criterion on a shared machine is proven by alternating before/after runs at the same load plus the deterministic call counts, never by an absolute number on an idle machine.
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
