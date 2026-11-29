# Task 6.1 proof: the first scheduled run (AC-2, AC-3, AC-4, AC-6, AC-7, AC-9, AC-11, AC-15)

Status: **NOT PROVEN** (needs an owner-typed turn in a session whose folder is the scratch project).
Written by the Mac proof session, 2026-11-29. Nothing below is claimed beyond what was observed.

## What was set up and observed (real)

- Login: `claude -p` works on this Mac only with `CLAUDE_CONFIG_DIR=$HOME/.claude-ultra` (the default
  `~/.claude` login is expired); the real binary `claude` 2.1.227 answered `ok`.
- Packs from this branch installed at project scope in `$HOME/hc-run/hc-scratch` from a clone of
  `origin/helper-conductor` (marketplace renamed `devkit-hc` in the scratch clone only): `claude plugin list`
  shows `devkit-openspec@devkit-hc` 0.54.0 and `devkit-core@devkit-hc` 0.18.6 enabled, the `devkit` ones
  disabled at project scope (they were already disabled; the disable calls said so).
- `/devkit setup` run headless with `claude -p` (stream in the scratch log): wrote `openspec/`, the
  three schemas from 0.54.0, `openspec/config.yaml` (`ship: pr`; tests commands left empty: the repo has
  none; the schema was set to `devkit` by hand afterwards for the plan-approval gate). Committed and
  pushed to `chacal88/hc-scratch` `main` with `openspec/roadmap.md` (items a, b (after: a), c).
- `roadmap-loop.mjs run ... roadmap 1` (typed-command call, session id `hc-typed-session`) printed
  `devkit-roadmap: 1` and an `install-task` action, input verbatim: taskId
  `devkit-roadmap-tick-hc-scratch-8136f0e9`, cron `*/5 * * * *`, prompt
  `devkit-roadmap-tick: <root>` + the two-line stored prompt, `notifyOnCompletion: false`.
- The tick's prompt hook (`tick-gate.mjs`) fed a hand-made `UserPromptSubmit` payload
  (`run-1-tick-payload.json`; the bare stored prompt form) with `a` ready printed the tick note and
  logged `{"mode":"prompt","decision":"allow","why":"ready"}` (`run-1-hook-line.jsonl`). This is the
  hook only, not a scheduled firing.
- `ToolSearch select:PushNotification`: the name `PushNotification` is listed among this session's
  deferred tools, so the tool exists under that name on the Mac's app.

## Why it is not proven

The scheduled-task tools have no folder parameter: a task runs in the folder of the session that
creates it. This proof session works in a devkit worktree, not in `$HOME/hc-run/hc-scratch`, so a task
created here would fire in the wrong project (no scratch hooks, no scratch plugins) and would prove
nothing. Starting a session in the scratch folder was refused (`start_session` needs a turn the owner
typed). The run file therefore records the task id as `installed` without the task existing in the
app (`run-1-run-file.json`, `task.id`); that stub is what `run-5.md` relies on, said there.

## Steps the owner must type (exact)

1. In the desktop app, open a new session with the folder `$HOME/hc-run/hc-scratch` (the
   scratch project is ready: packs, setup, roadmap committed). Before it, run
   `claude plugin marketplace add` is NOT needed: the project's `.claude/settings.json` declares
   `devkit-hc`; accept the trust prompt for the plugins.
2. Delete the stub record first: in that folder run `rm .git/devkit/roadmap-run.json` (it names a task that
   does not exist), then type `/devkit roadmap 1`, and again `/devkit roadmap 1`
   (AC-2: one task in `list_scheduled_tasks`).
3. Let three firings pass with `a`'s claim live; then follow `real-run-recipe.md` section 3, items 2 to 7.
   The raw payload logger writes `$HOME/hc-run/log/prompt.jsonl`, the hook log
   `$HOME/hc-run/log/hook.jsonl` (both already wired by `.claude/settings.local.json`).
4. Tasks 6.2 to 6.4 need that same drive (see their files).
5. Afterwards: delete the scheduled task with one click, `gh repo delete chacal88/hc-scratch --yes`
   (needs `gh auth refresh -s delete_repo` by the owner) and `rm -rf $HOME/hc-run`.
