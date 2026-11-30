# Task 6.1 proof: the first real scheduled run (AC-2, AC-3, AC-4, AC-6, AC-7, AC-9, AC-11, AC-15)

Run on the owner's Mac, 2026-11-29 08:00 to 10:25 (-03), by the proof session of round 2 (`hc-proof-2`),
in the scratch project `chacal88/hc-scratch` (`$HOME/hc-run/hc-scratch`), packs `devkit-openspec` 0.54.0 and
`devkit-core` 0.18.6 of branch `helper-conductor`. Raw data: `run-real-2/` (hook log, run files, tick prompts).

## What this proves and does not prove (said once, read it first)

**The loop was started by a script call, not by a slash command the owner typed.** The session that ran it was
opened by the coordinator; a typed `/devkit roadmap 1` could not be sent by it. It ran the call the typed command
makes, `roadmap-loop.mjs run ... --session hc-script-session-1`, with the pack settings of the skill's call
(`--lang pt-BR --load-limit 80 --machines '[]' --test-gates 2 --test-concurrency 4`), by hand
(`run-real-2/` shows its output), and carried out its `install-task` action itself with
`mcp__scheduled-tasks__create_scheduled_task`, the input as printed. The `run` call is the same code the typed
command calls, so the run file, the task and every tick are real. What a typed command adds and was **not**
exercised: the skill's own text driving the typed session (its `owner-watch` background call, the owner's lines
shown and asked there with `AskUserQuestion`, `@run` said once in the typed session), and the task's permission
mode: the app said "This session's permission mode was not saved with this task" because the turn was not typed
by the owner; the firings nevertheless ran with `permission_mode: bypassPermissions` (every line of
`run-real-2/prompt-ticks.jsonl`). No pause for a tool approval was seen in any of the 28 firings.

Every answer of the owner's gates in this run (grill answers, a decision, the merge of two pull requests of the
scratch repository) was given by the proof session as the coordinator's stand-in, never by the owner: through
`openspec/standing-answers.md` (`run-real-2/standing-answers-final.md`), the `answer` verb and `gh pr merge`
in the scratch repository only. They prove the loop's mechanics, not an owner's answer.

## AC-2: one task

`list_scheduled_tasks` before: no roadmap task. After the `install-task` action was carried out and the same `run`
call repeated with `--after task=installed:devkit-roadmap-tick-hc-scratch-8136f0e9`: one task
`devkit-roadmap-tick-hc-scratch-8136f0e9`, `*/5 * * * *` (accepted), `enabled: true`. The call repeated twice more
(no `--after`, then `--after task=exists:<id>`) printed `"actions": []` each time: no second `install-task`;
`list_scheduled_tasks` still listed one roadmap task (`run-real-2/run-call-2.txt`, `-3.txt`, `-4.txt`,
`run-file-after-1.json`, `run-file-after-2.json`). **Proven for the script call.** (The typed command twice: not
exercised.)

## AC-3: blocked empty firings

While a claim was live and the run had one place, firings were blocked by the prompt hook with no model call:
`hook.jsonl` lines `decision: block, why: helpers-full` at 11:21:42Z, 11:26:42Z, 11:31:43Z (claim on `a`, declared
`cannot-open`, see the defect below), and later at 12:02Z, 12:26Z, 12:41Z, 12:46Z. `list_task_runs` for the first
(`local_69d8f45d`): status `succeeded`, started 11:21:41.011Z, last activity 11:21:42.398Z (1.4 s);
`list_events`: "done (success), 0 turns", no assistant message. Tokens the app shows for a blocked run: not read
(`get_usage` reports only the calling session). **AC-3 proven: three blocked firings with a live claim, 0 turns each.**

## The passing firings, the note and the pack settings (AC-3, settings)

The first firing (11:06:42Z) passed with `allow ready`. The model of the tick sessions: `claude-fable-5-2`
(message usage of session `b90a89ad`: 40 model calls, 14 162 output tokens, 4.3 M cache-read tokens for one firing
that drove `item-a` from the grill to a waiting gate). **Pack settings: first two firings, the note carried no
flags** (`devkit tick note: ... tick --session <id>` with no `--lang`, `--load-limit`, `--machines`): the
`CLAUDE_PLUGIN_OPTION_*` values did not reach the hook with the project-scope plugin and no user config set. The tick
then read the default load limit 80 and `helper-next` held `a` with `why=load` ("the processor is at 117%");
the claim was released (`run-real-2/firing1-summary.txt`). From the third firing the note carried
`--lang pt-BR --load-limit 400 --machines '[]'`, because the proof session had put
`CLAUDE_PLUGIN_OPTION_LANGUAGE/LOAD_LIMIT/MACHINES` in the project's `.claude/settings.local.json` `env`. So the settings reach the
hook when they are in the environment of the hook, and a project-scope install did not put them there by itself: **a finding,
not a stop case** (the note itself was there).

## Payload form (decides D-4's regex commit)

