# Proof 3.5 (e): one real tick's session

Redo for the file split: the earlier version read the map in the run file; this one records it in the overlaps file beside the run file and shows the run file with no `overlaps` key.

Result: PASS on the claims of the task line, on the third attempt of the same real run; the first two attempts are kept below, not softened (one never reached the overlap check because the fixture made the precheck answer "delivered", one reached the precheck's "not delivered" and then skipped the overlap check altogether). Four notes at the end.

Scratch project: /private/tmp/ovl-redo-tick (fresh git repo, made by /private/tmp/ovl-redo-tools/setup-tick.mjs: `openspec/config.yaml` `schema: devkit`, the pack's schemas copied under `openspec/schemas`, a roadmap with alpha, bravo, charlie, a run file made by `emptyRun()` with `places: 1`, a tick task and queue alpha, bravo, charlie; each change has `.openspec.yaml`, a passed `requirements.md` and `decisions.md` header and a `tasks.md`: alpha edits `plugins/x/f.mjs#go`, bravo edits `plugins/x/f.mjs#go` and `docs/bravo.md`, charlie edits `docs/charlie.md`; `plugins/x/f.mjs` holds only `other()`, so `go` is not delivered). Run file before the tick: 624 bytes, no `overlaps` key, no overlaps file. Raw files: /private/tmp/ovl-redo-out/.

Login probe first (one short run, see (b)): it printed `ready`.

## The command

The prompt is the scheduler's envelope (prompt-e.txt): its first message holds `<scheduled-task name="devkit-roadmap-tick-ovl-redo-tick-ec74e5fb" ...>` and, inside it, `devkit-roadmap-tick: /private/tmp/ovl-redo-tick` and the stored prompt, which is what makes the hooks read the session as a tick of the run.

$ cd /private/tmp/ovl-redo-tick && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra DEVKIT_HOOK_LOG=/private/tmp/ovl-redo-out/hooks.log CLAUDE_PLUGIN_OPTION_LANGUAGE=en CLAUDE_PLUGIN_OPTION_LOAD_LIMIT=80 ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-redo-out/prompt-e.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/core --model sonnet --max-turns 25 --permission-mode bypassPermissions --disallowedTools "Agent(devkit-core:change-planner)" --output-format stream-json --verbose > /private/tmp/ovl-redo-out/run-e.jsonl   (exit 0; session f014e4e4-e7e5-433c-9677-b87323b93ec5; result events: three, one per turn the background tasks woke, all subtype success, is_error false)

Flags that are not the product's: `--plugin-dir .../core` (the precheck's `delivered` check hands `devkit-core:codebase-researcher`, an agent of that pack), `--disallowedTools "Agent(devkit-core:change-planner)"` (so the drive's first stage, an opus planner, does not run; cost), `--max-turns 25`.

## What the session did, in order (its own calls, from run-e.jsonl)

1. `roadmap-loop.mjs tick --session f014e4e4-... --lang en --load-limit 80` printed `{"version":1,"claim":{"change":"alpha","root":"/private/tmp/ovl-redo-tick"}}`: the claim of alpha.
2. Two Reads of the pack's skills/devkit/SKILL.md.
3. `roadmap-loop.mjs precheck --change alpha` printed `{"version":1,"change":"alpha","check":"delivered"}` (its first call, with an `--session` option precheck does not take, exited 3 `unknown option --session`).
4. The session's own look at the roadmap and alpha's files, then the researcher hand-off: the first Agent call (`devkit-core:codebase-researcher`, a prompt without the brief's first line) was refused by the guard (`no-brief`); after a detour of Bash searches for the guard, the second, with the brief naming alpha, was allowed (`precheck`) and answered `not-delivered` (go does not exist in f.mjs).
5. `roadmap-loop.mjs overlaps --change alpha --lang en --load-limit 80` printed one group: `key alpha+bravo`, members [alpha, bravo], shared functions [plugins/x/f.mjs#go], `mediate: true`, `why: "new"`, `moved: []`, `prior: null`, `removed: []`.
6. One Agent call: `subagent_type: devkit-openspec:overlap-mediator`, `model: haiku`, `run_in_background: true`, prompt = `Change alpha (devkit script), stage overlap: mediate group alpha+bravo.` and the group JSON. The session ended its turn to wait.
7. The mediator's completion notice (task a037ff9bc5c0ba47a, summary = its reply, verbatim):

```
## Overlap map

`plugins/x/f.mjs#go`: alpha, bravo

## Landing order

alpha: owns the shared function; bravo integrates with it.

bravo: builds on alpha; adds documentation.

## Shared helper

none

## What moved

nothing: first map

Outcome: mediated
```

   The mediator's own transcript (/private/tmp/claude-501/-private-tmp-ovl-redo-tick/f014e4e4-e7e5-433c-9677-b87323b93ec5/tasks/a037ff9bc5c0ba47a.output): model claude-haiku-4-5-20251001, first user line `Change alpha (devkit script), stage overlap: mediate group alpha+bravo.`, 16 tool calls: Read 9, Glob 7; no Write, Edit or Bash call.
8. The session wrote the reply to a file with Write (its own scratchpad file) and ran `roadmap-loop.mjs overlap-record --change alpha --group alpha+bravo --file <that file> --lang en --load-limit 80`. The first file lacked the `Outcome: mediated` line (the session left it out when copying), so the record exited 3:
   `{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. ..."}`, `exit code 3`. The session wrote the file again with the line and the second `overlap-record` printed `{"version":1,"change":"alpha","group":"alpha+bravo","recorded":true}`.
9. `roadmap-loop.mjs helper-next --change alpha --session f014e4e4-... --lang en --load-limit 80` printed the drive's next action: `"kind":"agent","stage":"proposal","role":"change-planner","agent":"devkit-core:change-planner","model":"opus"` with its brief.
10. The planner hand-off (Agent `devkit-core:change-planner`): the hook allowed it as `script-role`, the CLI flag of this proof denied it (`Agent type 'devkit-core:change-planner' has been denied by permission rule 'Agent(devkit-core:change-planner)' from cliArg.`), and the session ended its turn.

## The hooks' log (DEVKIT_HOOK_LOG), verbatim

```
{"at":"2026-12-06T15:42:08.638Z","mode":"prompt","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","change":null,"decision":"allow","why":"ready"}
{"at":"2026-12-06T15:42:43.909Z","mode":"agent","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":"devkit-core:codebase-researcher","change":null,"decision":"refuse","why":"no-brief"}
{"at":"2026-12-06T15:47:36.937Z","mode":"agent","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":"devkit-core:codebase-researcher","change":"alpha","decision":"allow","why":"precheck"}
{"at":"2026-12-06T15:47:43.138Z","mode":"stop","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":null,"change":"alpha","decision":"allow","why":"background-task"}
{"at":"2026-12-06T15:47:49.436Z","mode":"subagent-stop","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":"devkit-core:codebase-researcher","change":"alpha","decision":"allow","why":"no-stage-file"}
{"at":"2026-12-06T15:48:07.537Z","mode":"agent","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"mediator"}
{"at":"2026-12-06T15:48:09.952Z","mode":"stop","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":null,"change":"alpha","decision":"allow","why":"background-task"}
{"at":"2026-12-06T15:48:33.334Z","mode":"subagent-stop","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"no-stage-file"}
{"at":"2026-12-06T15:49:06.287Z","mode":"agent","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":"devkit-core:change-planner","change":"alpha","decision":"allow","why":"script-role"}
{"at":"2026-12-06T15:49:22.961Z","mode":"stop","session":"f014e4e4-e7e5-433c-9677-b87323b93ec5","agentType":null,"change":"alpha","decision":"allow","why":"background-task"}
```

Claims:

- The hand-off allowed `mediator`: the line `"mode":"agent","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"mediator"` (15:48:07).
- The session's stop was not blocked after it: the next line, `"mode":"stop",...,"change":"alpha","decision":"allow","why":"background-task"` (15:48:09); no `refuse` line exists in the whole log.
- The mediator's own stop was not blocked: `"mode":"subagent-stop","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"no-stage-file"` (15:48:33).
- The same log shows the researcher of the precheck refused `no-brief` once and then allowed `precheck`, and the planner allowed as `script-role`; the locks were live (change `alpha` from the claim).

## The two files after the tick

$ node show.mjs /private/tmp/ovl-redo-tick
listing of /private/tmp/ovl-redo-tick/.git/devkit : ["roadmap-overlaps.json","roadmap-run.json"]
run file JSON keys (26): version, session, places, stopping, asking, inflight, declared, announced, starting, held, holding, placed, updatedAt, occupied, queued, anyway, waits, task, ended, queue, claims, holds, ownerWaits, train, capacity, liveChecked
run file has an `overlaps` key: false
runFiles(cwd): [{"name":"default","file":"<project>/.git/devkit/roadmap-run.json"}]
runFiles lists the overlaps file as a run: false
overlaps file top-level keys: version, overlaps, updatedAt
overlaps file content:
{
  "version": 1,
  "overlaps": {
    "alpha+bravo": {
      "members": [
        "alpha",
        "bravo"
      ],
      "fingerprints": {
        "alpha": "e681c934a3fb9cb1",
        "bravo": "e681c934a3fb9cb1"
      },
      "map": "## Overlap map\n\n`plugins/x/f.mjs#go`: alpha, bravo\n\n## Landing order\n\nalpha: owns the shared function; bravo integrates with it.\n\nbravo: builds on alpha; adds documentation.\n\n## Shared helper\n\nnone\n\n## What moved\n\nnothing: first map",
      "at": "2026-12-06T15:48:51.164Z"
    }
  },
  "updatedAt": "2026-12-06T15:48:51.165Z"
}

hashes:
  run file      975 bytes, sha256 eb6b87750756b22251455d5d4040ec610ca4e662b920d68977cd125f01cd463c
  overlaps file 581 bytes, sha256 fabbf15d68ccaabf950ba3dae3aa67649eb32fa760326a4dfa3741b8f6bf8b48

Claims: the folder lists `roadmap-overlaps.json` beside `roadmap-run.json`; the run file's 26 JSON keys hold NO `overlaps` key; `runFiles(cwd)` does not list the overlaps file as a run; the entry `alpha+bravo` with the mediator's map (its reply without the outcome line) is in the overlaps file; the run file holds the claim of alpha (session f014e4e4-..., claimed 15:42:12) and the planner's `inflight` entry (the hook allowed that hand-off).

## Attempts of the same run that are not the proof

1. run-e0.jsonl / hooks-e0.log (session 46c58b9a-bd5a-4912-b2aa-eb999fe0884e, the fixture then had `go()` defined in f.mjs): the precheck's researcher answered that the code already delivers alpha, the session ran `skip --change alpha`, so the drive never reached the overlap check (0 `overlaps` calls, 0 mediator hand-offs). The fixture was changed so that `go` does not exist (f.mjs holds `other()` only); nothing in the product changed.
2. run-e1.jsonl / hooks-e1.log (session bc8ac182-fc69-4042-a7d6-b5d98d8f8b2e, the fixed fixture): the precheck answered not-delivered, then the session called `helper-next` and handed the planner (allowed `script-role`, denied by the flag) WITHOUT running `overlaps` and without a mediator hand-off (0 `overlaps` calls, 0 mediator hand-offs; `count.mjs`). The overlap check is an instruction of the skill (skills/devkit/SKILL.md, "after the precheck, before the first helper-next"): no hook forces it, and this sonnet session skipped it once in two tries on the fixed fixture. Attempt 3 (the proof) did run it.

## Notes, not softened

1. In the proof run, the session's first copy of the mediator's reply to a file left out the last line, so `overlap-record` exited 3 and the session redid the file; the product's check held (nothing was written by the failing call), but the session's copying is a place where the line can be lost.
2. The first researcher hand-off of the proof run was refused `no-brief` (the session's prompt lacked the brief's first line); the session then spent about five minutes on Bash searches for the guard's source before retrying with the brief. This is the session's behaviour on a hand-off the guard refused, not the overlap part.
3. The model of the session was sonnet; the mediator ran as haiku (the hand-off's `model`).
4. The planner's real run was not exercised: the drive is stopped at its hand-off by the CLI flag, so "the check after the planner's completion notice" of H-11 is not proved here. The run file still shows the planner's `inflight` entry and the claim of alpha (no `helper-release` was run in this attempt), and the log's last line is the stop allowed as `background-task`.
