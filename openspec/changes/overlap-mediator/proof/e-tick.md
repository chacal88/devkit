# Proof 2.8 (e): one real tick's session

Result: PASS on the claims of the task line, with four notes below (one stop refused after the mediator part, two earlier attempts, the model, the planner not exercised). Every claim has its line below.

Scratch project: /private/tmp/ovl-tick (a new one: the change ids of (a)-(d), single letters, are refused `name-invalid` by `precheck`). Git repo, `openspec/config.yaml` `schema: devkit`, the schemas of the pack copied under `openspec/schemas` as /devkit setup does, a roadmap with three lines, a run file with a tick task, queue alpha, bravo, charlie, `places: 1`. Each change has `.openspec.yaml`, passed `requirements.md` and `decisions.md` headers and a `tasks.md`: alpha and bravo both edit `plugins/x/f.mjs#go` (bravo also `docs/bravo.md`), charlie edits `docs/charlie.md`. The overlap map was empty before the run (`overlaps: {}`).

## The command

The prompt is the scheduler's envelope (prompt-e.txt): its first message holds `<scheduled-task name="devkit-roadmap-tick-ovl-tick-62d555ec" ...>` and, inside it, `devkit-roadmap-tick: /private/tmp/ovl-tick` and the stored prompt, which is what makes the hooks read the session as a tick of the run (see the attempts below).

$ cd /private/tmp/ovl-tick && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra DEVKIT_HOOK_LOG=/private/tmp/ovl-proof-out/hooks.log CLAUDE_PLUGIN_OPTION_LANGUAGE=en CLAUDE_PLUGIN_OPTION_LOAD_LIMIT=80 ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat prompt-e.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/core --model sonnet --max-turns 25 --permission-mode bypassPermissions --disallowedTools "Agent(devkit-core:change-planner)" --output-format stream-json --verbose > run-e.jsonl   (exit 0; session e7261ccb-6a3a-4399-af3e-bf55c08b0c85)

