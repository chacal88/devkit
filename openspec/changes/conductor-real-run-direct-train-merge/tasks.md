<!-- devkit-stage tasks result=passed attempt=1 commit=c5c0a96403c6c03a1c8a275408ede8fa2d8a18f6 -->
# Tasks

Change: `conductor-real-run-direct-train-merge` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: the branch at `c5c0a964`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

A proof change: no file under `plugins/`, `scripts/` or `docs/` is edited, no test is added or moved, so
`scripts/test-map.json` is not edited. Files written in the repository: this change's folder and, only
for a defect the run finds, one line of `openspec/roadmaps/coordinator.md`. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR. Every task is the conducting session's: the
implementer has nothing to write. Every proof file is in English.

## The how

**H-1 Names.** Scratch folder `~/devkit-proof/cdm-scratch/` holding `devkit/` (the packs' clone),
`cdm-scratch/` (the project's clone), `log/`, `state/`, `raw-log.mjs` and `poll.sh`. Scratch repository
`chacal88/cdm-scratch`, private, never `chacal88/devkit`: no merge, train, tag or push happens in the
devkit repository except this change's own branch. Local marketplace name `devkit-cdm`. Proof:
`openspec/changes/conductor-real-run-direct-train-merge/proof/run.md` (the report) and `proof/run/`
(its data). `P` below is that `proof/` folder.

**H-2 Why the pull request is `CLEAN` at the read.** In round 5 the required check ran on the
pull request's own event and was still running when the session read it (`BLOCKED` at 00:03:36,
`CLEAN` at 00:03:42 in helper-conductor's `proof/run-real-6/train-polls.txt`). Here the scratch's
`.github/workflows/devkit-reviews.yml` is not the pack's template: workflow `name: devkit-reviews`,
`on: push` only (every branch, no `pull_request` trigger), one job with id `devkit-reviews`,
`runs-on: ubuntu-latest` and one step `run: true`. `mergeSetup` (`plugins/openspec/hooks/merge-setup.mjs`
lines 136 to 155) asks only that the file is committed and that the ruleset requires `devkit-reviews`.
The check then runs on the train head when `push-train` pushes `train/<n>`, before `open-train-pr`;
opening the pull request starts no new run, so no check is pending at the read. Two paths end in
`merge-train`, and either proves AC-1: the read after `open-train-pr` sees `CLEAN` and gives
`merge-train` (the row of `delivery-train-next.test.mjs:237`), or it sees `BLOCKED` (GitHub has not
computed the state yet), `enable-auto-merge` is refused by GitHub for clean status and
`next --after` gives `merge-train` (the row of `delivery-train-next.test.mjs:317`). The report says
which path ran.

**H-3 What shows the direct merge** (the rows of `delivery-train-next.test.mjs:246-362` and
`delivery-train-after.test.mjs:1734`, read on the real host):
- the read: the tick session's transcript line of `train-loop.mjs next` whose JSON is
  `"kind":"session","step":"merge-train"` with `detail.number`, `detail.head` and `detail.command`
  (`progressKey` `merge-train@<number>`), and the time of that line;
- the call: the transcript's Bash call of exactly `gh pr merge <number> --merge --match-head-commit
  <head> --body "<text>"`, no `--auto`, no `--admin`, no element starting `--force`, and its exit 0;
- the body: on the scratch's `main`, after `git fetch origin main`, `git log -1 --format=%B <oid>` of
  `gh pr view <number> --json mergeCommit`'s `oid` reads a first line `Merge pull request #<number> from
  chacal88/train/<n>`, a blank line, then exactly `devkit train <n>: direct merge. GitHub reported pull
  request #<number> CLEAN at <head> (every required check passed, no conflict), where auto-merge is
  refused or not needed.` with the full 40-character head; the simulated GitHub of the tests writes no
  `from <owner>/<branch>` (line 361), real GitHub does, and that difference is not a defect. Round 5's
  auto-merge body was `train 1: item-m` (`run-real-6/train-1-merge-commit-body.txt`); `gh pr view
  <number> --json autoMergeRequest` reads `null`;
- the three SHAs: the train branch's head at the read (the `ls-remote` lines of `poll.sh` just before
  and just after the read's time, both the same SHA), the pull request's `headRefOid`, and the
  `--match-head-commit` value of the call, all equal to `detail.head`;
- the end: the transcript's call of `roadmap-loop.mjs train-end --kind merged` (the skill's map:
  `train-nothing` gives `merged`) after `close-boarded-pr`, `clean-train` and the end `train-nothing`,
  and the run file `.git/devkit/roadmap-run.json` copied right after it reading `train.claim` null;
  `git show origin/main:openspec/trains/<n>.md` is the record the departure wrote.

**H-4 No hand step.** From the push of the setup commit and the ruleset on, the conducting session
takes no hand step: no merge, no loop verb, no edit of the run file, no write of a change file of the
scratch. Reading (`gh pr view`, `git ls-remote`, `poll.sh`, copying the run file and transcripts) is not
a hand step. A hand step taken anyway is a finding: record it with its time and stop.

**H-5 A miss.** If the train's pull request is merged by GitHub's auto-merge (`enable-auto-merge`
accepted, body without the direct-merge text, D-38 bound 5 behaving as specified), the run records it
as attempt 1, waits for its `train-end` and takes one second attempt: a line `item-n` added to the
scratch's `openspec/roadmap.md` through a pull request opened with `gh api` and merged on its checks (as
round 4 did), and the next firings drive it. A second miss, or a direct-merge text on a train GitHub
merged by auto-merge, a direct merge whose merge commit lacks the text, or a commit pushed to the train
between the `CLEAN` read and the merge (D-38 bound 4), stops the run: it is recorded in `P/run.md` and
becomes one line of `openspec/roadmaps/coordinator.md`.

## 1. The scratch project (phase 1)

- [x] 1.1 Conductor: check `gh repo view chacal88/cdm-scratch --json name,visibility`. When it fails,
  write `P/run.md` with its first section only (the date, the branch head `git rev-parse HEAD`, the
  repository missing) and stop the turn with this last line, alone: `AGUARDA DONO: criar repositório
  cdm-scratch`. Go on only once the command succeeds and `visibility` is `PRIVATE`; nothing else of
  this change creates a GitHub repository. Check: the command's output is in `P/run/setup.txt`.
- [x] 1.2 Conductor: build the scratch as H-1 names it, following helper-conductor's
  `proof/real-run-recipe.md` sections 0, 1 and 2 with round 5's two setup fixes (section 6c steps 1 and
  2) and without the seeds: clone this worktree's branch into `~/devkit-proof/cdm-scratch/devkit` and
  rename its marketplace to `devkit-cdm` there only (recipe section 1); clone the scratch repository
  into `~/devkit-proof/cdm-scratch/cdm-scratch`; in it the five `claude plugin` commands of section 2
  with `devkit-cdm` for `devkit-hc`, run with `~/.nvm/versions/node/v22.22.0/bin/claude` and the config
  the desktop app's sessions read (the tick sessions are the app's); the raw logger and
  `.claude/settings.local.json` of section 2 with the paths under `~/devkit-proof/cdm-scratch/`;
  `openspec init`, `install-schemas.sh` of the clone's `plugins/openspec/skills/devkit/scripts/` on
  the project, and `setup-block.mjs apply` with `language: en`, `delivery.model: trunk-auto`,
  `delivery.train: sh scripts/train.sh`, `ship` `merge` for `devkit-lite`, `merge_method: squash`;
  `scripts/train.sh` and `scripts/gate-m.sh` that exit 0; H-2's workflow; `openspec/roadmap.md` with
  one round and the line `item-m` written as round 4 wrote it (`docs/m.txt` holding `item m`; one phase
  only; its gate `sh scripts/gate-m.sh` verbatim). One setup commit pushed straight to `main`, then
  `github-setup.mjs --method squash --apply auto-merge,delete-branch,ruleset` and `github-setup.mjs
  --method merge --apply auto-merge` (never `workflow`: the scratch keeps H-2's file). Check, each
  output appended to `P/run/setup.txt`: `git -C ~/devkit-proof/cdm-scratch/devkit rev-parse HEAD`
  equals this worktree's `git rev-parse HEAD`; `claude plugin list` in the project shows
  `devkit-openspec@devkit-cdm` and `devkit-core@devkit-cdm` enabled at the clone's versions and the
  `@devkit` ones disabled; `gh api repos/chacal88/cdm-scratch --jq
  '[.allow_auto_merge,.allow_merge_commit,.allow_squash_merge]'` is `[true,true,true]`; `gh api
  repos/chacal88/cdm-scratch/rulesets` lists the ruleset with `devkit-reviews` required; the setup
  commit's `devkit-reviews` check run (event `push`) is `success` (`gh api
  repos/chacal88/cdm-scratch/commits/<sha>/check-runs`); `git ls-tree --name-only origin/main
  openspec/changes/` lists only `archive` or nothing. (AC-1 setup)
- [x] 1.3 Conductor: one short `claude -p` probe before any other `claude -p` call: in the scratch
  project, `CLAUDE_CONFIG_DIR="$HOME/.claude-ultra" ~/.nvm/versions/node/v22.22.0/bin/claude -p
  --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok."`, saved as
  `P/run/probe.jsonl`. Check: the result event answers and is no login error; the init event's plugin
  list is copied into `P/run/setup.txt` as information. A login error stops the task and goes to the
  coordinator. The run makes no other `claude -p` call unless the coordinator asks for one; any such
  call uses the same binary and `CLAUDE_CONFIG_DIR`.

## 2. The real run (phase 2)

- [x] 2.1 Conductor: start the run and its one scheduled task as round 5 did (recipe section 6c step
  1): the skill's `roadmap-loop.mjs run` call of the clone's pack from a session whose folder is the
  scratch project (a session the coordinator opens there, or this session moved there with the app's
  directory tool and back afterwards), and `mcp__scheduled-tasks__create_scheduled_task` with the
  `install-task` action's `input` exactly as given, then the same `run` call with `--after
  task=installed:<id>`. Check: the task id is written in `P/run/scheduled-tasks.txt`; within five
  minutes the first firing writes its `prompt` line to `~/devkit-proof/cdm-scratch/log/hook.jsonl`
  (no line: delete the task, create it again from the scratch folder, once); the first tick session's
  transcript shows hook and skill paths under the `devkit-cdm` plugin cache. Either check failing twice
  stops the task and goes to the coordinator. (AC-1 setup)
- [x] 2.2 Conductor: from the moment `holds.item-m.kind` reads `boarded` in the run file, run `poll.sh`
  as a background command of the Bash tool (never a shell `&`): every 3 seconds, one line with the UTC
  time, `gh pr list --repo chacal88/cdm-scratch --state all --json
  number,headRefName,headRefOid,mergeStateStatus,autoMergeRequest,state` for the `train/` heads and
  `git ls-remote origin 'refs/heads/train/*'`, until the train's pull request is `MERGED`; output
  `P/run/train-polls.txt`. Take no hand step (H-4). When the train's tick session has run `train-end`,
  copy into `P/run/`: the run file as `run-file-after-train-end.json`; `hook.jsonl`; the train
  session's transcript lines of H-3 (the `next` read with `merge-train`, the `gh pr merge` call and its
  result, the steps after it and the `train-end --kind merged` call and its output) as
  `train-session.txt`, with the session id, equal to the run file's `train.claim.session` while it held
  the train; `gh pr view <number> --json
  number,state,headRefOid,mergeCommit,autoMergeRequest,mergedAt,mergedBy` as `train-pr.json`; the
  merge commit's body read as H-3 says as `merge-commit-body.txt`; `git show
  origin/main:openspec/trains/<n>.md` as `train-record.md`; and `shas.txt` with the three SHAs of H-3,
  one per line, each named. A miss follows H-5. Check: every file named exists; `merge-commit-body.txt`
  holds the direct-merge sentence of H-3 with the pull request's number and head; the three lines of
  `shas.txt` hold one SHA; `run-file-after-train-end.json` reads `"claim": null` under `train`.
  (AC-1, AC-2, AC-3, AC-4)
- [x] 2.3 Conductor: end the run's side effects once 2.2's files are taken and no tick session is
  mid-drive (its last `stop` line written): delete every scheduled task the run created with the app's
  scheduled-tasks tool (or the owner's one click), and stop `poll.sh` by its own task id. Copy the run
  file as `P/run/run-file-final.json`. Check: `mcp__scheduled-tasks__list_scheduled_tasks` lists none
  of the ids of `P/run/scheduled-tasks.txt`, and that file lists each id with the time it was created
  and deleted. The scratch repository and folder stay until the owner says to delete them. (AC-5)

## 3. The report and the gate (phase 3)

- [x] 3.1 Conductor: write `P/run.md` before the first review round: the packs' head, the scratch, the
  run's timeline in UTC, which path of H-2 ran, one section per AC-1 to AC-4 quoting its reading from
  `P/run/` (the `merge-train` line and call, the merge commit's body beside round 5's, the three SHAs,
  the `train-end --kind merged` line and `train.claim` null), every hand step (none expected), the
  scheduled tasks created and deleted, and one line per defect found. Each defect also becomes one line
  of `openspec/roadmaps/coordinator.md` under "Round 30", an open item in the form of that section's
  other lines (a kebab-case id, `(after: conductor-real-run-direct-train-merge)`, then "found by" and
  the reading), and no fix. Check:
  `python3 scripts/check.py` passes (the proof's language and links); `git diff --name-only
  origin/main` and `git status --porcelain` list no path under `plugins/`, `scripts/` or `docs/`, and
  outside this change's folder at most `openspec/roadmaps/coordinator.md`. (AC-5, AC-6)
- [x] 3.2 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files
  --concurrency=3` passes, run once as the evidence gate after `df -h /`, with the machine's 1-minute
  load under 8 and no `/var/tmp/devkit-suite/whole-suite.lock`; it selects no test file, and its
  `evidence.md` row reads `pass: selected no test file (<n> own files)` with the run's `selected` and
  `suite:` lines. (AC-6)

## Workflow follow-up

- The verifier writes `evidence.md` from `P/run.md` and `P/run/` before the first review round; the
  review bench runs at most two rounds, with no paid review.
- The pull request is opened with auto-merge off.
- The scratch repository `chacal88/cdm-scratch` and `~/devkit-proof/cdm-scratch/` are deleted only on
  the owner's word, after checking that this run created them.
