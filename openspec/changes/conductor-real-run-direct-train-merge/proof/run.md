# Real run: a train pull request that is `CLEAN` at the read is merged directly (`merge-train`)

Date: 2026-12-06 to 2026-12-07 (UTC times below). Packs: this branch's `devkit-core` 0.20.4 and
`devkit-openspec` 0.62.5, cloned at `b98c44e47353f58270aa9e9b0648778853995604` and installed at project
scope from a local marketplace named `devkit-cdm` (`proof/run/setup.txt`, `proof/run/setup-repo.txt`).
Scratch: a private repository of its own (`chacal88/cdm-scratch`, never the devkit repository) and the folder
`<scratch>` under `<home>/devkit-proof/`. Its `devkit-reviews` check is a workflow that runs on `push` only and
ends at once. Data: `proof/run/`.

## Result: path 1 of H-2, direct merge, all four readings hold

The read after `open-train-pr` gave `merge-train` at once (the pull request was `CLEAN`, no check pending), the
session ran `gh pr merge` without `--auto`, GitHub's merge commit carries the direct-merge text, and the train ended
`merged` with the claim released.

| UTC | Event |
|---|---|
| 2026-12-07 00:34:44 | `item-m` boarded (`train-record.md`); 00:35:02 the run file reads `holds.item-m.kind` `boarded` |
| 00:36:44 | firing of the train: `allow train` (`hook.jsonl`) |
| 00:37:36 | step `open-train-pr`; pull request #2 opened from `train/1` |
| 00:37:48 | `train-loop.mjs next --after open-train-pr@1` prints `step: merge-train`, `detail.number` 2, `detail.head` `34c91d57...` (`train-session.txt`) |
| 00:37:51 | poll: pull request #2 `mergeStateStatus` `CLEAN`, `autoMergeRequest` null, head `34c91d57...`, `train/1` on origin at the same SHA (`train-polls.txt`) |
| 00:38:02 | `mergedAt` of pull request #2 (`train-pr.json`); the call at 00:38:03 in the transcript is `gh pr merge 2 --merge --match-head-commit 34c91d57... --body "devkit train 1: direct merge. ..."`, no `--auto`, no `--admin`, no `--force` element, exit 0 |
| 00:38:08 to 00:38:22 | steps `clean-train` (twice) and `train-nothing` |
| 00:38:24 | `roadmap-loop.mjs train-end --kind merged` prints `kind merged`, `left []`; the run file reads `train.claim` null (`run-file-after-train-end.json`) |
| 00:38:34 | the train session's last `stop` (`allow no-claim`); no tick was mid-drive |

### AC-1: merged by `merge-train`, not by auto-merge

`proof/run/train-session.txt`: the `next` result with `step: merge-train` and its `detail.command`, then the Bash call
`gh pr merge 2 --merge --match-head-commit <head> --body "..."`. `proof/run/train-pr.json` reads `autoMergeRequest` null
and `state` `MERGED`; `train-polls.txt` shows `autoMergeRequest` null at the `CLEAN` read and after it.

### AC-2: the merge commit's body

`proof/run/merge-commit-body.txt` (`git log -1 --format=%B 2d2cf5d127c2e03ac3161227cd0c24f362a40c34`):

```
Merge pull request #2 from chacal88/train/1

devkit train 1: direct merge. GitHub reported pull request #2 CLEAN at 34c91d5708cf6315249aa8e803560ec48e176547 (every required check passed, no conflict), where auto-merge is refused or not needed.
```

Round 5's auto-merge body was `train 1: item-m` (helper-conductor, `proof/run-real-6/train-1-merge-commit-body.txt`);
this one carries the direct-merge sentence of design D-38 and the real `from <owner>/<branch>` first line GitHub writes.

### AC-3: the three equal SHAs

`proof/run/shas.txt`: the train branch's head at the read (`ls-remote` line of the 00:37:51 poll), the pull request's
`headRefOid` and the `--match-head-commit` value are all `34c91d5708cf6315249aa8e803560ec48e176547`. The poll runs
every 30 seconds (the coordinator asked for no faster GitHub reads), so the lines just before and just after the read
(00:37:20 `ls-remote` empty, the branch not pushed yet; 00:37:51 the SHA) bracket it more coarsely than the plan's
wording; the call's own `--match-head-commit` guard (GitHub refuses a merge if the head moved) covers the interval.

### AC-4: `train-end merged` and the claim released

`train-session.txt`: `train-end --kind merged` printed `{"kind": "merged", "left": []}`; `run-file-after-train-end.json`
reads `"train": {"claim": null, "hold": null}`; `train-record.md` is the record the departure wrote on `main`
(`Result: passed`, `item-m` boarded as #1).

## Hand steps and what they cost

`proof/run/hand-steps.txt` lists each one with its time. None was on the train: no merge, no train verb, no edit of the
run file. The only ones were answers to the grill of `item-m`, given by the coordinator's delegation (the owner types
nothing in this session), five times between 2026-12-06 23:51Z and 2026-12-07 00:13Z:

- The tick put the grill in `ownerWaits` at 2026-12-06 22:23Z; no firing could go on until 23:51Z (about 1 hour 28
  minutes of `nothing-ready` firings).
- The first three answers used `change-loop.mjs record-answer --gate grill`, which writes the CompozyOS run record the
  roadmap tick never reads; the grill came back each time (23:58Z, 00:02Z, 00:07Z, 00:12Z). This was the conducting
  session's error. What the roadmap skill says (the grill's answers go into `requirements.md`, header `result=passed`,
  then `answered`) was done at 00:13Z (commit `6501569` of the scratch's `item-m` branch); the tick then went on to the
  plan, the implementation, the review and the train by itself.
- The roadmap skill also names standing answers (`openspec/standing-answers.md`) for questions a tick may settle with no
  owner turn; the scratch had none, so the triage left these questions to the owner. Not exercised here, and nothing
  about it is a defect of the packs.

## After the train

The run went on by itself: `item-m` was archived through pull request #3 (`chore/archive-item-m`, merged 00:44:06Z) and
the run ended `done` at 00:46:50Z (`proof/run/run-file-final.json`, `proof/run/prs-final.json`). Firings after that were
refused before the model with `no-task` (`hook.jsonl`).

## Scheduled tasks

One was created: `devkit-roadmap-tick-cdm-scratch-e83dd117` (`*/5 * * * *`, created about 2026-12-06 22:18:53Z by the
session opened in the scratch folder after the owner's typed OK). It was deleted about 2026-12-07 09:58:44Z, by the same
session on the owner's typed word, and the id is gone from `list_scheduled_tasks`; details in `proof/run/scheduled-tasks.txt`.

## Defects found

None in the packs. The `merge-train` direct merge (design D-38 (a)1, defect 15) worked as specified on the real host.

## Leftovers for the owner to delete when they like

The private repository `chacal88/cdm-scratch` and the folder `<scratch>` (`<home>/devkit-proof/cdm-scratch/`).