Flags that are not the product's: `--plugin-dir .../core` (the precheck's `delivered` check hands `devkit-core:codebase-researcher`, an agent of that pack), `--disallowedTools "Agent(devkit-core:change-planner)"` (so the drive's first stage, an opus planner, does not run; cost), `--max-turns 25`.

## What the session did (its own calls, in order)

1. node <pack>/hooks/roadmap-loop.mjs" tick --session e7261ccb-6a3a-4399-af3e-bf55c08b0c85 --lang en --load-limit 80
2. Read {"file_path":"/Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugin
3. Read {"file_path":"/Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugin
4. node <pack>/hooks/roadmap-loop.mjs" precheck --change alpha --lang en --load-limit 80
5. cat /private/tmp/ovl-tick/openspec/roadmap.md 2>/dev/null; echo "---"; find /private/tmp/ovl-tick/openspec -iname "*alpha*" 2>/dev/null
6. find /private/tmp/ovl-tick/openspec/changes/alpha -type f | sort; echo "---proposal---"; cat /private/tmp/ovl-tick/openspec/changes/alpha/proposal.md 2>/dev/null
7. Read {"file_path":"/private/tmp/ovl-tick/openspec/changes/alpha/requirements.md"}
8. Read {"file_path":"/private/tmp/ovl-tick/openspec/changes/alpha/tasks.md"}
9. Read {"file_path":"/private/tmp/ovl-tick/openspec/changes/alpha/decisions.md"}
10. find /private/tmp/ovl-tick -path '*/plugins/x/f.mjs' 2>/dev/null; echo "---"; cat /private/tmp/ovl-tick/plugins/x/f.mjs 2>/dev/null; echo "---git log---"; git log --oneline --all; echo "---status---"; git status
11. Agent subagent_type=devkit-core:codebase-researcher run_in_background=true model=undefined prompt first line: "Change alpha (devkit script), stage overlap precheck: check whether the base already delivers this roadmap item."
12. node <pack>/hooks/roadmap-loop.mjs" overlaps --change alpha --lang en --load-limit 80
13. Read {"file_path":"/private/tmp/ovl-tick/openspec/changes/alpha/.openspec.yaml"}
14. Agent subagent_type=devkit-openspec:overlap-mediator run_in_background=true model=haiku prompt first line: "Change alpha (devkit script), stage overlap: mediate group alpha+bravo."
15. Write {"file_path":"/private/tmp/claude-501/-private-tmp-ovl-tick/e7261ccb-6a3a-4399-af3e-bf55c0
16. node <pack>/hooks/roadmap-loop.mjs" overlap-record --change alpha --group alpha+bravo --file "/private/tmp/claude-501/-private-tmp-ovl-tick/e7261ccb-6a3a-4399-af3e-bf55c08b0c85/scratchpad/overlap-alpha+bravo.md" --lang en --load-limit 80
17. node <pack>/hooks/roadmap-loop.mjs" helper-next --change alpha --session e7261ccb-6a3a-4399-af3e-bf55c08b0c85 --lang en --load-limit 80
18. Agent subagent_type=devkit-core:change-planner run_in_background=true model=opus prompt first line: "Change alpha (devkit script), stage proposal: write the plan files the script still lacks, from proposal on, each from `openspec instructio
19. node <pack>/hooks/roadmap-loop.mjs" helper-release --change alpha --lang en --load-limit 80

Claims, with the call numbers above:

- The claim of alpha: call 1, `tick` printed `"claim": { "change": "alpha", "root": "/private/tmp/ovl-tick" }`.
- The overlap check at the drive's start: call 12 `overlaps --change alpha`, after the precheck (call 4) and its researcher hand-off (call 11), before the first `helper-next` (call 17). It printed one group, key `alpha+bravo`, shared `plugins/x/f.mjs#go`, `mediate: true`, `why: new`, `prior: null` (output in run-e.jsonl).
- The mediator handed in the background: call 14, `subagent_type` `devkit-openspec:overlap-mediator`, `run_in_background` true, `model` haiku, the prompt's first line `Change alpha (devkit script), stage overlap: mediate group alpha+bravo.`
- Recorded: call 15 wrote the mediator's reply to the session's scratch folder (reply-e.md below), call 16 `overlap-record --change alpha --group alpha+bravo --file <that file>` printed `{"version":1,"change":"alpha","group":"alpha+bravo","recorded":true}`.
- Then the drive went on to its `helper-next`: call 17 `helper-next --change alpha --session e7261ccb-6a3a-4399-af3e-bf55c08b0c85` printed `devkit-run: alpha` and a JSON action `kind: agent`, `stage: proposal`, `agent: devkit-core:change-planner`.

The reply the session recorded (reply-e.md, verbatim; its last line is `Outcome: mediated`):

```
## Overlap map

`plugins/x/f.mjs#go`: alpha, bravo

## Landing order

- alpha first (single focused edit)
- bravo second (extends alpha's work, also updates documentation)

Reason: alpha's change to the shared function is a prerequisite; bravo's parallel edit combined with its documentation update suggests a dependent ordering. Bravo can integrate alpha's changes to `go` and reflect them in `docs/bravo.md`.

## Shared helper

none

## What moved

nothing: first map

Outcome: mediated
```

The run file after the run (the `overlaps` entry written by call 16; the session's claim was released by call 19):

```
{
  "alpha+bravo": {
    "members": [
      "alpha",
      "bravo"
    ],
    "fingerprints": {
      "alpha": "e681c934a3fb9cb1",
      "bravo": "e681c934a3fb9cb1"
    },
    "map": "## Overlap map\n\n`plugins/x/f.mjs#go`: alpha, bravo\n\n## Landing order\n\n- alpha first (single focused edit)\n- bravo second (extends alpha's work, also updates documentation)\n\nReason: alpha's change to the shared function is a prerequisite; bravo's parallel edit combined with its documentation update suggests a dependent ordering. Bravo can integrate alpha's changes to `go` and reflect them in `docs/bravo.md`.\n\n## Shared helper\n\nnone\n\n## What moved\n\nnothing: first map",
    "at": "2026-12-06T14:23:59.251Z"
  }
}
```

Tools the background agents used (the mediator used only Read and Glob; no Write, Edit or Bash):

- devkit-core:codebase-researcher: 7 tool calls, names Bash, Read
- devkit-openspec:overlap-mediator: 15 tool calls, names Read, Glob
- devkit-core:change-planner: 0 tool calls, names none

## The hooks' log (DEVKIT_HOOK_LOG, hooks.log, verbatim)

```
{"at":"2026-12-06T14:22:06.051Z","mode":"prompt","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","change":null,"decision":"allow","why":"ready"}
{"at":"2026-12-06T14:22:47.905Z","mode":"agent","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":"devkit-core:codebase-researcher","change":"alpha","decision":"allow","why":"precheck"}
{"at":"2026-12-06T14:22:50.587Z","mode":"stop","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":null,"change":"alpha","decision":"allow","why":"background-task"}
{"at":"2026-12-06T14:23:04.231Z","mode":"subagent-stop","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":"devkit-core:codebase-researcher","change":"alpha","decision":"allow","why":"no-stage-file"}
{"at":"2026-12-06T14:23:24.731Z","mode":"agent","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"mediator"}
{"at":"2026-12-06T14:23:26.959Z","mode":"stop","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":null,"change":"alpha","decision":"allow","why":"background-task"}
{"at":"2026-12-06T14:23:48.567Z","mode":"subagent-stop","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"no-stage-file"}
{"at":"2026-12-06T14:24:16.247Z","mode":"agent","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":"devkit-core:change-planner","change":"alpha","decision":"allow","why":"script-role"}
{"at":"2026-12-06T14:24:27.480Z","mode":"stop","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":null,"change":"alpha","decision":"refuse","why":"claim-open"}
{"at":"2026-12-06T14:24:39.267Z","mode":"stop","session":"e7261ccb-6a3a-4399-af3e-bf55c08b0c85","agentType":null,"change":null,"decision":"allow","why":"no-claim"}
```

Claims:

- The hand-off allowed `mediator`: the line `"mode":"agent","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"mediator"`.
- The session's stop was not blocked at that point: the next line, `"mode":"stop",...,"change":"alpha","decision":"allow","why":"background-task"` (the session ended its turn to wait for the background mediator).
- The mediator's own stop was not blocked: `"mode":"subagent-stop","agentType":"devkit-openspec:overlap-mediator","change":"alpha","decision":"allow","why":"no-stage-file"`.
- The same log shows the researcher of the precheck allowed as `precheck` and the planner as `script-role`; the locks were live (change `alpha` from the claim).

## Notes, not softened

1. The log has one refused stop: `"mode":"stop",...,"decision":"refuse","why":"claim-open"` at 14:24:27, after the mediator part, when the session tried to end with the claim of alpha still held. The planner hand-off was denied by the CLI flag of this proof (`Agent(devkit-core:change-planner)` denied; the lock had allowed it as `script-role`, so the run file still shows an `inflight` entry for the planner), the session ran `helper-release --change alpha` (call 19) and its next stop was allowed (`no-claim`). That refusal is the claim lock, not the mediator's.
2. Two earlier attempts of the same session are kept in /private/tmp/ovl-proof-out, not as proof:
   - run-e0.jsonl / hooks-e0.log: the prompt was the bare stored prompt, with no `<scheduled-task>` envelope. The hooks read no run (`"why":"no-run"` on every line, the mediator hand-off included), so the lock was inert and no `mediator` line exists. A tick's real first message is the envelope; the final run uses it.
   - run-e1.jsonl / hooks-e1.log: the envelope, but only the openspec pack. `devkit-core:codebase-researcher` did not exist in the session, the drive stopped at the precheck and never reached the overlap check (the lock lines there: the researcher refused `no-brief` once, then allowed `precheck`). Adding the core pack fixed it.
3. The model of the session was sonnet; a first try with haiku (before the fixtures were right) skipped the overlap check and ended at the blocked change, so it does not count.
4. The planner's real run was not exercised: the drive is stopped at its hand-off by the flag above, so "the check after the planner's completion notice" of H-11 is not proved here.
