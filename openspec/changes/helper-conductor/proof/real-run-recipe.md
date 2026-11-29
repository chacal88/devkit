# Real run recipe: tasks 6.1 to 6.5, on the owner's Mac

Written by the conducting session on `avel` for the coordinator, who runs it on the Mac (scheduled
tasks run only there). Branch `helper-conductor`: packs `devkit-openspec` 0.54.0 and `devkit-core`
0.18.6 as built on it. Results go to the files named below under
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

Pack settings: language `pt-BR`, load limit `80`, machines `[]` (changed at 6.4), test gates `2`,
test concurrency `4`. Check: `claude plugin list` in the folder shows `devkit-openspec@devkit-hc`
0.54.0 enabled and `devkit-openspec@devkit` disabled.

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
(devkit schema). Then write `openspec/roadmap.md`, commit and push it:

```markdown
# Roadmap

## Round 1: conductor real run
- [ ] a
- [ ] b (after: a)
- [ ] c
```

Small items the grill settles quickly, for example: `a` adds `src/greet.mjs` exporting
`greet(name)` and a `README.md` line; `b` adds a `--shout` flag to it; `c` adds a second `README.md`
line (so `a` and `c` share `README.md` for 6.3's sibling line).

The run file is `.git/devkit/roadmap-run.json` in the scratch project; the hook log is
`$HOME/hc-run/log/hook.jsonl`; the raw payloads are `$HOME/hc-run/log/prompt.jsonl`.

## 3. Task 6.1: `proof/run-1.md`, and `proof/p5-empty-tick.md` under "Scheduled firing"

1. Type `/devkit roadmap 1`, then `/devkit roadmap 1` again: one task in `list_scheduled_tasks`
   (AC-2). Copy the run file after each.
2. Three firings with nothing ready (while `a`'s claim is live): per firing the `hook.jsonl` line
   (`decision: block`), the run from `list_task_runs`, whether its session has any assistant message,
   and the tokens the app shows (AC-3).
3. One passing firing: its `allow` line, tokens, model, the `devkit tick note:` the session quotes,
   and the pack settings the note's flags carry (`--lang`, `--load-limit`, `--machines`; a missing
   one is recorded, not a stop).
4. The tick's own session driving `a`: one claim per tick and never two live (AC-4, AC-11); each
   stage handed one level below the tick's model; no question box and no `AskUserQuestion` (AC-6);
   a `stop` line in `hook.jsonl` refusing the tick's stop once while its claim had no wait; each
   drive turn ended after a background hand-off and woken by its notice; `a`'s review round as the
   Workflow (`review.md` path line `workflow`).
5. `a`'s plan approval: one line shown in the typed session and answered there (AC-7).
6. `/devkit roadmap stop`: `ended` in the run file, the next firing `block` with no model call, the
   `@run` line said once in the typed session, the task still listed until the owner deletes it with
   one click (AC-9).
7. For "Scheduled firing": `update_scheduled_task` with `cronExpression: "*/5 * * * *"` accepted or
   refused (and the shortest interval accepted); whether a second run starts while one is in flight;
   `ToolSearch` `select:PushNotification`, else the query `notification` (the tool's name or none);
   any pause for a tool approval; the `prompt` field inside each `prompt.jsonl` line's `raw` (the
   `<scheduled-task name=...>` envelope or the bare prompt, first 300 characters). Say which payload
   form was seen: it decides D-4's regex commit.

Stop case (D-1, sends the plan back before 6.2): a scheduled firing does not pass through
`UserPromptSubmit`, a blocked firing costs a model call as the app counts it, or the note does not
reach the task's session. Report it at once if seen.

## 4. Task 6.2: `proof/run-2.md`

Before `b` starts, add `"DEVKIT_CLAIM_STALE_MS": "120000"` to the `env` of
`.claude/settings.local.json`. While `b`'s tick run is mid-stage, stop that run in the app (or kill
its session's process). Record: the claim's old heartbeat in the run file, the partial stage file
left, the next tick's prompt hook passing on the stale claim, the takeover, the stage handed again
from the files, the re-handed stage agent's `subagent-stop` line in `hook.jsonl`, and a five-minute
tick sweeping the run (AC-5, AC-15).

## 5. Task 6.3: `proof/run-3.md`

Commit `openspec/standing-answers.md` delegating the plan approval before `c` reaches it. Copy `c`'s
`approval.md` (the quoted line, its summary within 12 lines, its words within 200 characters), the
sibling line `a` and `c` share (`README.md`), and one grill question answered through a request file,
with its answer (AC-8, AC-14, AC-16, AC-17).

## 6. Task 6.4: `proof/run-4.md`

Needs, in the scratch repository: a required check on `main` (a ruleset requiring one workflow's
check), `ship: merge` in `openspec/config.yaml`, and `delivery.live` naming one command. Record:
- a boarded change dispatched by the next tick (AC-18);
- the run's archive pull request (`openspec/` files only) merged on its checks with no train, after
  the drive's `live-check` step ran `delivery.live` and wrote `liveChecked[<id>].head` in the run
  file; copy both (AC-22);
- a parked branch reused and an already-delivered item skipped (AC-19);
- a planner escalation answered and re-handed (AC-20);
- the machine split (AC-21): machines set to
  `[{"host":"avel","folder":"<the scratch clone's path on avel>","places":1}]`; every item opens on
  the Mac and its branch is on `origin` after `open`; a branch pushed with a claim naming `avel` is
  held `elsewhere` and not driven; once that claim is released on `origin`, the Mac's tick claims it
  and adds its worktree from `origin/<id>`.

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
(`gh repo delete chacal88/hc-scratch --yes`) and `$HOME/hc-run`, after checking that this run
created them.
