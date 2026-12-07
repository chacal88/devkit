<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: board-change-outside-roadmaps

**What went wrong.** Three things cost time. The session rewrote `requirements.md` by hand and dropped its first-line stage marker, so the loop answered `blocked: began under the previous script`, a reason that names the script and not the missing marker. The session answered `BOARDED PR 381` before the loop's `next` had ended: `deliver-check` still returned `edit-pr-body` (the PR body did not cite `evidence.md`), so train 81 left without the PR. The `status --board` read grew from about 25 s to about 35 to 40 s, because the next step of an unlisted change at a stage that reads GitHub costs what an in-progress roadmap line at that stage costs; the offline reader would have saved the time but drew a wrong state (`archive-failed`). Both versions are above the spec's 15 s bound, and the read is far from the pane's 120 s limit only by a margin that `board-read-fits-pane-limit` already tracks.

**What went well.** The coordinator's order against `change-state-other-machine` (this change lands first, additive) removed the overlap on `boardPlaces`, `collectRoadmap` and `inProgressRows` before a line was written. The plan listed every test that pins the board JSON by key set or sample (T-20, T-21 and the fixture), so no test broke at the merge of the base. The real run proved the block on a scratch clone and in a live headless session in both languages, with the who-owes figures worked out by hand, and the time cost was measured against the base, not guessed.

**What to remember.** A stage file keeps its first-line stage marker whoever edits it. `BOARDED` is answered only when `next` ends at `waiting-train`. A board feature that adds a read to the roadmap board read adds its time to the one read the pane runs.

## Proposed updates

### Proposal 1: draw the three kinds of roadmap line the text outside block shows

The text `status` block "Outside the roadmap" also holds three kinds of roadmap line (ticked but not archived, archived with its line not ticked, began under the previous script), and the JSON board and the panels carry none of them: this change drew only the changes no roadmap lists. Add a roadmap line to `openspec/roadmaps/panels.md`, in a new round "Round 62: follow-ups of board-change-outside-roadmaps", after `board-change-outside-roadmaps`: `board-roadmap-lines-outside-block`, which gives the JSON board and the roadmap panel those three kinds of line, from the one classifier the text board reads.
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
- Applied: yes

### Proposal 2: say the missing stage marker when a stage file has none

A stage file without its first-line `<!-- devkit-stage ... -->` marker makes `change-loop.mjs next` answer `blocked` with `previous-script` ("it began under the previous script; finish it with /ship-change"), a reason that sends the reader to the wrong script. Add a roadmap line to `openspec/roadmaps/coordinator.md`, in the same new round: `stage-marker-missing-reply`, which makes the loop name the stage file whose marker is missing and what to restore, and keeps `previous-script` for a change that really began under the previous script.
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
- Applied: yes

### Proposal 3: name this change's read in the board-read line

The line `board-read-fits-pane-limit` of `openspec/roadmaps/panels.md` measures the board read against the pane's 120 s limit. This change adds to that read the next step of each unlisted change (about 10 to 15 s when one is at a stage that reads GitHub, `proof/real-run.md` (c)). Append to the line, after "prove it on the live pane.", the sentence: "The read also carries the next step of each change no roadmap lists (board-change-outside-roadmaps), 10 to 15 s when one is at a stage that reads GitHub: count it in the measure."
- Answer: rejected: that line is being delivered now by its own session; the coordinator passes the measure to it directly
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
