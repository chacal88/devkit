# Real run recipe: tasks 6.1 to 6.5, on the owner's Mac (round 3)

State after round 5 (2026-11-30): round 5 (section 6c) ran on the packs of `0b889100`
(`proof/run-real-6.md`): both items went from their line to ARCHIVED with no hand step after the
setup merge. What it left open (the direct `merge-train` path, the idle train claim, `write-refused`,
the typed D-39 checks, and every part of 6.1 to 6.4 the owner's typed session or an unreached case
gives) is read claim by claim in `proof/real-run-summary.md` and is a follow-up line of
`openspec/roadmaps/coordinator.md`, "Round 30"; a later run of those lines uses sections 6b and 6c
with the two setup fixes round 5 found (section 6c, steps 1 and 2).

Round 5 (section 6c) runs after tasks 7.23 to 7.25 (design D-39), on a fresh scratch project. Round 4 (section 6b) runs after tasks 7.20a to 7.22 (design D-38). Round 3 runs 6.1 to 6.4 again after phase 7 (design D-26 to D-31); 6.5 is proven (round 1,
`run-5.md`) and is not run again. What round 2 taught, and this recipe now does (design D-31):

- The roadmap ids are `item-a`, `item-b`, `item-c`: `open` refuses an id of one letter (D-27).
- The items run on the full script: `openspec/config.yaml` says `schema: devkit`, checked before the
  first firing (round 2's setup gave `devkit-lite`, which has no plan approval, so AC-7 and AC-8 had
  nothing to prove).
- The owner types `/devkit roadmap 1` (twice) in the scratch session, answers `item-a`'s plan approval
  there, and writes the delegation line of `openspec/standing-answers.md` himself on a typed turn: a
  tick's session rightly refuses a delegation an agent wrote (`run-3.md`).
- A drive is ended mid-stage by killing a process: the stage agent's, or the tick session's.
  `stop_session` stops only the session's turn; the running stage agent returns and wakes it
  (`run-2.md`).
- The first firings run with no `CLAUDE_PLUGIN_OPTION_*` in the project's `env`, to see the note's
  line of defaults (D-30); the options are then put there.
- The locks now read a real firing (D-26): look for a `stop` line with `decision: block` in a tick's
  session, and judged `agent` and `subagent-stop` lines (not `why: no-run`).

Written by the conducting session on `avel` for the coordinator, who runs it on the Mac (scheduled
tasks run only there). Branch `helper-conductor`: packs `devkit-openspec` 0.55.0 and `devkit-core`
0.18.7 as built on it since the merge of `origin/main` at `e1a8a7b` (round 2 ran on 0.54.0 and
0.18.6); the branch bumps no version, the delivery writes `release.md`'s bumps at the merge. Results go to the files named below under
`openspec/changes/helper-conductor/proof/`; push them to the branch (or send them) and the
conducting session checks them, ticks 6.1 to 6.5 and writes `decision.md`.

## 0. Before anything

1. `gh auth status` shows the `delete_repo` scope (else `gh auth refresh -s delete_repo`): the run
   creates a scratch GitHub repository that is deleted after.
2. Every task is created on a turn the owner typed in the scratch session (a task created on a
   continuation runs in the default permission mode).

## 1. The packs from this branch

```bash
git clone --branch helper-conductor https://github.com/chacal88/devkit "$HOME/hc-run/devkit"
```

In that scratch clone only (never committed), rename the marketplace so it cannot collide with the
installed `devkit` one:

```bash
cd "$HOME/hc-run/devkit" && node -e 'const f=".claude-plugin/marketplace.json";const fs=require("fs");const m=JSON.parse(fs.readFileSync(f));m.name="devkit-hc";fs.writeFileSync(f,JSON.stringify(m,null,2)+"\n")'
```

## 2. The scratch project

```bash
mkdir -p "$HOME/hc-run/log" "$HOME/hc-run/state" && cd "$HOME/hc-run" && gh repo create chacal88/hc-scratch --private --clone
```

In `$HOME/hc-run/hc-scratch`, one command at a time:

```bash
claude plugin marketplace add "$HOME/hc-run/devkit" --scope project
```

```bash
claude plugin install devkit-core@devkit-hc --scope project
```

```bash
claude plugin install devkit-openspec@devkit-hc --scope project
```

```bash
claude plugin disable devkit-openspec@devkit --scope project
```

```bash
claude plugin disable devkit-core@devkit --scope project
```