Every firing's `UserPromptSubmit` payload carried the **envelope** form: `prompt` =
`<scheduled-task name="devkit-roadmap-tick-hc-scratch-8136f0e9" file="/Users/kauesantos/.claude/scheduled-tasks/.../SKILL.md">\nThis is an automated run of a scheduled task. ...\n\ndevkit-roadmap-tick: <root>\n<two-line prompt></scheduled-task>`
(28 lines in `run-real-2/prompt-ticks.jsonl`). **The bare form was never seen**; the envelope form's process case stays,
the bare one can go (the regex commit of 6.1 is the conducting session's).

## The drive: AC-4, AC-6, AC-11

- One claim per tick, never two live: every snapshot of the run file (`run-real-2/run-file-*.json`) had at most one entry in `claims`.
  Place count 1 (`devkit-roadmap: 1`).
- Each stage handed to a role agent of the change's script: `hook.jsonl` `agent` lines: `codebase-researcher`,
  `requirements-triage`, `change-planner`, `adr-author`, `plan-readiness-reviewer`, `tdd-implementer`,
  `pr-verifier`, `commit-and-pr`, `code-quality-reviewer`, `test-coverage-reviewer`. The agent lines carry `why: no-run` (below).
  The stage model `sonnet` in the `change-loop.mjs next` output for `item-a`'s evidence step (read by the proof session, not by the tick), against the tick's own `claude-fable-5-2`:
  one level below for that stage; the other stages' models were not each read.
- No question box: no tick session called `AskUserQuestion` (the owner's questions came out as `owner-wait` lines, `run-real-2/`
  run files `ownerWaits`), and the transcripts of the ticks show none.
- `a`'s review round: `item-a-review.md` first lines: `Path: workflow` (the Workflow tool), two reviewers, PASS round 1/2. **Proven.**

## Defect 1 (real): the lock hooks never see the run in a tick's session

Every `stop`, `agent` and `subagent-stop` line of `hook.jsonl` in a tick's session (all 28 firings, 120+ lines) is
`decision: allow, why: no-run, change: null`, including while the session's claim was live. So the tick's stop was
**never refused** (the "stop line refusing the tick's stop once" of 6.1 is **not observed**) and no stage agent's hand-off
or `subagent-stop` was judged. Cause read in the code: `guard.mjs` `tickRootOf` (the scan behind `runOf`/`roadmapRunOf`) accepts a
scheduled first message only when a line `[SCHEDULED TASK - AUTOMATED FIRING OF A CONFIGURED PROMPT]` comes before the
`<scheduled-task name="devkit-roadmap-tick-...">` tag; the real first user message of a firing, read from a tick session's transcript,
**starts with the tag and has no such header** (`prompt-ticks.jsonl`, and the transcript's first `user` line). So `runOf` returns
null and the locks let everything through. The prompt hook (`tick-gate.mjs`) does not use that header and works. Suggested fix: accept the envelope
with or without the header line in `tickRootOf` (and add a process case with the real first message).

## Defect 2 (real, small): a roadmap id the loop accepts but `open` refuses

`a`, `b`, `c` as roadmap ids: the first claim on `a` ended `declared blocked cannot-open` ("`a não serve como nome de change: use letras`
`minúsculas, números e hífens`", reply key `name-invalid`), and the claim stayed live, blocking every later firing with `helpers-full`
(the three AC-3 blocks above). The recipe's ids are therefore invalid; the scratch roadmap was renamed `item-a`, `item-b`, `item-c`.
`isChangeId` (`guard.mjs`) accepts one letter, the OpenSpec name check does not. The run's `helper-release --change a` cleared the claim.

## AC-7: `a`'s plan approval: NOT PROVEN

The scratch project's `openspec/config.yaml` says `schema: devkit-lite`, and the tick's sessions chose the short script
(`devkit-lite`) for `item-a` and `item-c` (`.openspec.yaml`): no readiness gate, no plan approval, no `approval.md`. `item-a` went
planner, implementer, verifier, review, pull request, merge gate, archive. The plan-approval line exists only for the full script;
`item-b` (roadmap text asking for it) took it, and its gate came out as an owner line with no answer (`ownerWaits["item-b"].gate = approval`,
`run-real-2/` snapshots), which only the owner may answer: not answered by the proof session. So AC-7 has the line, not the answer.

## AC-9: `/devkit roadmap stop` (script call): proven for the file and the firing

`run ... roadmap stop --after task=exists:<id>` printed `end.why: stopped` and the reply naming the task to delete; the run file then has
`ended: {why: "stopped", at: 2026-11-29T13:17:49Z, task: <id>}` (`run-real-2/run-file-after-stop.json`). The next firing (13:21:42Z) was
`decision: block, why: no-task`, 1.4 s, 0 turns (`list_task_runs` `local_bf86bc3d`). The task stayed listed (deleted by this session afterwards,
at the end, because the coordinator asked for it). The `@run` line said once in the typed session: **not exercised** (no typed session).

## Not observed in this run

- A `stop` line refusing the tick's stop once (Defect 1).
- Each drive turn ending after a background hand-off and woken by its notice: the tick sessions did hand off and returned (the `agent` /
  `subagent-stop` pairs in `hook.jsonl`), but the turn-by-turn shape was not read from the transcripts.
- A second run starting while one is in flight: not tried (the longest drive, 12:21 to 12:29Z, overlapped no firing; the 12:26Z firing was blocked
  `helpers-full` while it ran).
