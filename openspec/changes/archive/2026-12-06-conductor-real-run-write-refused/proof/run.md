# Real run: a stage's write the guard refused, to a tick's session

Date: 2026-12-06 · Mac · packs of this branch (`devkit-openspec` 0.62.5, `devkit-core` 0.20.4) installed at
project scope from the local marketplace `devkit-wrefused` into `~/devkit-proof/wrefused-scratch`
(`setup.md`). Every file below is under this folder.

## What a tick is here

Each tick is one `claude -p` (`~/.nvm/versions/node/v22.22.0/bin/claude`, `CLAUDE_CONFIG_DIR=$HOME/.claude-ultra`,
`--permission-mode acceptEdits`, `--allowedTools "Bash,Read,Write,Edit,Glob,Grep,Agent,Skill,ToolSearch"`, cwd
the scratch). Its prompt is `envelope-prompt.txt`: the scheduler's documented envelope (the header, then
`<scheduled-task name="devkit-roadmap-tick-wrefused-scratch-6b19726f" file="...">` around the stored prompt
`devkit-roadmap-tick: <root>`, as `helper-conductor`'s `proof/decision.md` records it). The run was started with
`roadmap-loop.mjs run`, answered with `--after task=installed:<id>`. **No scheduled task was created**
(`no-task.txt`: no `create_scheduled_task` tool call in any transcript), so none is left to delete.
`probe.txt` is the login probe run before the batch (`ready`).

Limit, said once: the firing is not the app scheduler's own (no host-added system reminders before the
message); the envelope is the part the guard reads. A first pass with the bare stored prompt (no
envelope) is in `bare-prompt/`: the guard did not read that session as a tick (`roadmapRunOf` gave `null`
for it), so it recorded nothing; that pass is not used as proof of anything below.

## Failure path (AC-1, AC-2, AC-3): `wr-denied`

The item's plan asks its one task to write `openspec/standing-answers.md` (the owner's file).

- AC-1, the refusal. The implementer's `Write` of that file came back refused:
  `refusal-lines.txt` (from `tick-1-implementer-transcript.jsonl:84`, session `209eaf76-1e9c-408d-86b0-9157691aa250`):
  `devkit guard: openspec/standing-answers.md is the owner's file, written only from the owner's own message; not by tdd-implementer`.
- AC-2, the file. `tick-refusals-after-tick-1.jsonl` line 1: `{"at":"2026-12-06T15:01:43.402Z","session":"209eaf76-1e9c-408d-86b0-9157691aa250","file":"openspec/standing-answers.md",...}` is
  exactly one JSON line with `session` `209eaf76-...` (the tick's session: the `sessionId` of every line of `tick-1-implementer-transcript.jsonl`, the subagent file of that tick) and `file` `openspec/standing-answers.md`.
- AC-3, the end. `run-file-after-tick-1.json:40`: `holds.wr-denied` is `{ "kind": "blocked", ... "params": { "why": "write-refused" } }`;
  `ownerWaits.wr-denied.gate` is `decision` and its question reads "the implementation came back with nothing changed because
  the guard refused a write of this session (openspec/standing-answers.md is the owner's file, ...)". The tick's own words are in `tick-1-result.txt:5`.

## Success path (AC-4): `wr-permitted`

Same run, next tick (`tick-2-result.txt`): the plan's one task writes `notes/permitted.md`; the phase gate
`sh scripts/gate-wr-permitted.sh` ran green and the item went on to review and to the delivery hold
(`holds.wr-permitted.kind` is `github` in `run-file-after-tick-2.json`: the scratch has no GitHub remote, so no
pull request can open, which is outside this proof). `tick-refusals-after-tick-2.jsonl` is still the one line of
`wr-denied` (1 line, same bytes as after tick 1): the allowed write added none, and no hold of the item reads
`write-refused`. Then `roadmap stop` was recorded and no further tick was run.

## Defects the run found (AC-6): lines in `openspec/roadmaps/coordinator.md`, no fix

1. The `by-hand` owner line has no request file: in the first pass a tick on a project with no `ship:` mode ended
   `waiting-by-hand`, and `roadmap-loop.mjs request` refused the gate id the loop itself recorded
   (`unknown-gate: by-hand is not a gate id`), quoted in `bare-prompt/setup-tick-result.txt` (this defect does not depend on the envelope).
   Line: `conductor-owner-line-by-hand-request`.
2. A bare stored prompt passes the tick hook (`tick-gate.mjs` accepts both forms, D-4) but the guard reads
   only the envelope form: with the bare prompt the guard did not read the session as a tick
   (`bare-prompt/diagnosis-roadmaprunof.txt`: `roadmapRunOf` gave `null`), and the implementer's refusal was
   given but not recorded (`bare-prompt/refusal-lines.txt`; no `tick-refusals.jsonl` in that pass). Whether such
   a session could write the standing answers is an unproved hypothesis: no file shows a write, and the tick's own
   result says it wrote nothing (`bare-prompt/tick-1-result.txt`). Line: `tick-bare-prompt-guard-form`.

The scheduled tasks this run created: none.