Pack settings: language `pt-BR`, load limit `400` on this Mac (round 2's tick held the item at the
default 80 with the processor at 117%), machines `[]` (changed at 6.4), test gates `2`, test
concurrency `4`. With a project-scope install the host may not pass them to the hooks (round 2): they
go in the project's `env` after the first firings (section 3, step 3). Check: `claude plugin list` in the folder shows `devkit-openspec@devkit-hc`
0.55.0 enabled and `devkit-openspec@devkit` disabled.

The raw payload logger (it prints nothing, so the plugin's own `tick-gate.mjs` still decides) and the
local settings, written with `$HOME` expanded:

```bash
cd "$HOME/hc-run/hc-scratch" && mkdir -p .claude && cat > "$HOME/hc-run/raw-log.mjs" <<EOF
import { appendFileSync, readFileSync } from 'node:fs';
let raw = ''; try { raw = readFileSync(0, 'utf8'); } catch {}
try { appendFileSync('$HOME/hc-run/log/prompt.jsonl', JSON.stringify({ at: new Date().toISOString(), raw }) + '\n'); } catch {}
EOF
cat > .claude/settings.local.json <<EOF
{
  "env": { "DEVKIT_HOOK_LOG": "$HOME/hc-run/log/hook.jsonl", "DEVKIT_STATE_DIR": "$HOME/hc-run/state" },
  "hooks": { "UserPromptSubmit": [{ "hooks": [{ "type": "command", "command": "node $HOME/hc-run/raw-log.mjs", "timeout": 10 }] }] }
}
EOF
```

Open a session in the desktop app with its folder set to `$HOME/hc-run/hc-scratch` (a task runs in
the project of the session that creates it; readiness F6). In it run `/devkit` and accept the setup
with the devkit schema. Check: `grep -n '^schema:' openspec/config.yaml` prints `schema: devkit`
(not `devkit-lite`); fix it by hand and commit before going on. Then write `openspec/roadmap.md`,
commit and push it:

```markdown
# Roadmap

## Round 1: conductor real run
- [ ] item-a
- [ ] item-b (after: item-a)
- [ ] item-c
```

Small items the grill settles quickly, for example: `item-a` adds `src/greet.mjs` exporting
`greet(name)` and a `README.md` line; `item-b` adds a `--shout` flag to it; `item-c` adds a second
`README.md` line (so `item-a` and `item-c` share `README.md` for 6.3's sibling line). No gate task
of a plan may say that nothing outside the change folder differs from the base (round 2's `item-c`
plan had one, which no implementation can pass).

The run file is `.git/devkit/roadmap-run.json` in the scratch project; the hook log is
`$HOME/hc-run/log/hook.jsonl`; the raw payloads are `$HOME/hc-run/log/prompt.jsonl`.

## 3. Task 6.1: `proof/run-1.md`, and `proof/p5-empty-tick.md` under "Scheduled firing"

1. The owner types `/devkit roadmap 1`, then `/devkit roadmap 1` again: one task in
   `list_scheduled_tasks` (AC-2). Copy the run file after each. A script call does not count here.
2. Three firings with nothing ready (while `item-a`'s claim is live): per firing the `hook.jsonl`
   line (`decision: block`), the run from `list_task_runs`, whether its session has any assistant
   message, and the tokens the app shows (AC-3).
3. One passing firing, with no `CLAUDE_PLUGIN_OPTION_*` in the project's `env`: its `allow` line,
   tokens, model, the `devkit tick note:` the session quotes, and the note's second line naming the
   defaults used (D-30). Then add `"CLAUDE_PLUGIN_OPTION_LANGUAGE": "pt-BR"`,
   `"CLAUDE_PLUGIN_OPTION_LOAD_LIMIT": "400"` and `"CLAUDE_PLUGIN_OPTION_MACHINES": "[]"` to the `env`
   of `.claude/settings.local.json`, and copy the next passing firing's note with its flags and no
   second line.
4. The tick's own session driving `item-a`: one claim per tick and never two live (AC-4, AC-11);
   each stage handed one level below the tick's model; no question box and no `AskUserQuestion`
   (AC-6); a `stop` line in `hook.jsonl` with `decision: block` in the tick's session, refusing its
   stop once while its claim had no wait (D-26); the `agent` and `subagent-stop` lines judged for
   `item-a`, none with `why: no-run`; each drive turn ended after a background hand-off and woken by
   its notice; `item-a`'s review round as the Workflow (`review.md` path line `workflow`). Copy one
   line of a tick session's transcript, its first `user` line, to show its JSON shape (a string or a
   list of text blocks). In `item-a`'s worktree, while its claim is live, run both forms of the
   run's test command and copy their output and exit codes (design D-37 (a), the Mac's defect 11):
   `node "$HOME/hc-run/devkit/plugins/openspec/hooks/roadmap-loop.mjs" test-run --change item-a --kind gate -- sh -c 'printf "%s\n" a | grep a'`
   and the same with the one argument `'printf "%s\n" a | grep a'`: each prints `a` and exits 0
   (round 2b: `printf: usage`). Copy the cap sentence of one brief the drive handed: it names both
   forms.
5. `item-a`'s plan approval (the full script): one line shown in the typed session and answered
   there by the owner (AC-7).
6. `/devkit roadmap stop`: `ended` in the run file, the next firing `block` with no model call, the
   `@run` line said once in the typed session, the task still listed until the owner deletes it with
   one click (AC-9).
7. For "Scheduled firing": `update_scheduled_task` with `cronExpression: "*/5 * * * *"` accepted or
   refused (and the shortest interval accepted); whether a second run starts while one is in flight;
   `ToolSearch` `select:PushNotification`, else the query `notification` (the tool's name or none);
   any pause for a tool approval; the `prompt` field inside each `prompt.jsonl` line's `raw` (the
   `<scheduled-task name=...>` envelope or the bare prompt, first 300 characters). D-4 is decided
   (both forms stay): record the form seen, no regex commit follows.

Stop case (D-1, sends the plan back before 6.2): a scheduled firing does not pass through
`UserPromptSubmit`, a blocked firing costs a model call as the app counts it, or the note does not
reach the task's session. Report it at once if seen.

## 4. Task 6.2: `proof/run-2.md`

Before `item-b` starts, add `"DEVKIT_CLAIM_STALE_MS": "120000"` to the `env` of
`.claude/settings.local.json`. While `item-b`'s tick run has a stage agent running, end it by killing
a process: the stage agent's, or the tick session's (`ps -axo pid,command | grep -i claude`, then
`kill <pid>`; check first that the pid is that firing's). `stop_session` alone does not end the
drive (round 2: the agent returned and woke the session). Record: the claim's old heartbeat in the run file, the partial stage file
left, the next tick's prompt hook passing on the stale claim, the takeover, the stage handed again
from the files, the re-handed stage agent's `subagent-stop` line in `hook.jsonl`, and a five-minute
tick sweeping the run (AC-5, AC-15).

## 5. Task 6.3: `proof/run-3.md`

The owner writes `openspec/standing-answers.md` himself, on a typed turn of the scratch session,
before `item-c` reaches its plan approval, under `## Delegations`, the lines
`- approval: delegated to <who>: "<quote>"` and `- grill: delegated to <who>: "<quote>"` (the form
`plugins/openspec/hooks/standing-answers.mjs` reads); he commits it. A line written by an agent
session is refused by the tick's session and proves nothing (`run-3.md`). Copy `item-c`'s
`approval.md` (the quoted line, its summary within 12 lines, its words within 200 characters), the
`- Siblings:` line `item-a` and `item-c` share (`README.md`), and one grill question answered through
a request file, with its answer (AC-8, AC-14, AC-16, AC-17). While the delegated gate waits for its
sweep, a ready item is still claimed by the next tick (D-28).

## 6. Task 6.4: `proof/run-4.md`

Needs, in the scratch repository: a required check on `main` (a ruleset requiring one workflow's
check), `ship: merge` in `openspec/config.yaml`, `delivery.live` naming one command, and the train
under `devkit.delivery` with `model: trunk-auto` and a command holding escaped quotes, exactly
`train: "node -e \"process.exit(0)\""` (design D-35, finding (a)). The packs are built from the
branch after task 7.15 (design D-34, defects 9 and 10; D-35), in a scratch project made new at step
2, so no run file holds the old owner line of gate `train`. Record:
- before the first firing, in the scratch project,
  `node --input-type=module -e "import('$HOME/hc-run/devkit/plugins/openspec/hooks/guard.mjs').then((g) => console.log(JSON.stringify(g.readTrainSetting(process.cwd()))))"`
  prints `{"suite":"node -e \"process.exit(0)\"","problem":null}` (the whole command, not
  `node -e \`), and the train record the tick's session departs (`openspec/trains/<n>.md` on
  `train/<n>`) names that whole command on its `Suite:` line; copy both (D-35). A cut command is the
  finding to send back;
- a boarded change dispatched by the next tick (AC-18), with these run-file reads, each copied into
  the proof: right after the drive that ends with `deliver-check` saying `boarded: waiting for the
  next train`, `holds.<id>.kind` is `boarded`, `ownerWaits` has no `<id>` key and `claims` has no
  `<id>`; the next tick's JSON is `{ "claim": { "train": true, … } }` (not a claim of another item),
  and `train.claim` names that tick's session; after the tick's session records `train-end --kind
  merged`, no hold of the run file is `boarded`, and the next tick claims the carried change (its
  JSON `{ "claim": { "change": "<id>", … } }`, not a train claim), whose drive goes on to its retro,
  after `close-boarded-pr` when GitHub left its pull request open, then its archive pull request and
  its `live-check` (D-34, defect 10); copy the run file after `train-end`, that tick's JSON and the
  drive's first action. A tick that claims another item while a change is boarded, or a carried
  change that is never claimed after the merge, is the finding to send back, with the run file
  copied;
- the run's archive pull request (`openspec/` files only) merged on its checks with no train, after
  the drive's `live-check` step ran `delivery.live` and wrote `liveChecked[<id>].head` in the run
  file; copy both (AC-22). Do not pull the main checkout by hand after that merge: the next
  `helper-next --change <id>` answers the change's archived end (its claim released), never `start`
  (design D-29, defect 4, tasks 7.5 and 7.5b); copy its output and `git -C <the scratch clone> log -1
  --format=%h` beside `git rev-parse origin/main`;
- a parked branch reused and an already-delivered item skipped (AC-19);
- the `tasks.md` each `devkit-lite` item's planner wrote (design D-37 (c), the Mac's defects 13 and
  14): one phase, every gate starting with exactly `Gate:`, no check reading `...HEAD`, `..HEAD`,
  `HEAD~` or `HEAD^`; copy the file. Where a plan still holds a gate in another form, its drive ends
  `blocked` naming that task (not `no-progress`); where a check still reads a commit, the drive hands
  the commit once the implementer returns with that task open, and the next implementer ticks it;
  copy the run file and the drive's actions either way;
- a planner escalation answered and re-handed (AC-20);
- the machine split (AC-21): machines set to
  `[{"host":"avel","folder":"<the scratch clone's path on avel>","places":1}]`; every item opens on
  the Mac and its branch is on `origin` after `open`; a branch pushed with a claim naming `avel` is
  held `elsewhere` and not driven; once that claim is released on `origin`, the Mac's tick claims it
  and adds its worktree from `origin/<id>`.

## 6b. Round 4: one item from its opening to ARCHIVED with no hand step (design D-38)

Round 3 (`proof/run-real-4.md`) reached the train and stopped twice: the coordinator merged the
train's pull request by hand and ran `train-end --kind merged` (defect 15), and the retro was refused
(defects 16 and 17). Round 4 runs one `devkit-lite` item, `item-m`, from its line to its archive on
the packs built from the branch after tasks 7.20a to 7.22, in the scratch project of round 3 (or a
new one, section 2), with the same delivery settings (`model: trunk-auto`, the train as a script
file, `ship: merge`, one required check on `main`), one phase and the gate a script file, as round 3
wrote `item-k`. The rule of this round: **no hand step after the roadmap line is pushed**: no merge,
no loop verb, no edit of the run file, no write of a change file by the coordinator. A hand step
taken anyway is the finding; record it with its time and stop.

Record, each copied into `proof/run-real-5.md` (data in `proof/run-real-5/`):
- the line `- [ ] item-m` pushed, the time of the first firing that claims it, and `hook.jsonl`;
- the boarded end (`holds.item-m.kind` `boarded`), the train claim and its session;
- the train's pull request when the drive reads it (`gh pr view <n> --json mergeStateStatus,autoMergeRequest,statusCheckRollup`):
  with its checks green the drive's step is `merge-train` right after GitHub reads it `CLEAN` (not
  `enable-auto-merge`, and no `push-train` between that read and the merge: record the train
  branch's head at the read, `git ls-remote origin train/<n>` just before the merge, and the
  pull request's `headRefOid`, all three the same sha). `gh pr view <n> --json state,mergeCommit`
  reads `MERGED` with a merge commit, the session's `merge-train` call is exactly
  `gh pr merge <number> --merge --match-head-commit <head> --body "<body>"` with D-38 (a)1's text
  (copy it from the transcript; no `--auto`, no `--admin`, no `--force` for the train), and the
  direct merge's record is read on the base: `git fetch origin main` and then
  `git log -1 --format=%B <merge sha>` (the `mergeCommit.oid` above) holds the body, naming `CLEAN`
  at the head GitHub reported (copy the output into `proof/run-real-5/`), and
  `git show origin/main:openspec/trains/<n>.md` is the record the departure wrote; with a check
  still running at the read the step is `enable-auto-merge`, GitHub merges it, and the same
  `git log -1 --format=%B` holds no direct-merge text; a direct-merge text on a train GitHub merged
  by auto-merge, a direct merge whose merge commit lacks it, or a commit pushed to the train between
  the `CLEAN` read and the merge, is a new defect (D-38 (a)1, bound 4): record it and stop;
  either way the session records `train-end` with the kind of the skill's map (`merged` after
  `train-nothing`, `departed` after `train-auto-merge-on`), and the run file then reads
  `train.claim` null; copy the run file right after;
- the next firing claiming `item-m` again and its retro: `openspec/changes/item-m/retro.md` written by
  the tick's session (no guard refusal in the transcript; its header `result=pending`, no `- Answer:`
  line), then `ownerWaits.item-m.gate` `retro` (or, with the retro delegated in
  `openspec/standing-answers.md`, a later sweep's `record-delegated` and the answers it quotes);
  write the owner's retro answers in the typed session (that is the owner's gate, not a hand step);
- the archive pull request: its `mergeStateStatus` at the drive's merge step, its merge on its
  checks, `liveChecked.item-m.head` when `delivery.live` is set, and the next `helper-next` answering
  `archived` (D-29); copy `git -C <the scratch clone> log -1 --format=%h` beside `git rev-parse
  origin/main`. An `enable-auto-merge` refused there for "clean status" is a new defect (D-38, "Not
  widened"): record GitHub's words and the step, and stop;
- if any stage ends `blocked`, the run file's `holds.item-m.params.why` and the owner's line: a
  `write-refused` end names the refused file and the guard's reason; a `no-progress` end with a
  `devkit guard:` refusal in that session's transcript is defect 17 again;
- `<git common dir>/devkit/tick-refusals.jsonl` at the end (empty or absent when nothing was refused).

Also, once, by hand on a second scratch train and after the item above is archived (a proof of the
idle claim, not a step of the item's run): end a train's tick session right after its claim (kill
its process before the departure), then read the next firings: none claims the train before 15
minutes after the claim's heartbeat, and the first one after claims it and drives `train-loop.mjs
next` from git and GitHub; copy the run file before and after and the firings' `hook.jsonl` lines.

## 6c. Round 5: one item from its line to ARCHIVED on a fresh scratch project (design D-39)

Round 4 (`proof/run-real-5.md`) stopped at the train's pull request: the guard refused the train
session's `gh pr create` because two change folders (`item-g`, `item-k`, leftovers of rounds 2 and 3)
were active on `main` (defect 18). Round 5 runs after tasks 7.23 to 7.25, on the packs built from the
branch's head at that point (section 1 again: clone it fresh and record `git -C "$HOME/hc-run/devkit"
rev-parse HEAD`; the installed cache equals the clone), in a **new** scratch project, so no leftover
of an earlier round is on its base:

1. Section 0 again (the `delete_repo` scope), then section 2 with the repository
   `chacal88/hc-scratch-5` and the folder `$HOME/hc-run/hc-scratch-5` in place of `hc-scratch` (its
   `gh repo create`, the five plugin commands, the logger and `.claude/settings.local.json`, the
   setup with the devkit schema), and the delivery settings of section 6b (`model: trunk-auto`, the
   train as a script file, `ship: merge`), but not yet the ruleset that requires the check on `main`
   (step 2 applies it). The session that carries out the `install-task` action is opened in
   `$HOME/hc-run/hc-scratch-5`, or moved there with the app's directory tool before the action: a
   scheduled task runs in the folder of the session that creates it, and a firing in another folder
   passes the tick hook silently (round 5, `proof/run-real-6.md`; follow-up line
   `tick-firing-in-another-folder`). Check: the first firing writes its `prompt` line to the
   scratch's own `$HOME/hc-run/log/hook.jsonl`; no line there five minutes after the task is created
   means the task runs elsewhere: delete it and create it again from a session in the scratch folder.
2. The two active changes D-39 is about, on purpose and before the line: one setup commit, on a
   branch named `setup-5` (it names neither seed), that adds `openspec/changes/seed-a/` and `openspec/changes/seed-b/` (each a `.openspec.yaml` with
   `schema: devkit-lite` and a one-line `proposal.md`; neither is a roadmap item) and the line
   `- [ ] item-m` written as round 4 wrote it (one phase, the gate `sh scripts/gate-m.sh`). Type
   `gh pr create` for that branch first: the guard refuses it with `several active OpenSpec changes (seed-a,
   seed-b)` (D-39 rule 4, the follow-up line); copy that refusal into
   `proof/run-real-6/setup-pr-refusal.txt`. Then push the setup commit straight to `main`
   (`git push origin setup-5:main`) and only after it apply the ruleset that requires
   `devkit-reviews` (`github-setup.mjs --apply ruleset`, with the throwaway pull request of round 2
   when the check has not reported yet, opened with `gh api` since the guard refuses its
   `gh pr create` too): a pull request of the seeds fails `devkit-reviews` ("this PR
   delivers no change: seed-a, seed-b hold only a plan", the check's rule for plan-only changes,
   `proof/run-real-6/setup-pr-check-failure.txt`), so with the ruleset on it cannot merge, and round 5
   had to switch the ruleset off for a minute. `git ls-tree --name-only origin/main
   openspec/changes/` lists `archive`, `seed-a` and `seed-b`, and the ruleset is on. This is the
   setup, before the run starts.
3. The rule of round 4 holds from the push of that commit and the ruleset on: **no hand step** (no merge, no
   loop verb, no edit of the run file, no write of a change file by the coordinator); a hand step
   taken anyway is the finding: record it with its time and stop. The owner's own gates (the retro's
   answers in the typed session) are not hand steps.

Record, each copied into `proof/run-real-6.md` (data in `proof/run-real-6/`), every bullet of
section 6b, and first of all:
- the train's pull request opened by the train's tick session with `seed-a` and `seed-b` active on
  `main`: the transcript line of the `gh pr create --base main --head train/<n> ...` call exactly as
  `open-train-pr` gave it and its result (the pull request's URL, no `devkit guard:` line), the run
  file's `train.claim.session` at that moment, and the session id of that transcript (the two equal).
  A refusal there is defect 18 again: copy it and stop;
- then section 6b's readings in its order: the `merge-train` step after GitHub reads the pull
  request `CLEAN`, the three equal shas, the merge commit's body on `main`, `train-end` with its
  kind and `train.claim` null; the retro's `retro.md` written by the tick's session (defect 16) and
  the owner's answers; the archive pull request and `helper-next` answering `archived`;
  `tick-refusals.jsonl` (defect 17).

Then, after `item-m` is archived, section 6b's idle-claim proof on a second scratch train, with two
typed checks of D-39 in the owner's typed session (no tick's session, and it never held the train;
the head `train/99` names no branch, so a command the guard wrongly let through would only fail in
`gh`, creating nothing):
- while the killed tick's train claim is still live (before the next tick takes it over), type
  `gh pr create --base main --head train/99 --title x --body x`: the guard refuses it with D-39's
  words, `the pull request of train/99 is opened only by the tick's session that holds the train's
  live claim; this session does not hold it` (rule 3);
- once that train has ended and `train.claim` is null, type the same command: the guard refuses it
  with `several active OpenSpec changes (seed-a, seed-b)` (rule 4, today's rule outside a conducted
  train).
Copy both refusals and the run file's `train` field beside each into
`proof/run-real-6/typed-train-pr-refusals.txt`.

## 7. Task 6.5: `proof/run-5.md`

In the scratch folder, with `DEVKIT_STATE_DIR` set as above and the run's defaults (2 gates, 4 files):
- two helpers' gates and a third `test-run --kind gate` started at once: the third waits;
- a change's whole suite, then a train's started while it runs: the train's waits for it and for the
  gates in flight; a second change's suite and a new gate started after the train asked wait for the
  train's end;
- the `suite:` lines read `concurrency 4`;
- a briefed stage agent's transcript runs its gate through `test-run`;
- one `test-run` killed with `SIGKILL`: the next one takes its slot (its read drops the dead pid; the
  ledger keeps the dead entry until then).

The ledger at each step and `uptime` beside each run (AC-22).

## 8. After

The owner deletes the scheduled task with one click. Delete the scratch repository
(`gh repo delete chacal88/hc-scratch --yes`, and `gh repo delete chacal88/hc-scratch-5 --yes` after
round 5) and `$HOME/hc-run`, after checking that this run created them.
