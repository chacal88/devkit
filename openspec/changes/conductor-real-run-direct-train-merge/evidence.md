<!-- devkit-stage evidence result=passed attempt=1 commit=4698ecced3920fd7ceb2183323a75a5db84f4996 -->
Commit: 4698ecced3920fd7ceb2183323a75a5db84f4996

# Evidence: conductor-real-run-direct-train-merge

A proof change: no product behaviour changes. The proof is one real run on a private scratch repository
(`chacal88/cdm-scratch`), read here from `proof/run.md` and `proof/run/`. Every line number below was read at this
commit with `grep -n` or `cat -n`; every path is under `openspec/changes/conductor-real-run-direct-train-merge/proof/`.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate (3.2) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3` | pass: selected no test file (21 own files); the run's own line is `selected no test file: 21 own files, none maps to a test`, then `exit=0` (`gate-own-files.txt:1-2`). The run selected nothing, so it printed no `suite:` line. The verifier did not re-run it. |
| language and links (3.1) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| diff check (3.1, AC-6) | `git diff --name-only 1faf568244df51aff2d152bbec498a047b1feb92 HEAD -- plugins scripts docs` | pass: printed nothing. `1faf5682...` is `git merge-base HEAD origin/main`. The whole diff against that base holds only files under this change's folder. `git status --porcelain` was clean before this file. |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A train pull request whose check is green before the read is merged by `merge-train` directly, not by auto-merge | `run/train-session.txt:72-73` is the `next` result `"kind": "session"`, `"step": "merge-train"` with `detail.number` 2 and the head `34c91d57...`; `:123` is the call `gh pr merge 2 --merge --match-head-commit 34c91d57... --body "devkit train 1: direct merge. ..."`, with no `--auto`, `--admin` or `--force`, and `:124` is its `exit=0`. `run/train-polls.txt:17` is the read: pull request #2 `mergeStateStatus` `CLEAN`, `autoMergeRequest` null, `state` `OPEN`. `run/train-pr.json:1` reads `autoMergeRequest` null, `state` `MERGED`, `mergedAt` 2026-12-07T00:38:02Z. The merge came 11 seconds after the read. | pass |
| AC-2 | The merge commit's body (`git log -1 --format=%B <sha>`) carries the direct-merge text, not round 5's auto-merge text; the proof quotes it | `run/merge-commit-body.txt:1` is `Merge pull request #2 from chacal88/train/1`, and `:3` is `devkit train 1: direct merge. GitHub reported pull request #2 CLEAN at 34c91d5708cf6315249aa8e803560ec48e176547 (every required check passed, no conflict), where auto-merge is refused or not needed.` The sha it was read at is `2d2cf5d1...`, equal to `mergeCommit.oid` in `run/train-pr.json:1`. `proof/run.md` quotes it beside round 5's `train 1: item-m`. That round 5 file lives in another change; I did not open it. | pass |
| AC-3 | The three SHAs (train branch head at the read, `headRefOid`, `--match-head-commit`) are equal; the proof shows the three values | `run/shas.txt:1-3` gives the three values, each `34c91d5708cf6315249aa8e803560ec48e176547`. I checked them against their sources: `run/train-polls.txt:18` (`ls-remote` of `refs/heads/train/1`), `run/train-pr.json:1` (`headRefOid`), `run/train-session.txt:123` (`--match-head-commit`). Note: the poll ran every 30 seconds, not every 3 seconds as task 2.2 says, because the coordinator asked for fewer GitHub reads (`run/train-polls.txt:15-17`: 00:37:20 empty, 00:37:51 the SHA). So the equality at the exact instant of the read rests on `shas.txt` and on the `--match-head-commit` guard, which makes GitHub refuse the merge if the head moved. `run/train-polls.txt:19` shows the same `headRefOid` after the merge. | pass |
| AC-4 | The ledger or hook line records `train-end merged` for that train, and the claim is released | `run/train-session.txt:275` is the call `roadmap-loop.mjs train-end --kind merged`, and `:278` the output `"kind": "merged"`, with `"left": []` and `exit=0`. `run/run-file-after-train-end.json:31-34` reads `"train": {"claim": null, "hold": null}`. `run/hook.jsonl:77` is the train session's stop at 00:38:34Z with `no-claim`; `:75` is its `prompt` line with `why: train`. `run/train-record.md:1-4,13` is the record on `main`: `result=passed`, `item-m` boarded as #1. The hook log has no `train-end` line of its own: the verb is shown by the transcript lines and the claim by the run file. | pass |
| AC-5 | Every outcome, including any defect, is written in `proof/` before the first review round; a defect becomes one line of `openspec/roadmaps/coordinator.md`, not a fix | `proof/run.md` has the result, the UTC timeline, one section per AC-1 to AC-4, the hand steps, the scheduled task, and `Defects found` reading `None in the packs`. With no defect, no line was owed in `openspec/roadmaps/coordinator.md`, and the diff against the base touches no file outside this change's folder. The side effects are ended: `run/scheduled-tasks.txt:3-8` lists the id with its creation and deletion times, and `run/run-file-final.json` has `"task": null` and `train.claim` null. I did not call `list_scheduled_tasks`, so the absence of the id there rests on the file `scheduled-tasks.txt:6-7`. The first review round was not seen by this stage, so the order rests on the tasks being ticked. | pass |
| AC-6 | No behaviour of the product changes: no file under `plugins/` or `scripts/` is edited | The diff check above printed nothing for `plugins scripts docs`. The gate selected no test file (21 own files, none maps to a test). | pass |

