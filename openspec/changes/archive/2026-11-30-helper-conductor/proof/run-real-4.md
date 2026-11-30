# Real run, round 3 on the Mac: one small item to the train and its archive (head `55c1c467`, devkit-openspec 0.55.0)

Packs reinstalled from `origin/helper-conductor` at `55c1c467` (cache 0.55.0 / core 0.18.7) at 17:3x UTC; no newer head arrived, the run finished on it. Scratch `chacal88/hc-scratch`, 2026-11-29 17:46 to 18:20 UTC. Data: `run-real-4/`.

**Honesty.** Started by script calls from a coordinator-opened session, not a typed command; the scheduled task was created from that session and the firings are real. As the coordinator asked, the item was written to dodge the known defects: **one phase only, the gate given as a script file** (`scripts/gate-k.sh`, committed with the item through PR #9) and the line says so (`openspec/roadmap.md` in the repo: "ONE phase only ... `sh scripts/gate-k.sh` verbatim"). No owner answer was written this round.

## Timeline of item-k (`docs/k.txt` with `item k`)

| UTC | What | Source |
|---|---|---|
| 17:51:44 | firing `allow ready`; item-k claimed 17:51:49 | `hook.jsonl` |
| 17:52 to 17:57 | triage, planner, implementer, verifier, reviewers, `commit-and-pr`; every `agent`/`stop`/`subagent-stop` line carries `change: item-k` (0 `no-run` of 44 lines; defect 7 stays fixed) | `hook.jsonl` |
| 17:59:16 | **the drive's end wrote the `boarded` hold by itself** (`holds.item-k = {kind: boarded}`), no owner line | run file, snapshot before the train |
| 18:01:43 | firing `allow train` (the tick dispatched the train by itself); train claim 18:01:46 | `hook.jsonl` |
| ~18:07 | suite `sh scripts/suite.sh` green, `train/2` pushed, PR #11 opened with green checks, `gh pr merge --auto` **refused by GitHub** ("clean status": the check had already passed) | tick transcript |
| 18:11:13 | I merged PR #11 by hand (`gh pr merge 11 --merge`); it carried item-k's PR #10 (merged) | `prs.json`, `train-2-record.md` |
| 18:11 to 18:16 | firings `block nothing-ready` (5 min each): the train claim was never released because the departure session ended after the refused auto-merge | `hook.jsonl` |
| 18:16 | I ran the loop's own `train-end --kind merged`: it printed `left: []`, set the train's claim and hold to null **and dropped item-k's `boarded` hold** (run file `holds.item-k = None`) | run file |
| 18:16:43 | firing `allow ready`: **the tick claimed item-k again for its archive** | `hook.jsonl` |
| 18:17:44 | the retro stage ended `blocked: no-progress` | run file, `retro-guard-refusal.txt` |

No hand edit of the run file this round; the manual acts were: PR #9 (the item), the by-hand merge of PR #11, and one loop verb (`train-end --kind merged`).

## Results

- **Defect 8 (boarded end): fixed.** The hold was written by the drive at 17:59:16 and the tick dispatched the train on its own.
- **Defect 10 (merged train): fixed.** After `train-end --kind merged` the change's hold was released and the next firing claimed it for the archive. (Whether a tick would call `train-end` unaided is the next defect.)
- **Train (AC-18 and the departure): ran** once more, record `openspec/trains/2.md`.
- **6.4 archive (retro, archive PR, live-check): not reached.** Blocked at the retro:

## New defects found this round

15. **Auto-merge refused on an already-clean train PR leaves the train stuck.** `gh pr merge <n> --auto` fails when the PR is already mergeable; the loop returns the same step again, the departure session ends without `train-end` and without releasing the train claim, and every firing then blocks `nothing-ready` until the claim goes stale (two hours). Needs: a direct merge (or a recorded wait) when auto-merge is refused for "clean status".
16. **A conducted tick cannot write `retro.md`.** The guard refuses the tick session's write of `openspec/changes/<id>/retro.md` (it treats the file as an owner gate to write only after `record-delegated`), while the `retro` row of `ship-change` tells that same session to write it. The session obeyed the guard, went on with `helper-next --after` anyway, and the loop recorded `blocked: no-progress` (defect 14 again: that verdict is given for a stage whose write was refused). So a roadmap run cannot reach `archive` for any change.
17. (from round 2b, seen again) `no-progress` is a verdict on the hand-off, not on the tree.

## Table of the defects after this round

| # | Defect | State |
|---|---|---|
| 1, 2, 3, 5 | round 1 | fixed (round 2) |
| 4, 6 | round 1 | not re-exercised |
| 7 | guard loses the run in a worktree cwd | fixed (0 `no-run` of 44 lines) |
| 8 | boarded end recorded as an owner wait | **fixed** (hold written by the drive) |
| 9 | escaped quote in `train:` | not re-tested (config uses a script file) |
| 10 | merged train keeps `boarded` hold | **fixed** (released by `train-end`, change claimed again) |
| 11 | `test-run` mangles inline gate commands | avoided with a script file; not re-tested |
| 12 | task id suffix / leftover folder | fixed (round 2b); folder leftover remains (removed by hand) |
| 13 | planner phase 2 on a lite item | avoided by the request (one phase); the plan had one phase |
| 14 / 17 | false `no-progress` | open, seen again at the retro |
| 15 | auto-merge refused on a clean PR strands the train | new |
| 16 | tick cannot write `retro.md` (guard vs `ship-change` row) | new, blocks every archive |

## Not proven

The archive PR, `openspec archive`, the live-check by the drive and `liveChecked` (blocked by 16); AC-7 (the owner's own answer: `approve the plan of item-d` typed in a session opened in the scratch project); AC-8, AC-19 to AC-21.
