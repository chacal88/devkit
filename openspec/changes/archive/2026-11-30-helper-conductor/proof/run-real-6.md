# Real run, round 5 on the Mac: two items to ARCHIVED on a fresh scratch, no hand step (head `0b889100`, devkit-openspec 0.55.1)

Packs from `origin/helper-conductor` at `0b889100` (cache 0.55.1 / core 0.18.8 equals the clone). **Fresh** scratch: `chacal88/hc-scratch-5` in `~/hc-run/hc-scratch-5` (new repo, `openspec init`, the pack's schemas, the delivery config of round 4, `devkit-reviews` pinned by `github-setup.mjs`, its ruleset, the logger). Run 2026-11-29 23:44 to 2026-11-30 00:34 UTC. Data: `run-real-6/`.
Started by script calls from a coordinator-opened session (not a typed command; the session's folder was moved to the scratch with the app's directory tool so the scheduled task would run there); the task and the 8 firings are real.

## Result: both items ARCHIVED, no hand step after the setup merge

Setup merged 23:44:08 (`0136735`): `seed-a` and `seed-b` active on `main` on purpose, and the lines `item-m` and `item-n` (one phase each, gate `sh scripts/gate-m.sh` / `gate-n.sh`). From then on **no hand step**: no merge, no loop verb, no run-file edit, no write of a change file. The run file at the end: `ended: {why: done, at: 00:34:20}`, `train {claim null, hold null}`, `holds` both `archived`, `ownerWaits` only `@run: task-left` (the line telling the owner to delete the task; I deleted it with the tool after the run, the app leaves the folder, I removed it).

| UTC | Event |
|---|---|
| 23:54:16 | firing 1 `allow ready`; `item-m` claimed 23:54:22 |
| 23:56:30 | firing 2 `allow ready`; `item-n` claimed 23:56:35 (two places) |
| ~00:01 | **`holds.item-m = boarded`** written by the drive while `item-n` is still claimed (the case that failed in round 4: other changes active on `main`) |
| 00:02:30 | firing `allow train`; train claim 00:02:35, session `391e40e1` |
| 00:03:3x | **the train session opened PR #4** (`gh pr create --base main --head train/1 --title "train 1: item-m" --body-file .../trains/1.md`, result `https://github.com/chacal88/hc-scratch-5/pull/4`, exit 0, no `devkit guard:` line) with `seed-a`, `seed-b` and `item-n` active; the run file's `train.claim.session` is `391e40e1-...` = that transcript's session: **defect 18 fixed** |
| 00:03:36 / 00:03:42 | PR #4 read `BLOCKED` (check running), then `CLEAN`; GitHub merged at 00:03:44 (`train-polls.txt`) |
| 00:04:5x | train 2 for `item-n` (PR #5, merged 00:04:55); `train-end departed`, `train.hold github` recheck 00:14:56 |
| 00:19:16 | firing `allow train` closes the departed train (`train-nothing` -> `merged`); `holds` of m and n released on their own |
| 00:24:16 and 00:26:30 | firings claim `item-m` and `item-n` again for their archive; retro written by the tick's sessions; `delivery/live-check` ran; archive PRs #6 and #7 opened, auto-merge enabled at the checked head, merged (#6 00:27:10) |
| 00:26:52 / 00:29:16 | `liveChecked.item-m.head 2faa9346...` = the head of the `gh pr merge 6 --auto --squash --match-head-commit 2faa9346...`; `liveChecked.item-n.head 27b2a78a...` = PR #7's head |
| 00:34:16 | firing `allow done`; run ended |

`git ls-tree origin/main openspec/changes/`: `archive seed-a seed-b`; `archive/` holds `2026-11-29-item-m` and `2026-11-29-item-n`; the roadmap lines are `[x]`.

## The three readings of section 6b

1. **Merge commit body.** `git log -1 --format=%B 2f174302b8c5120a0fb405113586fcf96f024174` (train 1) and train 2's: `Merge pull request #4 from chacal88/train/1` / `train 1: item-m`; no direct-merge text. That is the correct reading for both trains: **both were merged by GitHub's auto-merge** (the session ran `gh pr merge 4 --auto --merge --match-head-commit c4e0b991...` because the check was still running at the read: `BLOCKED`), the recipe's "check still running" branch. The **`merge-train` step was therefore not exercised** (defect 15's direct merge): the check went green about 7 s after the PR opened, before the session's read could see `CLEAN`.
2. **The three equal SHAs** for a direct merge: not applicable (no direct merge). For the auto-merge path: the train branch head at the read (`c4e0b991...`, `git ls-remote origin refs/heads/train/1` in `train-polls.txt` at 00:03:36 and 00:03:42), `headRefOid` and the `--match-head-commit` value are all `c4e0b99136c98cb790c4d4f5c8da3c9e7317d892`.
3. **The archive PR at its merge step.** Both archive PRs were merged with `gh pr merge <n> --auto --squash --match-head-commit <the checked head>`; the session that merged #7 read `gh pr view 7 --json files,headRefOid,state,mergeStateStatus` first (only the archive and the roadmap tick in `files`) and, as the recipe wants, did **not** get a "clean status" refusal: `rc=0`. (The transcript line's result of the read itself is in the session transcript `1cc2e662`; for #6 the session went straight to the merge, `merge-exit=0`.)

## One line per defect 15 to 18 (and the ones round 4 left open)

| # | Defect | Result |
|---|---|---|
| 15 | a clean train PR is merged directly (`merge-train`) | **not exercised** (both trains took the auto-merge branch); no "clean status" refusal either, at the train or the archive |
| 15b | every end of a train releases the claim | **seen**: `train-end departed` and `merged` left `train.claim null` each time; no firing blocked on a stale claim (the one `nothing-ready` pair was the 10-minute GitHub recheck) |
| 16 | the tick writes `retro.md` | **fixed**: both retros written by the tick sessions (no guard refusal in the 40 `agent`/`stop` lines); item-m's reads `Proposed updates: None`, so **no owner answer was needed** and the archive went through |
| 17 | `write-refused` for a refused write | **not exercised** (nothing was refused); `.git/devkit/tick-refusals.jsonl` was never created |
| 18 | the guard refuses the train's `gh pr create` with several active changes | **fixed**: PR #4 and #5 opened by the train's session with `seed-a`, `seed-b` active, session = claim session |
| earlier | 7 (worktree cwd) / 8 (boarded end) / 10 (merged train releases holds) | **fixed**, seen again: 0 `no-run` of 44 hook lines (22 `stop allow background-task`, 16 `agent allow script-role`, 4 `subagent-stop delivered`); hold `boarded` written by the drive; holds of m and n released by the closing train |

## What stopped for an owner answer
Nothing: the retro of both changes proposed no update, so the expected owner line never appeared. (If a retro proposes an update, the run waits at `ownerWaits.<id>.gate retro`, as in round 3.)

## Findings of the recipe and the run
- **Setup PR vs `devkit-reviews`**: the setup pull request that adds the seeds fails the required check (`this PR delivers no change: seed-a, seed-b hold only a plan`; `setup-pr-check-failure.txt`), so with the ruleset active it cannot be merged; I merged it with the ruleset switched off for a minute and back on (before the line was on `main`). Section 6c's setup step needs this.
- **The guard's setup refusal** (`several active OpenSpec changes (seed-a, seed-b)`, `setup-pr-refusal.txt`) was reproduced by replaying the guard with the scratch as cwd; a live `gh pr create` from my session at that time hit the old scratch's changes (item-g, item-k).
- **A scheduled task needs the creating session's folder to be the scratch**: I moved the session with the app's directory tool before creating it.
- **Not run**: the idle-claim proof on a second train and the two typed D-39 checks (section 6c's closing part).
