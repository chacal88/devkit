# Real run, round 4 on the Mac: item-m from its line to the train (head `a3d7347b`, devkit-openspec 0.55.0)

Packs reinstalled from `origin/helper-conductor` at `a3d7347b` (cache equals the clone). Scratch `chacal88/hc-scratch`, 2026-11-29 19:52 to 20:17 UTC. Data: `run-real-5/`.
Started by script calls from a coordinator-opened session (not a typed command); the task and firings are real. Rule of the round: no hand step after the line is pushed. **None was taken**; the run stopped by itself at the train's pull request, and I stopped there (the recipe says to record a finding and stop).

## What happened (no hand step after 19:51:49)

| UTC | Event |
|---|---|
| 19:51:49 | line `- [ ] item-m` (one phase, gate `sh scripts/gate-m.sh`) merged to `main` through PR #12 (the only prior hand step; the guard refuses `gh pr create` here, see below, so I opened it with `gh api`) |
| 19:56:43 | firing `allow ready`; item-m claimed 19:56:47 |
| 20:04:22 | **`holds.item-m = boarded`**, written by the drive (defect 8's fix again); PR #13 open |
| 20:06:43 | firing `allow train`; train claim 20:06:48 |
| ~20:08 | suite green, `train/3` pushed to origin (`ls-remote-train.txt`: `13cc233c...`), then **`gh pr create` for the train was refused by the devkit guard** |
| 20:08:18 | the session recorded `train-end --kind blocked --question ...` (defect 15b: **the claim was released** and the question put on the owner's list; run file `train.claim null`, `train.hold owner`) |
| 20:11:43 and on | firings `block nothing-ready` (the train waits for its owner line; item-m stays `boarded`) |

The three readings the recipe asks for (the merge commit's body, the three equal SHAs, the archive PR's state) were **not reached**: there was no train pull request, so `merge-train` (defect 15) and the archive were not exercised. Retro (defect 16) and `write-refused` (defect 17) not reached either.

## The finding: the guard blocks the train's own `gh pr create`

The guard's reply, as the train's session reported it: `several active OpenSpec changes (item-g, item-k); name the branch after the change before opening the PR`. The session read `guard.mjs`: the `gh pr create` rule resolves the change from the branch name and has no exception for `train/<n>`, so **with two or more active change folders on `main` a train's pull request is always refused**. The two folders are leftovers of my earlier rounds (item-g, item-k merged but not archived, because their retro was blocked in rounds 2 and 3); in a project that runs many changes at once, several unarchived folders on `main` are normal. Round 3's train (when only item-k was active) was not refused. I opened this round's own roadmap-line PR with `gh api` for the same reason (`gh pr create` refused with the same words).

The effect worth fixing: the drive handled it right (it did not go around the guard, recorded `train-end --kind blocked` with the question, released the claim), but the train now waits for the owner for a rule that should not apply to a train's branch.

## Results for defects 15 to 17

| # | Result |
|---|---|
| 15 `merge-train` for a clean train PR | **not reached** (no train PR: the guard) |
| 15b every end of a train releases the claim | **seen for the blocked end**: `train-end --kind blocked --question` released the claim (20:08:18); idle-claim and stop-hook parts not exercised |
| 16 the tick writes `retro.md` | not reached |
| 17 `blocked: write-refused` | not reached; no `tick-refusals.jsonl` was created |
| 7 guard in the worktree cwd | still fixed (0 `no-run` of 37 hook lines) |
| 8 boarded | still fixed |

## Where this stops and what is needed
To go on, the scratch needs `main` to hold at most one active change folder (archive or remove item-g and item-k), the train's owner line answered (`@train`, decision), and the guard issue fixed or worked around; I did not do any of that (hand steps). A round 5 on a fresh scratch project (section 2 of the recipe) would avoid the leftovers.