### Task checks

| Task | Check | Reading | Result |
| --- | --- | --- | --- |
| 1.1 | `gh repo view` output is in `run/setup.txt` | `run/setup.txt:3-5` is the first failure (repository missing), kept as the task asks; `run/setup-repo.txt:3-6` is the repository created and `{"name":"cdm-scratch","visibility":"PRIVATE"}` | pass |
| 1.2 | the setup checks are appended | `run/setup.txt:9-17` and `run/setup-repo.txt:10-20` hold the clone at `b98c44e4...`, the two packs at 0.20.4 and 0.62.5 installed, `[true,true,true]`, the ruleset requiring `devkit-reviews`, the `push` check run `success`, and `origin/main` holding only `archive` under `openspec/changes/`. The clone's head is the one at that time, not this commit's head: this branch has since merged `main`, and the packs under test are not changed by that, as the diff check shows. The `claude plugin list` output is not in a file; it is stated in `setup-repo.txt:12-13` | pass |
| 1.3 | the probe answers and is no login error | `run/probe.json:2-9` reads `"subtype": "success"`, `"is_error": false`, `"result": "ok"`. The plan names `P/run/probe.jsonl`; the repository holds the extract `probe.json` instead (no raw stream, which is by design in a public repository). The init plugin list is `probe.json:10-16`, with no devkit pack since the probe ran before the install | pass |
| 2.1 | task id in `scheduled-tasks.txt`; first firing in `hook.jsonl` | `run/scheduled-tasks.txt:3` the id and `:13-14` the first firing at 22:21:44Z with `why: ready`; `run/hook.jsonl:1-3` shows the earlier `no-run` stops. The tick session's transcript with the `devkit-cdm` cache paths is not kept as a file: `train-session.txt` shows the pack paths under `.../devkit/plugins/openspec/hooks/` in `:131`, `:275` | pass |
| 2.2 | files exist; body holds the direct-merge sentence; three SHAs; `claim` null | all of `train-polls.txt`, `train-session.txt`, `train-pr.json`, `merge-commit-body.txt`, `train-record.md`, `shas.txt`, `run-file-after-train-end.json` and `hook.jsonl` are there (listed with `ls`); AC-2, AC-3 and AC-4 rows read them. The poll interval differs from the plan (30 s, not 3 s; see AC-3) | pass |
| 2.3 | the task is deleted and `run-file-final.json` is copied | `run/scheduled-tasks.txt:6-7` the deletion and its time; `run/run-file-final.json` exists with `"task": null`. The `list_scheduled_tasks` call itself was not re-run here | pass |
| 3.1 | `python3 scripts/check.py` passes; the diff lists no path under `plugins/`, `scripts/`, `docs/` | see the Gates table | pass |

### Information rows (not criteria)

| Item | Reading |
| --- | --- |
| Hand steps | `run/hand-steps.txt` lists five answers to the grill of `item-m`, given by the coordinator's delegation between 2026-12-06T23:51Z and 2026-12-07T00:13Z, at `:3`, `:12`, `:25`, `:31`, `:42`. None was a step on the train: no merge, no train verb, no edit of the run file. |
| Error of the conducting session | `run/hand-steps.txt:31-40`: the first three answers used `change-loop.mjs record-answer --gate grill`, which writes the CompozyOS run record that the roadmap tick never reads, so the grill came back four times. The fix was to write the answers into `requirements.md` and set `result=passed` (`:42-46`). `proof/run.md` calls this the conducting session's error, not a defect of the packs. |
| Scheduled task | one created, `devkit-roadmap-tick-cdm-scratch-e83dd117` (`*/5 * * * *`), created about 2026-12-06T22:18:53Z and deleted about 2026-12-07T09:58:44Z on the owner's typed word (`run/scheduled-tasks.txt:3-8`). The run had ended by itself at 00:46:50Z (`run/scheduled-tasks.txt:9-11`); 110 later firings were refused with `no-task` (counted in `run/hook.jsonl`: 110 lines). |
| Leftovers | the private repository `chacal88/cdm-scratch` and its folder stay until the owner says to delete them. |
| Privacy of `proof/` | `grep -rn "kauesantos\|/Users/\|/home/" proof/` found nothing. Home paths appear as `<home>` and `<scratch>`. The transcript is an extract of named Bash calls and results (`train-session.txt:1`), not a raw transcript. `hook.jsonl` holds the hook's own decision lines. `train-pr.json:1` keeps only the merging account's public login; the display name and node id were removed before the commit (re-verified with grep: no display name, no `MDQ6`). |

## Defects

None found by this verification. Two small differences from the plan are recorded above and do not touch a criterion: the poll interval (30 s, not 3 s) and `probe.json` in place of `probe.jsonl`.
