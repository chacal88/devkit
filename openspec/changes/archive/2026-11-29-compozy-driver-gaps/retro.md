<!-- devkit-stage retro result=passed attempt=1 commit=e2c33cab9d84069e4f3457078af15c902352a853 -->
## Retro: compozy-driver-gaps

1. Went wrong: the real run (task 5.1) was the slow, costly part, not the code. Round 1 on the Mac proved most cases but the review bench rightly refused two rows: AC-5's forced failure had misfired on a command step and only two natural failures were shown, and AC-2's `train-nothing` was seen only after the train, not before the first boarding. The forced failure by `chmod a-w` then proved impossible twice: a same-user seat with Bash ran `chmod u+w` itself, and with `chflags uchg` it ran `chflags nouchg`; the plan's recipe had to be revised and re-approved (a duplicate `context:` key in the scratch config, undone after the case) and the Mac ran a third round. A symlinked plugins folder made `devkit-kit` find no plugin (`find` without `-L`), found only on the real run. The stack on git-seam-tests cost one code fix (a second non-literal spawn that the seam scan refuses), a hand-numbered ADR (the train's join renumbering is refused by `devkit-reviews`), a readiness round and an approval of form, and two stale reviews. The `ADRs:` line pin of `guard.test.mjs` failed twice on merges of main.
2. Better next time: write the forced-failure recipe against what a same-user seat can undo, never against file permissions; run the first real-run case for each AC variant (before and after boarding, forced and natural) before the review, so the bench has no row to refuse; keep the plan's real-run recipe in the proof file's header so a repeat is mechanical; number the ADR by hand at the plan when the coordinator can assign the number; run the seam scan (`git-seam.test.mjs`) after adding any spawn.
3. Remember: a same-user seat with Bash undoes any file-permission block, so a forced failure needs a broken prerequisite outside the change's scope; a draft pull request still boards the train (already in `openspec/roadmaps/train.md`, Round 32, `train-draft-boarding`).

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A same-user seat undoes chmod and chflags, so a forced failure needs a broken prerequisite outside the change | process-friction | followup | project |
| 2 | `guard.test.mjs` pins the multi-roadmaps entry as the last of the `ADRs:` line, so each later ADR entry trips it on a merge | bug-class | followup | project |
| 3 | `CLAUDE.md` lines 63-64 say `.compozy/` holds three loops; it holds four (`devkit-train`) | doc-gap | followup | project |
| 4 | A draft pull request still boards the train; the train's join renumbering of an unnumbered ADR is refused by `devkit-reviews` | tooling | followup | project |

## Proposed updates

### `openspec/roadmaps/compozy.md` (process-friction)
Add a roadmap line for the forced-failure recipe of a real run.
- before: (no line)
+ after: - [ ] real-run-forced-failure-recipe (after: compozy-driver-gaps) — found by compozy-driver-gaps' real run (2026-11-29): a same-user seat with Bash undoes `chmod u+w` and `chflags nouchg`, so a forced failure by file permission cannot work; the recipe is a prerequisite broken outside the change's scope (a second top-level `context:` key in the scratch config, restored after the case); write it into the kit's real-run guide and the plan template.
- Answer: approved
- Applied: yes
Approved by the coordinator's session on the owner's delegation of 2026-11-28 (`Você tem que responder. Eu não vou responder.`).

### `openspec/roadmaps/compozy.md` (bug-class)
Add a roadmap line for the brittle ADRs-line pin.
- before: (no line)
+ after: - [ ] guard-adrs-line-pin-order (after: compozy-driver-gaps) — found by compozy-driver-gaps' merges of main (2026-11-29): the `guard.test.mjs` pin "multi-roadmaps D-14 config" (and the `release-note.test.mjs` AC-14 tail) require the multi-roadmaps entry to be the last of the `ADRs:` line of `openspec/config.yaml`, so every later change that adds an ADR entry fails on a merge; make the pins find their entry by name, not by position.
- Answer: approved
- Applied: yes
Approved by the coordinator's session on the owner's delegation of 2026-11-28 (`Você tem que responder. Eu não vou responder.`).

### `openspec/roadmaps/compozy.md` (doc-gap)
CLAUDE.md is not edited by this retro; its stale lines are listed for the owner: lines 63-64 say ".compozy/ holds the CompozyOS agents and the three loops (devkit-change, devkit-review, devkit-roadmap)", and it now holds four (devkit-train too). Add a roadmap line so the owner's edit is not lost.
- before: (no line)
+ after: - [ ] claude-md-four-loops (after: compozy-driver-gaps) — found by compozy-driver-gaps' retro (2026-11-29): `CLAUDE.md` lines 63-64 name three CompozyOS loops; `.compozy/loops` holds four (`devkit-train` added); the owner edits `CLAUDE.md`.
- Answer: approved
- Applied: yes
Approved by the coordinator's session on the owner's delegation of 2026-11-28 (`Você tem que responder. Eu não vou responder.`).
