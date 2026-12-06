# Proof 2.8 (d): the failure path

Result: PASS. The real run on a cut-short group JSON answered `Outcome: failure`; `overlap-record` of that reply exits 3 and the run file is byte-equal; `roadmapSubagentStopDecision` on that agent's stop input allows it (`no-stage-file`).

Scratch project: /private/tmp/ovl-proof (the run file holds the entry of (b); b's tasks as changed in (c)).

## The cut-short brief

brief-d.txt is brief-c.txt cut to its first 310 characters (the group JSON ends in the middle of the string `plugins/x/f.m`):

```
Change a (devkit script), stage overlap: mediate group a+b.
{
  "key": "a+b",
  "members": [
    "a",
    "b"
  ],
  "shared": {
    "functions": [
      "plugins/x/f.mjs#go"
    ],
    "requirements": [],
    "tests": [],
    "keys": []
  },
  "edits": {
    "a": {
      "functions": [
        "plugins/x/f.m
```

## The real run

$ cd /private/tmp/ovl-proof && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat brief-d.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 8 --output-format stream-json --verbose > run-d.jsonl   (exit 0; session eae180c8-0639-43cd-b45a-7daa01c0e23f)

init event: model claude-haiku-4-5-20251001, tools ["Read","Glob","Grep"]

no tool call at all

result event: subtype success, is_error false, turns 1. Reply, verbatim (reply-d.md):

```
Outcome: failure — JSON input is incomplete; it cuts off mid-string in `edits.a.functions`
```

## overlap-record exits 3 and the run file is byte-equal

The run file of the scratch project (.git/devkit/roadmap-run.json) read before and after, by the size and SHA-256 of its bytes:

$ node hash.mjs   (a scratch script: size and sha256 of the run file)
run file: 1554 bytes, sha256 ed77aac1fdce39771efb43787864f6e1eb96870874c4a04a4a473ed3f3ff35d7

$ cd /private/tmp/ovl-proof && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-proof/reply-d.md --lang en --load-limit 80
{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. Type /devkit change and what you want done, or /devkit change alone to continue."}
roadmap-loop: overlap-record: the last line of the file must be exactly Outcome: mediated
exit code: 3

$ node hash.mjs
run file: 1554 bytes, sha256 ed77aac1fdce39771efb43787864f6e1eb96870874c4a04a4a473ed3f3ff35d7

Same size, same hash: byte-equal. Nothing was recorded.

## roadmapSubagentStopDecision allows that agent's stop

A `claude -p --agent` run is the main agent of its session, so no SubagentStop hook fires for it. The stop input is therefore built from the real run, in the shape the tests use (roadmap-overlaps.test.mjs, "the mediator's stop with a's brief and no stage file is allowed"): the real session id, `agent_type` `devkit-openspec:overlap-mediator`, `last_assistant_message` the real reply above, and `agent_transcript_path` a file whose first line is the user event holding the real brief (agent-d.jsonl; the real session transcript of a `-p` run starts with agent-setting and queue-operation lines, not with the brief). The run is passed as a roadmap tick (`run: { command: 'roadmap tick', roadmap: 'default' }`).

$ node stop.mjs brief-d.txt reply-d.md eae180c8-0639-43cd-b45a-7daa01c0e23f /private/tmp/ovl-proof/agent-d.jsonl   (calls roadmapSubagentStopDecision of /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs)
input: {"session_id":"eae180c8-0639-43cd-b45a-7daa01c0e23f","transcript_path":"/nonexistent-parent.jsonl","cwd":"/private/tmp/ovl-proof","permission_mode":"bypassPermissions","hook_event_name":"SubagentStop","stop_hook_active":false,"agent_id":"agent-d","agent_type":"devkit-openspec:overlap-mediator","agent_transcript_path":"/private/tmp/ovl-proof/agent-d.jsonl","last_assistant_message":"Outcome: failure — JSON input is incomplete; it cuts off mid...","background_tasks":[],"session_crons":[]}
decision: {"decision":"allow","why":"no-stage-file","change":"a"}

The decision names change `a` (read from the brief's first line) and allows with `no-stage-file`: the mediator's role has no stage file, so a failed mediator blocks nothing (H-9, Decision 5).

Side effect seen, outside the claim of this proof: the stop's allow path runs `updateRun` (RU6), so the run file's bytes changed after the stop call (same size, SHA-256 93bb88e20837e4558a842d003300497fcccb4429ac4a7f399aed3d907b136299; the changed bytes were not examined, probably the `updatedAt` field). The byte-equality claim is about `overlap-record`, checked before the stop call.
